/* =========================================================
 *  スマッシュシスターズ — audio.js
 *  Web Audio API で効果音とBGMをその場で合成（外部音源なし）
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function hz(name) {
    const m = /^([A-G]#?)(-?\d)$/.exec(name);
    if (!m) return 440;
    const midi = 12 * (parseInt(m[2], 10) + 1) + NOTE[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }
  // 技（キャラID＋技キー＋ポーズ）から決定論的な音色パラメータを作る
  function hashStr(s) {
    let h = 2166136261;
    s = String(s || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function moveSeed(opt) {
    return hashStr((opt.c || '') + '|' + (opt.key || '') + '|' + (opt.pose || '') + '|' + (opt.kind || ''));
  }
  function semiMul(semi) { return Math.pow(2, semi / 12); }
  // コンボの強さ（連撃数＋累積ダメージ）の演出強度（game.js と同じ式）
  function comboPowerOf(count, dmg) {
    const n = Math.max(0, Math.min(1, ((count || 0) - 1) / 11));
    const d = Math.max(0, Math.min(1, (dmg || 0) / 90));
    return Math.max(0.15, Math.min(1.15, 0.16 + n * 0.44 + d * 0.4));
  }

  // キャラクター属性（theme）ごとの効果音パレット
  // semi: 基準ピッチの移調（半音） / bright: ノイズ帯域の倍率 / accent: 属性らしい装飾音の種類
  const THEME_SFX = {
    fire:     { semi: -2, bright: 0.78, accent: 'ember' },
    wind:     { semi: 3,  bright: 1.35, accent: 'whoosh' },
    star:     { semi: 5,  bright: 1.3,  accent: 'chime' },
    rock:     { semi: -5, bright: 0.65, accent: 'thud' },
    ice:      { semi: 4,  bright: 1.45, accent: 'chime' },
    thunder:  { semi: 0,  bright: 1.5,  accent: 'zap' },
    water:    { semi: -1, bright: 0.95, accent: 'splash' },
    sound:    { semi: 2,  bright: 1.15, accent: 'beat' },
    light:    { semi: 6,  bright: 1.4,  accent: 'chime' },
    shadow:   { semi: -6, bright: 0.6,  accent: 'thud' },
    flower:   { semi: 3,  bright: 1.2,  accent: 'chime' },
    moon:     { semi: 4,  bright: 1.05, accent: 'beat' },
    chi:      { semi: 1,  bright: 1.1,  accent: 'whoosh' },
    dance:    { semi: 2,  bright: 1.2,  accent: 'beat' },
    time:     { semi: 0,  bright: 1.0,  accent: 'beat' },
    gravity:  { semi: -7, bright: 0.7,  accent: 'thud' },
    steel:    { semi: 1,  bright: 1.25, accent: 'slash' },
    poison:   { semi: -3, bright: 0.85, accent: 'splash' },
    rain:     { semi: 2,  bright: 1.15, accent: 'splash' },
    puppet:   { semi: 1,  bright: 1.0,  accent: 'beat' },
    honey:    { semi: -2, bright: 0.8,  accent: 'squish' },
    bone:     { semi: -4, bright: 0.9,  accent: 'thud' },
    smoke:    { semi: -3, bright: 0.7,  accent: 'whoosh' },
    hades:    { semi: -6, bright: 0.72, accent: 'ember' },
    blood:    { semi: -4, bright: 1.0,  accent: 'slash' },
    magic:    { semi: 4,  bright: 1.3,  accent: 'chime' },
    ink:      { semi: -2, bright: 0.75, accent: 'splash' },
    prism:    { semi: 5,  bright: 1.4,  accent: 'chime' },
    firework: { semi: 3,  bright: 1.35, accent: 'zap' },
    bubble:   { semi: 4,  bright: 1.2,  accent: 'squish' },
    sand:     { semi: -2, bright: 0.85, accent: 'whoosh' },
    talisman: { semi: 2,  bright: 1.1,  accent: 'beat' },
    gem:      { semi: 6,  bright: 1.45, accent: 'chime' },
    ancient:  { semi: -5, bright: 0.8,  accent: 'thud' },
    alchemy:  { semi: 1,  bright: 1.15, accent: 'splash' },
    sweets:   { semi: 4,  bright: 1.25, accent: 'squish' },
    sky:      { semi: 3,  bright: 1.3,  accent: 'whoosh' },
    spin:     { semi: 2,  bright: 1.05, accent: 'whoosh' },
    gun:      { semi: -1, bright: 1.35, accent: 'zap' },
    slime:    { semi: -1, bright: 0.9,  accent: 'squish' }
  };
  const DEFAULT_THEME_SFX = { semi: 0, bright: 1, accent: 'none' };
  function themeSfx(opt) {
    let theme = opt && opt.theme;
    if (!theme && opt && opt.c && SS.CHAR_BY_ID && SS.CHAR_BY_ID[opt.c]) theme = SS.CHAR_BY_ID[opt.c].theme;
    return (theme && THEME_SFX[theme]) || DEFAULT_THEME_SFX;
  }
  // 属性らしい装飾音（base は技ごとに移調済みの基準周波数）
  function accentSfx(T, N, sf, base, v) {
    if (!sf || sf.accent === 'none') return;
    const br = sf.bright || 1;
    switch (sf.accent) {
      case 'ember':
        N({ filter: 'bandpass', freq: 700 * br, toFreq: 1900 * br, dur: 0.16, vol: 0.09 * v, q: 1.1, delay: 0.01 });
        T({ freq: base * 0.36, to: base * 0.58, dur: 0.14, type: 'sawtooth', vol: 0.06 * v, lowpass: 1200, delay: 0.01 });
        break;
      case 'chime':
        T({ freq: base * 2.4, dur: 0.2, type: 'sine', vol: 0.07 * v, delay: 0.02 });
        T({ freq: base * 3.2, dur: 0.16, type: 'triangle', vol: 0.04 * v, delay: 0.045 });
        break;
      case 'zap':
        T({ freq: base * 3.1, to: base * 1.4, dur: 0.08, type: 'square', vol: 0.055 * v, lowpass: 4200, delay: 0.005 });
        N({ filter: 'highpass', freq: 3600 * br, dur: 0.08, vol: 0.07 * v, delay: 0.005 });
        break;
      case 'whoosh':
        N({ filter: 'bandpass', freq: 900 * br, toFreq: 2600 * br, dur: 0.16, vol: 0.09 * v, q: 1.4, delay: 0.01 });
        break;
      case 'thud':
        T({ freq: base * 0.22, to: base * 0.11, dur: 0.17, type: 'sine', vol: 0.11 * v, delay: 0.008 });
        N({ filter: 'lowpass', freq: 520 * br, toFreq: 140, dur: 0.14, vol: 0.09 * v, delay: 0.008 });
        break;
      case 'splash':
        N({ filter: 'bandpass', freq: 1500 * br, toFreq: 420, dur: 0.15, vol: 0.075 * v, q: 1.2, delay: 0.012 });
        T({ freq: base, to: base * 0.45, dur: 0.13, type: 'sine', vol: 0.06 * v, delay: 0.012 });
        break;
      case 'beat':
        T({ freq: base * 2, dur: 0.1, type: 'triangle', vol: 0.065 * v, delay: 0.015 });
        T({ freq: base * 3, dur: 0.08, type: 'sine', vol: 0.045 * v, delay: 0.055 });
        break;
      case 'squish':
        T({ freq: base * 0.78, to: base * 1.48, dur: 0.09, type: 'sine', vol: 0.07 * v, delay: 0.01 });
        T({ freq: base * 1.48, to: base * 0.86, dur: 0.08, type: 'sine', vol: 0.045 * v, delay: 0.065 });
        break;
      case 'slash':
        N({ filter: 'highpass', freq: 2600 * br, toFreq: 4200, dur: 0.09, vol: 0.07 * v, delay: 0.004 });
        break;
    }
  }

  const AudioSys = {
    ctx: null, master: null, sfxGain: null, musicGain: null, noiseBuf: null,
    muted: false, bgmWanted: null, bgmMode: null, bgmTimer: null, bgmStep: 0, nextStepTime: 0, tension: 0,

    init: function () {
      if (this.ctx) return true;
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return false;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.62;
        this.master.connect(this.ctx.destination);
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.62;
        this.sfxGain.connect(this.master);
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.30;
        this.musicGain.connect(this.master);
        // ホワイトノイズバッファ
        const len = Math.floor(this.ctx.sampleRate * 0.8);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        return true;
      } catch (e) {
        this.ctx = null;
        return false;
      }
    },

    unlock: function () {
      if (!this.init()) return;
      try {
        if (this.ctx.state === 'suspended') this.ctx.resume();
      } catch (e) {}
      if (this.bgmWanted && !this.muted && !this.bgmTimer) this._startScheduler();
    },

    setMuted: function (m) {
      this.muted = !!m;
      if (this.master) {
        try { this.master.gain.setTargetAtTime(this.muted ? 0 : 0.62, this.ctx.currentTime, 0.02); } catch (e) {}
      }
      if (this.muted) this._stopScheduler();
      else if (this.bgmWanted) this._startScheduler();
      try { localStorage.setItem('ss_muted', this.muted ? '1' : '0'); } catch (e) {}
    },

    loadMuted: function () {
      try { this.muted = localStorage.getItem('ss_muted') === '1'; } catch (e) {}
    },

    /* ---------- 基本シンセ ---------- */
    tone: function (opt) {
      if (!this.ctx || this.muted) return;
      const c = this.ctx, t0 = c.currentTime + (opt.delay || 0);
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = opt.type || 'sine';
      osc.frequency.setValueAtTime(Math.max(20, opt.freq), t0);
      if (opt.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t0 + (opt.dur || 0.15));
      const vol = opt.vol == null ? 0.2 : opt.vol;
      const atk = opt.attack == null ? 0.006 : opt.attack;
      const dur = opt.dur || 0.15;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      let node = osc;
      if (opt.lowpass) {
        const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = opt.lowpass;
        osc.connect(f); node = f;
      }
      node.connect(g); g.connect(opt.dest || this.sfxGain);
      osc.start(t0); osc.stop(t0 + dur + 0.03);
    },

    noise: function (opt) {
      if (!this.ctx || this.muted || !this.noiseBuf) return;
      const c = this.ctx, t0 = c.currentTime + (opt.delay || 0);
      const src = c.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const f = c.createBiquadFilter();
      f.type = opt.filter || 'lowpass';
      f.frequency.setValueAtTime(opt.freq || 1200, t0);
      if (opt.toFreq) f.frequency.exponentialRampToValueAtTime(Math.max(40, opt.toFreq), t0 + (opt.dur || 0.1));
      f.Q.value = opt.q || 0.8;
      const g = c.createGain();
      const vol = opt.vol == null ? 0.2 : opt.vol;
      const dur = opt.dur || 0.1;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(opt.dest || this.sfxGain);
      src.start(t0, Math.random() * 0.3); src.stop(t0 + dur + 0.03);
    },

    /* ---------- 効果音 ---------- */
    sfx: function (name, opt) {
      if (!this.ctx) return;
      opt = opt || {};
      const T = this.tone.bind(this), N = this.noise.bind(this);
      switch (name) {
        case 'click': T({ freq: 620, to: 860, dur: 0.07, type: 'square', vol: 0.08 }); break;
        case 'select': T({ freq: 520, to: 780, dur: 0.1, type: 'triangle', vol: 0.14 }); T({ freq: 1040, dur: 0.12, delay: 0.05, type: 'sine', vol: 0.08 }); break;
        case 'back': T({ freq: 520, to: 340, dur: 0.1, type: 'triangle', vol: 0.12 }); break;
        case 'error': T({ freq: 190, to: 130, dur: 0.16, type: 'sawtooth', vol: 0.1, lowpass: 600 }); break;
        case 'jump': T({ freq: 300, to: 640, dur: 0.13, type: 'triangle', vol: 0.18 }); break;
        case 'djump':
          T({ freq: 480, to: 940, dur: 0.14, type: 'triangle', vol: 0.17 });
          T({ freq: 960, to: 1500, dur: 0.12, type: 'sine', vol: 0.07, delay: 0.03 });
          break;
        case 'swing': {
          const h = moveSeed(opt);
          if (!opt.c && !opt.key && !opt.pose) {
            N({ filter: 'bandpass', freq: opt.heavy ? 900 : 1900, toFreq: opt.heavy ? 380 : 900, dur: opt.heavy ? 0.16 : 0.09, vol: opt.heavy ? 0.22 : 0.13, q: 1.2 });
            break;
          }
          // 技ごとに音程・音色・ノイズの帯域を変え、キャラの属性で音色を寄せる（同じ技は毎回同じ音）
          const pose = opt.pose || 'slash';
          const sf = themeSfx(opt);
          const pm = semiMul((h % 25) - 12 + sf.semi);
          const color = (h >>> 5) % 6;
          const wave = ['triangle', 'sawtooth', 'square', 'sine'][(h >>> 9) % 4];
          const heavy = !!opt.heavy || pose === 'slam' || pose === 'burst';
          const dur = (heavy ? 0.15 : 0.085) + ((h >>> 13) % 5) * 0.008;
          const br = sf.bright || 1;
          if (pose === 'slam') {
            N({ filter: 'lowpass', freq: 860 * pm * br, toFreq: 110 * pm, dur: dur + 0.03, vol: 0.24, q: 0.9 });
            T({ freq: 118 * pm, to: 52 * pm, dur: dur + 0.05, type: wave, vol: 0.18, lowpass: 1100 });
            T({ freq: 230 * pm, to: 120 * pm, dur: dur, type: 'square', vol: 0.05, delay: 0.012, lowpass: 1800 });
          } else if (pose === 'thrust' || pose === 'dash') {
            N({ filter: 'bandpass', freq: (1500 * pm + color * 120) * br, toFreq: (3600 * pm + color * 180) * br, dur: dur * 0.9, vol: 0.18, q: 1.5 });
            T({ freq: 430 * pm + color * 35, to: 760 * pm + color * 45, dur: dur, type: wave, vol: 0.1, lowpass: 2600 });
            T({ freq: (620 + color * 60) * pm, dur: 0.07, type: 'sine', vol: 0.05, delay: 0.025 });
          } else if (pose === 'spin' || pose === 'burst') {
            N({ filter: 'bandpass', freq: (700 * pm + color * 90) * br, toFreq: 2300 * pm * br, dur: dur + 0.02, vol: 0.15, q: 1.1 });
            N({ filter: 'highpass', freq: (1400 * pm + color * 100) * br, toFreq: 900 * pm, dur: dur, vol: 0.09, q: 1.8, delay: 0.025 });
            T({ freq: (310 + color * 40) * pm, to: (480 + color * 50) * pm, dur: dur + 0.04, type: wave, vol: 0.11, lowpass: 2000 });
          } else if (pose === 'rise') {
            N({ filter: 'bandpass', freq: (520 * pm + color * 70) * br, toFreq: 1900 * pm * br, dur: dur + 0.06, vol: 0.17, q: 1.2 });
            T({ freq: (260 + color * 25) * pm, to: (560 + color * 40) * pm, dur: dur + 0.06, type: wave, vol: 0.12, lowpass: 2200 });
          } else if (pose === 'cast') {
            N({ filter: 'highpass', freq: 2200 * pm * br, toFreq: 1300 * pm, dur: dur, vol: 0.1, q: 1.4 });
            T({ freq: (520 + color * 55) * pm, to: (760 + color * 65) * pm, dur: dur + 0.02, type: wave, vol: 0.13, lowpass: 3000 });
            T({ freq: (900 + color * 70) * pm, dur: 0.08, type: 'sine', vol: 0.05, delay: 0.02 });
          } else {
            // slash 系：技ごとに帯域と倍音をずらした斬撃音
            N({ filter: 'bandpass', freq: (1500 + color * 190) * pm * br, toFreq: (420 + color * 55) * pm, dur: dur, vol: heavy ? 0.24 : 0.16, q: 1.25 + (color % 3) * 0.15 });
            T({ freq: (240 + color * 34) * pm, to: (480 + color * 48) * pm, dur: dur + 0.015, type: wave, vol: heavy ? 0.13 : 0.085, lowpass: 2400 });
            T({ freq: (1050 + color * 110) * pm, to: (1700 + color * 150) * pm, dur: 0.065, type: color % 2 ? 'sine' : 'triangle', vol: 0.045, delay: 0.012 });
          }
          accentSfx(T, N, sf, 420 * pm, heavy ? 1.05 : 0.85);
          break;
        }
        case 'lunge': {
          if (!opt.c && !opt.key) {
            N({ filter: 'bandpass', freq: 500, toFreq: 2400, dur: 0.18, vol: 0.16, q: 0.9 });
            T({ freq: 180, to: 420, dur: 0.15, type: 'sawtooth', vol: 0.06, lowpass: 900 });
            break;
          }
          const h = moveSeed(opt);
          const sf = themeSfx(opt);
          const pm = semiMul((h % 17) - 8 + sf.semi);
          const br = sf.bright || 1;
          N({ filter: 'bandpass', freq: (460 + (h % 5) * 80) * pm * br, toFreq: (2100 + (h >>> 3) % 5 * 220) * pm * br, dur: 0.13 + (h % 4) * 0.015, vol: 0.14, q: 1.0 });
          T({ freq: (170 + (h >>> 4) % 60) * pm, to: (380 + (h >>> 7) % 90) * pm, dur: 0.12, type: ['sawtooth', 'triangle', 'square'][h % 3], vol: 0.055, lowpass: 1100 + (h % 3) * 300 });
          accentSfx(T, N, sf, 400 * pm, 0.8);
          break;
        }
        case 'hit': {
          const heavy = !!opt.heavy;
          const sf = themeSfx(opt);
          const ts = semiMul(sf.semi);
          const br = sf.bright || 1;
          const eff = opt.effect || 'slash';
          // 技の強さ（power）に応じて音量・低音の厚み・余韻の長さを段階的に変化させる
          const pw = opt.power != null ? Math.max(0.15, Math.min(1.15, Number(opt.power) || 0)) : (heavy ? 0.8 : 0.45);
          const vg = 0.72 + pw * 0.38;
          const dg = 0.8 + pw * 0.36;
          const baseDur = heavy ? 0.2 : 0.1;
          N({ filter: 'lowpass', freq: (heavy ? 2200 : 3200) * br * (0.88 + pw * 0.16), toFreq: 220, dur: baseDur * dg, vol: (heavy ? 0.42 : 0.26) * vg });
          T({ freq: ((heavy ? 165 : 235) - pw * 55) * ts, to: 52, dur: (heavy ? 0.22 : 0.12) * dg, type: 'sine', vol: (heavy ? 0.5 : 0.3) * vg });
          if (heavy) T({ freq: 720 * ts, to: 260, dur: 0.13, type: 'square', vol: 0.08 * vg, lowpass: 1400 });
          if (opt.armored) T({ freq: 1250, to: 900, dur: 0.15, type: 'square', vol: 0.09 * vg, lowpass: 2500 });
          // 特に強い一撃には重低音のうなりと余韻を足す
          if (pw >= 0.9 && !opt.armored) {
            const ex = Math.min(1, (pw - 0.7) / 0.45);
            T({ freq: 72 * ts, to: 31, dur: 0.28, type: 'sine', vol: 0.2 * ex, delay: 0.008 });
            N({ filter: 'lowpass', freq: 560 * br, toFreq: 90, dur: 0.24, vol: 0.15 * ex, delay: 0.01 });
          }
          // 技の当たり方（斬撃・打撃・突き・爆発・浮上・叩きつけ・蹴り）で質感を変える
          if (eff === 'slash') {
            N({ filter: 'bandpass', freq: 2400 * br, toFreq: 900 * ts, dur: 0.09 * dg, vol: 0.12 * vg, q: 1.6, delay: 0.004 });
          } else if (eff === 'thrust') {
            T({ freq: 1280 * ts, to: 640 * ts, dur: 0.07, type: 'square', vol: 0.075 * vg, lowpass: 3200, delay: 0.004 });
            N({ filter: 'highpass', freq: 3000 * br, dur: 0.06, vol: 0.08 * vg });
          } else if (eff === 'blunt' || eff === 'kick') {
            T({ freq: (eff === 'kick' ? 240 : 190) * ts, to: 70 * ts, dur: 0.16 * dg, type: 'triangle', vol: 0.16 * vg, lowpass: 900 });
          } else if (eff === 'burst') {
            N({ filter: 'bandpass', freq: 1200 * br, toFreq: 3600 * br, dur: 0.14 * dg, vol: 0.1 * vg, q: 0.9, delay: 0.005 });
          } else if (eff === 'rise') {
            N({ filter: 'bandpass', freq: 700 * br, toFreq: 2800 * br, dur: 0.16 * dg, vol: 0.1 * vg, q: 1.1, delay: 0.005 });
            T({ freq: 260 * ts, to: 620 * ts, dur: 0.15 * dg, type: 'triangle', vol: 0.08 * vg, delay: 0.005 });
          } else if (eff === 'slam') {
            T({ freq: 86 * ts, to: 40 * ts, dur: 0.24 * dg, type: 'sine', vol: 0.26 * vg });
            N({ filter: 'lowpass', freq: 700 * br, toFreq: 120, dur: 0.2 * dg, vol: 0.14 * vg });
          }
          if (heavy && (eff === 'slash' || eff === 'blunt' || eff === 'slam')) {
            N({ filter: 'bandpass', freq: 1600 * br, toFreq: 500 * ts, dur: 0.14, vol: 0.08 * vg, delay: 0.01 });
          }
          accentSfx(T, N, sf, 380 * ts, 0.85 * (0.72 + pw * 0.36));
          // コンボがつながるほど音階が上がり、コンボが強いほど音が厚く華やかになる
          if (opt.combo >= 2) {
            const cp = opt.comboPower != null ? Math.max(0.15, Math.min(1.15, Number(opt.comboPower) || 0))
              : comboPowerOf(opt.combo, opt.comboDmg || 0);
            const cg = 0.78 + cp * 0.5;
            const scale = ['C5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6', 'A6', 'C7'];
            const note = scale[Math.min(scale.length - 1, opt.combo - 2)];
            T({ freq: hz(note), dur: 0.1 + cp * 0.06, type: 'triangle', vol: 0.12 * vg * cg, delay: 0.012 });
            T({ freq: hz(note) * 1.5, dur: 0.08 + cp * 0.04, type: 'sine', vol: 0.055 * vg * cg, delay: 0.03 });
            if (cp >= 0.45) T({ freq: hz(note) * 2, dur: 0.08 + cp * 0.04, type: 'sine', vol: 0.05 * vg * cg, delay: 0.045 });
            if (cp >= 0.72) N({ filter: 'highpass', freq: 4200, dur: 0.12 + cp * 0.06, vol: 0.045 * cg, delay: 0.02 });
            if (cp >= 0.9) T({ freq: hz(note) * 0.5, dur: 0.16, type: 'triangle', vol: 0.08 * vg, delay: 0.015 });
          }
          break;
        }
        case 'slam': {
          const h = moveSeed(opt);
          if (!opt.c && !opt.key) {
            N({ filter: 'lowpass', freq: 900, toFreq: 90, dur: 0.32, vol: 0.4 });
            T({ freq: 95, to: 34, dur: 0.34, type: 'sine', vol: 0.5 });
            break;
          }
          const sf = themeSfx(opt);
          const pm = semiMul((h % 15) - 7 + sf.semi);
          const br = sf.bright || 1;
          N({ filter: 'lowpass', freq: (760 + (h % 4) * 90) * pm * br, toFreq: (80 + (h >>> 3) % 30) * pm, dur: 0.24 + (h % 4) * 0.02, vol: 0.3 });
          T({ freq: (88 + (h >>> 5) % 34) * pm, to: (34 + (h >>> 7) % 12) * pm, dur: 0.26 + (h % 3) * 0.025, type: ['sine', 'triangle', 'sawtooth'][h % 3], vol: 0.34, lowpass: 900 });
          T({ freq: (190 + (h >>> 9) % 70) * pm, to: 70 * pm, dur: 0.12, type: 'square', vol: 0.05, delay: 0.01, lowpass: 1300 });
          accentSfx(T, N, sf, 420 * pm, 0.95);
          break;
        }
        case 'cast': {
          const h = moveSeed(opt);
          if (!opt.c && !opt.key) {
            T({ freq: 520, to: 1040, dur: 0.16, type: 'sine', vol: 0.16 });
            T({ freq: 780, to: 1560, dur: 0.16, type: 'triangle', vol: 0.08, delay: 0.03 });
            break;
          }
          // 技ごとに音階・波形・和音構成を変えた発動音＋キャラ属性の音色
          const sf = themeSfx(opt);
          const pm = semiMul((h % 25) - 12 + sf.semi);
          const br = sf.bright || 1;
          const back = opt.kind === 'back';
          const base = (back ? 300 : 420) * pm;
          const wave = ['sine', 'triangle', 'square', 'sawtooth'][(h >>> 4) % 4];
          const wave2 = ['triangle', 'sine', 'sawtooth', 'square'][(h >>> 7) % 4];
          const c = (h >>> 10) % 4;
          const shift = c === 0 ? 1.5 : (c === 1 ? 1.25 : (c === 2 ? 1.333 : 1.6));
          if (back) {
            T({ freq: base * 1.5, to: base * 0.7, dur: 0.17, type: wave, vol: 0.13, lowpass: 2800 });
            T({ freq: base * 2.1, to: base * 0.95, dur: 0.15, type: wave2, vol: 0.065, delay: 0.025 });
          } else {
            T({ freq: base, to: base * shift, dur: 0.16, type: wave, vol: 0.14, lowpass: 3000 });
            T({ freq: base * shift, to: base * shift * 1.5, dur: 0.16, type: wave2, vol: 0.065, delay: 0.03 });
          }
          N({ filter: 'highpass', freq: (2600 + (h % 4) * 350) * (back ? 0.8 : 1) * br, dur: 0.11, vol: 0.035, delay: 0.008 });
          if ((h >>> 12) % 3 === 0) T({ freq: base * 2, dur: 0.1, type: 'sine', vol: 0.045, delay: 0.045 });
          accentSfx(T, N, sf, 420 * pm, 0.95);
          break;
        }
        case 'recovery': {
          const h = moveSeed(opt);
          if (!opt.c && !opt.key) {
            T({ freq: 240, to: 880, dur: 0.28, type: 'sawtooth', vol: 0.12, lowpass: 1600 });
            T({ freq: 480, to: 1320, dur: 0.25, type: 'triangle', vol: 0.1, delay: 0.04 });
            N({ filter: 'highpass', freq: 1200, dur: 0.26, vol: 0.12 });
            break;
          }
          const sf = themeSfx(opt);
          const pm = semiMul((h % 17) - 6 + sf.semi);
          const br = sf.bright || 1;
          T({ freq: (220 + (h % 4) * 30) * pm, to: (760 + (h % 5) * 70) * pm, dur: 0.25 + (h % 3) * 0.02, type: ['sawtooth', 'square', 'triangle'][h % 3], vol: 0.1, lowpass: 1500 + (h % 4) * 250 });
          T({ freq: (460 + (h >>> 4) % 80) * pm, to: (1180 + (h >>> 7) % 160) * pm, dur: 0.22, type: ['triangle', 'sine', 'sawtooth'][(h >>> 3) % 3], vol: 0.08, delay: 0.035 });
          N({ filter: 'highpass', freq: (1000 + (h % 5) * 180) * pm * br, dur: 0.22, vol: 0.09 });
          accentSfx(T, N, sf, 360 * pm, 0.8);
          break;
        }
        case 'armor': {
          const h = moveSeed(opt);
          if (!opt.c && !opt.key) {
            T({ freq: 880, dur: 0.18, type: 'square', vol: 0.09, lowpass: 2600 });
            T({ freq: 1320, dur: 0.14, type: 'square', vol: 0.06, delay: 0.02, lowpass: 3000 });
            break;
          }
          const sf = themeSfx(opt);
          const pm = semiMul((h % 19) - 8 + sf.semi);
          const br = sf.bright || 1;
          T({ freq: (760 + (h % 5) * 55) * pm, dur: 0.15, type: ['square', 'triangle', 'sawtooth'][h % 3], vol: 0.085, lowpass: 2400 + (h % 3) * 400 });
          T({ freq: (1150 + (h >>> 5) % 140) * pm, dur: 0.13, type: ['square', 'sine', 'triangle'][(h >>> 3) % 3], vol: 0.055, delay: 0.018, lowpass: 2800 });
          if (sf.accent === 'chime' || sf.accent === 'slash' || sf.accent === 'zap') accentSfx(T, N, sf, 420 * pm, 0.55);
          break;
        }
        case 'clash':
          // 刃と刃がぶつかる金属音
          N({ filter: 'bandpass', freq: 3200, toFreq: 1400, dur: 0.16, vol: 0.3, q: 2.2 });
          T({ freq: 1760, to: 880, dur: 0.22, type: 'square', vol: 0.12, lowpass: 3600 });
          T({ freq: 2637, to: 1320, dur: 0.26, type: 'triangle', vol: 0.1, delay: 0.012 });
          T({ freq: 150, to: 70, dur: 0.16, type: 'sine', vol: 0.22 });
          break;
        case 'starBlock':
          T({ freq: 1560, to: 2080, dur: 0.12, type: 'triangle', vol: 0.14 });
          T({ freq: 2340, dur: 0.16, type: 'sine', vol: 0.09, delay: 0.02 });
          break;
        case 'comboBig': {
          const n = opt.n || 3;
          // コンボの強さに応じて音量・余韻・和音・煌めきを増やす
          const cp = opt.power != null ? Math.max(0.15, Math.min(1.15, Number(opt.power) || 0))
            : (n >= 12 ? 1 : (n >= 8 ? 0.75 : (n >= 5 ? 0.5 : 0.32)));
          const cg = 0.75 + cp * 0.5;
          const seq = n >= 12 ? ['C5', 'E5', 'G5', 'B5', 'D6', 'E6', 'G6']
            : (n >= 8 ? ['C5', 'E5', 'G5', 'B5', 'E6']
              : (n >= 5 ? ['C5', 'E5', 'G5', 'C6'] : ['E5', 'G5', 'C6']));
          const step = 0.04 + cp * 0.012;
          for (let i = 0; i < seq.length; i++) {
            T({ freq: hz(seq[i]), dur: 0.12 + cp * 0.05, type: 'triangle', vol: 0.11 * cg, delay: i * step });
          }
          N({ filter: 'highpass', freq: 5200, dur: 0.16 + cp * 0.12, vol: 0.07 * cg, delay: 0.02 });
          T({ freq: hz('C4'), dur: 0.16 + cp * 0.1, type: 'sine', vol: 0.09 * cg, delay: 0.01 });
          if (cp >= 0.55) T({ freq: hz(seq[seq.length - 1]) * 2, dur: 0.16 + cp * 0.08, type: 'sine', vol: 0.06 * cg, delay: step * (seq.length - 1) + 0.03 });
          if (cp >= 0.72) {
            T({ freq: hz('C6'), dur: 0.22 + cp * 0.1, type: 'sawtooth', vol: 0.05 * cg, lowpass: 4400, delay: 0.02 });
            N({ filter: 'bandpass', freq: 3400, dur: 0.22 + cp * 0.1, vol: 0.07 * cg, q: 1.1, delay: 0.05 });
          }
          if (cp >= 0.9) {
            T({ freq: hz('G6'), dur: 0.34, type: 'triangle', vol: 0.07 * cg, delay: 0.06 });
            N({ filter: 'highpass', freq: 6200, dur: 0.3, vol: 0.06 * cg, delay: 0.09 });
          }
          break;
        }
        case 'lastStock':
          N({ filter: 'bandpass', freq: 1800, toFreq: 900, dur: 0.18, vol: 0.22, q: 1.6 });
          T({ freq: 196, to: 98, dur: 0.3, type: 'sawtooth', vol: 0.16, lowpass: 900 });
          T({ freq: 392, to: 523, dur: 0.22, type: 'square', vol: 0.07, delay: 0.08, lowpass: 2400 });
          T({ freq: 523, to: 784, dur: 0.26, type: 'triangle', vol: 0.08, delay: 0.2 });
          break;
        case 'fever':
          // フィーバー突入：駆け上がるファンファーレ
          T({ freq: hz('C5'), dur: 0.14, type: 'sawtooth', vol: 0.12, lowpass: 2400 });
          T({ freq: hz('E5'), dur: 0.14, type: 'sawtooth', vol: 0.12, lowpass: 2400, delay: 0.07 });
          T({ freq: hz('G5'), dur: 0.16, type: 'sawtooth', vol: 0.13, lowpass: 2600, delay: 0.14 });
          T({ freq: hz('C6'), dur: 0.34, type: 'triangle', vol: 0.16, delay: 0.21 });
          T({ freq: hz('G6'), dur: 0.3, type: 'sine', vol: 0.08, delay: 0.25 });
          N({ filter: 'highpass', freq: 3600, dur: 0.3, vol: 0.08, delay: 0.04 });
          break;
        case 'itemWarn':
          T({ freq: 880, dur: 0.12, type: 'triangle', vol: 0.09 });
          T({ freq: 1175, dur: 0.14, type: 'triangle', vol: 0.07, delay: 0.16 });
          T({ freq: 1568, dur: 0.18, type: 'sine', vol: 0.06, delay: 0.32 });
          break;
        case 'itemPickup': {
          const high = opt && opt.kind === 'star';
          const notes = high ? ['E5', 'G#5', 'B5', 'E6'] : ['C5', 'E5', 'G5', 'C6'];
          for (let i = 0; i < notes.length; i++) {
            T({ freq: hz(notes[i]), dur: 0.14, type: 'triangle', vol: 0.13, delay: i * 0.045 });
          }
          T({ freq: hz(high ? 'E4' : 'C4'), dur: 0.2, type: 'sine', vol: 0.07, delay: 0.03 });
          break;
        }
        case 'itemLand':
          T({ freq: 520, to: 700, dur: 0.08, type: 'triangle', vol: 0.08 });
          break;
        case 'itemGone':
          T({ freq: 420, to: 240, dur: 0.12, type: 'sine', vol: 0.06 });
          break;
        case 'teleport':
          for (let i = 0; i < 5; i++) T({ freq: 700 + i * 280, dur: 0.08, type: 'sine', vol: 0.1, delay: i * 0.025 });
          N({ filter: 'highpass', freq: 2200, dur: 0.2, vol: 0.08 });
          break;
        case 'land': N({ filter: 'lowpass', freq: 420, toFreq: 160, dur: 0.06, vol: 0.12 }); break;
        case 'ko':
          N({ filter: 'lowpass', freq: 3200, toFreq: 80, dur: 0.65, vol: 0.5 });
          N({ filter: 'highpass', freq: 4200, dur: 0.28, vol: 0.16, delay: 0.01 });
          T({ freq: 180, to: 36, dur: 0.7, type: 'sawtooth', vol: 0.35, lowpass: 500 });
          T({ freq: 300, to: 40, dur: 0.55, type: 'sine', vol: 0.42, delay: 0.015 });
          T({ freq: 880, to: 1760, dur: 0.3, type: 'square', vol: 0.08, delay: 0.02, lowpass: 2200 });
          break;
        case 'countdown': {
          // 「3・2・1」と上がっていくカウント音
          const n = opt.n || 1;
          const f = 480 + (3 - Math.min(3, Math.max(1, n))) * 130;
          T({ freq: f, dur: 0.14, type: 'square', vol: 0.12, lowpass: 2000 });
          T({ freq: f * 2, dur: 0.1, type: 'sine', vol: 0.045, delay: 0.01 });
          break;
        }
        case 'gameover':
          N({ filter: 'lowpass', freq: 1800, toFreq: 90, dur: 0.55, vol: 0.32 });
          T({ freq: 98, to: 49, dur: 0.55, type: 'sine', vol: 0.34 });
          break;
        case 'go':
          T({ freq: 990, dur: 0.4, type: 'square', vol: 0.13, lowpass: 2400 });
          T({ freq: 1320, dur: 0.4, type: 'triangle', vol: 0.12 });
          T({ freq: 1980, dur: 0.3, type: 'sine', vol: 0.06, delay: 0.02 });
          break;
        case 'win':
          ['C5', 'E5', 'G5', 'C6', 'E6', 'G6'].forEach((n, i) => T({ freq: hz(n), dur: 0.36, type: 'triangle', vol: 0.18, delay: i * 0.1 }));
          T({ freq: hz('C4'), dur: 0.8, type: 'triangle', vol: 0.12, delay: 0.4 });
          break;
        case 'lose':
          ['A4', 'F4', 'D4', 'A3'].forEach((n, i) => T({ freq: hz(n), dur: 0.32, type: 'triangle', vol: 0.13, delay: i * 0.14 }));
          break;
        case 'matchFound':
          T({ freq: hz('E5'), dur: 0.15, type: 'triangle', vol: 0.16 }); T({ freq: hz('B5'), dur: 0.22, type: 'triangle', vol: 0.16, delay: 0.12 });
          break;
        case 'peerJoin':
          T({ freq: hz('G5'), dur: 0.12, type: 'triangle', vol: 0.14 }); T({ freq: hz('C6'), dur: 0.2, type: 'triangle', vol: 0.14, delay: 0.1 });
          break;
      }
    },

    /* ---------- BGM ---------- */
    startBgm: function (mode) {
      this.bgmWanted = mode || 'battle';
      if (this.bgmWanted !== 'battle') this.tension = 0;
      if (!this.ctx) return;
      if (this.muted) return;
      if (this.bgmMode !== this.bgmWanted) {
        this.bgmMode = this.bgmWanted;
        this.bgmStep = 0;
        this.nextStepTime = this.ctx.currentTime + 0.08;
      }
      this._startScheduler();
    },

    // 試合終盤（残り1機など）の緊迫感を演出する音楽レイヤー
    setTension: function (level) {
      this.tension = level ? 1 : 0;
    },

    stopBgm: function () {
      this.bgmWanted = null;
      this.bgmMode = null;
      this.tension = 0;
      this._stopScheduler();
    },

    _startScheduler: function () {
      if (this.bgmTimer || !this.ctx || this.muted || !this.bgmWanted) return;
      this.nextStepTime = this.ctx.currentTime + 0.06;
      this.bgmTimer = setInterval(() => this._schedule(), 45);
    },

    _stopScheduler: function () {
      if (this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
    },

    _schedule: function () {
      if (!this.ctx || !this.bgmMode || this.muted) return;
      const mode = this.bgmMode;
      // メニューはゆったり夢心地、バトルは軽快なポップスで明確に雰囲気を分ける
      const bpm = mode === 'battle' ? 132 : 82;
      const stepDur = 60 / bpm / 4;
      let guard = 0;
      while (this.nextStepTime < this.ctx.currentTime + 0.18 && guard < 12) {
        this._scheduleStep(this.bgmStep, this.nextStepTime, stepDur, mode);
        this.nextStepTime += stepDur;
        this.bgmStep++;
        guard++;
      }
      if (this.nextStepTime < this.ctx.currentTime - 0.4) this.nextStepTime = this.ctx.currentTime + 0.05;
    },

    _mtone: function (freq, t, dur, type, vol, slideTo, opts) {
      const c = this.ctx;
      const o = opts || {};
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      const atk = o.attack || 0.012;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + atk);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, atk + 0.01));
      let node = osc;
      if (o.lowpass) {
        const f = c.createBiquadFilter();
        f.type = 'lowpass'; f.frequency.value = o.lowpass; f.Q.value = 0.7;
        osc.connect(f); node = f;
      }
      node.connect(g); g.connect(this.musicGain);
      osc.start(t); osc.stop(t + Math.max(dur, atk) + 0.05);
    },

    // ゆっくり立ち上がって余韻を残すパッド音（和音をやわらかく包む）
    _mpad: function (freq, t, dur, type, vol, attack) {
      const c = this.ctx;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      const atk = Math.max(0.02, Math.min(attack || 0.22, dur * 0.45));
      const v = Math.max(0.0002, vol);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + atk);
      g.gain.setValueAtTime(v, t + Math.max(atk, dur * 0.62));
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(this.musicGain);
      osc.start(t); osc.stop(t + dur + 0.05);
    },

    _mnoise: function (t, dur, vol, freq, type, q) {
      const c = this.ctx;
      if (!this.noiseBuf) return;
      const src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      const f = c.createBiquadFilter(); f.type = type || 'highpass'; f.frequency.value = freq || 5000; f.Q.value = q || 0.9;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(this.musicGain);
      src.start(t, Math.random() * 0.2); src.stop(t + dur + 0.03);
    },

    _scheduleStep: function (step, t, stepDur, mode) {
      if (mode === 'menu') {
        // メニュー：静かで夢心地のオルゴール／アンビエント（Am9 → Fmaj9 → Cmaj9 → G6/9）
        // 低めのやわらかなパッドと疎らなハープ、ゆったりした旋律。ドラムやベースの刻みは入れない
        const chords = [
          ['A3', 'C4', 'E4', 'G4', 'B4'],
          ['F3', 'A3', 'C4', 'E4', 'G4'],
          ['C4', 'E4', 'G4', 'B4', 'D5'],
          ['G3', 'B3', 'D4', 'E4', 'A4']
        ];
        const basses = ['A2', 'F2', 'C3', 'G2'];
        const melodies = [
          ['E5', 0, 0, 'A5', 0, 0, 'G5', 0, 'E5', 0, 0, 0, 'D5', 0, 0, 0],
          ['C5', 0, 0, 'E5', 0, 0, 'G5', 0, 'E5', 0, 0, 0, 0, 0, 0, 0],
          ['G5', 0, 0, 'E5', 0, 0, 'D5', 0, 'C5', 0, 0, 0, 'E5', 0, 0, 0],
          ['D5', 0, 0, 'E5', 0, 0, 'G5', 0, 'B5', 0, 0, 0, 'A5', 0, 0, 0]
        ];
        const bar = Math.floor(step / 16) % 4;
        const s = step % 16;
        const ch = chords[bar];
        if (s === 0) {
          // ゆっくり立ち上がるパッド和音と低音の支え
          for (let i = 0; i < ch.length; i++) {
            this._mpad(hz(ch[i]), t, stepDur * 15.8, i === 0 ? 'triangle' : 'sine', i === 0 ? 0.026 : 0.02, 0.34);
          }
          this._mpad(hz(basses[bar]), t, stepDur * 14, 'sine', 0.05, 0.2);
          // オルゴールの余韻
          this._mtone(hz(ch[ch.length - 1]) * 2, t, stepDur * 6, 'sine', 0.017, null, { attack: 0.02 });
        }
        // まばらなハープ風アルペジオ（8分音符＋休符で余白を活かす）
        const arpPat = [0, -1, 2, -1, 1, -1, 3, -1, 2, -1, 4, -1, 3, -1, 1, -1];
        if (arpPat[s] >= 0) {
          const an = hz(ch[arpPat[s]]) * 2;
          this._mtone(an, t, stepDur * (s % 8 === 0 ? 4 : 2.6), 'sine', s % 8 === 0 ? 0.032 : 0.024, null, { lowpass: 4000 });
          this._mtone(an * 1.5, t + stepDur * 0.22, stepDur * 1.6, 'triangle', 0.011, null, { attack: 0.018 });
        }
        // ゆったりした旋律
        const note = melodies[bar][s];
        if (note) {
          const md = stepDur * 5.2;
          this._mtone(hz(note), t, md, 'triangle', 0.048, null, { lowpass: 2600 });
          this._mtone(hz(note) * 0.5, t, md, 'sine', 0.02, null, { lowpass: 1200 });
        }
        // 風鈴のような小さなきらめき
        if (s === 12) this._mtone(hz(ch[2]) * 2, t, stepDur * 4, 'sine', 0.013, null, { attack: 0.03 });
        if (s === 4 || s === 10) this._mnoise(t, 0.03, 0.006, 7000, 'highpass');
        return;
      }
      // バトル：明るく前向きな D メジャーのアップテンポポップ（Dmaj9 → A6/9 → Bm7 → Gmaj9）
      // メニューとはテンポ・調・音域・リズムを変え、軽快なビートと弾むベースで対戦らしく華やかに
      // （ソウ／スクエア波や強いドラムは使わず、丸い音色のまま激しくなりすぎないようにする）
      const roots = [['D2', 'D3'], ['A2', 'A3'], ['B2', 'B3'], ['G2', 'G3']];
      const chords = [
        ['D4', 'F#4', 'A4', 'C#5', 'E5'],
        ['A3', 'C#4', 'E4', 'F#4', 'B4'],
        ['B3', 'D4', 'F#4', 'A4', 'C#5'],
        ['G3', 'B3', 'D4', 'F#4', 'A4']
      ];
      const melodies = [
        ['D5', 0, 'F#5', 0, 'A5', 0, 0, 'F#5', 0, 'E5', 0, 'D5', 0, 0, 0, 0],
        ['E5', 0, 'F#5', 0, 'A5', 0, 0, 'F#5', 0, 'E5', 0, 'C#5', 0, 0, 0, 0],
        ['D5', 0, 'F#5', 0, 'A5', 0, 'B5', 0, 'A5', 0, 'F#5', 0, 'D5', 0, 0, 0],
        ['B4', 0, 'D5', 0, 'F#5', 0, 0, 'A5', 0, 'F#5', 0, 'E5', 0, 'D5', 0, 0]
      ];
      const bar = Math.floor(step / 16) % 4;
      const s = step % 16;
      const root = roots[bar][0], rootHi = roots[bar][1];
      const ch = chords[bar];
      const hot = !!this.tension;

      // パッド：控えめに和音の色を添える
      if (s === 0) {
        for (let i = 0; i < 4; i++) {
          this._mpad(hz(ch[i]), t, stepDur * 15.5, i === 0 ? 'triangle' : 'sine', i === 0 ? 0.022 : 0.015, 0.12);
        }
      }

      // ベース：8分音符で軽く弾み、2拍目・4拍目裏でオクターブ上げる
      if (s % 2 === 0) {
        const up = s % 4 === 2;
        this._mtone(hz(up ? rootHi : root), t, stepDur * 1.8, 'triangle', up ? 0.062 : 0.09, null, { lowpass: 760 });
      }
      if (s === 3 || s === 7 || s === 11 || s === 15) {
        this._mtone(hz(root), t, stepDur * 0.8, 'triangle', 0.048, null, { lowpass: 700 });
      }

      // ドラム：やわらかい4つ打ちキック＋軽いスネア＋8分シェイカー
      if (s === 0 || s === 4 || s === 8 || s === 12) {
        this._mtone(128, t, 0.11, 'sine', s === 0 || s === 8 ? 0.09 : 0.075, 48);
      }
      if (s === 10) this._mtone(112, t, 0.08, 'sine', 0.034, 50);
      if (s === 4 || s === 12) {
        this._mnoise(t, 0.085, 0.052, 1900, 'bandpass', 1.2);
        this._mtone(185, t, 0.055, 'triangle', 0.032, 140);
      }
      if (s % 2 === 0) this._mnoise(t, 0.03, s % 4 === 2 ? 0.02 : 0.01, 7400, 'highpass');
      if (hot && s % 2 === 1) this._mnoise(t, 0.02, 0.006, 8600, 'highpass');

      // 16分の華やかなアルペジオ（1オクターブ上で明るく）
      const arp = [0, 2, 1, 3, 2, 4, 3, 2, 0, 2, 1, 3, 4, 3, 2, 1];
      const ax = arp[s];
      const accent = s % 4 === 0;
      this._mtone(hz(ch[ax]) * 2, t, stepDur * (accent ? 1.9 : 1.2), accent ? 'triangle' : 'sine', accent ? 0.034 : 0.023, null, { lowpass: 4400 });
      if (hot) {
        // 終盤は8分裏にベルを重ねて一段華やかに
        if (s % 4 === 2) this._mtone(hz(ch[(ax + 2) % ch.length]) * 2, t, stepDur * 1.6, 'sine', 0.016, null, { attack: 0.008 });
      }

      // リード：明るく歌うトライアングル＋オクターブ上をやさしく重ねる
      const melody = melodies[bar];
      const note = melody[s];
      if (note) {
        let len = 1;
        while (len < 6 && !melody[(s + len) % 16]) len++;
        const md = stepDur * (len + 0.8);
        this._mtone(hz(note), t, md, 'triangle', 0.062, null, { lowpass: 3400 });
        this._mtone(hz(note) * 0.5, t, md, 'triangle', hot ? 0.03 : 0.018, null, { lowpass: 1500 });
        this._mtone(hz(note) * 2, t + stepDur * 1.5, stepDur * 1.2, 'sine', 0.014, null, { attack: 0.015 });
      }

      // 終盤（残り1機など）：高音の持続とおだやかなフィルで華やかに
      if (hot && (s === 0 || s === 8)) {
        this._mtone(hz(ch[ch.length - 1]) * 2, t, stepDur * 5, 'sine', 0.018, null, { attack: 0.03 });
      }
      if (hot && s === 12) {
        this._mnoise(t, 0.07, 0.024, 2600, 'bandpass', 1.0);
      }
      // フレーズの締めくくりに小さなきらめき
      if (step % 32 === 30) {
        this._mtone(hz(ch[2]) * 2, t, stepDur * 2.6, 'sine', 0.016, null, { attack: 0.01 });
        this._mnoise(t, 0.07, 0.018, 3000, 'bandpass', 1.1);
      }
      if (s === 15) this._mnoise(t, 0.05, 0.014, 7200, 'highpass');
    }
  };

  SS.Audio = AudioSys;
})(typeof window !== 'undefined' ? window : globalThis);
