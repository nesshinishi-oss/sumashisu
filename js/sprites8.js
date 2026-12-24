/* =========================================================
 *  スマッシュシスターズ — sprites8.js
 *  追加20ファイター前半（ミツバ／レイ／カゲロウ／クロハ／ルージュ／
 *  メル／スミレ／アイリス／ハナビ／ネネ）の描画
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const H = SS.SpriteHelpers;
  const ell = H.ell, rr = H.rr, poly = H.poly, limb = H.limb, star = H.star, curve = H.curve, TAU = H.TAU;

  /* 追加キャラ共通のベース描画。L に各キャラ固有の装飾フックを渡す */
  function drawBase(ctx, c, P, o, L) {
    const t = o.t || 0;
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUT = L.out || 'rgba(24,14,42,0.8)';
    const sway = Math.sin(t * 3) * 2.4 + (P.pose === 'run' ? 4 : 0) + (P.pose === 'rise' ? 3 : 0) + (P.pose === 'hit' ? 4 : 0);
    const X = { t: t, HH: HH, B: B, ang: ang, sw: sw, OUT: OUT, c: c, P: P, o: o, sway: sway };
    if (L.back) L.back(ctx, X);
    if (L.hairBack) L.hairBack(ctx, X);
    H.drawLegs(ctx, c, P, o, L.legs || c.dark, L.boots || c.dark, L.cuff || c.sub, L.sole || '#171226');
    if (L.skirt) L.skirt(ctx, X);
    else {
      ctx.beginPath();
      ctx.moveTo(-10, -45); ctx.lineTo(10, -45);
      ctx.quadraticCurveTo(18, -34, 21, -20); ctx.quadraticCurveTo(2, -13, -21, -20);
      ctx.quadraticCurveTo(-17, -34, -10, -45); ctx.closePath();
      ctx.fillStyle = L.skirtColor || c.main; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-20, -21); ctx.quadraticCurveTo(2, -14, 20, -21);
      ctx.strokeStyle = L.hem || c.sub; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.stroke();
    }
    // torso
    ctx.beginPath();
    ctx.moveTo(-10, -62); ctx.quadraticCurveTo(0, -66, 10, -62);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    ctx.fillStyle = L.topColor || c.sub; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.3; ctx.stroke();
    if (L.emblem) L.emblem(ctx, X);
    else { rr(ctx, -9.5, -47.5, 19, 4.2, 2, c.dark, OUT, 0.8); star(ctx, 0, -55, 3.8, 1.6, 4, c.sub, OUT, 0.7, 0.3); }
    // back arm
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 5.2, c.skin, 'rgba(24,14,42,0.55)');
    // head
    ell(ctx, 2, -77, 15, 14.4, c.skin, OUT, 1.35);
    H.drawFace(ctx, { iris: L.iris || c.main, dark: L.faceDark || c.dark, expr: o.expr || L.expr || 'smile', fang: !!L.fang, brow: L.brow || c.hair2 }, P, o);
    if (L.hair) L.hair(ctx, X);
    else {
      ctx.beginPath();
      ctx.moveTo(-15, -76);
      ctx.bezierCurveTo(-17, -94, -4, -99, 6, -98);
      ctx.bezierCurveTo(18, -96, 22, -85, 18, -73);
      ctx.bezierCurveTo(15, -80, 11, -84, 7, -85);
      ctx.bezierCurveTo(6, -79, 3, -75, 0, -72);
      ctx.bezierCurveTo(0, -79, -4, -84, -9, -85);
      ctx.bezierCurveTo(-8, -80, -11, -77, -14, -73);
      ctx.closePath();
      ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.25; ctx.stroke();
      curve(ctx, [-10, -88, -3, -95, 6, -94, 12, -88], c.hair2, 2.0);
    }
    if (L.hat) L.hat(ctx, X);
    if (L.weapon) L.weapon(ctx, X);
    // front arm
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 5.6, L.sleeve || c.light, 'rgba(24,14,42,0.55)');
    ell(ctx, HH[0], HH[1], 3.4, 3.4, c.skin, OUT, 1.0);
    if (L.front) L.front(ctx, X);
  }
  SS._newSpriteBase = drawBase;

  function drawMitsuba(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        ell(ctx, -14, -58 + X.sway * 0.3, 12, 18, 'rgba(255,245,200,0.32)', 'rgba(255,220,120,0.85)', 1.2, -0.5);
        ell(ctx, 14, -58 - X.sway * 0.3, 12, 18, 'rgba(255,245,200,0.32)', 'rgba(255,220,120,0.85)', 1.2, 0.5);
        rr(ctx, -21, -54, 15, 19, 5, '#ffb93d', X.OUT, 1.2);
        rr(ctx, -19, -58, 11, 5, 2, '#8a5a20', X.OUT, 1.0);
        ell(ctx, -13, -45, 3.6, 4, 'rgba(255,245,200,0.65)');
      },
      skirtColor: '#ffcf5a', hem: '#7a4a1c', topColor: '#fff3d0', cuff: '#7a4a1c',
      hair: function (ctx, X) {
        ell(ctx, -10, -93, 8, 7, X.c.hair, X.OUT, 1.2);
        ell(ctx, 14, -93, 8, 7, X.c.hair, X.OUT, 1.2);
        ell(ctx, -10, -93, 4, 3, X.c.hair2, null);
        ell(ctx, 14, -93, 4, 3, X.c.hair2, null);
        ctx.beginPath(); ctx.moveTo(-15, -76); ctx.quadraticCurveTo(-15, -95, 2, -96); ctx.quadraticCurveTo(19, -95, 18, -76);
        ctx.quadraticCurveTo(9, -84, 2, -81); ctx.quadraticCurveTo(-5, -84, -15, -76); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        curve(ctx, [-8, -96, -12, -105, -4, -108, 2, -104], X.OUT, 2.2);
        curve(ctx, [12, -96, 17, -105, 10, -108, 5, -104], X.OUT, 2.2);
        ell(ctx, 2, -104, 2.4, 2.4, '#ffe36e', X.OUT, 0.8);
        ell(ctx, 5, -104, 2.4, 2.4, '#ffe36e', X.OUT, 0.8);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.5);
        rr(ctx, -4, -2, 28, 4, 2, '#8a5a20', X.OUT, 1);
        ell(ctx, 26, 0, 7, 8, '#ffb93d', X.OUT, 1.2);
        ell(ctx, 25, -2, 3, 2.4, '#fff3d0');
        ctx.strokeStyle = '#ffd96b'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(30, 6); ctx.quadraticCurveTo(34, 14, 30, 17); ctx.stroke();
        ctx.restore();
      },
      front: function (ctx, X) {
        const bx = X.HH[0] + 28 + Math.sin(X.t * 3) * 6, by = X.HH[1] - 22 + Math.cos(X.t * 4) * 5;
        ell(ctx, bx, by, 3.2, 2.6, '#ffd96b', X.OUT, 0.7);
        ell(ctx, bx - 1.4, by - 3, 2.2, 1.5, 'rgba(255,255,255,0.65)');
      }
    });
  }

  function drawRei(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // 墓守のローブと背中の骨束
        ctx.beginPath(); ctx.moveTo(-12, -64);
        ctx.bezierCurveTo(-30, -56, -36 - X.sway * 0.4, -34, -40 - X.sway * 0.7, -8);
        ctx.lineTo(-18, -10); ctx.lineTo(-4, -30); ctx.lineTo(-2, -58); ctx.closePath();
        ctx.fillStyle = X.c.hair2; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.4; ctx.stroke();
        for (let i = 0; i < 3; i++) {
          ctx.save(); ctx.translate(-22 - i * 4, -48 + i * 9); ctx.rotate(-0.25 + i * 0.2);
          rr(ctx, -2, -8, 4, 16, 2, '#e8e2d0', X.OUT, 0.8); ell(ctx, -3.5, -8, 2.5, 2.5, '#e8e2d0', X.OUT, 0.7);
          ell(ctx, 3.5, -8, 2.5, 2.5, '#e8e2d0', X.OUT, 0.7); ctx.restore();
        }
      },
      skirtColor: '#3a3358', hem: '#b9a4ff', topColor: '#e8e2d0', cuff: '#b9a4ff', legs: '#2c2640', boots: '#1c1830',
      hair: function (ctx, X) {
        // フード
        ctx.beginPath(); ctx.moveTo(-18, -74);
        ctx.bezierCurveTo(-22, -98, -4, -108, 8, -106);
        ctx.bezierCurveTo(22, -103, 25, -88, 20, -73);
        ctx.bezierCurveTo(17, -84, 10, -90, 2, -90);
        ctx.bezierCurveTo(-6, -90, -13, -84, -18, -74); ctx.closePath();
        ctx.fillStyle = '#4a4468'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.4; ctx.stroke();
        ell(ctx, 2, -99, 4.5, 4.5, '#d8d2c0', X.OUT, 0.9);
        ell(ctx, -1, -99, 1.4, 1.6, '#2c2640'); ell(ctx, 5, -99, 1.4, 1.6, '#2c2640');
        poly(ctx, [[2, -96], [0, -92.5], [4, -92.5]], '#2c2640');
        // 白い横髪
        ctx.beginPath(); ctx.moveTo(-13, -78); ctx.quadraticCurveTo(-19, -68, -14, -58);
        ctx.quadraticCurveTo(-9, -63, -9, -73); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.1; ctx.stroke();
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.8);
        // 大きな骨の杖
        rr(ctx, -10, -2.4, 46, 4.8, 2.4, '#e8e2d0', X.OUT, 1.1);
        ell(ctx, -13, -4.2, 4.5, 4.5, '#e8e2d0', X.OUT, 0.9);
        ell(ctx, -13, 4.2, 4.5, 4.5, '#e8e2d0', X.OUT, 0.9);
        ell(ctx, 38, -5, 4.6, 4.6, '#e8e2d0', X.OUT, 0.9);
        ell(ctx, 38, 5, 4.6, 4.6, '#e8e2d0', X.OUT, 0.9);
        star(ctx, 38, 0, 4.2, 1.7, 4, X.c.sub, X.OUT, 0.6, X.t * 0.5);
        ctx.restore();
      },
      front: function (ctx, X) {
        // 漂う呪いの燐光
        for (let i = 0; i < 3; i++) {
          const a = X.t * 1.6 + i * 2.1;
          ell(ctx, -24 + Math.cos(a) * 8, -66 + Math.sin(a) * 10, 2.2, 2.6, 'rgba(185,164,255,0.75)');
        }
      }
    });
  }

  function drawKagerou(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // 長い煙管と揺れる煙
        ctx.strokeStyle = 'rgba(217,228,255,0.55)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) {
          const sx = -20 - k * 4, sy = -46 - k * 8;
          ctx.beginPath(); ctx.moveTo(sx, sy);
          ctx.bezierCurveTo(sx - 10 + X.sway, sy - 10, sx + 8 - X.sway, sy - 20, sx - 4 + Math.sin(X.t * 2 + k) * 6, sy - 30);
          ctx.stroke();
        }
      },
      hairBack: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-8, -82);
        ctx.bezierCurveTo(-26, -76, -34 - X.sway, -48, -26 - X.sway * 0.6, -20);
        ctx.quadraticCurveTo(-16, -34, -10, -58); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirtColor: '#3a3058', hem: '#c9b8ff', topColor: '#e6dfff', cuff: '#7b6aa8', legs: '#2e2548', boots: '#1c1630',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -94, -4, -100, 6, -99);
        ctx.bezierCurveTo(19, -97, 23, -85, 18, -72);
        ctx.bezierCurveTo(15, -80, 10, -86, 4, -86);
        ctx.quadraticCurveTo(2, -70, -8, -64);
        ctx.quadraticCurveTo(-4, -76, -9, -84);
        ctx.quadraticCurveTo(-12, -80, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.25; ctx.stroke();
        curve(ctx, [-9, -90, -2, -96, 8, -95, 14, -88], X.c.hair2, 2.0);
        // 簪
        rr(ctx, -13, -88, 26, 2.6, 1.3, '#ffe08a', X.OUT, 0.6);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.25 - 0.1);
        // 長い煙管（キセル）
        rr(ctx, -18, -2.2, 58, 4.4, 2.2, '#3a3058', X.OUT, 1.1);
        rr(ctx, -18, -2.2, 12, 4.4, 2.2, '#c9b8ff', X.OUT, 0.9);
        rr(ctx, 36, -5.5, 12, 11, 3, '#6f5fa0', X.OUT, 1.0);
        ell(ctx, 48, 0, 4.2, 6.4, '#2a2244', X.OUT, 1.0);
        ell(ctx, 48, 4, 2.4, 2.4, '#ff9a5c');
        ctx.restore();
      },
      front: function (ctx, X) {
        rr(ctx, -10, -47, 20, 5.5, 2.2, '#7b6aa8', X.OUT, 0.9);
        ell(ctx, 0, -44, 3, 3, '#ffe08a', X.OUT, 0.7);
      }
    });
  }

  function drawKuroha(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // 冥府の黒マント
        ctx.beginPath(); ctx.moveTo(-12, -64);
        ctx.bezierCurveTo(-30, -58, -40 - X.sway * 0.5, -32, -44 - X.sway * 0.8, -6);
        ctx.lineTo(-16, -8); ctx.lineTo(-2, -30); ctx.lineTo(-2, -58); ctx.closePath();
        const g = ctx.createLinearGradient(-40, -60, -4, -10);
        g.addColorStop(0, '#3a2a6e'); g.addColorStop(1, '#120c26');
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.5; ctx.stroke();
        // 冥府の鎖
        ctx.strokeStyle = '#7df9ff'; ctx.lineWidth = 1.4;
        for (let i = 0; i < 4; i++) ell(ctx, -38 - i * 1.5, -20 + i * 6, 2.6, 2.0, null, '#7df9ff', 1.1);
      },
      hairBack: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-10, -82);
        ctx.bezierCurveTo(-28, -74, -34 - X.sway, -44, -24 - X.sway * 0.5, -18);
        ctx.quadraticCurveTo(-14, -32, -9, -58); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirtColor: '#241a44', hem: '#9f7bff', topColor: '#34245e', cuff: '#1c1434', legs: '#241a44', boots: '#120c24',
      brow: '#7df9ff',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-16, -75);
        ctx.bezierCurveTo(-20, -96, -4, -104, 8, -103);
        ctx.bezierCurveTo(22, -100, 25, -86, 19, -71);
        ctx.bezierCurveTo(16, -81, 11, -86, 4, -87);
        ctx.lineTo(0, -74); ctx.lineTo(-6, -86);
        ctx.quadraticCurveTo(-11, -81, -16, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.25; ctx.stroke();
        // 冥府の角飾り
        poly(ctx, [[-10, -92], [-19, -108], [-4, -97]], '#7df9ff', X.OUT, 0.8);
        poly(ctx, [[12, -93], [22, -110], [7, -98]], '#7df9ff', X.OUT, 0.8);
        curve(ctx, [-8, -90, -1, -96, 8, -95, 14, -88], X.c.sub, 2.0);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang);
        // 大鎌の柄
        rr(ctx, -26, -3, 74, 6, 2.5, '#2a1d4a', X.OUT, 1.3);
        rr(ctx, -26, -3, 10, 6, 2.5, '#7df9ff', X.OUT, 0.9);
        // 三日月の刃
        ctx.beginPath(); ctx.moveTo(44, 2);
        ctx.quadraticCurveTo(76, -6, 88, -42);
        ctx.quadraticCurveTo(72, -22, 52, -18);
        ctx.quadraticCurveTo(42, -12, 36, 0); ctx.closePath();
        const bg = ctx.createLinearGradient(40, -20, 86, -40);
        bg.addColorStop(0, '#f0e8ff'); bg.addColorStop(0.5, '#b58cff'); bg.addColorStop(1, '#4a2a8e');
        ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
        curve(ctx, [50, -4, 66, -12, 78, -20, 86, -38], '#7df9ff', 1.8);
        star(ctx, 44, 0, 4.2, 1.7, 4, '#7df9ff', X.OUT, 0.6, X.t * 0.4);
        ctx.restore();
      }
    });
  }

  function drawRouge(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      fang: true, expr: 'grin',
      back: function (ctx, X) {
        // コウモリの翼
        for (const s of [-1, 1]) {
          ctx.save(); ctx.translate(s * 10, -58); ctx.rotate(s * (0.2 + Math.sin(X.t * 3) * 0.08));
          ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(s * 26, -26, s * 40, -10);
          ctx.quadraticCurveTo(s * 30, -8, s * 28, 4);
          ctx.quadraticCurveTo(s * 20, -4, s * 16, 10);
          ctx.quadraticCurveTo(s * 10, 0, 0, 14); ctx.closePath();
          ctx.fillStyle = 'rgba(122,22,48,0.85)'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.strokeStyle = '#ff8fa3'; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 26, -14); ctx.moveTo(s * 12, 2); ctx.lineTo(s * 28, 4); ctx.stroke();
          ctx.restore();
        }
      },
      hairBack: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-8, -84);
        ctx.bezierCurveTo(-30, -80, -40 - X.sway, -46, -28 - X.sway * 0.5, -12);
        ctx.quadraticCurveTo(-16, -30, -9, -60); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirtColor: '#8a1c3e', hem: '#ffd1dc', topColor: '#2a0d20', cuff: '#ff4f6d', legs: '#f2e6ef', boots: '#3a0d22',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-16, -75);
        ctx.bezierCurveTo(-18, -96, -2, -102, 8, -101);
        ctx.bezierCurveTo(22, -98, 25, -84, 19, -72);
        ctx.quadraticCurveTo(15, -82, 8, -85);
        ctx.quadraticCurveTo(4, -74, -4, -70);
        ctx.quadraticCurveTo(-2, -79, -7, -86);
        ctx.quadraticCurveTo(-11, -80, -16, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        // 小さな王冠
        poly(ctx, [[-8, -96], [-6, -106], [-1, -100], [4, -108], [9, -100], [14, -106], [13, -95]], '#ffd166', X.OUT, 0.9);
        ell(ctx, 4, -101, 2, 2, '#ff4f6d', X.OUT, 0.5);
      },
      weapon: function (ctx, X) {
        // 血の宝珠
        ell(ctx, X.HH[0] + 10, X.HH[1] - 4, 7, 7, 'rgba(255,79,109,0.8)', X.OUT, 1.1);
        ell(ctx, X.HH[0] + 7.5, X.HH[1] - 6.5, 2.4, 2.2, 'rgba(255,235,240,0.9)');
      },
      front: function (ctx, X) {
        for (let i = 0; i < 3; i++) {
          const a = X.t * 2.4 + i * 2.1;
          ell(ctx, -22 + Math.cos(a) * 10, -62 + Math.sin(a) * 8, 2.2, 2.2, 'rgba(255,79,109,0.65)');
        }
      }
    });
  }

  function drawMeru(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // マジシャンのマント
        ctx.beginPath(); ctx.moveTo(-11, -64);
        ctx.bezierCurveTo(-28, -56, -34 - X.sway * 0.4, -32, -38 - X.sway * 0.7, -8);
        ctx.lineTo(-14, -10); ctx.lineTo(-2, -30); ctx.lineTo(-2, -58); ctx.closePath();
        const g = ctx.createLinearGradient(-34, -60, -4, -10);
        g.addColorStop(0, '#4a2a8e'); g.addColorStop(1, '#1c1038');
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.strokeStyle = '#ffe36e'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-36 - X.sway * 0.6, -11); ctx.lineTo(-14, -12); ctx.stroke();
      },
      skirtColor: '#3c2168', hem: '#ffe36e', topColor: '#f7edff', cuff: '#ffe36e', legs: '#f7edff', boots: '#3c2168', sleeve: '#3c2168',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -74);
        ctx.bezierCurveTo(-18, -92, -4, -97, 6, -96);
        ctx.bezierCurveTo(19, -94, 22, -84, 18, -73);
        ctx.quadraticCurveTo(12, -82, 4, -83);
        ctx.lineTo(-1, -75); ctx.lineTo(-7, -85);
        ctx.quadraticCurveTo(-12, -80, -15, -74); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        curve(ctx, [6, -92, 12, -96, 17, -92, 18, -84], '#ffe36e', 2.2);
      },
      hat: function (ctx, X) {
        // シルクハット
        rr(ctx, -11, -108, 26, 18, 3, '#2a143a', X.OUT, 1.3);
        rr(ctx, -11, -98, 26, 4.5, 1.5, '#ffe36e', X.OUT, 0.7);
        rr(ctx, -17, -91, 38, 5, 2.5, '#2a143a', X.OUT, 1.1);
        poly(ctx, [[8, -102], [22, -110], [13, -100]], '#c98bff', X.OUT, 0.8);
      },
      weapon: function (ctx, X) {
        // 扇状に広げたトランプ
        ctx.save(); ctx.translate(X.HH[0] + 8, X.HH[1] - 2); ctx.rotate(-0.35 + X.sw * 0.3);
        for (let i = -1; i <= 1; i++) {
          ctx.save(); ctx.rotate(i * 0.35);
          rr(ctx, 0, -7, 16, 14, 2.5, i === 0 ? '#fff8ea' : '#f7edff', X.OUT, 1.0);
          if (i === 0) poly(ctx, [[8, -3], [6, 1], [10, 1]], '#ff4f6d');
          else ell(ctx, 8, 0, 2.2, 2.2, i < 0 ? '#ff4f6d' : '#3c2168');
          ctx.restore();
        }
        ctx.restore();
      },
      front: function (ctx, X) {
        // きらめく手品の星
        for (let i = 0; i < 2; i++) {
          const a = X.t * 3 + i * 3.1;
          star(ctx, X.HH[0] + Math.cos(a) * 18, X.HH[1] - 20 + Math.sin(a) * 10, 3.2, 1.3, 4, '#ffe36e', X.OUT, 0.5, a);
        }
      }
    });
  }

  function drawSumire(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // 背後の墨飛沫
        ctx.fillStyle = 'rgba(91,124,255,0.4)';
        for (let i = 0; i < 5; i++) {
          const a = i * 1.3 + 0.4, d = 18 + (i % 2) * 10;
          ell(ctx, -18 + Math.cos(a) * d * 0.6, -54 + Math.sin(a) * d, 2.5 + (i % 3), 2 + (i % 2), 'rgba(30,36,74,0.55)');
        }
      },
      hairBack: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-10, -82);
        ctx.bezierCurveTo(-26, -72, -30 - X.sway, -42, -20 - X.sway * 0.4, -22);
        ctx.quadraticCurveTo(-12, -36, -8, -58); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirtColor: '#1d2140', hem: '#8fa6ff', topColor: '#e8ecff', cuff: '#5b7cff', legs: '#2a3050', boots: '#12162e',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-17, -93, -3, -98, 7, -97);
        ctx.bezierCurveTo(20, -95, 22, -84, 18, -73);
        ctx.quadraticCurveTo(12, -82, 4, -84);
        ctx.quadraticCurveTo(3, -75, -2, -71);
        ctx.quadraticCurveTo(-2, -79, -8, -84);
        ctx.quadraticCurveTo(-11, -79, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        curve(ctx, [8, -92, 13, -95, 17, -91, 17, -84], X.c.hair2, 2.2);
      },
      hat: function (ctx, X) {
        // ベレー帽
        ell(ctx, 0, -97, 18, 8, '#5b7cff', X.OUT, 1.2, -0.14);
        ell(ctx, 0, -99, 14, 5, '#8fa6ff', null, 0, -0.14);
        ell(ctx, 12, -104, 2.2, 2.6, '#1d2140', X.OUT, 0.7);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.6);
        // 大きな筆
        rr(ctx, -20, -2.5, 46, 5, 2.4, '#1d2140', X.OUT, 1.1);
        rr(ctx, -20, -2.5, 9, 5, 2.4, '#5b7cff', X.OUT, 0.8);
        ctx.beginPath(); ctx.moveTo(26, -5);
        ctx.quadraticCurveTo(46, -8, 56, 2);
        ctx.quadraticCurveTo(42, 9, 26, 5); ctx.closePath();
        ctx.fillStyle = '#12162e'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.1; ctx.stroke();
        ell(ctx, 52, 4, 3, 2.4, '#8fa6ff');
        ctx.restore();
      },
      front: function (ctx, X) {
        // 滴る墨
        const dx = X.HH[0] + 30, dy = X.HH[1] + 16 + Math.sin(X.t * 5) * 3;
        ell(ctx, dx, dy, 2.8, 4.2, 'rgba(18,22,46,0.85)');
        ell(ctx, dx + 10, dy + 10, 1.8, 2.6, 'rgba(18,22,46,0.7)');
      }
    });
  }

  function drawIris(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // 虹色の光輪とプリズム結晶
        ctx.save(); ctx.translate(0, -70); ctx.rotate(Math.sin(X.t * 1.6) * 0.12);
        for (let i = 0; i < 7; i++) {
          const a = i * TAU / 7 + X.t * 0.25;
          ell(ctx, Math.cos(a) * 30, Math.sin(a) * 10 - 8, 4, 2.2, ['#ff8fd6', '#ffb38f', '#ffe36e', '#9ff5a8', '#8fd6ff', '#b3a2ff', '#ff9fd8'][i], null, 0, a);
        }
        ctx.restore();
        // 背中のプリズム
        poly(ctx, [[-22, -66], [-10, -58], [-20, -46], [-30, -54]], 'rgba(159,232,255,0.55)', 'rgba(255,255,255,0.8)', 1.1);
      },
      hairBack: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-9, -84);
        ctx.bezierCurveTo(-34, -78, -42 - X.sway, -42, -28 - X.sway * 0.5, -10);
        ctx.quadraticCurveTo(-16, -30, -8, -58); ctx.closePath();
        const g = ctx.createLinearGradient(-38, -80, -10, -20);
        g.addColorStop(0, '#ff8fd6'); g.addColorStop(0.5, '#b3a2ff'); g.addColorStop(1, '#8fd6ff');
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirtColor: '#b06ad8', hem: '#ffe9a0', topColor: '#fff0fb', cuff: '#ff8fd6', legs: '#f2e8ff', boots: '#6a3d9e', sleeve: '#c98bff',
      hair: function (ctx, X) {
        const g = ctx.createLinearGradient(-14, -98, 20, -72);
        g.addColorStop(0, '#ff8fd6'); g.addColorStop(0.5, '#c9a8ff'); g.addColorStop(1, '#8fd6ff');
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -95, -2, -101, 8, -100);
        ctx.bezierCurveTo(21, -98, 24, -85, 19, -73);
        ctx.quadraticCurveTo(14, -83, 6, -85);
        ctx.lineTo(1, -76); ctx.lineTo(-5, -86);
        ctx.quadraticCurveTo(-11, -80, -15, -75); ctx.closePath();
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        star(ctx, 14, -88, 4, 1.7, 4, '#fff6c2', X.OUT, 0.6, 0.3);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.5 - 0.15);
        rr(ctx, -14, -2.2, 34, 4.4, 2.2, '#6a3d9e', X.OUT, 1.1);
        // プリズムの杖先
        poly(ctx, [[18, -10], [36, -16], [44, 0], [36, 16], [18, 10]], 'rgba(255,240,251,0.85)', X.OUT, 1.2);
        poly(ctx, [[18, -10], [36, -16], [44, 0], [30, 2]], 'rgba(255,143,214,0.65)');
        poly(ctx, [[18, 10], [36, 16], [44, 0], [30, 2]], 'rgba(143,214,255,0.65)');
        star(ctx, 31, 0, 5, 2, 4, '#ffe9a0', X.OUT, 0.6, X.t * 0.6);
        ctx.restore();
      },
      front: function (ctx, X) {
        for (let i = 0; i < 3; i++) {
          const a = X.t * 2 + i * 2.1;
          star(ctx, X.HH[0] + 30 + Math.cos(a) * 12, X.HH[1] - 22 + Math.sin(a) * 8, 3, 1.2, 4, '#ffffff', null, 0, a);
        }
      }
    });
  }

  function drawHanabi(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      hairBack: function (ctx, X) {
        // 左右に跳ねるツインテール
        for (const s of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(s * 9, -86);
          ctx.quadraticCurveTo(s * 32, -92 + X.sway * 0.5, s * 36, -58 + X.sway);
          ctx.quadraticCurveTo(s * 24, -64, s * 14, -74); ctx.closePath();
          ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
          curve(ctx, [s * 13, -83, s * 25, -84 + X.sway * 0.4, s * 31, -72 + X.sway * 0.7, s * 33, -62 + X.sway], X.c.hair2, 1.8);
        }
      },
      skirtColor: '#ff9d5c', hem: '#ffe36e', topColor: '#fff3dd', cuff: '#2a1a4a', legs: '#ffe5cf', boots: '#2a1a4a',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -96, -2, -102, 8, -101);
        ctx.bezierCurveTo(21, -98, 24, -85, 19, -73);
        ctx.quadraticCurveTo(14, -83, 6, -85);
        ctx.lineTo(0, -74); ctx.lineTo(-6, -86);
        ctx.quadraticCurveTo(-11, -81, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        curve(ctx, [-10, -89, -3, -96, 6, -95, 13, -88], X.c.hair2, 2.2);
      },
      hat: function (ctx, X) {
        // 花火の鉢巻
        rr(ctx, -14, -90, 31, 5, 2.5, '#ffe36e', X.OUT, 0.9);
        ell(ctx, 16, -88, 3.2, 3.2, '#ff5c6c', X.OUT, 0.7);
        poly(ctx, [[-14, -88], [-26, -96 + X.sway * 0.4], [-24, -82]], '#ffe36e', X.OUT, 0.8);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.3);
        // 花火の筒
        rr(ctx, -10, -5, 34, 10, 3, '#2a1a4a', X.OUT, 1.2);
        rr(ctx, -10, -5, 8, 10, 3, '#ffe36e', X.OUT, 0.9);
        rr(ctx, 15, -5, 9, 10, 2, '#ff5c6c', X.OUT, 0.9);
        // 導火線の火花
        curve(ctx, [24, 0, 32, -4, 36, -10, 40, -16], '#ffe36e', 2.0);
        star(ctx, 42, -19, 5.5, 2.2, 6, '#ffe36e', X.OUT, 0.7, X.t * 4);
        star(ctx, 42, -19, 3, 1.2, 6, '#ffffff', null, 0, X.t * 4);
        ctx.restore();
      },
      front: function (ctx, X) {
        // 散る火花
        for (let i = 0; i < 4; i++) {
          const a = X.t * 3 + i * 1.6;
          ell(ctx, 50 + Math.cos(a) * 12, -36 + Math.sin(a) * 10, 2.2, 2.2, i % 2 ? '#ff8a3d' : '#ffe36e');
        }
      }
    });
  }

  function drawNene(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      expr: 'calm',
      back: function (ctx, X) {
        // 漂う泡の後光
        for (let i = 0; i < 5; i++) {
          const a = X.t * 1.1 + i * 1.7;
          const r = 3 + (i % 3) * 2.2;
          ell(ctx, Math.cos(a) * 30, -64 + Math.sin(a) * 22, r, r, 'rgba(168,240,255,0.22)', 'rgba(168,240,255,0.75)', 1.0);
        }
      },
      hairBack: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-8, -84);
        ctx.bezierCurveTo(-30, -78, -36 - X.sway, -46, -26 - X.sway * 0.4, -16);
        ctx.quadraticCurveTo(-14, -34, -8, -58); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirt: function (ctx, X) {
        // 泡のように丸いドレス
        ctx.beginPath(); ctx.moveTo(-11, -45); ctx.lineTo(11, -45);
        ctx.bezierCurveTo(28, -34, 26, -8, 6, -8);
        ctx.bezierCurveTo(-16, -6, -28, -22, -22, -34);
        ctx.quadraticCurveTo(-17, -42, -11, -45); ctx.closePath();
        ctx.fillStyle = 'rgba(127,227,255,0.72)'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
        ell(ctx, -8, -24, 4, 3, 'rgba(255,255,255,0.7)');
        ell(ctx, 9, -18, 3, 2.2, 'rgba(255,255,255,0.6)');
        ctx.beginPath(); ctx.moveTo(-20, -22); ctx.quadraticCurveTo(2, -12, 21, -22);
        ctx.strokeStyle = '#ffc2e8'; ctx.lineWidth = 2.2; ctx.stroke();
      },
      topColor: '#eefcff', cuff: '#7fe3ff', legs: '#eafcff', boots: '#5a9ec8', sleeve: 'rgba(168,240,255,0.8)',
      hair: function (ctx, X) {
        ell(ctx, -8, -93, 7, 6, X.c.hair, X.OUT, 1.2);
        ell(ctx, 13, -93, 7, 6, X.c.hair, X.OUT, 1.2);
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -95, -2, -101, 8, -100);
        ctx.bezierCurveTo(21, -98, 24, -85, 19, -73);
        ctx.quadraticCurveTo(13, -83, 5, -85);
        ctx.lineTo(0, -76); ctx.lineTo(-6, -86);
        ctx.quadraticCurveTo(-11, -81, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        curve(ctx, [8, -92, 13, -96, 17, -91, 17, -84], X.c.hair2, 2.0);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.4);
        // しゃぼん玉の輪
        ctx.strokeStyle = '#ffc2e8'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(26, -2, 10, 0, TAU); ctx.stroke();
        ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.arc(26, -2, 11.6, 0, TAU); ctx.stroke();
        rr(ctx, -10, -2, 26, 4, 2, '#5a9ec8', X.OUT, 1.0);
        ctx.restore();
      },
      front: function (ctx, X) {
        const bx = X.HH[0] + 30 + Math.sin(X.t * 2) * 4, by = X.HH[1] - 24 - (X.t * 10) % 18;
        ell(ctx, bx, by, 6.5, 6.5, 'rgba(168,240,255,0.28)', 'rgba(168,240,255,0.85)', 1.1);
        ell(ctx, bx - 2.2, by - 2.2, 1.8, 1.4, 'rgba(255,255,255,0.85)');
      }
    });
  }

  H.register('mitsuba', drawMitsuba);
  H.register('rei', drawRei);
  H.register('kagerou', drawKagerou);
  H.register('kuroha', drawKuroha);
  H.register('rouge', drawRouge);
  H.register('meru', drawMeru);
  H.register('sumire', drawSumire);
  H.register('iris', drawIris);
  H.register('hanabi', drawHanabi);
  H.register('nene', drawNene);
})(typeof window !== 'undefined' ? window : globalThis);
