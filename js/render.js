/* =========================================================
 *  スマッシュシスターズ — render.js
 *  バトル画面の Canvas 描画（1280×720 論理解像度）
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const W = 1280, H = 720;
  const TAU = Math.PI * 2;
  const CHAR_SCALE = 1.18;
  const TICK = 1 / 60;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) { t = clamp(t, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function hexA(hex, a) { return SS.Sprites.hexA(hex, a); }
  function rr(ctx, x, y, w, h, r, fill, stroke, lw) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.2; ctx.stroke(); }
  }
  function ell(ctx, x, y, rx, ry, fill, stroke, lw, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.2; ctx.stroke(); }
  }
  function poly(ctx, pts, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.2; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  function starPath(ctx, x, y, outer, inner, points, rot) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (rot || 0) - Math.PI / 2 + i * Math.PI / points;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function pctColor(p) {
    if (p < 30) return '#ffffff';
    if (p < 60) return '#ffe36e';
    if (p < 95) return '#ffa24a';
    if (p < 135) return '#ff6a5a';
    return '#ff335f';
  }
  function isOverlayVfx(v) {
    return v.type === 'koBanner' || v.type === 'comboBig' || v.type === 'lastStock' || v.type === 'fever';
  }

  // 状態異常バッジ定義（毎フレームの配列生成を避け、幅もキャッシュする）
  const STATUS_DEFS = [
    ['freeze', '氷結', '#9fe8ff'], ['root', '拘束', '#8fe08f'],
    ['shock', '感電', '#ffe36e'], ['burn', '燃焼', '#ff9a5c'],
    ['poison', '毒', '#c79bff'], ['bleed', '出血', '#ff5f7f'],
    ['curse', '呪い', '#c98bff'], ['confuse', '混乱', '#ffb3dd'],
    ['silence', '封印', '#8fe3ff'], ['slow', '鈍足', '#8fc6ff'],
    ['mark', 'マーク', '#ff9a9c']
  ];
  const STATUS_KEYS = STATUS_DEFS.map(function (d) { return d[0]; });
  const BUFF_DEFS = [
    ['star', '★', 'むてき', '#ffe36e', 4.5],
    ['power', '✦', 'パワー', '#ff8fab', 8.0],
    ['haste', '↯', 'スピード', '#6fe3ff', 8.0]
  ];
  const STATUS_LABEL_W = {};
  function statusBadgeWidth(ctx, label) {
    let w = STATUS_LABEL_W[label];
    if (w == null) {
      w = Math.max(48, Math.ceil(ctx.measureText(label).width) + 18);
      STATUS_LABEL_W[label] = w;
    }
    return w;
  }
  function hasAnyStatus(st) {
    if (!st) return false;
    for (let i = 0; i < STATUS_KEYS.length; i++) {
      if (st[STATUS_KEYS[i]] > 0) return true;
    }
    return false;
  }

  // バトル照明のビーム形状（毎フレームのグラデーション生成を避け、スプライト化する）
  const BEAM_SPECS = [
    { kind: 'side', xFrac: 0.16, base: 0.34, swing: 0.07, sp: 0.42, ph: 0, alphaSp: 1.4, alphaPh: 0, col: '#7ff0ff' },
    { kind: 'side', xFrac: 0.84, base: Math.PI - 0.34, swing: -0.07, sp: 0.36, ph: 1.3, alphaSp: 1.4, alphaPh: 2.1, col: '#ff8fc4' },
    { kind: 'cross', xFrac: 0.5, base: 0.2, swing: 0.09, sp: 0.5, ph: 2.0, alphaSp: 1.1, alphaPh: 0, col: '#ffe36e' },
    { kind: 'cross', xFrac: 0.5, base: Math.PI - 0.2, swing: -0.09, sp: 0.44, ph: 0, alphaSp: 1.1, alphaPh: 1.7, col: '#b6a6ff' }
  ];
  const BEAM_SHAPES = {
    side: { w: 340, h: 660, topW: 14, botW: 170, scale: 0.5, gain: 2.2, stops: [[0, 1], [0.55, 1 / 2.2], [1, 0]] },
    cross: { w: 240, h: 620, topW: 10, botW: 120, scale: 0.5, gain: 1.6, stops: [[0, 1], [0.6, 0.6 / 1.6], [1, 0]] }
  };
  const BEAM_CACHE = {};
  function beamSprite(shapeKey, color) {
    const key = shapeKey + '|' + color;
    let cv = BEAM_CACHE[key];
    if (cv) return cv;
    const sh = BEAM_SHAPES[shapeKey];
    if (!sh || typeof document === 'undefined') return null;
    try {
      cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(sh.w * sh.scale));
      cv.height = Math.max(1, Math.round(sh.h * sh.scale));
      const g = cv.getContext('2d');
      if (!g) return null;
      g.scale(sh.scale, sh.scale);
      const grad = g.createLinearGradient(0, 0, 0, sh.h);
      for (let i = 0; i < sh.stops.length; i++) {
        const s = sh.stops[i];
        grad.addColorStop(s[0], hexA(color, s[1]));
      }
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(-sh.topW / 2, 0);
      g.lineTo(sh.topW / 2, 0);
      g.lineTo(sh.botW / 2, sh.h);
      g.lineTo(-sh.botW / 2, sh.h);
      g.closePath();
      g.fill();
      BEAM_CACHE[key] = cv;
      return cv;
    } catch (e) {
      return null;
    }
  }

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      if (!this.ctx && root.__ssShowError) {
        root.__ssShowError('Canvas 2D を初期化できませんでした。ブラウザ設定のハードウェアアクセラレーションを確認してください。');
      }
      this.q = 1;
      this.qCap = 1.15;
      this.qFloor = 0.6;
      this.qMin = 0.8;
      this.resize();
      this.cdShow = { n: 0, t: 0 };
      this.time = 0;
      this.needsRedraw = true;
      this._lastGame = null;
      this._lastTime = 0;
      this._lastOpts = null;
      // OS の「視差効果を減らす」設定ではカメラ揺れ・ズーム・フラッシュを抑える
      this.reducedMotion = false;
      try {
        const mq = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)');
        if (mq) {
          this._motionQuery = mq;
          this._motionPolls = 0;
          this.reducedMotion = !!mq.matches;
          const self = this;
          const onChange = function (e) { self.reducedMotion = !!(e && e.matches); };
          if (mq.addEventListener) mq.addEventListener('change', onChange);
          else if (mq.addListener) mq.addListener(onChange);
        }
      } catch (e) {}
      const self = this;
      if (canvas.addEventListener) {
        canvas.addEventListener('contextlost', function (e) {
          if (e && e.preventDefault) e.preventDefault();
        });
        canvas.addEventListener('contextrestored', function () {
          // コンテキスト復帰時はキャッシュも含めて描き直す
          self._icons = null;
          self.needsRedraw = true;
          if (self._lastGame) {
            try { self.render(self._lastGame, self._lastTime, self._lastOpts); } catch (e) {}
          }
        });
      }
    }

    resize() {
      const dpr = Math.min(2, root.devicePixelRatio || 1);
      const rect = this.canvas.getBoundingClientRect();
      const cw = rect.width;
      // 論理解像度 1280x720 を保ちつつ、表示サイズに合わせて解像度を調整
      const want = cw > 0 ? (cw / W) * dpr : Math.min(dpr, this.qCap);
      const q = clamp(Math.round(Math.min(want, this.qCap) * 100) / 100, this.qFloor, this.qCap);
      const w = Math.round(W * q), h = Math.round(H * q);
      if (this.canvas.width !== w || this.canvas.height !== h) {
        // 内部解像度を変えるとキャンバスの内容が消える。自動画質調整のたびに
        // 一瞬真っ暗になるのを防ぐため、直前の絵を退避して新しいサイズへ引き継ぐ。
        let snapshot = null;
        if (this.canvas.width > 0 && this.canvas.height > 0 && typeof document !== 'undefined') {
          try {
            snapshot = document.createElement('canvas');
            snapshot.width = this.canvas.width;
            snapshot.height = this.canvas.height;
            const sg = snapshot.getContext('2d');
            if (sg) sg.drawImage(this.canvas, 0, 0);
            else snapshot = null;
          } catch (e) { snapshot = null; }
        }
        this.canvas.width = w; this.canvas.height = h;
        if (snapshot && this.ctx) {
          try {
            const c = this.ctx;
            c.save();
            c.setTransform(1, 0, 0, 1, 0, 0);
            c.globalAlpha = 1;
            c.globalCompositeOperation = 'source-over';
            c.drawImage(snapshot, 0, 0, w, h);
            c.restore();
          } catch (e) {}
        }
        this.needsRedraw = true; // サイズ変更で内容が消えるので描き直しが必要
      }
      this.q = q;
    }

    canDowngrade() { return this.q > this.qMin + 0.01; }

    downgrade() {
      this.qCap = Math.max(this.qMin, Math.round((this.q - 0.15) * 100) / 100);
      this.resize();
    }

    // 描画補間：前ティックと現ティックの間を alpha で補間して描く
    // 毎フレームの配列・オブジェクト生成を避けるため、作業領域を再利用する
    applyInterp(game, alpha) {
      if (!(alpha > 0.001) || !game) return null;
      const saved = this._interp || (this._interp = {
        fighters: [], projectiles: [], items: [], particles: [], vfx: [], counts: [0, 0, 0, 0, 0]
      });
      const counts = saved.counts;
      const a = clamp(alpha, 0, 1);
      const mix = (cur, prev, jump) => (prev == null || Math.abs(cur - prev) > jump) ? cur : prev + (cur - prev) * a;
      const fs = game.fighters || [];
      let n = 0;
      for (let i = 0; i < fs.length; i++) {
        const f = fs[i];
        if (f._px == null) continue;
        let e = saved.fighters[n];
        if (!e) { e = { o: null, x: 0, y: 0, t: 0 }; saved.fighters[n] = e; }
        e.o = f; e.x = f.x; e.y = f.y; n++;
        f.x = mix(f.x, f._px, 180);
        f.y = mix(f.y, f._py, 180);
      }
      counts[0] = n;
      const ps = game.projectiles || [];
      n = 0;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (p._px == null) continue;
        let e = saved.projectiles[n];
        if (!e) { e = { o: null, x: 0, y: 0, t: 0 }; saved.projectiles[n] = e; }
        e.o = p; e.x = p.x; e.y = p.y; n++;
        p.x = mix(p.x, p._px, 260);
        p.y = mix(p.y, p._py, 260);
      }
      counts[1] = n;
      const its = game.items || [];
      n = 0;
      for (let i = 0; i < its.length; i++) {
        const it = its[i];
        if (it._px == null) continue;
        let e = saved.items[n];
        if (!e) { e = { o: null, x: 0, y: 0, t: 0 }; saved.items[n] = e; }
        e.o = it; e.x = it.x; e.y = it.y; n++;
        it.x = mix(it.x, it._px, 140);
        it.y = mix(it.y, it._py, 140);
      }
      counts[2] = n;
      const pts = game.particles || [];
      n = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (p._px == null) continue;
        let e = saved.particles[n];
        if (!e) { e = { o: null, x: 0, y: 0, t: 0 }; saved.particles[n] = e; }
        e.o = p; e.x = p.x; e.y = p.y; n++;
        p.x = p._px + (p.x - p._px) * a;
        p.y = p._py + (p.y - p._py) * a;
      }
      counts[3] = n;
      // エフェクトは時刻をわずかに進めて 60Hz のカクつきを抑える
      const vfx = game.vfx || [];
      n = 0;
      for (let i = 0; i < vfx.length; i++) {
        const v = vfx[i];
        let e = saved.vfx[n];
        if (!e) { e = { o: null, x: 0, y: 0, t: 0 }; saved.vfx[n] = e; }
        e.o = v; e.t = v.t; n++;
        v.t = Math.min(v.dur, v.t + a * TICK);
      }
      counts[4] = n;
      return saved;
    }

    restoreInterp(saved) {
      if (!saved) return;
      const c = saved.counts;
      for (let i = 0; i < c[0]; i++) { const s = saved.fighters[i]; s.o.x = s.x; s.o.y = s.y; }
      for (let i = 0; i < c[1]; i++) { const s = saved.projectiles[i]; s.o.x = s.x; s.o.y = s.y; }
      for (let i = 0; i < c[2]; i++) { const s = saved.items[i]; s.o.x = s.x; s.o.y = s.y; }
      for (let i = 0; i < c[3]; i++) { const s = saved.particles[i]; s.o.x = s.x; s.o.y = s.y; }
      for (let i = 0; i < c[4]; i++) { const s = saved.vfx[i]; s.o.t = s.t; }
    }

    render(game, time, opts) {
      opts = opts || {};
      if (!game || !this.ctx) return;
      // 環境設定の変化（change イベントが届かない環境も含む）を定期確認する
      if (this._motionQuery && ((++this._motionPolls) & 31) === 0) {
        this.reducedMotion = !!this._motionQuery.matches;
      }
      const interp = this.applyInterp(game, opts.alpha || 0);
      try {
        this.renderFrame(game, time, opts);
      } finally {
        this.restoreInterp(interp);
      }
    }

    renderFrame(game, time, opts) {
      opts = opts || {};
      if (!game || !this.ctx) return;
      this.time = time;
      this._lastGame = game;
      this._lastTime = time;
      this._lastOpts = opts;
      const ctx = this.ctx;
      ctx.setTransform(this.q, 0, 0, this.q, 0, 0);
      // 前のフレームで描画状態が漏れても白飛び・黒画面にならないよう毎回リセットする
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      if ('filter' in ctx) ctx.filter = 'none';
      ctx.shadowBlur = 0;
      ctx.shadowColor = 'rgba(0,0,0,0)';
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      ctx.lineWidth = 1;
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'miter';
      if (ctx.setLineDash) ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
      ctx.clearRect(0, 0, W, H);

      const shake = this.reducedMotion ? 0 : (game.shake || 0);
      const shx = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      const shy = shake > 0 ? (Math.random() - 0.5) * shake : 0;

      // KO・大コンボ演出中はごくわずかにカメラを寄せて瞬間を強調する
      let zoom = 1, zx = W / 2, zy = H / 2;
      if (!this.reducedMotion) for (let i = 0; i < game.vfx.length; i++) {
        const v = game.vfx[i];
        if (v.type === 'ko') {
          const k = clamp(v.t / v.dur, 0, 1);
          const z = 1 + Math.sin(Math.min(1, k * 2.2) * Math.PI) * 0.045;
          if (z > zoom + 0.0005) {
            zoom = z;
            zx = lerp(W / 2, v.x, 0.4);
            zy = lerp(H / 2, v.y, 0.4);
          }
        } else if (v.type === 'comboBig') {
          const k = clamp(v.t / v.dur, 0, 1);
          const cp = v.power != null ? clamp(v.power, 0.15, 1.15) : ((v.n || 3) >= 8 ? 0.8 : 0.42);
          const z = 1 + Math.sin(Math.min(1, k * 2.2) * Math.PI) * (0.014 + cp * 0.02);
          if (z > zoom + 0.0005) {
            zoom = z; zx = W / 2; zy = H * 0.46;
          }
        } else if (v.type === 'impact') {
          // 強打・クラッシュの瞬間にカメラをぐっと寄せる
          const k = clamp(v.t / v.dur, 0, 1);
          const amp = v.big ? 0.03 : 0.013;
          const z = 1 + Math.sin(Math.min(1, k * 2.6) * Math.PI) * amp;
          if (z > zoom + 0.0005) {
            zoom = z;
            zx = lerp(W / 2, v.x, 0.45);
            zy = lerp(H / 2, v.y, 0.45);
          }
        } else if (v.type === 'clash') {
          const k = clamp(v.t / v.dur, 0, 1);
          const z = 1 + Math.sin(Math.min(1, k * 2.2) * Math.PI) * 0.022;
          if (z > zoom + 0.0005) {
            zoom = z;
            zx = lerp(W / 2, v.x, 0.45);
            zy = lerp(H / 2, v.y, 0.45);
          }
        } else if (v.type === 'fever') {
          const k = clamp(v.t / v.dur, 0, 1);
          const z = 1 + Math.sin(Math.min(1, k * 2.4) * Math.PI) * 0.02;
          if (z > zoom + 0.0005) {
            zoom = z;
            zx = v.x;
            zy = v.y;
          }
        }
      }
      ctx.save();
      if (zoom > 1.0005) {
        ctx.translate(zx, zy);
        ctx.scale(zoom, zoom);
        ctx.translate(-zx, -zy);
      }

      SS.Sprites.drawBackground(ctx, time);
      this.drawBattleLights(ctx, game, time);

      ctx.save();
      ctx.translate(shx * 0.5, shy * 0.5);
      SS.Sprites.drawStage(ctx, time);
      ctx.restore();

      ctx.save();
      ctx.translate(shx, shy);

      // 影
      for (let i = 0; i < game.fighters.length; i++) {
        const f = game.fighters[i];
        if (f.dead) continue;
        this.drawShadow(ctx, f);
      }

      // ドロップアイテム（ステージ上に落ちてくる強化アイテム）
      if (game.items && game.items.length) this.drawItems(ctx, game, time);

      // 飛び道具（背面のもの：衝撃波）
      for (let i = 0; i < game.projectiles.length; i++) {
        const p = game.projectiles[i];
        if (p.kind === 'shockwave') this.drawProjectile(ctx, p, time);
      }

      // ファイター（奥にいる順）
      // 2人対戦では並べ替えの配列生成を避け、その場で前後を比較する
      const fighters = game.fighters;
      if (fighters.length === 2) {
        if (fighters[0].y <= fighters[1].y) {
          this.drawFighter(ctx, fighters[0], game, time, opts);
          this.drawFighter(ctx, fighters[1], game, time, opts);
        } else {
          this.drawFighter(ctx, fighters[1], game, time, opts);
          this.drawFighter(ctx, fighters[0], game, time, opts);
        }
      } else if (fighters.length > 2) {
        const order = fighters.slice().sort((a, b) => a.y - b.y);
        for (let i = 0; i < order.length; i++) this.drawFighter(ctx, order[i], game, time, opts);
      } else if (fighters.length === 1) {
        this.drawFighter(ctx, fighters[0], game, time, opts);
      }

      // 手前の飛び道具
      for (let i = 0; i < game.projectiles.length; i++) {
        const p = game.projectiles[i];
        if (p.kind !== 'shockwave') this.drawProjectile(ctx, p, time);
      }

      // VFX（画面固定のバナー類はワールドの拡縮に影響されないよう後描きする）
      for (let i = 0; i < game.vfx.length; i++) {
        if (!isOverlayVfx(game.vfx[i])) this.drawVfx(ctx, game.vfx[i]);
      }

      // パーティクル（負荷対策で同時描画数に上限）
      const pStart = Math.max(0, game.particles.length - 160);
      for (let i = pStart; i < game.particles.length; i++) this.drawParticle(ctx, game.particles[i]);

      // 画面外インジケーター
      if (game.phase === 'playing') {
        for (let i = 0; i < game.fighters.length; i++) this.drawOffscreen(ctx, game.fighters[i], game, opts);
      }
      ctx.restore();
      ctx.restore();

      // 撃墜インパクト: 画面全体に走る放射状の集中線
      for (let i = 0; i < game.vfx.length; i++) {
        const v = game.vfx[i];
        if (v.type !== 'ko') continue;
        const k = clamp(v.t / v.dur, 0, 1);
        const a = Math.pow(1 - k, 1.6) * 0.55;
        if (a <= 0.012) continue;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(W / 2 + (v.x - W / 2) * 0.32, H / 2 + (v.y - H / 2) * 0.32);
        ctx.strokeStyle = hexA(v.color || '#ffd166', a);
        for (let j = 0; j < 18; j++) {
          const ang = j * TAU / 18 + 0.17;
          const r0 = 170 + k * 140 + (j % 3) * 30;
          const r1 = r0 + 130 + (j % 2) * 100;
          ctx.lineWidth = (j % 2 ? 3 : 6) * (1 - k * 0.5);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
          ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 画面固定バナー（KO・大コンボ・ラストストック）
      for (let i = 0; i < game.vfx.length; i++) {
        if (isOverlayVfx(game.vfx[i])) this.drawVfx(ctx, game.vfx[i]);
      }

      // フラッシュ（視差効果を減らす設定では控えめにする）
      if (game.flash > 0) {
        const flashA = Math.min(0.55, game.flash * 0.75) * (this.reducedMotion ? 0.25 : 1);
        ctx.fillStyle = 'rgba(255,250,240,' + flashA.toFixed(3) + ')';
        ctx.fillRect(0, 0, W, H);
      }

      // 試合終了直後は紙吹雪と花火で勝者を祝う
      if (game.phase === 'over') this.drawCelebration(ctx, game, time);

      // HUD
      if (opts.hud !== false) this.drawHud(ctx, game, time, opts);

      // 高ダメージ・残機わずかの警告ビネット（危険度が上がるほど強く脈打つ）
      for (let i = 0; i < 2; i++) {
        const f = game.fighters[i];
        if (f && !f.dead && f.percent >= 100 && game.phase === 'playing') {
          const lastStock = !game.settings.infiniteStocks && f.stocks === 1;
          const danger = lastStock ? 1 : 0.5;
          const pulse = 0.5 + 0.5 * Math.sin(time * (lastStock ? 6 : 4) + i);
          const a = (0.06 + pulse * 0.08) * danger + (lastStock ? 0.025 : 0);
          const g = ctx.createLinearGradient(i === 0 ? 0 : W, 0, i === 0 ? W * 0.35 : W * 0.65, 0);
          g.addColorStop(0, 'rgba(255,60,110,' + a.toFixed(3) + ')');
          g.addColorStop(1, 'rgba(255,60,110,0)');
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }
      }
      this.needsRedraw = false;
    }

    /* ---------------- ファイター ---------------- */
    fighterPose(f, time) {
      if (f.dead) return null;
      if (f.status && f.status.freeze > 0) return { pose: 'hit', p: 0.6 };
      if (f.state === 'hitstun') return { pose: 'hit', p: 1 };
      if (f.state === 'landing') return { pose: 'land', p: 1 };
      if (f.state === 'attack' && f.move) {
        const dur = f.move.dur || 0.5;
        let p = clamp(f.stateT / dur, 0, 1);
        let pose = f.move.pose || 'slash';
        // 溜め中は構えを保持
        if (f.move.charge && f.move.charge.t > 0 && f.stateT < f.move.charge.t) {
          p = 0.12 + 0.18 * (f.stateT / f.move.charge.t);
          return { pose: pose, p: p, move: f.move };
        }
        // 溜め→開放の動きが分かりやすいように
        if (pose === 'slam' || pose === 'slash' || pose === 'thrust' || pose === 'spin') p = clamp(f.stateT / (dur * 0.82), 0, 1);
        return { pose: pose, p: p, move: f.move };
      }
      if (!f.grounded) return { pose: 'jump', p: 1 };
      if (Math.abs(f.vx) > 70) return { pose: 'run', p: 1 };
      return { pose: 'idle', p: 1 };
    }

    drawShadow(ctx, f) {
      const S = SS.NetConst.STAGE;
      if (f.x < S.x1 - 40 || f.x > S.x2 + 40) return;
      const h = Math.max(0, S.y - f.y);
      if (h > 420) return;
      const k = 1 - h / 420;
      ctx.save();
      ctx.globalAlpha = 0.32 * k;
      ctx.fillStyle = '#0c0528';
      ctx.beginPath();
      ctx.ellipse(f.x, S.y + 1, 32 * (0.55 + 0.45 * k), 7 * (0.5 + 0.5 * k), 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    /* ---------------- バトルライティング ---------------- */
    drawBattleLights(ctx, game, time) {
      if (!game || game.phase !== 'playing') return;
      // 終盤（残り1ストック）や高ダメージ時は照明を華やかにする
      let danger = 0, lastStock = false;
      for (let i = 0; i < game.fighters.length; i++) {
        const f = game.fighters[i];
        if (!f || f.dead) continue;
        if (!game.settings.infiniteStocks && f.stocks === 1) lastStock = true;
        if (f.percent >= 100) danger = Math.max(danger, 0.6);
      }
      const energy = lastStock ? 1 : danger;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // 上部から差し込むスポットライトと中央で交差するビーム
      // 形状とグラデーションはキャッシュ済みスプライトを使い、globalAlpha で明るさを変える
      for (let i = 0; i < BEAM_SPECS.length; i++) {
        const b = BEAM_SPECS[i];
        const sh = BEAM_SHAPES[b.kind];
        if (!sh) continue;
        const img = beamSprite(b.kind, b.col);
        if (!img) continue;
        const sideBeam = b.kind === 'side';
        const alpha = (sideBeam ? 0.045 : 0.02) + energy * 0.025 +
          (sideBeam ? 0.02 : 0.012) * Math.sin(time * b.alphaSp + b.alphaPh);
        const ang = b.base + Math.sin(time * b.sp + b.ph) * b.swing;
        ctx.save();
        ctx.translate(W * b.xFrac, -20);
        ctx.rotate(ang - Math.PI / 2);
        ctx.globalAlpha = Math.max(0, alpha * sh.gain);
        ctx.drawImage(img, -sh.w / 2, 0, sh.w, sh.h);
        ctx.restore();
      }
      // ふわふわ漂う光の玉
      for (let i = 0; i < 7; i++) {
        const s = i * 2.27 + 1.1;
        const bx = (0.08 + 0.84 * ((s * 0.618 + time * (0.008 + (i % 3) * 0.003)) % 1)) * W;
        const by = (0.18 + 0.6 * ((s * 0.31 + time * (0.016 + (i % 2) * 0.006)) % 1)) * H;
        const br = 10 + (i % 3) * 7;
        const ba = 0.05 + 0.04 * Math.sin(time * 1.3 + i * 2.2) + energy * 0.05;
        ctx.fillStyle = hexA(i % 2 ? '#ffe36e' : '#9df3ff', Math.max(0, ba));
        ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill();
      }
      // 舞い上がる光の粒（背景の華やかさ用）
      const n = lastStock ? 18 : 12;
      for (let i = 0; i < n; i++) {
        const seed = i * 1.73 + 0.4;
        const px = (0.07 + 0.86 * ((seed * 0.618 + time * (0.012 + (i % 3) * 0.004)) % 1)) * W;
        const py = H - (((seed * 0.37 + time * (0.045 + (i % 4) * 0.008)) % 1) * (H * 0.85));
        const tw = 0.5 + 0.5 * Math.sin(time * (2.2 + (i % 3) * 0.7) + i * 1.9);
        const r = 2 + (i % 3) * 1.4;
        const c = i % 3 === 0 ? '#ffe36e' : (i % 3 === 1 ? '#9df3ff' : '#ff9dc0');
        ctx.fillStyle = hexA(c, (0.12 + 0.16 * tw) * (0.7 + energy * 0.5));
        ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
      }
      if (lastStock) {
        // 終盤は上部にオーロラ状の淡い光を足す
        const pulse = 0.55 + 0.45 * Math.sin(time * 3.2);
        const rg = ctx.createLinearGradient(0, 0, W, 160);
        rg.addColorStop(0, hexA('#ff5c8a', 0.05 + pulse * 0.04));
        rg.addColorStop(0.5, hexA('#ffe36e', 0.04 + pulse * 0.035));
        rg.addColorStop(1, hexA('#8f9bff', 0.05 + pulse * 0.04));
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, 160);
      }
      ctx.restore();
    }

    /* ---------------- 試合終了の祝福演出 ---------------- */
    drawCelebration(ctx, game, time) {
      const cols = ['#ffe36e', '#ff7a9c', '#6fe3ff', '#b6a6ff', '#ffffff'];
      // 花火（空に3発をずらして打ち上げる）
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const bursts = [
        { x: 290, y: 190, ph: 0.0, c: '#ffe36e' },
        { x: 980, y: 160, ph: 0.37, c: '#ff8fc4' },
        { x: 640, y: 120, ph: 0.68, c: '#9df3ff' }
      ];
      for (let b = 0; b < bursts.length; b++) {
        const B = bursts[b];
        const k = ((time * 0.7 + B.ph) % 1);
        if (k < 0.08) continue;
        const fade = Math.pow(1 - k, 1.5);
        const rad = 20 + easeOut(k) * 120;
        ctx.save();
        ctx.translate(B.x, B.y);
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, rad * 0.6);
        g.addColorStop(0, hexA('#ffffff', 0.6 * fade));
        g.addColorStop(0.4, hexA(B.c, 0.35 * fade));
        g.addColorStop(1, hexA(B.c, 0));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, rad * 0.6, 0, TAU); ctx.fill();
        for (let i = 0; i < 16; i++) {
          const a = i * TAU / 16 + b * 0.4;
          const r0 = rad * 0.35, r1 = rad * (0.85 + (i % 3) * 0.12);
          ctx.strokeStyle = hexA(i % 2 ? '#ffffff' : B.c, 0.85 * fade);
          ctx.lineWidth = 3 * fade + 1; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 + k * k * 30);
          ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 + k * k * 44);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();
      // ひらひら舞い落ちる紙吹雪
      ctx.save();
      const n = 56;
      for (let i = 0; i < n; i++) {
        const seed = i * 1.618 + 0.7;
        const speed = 170 + (i % 5) * 46;
        const xBase = ((seed * 0.618) % 1) * (W + 120) - 60;
        const drift = Math.sin(time * (1.4 + (i % 3) * 0.4) + i * 1.7) * 38;
        const y = ((time * speed + ((seed * 0.37) % 1) * (H + 90)) % (H + 90)) - 45;
        const rot = time * (2.4 + (i % 4) * 1.1) + i;
        const flip = Math.abs(Math.cos(rot * 0.9));
        const w = 9 + (i % 3) * 4;
        ctx.save();
        ctx.translate(xBase + drift, y);
        ctx.rotate(rot);
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = cols[i % cols.length];
        ctx.fillRect(-w / 2, -w * 0.4 * (0.35 + flip * 0.65), w, w * 0.8 * (0.35 + flip * 0.65));
        ctx.restore();
      }
      ctx.restore();
    }

    /* ---------------- ドロップアイテム ---------------- */
    drawItems(ctx, game, time) {
      const COL = {
        heal: { main: '#ff8fab', glow: '#ffd6e0', dark: '#c93a63' },
        star: { main: '#ffe36e', glow: '#fff6c9', dark: '#c99518' },
        speed: { main: '#6fe3ff', glow: '#d6f8ff', dark: '#1f8fb5' },
        power: { main: '#ff7a9c', glow: '#ffd0dc', dark: '#b8325b' }
      };
      for (let i = 0; i < game.items.length; i++) {
        const it = game.items[i];
        const c = COL[it.kind] || COL.heal;
        const bob = it.landed ? Math.sin(time * 3.2 + (it.phase || 0)) * 5 : 0;
        const x = it.x, y = it.y + bob;
        // 寿命が近いと点滅
        const remain = 12.0 - (it.age || 0);
        let alpha = 1;
        if (remain < 3.0) alpha = 0.45 + 0.55 * Math.abs(Math.sin(time * 12 + (it.phase || 0)));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        // 落下中の光の筋
        if (!it.landed) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const g = ctx.createLinearGradient(0, -58, 0, 6);
          g.addColorStop(0, hexA(c.main, 0));
          g.addColorStop(1, hexA(c.glow, 0.55));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(-8, -58); ctx.lineTo(8, -58); ctx.lineTo(16, 6); ctx.lineTo(-16, 6); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        // ふわっとした光
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const pulse = 0.82 + 0.18 * Math.sin(time * 5 + (it.phase || 0));
        const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 42 * pulse);
        rg.addColorStop(0, hexA(c.glow, 0.5));
        rg.addColorStop(0.5, hexA(c.main, 0.24));
        rg.addColorStop(1, hexA(c.main, 0));
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(0, 0, 42 * pulse, 0, TAU); ctx.fill();
        ctx.restore();
        // ガラス風の丸い器
        ctx.fillStyle = 'rgba(18,10,48,0.72)';
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill();
        ctx.strokeStyle = hexA(c.main, 0.95); ctx.lineWidth = 2.6; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(-4, -4, 14, -2.5, -1.1); ctx.stroke();
        // 中身のアイコン
        if (it.kind === 'heal') {
          ctx.fillStyle = c.main;
          ctx.beginPath(); ctx.arc(0, 3, 11, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-1, -7); ctx.quadraticCurveTo(10, -11, 12, -1); ctx.quadraticCurveTo(3, -1, -1, -7); ctx.fill();
          ctx.fillStyle = c.glow;
          ctx.beginPath(); ctx.arc(-3.5, 0, 3.4, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#5ec98a'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(2, -8); ctx.quadraticCurveTo(7, -15, 13, -12); ctx.stroke();
        } else if (it.kind === 'star') {
          const sc = 0.9 + 0.08 * Math.sin(time * 7 + (it.phase || 0));
          ctx.save(); ctx.scale(sc, sc); ctx.rotate(Math.sin(time * 2.4 + (it.phase || 0)) * 0.22);
          starPath(ctx, 0, 1, 14, 6, 5, 0);
          ctx.fillStyle = c.main; ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.arc(-3, -3, 2.6, 0, TAU); ctx.fill();
          ctx.restore();
        } else if (it.kind === 'speed') {
          ctx.fillStyle = c.main;
          ctx.beginPath();
          ctx.moveTo(3, -15); ctx.lineTo(-9, 2); ctx.lineTo(-1, 2); ctx.lineTo(-4, 15);
          ctx.lineTo(10, -3); ctx.lineTo(2, -3); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = c.glow; ctx.lineWidth = 1.5; ctx.stroke();
        } else {
          ctx.fillStyle = c.main;
          rr(ctx, -10, -10, 20, 20, 7); ctx.fill();
          ctx.strokeStyle = c.glow; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.strokeStyle = c.dark; ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-5, -3); ctx.lineTo(-5, 3);
          ctx.moveTo(0, -5); ctx.lineTo(0, 3);
          ctx.moveTo(5, -3); ctx.lineTo(5, 3);
          ctx.stroke();
        }
        // 周囲を回る小さなキラキラ
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 3; k++) {
          const a = time * 2.2 + k * TAU / 3 + (it.phase || 0);
          const rx = Math.cos(a) * 30, ry = Math.sin(a) * 14 - 4;
          ctx.fillStyle = hexA(k === 0 ? '#ffffff' : c.glow, 0.65);
          ctx.beginPath(); ctx.arc(rx, ry, 2.2, 0, TAU); ctx.fill();
        }
        ctx.restore();
        ctx.restore();
      }
    }

    // 高ダメージ時の危険オーラ（ダメージが高いほど強く燃える）
    drawDangerAura(ctx, f, time) {
      if (f.dead || f.star > 0 || f.percent < 85) return;
      const h = f.char.stats.height * CHAR_SCALE;
      const cx = f.x, cy = f.y - h * 0.5;
      const lvl = clamp((f.percent - 85) / 90, 0, 1);
      const col = f.percent >= 120 ? '#ff4f86' : (f.percent >= 100 ? '#ff6a5a' : '#ffb347');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.85 + 0.15 * Math.sin(time * 7.5 + f.id * 1.7);
      const rad = (52 + lvl * 26) * pulse;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
      g.addColorStop(0, hexA(col, 0.2 + lvl * 0.12));
      g.addColorStop(0.55, hexA(col, 0.12 + lvl * 0.08));
      g.addColorStop(1, hexA(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();
      const n = 4 + Math.round(lvl * 4);
      for (let i = 0; i < n; i++) {
        const ph = (time * (0.9 + (i % 3) * 0.25) + i * 0.37) % 1;
        const px = cx + Math.sin(time * 2.4 + i * 2.1) * (22 + (i % 3) * 6);
        const py = f.y - 6 - ph * (h * 0.95);
        ctx.fillStyle = hexA(i % 2 ? col : '#fff3c4', (1 - ph) * (0.5 + lvl * 0.35));
        ctx.beginPath(); ctx.arc(px, py, 2.2 + (1 - ph) * 2.2, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }

    // フィーバー中の炎オーラ（背面）
    drawFeverFx(ctx, f, time) {
      if (f.dead || !(f.fever > 0)) return;
      const h = f.char.stats.height * CHAR_SCALE;
      const cx = f.x, cy = f.y - h * 0.5;
      const col = f.char.colors;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.85 + 0.15 * Math.sin(time * 14 + f.id);
      const rad = 58 * pulse;
      const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, rad);
      g.addColorStop(0, 'rgba(255,235,170,0.3)');
      g.addColorStop(0.5, 'rgba(255,120,90,0.24)');
      g.addColorStop(1, 'rgba(255,90,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();
      ctx.strokeStyle = hexA(col.glow || '#ffe36e', 0.5 + 0.3 * Math.sin(time * 10 + f.id));
      ctx.lineWidth = 2.4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.ellipse(cx, cy, 42, h * 0.58, 0, time * 2.6, time * 2.6 + TAU); ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 6; i++) {
        const ph = (time * (1.1 + (i % 3) * 0.25) + i * 0.37) % 1;
        const px = cx + Math.sin(time * 2.8 + i * 2.1) * (18 + (i % 3) * 7);
        const py = f.y - 4 - ph * (h * 1.05);
        ctx.fillStyle = hexA(i % 2 ? '#ffe36e' : '#ff8a5c', (1 - ph) * 0.85);
        ctx.beginPath(); ctx.arc(px, py, 2.2 + (1 - ph) * 2.4, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }

    // ダッシュ・高速移動時の残像ストリーク
    drawDashTrail(ctx, f, time, col) {
      if (f.dead) return;
      const vx = f.vx || 0;
      if (!(f.dashT > 0 || Math.abs(vx) > 520)) return;
      const dir = Math.abs(vx) > 20 ? (vx > 0 ? -1 : 1) : -f.facing;
      const len = clamp(Math.abs(vx) * 0.1, 24, 78);
      const h = f.char.stats.height * CHAR_SCALE;
      const cy = f.y - h * 0.5;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const ph = i / 4;
        const yOff = (ph - 0.5) * h * 0.75;
        const x0 = f.x + dir * (8 + ph * 6);
        const x1 = f.x + dir * (len * (1 - ph * 0.4) + 10);
        const grd = ctx.createLinearGradient(x0, 0, x1, 0);
        grd.addColorStop(0, hexA(col.glow, 0.34));
        grd.addColorStop(1, hexA(col.main, 0));
        ctx.strokeStyle = grd;
        ctx.lineWidth = 3.5 - ph * 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, cy + yOff); ctx.lineTo(x1, cy + yOff * 0.85); ctx.stroke();
      }
      ctx.restore();
    }

    // 強化アイテムの効果中オーラ（背面）
    drawBuffFx(ctx, f, time, front) {
      if (front || f.dead) return;
      const cx = f.x, cy = f.y - f.char.stats.height * CHAR_SCALE * 0.5;
      const h = f.char.stats.height * CHAR_SCALE;
      if (f.star > 0) {
        // むてき: 金色のバリアと回る星
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const pulse = 0.87 + 0.13 * Math.sin(time * 8 + f.id);
        const rad = 62 * pulse;
        const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, rad);
        g.addColorStop(0, 'rgba(255,246,200,0.28)');
        g.addColorStop(0.55, 'rgba(255,210,90,0.2)');
        g.addColorStop(1, 'rgba(255,190,60,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,236,150,' + (0.55 + 0.3 * Math.sin(time * 10 + f.id)).toFixed(2) + ')';
        ctx.lineWidth = 2.6;
        ctx.setLineDash([12, 7]);
        ctx.beginPath(); ctx.ellipse(cx, cy, 46, h * 0.62, 0, time * 2.2, time * 2.2 + TAU); ctx.stroke();
        ctx.setLineDash([]);
        for (let k = 0; k < 3; k++) {
          const a = time * 2.8 + k * TAU / 3 + f.id;
          const sx = cx + Math.cos(a) * 46, sy = cy + Math.sin(a) * h * 0.32;
          starPath(ctx, sx, sy, 7, 3, 4, a * 2);
          ctx.fillStyle = 'rgba(255,246,201,0.92)'; ctx.fill();
        }
        ctx.restore();
      }
      if (f.power > 0) {
        // パワーアップ: 赤金のオーラ
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const rad = 50 + Math.sin(time * 14 + f.id) * 4;
        const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, rad);
        g.addColorStop(0, 'rgba(255,220,180,0.22)');
        g.addColorStop(0.5, 'rgba(255,110,130,0.24)');
        g.addColorStop(1, 'rgba(255,90,120,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();
        ctx.restore();
      }
      if (f.haste > 0) {
        // スピードアップ: 水色の残像ライン
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 3; k++) {
          const ph = (time * 3.4 + k / 3) % 1;
          const ly = f.y - 14 - ph * h * 0.95;
          const lx = cx - f.facing * (30 + ph * 22);
          ctx.strokeStyle = 'rgba(140,238,255,' + (0.55 * (1 - ph)).toFixed(2) + ')';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - f.facing * 24, ly + 4); ctx.stroke();
        }
        ctx.restore();
      }
    }

    // HUD用のキャラアイコン（毎フレーム描き直さず、キャラ・向きごとにキャッシュ）
    iconCanvas(f) {
      if (!this._icons) this._icons = {};
      const key = f.charId + '|' + f.facing + '|' + (f.dead ? 1 : 0);
      let c = this._icons[key];
      if (!c) {
        const S = 1.4;
        c = root.document.createElement('canvas');
        c.width = Math.round(64 * S); c.height = Math.round(64 * S);
        const g = c.getContext('2d');
        g.scale(S, S);
        g.save();
        g.beginPath(); g.arc(32, 32, 30, 0, TAU); g.clip();
        SS.Sprites.drawFighter(g, f.charId, {
          x: 32, y: 57, scale: 0.66, facing: f.facing,
          pose: f.dead ? 'hit' : 'idle', t: 0
        });
        g.restore();
        this._icons[key] = c;
      }
      return c;
    }

    /* ---------------- 状態異常の演出 ---------------- */
    drawStatusFx(ctx, f, time, front) {
      const st = f.status;
      if (!st) return;
      const cx = f.x;
      const h = f.char.stats.height * CHAR_SCALE;
      const cy = f.y - h * 0.52;
      if (!front) {
        // 燃焼：揺らめく炎のオーラ
        if (st.burn > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const fl = 0.78 + 0.22 * Math.sin(time * 19 + f.id * 2);
          const rad = 58 * fl;
          const g = ctx.createRadialGradient(cx, cy + 10, 4, cx, cy + 10, rad);
          g.addColorStop(0, 'rgba(255,175,70,0.46)');
          g.addColorStop(0.55, 'rgba(255,90,30,0.24)');
          g.addColorStop(1, 'rgba(255,60,20,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(cx, cy + 10, rad, 0, TAU); ctx.fill();
          for (let i = 0; i < 3; i++) {
            const k = (time * 1.6 + i / 3) % 1;
            const fx = cx + Math.sin(time * 6 + i * 2.1) * 20;
            const fy = f.y - 10 - k * h * 0.95;
            ctx.fillStyle = 'rgba(255,' + Math.round(150 + k * 80) + ',60,' + (0.55 * (1 - k)).toFixed(2) + ')';
            ctx.beginPath(); ctx.ellipse(fx, fy, 7 * (1 - k * 0.5), 12 * (1 - k * 0.4), 0, 0, TAU); ctx.fill();
          }
          ctx.restore();
        }
        // 毒：立ち上る紫の泡
        if (st.poison > 0) {
          ctx.save();
          for (let i = 0; i < 4; i++) {
            const k = (time * 0.65 + i * 0.25) % 1;
            const px = cx + Math.sin(i * 2.3 + time * 2) * 24;
            const py = f.y - 12 - k * h * 0.9;
            ctx.fillStyle = 'rgba(170,105,235,' + (0.5 * (1 - k)).toFixed(2) + ')';
            ctx.beginPath(); ctx.arc(px, py, 5 + k * 4, 0, TAU); ctx.fill();
            ctx.strokeStyle = 'rgba(220,190,255,' + (0.35 * (1 - k)).toFixed(2) + ')';
            ctx.lineWidth = 1.2; ctx.stroke();
          }
          ctx.restore();
        }
        // 鈍足：足元の水色リング
        if (st.slow > 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(130,205,255,0.5)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(cx, f.y - 4, 30, 8 + Math.sin(time * 6 + f.id) * 1.5, 0, 0, TAU);
          ctx.stroke();
          ctx.restore();
        }
        // 拘束：地面から伸びる蔦
        if (st.root > 0) {
          ctx.save();
          ctx.fillStyle = 'rgba(80,175,105,0.34)';
          ctx.strokeStyle = 'rgba(140,235,150,0.88)';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(cx, f.y - 3, 30, 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
          for (let i = -1; i <= 1; i++) {
            ctx.beginPath();
            ctx.moveTo(cx + i * 16, f.y);
            ctx.quadraticCurveTo(cx + i * 26, f.y - 14, cx + i * 11, f.y - 27);
            ctx.stroke();
          }
          ctx.restore();
        }
        // 感電：走る電撃
        if (st.shock > 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255,242,130,' + (0.58 + 0.38 * Math.sin(time * 42 + f.id)).toFixed(2) + ')';
          ctx.lineWidth = 2.2;
          for (let i = 0; i < 3; i++) {
            const ang = time * 9 + i * 2.094;
            const r = 22 + (Math.sin(time * 27 + i * 1.7) * 0.5 + 0.5) * 12;
            const px = cx + Math.cos(ang) * r;
            const py = cy + Math.sin(ang) * r * 0.8;
            ctx.beginPath();
            ctx.moveTo(px - 7, py - 5); ctx.lineTo(px + 2, py); ctx.lineTo(px - 3, py + 3); ctx.lineTo(px + 6, py + 8);
            ctx.stroke();
          }
          ctx.restore();
        }
        // 出血：血の滴と斬り傷
        if (st.bleed > 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255,70,110,0.78)';
          ctx.lineWidth = 2.2;
          ctx.lineCap = 'round';
          for (let i = 0; i < 3; i++) {
            const bx = cx + (i - 1) * 18 + Math.sin(time * 5 + i * 2) * 5;
            const by = cy + (i - 1) * 12;
            ctx.beginPath();
            ctx.moveTo(bx - 7, by - 5); ctx.lineTo(bx + 7, by + 5);
            ctx.stroke();
            const k = (time * 1.4 + i * 0.33) % 1;
            ctx.fillStyle = 'rgba(255,55,95,' + (0.75 * (1 - k)).toFixed(2) + ')';
            ctx.beginPath(); ctx.ellipse(bx, by + 10 + k * 30, 2.6, 4.2 * (1 - k * 0.4), 0, 0, TAU); ctx.fill();
          }
          ctx.restore();
        }
        // 呪い：回転する呪印と紫の鎖
        if (st.curse > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.translate(cx, cy);
          const pulse = 0.6 + 0.4 * Math.sin(time * 7 + f.id);
          ctx.strokeStyle = 'rgba(190,110,255,' + (0.65 + 0.25 * pulse).toFixed(2) + ')';
          ctx.lineWidth = 2.6;
          ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.arc(0, 0, 38 + Math.sin(time * 4) * 2, time * 1.8, time * 1.8 + TAU); ctx.stroke();
          ctx.setLineDash([]);
          for (let i = 0; i < 3; i++) {
            const a = -time * 2.4 + i * TAU / 3;
            ctx.fillStyle = 'rgba(220,170,255,' + (0.55 + 0.3 * pulse).toFixed(2) + ')';
            starPath(ctx, Math.cos(a) * 34, Math.sin(a) * 30, 6.5, 2.8, 4, a); ctx.fill();
          }
          ctx.restore();
        }
        // 混乱：頭上を回る星
        if (st.confuse > 0) {
          ctx.save();
          ctx.translate(cx, f.y - h - 10);
          for (let i = 0; i < 3; i++) {
            const a = time * 4.2 + i * TAU / 3;
            const sx = Math.cos(a) * 22, sy = Math.sin(a * 1.6) * 7;
            starPath(ctx, sx, sy, 6, 2.5, 5, a);
            ctx.fillStyle = i % 2 ? '#ffe36e' : '#ff9ad5';
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1; ctx.stroke();
          }
          ctx.restore();
        }
        // 封印：口元に走る封印の札と鎖
        if (st.silence > 0) {
          ctx.save();
          ctx.translate(cx, cy - 4);
          ctx.strokeStyle = 'rgba(120,220,255,' + (0.65 + 0.25 * Math.sin(time * 8 + f.id)).toFixed(2) + ')';
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-21, 21); ctx.lineTo(21, -21); ctx.stroke();
          ctx.fillStyle = 'rgba(16,10,44,0.8)';
          rr(ctx, -11, -12, 22, 24, 5); ctx.fill();
          ctx.strokeStyle = 'rgba(150,230,255,0.9)'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = 'rgba(200,245,255,0.95)';
          ctx.font = '900 15px "M PLUS Rounded 1c", sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('封', 0, 1);
          ctx.restore();
        }
        // マーク：時限爆弾（点滅する導火線とコア）
        if (st.mark > 0) {
          ctx.save();
          ctx.translate(cx, cy);
          const pulse = 0.5 + 0.5 * Math.sin(time * (8 + Math.max(0, 1.2 - Math.min(1.2, st.mark)) * 6));
          ctx.strokeStyle = 'rgba(255,80,110,' + (0.55 + 0.35 * pulse).toFixed(2) + ')';
          ctx.lineWidth = 2.4;
          ctx.setLineDash([8, 5]);
          ctx.beginPath(); ctx.arc(0, 0, 34 + pulse * 3, time * 2.4, time * 2.4 + TAU); ctx.stroke();
          ctx.setLineDash([]);
          const bg = ctx.createRadialGradient(0, 0, 1, 0, 0, 14);
          bg.addColorStop(0, 'rgba(255,245,190,0.9)');
          bg.addColorStop(0.45, 'rgba(255,95,125,0.78)');
          bg.addColorStop(1, 'rgba(255,80,110,0)');
          ctx.fillStyle = bg;
          ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,225,130,0.95)';
          ctx.beginPath(); ctx.arc(Math.sin(time * 22) * 4, -40 - pulse * 3, 3.4, 0, TAU); ctx.fill();
          ctx.restore();
        }
      } else if (st.freeze > 0) {
        // 氷結：氷の結晶に閉じ込める
        ctx.save();
        const hw = 28, top = f.y - h - 8, bot = f.y + 4;
        ctx.globalAlpha = 0.78;
        ctx.fillStyle = 'rgba(150,225,255,0.36)';
        ctx.strokeStyle = 'rgba(220,248,255,0.92)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.6, top);
        ctx.lineTo(cx + hw * 0.6, top);
        ctx.lineTo(cx + hw, top + 16);
        ctx.lineTo(cx + hw * 0.85, bot - 10);
        ctx.lineTo(cx, bot);
        ctx.lineTo(cx - hw * 0.85, bot - 10);
        ctx.lineTo(cx - hw, top + 16);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.moveTo(cx - hw * 0.4, top + 12); ctx.lineTo(cx + 4, cy); ctx.lineTo(cx - hw * 0.3, bot - 12);
        ctx.moveTo(cx + hw * 0.5, top + 16); ctx.lineTo(cx - 4, cy + 4); ctx.lineTo(cx + hw * 0.33, bot - 18);
        ctx.stroke();
        ctx.globalAlpha = 0.55 + 0.3 * Math.sin(time * 9 + f.id);
        ctx.fillStyle = 'rgba(242,252,255,1)';
        for (let i = 0; i < 4; i++) {
          const sx = cx + Math.sin(i * 1.9 + 0.6) * 26;
          const sy = top + 14 + ((time * 16 + i * 23) % Math.max(24, bot - top - 28));
          starPath(ctx, sx, sy, 3.6, 1.5, 4, time * 2); ctx.fill();
        }
        ctx.restore();
      }
    }

    drawFighter(ctx, f, game, time, opts) {
      if (f.dead) return;
      const char = f.char;
      const col = char.colors;
      const info = this.fighterPose(f, time);
      if (!info) return;

      // 無敵時間の点滅
      let alpha = 1;
      if (f.invuln > 0 && f.state !== 'attack') {
        if (f.invuln > 0.25 && Math.floor(time * 22) % 2 === 0) alpha = 0.55;
      }
      const respawnShield = f.invuln > 0.35 && !f.grounded;

      // 復帰時の星の足場
      if (respawnShield) {
        ctx.save();
        ctx.globalAlpha = 0.85;
        ctx.shadowColor = col.glow; ctx.shadowBlur = 18;
        ctx.fillStyle = hexA(col.light, 0.9);
        rr(ctx, f.x - 42, f.y + 2, 84, 9, 5); ctx.fill();
        ctx.fillStyle = col.main;
        starPath(ctx, f.x - 42, f.y + 6, 7, 3, 4, time * 2); ctx.fill();
        starPath(ctx, f.x + 42, f.y + 6, 7, 3, 4, -time * 2); ctx.fill();
        ctx.restore();
      }

      // スーパーアーマー中のオーラ
      if (f.state === 'attack' && f.move && f.move.armor) {
        const ar = f.move.armor;
        if (f.stateT >= ar.t0 && f.stateT <= ar.t1) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const g = ctx.createRadialGradient(f.x, f.y - 46, 6, f.x, f.y - 46, 66);
          g.addColorStop(0, 'rgba(255,220,110,0.34)'); g.addColorStop(1, 'rgba(255,180,60,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y - 46, 66, 0, TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(255,230,140,' + (0.5 + 0.3 * Math.sin(time * 30)).toFixed(2) + ')';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(f.x, f.y - 44, 40, 56, 0, 0, TAU); ctx.stroke();
          ctx.restore();
        }
      }

      // 攻撃の斬撃エフェクト（背面）
      if (f.state === 'attack' && f.move) {
        this.drawAttackFx(ctx, f, time, col, info, false);
      }

      // 高ダメージの危険オーラ
      this.drawDangerAura(ctx, f, time);
      // フィーバー中の炎オーラ
      this.drawFeverFx(ctx, f, time);
      // ダッシュ・高速移動の残像
      this.drawDashTrail(ctx, f, time, col);

      // アイテム効果中のオーラ
      this.drawBuffFx(ctx, f, time, false);

      // 状態異常の背面オーラ
      this.drawStatusFx(ctx, f, time, false);

      // キャラクター本体（ヒット中は専用エフェクトで明滅を表現）
      ctx.save();
      SS.Sprites.drawFighter(ctx, f.charId, {
        x: f.x, y: f.y, facing: f.facing, scale: CHAR_SCALE,
        pose: info.pose, p: info.p, t: f.animTime || time, alpha: alpha
      });
      ctx.restore();

      // 発射前の溜め演出（ユキのアイシクルショットなど）
      if (f.state === 'attack' && f.move && f.move.charge && f.move.charge.t > 0 && f.stateT < f.move.charge.t) {
        const k = clamp(f.stateT / f.move.charge.t, 0, 1);
        const cx = f.x + f.facing * 44, cy = f.y - 52;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const rad = 14 + k * 22 + Math.sin(time * 28) * 2;
        const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
        g.addColorStop(0, 'rgba(255,255,255,' + (0.72 + 0.2 * k).toFixed(2) + ')');
        g.addColorStop(0.45, hexA(col.glow || '#8ff2ff', 0.55 + 0.25 * k));
        g.addColorStop(1, hexA(col.main || '#6fe3ff', 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();
        ctx.strokeStyle = hexA(col.light || '#eafcff', 0.55 + 0.35 * k);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, 10 + k * 18, time * 4, time * 4 + 4.4); ctx.stroke();
        ctx.fillStyle = hexA(col.light || '#eafcff', 0.75 + 0.2 * k);
        ctx.beginPath();
        ctx.moveTo(cx + f.facing * (6 + k * 14), cy);
        ctx.lineTo(cx - f.facing * (4 + k * 6), cy - (5 + k * 5));
        ctx.lineTo(cx - f.facing * (4 + k * 6), cy + (5 + k * 5));
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // 状態異常の前面演出（氷結など）
      this.drawStatusFx(ctx, f, time, true);

      // 攻撃の斬撃エフェクト（前面）
      if (f.state === 'attack' && f.move) {
        this.drawAttackFx(ctx, f, time, col, info, true);
      }

      // 足元のプレイヤーマーカー
      const markerCol = f.id === 0 ? '#ff6f91' : '#5ad8ff';
      const isCPU = f.isCPU;
      const isPractice = !!(game && game.settings && game.settings.infiniteStocks);
      const tag = isCPU
        ? (isPractice ? 'CPU（停止中）' : ('CPU' + (f.level ? ' Lv.' + f.level : '')))
        : (opts.pov === f.id ? (opts.online ? 'あなた' : '1P') : (opts.online ? 'あいて' : '2P'));
      ctx.save();
      ctx.globalAlpha = 0.92;
      const ty = f.y - (f.char.stats.height * CHAR_SCALE + 22) + Math.sin(time * 3.2 + f.id) * 2;
      ctx.fillStyle = markerCol;
      ctx.beginPath(); ctx.moveTo(f.x, ty + 9); ctx.lineTo(f.x - 7, ty - 2); ctx.lineTo(f.x + 7, ty - 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(20,10,50,0.65)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = '700 12px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(tag).width + 12;
      ctx.fillStyle = 'rgba(16,10,44,0.72)';
      rr(ctx, f.x - tw / 2, ty - 19, tw, 16, 8); ctx.fill();
      ctx.fillStyle = markerCol;
      ctx.fillText(tag, f.x, ty - 11);
      ctx.restore();

      // フィーバー中の頭上ラベル
      if (f.fever > 0) {
        ctx.save();
        const lv = 0.94 + 0.06 * Math.sin(time * 18);
        ctx.translate(f.x, ty - 33);
        ctx.scale(lv, lv);
        ctx.font = '900 16px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(36,10,30,0.9)';
        ctx.strokeText('FEVER!', 0, 0);
        const fg = ctx.createLinearGradient(-30, -10, 30, 10);
        fg.addColorStop(0, '#fff6c9'); fg.addColorStop(0.5, '#ffd166'); fg.addColorStop(1, '#ff6f91');
        ctx.fillStyle = fg; ctx.fillText('FEVER!', 0, 0);
        ctx.restore();
      }
    }

    drawAttackFx(ctx, f, time, col, info, front) {
      const move = f.move;
      const hbs = f.move.hitboxes || [];
      const active = [];
      for (let i = 0; i < hbs.length; i++) {
        const hb = hbs[i];
        if (f.stateT >= hb.t0 && f.stateT <= hb.t1 + 0.05) active.push(hb);
      }
      const isFront = active.length > 0;
      if (front !== isFront) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(f.x, f.y);
      ctx.scale(f.facing, 1);
      for (let i = 0; i < active.length; i++) {
        const hb = active[i];
        const k = clamp((f.stateT - hb.t0) / Math.max(0.01, hb.t1 - hb.t0), 0, 1);
        const eff = hb.effect || 'slash';
        const cx = hb.x, cy = hb.y, rw = hb.w * 0.62, rh = hb.h * 0.6;
        const a = 1 - k * 0.55;
        if (eff === 'slash' || eff === 'thrust') {
          // 弧を描く斬撃
          const sweep = lerp(-1.25, 1.15, k) * hb.dir;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(sweep * 0.55);
          const grd = ctx.createLinearGradient(-rw, 0, rw, 0);
          grd.addColorStop(0, hexA(col.glow, 0)); grd.addColorStop(0.5, hexA(col.light, 0.75 * a)); grd.addColorStop(1, hexA(col.glow, 0.15 * a));
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.ellipse(0, 0, rw * 1.18, rh * 0.92, 0, -1.15, 0.75);
          ctx.ellipse(0, 0, rw * 0.7, rh * 0.45, 0, 0.75, -1.15, true);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = hexA('#ffffff', 0.55 * (1 - k)); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, 0, rw * 1.12, rh * 0.86, 0, -1.05, 0.65); ctx.stroke();
          ctx.restore();
          if (eff === 'thrust') {
            ctx.fillStyle = hexA(col.glow, 0.6 * a);
            ctx.beginPath(); ctx.ellipse(cx + 10, cy, rw * 0.9 * (0.7 + k * 0.5), rh * 0.22, 0, 0, TAU); ctx.fill();
          }
        } else if (eff === 'blunt' || eff === 'slam' || eff === 'kick') {
          const rad = Math.max(rw, rh) * (0.7 + k * 0.55);
          const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
          g.addColorStop(0, hexA('#ffffff', 0.55 * a)); g.addColorStop(0.45, hexA(col.glow, 0.4 * a)); g.addColorStop(1, hexA(col.glow, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.fill();
          ctx.strokeStyle = hexA(col.light, 0.65 * a); ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(cx, cy, rad * 0.72, 0, TAU); ctx.stroke();
        } else if (eff === 'burst' || eff === 'rise') {
          const rad = Math.max(rw, rh) * (0.75 + k * 0.5);
          ctx.strokeStyle = hexA(col.glow, 0.7 * a); ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.stroke();
          ctx.strokeStyle = hexA('#ffffff', 0.5 * a); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(cx, cy, rad * 0.8, 0, TAU); ctx.stroke();
          for (let s = 0; s < 4; s++) {
            const ang = s * Math.PI / 2 + k * 2;
            starPath(ctx, cx + Math.cos(ang) * rad * 0.95, cy + Math.sin(ang) * rad * 0.95, 7, 3, 4, ang);
            ctx.fillStyle = hexA(col.sub, 0.75 * a); ctx.fill();
          }
        } else {
          ctx.fillStyle = hexA(col.glow, 0.45 * a);
          ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    }

    /* ---------------- 飛び道具 ---------------- */
    drawProjectile(ctx, p, time) {
      const char = SS.CHAR_BY_ID[p.charId];
      const col = char ? char.colors : { main: '#ff6f91', glow: '#ffb86b', light: '#fff3d6', sub: '#ffe36e' };
      const t = time + (p.phase || 0);
      const dir = p.dirSign >= 0 ? 1 : -1;
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.gs && p.gs > 1.001) ctx.scale(p.gs, p.gs);
      ctx.globalCompositeOperation = 'lighter';
      if (p.kind === 'laser' || p.beam) {
        // 固定ビーム（プリズムのレーザー）：p.w が全長
        const len = p.w || 600, bh = p.h || 26;
        const age = p.t || 0, lf = p.life || 0.18;
        const k = clamp(age / lf, 0, 1);
        const fade = 1 - k * k;
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        const g = ctx.createLinearGradient(-len / 2, 0, len / 2, 0);
        g.addColorStop(0, hexA(col.main, 0.15 * fade));
        g.addColorStop(0.18, hexA(col.glow, 0.75 * fade));
        g.addColorStop(0.55, 'rgba(255,255,255,' + (0.95 * fade).toFixed(2) + ')');
        g.addColorStop(1, hexA(col.sub, 0.55 * fade));
        ctx.fillStyle = g;
        rr(ctx, -len / 2, -bh / 2 * (0.7 + 0.3 * fade), len, bh * (0.7 + 0.3 * fade), bh / 2); ctx.fill();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255,255,255,' + (0.85 * fade).toFixed(2) + ')';
        rr(ctx, -len / 2, -bh * 0.16, len, bh * 0.32, bh * 0.16); ctx.fill();
        for (let i = 0; i < 5; i++) {
          const rx = -dir * len + ((t * 900 + i * len / 5) % len);
          ctx.strokeStyle = hexA(i % 2 ? col.sub : '#ffffff', 0.6 * fade);
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(rx, -bh * 0.7); ctx.lineTo(rx + dir * 26, 0); ctx.lineTo(rx, bh * 0.7); ctx.stroke();
        }
        ctx.restore();
        ctx.restore();
        return;
      }
      switch (p.kind) {
        case 'fireball': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
          g.addColorStop(0, 'rgba(255,250,210,0.95)'); g.addColorStop(0.4, 'rgba(255,150,60,0.85)'); g.addColorStop(1, 'rgba(255,60,60,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill();
          // 炎の尾
          for (let i = 0; i < 4; i++) {
            const k = (t * 3 + i * 0.9) % 1;
            const fx = -dir * (8 + k * 42), fy = Math.sin(t * 14 + i * 2) * 8 * k;
            ctx.fillStyle = hexA(i % 2 ? '#ffd166' : '#ff6a4f', (1 - k) * 0.6);
            ctx.beginPath(); ctx.arc(fx, fy, 11 * (1 - k) + 2, 0, TAU); ctx.fill();
          }
          ctx.fillStyle = 'rgba(255,250,220,0.95)';
          ctx.beginPath(); ctx.arc(dir * 3, 0, 7.5 + Math.sin(t * 20) * 1, 0, TAU); ctx.fill();
          break;
        }
        case 'star': {
          const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 26);
          g.addColorStop(0, 'rgba(255,250,220,0.8)'); g.addColorStop(1, 'rgba(180,150,255,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          starPath(ctx, 0, 0, 16 + Math.sin(t * 12) * 1.5, 6.5, 5, t * 6 * dir);
          ctx.fillStyle = '#fff3a8'; ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();
          for (let i = 0; i < 3; i++) {
            const k = (t * 2.4 + i * 0.33) % 1;
            starPath(ctx, -dir * (10 + k * 38), Math.sin(i * 2 + t * 8) * 9, 5 * (1 - k) + 1, 2, 4, t * 5 + i);
            ctx.fillStyle = hexA(col.light, 0.7 * (1 - k)); ctx.fill();
          }
          break;
        }
        case 'windblade': {
          const spin = t * 16 * dir;
          for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.rotate(spin + i * (TAU / 3));
            ctx.strokeStyle = hexA(i === 0 ? '#ffffff' : '#7dffd2', 0.8 - i * 0.14);
            ctx.lineWidth = 5 - i;
            ctx.beginPath(); ctx.arc(0, 0, 20 - i * 3, 0.2, 2.1); ctx.stroke();
            ctx.restore();
          }
          const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 24);
          g.addColorStop(0, 'rgba(125,255,210,0.5)'); g.addColorStop(1, 'rgba(125,255,210,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill();
          break;
        }
        case 'boomerang': {
          ctx.save();
          ctx.rotate(t * 18 * dir);
          const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
          g.addColorStop(0, 'rgba(125,255,210,0.45)'); g.addColorStop(1, 'rgba(125,255,210,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 32, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#2fe0a3'; ctx.lineWidth = 8; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(0, 0, 16, 0.5, 3.9); ctx.stroke();
          ctx.strokeStyle = '#dcfff3'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(0, 0, 16, 0.7, 3.7); ctx.stroke();
          ctx.fillStyle = '#fff1a8';
          ctx.beginPath(); ctx.arc(0, 0, 5, 0, TAU); ctx.fill();
          ctx.restore();
          if (p.reversed) {
            ctx.strokeStyle = 'rgba(125,255,210,0.4)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(0, 0, 25 + Math.sin(t * 10) * 3, 0, TAU); ctx.stroke();
          }
          break;
        }
        case 'shockwave': {
          const age = p.t || 0;
          const a = clamp(1 - age / (p.life || 0.75), 0, 1);
          ctx.globalCompositeOperation = 'source-over';
          const g = ctx.createLinearGradient(0, -20, 0, 30);
          g.addColorStop(0, hexA('#ffd166', 0.9 * a)); g.addColorStop(0.5, hexA('#ff9a3d', 0.85 * a)); g.addColorStop(1, hexA('#ff4f86', 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(-dir * 34, 20);
          ctx.quadraticCurveTo(-dir * 10, -34 - Math.sin(t * 26) * 5, dir * 22, -8);
          ctx.quadraticCurveTo(dir * 6, 4, dir * 30, 16);
          ctx.lineTo(dir * 10, 20);
          ctx.closePath(); ctx.fill();
          // 岩片
          for (let i = 0; i < 3; i++) {
            const rx = -dir * (10 + i * 14 + Math.sin(t * 20 + i) * 4), ry = -6 - i * 9 - Math.abs(Math.sin(t * 12 + i)) * 6;
            ctx.fillStyle = hexA('#ffbe55', 0.8 * a);
            ctx.beginPath(); ctx.arc(rx, ry, 5 - i, 0, TAU); ctx.fill();
          }
          ctx.strokeStyle = hexA('#fff3c2', 0.6 * a); ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(-dir * 24, 14); ctx.lineTo(dir * 12, 14); ctx.stroke();
          break;
        }
        case 'meteor': {
          const ang = Math.atan2(p.vy || 0, p.vx || dir * 500);
          ctx.rotate(ang);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
          g.addColorStop(0, 'rgba(255,250,220,0.95)'); g.addColorStop(0.4, 'rgba(255,150,90,0.85)'); g.addColorStop(1, 'rgba(180,80,255,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
          for (let i = 0; i < 5; i++) {
            const k = (t * 4 + i * 0.2) % 1;
            ctx.fillStyle = hexA(i % 2 ? '#ffd166' : '#ff6a4f', (1 - k) * 0.55);
            ctx.beginPath(); ctx.arc(-10 - k * 48, (i - 2) * 3.5 * k * 2, 9 * (1 - k) + 2, 0, TAU); ctx.fill();
          }
          starPath(ctx, 0, 0, 14, 7, 4, t * 5); ctx.fillStyle = '#fff1c2'; ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
          break;
        }
        case 'burst': {
          const k = clamp((p.t || 0) / (p.life || 0.14), 0, 1);
          const rad = 24 + k * 52;
          ctx.strokeStyle = hexA('#ffe36e', (1 - k) * 0.95); ctx.lineWidth = 7 * (1 - k) + 2;
          ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.stroke();
          ctx.strokeStyle = hexA('#b6a6ff', (1 - k) * 0.8); ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, rad * 0.7, 0, TAU); ctx.stroke();
          for (let i = 0; i < 8; i++) {
            const a = i * TAU / 8 + t * 2;
            starPath(ctx, Math.cos(a) * rad, Math.sin(a) * rad, 7, 3, 4, a);
            ctx.fillStyle = hexA(i % 2 ? '#ffffff' : '#ffe36e', 1 - k); ctx.fill();
          }
          break;
        }
        case 'ice': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
          g.addColorStop(0, 'rgba(235,252,255,0.9)'); g.addColorStop(0.45, hexA(col.glow, 0.5)); g.addColorStop(1, hexA(col.glow, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill();
          ctx.save(); ctx.rotate(0.12 * dir);
          ctx.beginPath(); ctx.moveTo(-dir * 18, 0); ctx.lineTo(-dir * 2, -9); ctx.lineTo(dir * 24, 0); ctx.lineTo(-dir * 2, 9); ctx.closePath();
          ctx.fillStyle = hexA(col.light, 0.92); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.strokeStyle = hexA(col.main, 0.9); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-dir * 10, 0); ctx.lineTo(dir * 15, 0); ctx.stroke();
          ctx.restore();
          for (let i = 0; i < 3; i++) {
            const k = (t * 2.2 + i * 0.33) % 1;
            starPath(ctx, -dir * (14 + k * 34), Math.sin(i * 2 + t * 7) * 10, 4 * (1 - k) + 1, 1.6, 4, t * 4 + i);
            ctx.fillStyle = hexA('#ffffff', 0.75 * (1 - k)); ctx.fill();
          }
          break;
        }
        case 'bolt': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
          g.addColorStop(0, 'rgba(255,251,210,0.85)'); g.addColorStop(0.45, hexA(col.main, 0.5)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          ctx.strokeStyle = hexA(col.sub, 0.55); ctx.lineWidth = 2; ctx.lineCap = 'round';
          for (let i = 0; i < 2; i++) {
            const a = t * 12 + i * 1.6;
            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 15); ctx.lineTo(Math.cos(a + 0.5) * 20, Math.sin(a + 0.5) * 22); ctx.stroke();
          }
          ctx.save(); ctx.scale(dir, 1);
          ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-8, -8); ctx.lineTo(-2, -3); ctx.lineTo(8, -12); ctx.lineTo(5, -3); ctx.lineTo(22, 0); ctx.lineTo(5, 3); ctx.lineTo(8, 12); ctx.lineTo(-2, 3); ctx.lineTo(-8, 8); ctx.closePath();
          ctx.fillStyle = hexA(col.main, 0.95); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(1, 0, 3.4, 0, TAU); ctx.fill();
          ctx.restore();
          break;
        }
        case 'water': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 25);
          g.addColorStop(0, 'rgba(225,252,255,0.9)'); g.addColorStop(0.45, hexA(col.main, 0.55)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 25, 0, TAU); ctx.fill();
          ctx.fillStyle = hexA(col.main, 0.85); ctx.beginPath(); ctx.ellipse(0, 0, 13, 11, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = hexA(col.sub, 0.9); ctx.lineWidth = 2.2; ctx.lineCap = 'round';
          for (let i = 0; i < 2; i++) {
            const ph = t * 7 + i * Math.PI;
            ctx.beginPath(); ctx.moveTo(-dir * 16, 0); ctx.quadraticCurveTo(-dir * 4, Math.sin(ph) * 12, dir * 4, 0); ctx.quadraticCurveTo(dir * 12, -Math.sin(ph) * 10, dir * 18, 0); ctx.stroke();
          }
          for (let i = 0; i < 3; i++) {
            const k = (t * 2.6 + i * 0.31) % 1;
            ctx.fillStyle = hexA(col.light, (1 - k) * 0.8);
            ctx.beginPath(); ctx.arc(-dir * (12 + k * 30), Math.sin(i * 2.3 + t * 9) * (5 + k * 8), 3.2 * (1 - k) + 0.8, 0, TAU); ctx.fill();
          }
          ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(-dir * 2, -4, 3, 0, TAU); ctx.fill();
          break;
        }
        case 'note': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
          g.addColorStop(0, 'rgba(255,240,190,0.6)'); g.addColorStop(0.5, hexA(col.main, 0.42)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill();
          ctx.save(); ctx.translate(-dir * 2, 2); ctx.rotate(-0.12 * dir + Math.sin(t * 5) * 0.08);
          ctx.fillStyle = hexA(col.sub, 0.95); ctx.beginPath(); ctx.ellipse(-5, 8, 7, 5, -0.35, 0, TAU); ctx.fill();
          ctx.strokeStyle = col.sub; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(1.5, 6); ctx.lineTo(1.5, -13); ctx.quadraticCurveTo(13, -12, 12, -2); ctx.stroke();
          ctx.fillStyle = hexA(col.main, 0.9); ctx.beginPath(); ctx.arc(-9, -9, 2.2, 0, TAU); ctx.fill();
          ctx.restore();
          for (let i = 0; i < 3; i++) {
            const k = (t * 1.6 + i * 0.33) % 1;
            ctx.fillStyle = hexA(i % 2 ? col.sub : col.light, (1 - k) * 0.75);
            ctx.beginPath(); ctx.arc(-dir * (12 + k * 42), Math.sin(t * 8 + i * 2.1) * 11, 2.6, 0, TAU); ctx.fill();
          }
          break;
        }
        case 'light': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
          g.addColorStop(0, 'rgba(255,253,235,0.95)'); g.addColorStop(0.4, hexA(col.main, 0.65)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.fill();
          ctx.save(); ctx.rotate(t * 3.2 * dir);
          ctx.strokeStyle = hexA(col.light, 0.85); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
          for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26); ctx.stroke(); }
          starPath(ctx, 0, 0, 15, 5.5, 8, 0); ctx.fillStyle = hexA(col.light, 0.95); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.restore();
          ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.fill();
          break;
        }
        case 'shadow': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
          g.addColorStop(0, hexA(col.main, 0.55)); g.addColorStop(0.55, hexA(col.main, 0.25)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          for (let i = 0; i < 3; i++) {
            const k = (t * 2.4 + i * 0.33) % 1;
            ctx.fillStyle = hexA(col.main, (1 - k) * 0.38);
            ctx.beginPath(); ctx.arc(-dir * (10 + k * 30), Math.sin(t * 9 + i * 2) * 6 * k, 8 * (1 - k) + 2, 0, TAU); ctx.fill();
          }
          ctx.save(); ctx.scale(dir, 1);
          ctx.beginPath(); ctx.arc(0, 0, 15, 0.5, Math.PI * 1.75); ctx.arc(-5, 0, 11, Math.PI * 1.5, 0.75, true); ctx.closePath();
          ctx.fillStyle = hexA(col.main, 0.92); ctx.fill(); ctx.strokeStyle = col.sub; ctx.lineWidth = 2; ctx.stroke();
          ctx.restore();
          ctx.fillStyle = hexA(col.sub, 0.95); ctx.beginPath(); ctx.arc(dir * 2, -1, 3.2, 0, TAU); ctx.fill();
          break;
        }
        case 'petal': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
          g.addColorStop(0, 'rgba(255,245,250,0.65)'); g.addColorStop(0.5, hexA(col.main, 0.45)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          ctx.save(); ctx.rotate(t * 5 * dir);
          for (let i = 0; i < 5; i++) {
            const a = i * TAU / 5;
            ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(11, 0, 11, 5.2, 0.15, 0, TAU);
            ctx.fillStyle = hexA(i % 2 ? col.main : col.light, 0.88); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.8; ctx.stroke(); ctx.restore();
          }
          ctx.restore();
          ctx.fillStyle = hexA(col.sub, 0.95); ctx.beginPath(); ctx.arc(0, 0, 4.6, 0, TAU); ctx.fill();
          for (let i = 0; i < 3; i++) {
            const k = (t * 2 + i * 0.33) % 1;
            ctx.fillStyle = hexA(i % 2 ? '#ffd1e6' : col.light, (1 - k) * 0.8);
            ctx.beginPath(); ctx.ellipse(-dir * (14 + k * 34), Math.sin(t * 7 + i * 2.4) * 12, 5, 2.4, i + t * 3, 0, TAU); ctx.fill();
          }
          break;
        }
        case 'arrow': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
          g.addColorStop(0, 'rgba(255,248,215,0.8)'); g.addColorStop(0.5, hexA(col.main, 0.45)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill();
          // 矢の向きを速度方向（山なりの軌道）に合わせる
          ctx.save(); ctx.rotate(Math.atan2(p.vy || 0, p.vx || dir));
          ctx.strokeStyle = hexA(col.main, 0.55); ctx.lineWidth = 3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-34, 0); ctx.stroke();
          ctx.strokeStyle = '#fff5cc'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(19, 0); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(10, -10); ctx.quadraticCurveTo(22, -7, 27, 0); ctx.quadraticCurveTo(22, 7, 10, 10); ctx.quadraticCurveTo(16, 0, 10, -10); ctx.closePath();
          ctx.fillStyle = hexA(col.sub, 0.95); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3; ctx.stroke();
          ctx.strokeStyle = hexA(col.sub, 0.9); ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(-23, -6); ctx.moveTo(-17, 0); ctx.lineTo(-23, 6); ctx.stroke();
          ctx.restore();
          break;
        }
        case 'chi': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
          g.addColorStop(0, 'rgba(255,250,220,0.95)'); g.addColorStop(0.4, hexA(col.main, 0.7)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
          ctx.strokeStyle = hexA(col.sub, 0.85); ctx.lineWidth = 3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(0, 0, 16, t * 6, t * 6 + 2.3); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, 16, t * 6 + Math.PI, t * 6 + Math.PI + 2.3); ctx.stroke();
          starPath(ctx, 0, 0, 12 + Math.sin(t * 12) * 1.5, 5, 4, t * 4); ctx.fillStyle = '#fff6d0'; ctx.fill();
          ctx.fillStyle = hexA(col.sub, 0.9); ctx.beginPath(); ctx.arc(dir * 14, 0, 3.4, 0, TAU); ctx.fill();
          break;
        }
        case 'fan': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
          g.addColorStop(0, hexA(col.main, 0.5)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill();
          ctx.save(); ctx.scale(dir, 1); ctx.rotate(Math.sin(t * 9) * 0.1);
          ctx.beginPath(); ctx.moveTo(-12, 0); ctx.arc(-12, 0, 34, -0.9, 0.9); ctx.closePath();
          const fg = ctx.createRadialGradient(-12, 0, 4, -12, 0, 34);
          fg.addColorStop(0, hexA(col.sub, 0.95)); fg.addColorStop(0.55, hexA(col.main, 0.9)); fg.addColorStop(1, hexA(col.light, 0.9));
          ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = '#fff2c8'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.strokeStyle = hexA('#5a1430', 0.55); ctx.lineWidth = 1.2;
          for (let i = 0; i <= 5; i++) { const a = -0.9 + 1.8 * i / 5; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-12 + Math.cos(a) * 34, Math.sin(a) * 34); ctx.stroke(); }
          ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-12, 0, 25, -0.7, 0.7); ctx.stroke();
          ctx.restore();
          break;
        }
        case 'gear': {
          ctx.save(); ctx.rotate(t * 9 * dir);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
          g.addColorStop(0, 'rgba(255,248,215,0.8)'); g.addColorStop(0.5, hexA(col.main, 0.45)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          ctx.beginPath();
          const teeth = 8, rOut = 18, rIn = 13;
          for (let i = 0; i < teeth * 2; i++) {
            const a = i * Math.PI / teeth, rr2 = i % 2 === 0 ? rOut : rIn;
            if (i === 0) ctx.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); else ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2);
          }
          ctx.closePath(); ctx.fillStyle = hexA(col.main, 0.95); ctx.fill(); ctx.strokeStyle = '#fff9df'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, 6.4, 0, TAU); ctx.fillStyle = hexA(col.sub, 0.95); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.fillStyle = '#2a2040'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();
          ctx.restore();
          break;
        }
        case 'gravity': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
          g.addColorStop(0, 'rgba(240,232,255,0.95)'); g.addColorStop(0.35, hexA(col.main, 0.72)); g.addColorStop(0.7, hexA(col.sub, 0.25)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 32, 0, TAU); ctx.fill();
          ctx.strokeStyle = hexA(col.sub, 0.75); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, 0, 24, 8, t * 2.4, 0, TAU); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(0, 0, 22, 7, -t * 1.8 + 0.8, 0, TAU); ctx.stroke();
          for (let i = 0; i < 3; i++) {
            const a = t * 4 + i * TAU / 3;
            ctx.fillStyle = hexA(i % 2 ? col.light : col.sub, 0.9);
            ctx.beginPath(); ctx.arc(Math.cos(a) * 22, Math.sin(a * 2) * 6, 2.4, 0, TAU); ctx.fill();
          }
          ctx.fillStyle = hexA(col.main, 0.95); ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; ctx.stroke();
          break;
        }
        case 'steel': {
          ctx.save(); ctx.rotate(t * 8 * dir);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
          g.addColorStop(0, 'rgba(255,255,255,0.7)'); g.addColorStop(0.5, hexA(col.glow, 0.35)); g.addColorStop(1, hexA(col.glow, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(-6, -11, 12, -11); ctx.lineTo(30, 0); ctx.lineTo(12, 11); ctx.quadraticCurveTo(-6, 11, -20, 0); ctx.closePath();
          const sg = ctx.createLinearGradient(-20, -10, 28, 10);
          sg.addColorStop(0, '#8d9ab6'); sg.addColorStop(0.45, '#f4f8ff'); sg.addColorStop(0.6, '#c6d2e6'); sg.addColorStop(1, '#ffffff');
          ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = '#ffe6a0'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(22, 0); ctx.stroke();
          ctx.fillStyle = hexA(col.sub, 0.95); ctx.beginPath(); ctx.arc(-13, 0, 4, 0, TAU); ctx.fill();
          ctx.restore();
          break;
        }
        case 'vial': {
          // 毒霧の範囲（当たり判定 w/h に合わせた大きな雲）
          const cr = Math.max(25, (p.w || 42) * 0.5);
          const cg = ctx.createRadialGradient(0, 0, cr * 0.16, 0, 0, cr);
          cg.addColorStop(0, 'rgba(185,255,130,0.34)');
          cg.addColorStop(0.55, hexA(col.main, 0.24));
          cg.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, cr, 0, TAU); ctx.fill();
          for (let i = 0; i < 6; i++) {
            const a = t * 0.55 + i * 1.05;
            const rr = cr * (0.26 + 0.5 * ((i * 0.37 + t * 0.18) % 1));
            const bx = Math.cos(a) * rr, by = Math.sin(a) * rr * 0.8;
            ctx.strokeStyle = hexA(col.sub, 0.3);
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.arc(bx, by, 4 + (i % 3) * 1.6, 0, TAU); ctx.stroke();
          }
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 25);
          g.addColorStop(0, 'rgba(235,255,210,0.8)'); g.addColorStop(0.5, hexA(col.main, 0.5)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 25, 0, TAU); ctx.fill();
          ctx.save(); ctx.rotate(-0.35 + Math.atan2(dir * 0.2, 1) + Math.sin(t * 6) * 0.1);
          ctx.fillStyle = hexA(col.main, 0.82); ctx.beginPath(); ctx.arc(0, 2, 12.5, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#f4ffe2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 2, 12.5, 0, TAU); ctx.stroke();
          ctx.fillStyle = hexA(col.sub, 0.92); ctx.beginPath(); ctx.arc(-3, 6, 8.5, 0.2, Math.PI - 0.2); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#c9b08a'; ctx.fillRect(-4, -15, 8, 6);
          ctx.fillStyle = hexA(col.sub, 0.9); ctx.beginPath(); ctx.arc(-4, -1, 2.4, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-6, -4, 2.2, 0, TAU); ctx.fill();
          ctx.restore();
          for (let i = 0; i < 3; i++) {
            const k = (t * 2 + i * 0.34) % 1;
            ctx.strokeStyle = hexA(col.sub, (1 - k) * 0.55); ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(-dir * (8 + k * 20), Math.sin(i * 2.2 + t * 6) * (8 + k * 7), 4 * (1 - k) + 1, 0, TAU); ctx.stroke();
          }
          break;
        }
        case 'umbrella': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
          g.addColorStop(0, 'rgba(225,238,255,0.6)'); g.addColorStop(0.5, hexA(col.main, 0.42)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill();
          ctx.save(); ctx.scale(dir, 1); ctx.rotate(Math.sin(t * 7) * 0.08);
          // 開いた和傘を横から見たドーム
          ctx.beginPath(); ctx.arc(-8, 0, 25, -1.15, 1.15);
          for (let i = 4; i >= 0; i--) {
            const a = -0.92 + i * 0.46;
            const ex = -8 + Math.cos(a) * 25, ey = Math.sin(a) * 25;
            ctx.quadraticCurveTo(-8 + Math.cos(a) * 15, Math.sin(a) * 15, ex, ey);
          }
          ctx.closePath();
          const ug = ctx.createLinearGradient(-12, -24, 18, 24);
          ug.addColorStop(0, hexA(col.sub, 0.92)); ug.addColorStop(0.5, hexA(col.main, 0.92)); ug.addColorStop(1, '#1e2f80');
          ctx.fillStyle = ug; ctx.fill(); ctx.strokeStyle = '#eaf0ff'; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.strokeStyle = hexA(col.sub, 0.95); ctx.lineWidth = 1.8; ctx.lineCap = 'round';
          for (let i = 0; i < 5; i++) { const a = -1.05 + i * 0.525; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-8 + Math.cos(a) * 24, Math.sin(a) * 24); ctx.stroke(); }
          ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-30, 0); ctx.stroke();
          ctx.restore();
          for (let i = 0; i < 3; i++) {
            const k = (t * 2.4 + i * 0.33) % 1;
            ctx.fillStyle = hexA(col.sub, (1 - k) * 0.75);
            ctx.beginPath(); ctx.ellipse(-dir * (8 + k * 28), 14 + Math.sin(t * 9 + i) * 8, 2, 4, 0.3, 0, TAU); ctx.fill();
          }
          break;
        }
        case 'puppet': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
          g.addColorStop(0, 'rgba(255,238,248,0.7)'); g.addColorStop(0.5, hexA(col.main, 0.4)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill();
          ctx.save(); ctx.rotate(Math.sin(t * 5) * 0.16); ctx.scale(dir, 1);
          // 吊り糸
          ctx.strokeStyle = 'rgba(255,250,240,0.65)'; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(-7, -24); ctx.lineTo(-7, -13); ctx.moveTo(7, -24); ctx.lineTo(7, -13); ctx.stroke();
          // 手足
          ctx.strokeStyle = '#fff0dc'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-4, -1); ctx.lineTo(-10, 5 + Math.sin(t * 10) * 2); ctx.moveTo(4, -1); ctx.lineTo(10, 5 - Math.sin(t * 10) * 2); ctx.stroke();
          // ドレス
          ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(5, -8); ctx.lineTo(11, 5); ctx.lineTo(0, 8); ctx.lineTo(-11, 5); ctx.closePath();
          ctx.fillStyle = hexA(col.main, 0.95); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(5, -8); ctx.lineTo(11, 5); ctx.lineTo(0, 8); ctx.closePath(); ctx.fillStyle = hexA(col.sub, 0.9); ctx.fill();
          // 頭
          ctx.fillStyle = '#fff4e6'; ctx.beginPath(); ctx.arc(0, -14, 7, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.fillStyle = hexA(col.hair, 0.95); ctx.beginPath(); ctx.arc(0, -16, 7, Math.PI, TAU); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#3a2040'; ctx.beginPath(); ctx.arc(-2.4, -13, 1.3, 0, TAU); ctx.arc(2.4, -13, 1.3, 0, TAU); ctx.fill();
          ctx.restore();
          for (let i = 0; i < 3; i++) {
            const k = (t * 1.8 + i * 0.33) % 1;
            starPath(ctx, -dir * (10 + k * 32), Math.sin(t * 7 + i * 2.2) * 13, 4 * (1 - k) + 1, 1.6, 4, t * 5 + i);
            ctx.fillStyle = hexA(i % 2 ? col.sub : col.sub, (1 - k) * 0.85); ctx.fill();
          }
          break;
        }
        case 'raindrop': {
          const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 18);
          g.addColorStop(0, 'rgba(235,250,255,0.9)'); g.addColorStop(0.5, hexA(col.main, 0.55)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 18, 0, TAU); ctx.fill();
          ctx.save(); ctx.scale(dir, 1);
          ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(9, 2, 0, 13); ctx.quadraticCurveTo(-9, 2, 0, -16); ctx.closePath();
          ctx.fillStyle = hexA(col.sub, 0.92); ctx.fill();
          ctx.strokeStyle = hexA(col.light, 0.95); ctx.lineWidth = 1.4; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(-2, 1, 2.2, 0, TAU); ctx.fill();
          ctx.restore();
          break;
        }
        case 'bone': {
          // 骨の地雷（地面に刺さった骨）
          ctx.save();
          ctx.rotate(dir * 0.18 + (p.stuck ? 0 : Math.sin(t * 10) * 0.3));
          ctx.strokeStyle = 'rgba(255,255,245,0.45)'; ctx.lineWidth = 2;
          if (p.stuck) {
            ctx.beginPath(); ctx.ellipse(0, (p.h || 38) / 2, 26 + Math.sin(t * 5) * 4, 7, 0, 0, TAU); ctx.stroke();
          }
          rr(ctx, -4, -16, 8, 34, 4, '#f6f1de', 'rgba(90,70,110,0.8)', 1.2);
          ell(ctx, -7, -16, 6, 5, '#f6f1de', 'rgba(90,70,110,0.8)', 1.1);
          ell(ctx, 7, -16, 6, 5, '#f6f1de', 'rgba(90,70,110,0.8)', 1.1);
          ell(ctx, -8, 17, 5, 4, '#f6f1de', 'rgba(90,70,110,0.8)', 1.1);
          ell(ctx, 8, 17, 5, 4, '#f6f1de', 'rgba(90,70,110,0.8)', 1.1);
          ell(ctx, 0, 0, 9, 10, 'rgba(190,130,255,0.35)');
          ctx.restore();
          break;
        }
        case 'honey': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
          g.addColorStop(0, 'rgba(255,248,205,0.92)'); g.addColorStop(0.5, hexA(col.main, 0.8)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          ell(ctx, 0, 0, 15, 13 + Math.sin(t * 8) * 1.5, hexA(col.main, 0.95), '#fff8d8', 1.5);
          ell(ctx, -4, -4, 4.5, 3.2, 'rgba(255,255,255,0.75)');
          ctx.fillStyle = hexA(col.sub, 0.9);
          for (let i = 0; i < 3; i++) {
            const a = t * 3 + i * 2.1;
            ctx.beginPath(); ctx.arc(Math.cos(a) * 18, Math.sin(a * 1.4) * 12, 2.4, 0, TAU); ctx.fill();
          }
          break;
        }
        case 'top': {
          ctx.save();
          ctx.rotate(t * 22 * dir);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
          g.addColorStop(0, 'rgba(255,250,220,0.85)'); g.addColorStop(0.5, hexA(col.main, 0.55)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill();
          poly(ctx, [[0, -20], [16, 8], [0, 14], [-16, 8]], hexA(col.main, 0.95), '#fff8e0', 1.6);
          poly(ctx, [[0, -20], [16, 8], [0, 2]], hexA(col.sub, 0.9));
          ell(ctx, 0, 2, 6, 5, hexA(col.dark, 0.9), '#fff8e0', 1.2);
          ctx.restore();
          break;
        }
        case 'scarab': {
          ctx.save(); ctx.rotate(Math.sin(t * 12) * 0.35 + dir * 0.4);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
          g.addColorStop(0, 'rgba(180,255,230,0.7)'); g.addColorStop(0.5, hexA(col.main, 0.45)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill();
          ell(ctx, 0, 0, 11, 14, hexA(col.sub, 0.95), '#1a1830', 1.4);
          ctx.strokeStyle = '#1a1830'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, 11); ctx.stroke();
          ctx.strokeStyle = hexA(col.main, 0.95); ctx.lineWidth = 1.8;
          for (let i = -1; i <= 1; i++) {
            ctx.beginPath(); ctx.moveTo(-8, i * 5); ctx.lineTo(-15, i * 5 - 4); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(8, i * 5); ctx.lineTo(15, i * 5 - 4); ctx.stroke();
          }
          ctx.restore();
          break;
        }
        case 'bullet': {
          const g = ctx.createLinearGradient(-dir * 46, 0, dir * 22, 0);
          g.addColorStop(0, hexA(col.main, 0)); g.addColorStop(0.55, hexA(col.glow, 0.8)); g.addColorStop(1, '#ffffff');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(dir * 24, 0); ctx.lineTo(-dir * 46, -6); ctx.lineTo(-dir * 46, 6); ctx.closePath(); ctx.fill();
          ell(ctx, dir * 16, 0, 7, 4, '#fffbe8');
          break;
        }
        case 'blood': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
          g.addColorStop(0, 'rgba(255,220,225,0.95)'); g.addColorStop(0.45, 'rgba(230,35,80,0.8)'); g.addColorStop(1, 'rgba(160,10,50,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          ctx.save(); ctx.scale(dir, 1); ctx.rotate(Math.sin(t * 10) * 0.2);
          ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-2, -10, 22, 0); ctx.quadraticCurveTo(-2, 10, -16, 0); ctx.closePath();
          ctx.fillStyle = 'rgba(255,80,120,0.92)'; ctx.fill(); ctx.strokeStyle = '#ffe6ec'; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.restore();
          break;
        }
        case 'dream': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
          g.addColorStop(0, 'rgba(255,245,255,0.85)'); g.addColorStop(0.5, hexA(col.main, 0.55)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill();
          ctx.save(); ctx.rotate(Math.sin(t * 3) * 0.25);
          starPath(ctx, 0, 0, 15 + Math.sin(t * 6) * 2, 6, 4, t); ctx.fillStyle = hexA(col.sub, 0.95); ctx.fill();
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.restore();
          ctx.fillStyle = 'rgba(255,255,255,0.8)';
          for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * 20, Math.sin(a * 1.4) * 12, 2.2, 0, TAU); ctx.fill(); }
          break;
        }
        case 'ink': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
          g.addColorStop(0, 'rgba(120,110,160,0.8)'); g.addColorStop(0.5, hexA(col.main, 0.7)); g.addColorStop(1, 'rgba(20,16,40,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          ell(ctx, 0, 0, 13 + Math.sin(t * 9) * 1.5, 11, 'rgba(24,18,45,0.88)', hexA(col.glow, 0.85), 1.6);
          ctx.strokeStyle = hexA(col.light, 0.7); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(Math.sin(t * 4) * 5, 0, 5, 0.2, 4.2); ctx.stroke();
          break;
        }
        case 'sand': {
          const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 30);
          g.addColorStop(0, 'rgba(255,240,200,0.8)'); g.addColorStop(0.5, hexA(col.main, 0.6)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
          for (let i = 0; i < 6; i++) {
            const k = (t * 2 + i / 6) % 1;
            ell(ctx, -dir * k * 34, Math.sin(i * 2 + t * 7) * 12 * k, 3.2 * (1 - k) + 1, 3.2 * (1 - k) + 1, hexA(col.sub, 0.8 * (1 - k)));
          }
          ell(ctx, 0, 0, 10 + Math.sin(t * 12) * 2, 8, hexA(col.light, 0.85), hexA(col.main, 0.9), 1.4, t * 3);
          break;
        }
        case 'prism': {
          ctx.save(); ctx.rotate(t * 5 * dir);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
          g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.5, hexA(col.glow, 0.55)); g.addColorStop(1, hexA(col.glow, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          poly(ctx, [[0, -16], [14, 8], [-14, 8]], hexA(col.light, 0.9), '#ffffff', 1.4);
          poly(ctx, [[0, -16], [14, 8], [0, 2]], hexA(col.main, 0.85));
          poly(ctx, [[0, -16], [-14, 8], [0, 2]], hexA(col.sub, 0.75));
          ctx.restore();
          break;
        }
        case 'steam': {
          ctx.save();
          for (let i = 0; i < 5; i++) {
            const k = (t * 1.2 + i * 0.2) % 1;
            ctx.fillStyle = 'rgba(235,245,255,' + (0.35 * (1 - k)).toFixed(2) + ')';
            ctx.beginPath(); ctx.arc(Math.sin(i * 2 + t * 2) * 16, -k * 26 + 8, (p.w || 56) * 0.18 + k * 12, 0, TAU); ctx.fill();
          }
          const cr = Math.max(22, (p.w || 56) * 0.42);
          ctx.strokeStyle = hexA(col.light, 0.5); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, 0, cr * (0.8 + 0.2 * Math.sin(t * 6)), 0, TAU); ctx.stroke();
          ctx.restore();
          break;
        }
        case 'paper': {
          ctx.save(); ctx.rotate(Math.sin(t * 7) * 0.7 + dir * 0.3);
          ctx.fillStyle = hexA(col.light, 0.95); ctx.strokeStyle = hexA(col.main, 0.9); ctx.lineWidth = 1.4;
          rr(ctx, -12, -16, 24, 32, 3); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = hexA(col.main, 0.75); ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(-5, -7); ctx.lineTo(5, -7); ctx.moveTo(0, -7); ctx.lineTo(0, 8); ctx.moveTo(-5, 3); ctx.lineTo(5, 3); ctx.stroke();
          ctx.restore();
          break;
        }
        case 'disc': {
          ctx.save(); ctx.rotate(t * 16 * dir);
          const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 28);
          g.addColorStop(0, hexA(col.light, 0.7)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill();
          ell(ctx, 0, 0, 20, 9, hexA(col.main, 0.95), '#ffffff', 1.6);
          ell(ctx, 0, 0, 9, 4, hexA(col.sub, 0.95), '#ffffff', 1.1);
          starPath(ctx, 0, 0, 4, 1.6, 5, t * 5); ctx.fillStyle = '#ffffff'; ctx.fill();
          ctx.restore();
          break;
        }
        case 'lasso': {
          ctx.save(); ctx.strokeStyle = hexA(col.main, 0.95); ctx.lineWidth = 4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.ellipse(0, 0, 22, 13 + Math.sin(t * 12) * 2, t * 5 * dir, 0, TAU); ctx.stroke();
          ctx.strokeStyle = hexA(col.light, 0.85); ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.ellipse(0, 0, 22, 13, t * 5 * dir, 0, TAU); ctx.stroke();
          ctx.restore();
          break;
        }
        case 'bubble': {
          const r = Math.max(18, (p.w || 54) * 0.48);
          const g = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 1, 0, 0, r);
          g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.6, hexA(col.main, 0.22)); g.addColorStop(1, hexA(col.main, 0.05));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
          ctx.strokeStyle = hexA(col.light, 0.85); ctx.lineWidth = 2; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(0, 0, r * 0.66, -2.2, -1.2); ctx.stroke();
          break;
        }
        case 'drill': {
          ctx.save(); ctx.rotate(t * 18 * dir);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
          g.addColorStop(0, 'rgba(255,250,230,0.8)'); g.addColorStop(0.5, hexA(col.main, 0.5)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill();
          poly(ctx, [[-dir * 22, -12], [dir * 26, 0], [-dir * 22, 12], [-dir * 10, 0]], hexA(col.light, 0.95), hexA(col.dark, 0.9), 1.4);
          ctx.strokeStyle = hexA(col.main, 0.9); ctx.lineWidth = 2;
          for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-dir * (14 - i * 8), -7 + i * 1.5); ctx.lineTo(dir * (2 - i * 8), 0); ctx.stroke(); }
          ctx.restore();
          break;
        }
        case 'candy': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
          g.addColorStop(0, 'rgba(255,250,240,0.9)'); g.addColorStop(0.5, hexA(col.main, 0.6)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill();
          ell(ctx, 0, 0, 14, 14, hexA(col.main, 0.95), '#ffffff', 1.6);
          ctx.strokeStyle = hexA(col.sub, 0.95); ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 8, t * 4, t * 4 + 2.4); ctx.stroke();
          ell(ctx, 0, 0, 14, 14, null, hexA(col.sub, 0.9), 1.8);
          break;
        }
        case 'card': {
          ctx.save(); ctx.rotate(t * 12 * dir);
          rr(ctx, -11, -16, 22, 32, 3, 'rgba(255,252,246,0.96)', hexA(col.main, 0.95), 1.6);
          ctx.fillStyle = hexA(col.sub, 0.95);
          starPath(ctx, 0, -3, 6, 2.5, 4, 0); ctx.fill();
          ctx.fillStyle = hexA(col.dark, 0.9); ctx.font = '900 9px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('A', 0, 12);
          ctx.restore();
          break;
        }
        case 'yoyo': {
          ctx.save();
          ctx.strokeStyle = hexA(col.light, 0.55); ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(-dir * 90, Math.sin(t * 8) * 4); ctx.quadraticCurveTo(-dir * 34, 8, 0, 0); ctx.stroke();
          ctx.rotate(t * 20 * dir);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
          g.addColorStop(0, 'rgba(255,255,255,0.7)'); g.addColorStop(0.5, hexA(col.main, 0.5)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          ell(ctx, 0, 0, 16, 16, hexA(col.main, 0.95), '#ffffff', 1.6);
          ell(ctx, 0, 0, 8, 8, hexA(col.sub, 0.95), hexA(col.dark, 0.8), 1.2);
          ctx.restore();
          break;
        }
        case 'sonic': {
          const k = clamp((p.t || 0) / (p.life || 0.12), 0, 1);
          ctx.globalCompositeOperation = 'source-over';
          for (let i = 0; i < 3; i++) {
            ctx.strokeStyle = hexA(i % 2 ? col.light : col.glow, (1 - k) * 0.85);
            ctx.lineWidth = 6 - i * 1.5;
            ctx.beginPath(); ctx.arc(-dir * 20, 0, 18 + i * 14 + k * 30, -0.95, 0.95); ctx.stroke();
          }
          break;
        }
        case 'bowl': {
          ctx.save(); ctx.rotate(t * 10 * dir);
          const g = ctx.createRadialGradient(-4, -5, 2, 0, 0, 30);
          g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.5, hexA(col.main, 0.75)); g.addColorStop(1, hexA(col.dark, 0.9));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 23, 0, TAU); ctx.fill();
          ctx.strokeStyle = hexA(col.sub, 0.95); ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = 'rgba(30,16,50,0.75)';
          ctx.beginPath(); ctx.arc(-6, -6, 3.2, 0, TAU); ctx.arc(6, -6, 3.2, 0, TAU); ctx.arc(-6, 6, 3.2, 0, TAU); ctx.fill();
          ctx.restore();
          break;
        }
        case 'food': {
          ctx.save(); ctx.rotate(Math.sin(t * 7) * 0.5 + t * 2 * dir);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
          g.addColorStop(0, 'rgba(255,250,225,0.85)'); g.addColorStop(0.5, hexA(col.main, 0.55)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill();
          ell(ctx, 0, 1, 14, 11, '#fff4d6', hexA(col.dark, 0.8), 1.4);
          ell(ctx, 0, -5, 11, 6, hexA(col.main, 0.95), hexA(col.dark, 0.8), 1.2);
          ell(ctx, -3, -8, 2, 1.4, '#ffffff');
          break;
        }
        case 'blade': {
          ctx.save(); ctx.rotate(-dir * 0.42 + Math.sin(t * 14) * 0.08);
          const g = ctx.createLinearGradient(-24, 0, 26, 0);
          g.addColorStop(0, hexA(col.glow, 0)); g.addColorStop(0.5, hexA(col.light, 0.9)); g.addColorStop(1, '#ffffff');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.moveTo(-dir * 26, -17); ctx.quadraticCurveTo(dir * 10, 0, -dir * 26, 17); ctx.quadraticCurveTo(-dir * 8, 0, -dir * 26, -17); ctx.closePath(); ctx.fill();
          ctx.restore();
          break;
        }
        case 'shell': {
          ctx.save(); ctx.rotate(Math.atan2(p.vy || 0, p.vx || dir * 500) * 0.35);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
          g.addColorStop(0, 'rgba(255,248,210,0.95)'); g.addColorStop(0.5, hexA(col.main, 0.6)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          ell(ctx, 0, 0, 13, 15, '#3a3550', hexA(col.light, 0.95), 1.8);
          ell(ctx, -3, -4, 4, 4, hexA(col.glow, 0.85));
          // 導火線
          ctx.strokeStyle = hexA(col.sub, 0.9); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-dir * 10, -12); ctx.quadraticCurveTo(-dir * 22, -22, -dir * 16, -30); ctx.stroke();
          ell(ctx, -dir * 16, -31, 3.5 + Math.sin(t * 24) * 1.2, 3.5, '#ffe36e');
          ctx.restore();
          break;
        }
        case 'flask': {
          ctx.save(); ctx.rotate(Math.sin(t * 9) * 0.3 + dir * 0.2);
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
          g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(0.5, hexA(col.main, 0.45)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, TAU); ctx.fill();
          ell(ctx, 0, 3, 13, 13, 'rgba(234,255,244,0.88)', hexA(col.dark, 0.85), 1.4);
          poly(ctx, [[-4, -9], [4, -9], [5, -19], [-5, -19]], 'rgba(234,255,244,0.88)', hexA(col.dark, 0.85), 1.2);
          rr(ctx, -6, -23, 12, 5, 2, hexA(col.sub, 0.95), hexA(col.dark, 0.8), 1.0);
          ell(ctx, 0, 5, 10, 9, hexA(col.main, 0.85));
          ell(ctx, -3, 2, 2.6, 2, 'rgba(255,255,255,0.8)');
          ell(ctx, 3, -10, 2.4, 2.4, hexA(col.glow, 0.9));
          ctx.restore();
          break;
        }
        case 'firework': {
          const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
          g.addColorStop(0, 'rgba(255,250,230,0.9)'); g.addColorStop(0.45, hexA(col.main, 0.6)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.fill();
          ctx.save(); ctx.rotate(t * 6 * dir);
          for (let i = 0; i < 6; i++) {
            const a = i * TAU / 6;
            ctx.strokeStyle = hexA(i % 2 ? col.sub : col.glow, 0.9); ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); ctx.stroke();
            ell(ctx, Math.cos(a) * 20, Math.sin(a) * 20, 2.4, 2.4, hexA(i % 2 ? col.light : col.sub, 0.95));
          }
          ctx.restore();
          ell(ctx, 0, 0, 5, 5, '#fffbe8');
          break;
        }
        case 'slime': {
          const sq = 1 + Math.sin(t * 14) * 0.12;
          const g = ctx.createRadialGradient(-3, -3, 2, 0, 0, 26);
          g.addColorStop(0, 'rgba(255,255,255,0.8)'); g.addColorStop(0.55, hexA(col.main, 0.7)); g.addColorStop(1, hexA(col.main, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill();
          ctx.save(); ctx.scale(sq, 2 - sq);
          ell(ctx, 0, 2, 15, 13, hexA(col.main, 0.92), '#f0fff8', 1.6);
          ell(ctx, -5, -3, 4, 3, 'rgba(255,255,255,0.8)');
          ctx.restore();
          ell(ctx, 5, 6, 3, 2.6, hexA(col.sub, 0.8));
          break;
        }
        default: {
          ctx.fillStyle = col.glow; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill();
        }
      }
      // 時間停止中の歯車（クロノ）
      const isFrozen = p.fr || (p.timeStopDur > 0 && p.timeStopAt != null && p.t >= p.timeStopAt && p.t < p.timeStopAt + p.timeStopDur);
      if (isFrozen) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(190,235,255,0.85)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 27 + Math.sin(t * 8) * 2, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -17); ctx.moveTo(0, 0); ctx.lineTo(12, 5); ctx.stroke();
        ctx.restore();
      }
      // 影渡りする弾の残像ライン
      if (p.bl || p.blinkInt) {
        ctx.strokeStyle = hexA(col.main, 0.35); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-dir * 16, 0); ctx.lineTo(-dir * 46, 0); ctx.stroke();
      }
      ctx.restore();
    }

    /* ---------------- VFX・パーティクル ---------------- */
    drawVfx(ctx, v) {
      const k = clamp(v.t / v.dur, 0, 1);
      ctx.save();
      if (v.type === 'hitflash') {
        ctx.translate(v.x, v.y);
        ctx.globalCompositeOperation = 'lighter';
        const rad = v.size * (0.55 + easeOut(k) * 0.85);
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rad);
        g.addColorStop(0, 'rgba(255,255,255,' + ((1 - k) * 0.95).toFixed(3) + ')');
        g.addColorStop(0.35, hexA(v.color, (1 - k) * 0.8));
        g.addColorStop(1, hexA(v.color, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.fill();
        // 十字の閃光
        ctx.strokeStyle = 'rgba(255,255,255,' + ((1 - k) * 0.9).toFixed(3) + ')';
        ctx.lineCap = 'round';
        const len = v.size * (0.8 + easeOut(k) * 1.1);
        for (let i = 0; i < 4; i++) {
          const a = i * Math.PI / 2 + (v.dir >= 0 ? 0.35 : -0.35 + Math.PI / 2);
          ctx.lineWidth = (i % 2 === 0 ? 5 : 3) * (1 - k) + 1;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a + Math.PI / 2) * 0, Math.sin(a + Math.PI / 2) * 0);
          ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
          ctx.stroke();
        }
        starPath(ctx, 0, 0, v.size * (0.5 + easeOut(k) * 0.35), v.size * 0.16, 6, k * 1.2);
        ctx.fillStyle = 'rgba(255,255,255,' + ((1 - k) * 0.85).toFixed(3) + ')'; ctx.fill();
      } else if (v.type === 'impact') {
        // 強打・クラッシュ時の放射状インパクトライン
        ctx.translate(v.x, v.y);
        ctx.globalCompositeOperation = 'lighter';
        const sp = 1 - k;
        // 技の強さに応じて本数・長さ・太さを連続的に変化させる
        const psc = v.scale != null ? clamp(v.scale, 0.15, 1.15) : (v.big ? 0.85 : 0.45);
        const sm = 0.72 + psc * 0.38;
        const n = Math.max(4, Math.round((v.big ? 14 : 8) * (0.6 + psc * 0.45)));
        const len = (v.big ? 150 : 90) * sm * (0.45 + easeOut(k) * 0.9);
        const rot = v.dir >= 0 ? 0.18 : -0.18;
        for (let i = 0; i < n; i++) {
          const a = i * TAU / n + rot + k * 0.35;
          const r0 = 14 + easeOut(k) * (v.big ? 42 : 24) * sm;
          const r1 = r0 + len * (0.65 + (i % 3) * 0.22);
          ctx.strokeStyle = hexA(i % 3 === 0 ? '#ffffff' : v.color, sp * (v.big ? 0.85 : 0.6));
          ctx.lineWidth = (v.big ? 4.5 : 3) * sm * sp + 1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
          ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.stroke();
        }
        const cr = (v.big ? 80 : 48) * sm * (0.5 + easeOut(k));
        ctx.strokeStyle = hexA('#ffffff', sp * 0.9);
        ctx.lineWidth = (v.big ? 5 : 3) * sm * sp + 1;
        ctx.beginPath();
        ctx.moveTo(-cr, 0); ctx.lineTo(cr, 0);
        ctx.moveTo(0, -cr * 0.7); ctx.lineTo(0, cr * 0.7);
        ctx.stroke();
      } else if (v.type === 'dmg') {
        const rise = easeOut(k) * 42;
        const pop = k < 0.18 ? easeOutBack(k / 0.18) : 1;
        ctx.translate(v.x, v.y - rise);
        ctx.scale(pop, pop);
        ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
        const dpsc = v.scale != null ? clamp(v.scale, 0.15, 1.15) : (v.heavy ? 0.85 : 0.45);
        const dfs = Math.round((v.heavy ? 40 : 30) * (0.7 + dpsc * 0.38));
        ctx.font = '900 ' + dfs + 'px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(30,14,60,0.9)';
        ctx.strokeText(v.text + '%', 0, 0);
        ctx.fillStyle = v.color; ctx.fillText(v.text + '%', 0, 0);
        if (v.sub) {
          ctx.font = '800 13px "M PLUS Rounded 1c", sans-serif';
          ctx.lineWidth = 4; ctx.strokeText(v.sub, 0, -26); ctx.fillStyle = v.color; ctx.fillText(v.sub, 0, -26);
        }
      } else if (v.type === 'combo') {
        // コンボの強さに応じて文字サイズ・星の数・色・表示時間を変える
        const cp = v.power != null ? clamp(v.power, 0.15, 1.15) : clamp(0.2 + ((v.n || 2) - 2) * 0.08, 0.2, 1);
        const pop = k < 0.22 ? easeOutBack(k / 0.22) : 1;
        const rise = easeOut(k) * (26 + cp * 12);
        const fade = k > 0.68 ? (1 - k) / 0.32 : 1;
        ctx.translate(v.x, v.y - rise);
        ctx.scale(pop, pop);
        ctx.rotate(-0.06);
        ctx.globalAlpha = fade;
        const baseSize = 24 + Math.min(14, (v.n || 2) * 1.1);
        const size = Math.round(baseSize * (0.72 + cp * 0.48));
        ctx.font = '900 ' + size + 'px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        const txt = v.n + ' HIT!';
        ctx.lineWidth = 7 + cp * 3; ctx.strokeStyle = 'rgba(24,10,58,0.92)';
        ctx.strokeText(txt, 0, 0);
        const cg = ctx.createLinearGradient(-60, -18, 60, 18);
        cg.addColorStop(0, '#fff6c9');
        cg.addColorStop(0.5, cp >= 0.75 ? '#ffb347' : '#ffd166');
        cg.addColorStop(1, cp >= 0.95 ? '#ff5c8a' : '#ff7a9c');
        ctx.fillStyle = cg; ctx.fillText(txt, 0, 0);
        if (v.dmg != null && v.dmg > 0) {
          ctx.font = '800 ' + Math.round(14 + cp * 4) + 'px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
          ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(24,10,58,0.88)';
          const dtxt = Math.round(v.dmg) + '%';
          ctx.strokeText(dtxt, 0, size * 0.78 + 8);
          ctx.fillStyle = '#fff3d6'; ctx.fillText(dtxt, 0, size * 0.78 + 8);
        }
        ctx.globalCompositeOperation = 'lighter';
        const sp = 1 - k;
        const starN = 4 + Math.round(cp * 4);
        for (let i = 0; i < starN; i++) {
          const a = i * TAU / starN + 0.6 + k * 1.2;
          const d = (30 + cp * 14) + easeOut(k) * (30 + cp * 20);
          const ss = (4.5 + cp * 1.5) * sp + 1.5;
          starPath(ctx, Math.cos(a) * d, Math.sin(a) * d, ss, 2, 4, a);
          ctx.fillStyle = hexA(cp >= 0.8 ? '#ffe36e' : '#fff6c9', sp * 0.9); ctx.fill();
        }
      } else if (v.type === 'clash') {
        // 攻撃同士がぶつかったときの「CLASH!!」演出
        const pop = k < 0.2 ? easeOutBack(k / 0.2) : 1;
        const fade = k > 0.62 ? (1 - k) / 0.38 : 1;
        ctx.translate(v.x, v.y - 34 - easeOut(k) * 16);
        ctx.scale(pop, pop);
        ctx.rotate(-0.06);
        ctx.globalAlpha = fade;
        ctx.globalCompositeOperation = 'lighter';
        const sp = 1 - k;
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8 + k * 0.5;
          const r0 = 46 + easeOut(k) * 30, r1 = r0 + 44 * sp + 10;
          ctx.strokeStyle = hexA(i % 2 ? '#ffffff' : '#ffe36e', sp * 0.75);
          ctx.lineWidth = 4 * sp + 1; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.62);
          ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.62);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.font = '900 54px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(22,10,56,0.92)';
        ctx.strokeText('CLASH!!', 0, 0);
        const cg = ctx.createLinearGradient(-110, -28, 110, 28);
        cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.42, '#ffe36e'); cg.addColorStop(0.72, '#9df3ff'); cg.addColorStop(1, '#ff9dc0');
        ctx.fillStyle = cg; ctx.fillText('CLASH!!', 0, 0);
      } else if (v.type === 'itemText') {
        // アイテム取得時のテロップ
        const rise = easeOut(k) * 46;
        const pop = k < 0.18 ? easeOutBack(k / 0.18) : 1;
        const fade = k > 0.72 ? (1 - k) / 0.28 : 1;
        ctx.translate(v.x, v.y - rise);
        ctx.scale(pop, pop);
        ctx.globalAlpha = fade;
        ctx.font = '900 28px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(20,10,48,0.92)';
        ctx.strokeText(v.text || '', 0, 0);
        ctx.fillStyle = v.color || '#ffe36e';
        ctx.fillText(v.text || '', 0, 0);
      } else if (v.type === 'effectHit') {
        // 技の性質（斬撃・打撃・突き・爆発・浮上・叩きつけ・蹴り）ごとの当たり軌跡
        const eff = v.effect || 'slash';
        const dir = v.dir >= 0 ? 1 : -1;
        const sp = 1 - k;
        const grow = easeOut(k);
        // 技の強さに応じたサイズ倍率（軽い技は小さく、重い技は大きく）
        const sc = v.scale != null ? clamp(v.scale, 0.4, 1.3) : (v.heavy ? 1.05 : 0.9);
        ctx.translate(v.x, v.y);
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        if (eff === 'slash') {
          for (let s = 0; s < 2; s++) {
            const rr0 = (v.heavy ? 44 : 30) * sc * (0.55 + grow * 0.6) + s * 14 * sc;
            ctx.save();
            ctx.rotate((dir > 0 ? -0.75 : Math.PI + 0.75) + (s ? 0.35 : 0) * dir);
            ctx.strokeStyle = hexA(s ? v.color : '#ffffff', sp * (s ? 0.85 : 0.7));
            ctx.lineWidth = (s ? 6 : 3.5) * sc * sp + 1;
            ctx.beginPath(); ctx.arc(0, 0, rr0, -0.85, 0.85); ctx.stroke();
            ctx.restore();
          }
        } else if (eff === 'thrust') {
          const len = (v.heavy ? 112 : 78) * sc * (0.55 + grow * 0.7);
          ctx.strokeStyle = hexA(v.color, sp * 0.85); ctx.lineWidth = 8 * sc * sp + 1;
          ctx.beginPath(); ctx.moveTo(-dir * 24 * sc, 0); ctx.lineTo(dir * len * 0.72, 0); ctx.stroke();
          ctx.strokeStyle = hexA('#ffffff', sp * 0.9); ctx.lineWidth = 4 * sc * sp + 1;
          ctx.beginPath(); ctx.moveTo(-dir * 16 * sc, 0); ctx.lineTo(dir * len, 0); ctx.stroke();
          for (let s = 0; s < 2; s++) {
            const a = (dir > 0 ? 0 : Math.PI) + (s ? 0.5 : -0.5);
            ctx.strokeStyle = hexA(v.color, sp * 0.7); ctx.lineWidth = 2.5 * sc * sp + 1;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * 18 * sc, Math.sin(a) * 18 * sc);
            ctx.lineTo(Math.cos(a) * len * 0.6, Math.sin(a) * len * 0.6); ctx.stroke();
          }
        } else if (eff === 'blunt') {
          const rr0 = (10 + grow * (v.heavy ? 46 : 32)) * sc;
          ctx.fillStyle = hexA(v.color, sp * 0.34);
          ctx.beginPath(); ctx.arc(0, 0, rr0, 0, TAU); ctx.fill();
          ctx.strokeStyle = hexA('#ffffff', sp * 0.8); ctx.lineWidth = 4 * sc * sp + 1;
          ctx.beginPath(); ctx.arc(0, 0, rr0, 0, TAU); ctx.stroke();
        } else if (eff === 'burst') {
          const nR = v.heavy ? 12 : 8;
          const len = (v.heavy ? 74 : 52) * sc * (0.4 + grow * 0.85);
          for (let i = 0; i < nR; i++) {
            const a = i * TAU / nR + 0.2;
            ctx.strokeStyle = hexA(i % 2 ? v.color : '#ffffff', sp * 0.8);
            ctx.lineWidth = (i % 2 ? 3.5 : 2.5) * sc * sp + 1;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * 12 * sc, Math.sin(a) * 12 * sc);
            ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke();
          }
        } else if (eff === 'rise') {
          for (let s = 0; s < 4; s++) {
            const ox = (s - 1.5) * 12 * sc;
            const hgt = (58 + (s % 2) * 26) * sc * (0.4 + grow * 0.9);
            const y0 = 12 * sc - grow * 18 * sc - (s % 2) * 10 * sc;
            ctx.strokeStyle = hexA(s % 2 ? v.color : '#ffffff', sp * 0.8);
            ctx.lineWidth = 3 * sc * sp + 1;
            ctx.beginPath(); ctx.moveTo(ox, y0); ctx.lineTo(ox * 0.7, y0 - hgt); ctx.stroke();
          }
        } else if (eff === 'slam') {
          const rx = (22 + grow * (v.heavy ? 76 : 52)) * sc;
          ctx.strokeStyle = hexA(v.color, sp * 0.85); ctx.lineWidth = 4.5 * sc * sp + 1;
          ctx.beginPath(); ctx.ellipse(0, 14 * sc, rx, rx * 0.32, 0, 0, TAU); ctx.stroke();
          ctx.strokeStyle = hexA('#ffffff', sp * 0.65); ctx.lineWidth = 2.5 * sc * sp + 1;
          for (let s = 0; s < 5; s++) {
            const a = Math.PI * (0.18 + s * 0.16);
            const r0 = (14 + grow * 22) * sc, r1 = r0 + (v.heavy ? 44 : 28) * sc;
            ctx.beginPath(); ctx.moveTo(-Math.cos(a) * r0, 12 * sc + Math.sin(a) * r0 * 0.5);
            ctx.lineTo(-Math.cos(a) * r1, 12 * sc + Math.sin(a) * r1 * 0.5); ctx.stroke();
          }
        } else if (eff === 'kick') {
          ctx.save();
          ctx.rotate(dir > 0 ? 0 : Math.PI);
          const rr0 = (20 + grow * (v.heavy ? 38 : 26)) * sc;
          ctx.strokeStyle = hexA(v.color, sp * 0.85); ctx.lineWidth = 7 * sc * sp + 1;
          ctx.beginPath(); ctx.arc(0, 0, rr0, -1.05, 1.05); ctx.stroke();
          ctx.strokeStyle = hexA('#ffffff', sp * 0.75); ctx.lineWidth = 3 * sc * sp + 1;
          ctx.beginPath(); ctx.arc(0, 0, rr0 * 0.72, -0.85, 0.85); ctx.stroke();
          ctx.restore();
        }
      } else if (v.type === 'ring') {
        ctx.translate(v.x, v.y);
        ctx.globalCompositeOperation = 'lighter';
        const r = lerp(v.r0, v.r1, easeOut(k));
        ctx.strokeStyle = hexA(v.color, (1 - k) * 0.9); ctx.lineWidth = 5 * (1 - k) + 1;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.strokeStyle = hexA('#ffffff', (1 - k) * 0.5); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.75, 0, TAU); ctx.stroke();
      } else if (v.type === 'comboBig') {
        // コンボの節目（3/5/8/12 HIT）を画面いっぱいに祝うバナー
        // コンボの強さ（連撃数＋累積ダメージ）に応じて光・放射・帯・文字が大きくなる
        const cx = W * 0.5, cy = 218;
        const n = v.n || 3;
        const cp = v.power != null ? clamp(v.power, 0.15, 1.15)
          : (n >= 12 ? 1 : (n >= 8 ? 0.75 : (n >= 5 ? 0.5 : 0.32)));
        const enter = clamp(k / 0.16, 0, 1);
        const sc = 0.72 + easeOutBack(enter) * 0.42;
        const fade = k > 0.72 ? clamp((1 - k) / 0.28, 0, 1) : 1;
        const hot = n >= 8 || cp >= 0.68;
        const ultra = cp >= 0.9;
        const col = v.color || '#ffe36e';
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = fade;
        // 後光と放射
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const pulse = 0.6 + 0.4 * Math.sin(Math.min(1, k * 2.0) * Math.PI);
        const glowR = 250 + cp * 110;
        const rg = ctx.createRadialGradient(0, 0, 12, 0, 0, glowR);
        rg.addColorStop(0, hexA(col, (0.32 + cp * 0.18) * pulse));
        rg.addColorStop(0.55, hexA(ultra ? '#ff8fab' : (hot ? '#ff7a9c' : '#ffe36e'), (0.12 + cp * 0.1) * pulse));
        rg.addColorStop(1, hexA(col, 0));
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, glowR, 0, TAU); ctx.fill();
        const rayN = Math.round(12 + cp * 16);
        for (let i = 0; i < rayN; i++) {
          const a = i * TAU / rayN + k * 0.9;
          const r0 = 100 + cp * 14 + k * (50 + cp * 20);
          const r1 = r0 + 70 + cp * 50 + (i % 2) * 60;
          ctx.strokeStyle = hexA(i % 2 ? '#ffffff' : col, (1 - k) * (0.4 + cp * 0.25));
          ctx.lineWidth = (i % 2 ? 2.5 : 4) * (0.8 + cp * 0.5) * (1 - k * 0.5);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.55);
          ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.55);
          ctx.stroke();
        }
        ctx.restore();
        // 斜めの帯
        const bandW = easeOut(enter) * (490 + cp * 210);
        ctx.save();
        ctx.rotate(-0.05);
        const bg = ctx.createLinearGradient(-bandW, 0, bandW, 0);
        const bandA = 0.48 + cp * 0.16;
        bg.addColorStop(0, 'rgba(20,10,54,0)');
        bg.addColorStop(0.2, 'rgba(20,10,54,' + bandA.toFixed(3) + ')');
        bg.addColorStop(0.8, 'rgba(20,10,54,' + bandA.toFixed(3) + ')');
        bg.addColorStop(1, 'rgba(20,10,54,0)');
        ctx.fillStyle = bg;
        const bandH = 46 + cp * 18;
        ctx.fillRect(-bandW, -bandH, bandW * 2, bandH * 2);
        ctx.restore();
        // 本体テキスト
        ctx.save();
        ctx.scale(sc, sc);
        ctx.rotate(-0.05);
        const bigFs = Math.round((hot ? 80 : 64) * (0.82 + cp * 0.28));
        ctx.font = '900 ' + bigFs + 'px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        const txt = n + ' HIT' + (hot ? '!!' : '!');
        ctx.lineWidth = 14 + cp * 4; ctx.strokeStyle = 'rgba(22,8,56,0.94)';
        ctx.strokeText(txt, 0, 0);
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.strokeText(txt, 0, 0);
        const tg = ctx.createLinearGradient(-140, -40, 140, 40);
        if (ultra) { tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.3, '#ffe36e'); tg.addColorStop(0.55, '#ff8fab'); tg.addColorStop(0.8, '#b6a6ff'); tg.addColorStop(1, '#8ef3ff'); }
        else if (hot) { tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.4, '#ffe36e'); tg.addColorStop(0.75, '#ff8fab'); tg.addColorStop(1, '#b6a6ff'); }
        else { tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.5, '#ffe36e'); tg.addColorStop(1, '#ffb86b'); }
        ctx.fillStyle = tg; ctx.fillText(txt, 0, 0);
        ctx.restore();
        // サブテキスト（合計ダメージも表示）
        ctx.save();
        ctx.rotate(-0.05);
        const subFs = Math.round(18 + cp * 5);
        ctx.font = '900 ' + subFs + 'px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        let sub = hot ? '大コンボ!! 会場が沸く' : 'コンボ!!';
        if (v.dmg != null && v.dmg > 0) sub += '  合計 ' + Math.round(v.dmg) + '%';
        ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(22,8,56,0.9)';
        ctx.strokeText(sub, 0, 62);
        ctx.fillStyle = ultra ? '#ffffff' : (hot ? '#ffd6e0' : '#fff3d6'); ctx.fillText(sub, 0, 62);
        ctx.restore();
        ctx.restore();
      } else if (v.type === 'lastStock') {
        // 残り1ストックになった側を画面端で警告するバナー
        const left = v.side === 'left';
        const cx = left ? 196 : W - 196;
        const cy = 214;
        const enter = clamp(k / 0.18, 0, 1);
        const sc = 0.7 + easeOutBack(enter) * 0.36;
        const fade = k > 0.75 ? clamp((1 - k) / 0.25, 0, 1) : 1;
        const ch = SS.CHAR_BY_ID && SS.CHAR_BY_ID[v.charId];
        const col = ch ? ch.colors.main : '#ff5c8a';
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = fade;
        // パルスする光
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const pr = 130 + Math.sin(k * Math.PI * 3) * 14;
        const rg = ctx.createRadialGradient(0, 0, 8, 0, 0, pr);
        rg.addColorStop(0, hexA('#ff5c8a', 0.35 * (1 - k * 0.5)));
        rg.addColorStop(0.6, hexA(col, 0.16 * (1 - k * 0.5)));
        rg.addColorStop(1, hexA('#ff5c8a', 0));
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, pr, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.scale(sc, sc);
        ctx.rotate(left ? -0.05 : 0.05);
        ctx.fillStyle = 'rgba(22,8,44,0.82)';
        rr(ctx, -118, -42, 236, 88, 20); ctx.fill();
        ctx.strokeStyle = hexA('#ff5c8a', 0.85); ctx.lineWidth = 2.5; ctx.stroke();
        ctx.font = '900 34px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(22,8,56,0.95)';
        ctx.strokeText('LAST STOCK!', 0, -12);
        const lg = ctx.createLinearGradient(-110, -24, 110, 8);
        lg.addColorStop(0, '#fff6c9'); lg.addColorStop(0.5, '#ffd166'); lg.addColorStop(1, '#ff5c8a');
        ctx.fillStyle = lg; ctx.fillText('LAST STOCK!', 0, -12);
        ctx.font = '800 15px "M PLUS Rounded 1c", sans-serif';
        const sub = (ch ? ch.name + ' ' : '') + 'あと1ストック！';
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(22,8,56,0.9)';
        ctx.strokeText(sub, 0, 20); ctx.fillStyle = '#ffd6e0'; ctx.fillText(sub, 0, 20);
        ctx.restore();
      } else if (v.type === 'fever') {
        // フィーバー突入バナー（画面中央上部）
        const cx = W * 0.5, cy = 208;
        const enter = clamp(k / 0.16, 0, 1);
        const sc = 0.72 + easeOutBack(enter) * 0.42;
        const fade = k > 0.72 ? clamp((1 - k) / 0.28, 0, 1) : 1;
        const fc1 = v.color || '#ff8a4c';
        const fc2 = v.color2 || '#ffe36e';
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = fade;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const pulse = 0.6 + 0.4 * Math.sin(Math.min(1, k * 2.0) * Math.PI);
        const rg = ctx.createRadialGradient(0, 0, 12, 0, 0, 320);
        rg.addColorStop(0, hexA(fc2, 0.46 * pulse));
        rg.addColorStop(0.5, hexA(fc1, 0.2 * pulse));
        rg.addColorStop(1, hexA(fc1, 0));
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 320, 0, TAU); ctx.fill();
        for (let i = 0; i < 20; i++) {
          const a = i * TAU / 20 + k * 1.1;
          const r0 = 100 + k * 70, r1 = r0 + 96 + (i % 2) * 64;
          ctx.strokeStyle = hexA(i % 2 ? '#ffffff' : fc2, (1 - k) * 0.52);
          ctx.lineWidth = (i % 2 ? 3 : 5) * (1 - k * 0.5);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.5);
          ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.5);
          ctx.stroke();
        }
        ctx.restore();
        // 斜めの帯
        const bandW = easeOut(enter) * 580;
        ctx.save();
        ctx.rotate(-0.05);
        const bg = ctx.createLinearGradient(-bandW, 0, bandW, 0);
        bg.addColorStop(0, 'rgba(36,10,30,0)');
        bg.addColorStop(0.16, 'rgba(36,10,30,0.78)');
        bg.addColorStop(0.84, 'rgba(36,10,30,0.78)');
        bg.addColorStop(1, 'rgba(36,10,30,0)');
        ctx.fillStyle = bg;
        ctx.fillRect(-bandW, -54, bandW * 2, 108);
        ctx.strokeStyle = hexA(fc2, 0.6); ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-bandW * 0.84, -54); ctx.lineTo(bandW * 0.84, -54);
        ctx.moveTo(-bandW * 0.84, 54); ctx.lineTo(bandW * 0.84, 54);
        ctx.stroke();
        ctx.restore();
        // 本体テキスト
        ctx.save();
        ctx.scale(sc, sc);
        ctx.rotate(-0.05);
        ctx.font = '900 82px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(30,8,28,0.94)';
        ctx.strokeText('FEVER!!', 0, 0);
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.strokeText('FEVER!!', 0, 0);
        const tg = ctx.createLinearGradient(-150, -44, 150, 44);
        tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.38, '#ffe36e'); tg.addColorStop(0.75, '#ff8a5c'); tg.addColorStop(1, '#ff5c8a');
        ctx.fillStyle = tg; ctx.fillText('FEVER!!', 0, 0);
        ctx.restore();
        // サブテキスト
        ctx.save();
        ctx.rotate(-0.05);
        ctx.font = '900 20px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        const ch = SS.CHAR_BY_ID && SS.CHAR_BY_ID[v.c];
        const sub = (ch ? ch.name + '  ' : '') + 'ヒートアップ！ 攻撃力＆スピードUP';
        ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(30,8,28,0.9)';
        ctx.strokeText(sub, 0, 58);
        ctx.fillStyle = '#fff3d6'; ctx.fillText(sub, 0, 58);
        ctx.restore();
        ctx.restore();
      } else if (v.type === 'itemWarn') {
        // アイテム降下前の光のビーコン
        const x = v.x;
        const ySt = (SS.NetConst && SS.NetConst.STAGE) ? SS.NetConst.STAGE.y : 532;
        const blink = 0.55 + 0.45 * Math.sin(v.t * 18);
        const topY = 70;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const grad = ctx.createLinearGradient(0, topY, 0, ySt);
        grad.addColorStop(0, hexA(v.color || '#ffe36e', 0.0));
        grad.addColorStop(0.35, hexA(v.color || '#ffe36e', 0.22 * blink + 0.08));
        grad.addColorStop(1, hexA(v.color || '#ffe36e', 0.42 * blink + 0.12));
        ctx.fillStyle = grad;
        const halfW = 14 + k * 12;
        ctx.beginPath();
        ctx.moveTo(x - 5, topY); ctx.lineTo(x + 5, topY);
        ctx.lineTo(x + halfW + 16, ySt); ctx.lineTo(x - halfW - 16, ySt);
        ctx.closePath(); ctx.fill();
        // 収束するリング
        const rr0 = 20 + (1 - k) * 54;
        ctx.strokeStyle = hexA(v.color || '#ffe36e', 0.55 + 0.35 * blink);
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(x, ySt, rr0, rr0 * 0.3, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = hexA('#ffffff', 0.4);
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(x, topY + 6, 14 + 10 * blink, 0, TAU); ctx.stroke();
        ctx.fillStyle = hexA(v.color || '#ffe36e', 0.85);
        starPath(ctx, x, topY + 6, 9 + 2 * blink, 3.4, 4, v.t * 3);
        ctx.fill();
        ctx.restore();
      } else if (v.type === 'koBanner') {
        // 画面中央に大きく KO!! を叩きつける（ワールド拡縮の外側で描画）
        const cx = W * 0.5, cy = 238;
        const enter = clamp(k / 0.14, 0, 1);
        const sc = 1 + (1 - easeOut(enter)) * 0.9;
        const alpha = Math.min(1, k / 0.06) * (k > 0.78 ? clamp((1 - k) / 0.22, 0, 1) : 1);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.globalAlpha = alpha;
        // 斜めの帯
        const bandW = easeOut(enter) * 620;
        ctx.save();
        ctx.rotate(-0.055);
        const bg = ctx.createLinearGradient(-bandW, 0, bandW, 0);
        bg.addColorStop(0, 'rgba(20,10,54,0)');
        bg.addColorStop(0.18, 'rgba(20,10,54,0.74)');
        bg.addColorStop(0.82, 'rgba(20,10,54,0.74)');
        bg.addColorStop(1, 'rgba(20,10,54,0)');
        ctx.fillStyle = bg;
        ctx.fillRect(-bandW, -66, bandW * 2, 132);
        ctx.strokeStyle = hexA('#ffe36e', 0.55); ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-bandW * 0.85, -66); ctx.lineTo(bandW * 0.85, -66);
        ctx.moveTo(-bandW * 0.85, 66); ctx.lineTo(bandW * 0.85, 66);
        ctx.stroke();
        ctx.restore();
        // 集中線
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 12; i++) {
          const a = i * TAU / 12 + 0.26;
          const r0 = 76 + (1 - easeOut(enter)) * 60, r1 = 160 + (i % 2) * 34;
          ctx.strokeStyle = hexA(i % 3 === 0 ? '#ffffff' : '#ffd166', (1 - k * 0.5) * 0.28);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.6);
          ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1 * 0.6);
          ctx.stroke();
        }
        ctx.restore();
        // KO!! 本体
        ctx.save();
        ctx.scale(sc, sc);
        ctx.rotate(-0.055);
        ctx.font = '900 128px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(22,8,56,0.94)';
        ctx.strokeText('KO!!', 0, -6);
        ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.5)';
        ctx.strokeText('KO!!', 0, -6);
        const kg = ctx.createLinearGradient(0, -70, 0, 58);
        if (v.eliminated) { kg.addColorStop(0, '#fff6c9'); kg.addColorStop(0.5, '#ffd166'); kg.addColorStop(1, '#ff4d6d'); }
        else { kg.addColorStop(0, '#ffffff'); kg.addColorStop(0.5, '#ffe36e'); kg.addColorStop(1, '#ff7a9c'); }
        ctx.fillStyle = kg; ctx.fillText('KO!!', 0, -6);
        ctx.restore();
        // サブテキスト（誰が撃墜／脱落したか）
        const ch = SS.CHAR_BY_ID && SS.CHAR_BY_ID[v.charId];
        const sub = (ch ? ch.name + '  ' : '') + (v.eliminated ? '脱落！' : '撃墜！');
        ctx.save();
        ctx.rotate(-0.055);
        ctx.font = '900 25px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(22,8,56,0.92)';
        ctx.strokeText(sub, 0, 86);
        ctx.fillStyle = v.eliminated ? '#ff9db1' : '#fff3d6';
        ctx.fillText(sub, 0, 86);
        ctx.restore();
        ctx.restore();
      } else if (v.type === 'ko') {
        ctx.translate(v.x, v.y);
        ctx.globalCompositeOperation = 'lighter';
        const rad = 30 + easeOut(k) * 170;
        const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rad);
        g.addColorStop(0, 'rgba(255,255,255,' + ((1 - k) * 0.95).toFixed(3) + ')');
        g.addColorStop(0.3, hexA(v.color, (1 - k) * 0.85));
        g.addColorStop(1, hexA(v.color, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.fill();
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8 + k * 0.6;
          const len = 40 + easeOut(k) * 150;
          ctx.strokeStyle = hexA(i % 2 ? '#ffffff' : v.color, (1 - k) * 0.85);
          ctx.lineWidth = 4 * (1 - k) + 1; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * len * 0.3, Math.sin(a) * len * 0.3); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.stroke();
        }
        ctx.strokeStyle = hexA('#ffffff', (1 - k) * 0.8); ctx.lineWidth = 6 * (1 - k) + 1;
        ctx.beginPath(); ctx.arc(0, 0, 20 + easeOut(k) * 120, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }

    drawParticle(ctx, p) {
      const a = clamp(p.life / (p.maxLife || 0.5), 0, 1);
      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.4);
      if (p.shape === 'star' || p.shape === 'spark') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.color;
        if (p.shape === 'star') { starPath(ctx, 0, 0, p.size * 1.5, p.size * 0.55, 4, 0); ctx.fill(); }
        else {
          ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.6, p.size * 0.55, 0, 0, TAU); ctx.fill();
        }
      } else if (p.shape === 'ember' || p.shape === 'petal' || p.shape === 'droplet' || p.shape === 'note') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.color;
        if (p.shape === 'ember') {
          ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.25, p.size * 0.62, 0, 0, TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.55)';
          ctx.beginPath(); ctx.arc(0, 0, p.size * 0.34, 0, TAU); ctx.fill();
        } else if (p.shape === 'petal') {
          ctx.beginPath(); ctx.ellipse(0, 0, p.size * 1.3, p.size * 0.62, 0.5, 0, TAU); ctx.fill();
        } else if (p.shape === 'droplet') {
          ctx.beginPath(); ctx.moveTo(0, -p.size * 1.7);
          ctx.quadraticCurveTo(p.size * 1.1, 0, 0, p.size);
          ctx.quadraticCurveTo(-p.size * 1.1, 0, 0, -p.size * 1.7); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(-p.size * 0.35, p.size * 0.6, p.size * 0.62, 0, TAU); ctx.fill();
          ctx.fillRect(p.size * 0.1, -p.size * 1.5, Math.max(1.2, p.size * 0.32), p.size * 2.1);
        }
      } else if (p.shape === 'plus' || p.shape === 'wisp') {
        ctx.translate(p.x, p.y);
        if (p.shape === 'plus') {
          ctx.rotate((p.rot || 0) * 0.25);
          ctx.strokeStyle = p.color; ctx.lineWidth = Math.max(1, p.size * 0.55); ctx.lineCap = 'round';
          const L = p.size * 1.5;
          ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(L, 0); ctx.moveTo(0, -L); ctx.lineTo(0, L); ctx.stroke();
        } else {
          ctx.globalAlpha = Math.min(1, a * 0.85);
          ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(0, 0, p.size * (1.1 + (1 - a) * 0.9), 0, TAU); ctx.fill();
        }
      } else if (p.shape === 'debris' || p.shape === 'shard' || p.shape === 'bolt' || p.shape === 'gear' || p.shape === 'paper' || p.shape === 'ringlet') {
        if (p.shape === 'ringlet') {
          ctx.globalAlpha = Math.min(1, a * 1.1);
          ctx.strokeStyle = p.color; ctx.lineWidth = Math.max(1, p.size * 0.45);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.1 + (1 - a) * 1.2), 0, TAU); ctx.stroke();
        } else {
          ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
          if (p.shape === 'debris') {
            const s2 = p.size * 1.15;
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.moveTo(-s2, -s2 * 0.55); ctx.lineTo(s2 * 0.8, -s2 * 0.8);
            ctx.lineTo(s2, s2 * 0.5); ctx.lineTo(-s2 * 0.6, s2 * 0.9); ctx.closePath(); ctx.fill();
          } else if (p.shape === 'shard') {
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.moveTo(0, -p.size * 1.7); ctx.lineTo(p.size * 0.7, 0);
            ctx.lineTo(0, p.size * 1.7); ctx.lineTo(-p.size * 0.7, 0); ctx.closePath(); ctx.fill();
          } else if (p.shape === 'bolt') {
            ctx.strokeStyle = p.color; ctx.lineWidth = Math.max(1.2, p.size * 0.5);
            ctx.lineJoin = 'miter'; ctx.lineCap = 'round';
            const L = p.size * 1.6;
            ctx.beginPath(); ctx.moveTo(-L, -L * 0.5); ctx.lineTo(-L * 0.15, 0);
            ctx.lineTo(-L * 0.35, -L * 0.45); ctx.lineTo(L, L * 0.5); ctx.stroke();
          } else if (p.shape === 'gear') {
            ctx.fillStyle = p.color;
            for (let g6 = 0; g6 < 6; g6++) {
              ctx.save(); ctx.rotate(g6 * Math.PI / 3);
              ctx.fillRect(-p.size * 0.32, -p.size * 1.35, p.size * 0.64, p.size * 0.7);
              ctx.restore();
            }
            ctx.beginPath(); ctx.arc(0, 0, p.size, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(20,10,40,0.35)';
            ctx.beginPath(); ctx.arc(0, 0, p.size * 0.36, 0, TAU); ctx.fill();
          } else {
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size * 0.55, -p.size * 1.15, p.size * 1.1, p.size * 2.3);
          }
        }
      } else if (p.shape === 'streak') {
        ctx.strokeStyle = p.color; ctx.lineWidth = p.size; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 34); ctx.stroke();
      } else if (p.shape === 'confetti') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
        const flip = Math.abs(Math.cos((p.rot || 0) * 0.9 + (p.life || 0) * 5));
        const hh = p.size * (0.35 + flip * 0.65);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size, -hh * 0.5, p.size * 2, hh);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.6 + 0.4 * a), 0, TAU); ctx.fill();
      }
      ctx.restore();
    }

    drawOffscreen(ctx, f, game, opts) {
      if (f.dead) return;
      const m = 26;
      if (f.x >= m && f.x <= W - m && f.y >= m + 20 && f.y <= H - m) return;
      const cx = clamp(f.x, 46, W - 46);
      const cy = clamp(f.y - 46, 96, H - 60);
      const col = f.char.colors.main;
      const ang = Math.atan2(f.y - 46 - cy, f.x - cx);
      ctx.save();
      ctx.translate(cx, cy);
      // 矢印
      ctx.rotate(ang);
      ctx.fillStyle = col; ctx.strokeStyle = 'rgba(20,10,50,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(8, -11); ctx.lineTo(8, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.rotate(-ang);
      // 丸アイコン
      ctx.fillStyle = 'rgba(16,10,44,0.82)'; ctx.strokeStyle = col; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 25, 0, TAU); ctx.fill(); ctx.stroke();
      SS.Sprites.drawFighter(ctx, f.charId, { x: 0, y: 19, scale: 0.52, facing: f.facing, pose: 'idle', t: f.animTime || 0 });
      ctx.font = '800 12px "M PLUS Rounded 1c", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = pctColor(f.percent);
      ctx.strokeStyle = 'rgba(20,10,40,0.9)'; ctx.lineWidth = 3.5;
      ctx.strokeText(f.percent + '%', 0, 36); ctx.fillText(f.percent + '%', 0, 36);
      ctx.restore();
    }

    /* ---------------- HUD ---------------- */
    drawHud(ctx, game, time, opts) {
      const fs = game.fighters;
      const p1 = fs[0], p2 = fs[1];
      this.drawPlayerPanel(ctx, p1, 0, game, time, opts);
      this.drawPlayerPanel(ctx, p2, 1, game, time, opts);

      // 中央上：ステージ名とタイム
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(16,10,44,0.62)';
      rr(ctx, W / 2 - 76, 18, 152, 54, 18); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = '800 12px "M PLUS Rounded 1c", sans-serif';
      ctx.fillStyle = '#ffe36e';
      ctx.fillText('終点 ─ 1on1', W / 2, 34);
      ctx.font = '800 22px "M PLUS Rounded 1c", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(fmtTime(game.matchTime || 0), W / 2, 55);
      ctx.restore();

      // 練習モード表示（ストック無限）
      if (game.settings.infiniteStocks) {
        ctx.save();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '800 12px "M PLUS Rounded 1c", sans-serif';
        const label = '練習モード ∞ストック';
        const lw = ctx.measureText(label).width + 24;
        ctx.fillStyle = 'rgba(16,10,44,0.66)';
        rr(ctx, W / 2 - lw / 2, 78, lw, 22, 11); ctx.fill();
        ctx.strokeStyle = 'rgba(255,227,110,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = '#ffe36e';
        ctx.fillText(label, W / 2, 90);
        ctx.restore();
      }

      // アイテムなしルールの表示
      if (game.settings.items === false) {
        const oy = game.settings.infiniteStocks ? 104 : 78;
        ctx.save();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '800 12px "M PLUS Rounded 1c", sans-serif';
        const label2 = 'アイテムなし';
        const lw2 = ctx.measureText(label2).width + 24;
        ctx.fillStyle = 'rgba(16,10,44,0.66)';
        rr(ctx, W / 2 - lw2 / 2, oy, lw2, 22, 11); ctx.fill();
        ctx.strokeStyle = 'rgba(157,243,255,0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = '#9df3ff';
        ctx.fillText(label2, W / 2, oy + 12);
        ctx.restore();
      }

      // カウントダウン
      if (game.phase === 'countdown') {
        const c = game.countdown;
        const n = Math.max(1, Math.ceil(c));
        const frac = c - Math.floor(c);
        const pop = 1 + easeOut(1 - clamp(frac * 2.2, 0, 1)) * 0.55;
        const a = clamp(c * 3, 0, 1);
        ctx.save();
        ctx.translate(W / 2, H / 2 - 30);
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(12,6,36,0.35)';
        ctx.beginPath(); ctx.arc(0, 0, 128, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 128 + (1 - frac) * 26, 0, TAU); ctx.stroke();
        ctx.scale(pop, pop);
        ctx.font = '900 150px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(30,14,70,0.85)'; ctx.lineJoin = 'round';
        ctx.strokeText(String(n), 0, 0);
        const g = ctx.createLinearGradient(0, -70, 0, 70);
        g.addColorStop(0, '#fff6c9'); g.addColorStop(0.5, '#ffd166'); g.addColorStop(1, '#ff7a9c');
        ctx.fillStyle = g; ctx.fillText(String(n), 0, 0);
        ctx.restore();
      } else if (game.goFlash > 0) {
        const k = 1 - game.goFlash / 0.9;
        const sc = 1 + easeOut(Math.min(1, k * 4)) * 0.35;
        ctx.save();
        ctx.translate(W / 2, H / 2 - 30);
        ctx.globalAlpha = clamp(game.goFlash * 2.4, 0, 1);
        ctx.scale(sc, sc);
        ctx.font = '900 150px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(30,14,70,0.9)'; ctx.lineJoin = 'round';
        ctx.strokeText('GO!', 0, 0);
        const g = ctx.createLinearGradient(0, -70, 0, 70);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#9df3ff'); g.addColorStop(1, '#6c8cff');
        ctx.fillStyle = g; ctx.fillText('GO!', 0, 0);
        ctx.restore();
      }

      // ゲームセットバナー（結果画面が出るまでの繋ぎ）
      if (game.phase === 'over') {
        const wf = game.getWinnerFighter();
        ctx.save();
        ctx.fillStyle = 'rgba(10,6,32,0.42)'; ctx.fillRect(0, 0, W, H);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '900 84px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(24,10,60,0.9)'; ctx.lineJoin = 'round';
        ctx.strokeText('ゲームセット！', W / 2, H / 2 - 34);
        const g = ctx.createLinearGradient(0, H / 2 - 80, 0, H / 2 + 10);
        g.addColorStop(0, '#fff6c9'); g.addColorStop(0.55, '#ffd166'); g.addColorStop(1, '#ff7a9c');
        ctx.fillStyle = g; ctx.fillText('ゲームセット！', W / 2, H / 2 - 34);
        if (wf) {
          ctx.font = '800 28px "M PLUS Rounded 1c", sans-serif';
          ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(24,10,60,0.85)';
          const txt = wf.name + '（' + wf.char.name + '）の勝利！';
          ctx.strokeText(txt, W / 2, H / 2 + 46);
          ctx.fillStyle = wf.char.colors.light; ctx.fillText(txt, W / 2, H / 2 + 46);
        }
        ctx.restore();
      }
    }

    drawPlayerPanel(ctx, f, side, game, time, opts) {
      if (!f) return;
      const col = f.char.colors;
      const w = 372, h = 84;
      const x = side === 0 ? 24 : W - 24 - w;
      const y = 18;
      ctx.save();
      // パネル
      ctx.fillStyle = 'rgba(16,10,44,0.72)';
      rr(ctx, x, y, w, h, 20); ctx.fill();
      ctx.strokeStyle = hexA(col.main, 0.75); ctx.lineWidth = 2; ctx.stroke();
      const lastStockNow = !game.settings.infiniteStocks && f.stocks === 1 && !f.dead;
      if (lastStockNow) {
        const lp = 0.5 + 0.5 * Math.sin(time * 7 + side);
        ctx.strokeStyle = 'rgba(255,120,140,' + (0.3 + lp * 0.45).toFixed(2) + ')';
        ctx.lineWidth = 3;
        rr(ctx, x - 3, y - 3, w + 6, h + 6, 23); ctx.stroke();
      }
      // キャラアイコン
      const ix = side === 0 ? x + 44 : x + w - 44;
      const iy = y + 43;
      ctx.fillStyle = hexA(col.dark, 0.9);
      ctx.beginPath(); ctx.arc(ix, iy, 32, 0, TAU); ctx.fill();
      ctx.strokeStyle = col.main; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.drawImage(this.iconCanvas(f), ix - 32, iy - 32, 64, 64);

      // 名前・キャラ名
      const tx = side === 0 ? x + 88 : x + w - 88;
      ctx.textAlign = side === 0 ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.font = '800 17px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
      ctx.fillStyle = '#ffffff';
      let label = f.name;
      if (f.isCPU) label += game.settings.infiniteStocks ? '（練習）' : ('  Lv.' + f.level);
      if (opts && opts.pov === f.id && !f.isCPU) label += '（あなた）';
      ctx.fillText(label, tx, y + 24);
      ctx.font = '700 12px "M PLUS Rounded 1c", sans-serif';
      ctx.fillStyle = col.light;
      ctx.fillText(f.char.name + ' ─ ' + f.char.title, tx, y + 42);

      // 残機（ストック）
      if (game.settings.infiniteStocks) {
        ctx.save();
        ctx.font = '900 26px "M PLUS Rounded 1c", sans-serif';
        ctx.textAlign = side === 0 ? 'left' : 'right';
        ctx.textBaseline = 'middle';
        const ix2 = side === 0 ? tx + 6 : tx - 6;
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(20,10,44,0.85)';
        ctx.strokeText('∞', ix2, y + 64);
        ctx.fillStyle = col.main;
        ctx.fillText('∞', ix2, y + 64);
        ctx.restore();
      } else {
        for (let s = 0; s < game.settings.stocks; s++) {
          const alive = s < f.stocks;
          const sx = side === 0 ? tx + 10 + s * 26 : tx - 10 - s * 26;
          const sy = y + 64;
          ctx.save();
          ctx.translate(sx, sy);
          if (alive) {
            ctx.fillStyle = col.main;
            starPath(ctx, 0, 0, 10.5, 4.6, 5, 0); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.4; ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-2, -2, 2.2, 0, TAU); ctx.fill();
          } else {
            ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
            starPath(ctx, 0, 0, 9.5, 4.2, 5, 0); ctx.stroke();
          }
          ctx.restore();
        }
      }

      // ヒートゲージ（命中・被弾・クラッシュで溜まり、満タンでフィーバー発動）
      const fvCfg = SS.FEVER || { threshold: 100, duration: 6.5 };
      const feverOn = f.fever > 0;
      const heatRatio = feverOn
        ? clamp(f.fever / fvCfg.duration, 0, 1)
        : clamp((f.heat || 0) / fvCfg.threshold, 0, 1);
      const gbW = w - 28, gbH = 4, gbX = x + 14, gbY = y + h - 9;
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      rr(ctx, gbX, gbY, gbW, gbH, 2); ctx.fill();
      if (heatRatio > 0.001 && !f.dead) {
        if (feverOn) {
          const fp = 0.72 + 0.28 * Math.sin(time * 16 + side);
          const fg = ctx.createLinearGradient(gbX, 0, gbX + gbW, 0);
          fg.addColorStop(0, hexA('#ffe36e', fp));
          fg.addColorStop(0.5, hexA('#ff8a5c', fp));
          fg.addColorStop(1, hexA('#ff5c8a', fp));
          ctx.fillStyle = fg;
          ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 8 + 5 * fp;
        } else {
          const hg = ctx.createLinearGradient(gbX, 0, gbX + gbW, 0);
          hg.addColorStop(0, '#ffd166'); hg.addColorStop(1, '#ff8a5c');
          ctx.fillStyle = hg;
          if (heatRatio >= 0.999) { ctx.shadowColor = '#ffe36e'; ctx.shadowBlur = 8; }
        }
        rr(ctx, gbX, gbY, Math.max(gbH, gbW * heatRatio), gbH, 2); ctx.fill();
      }
      ctx.restore();

      // 状態異常バッジ（複数同時でも重ならないよう下段に折り返して並べる）
      // 定義はモジュール定数を使い、毎フレームの配列生成・measureText を避ける
      const st = f.status;
      let statusRows = 0;
      if (st && !f.dead && hasAnyStatus(st)) {
        ctx.save();
        ctx.font = '800 12px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const rowH = 21, gap = 5, maxW = w - 16;
        let row = 0, used = 0;
        let rowTop = y + h + 6;
        let px = side === 0 ? x + 8 : x + w - 8;
        const defCount = STATUS_DEFS.length;
        for (let k = 0; k < defCount; k++) {
          const def = STATUS_DEFS[side === 0 ? k : defCount - 1 - k];
          if (!(st[def[0]] > 0)) continue;
          const bw = statusBadgeWidth(ctx, def[1]);
          if (used > 0 && used + bw > maxW) {
            row++;
            used = 0;
            rowTop += rowH + 4;
            px = side === 0 ? x + 8 : x + w - 8;
          }
          const bx = side === 0 ? px : px - bw;
          ctx.fillStyle = 'rgba(16,10,44,0.86)';
          rr(ctx, bx, rowTop, bw, rowH, 10); ctx.fill();
          ctx.fillStyle = hexA(def[2], 0.16);
          rr(ctx, bx, rowTop, bw, rowH, 10); ctx.fill();
          ctx.strokeStyle = def[2]; ctx.lineWidth = 1.2;
          rr(ctx, bx, rowTop, bw, rowH, 10); ctx.stroke();
          ctx.fillStyle = def[2];
          ctx.fillText(def[1], bx + bw / 2, rowTop + rowH / 2 + 0.5);
          used += bw + gap;
          px += side === 0 ? bw + gap : -(bw + gap);
        }
        statusRows = row + 1;
        ctx.restore();
      }
      const hudShift = statusRows * (21 + 4);

      // アイテム効果の残り時間バッジ（状態異常バッジの下に並べる）
      const hasBuff = !f.dead && (f.star > 0 || f.power > 0 || f.haste > 0);
      if (hasBuff) {
        ctx.save();
        ctx.font = '800 12px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        let bx = side === 0 ? x + w - 10 : x + 10;
        const by = y + h + 18 + hudShift;
        for (let bi = 0; bi < BUFF_DEFS.length; bi++) {
          const b = BUFF_DEFS[bi];
          const rem = f[b[0]] || 0;
          if (!(rem > 0)) continue;
          const label = b[1] + ' ' + b[2] + ' ' + Math.ceil(rem) + 's';
          const twd = ctx.measureText(label).width + 18;
          const rx = side === 0 ? bx - twd : bx;
          ctx.fillStyle = 'rgba(16,10,44,0.8)';
          rr(ctx, rx, by - 11, twd, 22, 11); ctx.fill();
          ctx.strokeStyle = b[3]; ctx.lineWidth = 1.4; ctx.stroke();
          // 残り時間のゲージ
          const ratio = clamp(rem / b[4], 0, 1);
          ctx.fillStyle = hexA(b[3], 0.28);
          rr(ctx, rx + 3, by - 1, (twd - 6) * ratio, 3, 1.5); ctx.fill();
          ctx.fillStyle = b[3];
          ctx.fillText(label, rx + twd / 2, by - 1);
          if (side === 0) bx -= twd + 6; else bx += twd + 6;
        }
        ctx.restore();
      }

      // ダメージ％
      const pc = Math.round(f.percent || 0);
      const px = side === 0 ? x + w - 30 : x + 30;
      ctx.textAlign = side === 0 ? 'right' : 'left';
      ctx.textBaseline = 'middle';
      const dmgCol = f.dead ? 'rgba(255,255,255,0.35)' : pctColor(pc);
      const shakeAmt = pc >= 100 && !f.dead ? Math.min(3, (pc - 100) / 60) * Math.sin(time * 40) : 0;
      ctx.save();
      ctx.translate(px + shakeAmt, y + 44);
      // 被弾直後はダメージ％をポンと弾ませる
      const pctPop = 1 + clamp(f.hitFlash || 0, 0, 0.13) * 1.2;
      ctx.scale(pctPop, pctPop);
      ctx.font = '900 46px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
      const txt = String(pc);
      ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(20,10,44,0.85)'; ctx.lineJoin = 'round';
      ctx.strokeText(txt, 0, 2);
      ctx.fillStyle = dmgCol; ctx.fillText(txt, 0, 2);
      const tw = ctx.measureText(txt).width;
      ctx.font = '900 20px "M PLUS Rounded 1c", sans-serif';
      ctx.lineWidth = 6; ctx.strokeText('%', side === 0 ? tw - 46 : -(tw - 46), 12);
      ctx.fillStyle = dmgCol; ctx.fillText('%', side === 0 ? tw - 46 : -(tw - 46), 12);
      ctx.restore();

      // コンボ表示（コンボの強さで文字サイズ・色・揺らぎが変わる）
      if (f.comboCount >= 2 && f.comboTimer > 0 && !f.dead) {
        const cpow = SS.comboPowerOf ? SS.comboPowerOf(f.comboCount, f.comboDamage) : 0.5;
        const cy = y + h + 12 + hudShift + ((f.star > 0 || f.power > 0 || f.haste > 0) ? 25 : 0);
        const ax = side === 0 ? x + 14 : x + w - 14;
        ctx.save();
        ctx.textAlign = side === 0 ? 'left' : 'right';
        const cfs = Math.round(20 + cpow * 8);
        ctx.font = '900 ' + cfs + 'px "M PLUS Rounded 1c", sans-serif';
        const ct = f.comboCount + ' HIT!';
        ctx.lineWidth = 6 + cpow * 2; ctx.strokeStyle = 'rgba(20,10,44,0.85)';
        ctx.strokeText(ct, ax, cy + 12);
        const cg = ctx.createLinearGradient(ax - 60, 0, ax + 120, 0);
        if (cpow >= 0.8) {
          cg.addColorStop(0, '#fff6c9'); cg.addColorStop(0.45, '#ffb347'); cg.addColorStop(1, '#ff5c8a');
        } else {
          cg.addColorStop(0, '#ffe36e'); cg.addColorStop(1, '#ff7a9c');
        }
        ctx.fillStyle = cg; ctx.fillText(ct, ax, cy + 12);
        ctx.font = '800 ' + Math.round(13 + cpow * 4) + 'px "M PLUS Rounded 1c", sans-serif';
        ctx.fillStyle = cpow >= 0.9 ? '#ffffff' : '#fff3d6';
        const cdx = side === 0 ? 88 + cpow * 14 : -(88 + cpow * 14);
        ctx.strokeText(Math.round(f.comboDamage) + '%', ax + cdx, cy + 14);
        ctx.fillText(Math.round(f.comboDamage) + '%', ax + cdx, cy + 14);
        ctx.restore();
      } else if (lastStockNow) {
        // 残り1機の緊迫感を出す点滅表示
        const cy = y + h + 22;
        const ax = side === 0 ? x + 14 : x + w - 14;
        const lp = 0.55 + 0.45 * Math.sin(time * 7 + side * 1.7);
        ctx.save();
        ctx.textAlign = side === 0 ? 'left' : 'right';
        ctx.textBaseline = 'middle';
        ctx.font = '900 14px "M PLUS Rounded 1c", sans-serif';
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(20,10,44,0.85)';
        ctx.globalAlpha = lp;
        ctx.strokeText('ラストストック！', ax, cy);
        ctx.fillStyle = '#ff7a9c';
        ctx.fillText('ラストストック！', ax, cy);
        ctx.restore();
      }

      // 脱落・復活待ち表示
      if (f.eliminated) {
        ctx.font = '800 13px "M PLUS Rounded 1c", sans-serif';
        ctx.textAlign = 'center'; ctx.fillStyle = '#ff8fa8';
        ctx.fillText('脱落', side === 0 ? x + 168 : x + w - 168, y + 68);
      }
      ctx.restore();
    }
  }

  SS.Renderer = Renderer;
})(typeof window !== 'undefined' ? window : globalThis);
