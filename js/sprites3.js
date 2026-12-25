/* =========================================================
 *  スマッシュシスターズ — sprites3.js
 *  スプライト統合・背景・ステージ・プレビュー描画
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const H = SS.SpriteHelpers;
  const SP = SS.Sprites;
  const TAU = H.TAU;
  const ell = H.ell, poly = H.poly, star = H.star;

  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  /* ---------------------------------------------------------
   *  ファイターを描く（足元が原点）
   *  opt: { pose, t, p, facing, scale, expr, alpha }
   * --------------------------------------------------------- */
  function drawFallback(ctx, char) {
    // スプライト描画が失敗したときの簡易シルエット（ゲーム進行を止めない）
    const c = char.colors;
    ell(ctx, 0, 2, 20, 5, 'rgba(10,5,25,0.35)');
    poly(ctx, [[-12, -28], [-4, -28], [-6, 0], [-16, 0]], c.dark, 'rgba(15,8,30,0.8)', 1.2);
    poly(ctx, [[4, -28], [12, -28], [16, 0], [6, 0]], c.dark, 'rgba(15,8,30,0.8)', 1.2);
    poly(ctx, [[-14, -62], [14, -62], [12, -27], [-12, -27]], c.main, 'rgba(15,8,30,0.85)', 1.4);
    ell(ctx, 0, -74, 13, 12.5, c.skin, 'rgba(15,8,30,0.85)', 1.3);
    ell(ctx, 0, -81, 14, 8, c.hair);
    ell(ctx, 4, -75, 1.7, 2.1, '#241436');
    ell(ctx, -4, -75, 1.7, 2.1, '#241436');
    star(ctx, 17, -58, 4, 1.8, 4, c.glow, 'rgba(15,8,30,0.6)', 0.8, 0.2);
  }

  SP.drawFighter = function (ctx, charId, opt) {
    const drawer = SP._drawers[charId];
    const char = SS.CHAR_BY_ID[charId];
    if (!char) return;
    opt = opt || {};
    const pose = opt.pose || 'idle';
    const P = SP._poseInfo({ pose: pose, t: opt.t || 0, p: opt.p == null ? 1 : opt.p });
    const facing = opt.facing === -1 ? -1 : 1;
    const scale = opt.scale == null ? 1 : opt.scale;
    ctx.save();
    if (opt.alpha != null) ctx.globalAlpha = opt.alpha;
    ctx.translate(opt.x || 0, opt.y || 0);
    // ポーズ固有の傾き・位置補正
    ctx.translate(P.offX || 0, P.offY || 0);
    if (P.lean) {
      ctx.translate(0, -30); ctx.rotate(P.lean * facing * 0.42); ctx.translate(0, 30);
    }
    ctx.scale(facing * scale * (P.sx || 1), scale * (P.sy || 1));
    try {
      if (!drawer) throw new Error('no drawer for ' + charId);
      drawer(ctx, char.colors, P, { t: opt.t || 0, expr: opt.expr });
    } catch (e) {
      if (root.console && console.error) console.error('[SS] sprite error:', charId, e);
      if (root.__ssShowError && !SP._spriteErrorShown) {
        SP._spriteErrorShown = true;
        root.__ssShowError('キャラ描画エラー（' + charId + '）: ' + (e && e.message ? e.message : e));
      }
      drawFallback(ctx, char);
    }
    ctx.restore();
  };

  /* ---------------------------------------------------------
   *  キャラ選択などで使う、その場で回るアニメーションプレビュー
   * --------------------------------------------------------- */
  const PREVIEW_POSES = {
    akane: ['idle', 'slash', 'cast', 'rise'],
    mint: ['idle', 'run', 'spin', 'rise'],
    sora: ['idle', 'cast', 'burst', 'rise'],
    garnet: ['idle', 'slam', 'dash', 'rise'],
    yuki: ['idle', 'slash', 'cast', 'rise'],
    raika: ['idle', 'thrust', 'cast', 'rise'],
    marin: ['idle', 'slash', 'spin', 'rise'],
    kanade: ['idle', 'cast', 'burst', 'rise'],
    lumina: ['idle', 'slash', 'thrust', 'rise'],
    nox: ['idle', 'slash', 'thrust', 'rise'],
    flora: ['idle', 'slash', 'spin', 'rise'],
    archer: ['idle', 'cast', 'thrust', 'rise'],
    lin: ['idle', 'thrust', 'burst', 'rise'],
    prima: ['idle', 'spin', 'slash', 'rise'],
    chrono: ['idle', 'cast', 'burst', 'rise'],
    noa: ['idle', 'slam', 'spin', 'rise'],
    titania: ['idle', 'slam', 'slash', 'rise'],
    giselle: ['idle', 'cast', 'slash', 'rise'],
    kagura: ['idle', 'spin', 'thrust', 'rise'],
    mira: ['idle', 'cast', 'spin', 'rise'],
    mitsuba: ['idle', 'cast', 'slash', 'rise'],
    rei: ['idle', 'cast', 'slam', 'rise'],
    kagerou: ['idle', 'thrust', 'cast', 'rise'],
    kuroha: ['idle', 'slash', 'burst', 'rise'],
    rouge: ['idle', 'cast', 'slash', 'rise'],
    meru: ['idle', 'cast', 'spin', 'rise'],
    sumire: ['idle', 'slash', 'cast', 'rise'],
    iris: ['idle', 'cast', 'burst', 'rise'],
    hanabi: ['idle', 'cast', 'slam', 'rise'],
    nene: ['idle', 'spin', 'cast', 'rise'],
    zara: ['idle', 'slash', 'thrust', 'rise'],
    fumika: ['idle', 'cast', 'thrust', 'rise'],
    ruri: ['idle', 'thrust', 'dash', 'rise'],
    nefer: ['idle', 'thrust', 'cast', 'rise'],
    tia: ['idle', 'cast', 'slam', 'rise'],
    pati: ['idle', 'spin', 'slash', 'rise'],
    haruka: ['idle', 'slash', 'thrust', 'rise'],
    kururi: ['idle', 'spin', 'thrust', 'rise'],
    rosalie: ['idle', 'thrust', 'cast', 'rise'],
    pururu: ['idle', 'cast', 'spin', 'rise']
  };

  SP.drawPreview = function (canvas, charId, opt) {
    opt = opt || {};
    const ctx = canvas._ctx || (canvas._ctx = canvas.getContext('2d'));
    const dpr = opt.dpr || Math.min(2, root.devicePixelRatio || 1);
    const cssW = opt.width || canvas.clientWidth || 220, cssH = opt.height || canvas.clientHeight || 260;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    const char = SS.CHAR_BY_ID[charId];
    if (!char) return;
    const t = opt.t || 0;
    const cycle = (opt.cycle || ['idle', 'slash', 'cast', 'rise']);
    const seg = 2.0;
    let idx = Math.floor((t + (opt.phase || 0)) / seg) % cycle.length;
    let pose = cycle[idx];
    let p = 1;
    const lt = (t + (opt.phase || 0)) % seg;
    if (pose !== 'idle' && pose !== 'run') {
      p = H.clamp(lt / 0.62, 0, 1);
      if (lt > 1.25) pose = 'idle';
    }
    const scale = (opt.scale || Math.min(cssW / 190, cssH / 160)) * 1.72;
    const baseY = cssH * (opt.baseY == null ? 0.86 : opt.baseY);
    // 後光
    ctx.save();
    const g = ctx.createRadialGradient(cssW / 2, cssH * 0.52, 4, cssW / 2, cssH * 0.52, cssW * 0.5);
    g.addColorStop(0, hexA(char.colors.glow, 0.34)); g.addColorStop(0.6, hexA(char.colors.main, 0.10)); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cssW, cssH);
    ctx.restore();
    // 足元の影
    ell(ctx, cssW / 2, baseY + 2, 46 * scale / 1.7, 10 * scale / 2.4, 'rgba(20,8,45,0.35)');
    // キャラクター
    SP.drawFighter(ctx, charId, {
      x: cssW / 2 + (opt.facing === -1 ? 0 : 0), y: baseY,
      facing: opt.facing || 1, scale: scale, pose: pose, t: t, p: p,
      expr: opt.expr
    });
    // 小さな星の瞬き
    if (opt.sparkle !== false) {
      for (let i = 0; i < 4; i++) {
        const a = t * 0.7 + i * 1.7;
        const sx = cssW / 2 + Math.cos(a) * cssW * 0.34;
        const sy = cssH * 0.42 + Math.sin(a * 1.3) * cssH * 0.3;
        const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 2.1);
        star(ctx, sx, sy, 4 + tw * 4, 1.6 + tw * 1.5, 4, hexA(i % 2 ? char.colors.sub : '#ffffff', 0.35 + tw * 0.5), null, 0, a);
      }
    }
  };

  function hexA(hex, a) {
    if (!hex || hex[0] !== '#') return hex;
    let h = hex.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  SP.hexA = hexA;

  /* ---------------------------------------------------------
   *  背景（夕暮れの星空と浮遊遺跡）
   *  静的部分はキャッシュし、動的部分だけ毎フレーム描く
   * --------------------------------------------------------- */
  function buildBg() {
    const c = document.createElement('canvas');
    c.width = 1280; c.height = 720;
    const g = c.getContext('2d');

    // 空グラデーション
    const sky = g.createLinearGradient(0, 0, 0, 720);
    sky.addColorStop(0, '#100a2e');
    sky.addColorStop(0.34, '#221657');
    sky.addColorStop(0.62, '#4a2a86');
    sky.addColorStop(0.8, '#9a4a9e');
    sky.addColorStop(0.93, '#ff8a7a');
    sky.addColorStop(1, '#ffc48a');
    g.fillStyle = sky; g.fillRect(0, 0, 1280, 720);

    // 星雲
    const nebulas = [
      [180, 150, 300, 'rgba(120,90,255,0.20)'], [1040, 120, 330, 'rgba(255,90,160,0.16)'],
      [660, 250, 380, 'rgba(70,190,255,0.12)'], [380, 380, 260, 'rgba(255,150,90,0.12)'],
      [900, 400, 280, 'rgba(180,100,255,0.14)']
    ];
    nebulas.forEach(function (n) {
      const rg = g.createRadialGradient(n[0], n[1], 0, n[0], n[1], n[2]);
      rg.addColorStop(0, n[3]); rg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = rg; g.fillRect(n[0] - n[2], n[1] - n[2], n[2] * 2, n[2] * 2);
    });

    // 星
    for (let i = 0; i < 240; i++) {
      const x = hash(i * 1.37 + 0.5) * 1280;
      const y = hash(i * 2.71 + 3.3) * 520;
      const fade = 1 - y / 600;
      const r = 0.5 + hash(i * 5.1) * 1.6;
      g.fillStyle = 'rgba(255,248,230,' + (0.25 + fade * 0.65).toFixed(2) + ')';
      g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
      if (hash(i * 9.7) > 0.9) {
        g.strokeStyle = 'rgba(255,240,200,' + (0.22 + fade * 0.3).toFixed(2) + ')'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.moveTo(x, y - 5); g.lineTo(x, y + 5); g.stroke();
      }
    }

    // 大きな月
    const mx = 1035, my = 150, mr = 82;
    const halo = g.createRadialGradient(mx, my, mr * 0.6, mx, my, mr * 3.4);
    halo.addColorStop(0, 'rgba(255,220,230,0.30)'); halo.addColorStop(0.5, 'rgba(255,170,220,0.10)'); halo.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = halo; g.fillRect(mx - 300, my - 300, 600, 600);
    const moonG = g.createLinearGradient(mx - mr, my - mr, mx + mr, my + mr);
    moonG.addColorStop(0, '#fff6e6'); moonG.addColorStop(0.55, '#ffd9d0'); moonG.addColorStop(1, '#f2a6c8');
    g.fillStyle = moonG; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
    // 月のクレーター
    g.fillStyle = 'rgba(190,120,170,0.22)';
    [[-26, -18, 15], [22, -30, 9], [30, 18, 17], [-12, 30, 11], [-44, 22, 7], [6, -4, 6]].forEach(function (cr) {
      g.beginPath(); g.arc(mx + cr[0], my + cr[1], cr[2], 0, TAU); g.fill();
    });
    // 月の三日月装飾
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3;
    g.beginPath(); g.arc(mx, my, mr + 12, -0.9, 0.9); g.stroke();
    g.beginPath(); g.arc(mx, my, mr + 20, Math.PI - 0.75, Math.PI + 0.75); g.stroke();

    // 流れ星の軌跡（静的）
    g.strokeStyle = 'rgba(255,240,220,0.28)'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(250, 90); g.lineTo(360, 140); g.stroke();
    g.strokeStyle = 'rgba(255,240,220,0.16)';
    g.beginPath(); g.moveTo(700, 60); g.lineTo(790, 118); g.stroke();

    // 遠くの浮島
    function island(ix, iy, iw, col, top) {
      g.fillStyle = top;
      g.beginPath(); g.ellipse(ix, iy, iw, iw * 0.18, 0, 0, TAU); g.fill();
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(ix - iw, iy + 2);
      g.quadraticCurveTo(ix - iw * 0.5, iy + iw * 0.4, ix - iw * 0.1, iy + iw * 0.62);
      g.quadraticCurveTo(ix + iw * 0.2, iy + iw * 0.3, ix + iw, iy + 2);
      g.closePath(); g.fill();
      // 島の上の小さな塔
      g.fillStyle = 'rgba(30,18,70,0.85)';
      g.fillRect(ix - iw * 0.15, iy - iw * 0.32, iw * 0.14, iw * 0.32);
      poly(g, [[ix - iw * 0.2, iy - iw * 0.32], [ix - iw * 0.08, iy - iw * 0.48], [ix + iw * 0.04, iy - iw * 0.32]], 'rgba(30,18,70,0.85)');
      g.fillStyle = 'rgba(255,224,140,0.9)';
      g.fillRect(ix - iw * 0.115, iy - iw * 0.24, iw * 0.035, iw * 0.05);
    }
    island(150, 350, 86, '#3b2675', '#5a3a9c');
    island(1130, 390, 104, '#34216b', '#543596');
    island(430, 250, 46, '#3f2a7d', '#6244a8');
    island(840, 300, 54, '#3a2576', '#5c3ca0');

    // 地平線の雲海
    function cloudBand(y, h, col, seed) {
      g.fillStyle = col;
      g.beginPath(); g.moveTo(0, 720); g.lineTo(0, y);
      for (let x = 0; x <= 1280; x += 40) {
        const yy = y - Math.sin(x * 0.011 + seed) * 22 - Math.sin(x * 0.031 + seed * 2) * 11;
        g.lineTo(x, yy);
      }
      g.lineTo(1280, 720); g.closePath(); g.fill();
    }
    cloudBand(560, 100, 'rgba(86,48,138,0.55)', 1.2);
    cloudBand(610, 100, 'rgba(122,66,158,0.62)', 3.4);
    cloudBand(660, 80, 'rgba(255,140,140,0.42)', 5.1);
    cloudBand(700, 60, 'rgba(255,190,150,0.36)', 0.4);

    // 周辺減光
    const vg = g.createRadialGradient(640, 360, 320, 640, 360, 860);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,4,28,0.5)');
    g.fillStyle = vg; g.fillRect(0, 0, 1280, 720);

    return c;
  }

  /* ブラウザにキャンバスの内容を破棄されていないか時々確認する
   * （タブ非表示・メモリ逼迫・GPU リセットなどで中身が消えると背景が真っ暗になるため） */
  function nowMs() {
    return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  }
  function canvasHasPixel(c, x, y) {
    if (!c || !c.width || !c.height) return false;
    try {
      const g = c.getContext('2d');
      if (!g) return false;
      const d = g.getImageData(x, y, 1, 1).data;
      return !!(d && d[3] > 0);
    } catch (e) {
      return false;
    }
  }

  SP._bgCheck = 0;
  SP.getBg = function () {
    const now = nowMs();
    let needBuild = !SP._bg;
    if (!needBuild && now - SP._bgCheck > 1500) {
      SP._bgCheck = now;
      // 左上は空グラデーションで必ず不透明
      if (!canvasHasPixel(SP._bg, 8, 8)) needBuild = true;
    }
    if (needBuild) {
      SP._bg = buildBg();
      SP._bgGen = (SP._bgGen || 0) + 1;
      SP._bgCheck = now;
    }
    return SP._bg;
  };

  /* オーロラは 1/4 解像度の小さなキャンバスに描き、毎フレームは
   * 軽い合成 1 回で済ませる。背景本体（_bg）は再合成しない。 */
  SP._auroraCv = null;
  SP._auroraT = -99;
  SP._auroraGen = -1;
  SP._auroraCheck = 0;
  const AURORA_INTERVAL = 0.1;
  const AURORA_W = 320, AURORA_H = 180;

  function paintAurora(g, t) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      const baseY = 120 + k * 70;
      const grad = g.createLinearGradient(0, baseY - 60, 0, baseY + 120);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.5, k === 0 ? 'rgba(120,255,220,0.075)' : (k === 1 ? 'rgba(255,120,200,0.07)' : 'rgba(140,140,255,0.075)'));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, baseY);
      for (let x = 0; x <= 1280; x += 32) {
        g.lineTo(x, baseY + Math.sin(x * 0.006 + t * 0.45 + k * 2.1) * 46 + Math.sin(x * 0.013 - t * 0.3 + k) * 22);
      }
      g.lineTo(1280, baseY + 150); g.lineTo(0, baseY + 150); g.closePath(); g.fill();
    }
    g.restore();
  }

  function updateAuroraFrame(t) {
    if (!SP._auroraCv) {
      SP._auroraCv = document.createElement('canvas');
      SP._auroraCv.width = AURORA_W; SP._auroraCv.height = AURORA_H;
    }
    const fg = SP._auroraCv.getContext('2d');
    if (!fg) return;
    fg.setTransform(1, 0, 0, 1, 0, 0);
    fg.globalAlpha = 1;
    fg.globalCompositeOperation = 'source-over';
    fg.clearRect(0, 0, AURORA_W, AURORA_H);
    fg.setTransform(AURORA_W / 1280, 0, 0, AURORA_H / 720, 0, 0);
    paintAurora(fg, t);
    SP._auroraT = t;
    SP._auroraGen = SP._bgGen;
  }

  SP.drawBackground = function (ctx, t) {
    if (typeof document === 'undefined') {
      ctx.drawImage(SP.getBg(), 0, 0);
      return;
    }
    const now = nowMs();
    SP.getBg();
    ctx.drawImage(SP._bg, 0, 0);

    // オーロラ（低解像度キャッシュを加算合成）
    let needAurora = !SP._auroraCv || SP._auroraGen !== SP._bgGen || Math.abs(t - SP._auroraT) > AURORA_INTERVAL;
    if (!needAurora && now - SP._auroraCheck > 1500) {
      SP._auroraCheck = now;
      if (!canvasHasPixel(SP._auroraCv, AURORA_W >> 1, 40)) needAurora = true;
    }
    if (needAurora) {
      try {
        updateAuroraFrame(t);
      } catch (e) {
        SP._auroraCv = null;
        updateAuroraFrame(t);
      }
      SP._auroraCheck = now;
    }
    try {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(SP._auroraCv, 0, 0, 1280, 720);
      ctx.restore();
    } catch (e) {
      SP._auroraCv = null;
    }
    // またたく星（動的）
    for (let i = 0; i < 14; i++) {
      const x = hash(i * 3.17 + 9) * 1280, y = hash(i * 7.31 + 2) * 420;
      const tw = 0.5 + 0.5 * Math.sin(t * (1.2 + hash(i) * 2.2) + i * 2.3);
      if (tw < 0.32) continue;
      ctx.fillStyle = 'rgba(255,250,230,' + (tw * 0.9).toFixed(2) + ')';
      star(ctx, x, y, 2 + tw * 4.5, 0.8 + tw * 1.4, 4, ctx.fillStyle, null, 0, t * 0.4 + i);
    }
    // 流れ星
    const cyc = t % 7.5;
    if (cyc < 0.7) {
      const p = cyc / 0.7;
      const sx = 180 + p * 420, sy = 70 + p * 150;
      const grd = ctx.createLinearGradient(sx, sy, sx - 90, sy - 32);
      grd.addColorStop(0, 'rgba(255,250,230,' + (0.85 * (1 - p)).toFixed(2) + ')');
      grd.addColorStop(1, 'rgba(255,250,230,0)');
      ctx.strokeStyle = grd; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 90, sy - 32); ctx.stroke();
    }
  };

  /* ---------------------------------------------------------
   *  終点ステージ（浮遊結晶の台）
   * --------------------------------------------------------- */
  /* 台の静的部分を一度だけオフスクリーンに描く（毎フレームの負荷を削減） */
  function buildStageCanvas(S) {
    const c = document.createElement('canvas');
    c.width = 1280; c.height = 720;
    const ctx = c.getContext('2d');
    const x1 = S.x1, x2 = S.x2, y = S.y;
    const sw = x2 - x1, cx = (x1 + x2) / 2;
    const fx = function (v) { return cx + (v - 640) * (sw / 640); };

    // 下部の光柱（奈落から昇る魔力）
    const pillar = ctx.createLinearGradient(0, y, 0, 760);
    pillar.addColorStop(0, 'rgba(120,220,255,0.20)'); pillar.addColorStop(1, 'rgba(120,220,255,0)');
    ctx.fillStyle = pillar;
    ctx.beginPath(); ctx.moveTo(x1 + 50, y + 30); ctx.lineTo(x2 - 50, y + 30); ctx.lineTo(x2 - 10, 760); ctx.lineTo(x1 + 10, 760); ctx.closePath(); ctx.fill();

    // 台の影
    ell(ctx, cx, y + 54, sw * 0.515, 24, 'rgba(8,4,28,0.35)');

    // 台の下面（結晶の逆ピラミッド）
    const baseG = ctx.createLinearGradient(0, y, 0, y + 130);
    baseG.addColorStop(0, '#6b4bc4'); baseG.addColorStop(0.45, '#3d2a86'); baseG.addColorStop(1, '#1a1148');
    ctx.beginPath();
    ctx.moveTo(x1 + 6, y + 16);
    ctx.lineTo(x2 - 6, y + 16);
    ctx.lineTo(fx(930), y + 48);
    ctx.lineTo(fx(760), y + 96);
    ctx.lineTo(cx, y + 132);
    ctx.lineTo(fx(520), y + 98);
    ctx.lineTo(fx(352), y + 50);
    ctx.closePath();
    ctx.fillStyle = baseG; ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,55,0.8)'; ctx.lineWidth = 2; ctx.stroke();

    // 結晶の面
    poly(ctx, [[x1 + 6, y + 16], [x2 - 6, y + 16], [fx(900), y + 46], [fx(440), y + 46]], 'rgba(140,120,255,0.28)');
    poly(ctx, [[fx(440), y + 46], [fx(760), y + 96], [cx, y + 132], [fx(520), y + 98]], 'rgba(20,10,60,0.35)');
    poly(ctx, [[fx(440), y + 46], [fx(900), y + 46], [fx(760), y + 96]], 'rgba(180,150,255,0.18)');
    poly(ctx, [[fx(900), y + 46], [x2 - 6, y + 16], [fx(930), y + 48]], 'rgba(255,150,220,0.22)');
    poly(ctx, [[fx(440), y + 46], [x1 + 6, y + 16], [fx(352), y + 50]], 'rgba(255,150,220,0.20)');
    // 結晶の稜線
    ctx.strokeStyle = 'rgba(190,170,255,0.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(fx(440), y + 46); ctx.lineTo(fx(900), y + 46);
    ctx.moveTo(fx(440), y + 46); ctx.lineTo(fx(760), y + 96); ctx.lineTo(cx, y + 132);
    ctx.moveTo(fx(900), y + 46); ctx.lineTo(fx(760), y + 96);
    ctx.moveTo(fx(520), y + 98); ctx.lineTo(fx(440), y + 46);
    ctx.stroke();

    // 下に垂れる小さな結晶
    [[fx(520), y + 100, 10, 26], [cx, y + 132, 14, 38], [fx(760), y + 98, 11, 28], [fx(430), y + 54, 8, 22], [fx(880), y + 56, 8, 22]].forEach(function (cr) {
      poly(ctx, [[cr[0] - cr[2], cr[1] - 4], [cr[0] + cr[2], cr[1] - 4], [cr[0], cr[1] + cr[3]]], 'rgba(150,130,255,0.7)', 'rgba(30,16,80,0.8)', 1.2);
      poly(ctx, [[cr[0] - cr[2] * 0.4, cr[1]], [cr[0] + cr[2] * 0.4, cr[1]], [cr[0], cr[1] + cr[3] * 0.85]], 'rgba(220,210,255,0.45)');
    });

    // 台の側面（厚み）
    const sideG = ctx.createLinearGradient(0, y, 0, y + S.thick);
    sideG.addColorStop(0, '#8a6ae6'); sideG.addColorStop(0.5, '#55389f'); sideG.addColorStop(1, '#2c1a66');
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.lineTo(x2 - 8, y + S.thick);
    ctx.lineTo(x1 + 8, y + S.thick);
    ctx.closePath();
    ctx.fillStyle = sideG; ctx.fill();
    ctx.strokeStyle = 'rgba(20,10,55,0.85)'; ctx.lineWidth = 2; ctx.stroke();

    // 側面のルーン模様
    ctx.save();
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = '#9df3ff'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    const runeCount = Math.max(5, Math.round(sw / 91));
    for (let i = 0; i < runeCount; i++) {
      const rx = x1 + (sw * (i + 1)) / (runeCount + 1);
      const ry = y + S.thick * 0.52;
      ctx.beginPath();
      if (i % 2 === 0) { ctx.moveTo(rx - 8, ry + 5); ctx.lineTo(rx, ry - 7); ctx.lineTo(rx + 8, ry + 5); ctx.closePath(); }
      else { star(ctx, rx, ry, 9, 3.6, 4, null, '#ffd98a', 2, 0.7); }
      if (i % 2 === 0) ctx.stroke();
    }
    ctx.restore();

    // 上面（歩く面）
    ctx.beginPath();
    ctx.moveTo(x1 - 6, y);
    ctx.lineTo(x2 + 6, y);
    ctx.lineTo(x2 - 2, y - 12);
    ctx.lineTo(x1 + 2, y - 12);
    ctx.closePath();
    const topG = ctx.createLinearGradient(0, y - 12, 0, y);
    topG.addColorStop(0, '#d9eeff'); topG.addColorStop(0.5, '#a9c9ff'); topG.addColorStop(1, '#8d86ef');
    ctx.fillStyle = topG; ctx.fill();
    ctx.strokeStyle = 'rgba(30,16,80,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();

    // 上面の星模様
    ctx.save(); ctx.globalAlpha = 0.5;
    const starCount = Math.max(6, Math.round(sw / 100));
    for (let i = 0; i < starCount; i++) {
      const sx = x1 + (sw * (i + 1)) / (starCount + 1);
      star(ctx, sx, y - 5.5, 4, 1.6, 4, 'rgba(255,255,255,0.85)', null, 0, 0.3);
    }
    ctx.restore();

    return c;
  }

  SP._stageCv = null;
  SP._stageKey = '';
  SP._stageCheck = 0;

  SP.drawStage = function (ctx, t) {
    if (typeof document === 'undefined') return;
    const S = SS.NetConst.STAGE;
    const x1 = S.x1, x2 = S.x2, y = S.y;
    const key = x1 + '|' + x2 + '|' + y + '|' + S.thick;
    const now = nowMs();
    let alive = true;
    if (SP._stageCv && SP._stageKey === key && now - SP._stageCheck > 1500) {
      SP._stageCheck = now;
      // 台の側面（不透明）をサンプリングして破棄を検出
      alive = canvasHasPixel(SP._stageCv, Math.round((x1 + x2) / 2), Math.round(y + S.thick * 0.5));
    }
    if (SP._stageKey !== key || !SP._stageCv || !alive) {
      SP._stageCv = buildStageCanvas(S);
      SP._stageKey = key;
      SP._stageCheck = now;
    }
    if (SP._stageCv) ctx.drawImage(SP._stageCv, 0, 0);

    // 上面エッジの光（脈動）
    const edgeA = 0.75 + 0.25 * Math.sin(t * 3);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(157,243,255,' + (0.16 * edgeA).toFixed(3) + ')';
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(x1 - 4, y); ctx.lineTo(x2 + 4, y); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,250,255,' + edgeA.toFixed(3) + ')';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x1 - 4, y); ctx.lineTo(x2 + 4, y); ctx.stroke();
    ctx.restore();

    // 左右の浮遊クリスタル（ゆらぎ）
    const bob = Math.sin(t * 1.3) * 6;
    function sideCrystal(scx, cy, flip, phase) {
      ctx.save();
      ctx.translate(scx, cy + Math.sin(t * 1.1 + phase) * 5);
      ctx.rotate(Math.sin(t * 0.7 + phase) * 0.12);
      ctx.scale(flip, 1);
      poly(ctx, [[0, -42], [21, -9], [14, 32], [0, 48], [-15, 30], [-21, -9]], 'rgba(255,150,220,0.13)');
      poly(ctx, [[0, -34], [16, -8], [10, 26], [0, 40], [-11, 24], [-16, -8]], 'rgba(255,170,220,0.75)', 'rgba(60,24,100,0.85)', 1.8);
      poly(ctx, [[0, -34], [16, -8], [2, -2]], 'rgba(255,240,250,0.65)');
      poly(ctx, [[0, -34], [-16, -8], [-3, -3]], 'rgba(190,240,255,0.55)');
      poly(ctx, [[2, -2], [10, 26], [0, 40]], 'rgba(120,70,200,0.5)');
      ctx.restore();
    }
    sideCrystal(x1 - 62, 470 + bob * 0.3, 1, 0.2);
    sideCrystal(x2 + 62, 470 - bob * 0.3, -1, 1.9);
    sideCrystal(x1 - 124, 350 + bob * 0.5, 1, 3.1);
    sideCrystal(x2 + 124, 350 - bob * 0.5, -1, 4.4);
  };

  /* ---------------------------------------------------------
   *  DOM 内の .js-sprite キャンバスを、1 枚の静止画像（<img>）に置き換える
   *  （メニュー画面ではキャラクターを動かさず、描画負荷も抑える）
   * --------------------------------------------------------- */
  const STATIC_PREVIEW_T = 0.42;

  function drawStaticPreview(cv, dpr) {
    const charId = cv.getAttribute('data-char');
    if (!charId || !SS.CHAR_BY_ID[charId]) return;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const key = [
      charId, cv.getAttribute('data-cycle') || '', cv.getAttribute('data-facing') || '',
      cv.getAttribute('data-scale') || '', cv.getAttribute('data-basey') || '',
      cv.getAttribute('data-sparkle') || '', w, h, dpr
    ].join('|');
    if (cv._staticKey === key) return;
    cv._staticKey = key;
    const cycleAttr = cv.getAttribute('data-cycle');
    const cycle = cycleAttr ? cycleAttr.split(',') : (PREVIEW_POSES[charId] || ['idle', 'slash', 'cast', 'rise']);
    const opt = {
      w: Math.round(w), h: Math.round(h), dpr: dpr,
      t: STATIC_PREVIEW_T,
      cycle: cycle,
      facing: cv.getAttribute('data-facing') === 'left' ? -1 : 1,
      scale: cv.getAttribute('data-scale') ? parseFloat(cv.getAttribute('data-scale')) : null,
      baseY: cv.getAttribute('data-basey') ? parseFloat(cv.getAttribute('data-basey')) : null,
      sparkle: cv.getAttribute('data-sparkle') !== 'off',
      phase: 0
    };
    // 画像化して <img> に差し替える（キャンバスは残さない）
    const url = SP.previewDataURL(charId, opt);
    if (url) {
      const img = document.createElement('img');
      img.className = cv.className;
      img.setAttribute('src', url);
      img.setAttribute('alt', (SS.CHAR_BY_ID[charId] && SS.CHAR_BY_ID[charId].name) || charId);
      img.setAttribute('draggable', 'false');
      img.setAttribute('decoding', 'async');
      img._charId = charId;
      if (cv.parentNode) cv.parentNode.replaceChild(img, cv);
      return;
    }
    // 画像化できない環境では、その場で 1 回だけ描く
    if (opt.scale == null) delete opt.scale;
    if (opt.baseY == null) delete opt.baseY;
    SP.drawPreview(cv, charId, opt);
  }

  SP.mountPreviews = function (container) {
    if (!container) return;
    const dpr = Math.min(1.5, root.devicePixelRatio || 1);
    const list = container.querySelectorAll('canvas.js-sprite');
    for (let i = 0; i < list.length; i++) {
      const cv = list[i];
      if (cv.clientWidth && cv.clientHeight) {
        drawStaticPreview(cv, dpr);
      } else if (!cv._staticWait) {
        // レイアウト確定前なら、次のフレームで 1 回だけ画像化する
        cv._staticWait = true;
        root.requestAnimationFrame(function () {
          cv._staticWait = false;
          if (cv.isConnected && cv.parentNode && cv.clientWidth && cv.clientHeight) {
            drawStaticPreview(cv, dpr);
          }
        });
      }
    }
  };

  /* ---------------------------------------------------------
   *  キャラクターの静止画（1枚の画像）を生成する
   *  メニュー・キャラ選択・リザルトでは毎フレーム描画せず、
   *  ここで作った画像を <img> として表示する。
   * --------------------------------------------------------- */
  SP.previewDataURL = function (charId, opt) {
    if (typeof document === 'undefined') return '';
    opt = opt || {};
    if (!SS.CHAR_BY_ID[charId]) return '';
    const cssW = Math.max(32, Math.round(opt.width || opt.w || 220));
    const cssH = Math.max(32, Math.round(opt.height || opt.h || 260));
    const dpr = opt.dpr || Math.min(1.5, root.devicePixelRatio || 1);
    const key = [
      charId, cssW, cssH, dpr,
      opt.t == null ? 0.42 : opt.t,
      opt.cycle ? opt.cycle.join(',') : '',
      opt.facing || 1,
      opt.scale == null ? '' : opt.scale,
      opt.baseY == null ? '' : opt.baseY,
      opt.sparkle === false ? 0 : 1,
      opt.expr || ''
    ].join('|');
    if (!SP._previewUrls) SP._previewUrls = {};
    if (SP._previewUrls[key]) return SP._previewUrls[key];
    let url = '';
    try {
      const c = document.createElement('canvas');
      SP.drawPreview(c, charId, Object.assign({}, opt, {
        width: cssW, height: cssH, dpr: dpr
      }));
      url = c.toDataURL('image/png');
    } catch (e) {
      url = '';
    }
    SP._previewUrls[key] = url;
    return url;
  };

  SP.hexA = hexA;
})(typeof window !== 'undefined' ? window : globalThis);
