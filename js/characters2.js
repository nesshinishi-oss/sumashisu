/* =========================================================
 *  スマッシュシスターズ — characters2.js
 *  追加16ファイター（属性・武器・戦型・体格・シルエットすべて独自）
 *  ※ characters.js の SS.CHARACTERS / SS.CHAR_BY_ID に登録する
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});

  function mv(o) {
    const out = Object.assign({
      pose: 'slash',
      dur: 0.45,
      drift: 0.55,
      landingLag: 0.08,
      hitboxes: [],
      spawns: [],
      vel: [],
      events: []
    }, o);
    out.hitboxes = (o.hitboxes || []).map(function (h, i) {
      return Object.assign({
        t0: 0.08, t1: 0.16, x: 46, y: -48, w: 64, h: 48,
        damage: 8, angle: 38, bkb: 320, kbg: 5.5, dir: 1,
        group: 'h' + i, effect: 'slash'
      }, h);
    });
    out.spawns = (o.spawns || []).map(function (s, i) {
      return Object.assign({ t: 0.15 }, s, { index: i });
    });
    out.vel = (o.vel || []).slice().sort(function (a, b) { return a.t - b.t; });
    out.events = (o.events || []).slice().sort(function (a, b) { return a.t - b.t; });
    return out;
  }

  /* ---------------------------------------------------------
   *  13技の共通ビルダー
   *  cfg: power / speed / reach / effect / poses / jab / fwd / back /
   *       air / airF / airB / kGround / kGF / kGB / kAir / kAF / kAB /
   *       L / projKind / custom（個別上書き）
   * --------------------------------------------------------- */
  function buildMoves(cfg, names) {
    const S = cfg.speed || 1;
    const R = cfg.reach != null ? cfg.reach : 60;
    const PW = cfg.power != null ? cfg.power : 1;
    const E = cfg.effect || 'slash';
    const poses = cfg.poses || {};
    const d = function (v) { return Math.max(1, Math.round(v * PW)); };
    const bk = function (v) { return Math.round(v * (0.9 + 0.1 * PW)); };
    const kb = function (v) { return Math.round(v * (0.8 + 0.2 * PW) * 100) / 100; };
    const du = function (v) { return Math.round(v * S * 100) / 100; };
    function hit(t0, t1, x, y, w, h, dmg, ang, b, g, ex) {
      return Object.assign({
        t0: du(t0), t1: du(t1), x: x, y: y, w: w, h: h,
        damage: d(dmg), angle: ang, bkb: bk(b), kbg: kb(g), effect: E
      }, ex || {});
    }
    function proj(base, extra) {
      return Object.assign({
        kind: cfg.projKind || 'orb', w: 36, h: 36, speed: 560, vAngle: 0,
        life: 1.0, damage: 7, angle: 32, bkb: 285, kbg: 3.4
      }, base || {}, extra || {});
    }

    /* --- J（地上） --- */
    const jb = cfg.jab || {};
    const n = jb.hits || 3;
    const jTimes = n === 2 ? [0.09, 0.25] : (n === 4 ? [0.05, 0.11, 0.17, 0.25] : [0.06, 0.15, 0.26]);
    const jDmg = jb.dmg || (n === 2 ? [5, 8] : (n === 4 ? [3, 2, 2, 5] : [4, 3, 7]));
    const jabHits = [];
    for (let i = 0; i < n; i++) {
      const last = i === n - 1;
      jabHits.push(hit(jTimes[i], jTimes[i] + (last ? 0.08 : 0.06),
        R + (last ? 6 : -2), -48, last ? 72 : 62, last ? 52 : 46,
        jDmg[i], last ? (jb.angle != null ? jb.angle : 40) : 24, last ? 330 : 270, last ? 4.8 : 1.0,
        { group: last ? 'jf' : 'j' + i }));
    }
    const jG = mv({
      name: names[0], pose: poses.j_ground || 'slash', dur: du(0.42 + 0.025 * n), drift: 0.22,
      hitboxes: jabHits
    });

    const jGF = (function () {
      const f = cfg.fwd || {};
      return mv({
        name: names[1], pose: poses.j_ground_forward || (E === 'thrust' ? 'thrust' : 'slash'),
        dur: du(f.dur || 0.44), drift: 0.1,
        vel: [{ t: du(0.04), vx: f.vx != null ? f.vx : 160 }],
        hitboxes: [hit(0.11, 0.20, R + 10, f.y != null ? f.y : -46, f.w || 82, f.h || 70,
          f.dmg != null ? f.dmg : 10, f.angle != null ? f.angle : 36,
          f.bkb || 340, f.kbg || 6.5, { group: 'h0', effect: f.effect || E })]
      });
    })();

    const jGB = (function () {
      const b = cfg.back || {};
      return mv({
        name: names[2], pose: 'spin', dur: du(b.dur || 0.43), drift: 0.1,
        hitboxes: [hit(0.10, 0.20, -(R - 2), b.y != null ? b.y : -48, b.w || 84, b.h || 74,
          b.dmg != null ? b.dmg : 9, b.angle != null ? b.angle : 44,
          b.bkb || 335, b.kbg || 6.0, { group: 'h0', dir: -1, effect: b.effect || E })]
      });
    })();

    /* --- J（空中） --- */
    const jA = (function () {
      const a = cfg.air || {};
      const an = a.hits || 2;
      const aTimes = an === 3 ? [0.06, 0.16, 0.26] : [0.07, 0.19];
      const aDmg = a.dmg || (an === 3 ? [3, 3, 5] : [4, 6]);
      const sz = a.size || 1;
      const hbs = [];
      for (let i = 0; i < an; i++) {
        const last = i === an - 1;
        hbs.push(hit(aTimes[i], aTimes[i] + (last ? 0.08 : 0.06), 0, -48,
          (last ? 112 : 106) * sz, (last ? 84 : 78) * sz, aDmg[i],
          last ? 48 : 45, last ? 320 : 275, last ? 4.2 : 2.0,
          { group: last ? 'af' : 'a' + i, effect: a.effect || E }));
      }
      return mv({
        name: names[3], pose: poses.j_air || 'spin', dur: du(0.46), drift: 0.72,
        landingLag: du(0.09), hitboxes: hbs
      });
    })();

    const jAF = (function () {
      const f = cfg.airF || {};
      return mv({
        name: names[4], pose: poses.j_air_forward || 'slash', dur: du(f.dur || 0.43),
        drift: 0.55, landingLag: du(0.10),
        hitboxes: [hit(0.11, 0.19, R, f.y != null ? f.y : -46, f.w || 78, f.h || 68,
          f.dmg != null ? f.dmg : 10, f.angle != null ? f.angle : 36,
          f.bkb || 335, f.kbg || 6.2, { group: 'h0', effect: f.effect || E })]
      });
    })();

    const jAB = (function () {
      const b = cfg.airB || {};
      return mv({
        name: names[5], pose: poses.j_air_back || 'slash', dur: du(b.dur || 0.45),
        drift: 0.55, landingLag: du(0.11),
        hitboxes: [hit(0.12, 0.22, -(R - 4), b.y != null ? b.y : -46, b.w || 82, b.h || 74,
          b.dmg != null ? b.dmg : 10, b.angle != null ? b.angle : 44,
          b.bkb || 345, b.kbg || 6.6, { group: 'h0', dir: -1, effect: b.effect || E })]
      });
    })();

    /* --- K（地上） --- */
    const kG = (function () {
      const k = cfg.kGround || {};
      const p = proj({ ox: R - 12, oy: -52 }, k.proj || {});
      return mv({
        name: names[6], pose: 'cast', dur: du(k.dur || 0.50), drift: 0.25,
        events: [{ t: du(0.03), type: 'cast' }, { t: du(0.04), type: 'recoil', vx: -(k.recoil != null ? k.recoil : 50) }],
        spawns: [{ t: du(k.t != null ? k.t : 0.04), proj: p }]
      });
    })();

    const kGF = (function () {
      const k = cfg.kGF || {};
      const hbN = k.hits || 1;
      const hbs = [];
      if (hbN === 1) {
        hbs.push(hit(0.13, 0.32, R - 10, k.y != null ? k.y : -50, k.w || 86, k.h || 68,
          k.dmg != null ? k.dmg : 12, k.angle != null ? k.angle : 38,
          k.bkb || 370, k.kbg || 7.6, { group: 'h0', effect: k.effect || E }));
      } else {
        const tt = hbN === 2 ? [[0.11, 0.19], [0.22, 0.32]] : [[0.10, 0.16], [0.19, 0.25], [0.28, 0.36]];
        const dd = k.dmgArr || (hbN === 2 ? [5, 8] : [4, 4, 7]);
        for (let i = 0; i < hbN; i++) {
          const last = i === hbN - 1;
          hbs.push(hit(tt[i][0], tt[i][1], R - 10 + (last ? 4 : 0), k.y != null ? k.y : -50,
            last ? (k.w || 86) : (k.w ? k.w - 4 : 82), k.h || 68, dd[i],
            last ? (k.angle != null ? k.angle : 38) : 28,
            last ? (k.bkb || 370) : 275, last ? (k.kbg || 7.6) : 1.8,
            { group: last ? 'kf' : 'k' + i, effect: k.effect || E }));
        }
      }
      const evs = [{ t: du(0.04), type: 'lunge' }];
      if (k.armor) evs.push({ t: du(k.armor[0]), type: 'armor' });
      return mv({
        name: names[7], pose: poses.k_ground_forward || k.pose || 'dash', dur: du(k.dur || 0.58),
        drift: 0, slide: true, landingLag: du(k.landingLag || 0.14),
        armor: k.armor ? { t0: du(k.armor[0]), t1: du(k.armor[1]) } : undefined,
        events: evs,
        vel: [{ t: du(0.05), vx: 0 }, { t: du(0.13), vx: k.vx != null ? k.vx : 560 }, { t: du(0.34), vx: 140 }],
        hitboxes: hbs
      });
    })();

    const kGB = (function () {
      const k = cfg.kGB || {};
      const sp = [];
      if (k.proj) {
        sp.push({ t: du(k.t != null ? k.t : 0.05), proj: proj({ ox: -(R - 10), oy: -50, speed: 500, dir: -1, w: 34, h: 34, life: 0.82, damage: 6, angle: 34, bkb: 290, kbg: 3.2 }, k.proj) });
      }
      return mv({
        name: names[8], pose: 'spin', dur: du(k.dur || 0.49), drift: 0.1,
        events: [{ t: du(0.03), type: 'cast' }],
        hitboxes: [hit(0.11, 0.20, -(R - 4), -48, k.w || 82, k.h || 72,
          k.dmg != null ? k.dmg : 10, k.angle != null ? k.angle : 44,
          335, 6.1, { group: 'h0', dir: -1, effect: k.effect || E })],
        spawns: sp
      });
    })();

    /* --- K（空中） --- */
    const kA = (function () {
      const k = cfg.kAir || {};
      return mv({
        name: names[9], pose: 'burst', dur: du(k.dur || 0.46), drift: 0.75, landingLag: du(0.10),
        events: [{ t: du(0.08), type: 'lift', vy: k.lift != null ? k.lift : -170 }, { t: du(0.10), type: 'cast' }],
        hitboxes: [hit(0.11, 0.24, 0, -48, k.w || 122, k.h || 90,
          k.dmg != null ? k.dmg : 8, 55, 320, 4.9, { group: 'h0', effect: k.effect || 'burst' })]
      });
    })();

    const kAF = (function () {
      const k = cfg.kAF || {};
      if (k.proj) {
        const p = proj({ ox: 40, oy: -52, speed: 520, vAngle: -24, w: 34, h: 34, life: 0.9, damage: 8, angle: 42, bkb: 300, kbg: 4.2, gravity: 220 }, k.proj);
        return mv({
          name: names[10], pose: 'cast', dur: du(k.dur || 0.45), drift: 0.7, landingLag: du(0.10),
          events: [{ t: du(0.06), type: 'lift', vy: k.lift != null ? k.lift : -75 }, { t: du(0.08), type: 'cast' }],
          spawns: [{ t: du(0.05), proj: p }]
        });
      }
      return mv({
        name: names[10], pose: poses.k_air_forward || 'dash', dur: du(k.dur || 0.46),
        drift: 0.25, gravity: k.gravity != null ? k.gravity : 0.35, landingLag: du(0.13),
        events: [{ t: du(0.07), type: 'lunge', air: true }],
        vel: [{ t: du(0.08), vx: k.vx != null ? k.vx : 500, vy: k.vy != null ? k.vy : -70 }],
        hitboxes: [hit(0.08, 0.25, R - 10, k.y != null ? k.y : -48, k.w || 88, k.h || 68,
          k.dmg != null ? k.dmg : 11, k.angle != null ? k.angle : 35,
          k.bkb || 335, k.kbg || 6.3, { group: 'h0', effect: k.effect || E })]
      });
    })();

    const kAB = (function () {
      const k = cfg.kAB || {};
      if (k.proj) {
        const p = proj({ ox: -(R - 12), oy: -48, speed: 500, vAngle: 0, dir: -1, w: 34, h: 34, life: 0.82, damage: 7, angle: 36, bkb: 295, kbg: 3.6 }, k.proj);
        return mv({
          name: names[11], pose: 'cast', dur: du(k.dur || 0.45), drift: 0.7, landingLag: du(0.10),
          events: [{ t: du(0.04), type: 'lift', vy: k.lift != null ? k.lift : -80 }, { t: du(0.08), type: 'cast' }],
          spawns: [{ t: du(0.05), proj: p }]
        });
      }
      return mv({
        name: names[11], pose: 'spin', dur: du(k.dur || 0.45), drift: 0.5, landingLag: du(0.11),
        vel: [{ t: du(0.06), vx: -(k.vx != null ? k.vx : 140), vy: -45 }],
        hitboxes: [hit(0.11, 0.22, -(R - 6), -48, k.w || 84, k.h || 76,
          k.dmg != null ? k.dmg : 10, k.angle != null ? k.angle : 44,
          k.bkb || 345, k.kbg || 6.6, { group: 'h0', dir: -1, effect: k.effect || E })]
      });
    })();

    /* --- L（復帰技） --- */
    const lc = cfg.L || {};
    const lEv = [{ t: du(0.05), type: 'lunge', air: true, vy: lc.vy != null ? lc.vy : -900, vx: lc.vx != null ? lc.vx : 85, useInputDir: true }, { t: du(0.05), type: 'recovery' }];
    if (lc.armor) lEv.push({ t: du(lc.armor[0]), type: 'armor' });
    const lM = mv({
      name: names[12], pose: 'rise', dur: du(lc.dur || 0.52), drift: lc.drift != null ? lc.drift : 0.85,
      landingLag: du(0.15),
      rise: { until: du(lc.until || 0.28), scale: lc.scale != null ? lc.scale : 0.20 },
      armor: lc.armor ? { t0: du(lc.armor[0]), t1: du(lc.armor[1]) } : undefined,
      events: lEv,
      hitboxes: [hit(0.08, 0.32, lc.hx != null ? lc.hx : 14, lc.hy != null ? lc.hy : -78,
        lc.hw || 86, lc.hh || 124, lc.dmg != null ? lc.dmg : 11, 78,
        lc.bkb || 365, lc.kbg || 5.8, { group: 'h0', effect: lc.effect || 'rise' })]
    });

    const out = {
      j_ground: jG, j_ground_forward: jGF, j_ground_back: jGB,
      j_air: jA, j_air_forward: jAF, j_air_back: jAB,
      k_ground: kG, k_ground_forward: kGF, k_ground_back: kGB,
      k_air: kA, k_air_forward: kAF, k_air_back: kAB, l: lM
    };
    if (cfg.custom) {
      for (const key in cfg.custom) out[key] = cfg.custom[key];
    }
    return out;
  }

  /* ---------------------------------------------------------
   *  ユキ — 氷結のスケーター（氷・スケート刃／低空滑走）
   * --------------------------------------------------------- */
  const yuki = {
    id: 'yuki', name: 'ユキ', reading: 'YUKI', title: '氷結のスケーター',
    catch: '「すべるよ、止まれないけど——ついてこれる？」',
    profile: '氷の刃をまとったスケートで低く滑り込むスピード型。地上の滑走と素早い踏み込みに長けるが、空中では少し押されやすい。',
    theme: 'ice',
    colors: { main: '#6fe3ff', sub: '#e8fbff', dark: '#1c4f78', light: '#eafcff', glow: '#8ff2ff', skin: '#ffe6dc', hair: '#bfefff', hair2: '#ffffff' },
    stats: { weight: 88, runSpeed: 758, airSpeed: 390, jumpVel: 900, airJumpVel: 860, gravity: 2450, fallSpeed: 1205, hurtW: 36, hurtH: 80, height: 78 },
    glyph: ['滑走', '復帰', '急襲'],
    moves: buildMoves({
      speed: 0.95, power: 0.97, reach: 58, effect: 'slash', projKind: 'ice',
      jab: { hits: 3, dmg: [4, 3, 7] },
      fwd: { dmg: 10, vx: 190, angle: 34, w: 84, h: 68 },
      back: { dmg: 9 },
      air: { hits: 2, dmg: [4, 6], size: 1.02 },
      airF: { dmg: 10, w: 80, h: 66 },
      airB: { dmg: 10 },
      kGround: { proj: { ox: 60, oy: -50, speed: 720, vAngle: 0, w: 32, h: 30, life: 0.95, damage: 6, angle: 24, bkb: 275, kbg: 3.2 } },
      kGF: { vx: 640, hits: 2, dmgArr: [4, 7], dur: 0.56, w: 82, h: 62, y: -46 },
      kGB: { dmg: 9, proj: { ox: -48, oy: -34, speed: 560, w: 30, h: 28, life: 0.8, damage: 5, angle: 28, bkb: 280, kbg: 2.8 } },
      kAir: { lift: -160, dmg: 7, w: 114, h: 86 },
      kAF: { vx: 540, vy: -60, dmg: 10, w: 86, h: 64 },
      kAB: { proj: { ox: -46, oy: -46, speed: 520, w: 30, h: 28, life: 0.8, damage: 5, angle: 30, bkb: 280, kbg: 2.8 } },
      L: { vy: -970, vx: 110, drift: 1.0, dmg: 11, scale: 0.22, hw: 84, hh: 118 }
    }, ['氷刃三連', 'スライドエッジ', '後ろ滑り斬り', 'アイススピン', 'フロストダイブ', 'バックブリザード', 'アイシクルショット', 'ブリザードスライド', '後方氷弾', 'オーロラバースト', 'スケートダイブ', '後方氷刃', 'オーロラライズ']),
    range: 64, projectileMove: 'k_ground', projRange: 680
  };

  /* ---------------------------------------------------------
   *  ライカ — 雷鳴の槍騎兵（雷・大槍／長リーチ突進）
   * --------------------------------------------------------- */
  const raika = {
    id: 'raika', name: 'ライカ', reading: 'RAIKA', title: '雷鳴の槍騎兵',
    catch: '「一閃で終わらせる。雷に遅れるなよ！」',
    profile: '長身の槍使い。間合いの外から雷槍を突き込み、帯電した突進で一気に距離を詰める。大振りだが一撃のリーチと火力は随一。',
    theme: 'thunder',
    colors: { main: '#ffd23f', sub: '#7df9ff', dark: '#3a2d78', light: '#fff9db', glow: '#ffe066', skin: '#ffe1c4', hair: '#ffe86b', hair2: '#8fe9ff' },
    stats: { weight: 102, runSpeed: 392, airSpeed: 330, jumpVel: 835, airJumpVel: 790, gravity: 2380, fallSpeed: 1090, hurtW: 38, hurtH: 86, height: 90 },
    glyph: ['間合い', '貫通', '上昇'],
    moves: buildMoves({
      speed: 0.95, power: 1.06, reach: 78, effect: 'thrust', projKind: 'bolt',
      poses: { j_ground: 'thrust', j_ground_forward: 'thrust', j_air_forward: 'thrust' },
      jab: { hits: 3, dmg: [4, 3, 8], angle: 38 },
      fwd: { dmg: 13, vx: 170, w: 96, h: 56, y: -50, angle: 34 },
      back: { dmg: 12, w: 96, h: 60 },
      air: { hits: 2, dmg: [4, 7], size: 1.06 },
      airF: { dmg: 11, w: 94, h: 60, y: -48 },
      airB: { dmg: 11, w: 90, h: 66 },
      kGround: { proj: { ox: 68, oy: -54, speed: 2060, vAngle: 0, w: 46, h: 26, life: 0.8, damage: 24, angle: 26, bkb: 290, kbg: 6.6 } },
      kGF: { vx: 660, dmg: 14, dur: 0.62, w: 100, h: 54, y: -50, armor: [0.08, 0.30], angle: 36, bkb: 380, kbg: 7.9 },
      kGB: { dmg: 10, proj: { ox: -60, oy: -50, speed: 700, w: 42, h: 24, life: 0.7, damage: 5, angle: 28, bkb: 285, kbg: 3.0 } },
      kAir: { lift: -175, dmg: 9, w: 124, h: 84 },
      kAF: { vx: 560, vy: -50, dmg: 12, w: 100, h: 58, y: -48 },
      kAB: { dmg: 11, w: 88, h: 70 },
      L: { vy: -1180, vx: 60, drift: 0.55, dmg: 13, scale: 0.28, armor: [0.03, 0.20], hw: 84, hh: 130, until: 0.27 }
    }, ['雷槍三連突き', '稲妻突き', '雷返し', '雷光回転', '落雷突き', '逆雷', 'サンダーボルト', '雷光突進', '後方放電', '雷鳴バースト', '迅雷落とし', '雷槍返し', '天雷昇槍']),
    range: 86, projectileMove: 'k_ground', projRange: 690
  };

  /* ---------------------------------------------------------
   *  マリン — 潮流のムチ使い（水・水流ムチ／中距離の手数）
   * --------------------------------------------------------- */
  const marin = {
    id: 'marin', name: 'マリン', reading: 'MARIN', title: '潮流のムチ使い',
    catch: '「そのくらいの波じゃ、まだまだ沈まないよ！」',
    profile: 'しなやかな水流のムチを操る中距離型。縦横にしなる攻撃で相手を絡め取り、水弾で浮いたところを畳みかける。',
    theme: 'water',
    colors: { main: '#2aa8ff', sub: '#b8f3ff', dark: '#0e3d6e', light: '#e6f9ff', glow: '#6fd6ff', skin: '#ffe3cf', hair: '#3bc3e6', hair2: '#9df0ff' },
    stats: { weight: 94, runSpeed: 410, airSpeed: 360, jumpVel: 855, airJumpVel: 805, gravity: 2320, fallSpeed: 1070, hurtW: 38, hurtH: 82, height: 84 },
    glyph: ['中距離', '手数', '水しぶき'],
    moves: buildMoves({
      speed: 0.99, power: 0.98, reach: 72, effect: 'slash', projKind: 'water',
      jab: { hits: 3, dmg: [4, 6, 7] },
      fwd: { dmg: 18, vx: 130, w: 96, h: 60, y: -48 },
      back: { dmg: 12, w: 94, h: 78 },
      air: { hits: 2, dmg: [4, 6], size: 1.16 },
      airF: { dmg: 10, w: 88, h: 64 },
      airB: { dmg: 10, w: 90, h: 76 },
      kGround: { proj: { ox: 66, oy: -50, speed: 660, vAngle: 0, w: 44, h: 34, life: 1.0, damage: 26.67, angle: 34, bkb: 300, kbg: 3.4, wobble: 10 } },
      kGF: { vx: 540, hits: 2, dmgArr: [5, 8], dur: 0.60, w: 86, h: 68, y: -46 },
      kGB: { dmg: 10, proj: { ox: -56, oy: -48, speed: 540, w: 40, h: 32, life: 0.9, damage: 6, angle: 30, bkb: 295, kbg: 3.2, wobble: 8 } },
      kAir: { lift: -160, dmg: 8, w: 120, h: 92 },
      kAF: { vx: 480, vy: -60, dmg: 11, w: 88, h: 68 },
      kAB: { proj: { ox: -52, oy: -46, speed: 520, w: 40, h: 32, life: 0.85, damage: 6, angle: 32, bkb: 295, kbg: 3.2, wobble: 8 } },
      L: { vy: -930, vx: 90, drift: 0.95, dmg: 11, hw: 92, hh: 120 }
    }, ['潮流三連撃', 'ウェーブラッシュ', '返し波', 'スプラッシュホイール', 'タイダルダイブ', 'バックウェーブ', 'ウォーターカッター', '激流ムチ', '後方潮弾', '潮騒バースト', '飛沫急襲', '返し水刃', 'タイダルライズ']),
    range: 76, projectileMove: 'k_ground', projRange: 570
  };

  /* ---------------------------------------------------------
   *  カナデ — 音色の吟遊詩人（音・リュート／低重力の遠距離型）
   * --------------------------------------------------------- */
  const kanade = {
    id: 'kanade', name: 'カナデ', reading: 'KANADE', title: '音色の吟遊詩人',
    catch: '「この旋律、最後まで聴いていってね。」',
    profile: '小さな体でゆったりと宙を漂う音の魔術師。近接は頼りないが、音符の飛び道具を曲線的にばらまき、低重力で相手を翻弄する。',
    theme: 'sound',
    colors: { main: '#c78bff', sub: '#ffe08a', dark: '#43246b', light: '#f6ecff', glow: '#e3b3ff', skin: '#ffe5d6', hair: '#f2b5ff', hair2: '#fff1c2' },
    stats: { weight: 86, runSpeed: 270, airSpeed: 400, jumpVel: 750, airJumpVel: 920, gravity: 1750, fallSpeed: 670, hurtW: 33, hurtH: 76, height: 72 },
    glyph: ['音色', '滞空', '近接苦手'],
    moves: buildMoves({
      speed: 1.04, power: 0.82, reach: 50, effect: 'blunt', projKind: 'note',
      poses: { j_air: 'spin', j_ground_forward: 'slash' },
      jab: { hits: 2, dmg: [4, 6] },
      fwd: { dmg: 8, vx: 120, w: 74, h: 62 },
      back: { dmg: 8, w: 78, h: 68 },
      air: { hits: 2, dmg: [3, 5], size: 0.96 },
      airF: { dmg: 8, w: 72, h: 62 },
      airB: { dmg: 8, w: 76, h: 68 },
      kGround: { proj: { ox: 52, oy: -50, speed: 670, vAngle: 0, w: 36, h: 36, life: 1.35, damage: 28, angle: 36, bkb: 295, kbg: 3.6, wobble: 24 } },
      kGF: { vx: 400, dmg: 11, dur: 0.58, w: 78, h: 64 },
      kGB: { dmg: 8, proj: { ox: -46, oy: -48, speed: 480, w: 32, h: 32, life: 0.85, damage: 5, angle: 34, bkb: 290, kbg: 3.2, wobble: 20 } },
      kAir: { lift: -190, dmg: 7, w: 116, h: 88 },
      kAF: { proj: { ox: 42, oy: -52, speed: 480, vAngle: -24, w: 34, h: 34, life: 0.9, damage: 8, angle: 42, bkb: 300, kbg: 4.2, gravity: 160, wobble: 14 }, lift: -80 },
      kAB: { proj: { ox: -40, oy: -48, speed: 470, w: 32, h: 32, life: 0.85, damage: 6, angle: 36, bkb: 295, kbg: 3.6, wobble: 22 } },
      L: { vy: -840, vx: 95, drift: 1.15, dmg: 10, scale: 0.16, hw: 84, hh: 112, dur: 0.56 }
    }, ['二連リュート', 'ハーモニーストライク', 'バックビート', 'トレモロスピン', 'ディミヌエンド', 'リフレイン', 'メロディショット', 'クレッシェンド', '後方ハミング', 'フォルテバースト', '音符の弧', '残響バック', 'アンダンテライズ']),
    range: 56, projectileMove: 'k_ground', projRange: 600
  };

  /* ---------------------------------------------------------
   *  ルミナ — 光の守護騎士（光・レイピアと聖盾／守って反撃）
   * --------------------------------------------------------- */
  const lumina = {
    id: 'lumina', name: 'ルミナ', reading: 'LUMINA', title: '光の守護騎士',
    catch: '「この盾の向こう側に、誰も傷つけさせはしない。」',
    profile: '聖盾を構えて相手の攻撃を受け止め、細剣と光弾で反撃する守備型。アーマー付きの踏み込みと復帰技で、押し負けにくい。',
    theme: 'light',
    colors: { main: '#ffd86b', sub: '#9fe8ff', dark: '#4a3d86', light: '#fffbe6', glow: '#ffe9a0', skin: '#fff0df', hair: '#f6e7b0', hair2: '#ffffff' },
    stats: { weight: 104, runSpeed: 380, airSpeed: 340, jumpVel: 845, airJumpVel: 800, gravity: 2300, fallSpeed: 1060, hurtW: 40, hurtH: 84, height: 86 },
    glyph: ['守備', '反撃', '光刃'],
    moves: buildMoves({
      speed: 0.97, power: 1.03, reach: 68, effect: 'slash', projKind: 'light',
      poses: { j_ground: 'slash', j_ground_forward: 'thrust', j_air_forward: 'thrust' },
      jab: { hits: 3, dmg: [4, 3, 8] },
      fwd: { dmg: 14, vx: 150, angle: 34, w: 88, h: 58, y: -48, effect: 'thrust' },
      back: { dmg: 10 },
      air: { hits: 2, dmg: [4, 7], size: 1.04 },
      airF: { dmg: 11, effect: 'thrust', w: 88, h: 58, y: -48 },
      airB: { dmg: 11 },
      kGround: { proj: { ox: 64, oy: -52, speed: 600, vAngle: 0, w: 40, h: 40, life: 1.0, damage: 8, angle: 34, bkb: 300, kbg: 7.6 } },
      kGF: { vx: 500, dmg: 13, dur: 0.60, w: 84, h: 78, y: -50, armor: [0.06, 0.30], effect: 'blunt', angle: 36, bkb: 375, kbg: 7.7 },
      kGB: { dmg: 10, w: 86, h: 80 },
      kAir: { lift: -165, dmg: 8, w: 120, h: 92 },
      kAF: { vx: 470, vy: -60, dmg: 11, w: 88, h: 62, effect: 'thrust' },
      kAB: { proj: { ox: -52, oy: -50, speed: 520, w: 34, h: 34, life: 0.85, damage: 5, angle: 30, bkb: 290, kbg: 3.0 } },
      L: { vy: -1020, vx: 70, drift: 0.65, dmg: 12, scale: 0.24, armor: [0.03, 0.24], hw: 86, hh: 124, until: 0.28 }
    }, ['聖光三連剣', 'ルミナスレイピア', '聖盾返し', '光輪スピン', 'セイントスラスト', '後光斬り', 'ホーリーオーブ', 'シールドチャージ', '後方聖盾', 'プリズムバースト', '光速突き', '後方光弾', '聖光昇天']),
    range: 74, projectileMove: 'k_ground', projRange: 600
  };

  /* ---------------------------------------------------------
   *  ノクス — 影渡りの忍（影・鎖鎌／高速連撃）
   * --------------------------------------------------------- */
  const nox = {
    id: 'nox', name: 'ノクス', reading: 'NOX', title: '影渡りの忍',
    catch: '「影を踏んだ瞬間に、もう遅い。」',
    profile: '鎖鎌と手裏剣を操る高速忍者。小柄な体格で手数が多く、素早い踏み込みと4連撃で相手の隙を逃さない。',
    theme: 'shadow',
    colors: { main: '#7b6cff', sub: '#ff5c9e', dark: '#1a1440', light: '#e6e1ff', glow: '#9a8cff', skin: '#f0e0d6', hair: '#2a2550', hair2: '#7b6cff' },
    stats: { weight: 85, runSpeed: 500, airSpeed: 500, jumpVel: 875, airJumpVel: 830, gravity: 2380, fallSpeed: 1120, hurtW: 35, hurtH: 78, height: 78 },
    glyph: ['奇襲', '機動', '連撃'],
    moves: buildMoves({
      speed: 0.93, power: 0.95, reach: 54, effect: 'slash', projKind: 'shadow',
      jab: { hits: 4, dmg: [3, 2, 2, 5] },
      fwd: { dmg: 10, vx: 180, angle: 34, w: 78, h: 64 },
      back: { dmg: 9 },
      air: { hits: 2, dmg: [5, 7], size: 1.1 },
      airF: { dmg: 10, w: 80, h: 64 },
      airB: { dmg: 10 },
      kGround: { proj: { ox: 56, oy: -48, speed: 660, vAngle: 0, w: 32, h: 32, life: 0.8, damage: 6, angle: 26, bkb: 280, kbg: 3.3 } },
      kGF: { vx: 600, dmg: 11, dur: 0.54, w: 84, h: 64, y: -46, angle: 36, bkb: 365, kbg: 7.3 },
      kGB: { dmg: 9, proj: { ox: -46, oy: -46, speed: 600, w: 30, h: 30, life: 0.68, damage: 5, angle: 28, bkb: 280, kbg: 3.0 } },
      kAir: { lift: -185, dmg: 8, w: 118, h: 88 },
      kAF: { vx: 560, vy: -60, dmg: 11, w: 84, h: 64 },
      kAB: { dmg: 10, w: 82, h: 70 },
      L: { vy: -990, vx: 95, drift: 1.0, dmg: 11, hw: 82, hh: 118 }
    }, ['影連撃', '忍刀袈裟斬り', '鎖鎌返し', '影旋風', '影走り斬り', '逆影', '手裏剣', '影渡り', '後方手裏剣', '闇夜バースト', '虚空斬り', '後方影斬り', '影昇り']),
    range: 60, projectileMove: 'k_ground', projRange: 540
  };

  /* ---------------------------------------------------------
   *  フローラ — 花園の収穫者（花・大鎌／広範囲の薙ぎ払い）
   * --------------------------------------------------------- */
  const flora = {
    id: 'flora', name: 'フローラ', reading: 'FLORA', title: '花園の収穫者',
    catch: '「咲いた命は、わたしが摘み取るわ。」',
    profile: '花の大鎌を振るう広範囲アタッカー。大きく弧を描く攻撃と舞い散る花びらで、相手をまとめて刈り取る。',
    theme: 'flower',
    colors: { main: '#ff6fa8', sub: '#9dff8a', dark: '#5a214e', light: '#ffeaf3', glow: '#ff9cc4', skin: '#ffe6d6', hair: '#ff9ac2', hair2: '#b6ff9e' },
    stats: { weight: 92, runSpeed: 398, airSpeed: 352, jumpVel: 850, airJumpVel: 805, gravity: 2240, fallSpeed: 1040, hurtW: 37, hurtH: 82, height: 82 },
    glyph: ['リーチ', '花吹雪', '広範囲'],
    moves: buildMoves({
      speed: 0.96, power: 1.02, reach: 76, effect: 'slash', projKind: 'petal',
      poses: { j_air: 'spin', j_air_forward: 'slash', j_air_back: 'spin' },
      jab: { hits: 3, dmg: [4, 3, 8] },
      fwd: { dmg: 15, vx: 150, angle: 38, w: 98, h: 84, y: -48, bkb: 350, kbg: 6.8 },
      back: { dmg: 10, w: 94, h: 86, bkb: 345, kbg: 6.4 },
      air: { hits: 3, dmg: [3, 3, 5], size: 1.12 },
      airF: { dmg: 11, w: 92, h: 82 },
      airB: { dmg: 11, w: 90, h: 84 },
      kGround: { proj: { ox: 70, oy: -50, speed: 460, vAngle: 0, w: 44, h: 44, life: 1.15, damage: 6, angle: 40, bkb: 295, kbg: 3.4, wobble: 22 } },
      kGF: { vx: 500, hits: 2, dmgArr: [4, 8], dur: 0.60, w: 92, h: 80, y: -48 },
      kGB: { dmg: 10, proj: { ox: -60, oy: -50, speed: 430, w: 42, h: 42, life: 0.95, damage: 5, angle: 38, bkb: 295, kbg: 3.2, wobble: 18 } },
      kAir: { lift: -170, dmg: 8, w: 128, h: 96 },
      kAF: { vx: 450, vy: -50, dmg: 11, w: 90, h: 80 },
      kAB: { proj: { ox: -56, oy: -48, speed: 420, vAngle: 10, w: 40, h: 40, life: 0.9, damage: 6, angle: 40, bkb: 300, kbg: 3.4, wobble: 24, gravity: 120 } },
      L: { vy: -930, vx: 80, drift: 0.95, dmg: 11, hw: 94, hh: 128 }
    }, ['花鋏三連', 'ガーデンリーパー', '返し花鋏', 'フラワーサイクロン', 'ブルームダイブ', 'バックブロッサム', 'ペタルショット', 'ブロッサムスライド', '後方花吹雪', '花嵐バースト', '花びら舞踏', '後方花弾', 'ブルームライズ']),
    range: 82, projectileMove: 'k_ground', projRange: 530
  };

  /* ---------------------------------------------------------
   *  アーチェ — 月弓の狙撃手（月・弓／曲射の遠距離型）
   * --------------------------------------------------------- */
  const archer = {
    id: 'archer', name: 'アーチェ', reading: 'ARCHE', title: '月弓の狙撃手',
    catch: '「月の届くところまで、逃げても無駄よ。」',
    profile: '月の光を矢に変えて放つ狙撃手。高速の直線矢と山なりの曲射矢を使い分け、遠くから一方的に攻め立てる。',
    theme: 'moon',
    colors: { main: '#a7c8ff', sub: '#ffe9a8', dark: '#232f6b', light: '#eef4ff', glow: '#cfe2ff', skin: '#ffe4d2', hair: '#5566c9', hair2: '#a7c8ff' },
    stats: { weight: 88, runSpeed: 372, airSpeed: 356, jumpVel: 860, airJumpVel: 820, gravity: 2200, fallSpeed: 1020, hurtW: 36, hurtH: 82, height: 84 },
    glyph: ['狙撃', '曲射', '間合い'],
    moves: buildMoves({
      speed: 0.98, power: 0.9, reach: 56, effect: 'blunt', projKind: 'arrow',
      poses: { j_ground: 'slash', j_air: 'spin', j_ground_forward: 'slash' },
      jab: { hits: 2, dmg: [4, 7] },
      fwd: { dmg: 9, vx: 140, w: 80, h: 64, effect: 'blunt' },
      back: { dmg: 8, w: 84, h: 70 },
      air: { hits: 2, dmg: [3, 5], size: 1.0 },
      airF: { dmg: 9, w: 78, h: 64 },
      airB: { dmg: 9, w: 82, h: 68 },
      kGround: { proj: { ox: 58, oy: -52, speed: 790, vAngle: 0, w: 46, h: 22, life: 2.3, damage: 36, angle: 28, bkb: 300, kbg: 4.0 } },
      kGF: { vx: 480, dmg: 11, dur: 0.58, w: 84, h: 60, y: -44, effect: 'kick', angle: 38, bkb: 360, kbg: 7.2 },
      kGB: { dmg: 8, proj: { ox: -52, oy: -50, speed: 720, w: 42, h: 20, life: 1.6, damage: 36, angle: 28, bkb: 295, kbg: 3.4 } },
      kAir: { lift: -170, dmg: 7, w: 118, h: 88 },
      kAF: { proj: { ox: 40, oy: -50, speed: 600, vAngle: -22, w: 44, h: 20, life: 1.9, damage: 24, angle: 40, bkb: 310, kbg: 4.6, gravity: 380 } },
      kAB: { proj: { ox: -46, oy: -48, speed: 640, w: 42, h: 20, life: 1.6, damage: 21.34, angle: 36, bkb: 295, kbg: 3.2 } },
      L: { vy: -950, vx: 75, drift: 0.9, dmg: 10, hw: 82, hh: 114 }
    }, ['弓打ち二連', '三日月弓打ち', '返し弓', 'ムーンサルト', '弦月蹴り', '後ろ弓打ち', 'ムーンアロー', 'スカイキック', '後方月光矢', 'トワイライトバースト', '降月の矢', '後方跳び矢', '月昇ライズ']),
    range: 60, projectileMove: 'k_ground', projRange: 900
  };

  /* ---------------------------------------------------------
   *  リン — 気功の拳士（気・拳法／近距離ラッシュ）
   * --------------------------------------------------------- */
  const lin = {
    id: 'lin', name: 'リン', reading: 'LIN', title: '気功の拳士',
    catch: '「迷いのない拳だけが、風を切る。」',
    profile: '武器を持たない体術の使い手。間合いは短いが、素早い連撃と3段の踏み込みで一気に畳みかける。気功弾で中距離も補える。',
    theme: 'chi',
    colors: { main: '#ff8a4c', sub: '#fff07a', dark: '#6b2a1e', light: '#fff1e0', glow: '#ffb05c', skin: '#ffd9b8', hair: '#3b2a30', hair2: '#ff8a4c' },
    stats: { weight: 93, runSpeed: 448, airSpeed: 380, jumpVel: 865, airJumpVel: 820, gravity: 2380, fallSpeed: 1090, hurtW: 38, hurtH: 82, height: 82 },
    glyph: ['連撃', '近距離', '踏み込み'],
    moves: buildMoves({
      speed: 0.93, power: 1.0, reach: 56, effect: 'blunt', projKind: 'chi',
      poses: { j_ground_forward: 'thrust', j_air: 'spin', j_air_back: 'spin' },
      jab: { hits: 4, dmg: [3, 2, 2, 5], angle: 42 },
      fwd: { dmg: 10, vx: 200, angle: 38, w: 76, h: 60, y: -48, effect: 'thrust' },
      back: { dmg: 9, w: 78, h: 68 },
      air: { hits: 3, dmg: [3, 3, 5], size: 1.02 },
      airF: { dmg: 10, w: 80, h: 64 },
      airB: { dmg: 10, w: 82, h: 70, effect: 'kick' },
      kGround: { proj: { ox: 58, oy: -50, speed: 500, vAngle: 0, w: 46, h: 46, life: 1.0, damage: 8, angle: 38, bkb: 305, kbg: 4.0 } },
      kGF: { vx: 620, hits: 3, dmgArr: [4, 4, 7], dur: 0.60, w: 84, h: 62, y: -46 },
      kGB: { dmg: 10, w: 80, h: 70 },
      kAir: { lift: -180, dmg: 8, w: 122, h: 92 },
      kAF: { vx: 540, vy: -70, dmg: 12, w: 86, h: 68, effect: 'kick' },
      kAB: { dmg: 11, w: 84, h: 72, effect: 'kick' },
      L: { vy: -990, vx: 90, drift: 0.9, dmg: 12, hw: 84, hh: 122 }
    }, ['連打四連撃', '崩山拳', '振り向き肘打ち', '旋風脚', '飛び膝蹴り', '後ろ回し蹴り', '気功弾', '無影連脚', '後方気功', '気爆発', '気合い急襲', '後方蹴り', '気昇拳']),
    range: 62, projectileMove: 'k_ground', projRange: 425
  };

  /* ---------------------------------------------------------
   *  プリマ — 情熱の舞踏家（舞・扇子／回転舞踏）
   * --------------------------------------------------------- */
  const prima = {
    id: 'prima', name: 'プリマ', reading: 'PRIMA', title: '情熱の舞踏家',
    catch: '「さあ、最後の一舞よ。目を離さないで！」',
    profile: '扇子をひらめかせ、踊るように戦う舞踏家。回転を伴う攻撃が多く、舞い戻る扇で相手の動きを封じる。',
    theme: 'dance',
    colors: { main: '#e23f6e', sub: '#ffcf5c', dark: '#4a102c', light: '#ffe4ec', glow: '#ff6f96', skin: '#ffdcc6', hair: '#2c1a2e', hair2: '#ffcf5c' },
    stats: { weight: 87, runSpeed: 452, airSpeed: 405, jumpVel: 862, airJumpVel: 820, gravity: 2350, fallSpeed: 1000, hurtW: 36, hurtH: 80, height: 85 },
    glyph: ['舞踏', '回転', '華麗'],
    moves: buildMoves({
      speed: 0.95, power: 0.98, reach: 64, effect: 'slash', projKind: 'fan',
      poses: { j_ground: 'spin', j_ground_back: 'spin', j_air: 'spin', j_air_forward: 'spin', j_air_back: 'spin' },
      jab: { hits: 3, dmg: [4, 3, 7] },
      fwd: { dmg: 11, vx: 160, angle: 36, w: 88, h: 72 },
      back: { dmg: 10, w: 88, h: 78 },
      air: { hits: 3, dmg: [3, 3, 5], size: 1.06 },
      airF: { dmg: 11, w: 86, h: 72 },
      airB: { dmg: 10, w: 86, h: 76 },
      kGround: { proj: { ox: 60, oy: -50, speed: 520, vAngle: 0, w: 48, h: 48, life: 1.05, damage: 7, angle: 38, bkb: 300, kbg: 3.6, wobble: 16 } },
      kGF: { vx: 560, hits: 2, dmgArr: [5, 8], dur: 0.58, w: 88, h: 72, y: -48 },
      kGB: { dmg: 10, proj: { ox: -54, oy: -50, speed: 500, w: 44, h: 44, life: 0.9, damage: 6, angle: 36, bkb: 295, kbg: 3.4, wobble: 14 } },
      kAir: { lift: -175, dmg: 8, w: 124, h: 96 },
      kAF: { vx: 500, vy: -40, dmg: 11, w: 88, h: 74 },
      kAB: { proj: { ox: -50, oy: -50, speed: 470, w: 42, h: 42, life: 0.9, damage: 6, angle: 36, bkb: 295, kbg: 3.4, wobble: 18 } },
      L: { vy: -940, vx: 105, drift: 1.0, dmg: 11, hw: 90, hh: 120 }
    }, ['情熱三連舞', 'フラメンコステップ', 'バックターン', '舞踏旋風', '舞踏落とし', 'バックフィン', 'アバニコショット', '旋風ステップ', '後方アバニコ', 'フィナーレバースト', '舞踏急襲', '後方扇舞', '情熱の舞い上がり']),
    range: 68, projectileMove: 'k_ground', projRange: 550
  };

  /* ---------------------------------------------------------
   *  クロノ — 時計仕掛けの魔導士（時・歯車／時間差設置）
   * --------------------------------------------------------- */
  const chrono = {
    id: 'chrono', name: 'クロノ', reading: 'CHRONO', title: '時計仕掛けの魔導士',
    catch: '「時は動き出す。きみの負けも、同時にね。」',
    profile: '歯車を投げ、時間差で二つの軌道を描く設置型の魔導士。動きは遅いが、重なる歯車と長く残る弾で相手の動きを制限する。',
    theme: 'time',
    colors: { main: '#f2c14e', sub: '#7de0e6', dark: '#3d3155', light: '#fff5d6', glow: '#ffe08a', skin: '#ffe4d2', hair: '#8c7bb5', hair2: '#f2c14e' },
    stats: { weight: 89, runSpeed: 356, airSpeed: 320, jumpVel: 825, airJumpVel: 785, gravity: 2220, fallSpeed: 1010, hurtW: 36, hurtH: 80, height: 79 },
    glyph: ['設置', '時間差', '歯車'],
    moves: buildMoves({
      speed: 0.97, power: 0.96, reach: 58, effect: 'blunt', projKind: 'gear',
      poses: { j_ground_forward: 'thrust', j_air: 'spin' },
      jab: { hits: 3, dmg: [4, 3, 6] },
      fwd: { dmg: 13, vx: 150, angle: 34, w: 84, h: 66 },
      back: { dmg: 10 },
      air: { hits: 2, dmg: [5, 6], size: 1.32 },
      airF: { dmg: 11, w: 84, h: 68 },
      airB: { dmg: 10 },
      kGround: { proj: { ox: 60, oy: -56, speed: 430, vAngle: 0, w: 48, h: 48, life: 1.15, damage: 7, angle: 36, bkb: 300, kbg: 3.6 } },
      kGF: { vx: 480, dmg: 11, dur: 0.58, w: 86, h: 72, y: -48 },
      kGB: { dmg: 9, proj: { ox: -52, oy: -48, speed: 400, w: 42, h: 42, life: 0.9, damage: 5, angle: 34, bkb: 290, kbg: 3.2 } },
      kAir: { lift: -160, dmg: 8, w: 118, h: 88 },
      kAF: { proj: { ox: 42, oy: -52, speed: 450, vAngle: -18, w: 44, h: 44, life: 0.85, damage: 8, angle: 40, bkb: 305, kbg: 4.2, gravity: 200 } },
      kAB: { dmg: 9, w: 84, h: 72 },
      L: { vy: -920, vx: 85, drift: 0.9, dmg: 11, hw: 88, hh: 118 },
      custom: {
        k_ground: mv({
          name: 'ツインギア', pose: 'cast', dur: 0.62, drift: 0.2,
          events: [{ t: 0.03, type: 'cast' }, { t: 0.22, type: 'cast' }],
          spawns: [
            { t: 0.04, proj: { kind: 'gear', ox: 56, oy: -56, speed: 430, vAngle: 0, w: 46, h: 46, life: 1.0, damage: 6, angle: 34, bkb: 290, kbg: 3.2 } },
            { t: 0.24, proj: { kind: 'gear', ox: 56, oy: -34, speed: 470, vAngle: 6, w: 42, h: 42, life: 0.95, damage: 6, angle: 34, bkb: 290, kbg: 3.2 } }
          ]
        })
      }
    }, ['歯車三連撃', 'クロックハンド', '逆回転', 'スピンギア', 'タイムダイブ', 'リワインド', 'ツインギア', 'ゼンマイ突進', '後方歯車', 'タイムバースト', 'シンクロギア', '後方ギア投げ', 'クロックアセンション']),
    range: 62, projectileMove: 'k_ground', projRange: 540
  };

  /* ---------------------------------------------------------
   *  ノア — 重力を操る魔女（重力・鉄球フレイル／浮遊重量級）
   * --------------------------------------------------------- */
  const noa = {
    id: 'noa', name: 'ノア', reading: 'NOA', title: '重力を操る魔女',
    catch: '「重たいでしょう？ わたしの引力からは、逃げられないわ。」',
    profile: '鉄球のフレイルを振るい、重力を操る重量級。動きはゆったりだが、低重力で長く浮き、一撃の重さと浮遊復帰を併せ持つ。',
    theme: 'gravity',
    colors: { main: '#8f7bff', sub: '#ff9de0', dark: '#241a52', light: '#ece8ff', glow: '#b3a2ff', skin: '#ffe3d4', hair: '#c7b8ff', hair2: '#ff9de0' },
    stats: { weight: 114, runSpeed: 330, airSpeed: 372, jumpVel: 880, airJumpVel: 840, gravity: 1680, fallSpeed: 680, hurtW: 42, hurtH: 86, height: 86 },
    glyph: ['浮遊', '鉄球', '高火力'],
    moves: buildMoves({
      speed: 0.92, power: 1.12, reach: 74, effect: 'blunt', projKind: 'gravity',
      poses: { j_ground_forward: 'slam', j_ground_back: 'spin', j_air: 'spin', j_air_forward: 'slam', j_air_back: 'spin' },
      jab: { hits: 2, dmg: [6, 9] },
      fwd: { dmg: 13, vx: 140, angle: 38, bkb: 365, kbg: 7.3, w: 94, h: 84, y: -48 },
      back: { dmg: 12, angle: 46, bkb: 350, kbg: 6.8, w: 92, h: 90 },
      air: { hits: 2, dmg: [5, 8], size: 1.15 },
      airF: { dmg: 13, angle: -50, bkb: 320, kbg: 5.6, w: 90, h: 84, y: -34, effect: 'blunt' },
      airB: { dmg: 12, angle: 45, bkb: 350, kbg: 6.8, w: 94, h: 86 },
      kGround: { proj: { ox: 64, oy: -50, speed: 330, vAngle: 0, w: 56, h: 56, life: 1.5, damage: 9, angle: 40, bkb: 320, kbg: 4.2 } },
      kGF: { vx: 460, dmg: 14, dur: 0.62, w: 92, h: 84, y: -46, armor: [0.08, 0.32], effect: 'blunt', angle: 38, bkb: 380, kbg: 7.9 },
      kGB: { dmg: 11, proj: { ox: -58, oy: -50, speed: 300, w: 50, h: 50, life: 1.1, damage: 6, angle: 38, bkb: 310, kbg: 3.6 } },
      kAir: { lift: -150, dmg: 9, w: 126, h: 96 },
      kAF: { vx: 440, vy: 80, dmg: 13, gravity: 0.4, w: 90, h: 84, y: -40, effect: 'blunt' },
      kAB: { proj: { ox: -52, oy: -50, speed: 300, w: 48, h: 48, life: 1.0, damage: 7, angle: 38, bkb: 310, kbg: 3.6 } },
      L: { vy: -860, vx: 80, drift: 1.05, dmg: 12, scale: 0.16, until: 0.32, hw: 90, hh: 122 }
    }, ['鉄球二連', 'グラビティスイング', '返し鉄球', '重心回転', '落下鉄球', 'バックフレイル', '重力球', 'メテオスイング', '後方重力球', 'グラビティバースト', '鉄球落下', '後方重力弾', '反重力ライズ']),
    range: 80, projectileMove: 'k_ground', projRange: 460
  };

  /* ---------------------------------------------------------
   *  ティタニア — 鋼の城塞騎士（鋼・大剣と重装／最重量パワー）
   * --------------------------------------------------------- */
  const titania = {
    id: 'titania', name: 'ティタニア', reading: 'TITANIA', title: '鋼の城塞騎士',
    catch: '「この鋼の前では、すべての刃が折れる。」',
    profile: '全身を鋼の鎧で包んだ最重量級。鈍重だが大剣の一撃は圧倒的で、巨体とアーマーで相手の攻撃をものともしない。',
    theme: 'steel',
    colors: { main: '#b8c4d6', sub: '#ffcf5c', dark: '#2b3448', light: '#f2f6ff', glow: '#d6e2f5', skin: '#e8c4ae', hair: '#6e7fa8', hair2: '#ffcf5c' },
    stats: { weight: 135, runSpeed: 304, airSpeed: 300, jumpVel: 790, airJumpVel: 745, gravity: 2580, fallSpeed: 1200, hurtW: 47, hurtH: 92, height: 93 },
    glyph: ['最重量', '大剣', '鉄壁'],
    moves: buildMoves({
      speed: 1.14, power: 1.18, reach: 82, effect: 'slash', projKind: 'steel',
      poses: { j_ground_forward: 'slam', j_ground_back: 'spin', j_air: 'spin', j_air_forward: 'slam', j_air_back: 'spin' },
      jab: { hits: 2, dmg: [7, 10] },
      fwd: { dmg: 14, vx: 130, angle: 36, bkb: 385, kbg: 7.9, w: 98, h: 88, y: -48 },
      back: { dmg: 13, w: 96, h: 88, bkb: 380, kbg: 7.6 },
      air: { hits: 2, dmg: [6, 9], size: 1.18 },
      airF: { dmg: 14, angle: -55, bkb: 330, kbg: 6.0, w: 94, h: 86, y: -34, effect: 'slam' },
      airB: { dmg: 13, w: 96, h: 88 },
      kGround: { proj: { ox: 82, oy: -52, speed: 520, vAngle: 0, w: 58, h: 52, life: 0.9, damage: 10, angle: 34, bkb: 330, kbg: 4.6 } },
      kGF: { vx: 540, dmg: 16, dur: 0.68, w: 96, h: 86, y: -46, armor: [0.05, 0.40], angle: 36, bkb: 395, kbg: 8.2 },
      kGB: { dmg: 12, w: 92, h: 84 },
      kAir: { lift: -140, dmg: 9, w: 128, h: 98 },
      kAF: { vx: 440, vy: 80, dmg: 14, gravity: 0.4, w: 94, h: 86, y: -38, angle: -48, bkb: 330, kbg: 5.8, effect: 'slam' },
      kAB: { dmg: 13, w: 90, h: 84 },
      L: { vy: -1100, vx: 60, drift: 0.5, dmg: 14, scale: 0.26, armor: [0.03, 0.24], hw: 94, hh: 130, dur: 0.58, until: 0.30 }
    }, ['鋼鉄二連斬', 'クレイモアクラッシュ', '鉄壁返し', '大剣旋風', '鋼鉄落とし', 'バックスイング', 'スチールブレード', 'アイアンチャージ', '後方鉄壁', 'スチールノヴァ', 'メタルダイブ', '後方大剣', 'アイアンリフト']),
    range: 88, projectileMove: 'k_ground', projRange: 470
  };

  /* ---------------------------------------------------------
   *  ジゼル — 毒の調合師（毒・散布銃とフラスコ／曲射設置）
   * --------------------------------------------------------- */
  const giselle = {
    id: 'giselle', name: 'ジゼル', reading: 'GISELLE', title: '毒の調合師',
    catch: '「よく効くお薬、調合しといたわ。ぐっすり眠ってね。」',
    profile: '毒薬のフラスコを放り投げる薬師。山なりに落ちる毒弾と、空中から撒く毒瓶で相手の接近を阻む。',
    theme: 'poison',
    colors: { main: '#8bd450', sub: '#d7ff7a', dark: '#2e4a1e', light: '#f0ffe0', glow: '#a6f06a', skin: '#ffe4d4', hair: '#6b4a7a', hair2: '#a6f06a' },
    stats: { weight: 93, runSpeed: 404, airSpeed: 340, jumpVel: 845, airJumpVel: 800, gravity: 2300, fallSpeed: 1050, hurtW: 37, hurtH: 82, height: 81 },
    glyph: ['毒霧', '設置', '曲射'],
    moves: buildMoves({
      speed: 1.0, power: 0.98, reach: 60, effect: 'blunt', projKind: 'vial',
      poses: { j_air: 'spin' },
      jab: { hits: 3, dmg: [4, 3, 6] },
      fwd: { dmg: 10, vx: 150, angle: 35, w: 84, h: 68 },
      back: { dmg: 9 },
      air: { hits: 2, dmg: [4, 6], size: 1.02 },
      airF: { dmg: 10, w: 84, h: 68 },
      airB: { dmg: 9 },
      kGround: { proj: { ox: 60, oy: -54, speed: 520, vAngle: 6, w: 42, h: 42, life: 1.05, damage: 7, angle: 36, bkb: 300, kbg: 3.6, gravity: 110 } },
      kGF: { vx: 470, dmg: 11, dur: 0.58, w: 86, h: 70, y: -48 },
      kGB: { dmg: 9, proj: { ox: -52, oy: -50, speed: 450, vAngle: 8, w: 40, h: 40, life: 0.95, damage: 6, angle: 34, bkb: 295, kbg: 3.2, gravity: 120 } },
      kAir: { lift: -165, dmg: 8, w: 120, h: 90 },
      kAF: { vx: 460, vy: -40, dmg: 10, w: 86, h: 68 },
      kAB: { proj: { ox: -46, oy: -48, speed: 440, vAngle: 15, gravity: 160, w: 42, h: 42, life: 0.9, damage: 7, angle: 38, bkb: 305, kbg: 3.8 } },
      L: { vy: -930, vx: 85, drift: 0.9, dmg: 11, hw: 86, hh: 118 }
    }, ['フラスコ連打', '散布銃剣', '後方フラスコ', 'ミキシングスピン', '毒瓶ダイブ', 'バックミックス', 'ポイズンフラスコ', '錬金突進', '後方毒瓶', 'ポイズンクラウド', '毒霧急襲', '後方毒弾', '毒煙上昇']),
    range: 64, projectileMove: 'k_ground', projRange: 500
  };

  /* ---------------------------------------------------------
   *  カグラ — 雨宿りの和傘使い（雨・和傘／守って舞う中距離）
   * --------------------------------------------------------- */
  const kagura = {
    id: 'kagura', name: 'カグラ', reading: 'KAGURA', title: '雨宿りの和傘使い',
    catch: '「あいにくの雨だけど……傘なら、貸してあげる。」',
    profile: '和傘を盾にも矛にも変える優雅な使い手。傘を回して雨弾を散らし、アーマー付きの踏み込みで相手の攻撃をいなす。',
    theme: 'rain',
    colors: { main: '#4f7cff', sub: '#ff8fb8', dark: '#1c2a5e', light: '#eaf0ff', glow: '#7fa8ff', skin: '#ffe4d6', hair: '#22203c', hair2: '#7fa8ff' },
    stats: { weight: 95, runSpeed: 366, airSpeed: 342, jumpVel: 845, airJumpVel: 805, gravity: 2220, fallSpeed: 1040, hurtW: 39, hurtH: 84, height: 83 },
    glyph: ['和傘', '雨弾', '守り'],
    moves: buildMoves({
      speed: 0.98, power: 1.0, reach: 70, effect: 'slash', projKind: 'umbrella',
      poses: { j_ground_forward: 'thrust', j_air: 'spin', j_air_forward: 'thrust', j_air_back: 'spin' },
      jab: { hits: 3, dmg: [4, 3, 7] },
      fwd: { dmg: 11, vx: 140, angle: 35, w: 92, h: 64, y: -48, effect: 'thrust' },
      back: { dmg: 10, w: 88, h: 78 },
      air: { hits: 2, dmg: [4, 7], size: 1.04 },
      airF: { dmg: 11, w: 90, h: 62, y: -48, effect: 'thrust' },
      airB: { dmg: 11, w: 88, h: 78 },
      kGround: { proj: { ox: 66, oy: -50, speed: 520, vAngle: 0, w: 46, h: 46, life: 1.1, damage: 8, angle: 40, bkb: 320, kbg: 3.8 } },
      kGF: { vx: 500, hits: 2, dmgArr: [5, 8], dur: 0.60, w: 90, h: 78, y: -48, armor: [0.08, 0.28] },
      kGB: { dmg: 10, proj: { ox: -56, oy: -48, speed: 440, w: 42, h: 42, life: 0.9, damage: 6, angle: 38, bkb: 300, kbg: 3.4 } },
      kAir: { lift: -165, dmg: 8, w: 122, h: 92 },
      kAF: { vx: 480, vy: -50, dmg: 11, w: 90, h: 64, effect: 'thrust' },
      kAB: { proj: { ox: -50, oy: -48, speed: 450, vAngle: 10, gravity: 130, w: 44, h: 44, life: 0.95, damage: 7, angle: 40, bkb: 305, kbg: 3.8 } },
      L: { vy: -990, vx: 80, drift: 0.7, dmg: 12, scale: 0.24, hw: 92, hh: 126 }
    }, ['和傘三連突き', '雨傘突き', '返し傘', '傘回転', '雨粒落とし', '後方傘斬り', '雨弾ショット', '雨宿り突進', '後方雨弾', '夕立バースト', '雨上がり急襲', '後方雨刃', '雨晴れライズ']),
    range: 76, projectileMove: 'k_ground', projRange: 530
  };

  /* ---------------------------------------------------------
   *  ミラ — 絡繰りの人形遣い（絡繰・人形／小柄なトリッキー）
   * --------------------------------------------------------- */
  const mira = {
    id: 'mira', name: 'ミラ', reading: 'MIRA', title: '絡繰りの人形遣い',
    catch: '「さあ、ショーの始まりだよ。糸はわたしが引くからね。」',
    profile: '操り人形を投げ、糸で操る小柄な人形師。軽い身のこなしと不規則に揺れる人形弾で、相手を翻弄する。',
    theme: 'puppet',
    colors: { main: '#ff7ab8', sub: '#7ce8ff', dark: '#3a1f55', light: '#ffe8f4', glow: '#ffa0cf', skin: '#ffe8dc', hair: '#ffd166', hair2: '#7ce8ff' },
    stats: { weight: 80, runSpeed: 470, airSpeed: 430, jumpVel: 890, airJumpVel: 850, gravity: 2050, fallSpeed: 900, hurtW: 33, hurtH: 76, height: 76 },
    glyph: ['人形', '曲技', '小柄'],
    moves: buildMoves({
      speed: 0.94, power: 0.92, reach: 58, effect: 'blunt', projKind: 'puppet',
      poses: { j_air: 'spin', j_air_back: 'slash' },
      jab: { hits: 4, dmg: [3, 2, 4, 5] },
      fwd: { dmg: 9, vx: 180, angle: 35, w: 80, h: 64 },
      back: { dmg: 9 },
      air: { hits: 3, dmg: [3, 5, 5], size: 1.5 },
      airF: { dmg: 9, w: 80, h: 64 },
      airB: { dmg: 9 },
      kGround: { proj: { ox: 58, oy: -50, speed: 430, vAngle: 0, w: 42, h: 48, life: 1.2, damage: 14, angle: 36, bkb: 295, kbg: 3.5, wobble: 30 } },
      kGF: { vx: 520, hits: 2, dmgArr: [4, 7], dur: 0.58, w: 84, h: 66, y: -46 },
      kGB: { dmg: 9, proj: { ox: -50, oy: -48, speed: 400, w: 38, h: 44, life: 1.0, damage: 5, angle: 34, bkb: 290, kbg: 3.0, wobble: 26 } },
      kAir: { lift: -180, dmg: 8, w: 120, h: 88 },
      kAF: { vx: 500, vy: -50, dmg: 11, w: 84, h: 64 },
      kAB: { proj: { ox: -46, oy: -48, speed: 410, vAngle: 12, gravity: 100, w: 40, h: 46, life: 1.0, damage: 7, angle: 38, bkb: 300, kbg: 3.6, wobble: 28 } },
      L: { vy: -970, vx: 105, drift: 1.0, dmg: 11, hw: 84, hh: 118 }
    }, ['糸操り四連撃', 'マリオネットパンチ', '後ろ人形振り', 'くるり人形', '人形ダイブ', 'バックステップ人形', '絡繰り人形弾', '糸車突進', '後方人形弾', '人形劇バースト', '人形急襲', '後方人形落とし', '絡繰りリフト']),
    range: 62, projectileMove: 'k_ground', projRange: 520
  };


  /* ---------------------------------------------------------
   *  追加16人の技の追加効果（状態異常・特殊弾・特殊移動）
   * --------------------------------------------------------- */
  const TRAITS = {
    yuki: {
      '*': { hit: { status: { type: 'freeze', dur: 0.73 } } },
      k_ground: { status: { type: 'freeze', dur: 1.4 } },
      k_ground_back: { status: { type: 'freeze', dur: 0.75 } },
      k_air_back: { status: { type: 'freeze', dur: 0.75 } }
    },
    raika: {
      k_ground: { status: { type: 'shock', dur: 1 } },
      kGF: { status: { type: 'shock', dur: 0.8 } },
      kGB: { status: { type: 'shock', dur: 0.7 } },
      kAF: { status: { type: 'shock', dur: 0.7 } },
      l: { status: { type: 'shock', dur: 0.8 } }
    },
    marin: {
      j_ground: { hitScale: { w: 1.45, h: 1.45 } },
      j_ground_forward: { hitScale: { w: 1.45, h: 1.45 } },
      j_ground_back: { hitScale: { w: 1.45, h: 1.45 } },
      j_air: { hitScale: { w: 1.45, h: 1.45 } },
      j_air_forward: { hitScale: { w: 1.45, h: 1.45 } },
      j_air_back: { hitScale: { w: 1.45, h: 1.45 } },
      k_ground: { status: { type: 'slow', dur: 1.2 } },
      kGF: { status: { type: 'slow', dur: 1.0 } },
      kGB: { status: { type: 'slow', dur: 1.0 } },
      kAB: { status: { type: 'slow', dur: 1.0 } },
      l: { status: { type: 'slow', dur: 1.0 } }
    },
    kanade: {
      j_ground: { damageMul: 1.15, kbMul: 1.15, hitScale: { w: 1.25, h: 1.25 } },
      j_ground_forward: { damageMul: 1.15, kbMul: 1.15, hitScale: { w: 1.25, h: 1.25 } },
      j_ground_back: { damageMul: 1.15, kbMul: 1.15, hitScale: { w: 1.25, h: 1.25 } },
      j_air: { damageMul: 1.15, kbMul: 1.15, hitScale: { w: 1.25, h: 1.25 } },
      j_air_forward: { damageMul: 1.15, kbMul: 1.15, hitScale: { w: 1.25, h: 1.25 } },
      j_air_back: { damageMul: 1.15, kbMul: 1.15, hitScale: { w: 1.25, h: 1.25 } },
      k_ground: { status: { type: 'mark', dur: 2.0 }, proj: { homing: 650 } },
      kGB: { status: { type: 'mark', dur: 1.8 }, proj: { homing: 500 } },
      kAF: { status: { type: 'mark', dur: 2.0 }, proj: { homing: 600 } },
      kAB: { status: { type: 'mark', dur: 1.8 } },
      l: { status: { type: 'mark', dur: 1.8 } }
    },
    lumina: {
      k_ground: { status: { type: 'mark', dur: 2.2 }, proj: { pierce: true } },
      kGF: { status: { type: 'mark', dur: 1.8 } },
      kAB: { status: { type: 'mark', dur: 1.8 } },
      l: { status: { type: 'mark', dur: 2.0 } }
    },
    nox: {
      j_ground: { hitScale: { w: 1.45, h: 1.45 } },
      j_ground_forward: { hitScale: { w: 1.45, h: 1.45 } },
      j_ground_back: { hitScale: { w: 1.45, h: 1.45 } },
      j_air: { hitScale: { w: 1.45, h: 1.45 } },
      j_air_forward: { hitScale: { w: 1.45, h: 1.45 } },
      j_air_back: { hitScale: { w: 1.45, h: 1.45 } },
      k_ground: {
        status: { type: 'mark', dur: 1.8 },
        addSpawns: [
          { t: 0.12, proj: { kind: 'shadow', ox: 56, oy: -48, speed: 660, vAngle: -3, w: 32, h: 32, life: 0.8, damage: 6, angle: 26, bkb: 280, kbg: 3.3 } },
          { t: 0.20, proj: { kind: 'shadow', ox: 56, oy: -48, speed: 660, vAngle: 0, w: 32, h: 32, life: 0.8, damage: 6, angle: 26, bkb: 280, kbg: 3.3 } },
          { t: 0.28, proj: { kind: 'shadow', ox: 56, oy: -48, speed: 660, vAngle: 3, w: 32, h: 32, life: 0.8, damage: 6, angle: 26, bkb: 280, kbg: 3.3 } }
        ]
      },
      kGF: { teleport: { t: 0.09, dx: 110 }, invuln: { t0: 0.06, t1: 0.16 }, status: { type: 'mark', dur: 1.8 } },
      kGB: { teleport: { t: 0.07, dx: -120 }, invuln: { t0: 0.05, t1: 0.14 }, status: { type: 'mark', dur: 1.6 } },
      l: { status: { type: 'mark', dur: 1.8 } }
    },
    flora: {
      j_ground: { hitScale: { w: 1.3, h: 1.3 } },
      j_ground_forward: { hitScale: { w: 1.3, h: 1.3 } },
      j_ground_back: { hitScale: { w: 1.3, h: 1.3 } },
      j_air: { hitScale: { w: 1.3, h: 1.3 } },
      j_air_forward: { hitScale: { w: 1.3, h: 1.3 } },
      j_air_back: { hitScale: { w: 1.3, h: 1.3 } },
      k_ground: { status: { type: 'poison', dur: 2.2, dps: 1.8 } },
      kGF: { status: { type: 'poison', dur: 2.0, dps: 1.6 } },
      kGB: { status: { type: 'poison', dur: 2.0, dps: 1.6 } },
      kAB: { status: { type: 'poison', dur: 2.0, dps: 1.6 } },
      l: { status: { type: 'poison', dur: 2.0, dps: 1.6 } }
    },
    archer: {
      k_ground: { status: { type: 'mark', dur: 2.2 }, proj: { pierce: true, speed: 860 } },
      kGB: { status: { type: 'mark', dur: 1.8 }, proj: { pierce: true } },
      kAF: { status: { type: 'mark', dur: 2.0 } },
      kAB: { status: { type: 'mark', dur: 1.8 } },
      l: { status: { type: 'mark', dur: 1.8 } }
    },
    lin: {
      k_ground: { status: { type: 'shock', dur: 0.45 }, proj: { pierce: true } },
      kGF: { status: { type: 'shock', dur: 0.4 } },
      kGB: { status: { type: 'shock', dur: 0.45 } },
      kAF: { status: { type: 'shock', dur: 0.45 } },
      l: { status: { type: 'shock', dur: 0.5 } }
    },
    prima: {
      k_ground: {
        status: { type: 'burn', dur: 1.4, dps: 1.8 },
        addSpawns: [
          { t: 0.05, proj: { kind: 'fan', ox: 56, oy: -54, speed: 480, vAngle: 14, w: 40, h: 40, life: 0.95, damage: 5, angle: 34, bkb: 285, kbg: 3.2, wobble: 14 } },
          { t: 0.05, proj: { kind: 'fan', ox: 56, oy: -46, speed: 480, vAngle: -14, w: 40, h: 40, life: 0.95, damage: 5, angle: 34, bkb: 285, kbg: 3.2, wobble: 14 } }
        ]
      },
      kGB: { status: { type: 'burn', dur: 1.2, dps: 1.6 } },
      kAB: { status: { type: 'burn', dur: 1.2, dps: 1.6 } },
      l: { status: { type: 'burn', dur: 1.4, dps: 1.8 } }
    },
    chrono: {
      '*': { status: { type: 'slow', dur: 1.0 } },
      k_ground: {
        status: { type: 'slow', dur: 1.0 },
        addSpawns: [
          { t: 0.12, proj: { kind: 'gear', ox: 56, oy: -56, speed: 450, vAngle: -3, w: 44, h: 44, life: 0.95, damage: 6, angle: 34, bkb: 290, kbg: 3.2 } },
          { t: 0.32, proj: { kind: 'gear', ox: 56, oy: -34, speed: 470, vAngle: 6, w: 42, h: 42, life: 0.9, damage: 6, angle: 34, bkb: 290, kbg: 3.2 } }
        ]
      }
    },
    noa: {
      k_ground: { status: { type: 'slow', dur: 1.0 }, proj: { pull: 520, pullRange: 300 } },
      kGB: { status: { type: 'slow', dur: 0.9 }, proj: { pull: 420, pullRange: 260 } },
      kAB: { status: { type: 'slow', dur: 0.9 }, proj: { pull: 420, pullRange: 260 } },
      l: { status: { type: 'slow', dur: 0.9 } }
    },
    titania: {
      k_ground: { status: { type: 'root', dur: 0.65 }, proj: { pierce: true } },
      kGF: { status: { type: 'root', dur: 0.45 } },
      kAB: { status: { type: 'root', dur: 0.5 } },
      l: { status: { type: 'root', dur: 0.5 } }
    },
    giselle: {
      k_ground: { status: { type: 'poison', dur: 2.6, dps: 1 }, proj: { speed: 360, life: 2.5, rehit: 0.25, pierce: true, w: 56, h: 56, gravity: 60 } },
      kGF: { status: { type: 'poison', dur: 2.0, dps: 1.6 } },
      kGB: { status: { type: 'poison', dur: 2.2, dps: 2.0 }, proj: { rehit: 0.6, pierce: true, life: 1.1 } },
      kAF: { status: { type: 'poison', dur: 2.0, dps: 1.6 } },
      kAB: { status: { type: 'poison', dur: 2.2, dps: 2.0 }, proj: { rehit: 0.6, pierce: true, life: 1.1 } },
      l: { status: { type: 'poison', dur: 2.2, dps: 2.0 } }
    },
    kagura: {
      k_ground: {
        status: { type: 'slow', dur: 1.2 },
        addSpawns: [
          { t: 0.05, proj: { kind: 'umbrella', ox: 56, oy: -60, speed: 620, vAngle: -10, w: 34, h: 34, life: 0.95, damage: 5, angle: 38, bkb: 300, kbg: 3.4 } },
          { t: 0.05, proj: { kind: 'umbrella', ox: 56, oy: -40, speed: 620, vAngle: 10, w: 34, h: 34, life: 0.95, damage: 5, angle: 38, bkb: 300, kbg: 3.4 } }
        ]
      },
      kGB: { status: { type: 'slow', dur: 1.0 } },
      kAB: { status: { type: 'slow', dur: 1.0 } },
      l: { status: { type: 'slow', dur: 1.0 } }
    },
    mira: {
      k_ground: { status: { type: 'mark', dur: 2.0 }, proj: { homing: 700 } },
      kGB: { status: { type: 'mark', dur: 1.6 }, proj: { homing: 500 } },
      kAB: { status: { type: 'mark', dur: 1.6 }, proj: { homing: 500 } },
      l: { status: { type: 'mark', dur: 1.8 } }
    }
  };
  /* ---- 飛び道具の個性（追加16キャラ） ---- */
  const PROJ_TRAITS = {
    yuki: {
      k_ground: { move: { charge: { t: 0.4 } }, proj: { speed: 1500 } },
      k_ground_back: { proj: { speed: 840 } },
      k_air_back: { proj: { speed: 780 } },
      '*': { proj: { split: 2, splitKind: 'ice', splitSpread: 0.75, splitSpeed: 300 } }
    },
    raika: {
      '*': { proj: { accel: 1100, maxSpeed: 1500, pierce: true } }
    },
    marin: {
      '*': { proj: { waveAmp: 16, waveFreq: 11 } }
    },
    kanade: {
      '*': { proj: { pulseAmp: 0.45, pulseFreq: 10 } },
      k_ground: { move: { charge: { t: 0.5 } }, status2: { type: 'root', dur: 2.6 } },
      k_ground_back: { move: { charge: { t: 0 } }, status2: { type: 'root', dur: 2.6 } },
      k_air_forward: { move: { charge: { t: 0 } }, status2: { type: 'root', dur: 2.6 } },
      k_air_back: { move: { charge: { t: 0 } }, status2: { type: 'root', dur: 2.6 } }
    },
    lumina: {
      '*': { proj: { split: 2, splitKind: 'light', splitSpread: 0.6, splitSpeed: 340 } }
    },
    nox: {
      '*': { proj: { blinkInt: 0.16, blinkDist: 70 } }
    },
    flora: {
      '*': { proj: { waveAmp: 14, waveFreq: 7 } }
    },
    archer: {
      k_ground: { proj: { vAngle: 70, gravity: 2000, accel: 260, maxSpeed: 900 } },
      k_ground_back: { proj: { vAngle: 0, gravity: 760, accel: 220, maxSpeed: 900 } },
      k_air_forward: { proj: { gravity: 420, accel: 220 } },
      k_air_back: { proj: { vAngle: 0, gravity: 680, accel: 220 } }
    },
    lin: {
      '*': { proj: { rehit: 0.22, pierce: true, linger: 0.2, w: 72, h: 64 } }
    },
    prima: {
      '*': { proj: { noLaunch: true, returning: true, boomDelay: 0.3, boomDecel: 400, pierce: true } }
    },
    chrono: {
      '*': { proj: { timeStopAt: 0.26, timeStopDur: 0.34 } }
    },
    noa: {
      k_ground_back: { proj: { pull: 420, pullRange: 260 } },
      k_air_back: { proj: { pull: 420, pullRange: 260 } },
      '*': { proj: { status2: { type: 'mark', dur: 2.0 } } }
    },
    titania: {
      '*': { proj: { gravity: 500, bounce: 2, bounceDamp: 0.55 } }
    },
    giselle: {
      k_ground: { proj: { sizeMul: 5, damage: 2, noFlinch: true } },
      '*': { proj: { linger: 0.24 } }
    },
    kagura: {
      k_ground: { projBase: { dropInt: 0.16, dropCount: 3, dropKind: 'raindrop' } },
      '*': { proj: { noLaunch: true, pierce: true } }
    },
    mira: {
      '*': { proj: { erraticAmp: 0.75, erraticFreq: 11, damage: 13.34, damageScale: 1, status2: { type: 'root', dur: 0.5 } } }
    }
  };

  /* characters3.js でも同じ13技ビルダーを使えるように公開する */
  SS.buildMoves = buildMoves;

  /* ---- 登録 ---- */
  const extras = [yuki, raika, marin, kanade, lumina, nox, flora, archer, lin, prima, chrono, noa, titania, giselle, kagura, mira];
  extras.forEach(function (c) {
    if (SS.applyMoveTrait) {
      SS.applyMoveTrait(c, TRAITS[c.id]);
      SS.applyMoveTrait(c, PROJ_TRAITS[c.id]);
    }
    SS.CHARACTERS.push(c);
    SS.CHAR_BY_ID[c.id] = c;
  });
  if (SS.applyProjectileBalance) extras.forEach(function (c) { SS.applyProjectileBalance(c); });

  /* ノクスの手裏剣は撃ち終わったあと 1.7 秒の硬直を追加（全体バランス適用後に上書き） */
  const noxShuriken = SS.CHAR_BY_ID.nox && SS.CHAR_BY_ID.nox.moves && SS.CHAR_BY_ID.nox.moves.k_ground;
  if (noxShuriken) {
    let lastShot = 0;
    (noxShuriken.spawns || []).forEach(function (sp) {
      if (sp.t != null) lastShot = Math.max(lastShot, sp.t);
    });
    noxShuriken.dur = Math.round((lastShot + 0.5) * 1000) / 1000;
  }

  if (SS.applyRecoveryArmor) {
    SS.CHARACTERS.forEach(function (c) { SS.applyRecoveryArmor(c); });
  }
  if (SS.applyRecoveryLag && SS.CHAR_BY_ID.yuki) SS.applyRecoveryLag(SS.CHAR_BY_ID.yuki, 1.5);
})(typeof window !== 'undefined' ? window : globalThis);
