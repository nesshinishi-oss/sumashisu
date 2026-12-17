/* =========================================================
 *  スマッシュシスターズ — sprites5.js
 *  ルミナ／ノクス／フローラ／アーチェ の描画
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const H = SS.SpriteHelpers;
  const ell = H.ell, rr = H.rr, poly = H.poly, limb = H.limb, star = H.star, curve = H.curve, TAU = H.TAU;

  /* =========================================================
   *  ルミナ — 光の守護騎士（レイピア＋聖盾）
   * ========================================================= */
  function drawLumina(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 2.9) * 3 + (P.pose === 'run' ? 7 : 0) + (P.pose === 'jump' ? 7 : 0) + (P.pose === 'rise' ? 4 : 0) + (P.pose === 'dash' ? 10 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(44,36,96,0.78)';
    const GOLD = c.main, AQUA = c.sub;

    // 白いマント（後ろ）
    ctx.beginPath();
    ctx.moveTo(-11, -63);
    ctx.bezierCurveTo(-26, -56 + sway * 0.3, -34 - sway, -38 + sway * 0.5, -36 - sway * 1.2, -18 + sway * 0.6);
    ctx.bezierCurveTo(-24, -12, -12, -16, -2, -20);
    ctx.lineTo(-2, -58);
    ctx.closePath();
    const cg = ctx.createLinearGradient(-30, -60, -4, -16);
    cg.addColorStop(0, '#fffdf2'); cg.addColorStop(0.6, '#f1e6ff'); cg.addColorStop(1, '#c9b8f5');
    ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-34 - sway * 1.1, -20 + sway * 0.6); ctx.bezierCurveTo(-24, -15, -12, -19, -3, -23); ctx.stroke();
    // マントの十字紋
    ctx.strokeStyle = AQUA; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-21, -44); ctx.lineTo(-21, -30); ctx.moveTo(-28, -37); ctx.lineTo(-14, -37); ctx.stroke();

    // 長い金髪（後ろ）
    ctx.beginPath();
    ctx.moveTo(-3, -92);
    ctx.bezierCurveTo(-22, -92, -27, -72, -26 - sway * 0.4, -44 + sway * 0.4);
    ctx.bezierCurveTo(-30 - sway * 0.6, -34 + sway * 0.5, -24 - sway * 0.5, -24 + sway * 0.4, -18 - sway * 0.4, -20 + sway * 0.4);
    ctx.quadraticCurveTo(-14, -42, -8, -58);
    ctx.closePath();
    const hg = ctx.createLinearGradient(-26, -88, -6, -22);
    hg.addColorStop(0, '#fffbe8'); hg.addColorStop(0.5, c.hair); hg.addColorStop(1, '#d9a84a');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    curve(ctx, [-14, -86, -21, -72, -22 - sway * 0.3, -50 + sway * 0.4, -20 - sway * 0.5, -30 + sway * 0.4], '#ffffff', 2.0);

    // 脚（白銀のグリーヴ）
    H.drawLegs(ctx, c, P, o, '#f7f3ff', GOLD, AQUA, '#8a6a2a');

    // 聖騎士のスカートアーマー
    ctx.beginPath();
    ctx.moveTo(-10, -45); ctx.lineTo(10, -45);
    ctx.lineTo(19, -24); ctx.lineTo(8, -21); ctx.lineTo(0, -25); ctx.lineTo(-8, -21); ctx.lineTo(-19, -24);
    ctx.closePath();
    ctx.fillStyle = '#fffdf4'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-17, -25); ctx.lineTo(-8, -22); ctx.lineTo(0, -26); ctx.lineTo(8, -22); ctx.lineTo(17, -25); ctx.stroke();
    // 前垂れ（タバード）
    poly(ctx, [[-5, -45], [4, -45], [3, -14], [0, -9], [-3, -14]], AQUA, OUTL, 1.0);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-2, -30); ctx.lineTo(1.5, -30); ctx.moveTo(-0.3, -34); ctx.lineTo(0, -24); ctx.stroke();
    star(ctx, 0, -18, 3.2, 1.3, 4, '#ffffff', OUTL, 0.6, 0.3);

    // 胴（白銀の胸甲＋金の十字）
    ctx.beginPath();
    ctx.moveTo(-12, -63); ctx.quadraticCurveTo(0, -68, 12, -63);
    ctx.lineTo(9, -45); ctx.lineTo(-9, -45); ctx.closePath();
    const bg = ctx.createLinearGradient(-10, -64, 10, -46);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.6, '#fff3cf'); bg.addColorStop(1, '#e3c376');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    // 胸当ての十字
    ctx.strokeStyle = AQUA; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(1, -60); ctx.lineTo(1, -48); ctx.moveTo(-4.5, -55); ctx.lineTo(6.5, -55); ctx.stroke();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(1, -55, 2.3, 0, TAU); ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 0.7; ctx.stroke();
    // 腰のベルト
    rr(ctx, -10.5, -47.2, 21, 5.2, 2.2, AQUA, OUTL, 1.0);
    ell(ctx, 0.5, -44.6, 2.8, 2.8, GOLD, OUTL, 0.8);

    // 後ろ腕（聖盾を構える）
    limb(ctx, [[-10, -59], [(-10 + B[0]) / 2 - 2, (-59 + B[1]) / 2], B], 5.4, c.skin, OUTL);
    limb(ctx, [[(-10 + B[0]) / 2 - 1, (-59 + B[1]) / 2], B], 6.2, GOLD, OUTL);
    // 聖盾（大）
    ctx.save();
    ctx.translate(B[0] - 4, B[1] + 2); ctx.rotate(0.08);
    const sg = ctx.createLinearGradient(-20, -22, 18, 24);
    sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.45, '#dff4ff'); sg.addColorStop(1, '#8fc7ff');
    ell(ctx, 0, 0, 21, 25, sg, OUTL, 1.5);
    ell(ctx, 0, 0, 21, 25, 'rgba(0,0,0,0)', GOLD, 3.4);
    ell(ctx, 0, 0, 21, 25, 'rgba(0,0,0,0)', OUTL, 0.8);
    ell(ctx, 0, 0, 14.5, 18, 'rgba(255,255,255,0)', 'rgba(255,255,255,0.8)', 1.2);
    // 盾の紋章（光の星）
    star(ctx, 0, 0, 9.5, 4.2, 8, GOLD, OUTL, 0.9, t * 0.3);
    ell(ctx, 0, 0, 3.4, 3.4, '#ffffff', OUTL, 0.7);
    // 盾の光沢
    curve(ctx, [-13, -12, -8, -19, 0, -21, 8, -18], 'rgba(255,255,255,0.85)', 2.2);
    ctx.restore();
    ell(ctx, B[0], B[1], 3.4, 3.2, c.skin, OUTL, 0.9);

    // 頭
    ell(ctx, 2, -77, 14.8, 14.2, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#f0a800', dark: '#7e5200', expr: o.expr || 'calm', brow: '#b8943e' }, P, o);
    // 前髪（清楚なストレート）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-16, -93, -4, -98, 6, -97);
    ctx.bezierCurveTo(17, -96, 22, -86, 19, -73);
    ctx.quadraticCurveTo(15, -81, 9, -85);
    ctx.quadraticCurveTo(3, -80, -3, -84);
    ctx.quadraticCurveTo(-8, -80, -13, -73);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-8, -89, -2, -95, 6, -95, 13, -89], '#ffffff', 2.0);
    // 長いサイドロック
    for (let s = -1; s <= 1; s += 2) {
      const sx = s < 0 ? -12 : 16;
      ctx.beginPath();
      ctx.moveTo(sx, -80);
      ctx.bezierCurveTo(sx + s * 7, -68, sx + s * 5, -50 + sway * 0.2, sx + s * 1, -40 + sway * 0.3);
      ctx.quadraticCurveTo(sx - s * 4, -56, sx - s * 5, -76);
      ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.stroke();
      ell(ctx, sx + s * 2, -64, 2.0, 2.6, GOLD, OUTL, 0.6);
    }
    // 金色のティアラ
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -86); ctx.quadraticCurveTo(2, -91, 13, -86); ctx.stroke();
    poly(ctx, [[0, -91], [4, -100], [7, -91]], AQUA, OUTL, 0.9);
    ell(ctx, 4, -92, 2.0, 2.0, '#ffffff', OUTL, 0.6);

    // レイピア
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    rr(ctx, -12, -2.0, 14, 4.0, 2.0, '#3b2f74', OUTL, 1.0);
    ell(ctx, -12, 0, 2.6, 3.6, GOLD, OUTL, 0.9);
    // カップガード
    ctx.beginPath(); ctx.arc(5, 0, 8.5, Math.PI * 0.5, Math.PI * 1.5); ctx.quadraticCurveTo(12, 4, 10, 8);
    ctx.quadraticCurveTo(14, 0, 10, -8); ctx.closePath();
    const gg = ctx.createLinearGradient(0, -8, 14, 8);
    gg.addColorStop(0, '#fff4c4'); gg.addColorStop(0.5, GOLD); gg.addColorStop(1, '#b88a2e');
    ctx.fillStyle = gg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.0; ctx.stroke();
    // 細剣の刃
    ctx.beginPath();
    ctx.moveTo(7, -2.6); ctx.lineTo(64, -1.2); ctx.lineTo(72, 0); ctx.lineTo(64, 1.2); ctx.lineTo(7, 2.6); ctx.closePath();
    const rg = ctx.createLinearGradient(8, 0, 72, 0);
    rg.addColorStop(0, '#e8f6ff'); rg.addColorStop(0.5, '#ffffff'); rg.addColorStop(1, '#9fe8ff');
    ctx.fillStyle = rg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.0; ctx.beginPath(); ctx.moveTo(12, -1.0); ctx.lineTo(60, -0.5); ctx.stroke();
    // 鞘の光
    if (P.pose === 'thrust' || P.pose === 'slash' || P.pose === 'cast' || P.pose === 'rise') {
      star(ctx, 66, 0, 4.5, 1.8, 4, '#ffffff', null, 0, t * 3);
    }
    ctx.restore();

    // 前腕（白銀の籠手）
    limb(ctx, [[10, -58], [(10 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 5.4, c.skin, OUTL);
    limb(ctx, [[(10 + HH[0]) / 2 + 1, (-58 + HH[1]) / 2], HH], 6.6, '#fff7dd', OUTL);
    ell(ctx, HH[0], HH[1], 3.5, 3.3, GOLD, OUTL, 0.9);
    // 肩当て
    ell(ctx, 10, -60, 7.6, 6.0, GOLD, OUTL, 1.2);
    ell(ctx, 10, -61.5, 4.8, 3.0, '#fff9e0', null, 0);

    // 聖光の粒
    if (P.pose === 'cast' || P.pose === 'burst' || P.pose === 'rise') {
      for (let i = 0; i < 4; i++) {
        const a = t * 2.0 + i * 1.57;
        star(ctx, 22 * 0 + Math.cos(a) * 26 + 6, -56 + Math.sin(a) * 22, 3.4, 1.4, 4, i % 2 ? '#ffffff' : GOLD, null, 0, a);
      }
    }
  }
  H.register('lumina', drawLumina);

  /* =========================================================
   *  ノクス — 影渡りの忍（鎖鎌＋手裏剣）
   * ========================================================= */
  function drawNox(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 3.6) * 4 + (P.pose === 'run' ? 9 : 0) + (P.pose === 'jump' ? 8 : 0) + (P.pose === 'rise' ? 5 : 0) + (P.pose === 'dash' ? 14 : 0) + (P.pose === 'hit' ? 6 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(14,8,38,0.85)';
    const DARK = '#201a4a', ACC = c.main;

    // たなびく長いマフラー（後ろ・2本）
    ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      const off = k * 9, ph = k * 1.6;
      ctx.beginPath();
      ctx.moveTo(-7, -62 + off * 0.2);
      ctx.bezierCurveTo(-24, -60 + sway * 0.4 + off, -42 - sway * 1.1, -54 + sway * 0.5 - off, -62 - sway * 1.6, -44 + sway * 0.7 + off * 0.6);
      ctx.strokeStyle = OUTL; ctx.lineWidth = 9.5; ctx.stroke();
      ctx.strokeStyle = k === 0 ? c.sub : c.main; ctx.lineWidth = 6.5; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-10, -62 + off * 0.2); ctx.bezierCurveTo(-26, -58 + sway * 0.4 + off, -40 - sway, -52 + sway * 0.5 - off, -58 - sway * 1.5, -44 + sway * 0.7 + off * 0.6); ctx.stroke();
      // 末端の切れ込み
      poly(ctx, [[-60 - sway * 1.6, -44 + sway * 0.7 + off * 0.6], [-72 - sway * 1.7, -48 + sway * 0.7 + off * 0.6], [-68 - sway * 1.7, -40 + sway * 0.7 + off * 0.6]], k === 0 ? c.sub : c.main, OUTL, 0.8);
    }

    // 脚（忍者装束＋布ブーツ）
    H.drawLegs(ctx, c, P, o, DARK, '#151036', ACC, '#ff5c9e');

    // 忍装束の腰（前垂れ）
    ctx.beginPath();
    ctx.moveTo(-10, -45); ctx.lineTo(10, -45); ctx.lineTo(13, -28); ctx.lineTo(3, -24); ctx.lineTo(0, -29); ctx.lineTo(-3, -24); ctx.lineTo(-13, -28);
    ctx.closePath(); ctx.fillStyle = DARK; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = ACC; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-11, -30); ctx.lineTo(-3, -27); ctx.moveTo(11, -30); ctx.lineTo(3, -27); ctx.stroke();
    // マフラーの結び目
    ell(ctx, -4, -63, 6.5, 4.6, c.sub, OUTL, 1.1, -0.3);
    ell(ctx, -2, -63, 2.4, 2.2, ACC, OUTL, 0.7);

    // 胴（黒装束＋クロスストラップ）
    ctx.beginPath();
    ctx.moveTo(-10, -62); ctx.quadraticCurveTo(0, -66, 10, -62);
    ctx.lineTo(9, -45); ctx.lineTo(-9, -45); ctx.closePath();
    const bg = ctx.createLinearGradient(-8, -62, 8, -45);
    bg.addColorStop(0, '#2e2766'); bg.addColorStop(1, '#171238');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // クロスストラップ
    ctx.strokeStyle = ACC; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -61); ctx.lineTo(7, -47); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -61); ctx.lineTo(-7, -47); ctx.stroke();
    ell(ctx, 0.5, -54, 2.6, 2.6, c.sub, OUTL, 0.8);
    // 金具のベルト
    rr(ctx, -10, -47, 20, 4.6, 2.0, '#151036', OUTL, 0.9);
    // 手裏剣ホルダー
    star(ctx, -7, -43, 3.4, 1.4, 4, c.sub, OUTL, 0.6, 0.4);
    star(ctx, 8, -42, 3.0, 1.2, 4, c.sub, OUTL, 0.6, 0.8);

    // 後ろ腕
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 5.0, DARK, OUTL);
    ell(ctx, B[0], B[1], 3.2, 3.2, DARK, OUTL, 0.9);
    // 後ろ手の手裏剣
    star(ctx, B[0] - 1, B[1] - 1, 6.5, 2.8, 4, c.sub, OUTL, 0.9, t * 4 + 0.5);
    ell(ctx, B[0] - 1, B[1] - 1, 1.8, 1.8, ACC, OUTL, 0.5);

    // 頭（フード被り＋マスク）
    // フードのとがり
    ctx.beginPath();
    ctx.moveTo(-13, -80);
    ctx.quadraticCurveTo(-26, -88, -30 - sway * 0.4, -70 + sway * 0.4);
    ctx.quadraticCurveTo(-22, -74, -12, -68);
    ctx.closePath(); ctx.fillStyle = DARK; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // フード本体
    ctx.beginPath();
    ctx.moveTo(-15, -74);
    ctx.bezierCurveTo(-18, -92, -6, -100, 6, -99);
    ctx.bezierCurveTo(19, -98, 25, -86, 21, -67);
    ctx.quadraticCurveTo(15, -60, 8, -62);
    ctx.quadraticCurveTo(-6, -60, -13, -67);
    ctx.closePath();
    const hg = ctx.createLinearGradient(-12, -98, 18, -62);
    hg.addColorStop(0, '#3c3182'); hg.addColorStop(0.55, '#241d58'); hg.addColorStop(1, '#151036');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = ACC; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-14, -74); ctx.quadraticCurveTo(2, -84, 22, -68); ctx.stroke();

    // 顔（マスクで下半分を覆う）
    ell(ctx, 3, -75, 12.6, 12.4, c.skin, OUTL, 1.2);
    // マスク
    ctx.beginPath();
    ctx.moveTo(-8.5, -72);
    ctx.quadraticCurveTo(3, -69, 15.5, -72.5);
    ctx.quadraticCurveTo(15.5, -61.5, 5, -60);
    ctx.quadraticCurveTo(-5, -61, -8.5, -72);
    ctx.closePath();
    ctx.fillStyle = '#1d1748'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.strokeStyle = c.sub; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-5, -68); ctx.quadraticCurveTo(3, -65.5, 12.5, -68.5); ctx.stroke();
    // 目（挑むような切れ長）
    H.drawEye(ctx, 2, -76.5, '#ff5c9e', '#7a1848', false, true);
    H.drawEye(ctx, 10.5, -76.5, '#ff5c9e', '#7a1848', false, false);
    // フードの影
    ctx.strokeStyle = OUTL; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-6, -85); ctx.quadraticCurveTo(4, -80, 16, -85); ctx.stroke();

    // 鎖鎌
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    // 柄
    rr(ctx, -14, -2.4, 22, 4.8, 2.0, '#2c255e', OUTL, 1.1);
    rr(ctx, -14, -2.4, 7, 4.8, 2.2, ACC, OUTL, 0.8);
    // 刃
    ctx.beginPath();
    ctx.moveTo(6, -3.4);
    ctx.quadraticCurveTo(26, -24, 50, -22);
    ctx.quadraticCurveTo(36, -12, 30, 2);
    ctx.quadraticCurveTo(20, -3, 6, 3.4);
    ctx.closePath();
    const kg = ctx.createLinearGradient(8, -20, 48, 2);
    kg.addColorStop(0, '#ffffff'); kg.addColorStop(0.5, '#cfd6ff'); kg.addColorStop(1, '#7c8cff');
    ctx.fillStyle = kg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(12, -5); ctx.quadraticCurveTo(27, -19, 44, -19); ctx.stroke();
    // 鎖（揺れる）
    ctx.strokeStyle = OUTL; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-13, 1); ctx.quadraticCurveTo(-26, 10 + Math.sin(t * 6) * 3, -36, 16 + Math.sin(t * 6 + 1) * 4); ctx.stroke();
    ctx.strokeStyle = c.sub; ctx.lineWidth = 1.6; ctx.setLineDash([3.2, 2.6]);
    ctx.beginPath(); ctx.moveTo(-13, 1); ctx.quadraticCurveTo(-26, 10 + Math.sin(t * 6) * 3, -36, 16 + Math.sin(t * 6 + 1) * 4); ctx.stroke();
    ctx.setLineDash([]);
    // 分銅
    ell(ctx, -37, 17 + Math.sin(t * 6 + 1) * 4, 4.5, 6.5, '#3a327a', OUTL, 1.0, 0.4);
    ctx.restore();

    // 前腕（籠手）
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 5.0, DARK, OUTL);
    limb(ctx, [[(9 + HH[0]) / 2 + 1, (-58 + HH[1]) / 2], HH], 6.0, '#241d58', OUTL);
    ell(ctx, HH[0], HH[1], 3.4, 3.2, DARK, OUTL, 0.9);
    // 肩の紫布
    poly(ctx, [[5, -63], [15, -63], [18, -54], [11, -51], [6, -56]], ACC, OUTL, 1.1);
    if (P.pose === 'cast' || P.pose === 'burst') {
      for (let i = 0; i < 3; i++) {
        const a = t * 3 + i * 2.1;
        star(ctx, 26 + Math.cos(a) * 14, -54 + Math.sin(a) * 12, 3.2, 1.3, 4, i % 2 ? c.sub : '#ffffff', null, 0, a);
      }
    }
  }
  H.register('nox', drawNox);

  /* =========================================================
   *  フローラ — 花園の収穫者（花の大鎌）
   * ========================================================= */
  function drawFlower(ctx, x, y, r, col, center, rot) {
    for (let i = 0; i < 5; i++) {
      const a = (rot || 0) + i * TAU / 5;
      ell(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.56, r * 0.44, col, 'rgba(90,28,70,0.6)', 0.8, a);
    }
    ell(ctx, x, y, r * 0.36, r * 0.36, center, 'rgba(90,28,70,0.6)', 0.7);
  }

  function drawFlora(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 2.7) * 3.6 + (P.pose === 'run' ? 7 : 0) + (P.pose === 'jump' ? 9 : 0) + (P.pose === 'rise' ? 5 : 0) + (P.pose === 'dash' ? 12 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(78,26,66,0.76)';
    const GREEN = '#6fbf5e', PINK = c.main;

    // 蔦の後ろ髪（流れるツル＋花）
    for (let k = 0; k < 3; k++) {
      const ph = k * 1.9, off = k * 5;
      ctx.beginPath();
      ctx.moveTo(-4, -88 + off * 0.4);
      ctx.bezierCurveTo(-24 - off * 0.4, -84 + off * 0.3, -36 - sway * 0.6, -60 + sway * 0.4 + off * 0.4, -44 - sway * 1.1 - off * 0.5, -30 + sway * 0.6 + off * 0.5);
      ctx.strokeStyle = OUTL; ctx.lineWidth = 7.6 - k; ctx.stroke();
      ctx.strokeStyle = k === 1 ? c.hair : (k === 0 ? c.hair2 : '#4a9c58'); ctx.lineWidth = 5.0 - k * 0.6; ctx.stroke();
      // 葉
      const lx = -36 - sway * 0.9 - off * 0.4, ly = -46 + sway * 0.5 + off * 0.4;
      ell(ctx, lx - 4, ly, 7.0, 3.2, k === 0 ? '#8fd67e' : GREEN, OUTL, 0.9, -0.7 + k * 0.3);
      ell(ctx, lx + 2, ly - 9, 5.6, 2.8, '#a6e58e', OUTL, 0.8, 0.5);
    }
    drawFlower(ctx, -42 - sway * 1.0, -32 + sway * 0.6, 6.2, '#ffd1e6', c.sub, t * 0.4);
    drawFlower(ctx, -31 - sway * 0.6, -58 + sway * 0.4, 5.0, '#fff1f8', c.sub, -t * 0.3);
    // 長いピンクの後ろ髪
    ctx.beginPath();
    ctx.moveTo(-2, -92);
    ctx.bezierCurveTo(-22, -92, -30, -74, -29 - sway * 0.4, -48 + sway * 0.4);
    ctx.quadraticCurveTo(-24, -34 + sway * 0.4, -14, -30 + sway * 0.4);
    ctx.quadraticCurveTo(-16, -48, -8, -62);
    ctx.closePath();
    const hg = ctx.createLinearGradient(-28, -88, -6, -32);
    hg.addColorStop(0, '#ffc0dd'); hg.addColorStop(0.5, c.hair); hg.addColorStop(1, '#e8568c');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    curve(ctx, [-12, -86, -21, -74, -23 - sway * 0.3, -54 + sway * 0.4, -20 - sway * 0.3, -40 + sway * 0.4], '#ffd9ea', 2.1);

    // 脚（花のブーツ）
    H.drawLegs(ctx, c, P, o, '#ffe8ee', '#c2477c', c.sub, '#5f8f46');
    // 脚に巻きつくツル
    ctx.strokeStyle = GREEN; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-7, -30); ctx.quadraticCurveTo(-11, -22, -5, -14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(7, -29); ctx.quadraticCurveTo(11, -21, 6, -13); ctx.stroke();

    // 花びらのスカート（重ね花びら）
    for (let layer = 0; layer < 2; layer++) {
      const n = layer === 0 ? 5 : 4, baseR = layer === 0 ? 21 : 15;
      for (let i = 0; i < n; i++) {
        const a = Math.PI + i * Math.PI / (n - 1);
        const px = Math.cos(a) * baseR * 0.82 + (layer === 1 ? 2 : 0);
        const py = -32 + Math.sin(a) * baseR * 0.70;
        ell(ctx, px, py, 10.5 - layer * 1.5, 12.5 - layer * 1.5, layer === 0 ? PINK : '#ffa8cb', OUTL, 1.2, a + Math.PI / 2);
        if (layer === 0) curve(ctx, [px * 0.7, py + 3, px * 0.8, py + 8, px, py + 11, px + 3, py + 9], '#ffdcec', 1.2);
      }
    }
    ell(ctx, 0, -34, 13.5, 11.5, c.sub, OUTL, 1.2);
    // 花びらの裾
    for (let i = 0; i < 3; i++) {
      const px = -12 + i * 12;
      poly(ctx, [[px, -22], [px + 5, -12], [px + 10, -22]], i % 2 ? '#ffd1e6' : PINK, OUTL, 0.9);
    }

    // 胴（緑のリーフボディス）
    ctx.beginPath();
    ctx.moveTo(-10, -62); ctx.quadraticCurveTo(0, -66, 10, -62);
    ctx.lineTo(9, -43); ctx.lineTo(-9, -43); ctx.closePath();
    const bg = ctx.createLinearGradient(-8, -63, 8, -43);
    bg.addColorStop(0, '#9fe08c'); bg.addColorStop(0.5, GREEN); bg.addColorStop(1, '#3f7f48');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 葉の襟
    poly(ctx, [[-12, -63], [-4, -55], [0, -61], [4, -55], [12, -63], [9, -66], [-9, -66]], c.sub, OUTL, 0.9);
    // ツルの帯
    ctx.strokeStyle = c.sub; ctx.lineWidth = 3.0; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, -47); ctx.quadraticCurveTo(0, -43, 10, -47); ctx.stroke();
    ctx.strokeStyle = '#3f7f48'; ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.moveTo(-10, -47); ctx.quadraticCurveTo(0, -43, 10, -47); ctx.stroke();
    drawFlower(ctx, 0, -45, 4.6, '#fff1f8', '#ffd166', 0.4);

    // 後ろ腕
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 5.2, c.skin, OUTL);
    ell(ctx, B[0], B[1], 3.2, 3.2, c.skin, OUTL, 0.9);
    drawFlower(ctx, B[0] - 3, B[1] - 5, 5.0, '#ffd1e6', '#ffd166', t * 0.5);

    // 頭
    ell(ctx, 2, -77, 14.8, 14.2, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#ff4f8f', dark: '#8a1e4c', expr: o.expr || 'smile', brow: '#a84470' }, P, o);
    // 前髪（ゆるふわウェーブ）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-16, -93, -5, -98, 7, -97);
    ctx.bezierCurveTo(18, -96, 22, -85, 19, -73);
    ctx.quadraticCurveTo(16, -81, 11, -84);
    ctx.quadraticCurveTo(7, -78, 2, -76);
    ctx.quadraticCurveTo(-1, -81, -6, -84);
    ctx.quadraticCurveTo(-8, -79, -13, -73);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-8, -89, -1, -95, 7, -95, 14, -88], '#ffe0ef', 2.1);
    // サイドの花飾り（大輪の花冠）
    drawFlower(ctx, -11, -87, 7.4, '#ff9cc4', '#ffd166', t * 0.2);
    drawFlower(ctx, 16, -87, 6.2, '#fff1f8', '#ffd166', -t * 0.25 + 0.5);
    drawFlower(ctx, 2, -94, 5.4, PINK, c.sub, t * 0.15 + 1.0);
    // リボン
    poly(ctx, [[-15, -84], [-23, -80], [-22, -88]], c.sub, OUTL, 0.8);

    // 大鎌（花の装飾）
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    // 長い柄（ツル巻き）
    const shaftG = ctx.createLinearGradient(0, -3, 0, 3);
    shaftG.addColorStop(0, '#9fd88d'); shaftG.addColorStop(0.5, '#5a9a52'); shaftG.addColorStop(1, '#2f5f35');
    rr(ctx, -44, -2.8, 132, 5.6, 2.6, shaftG, OUTL, 1.2);
    ctx.strokeStyle = c.sub; ctx.lineWidth = 1.8;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 22, -2.2); ctx.lineTo(-24 + i * 22, 2.2); ctx.stroke(); }
    // 根元の花
    drawFlower(ctx, 86, 4, 6.6, '#ffd1e6', '#ffd166', 0.4);
    // 大きな花びら型の鎌刃
    ctx.beginPath();
    ctx.moveTo(84, -6);
    ctx.bezierCurveTo(104, -46, 140, -50, 146, -26);
    ctx.bezierCurveTo(132, -38, 112, -26, 102, 8);
    ctx.quadraticCurveTo(92, 2, 84, -6);
    ctx.closePath();
    const bg2 = ctx.createLinearGradient(86, -40, 142, -4);
    bg2.addColorStop(0, '#fff5fa'); bg2.addColorStop(0.4, '#ffb7d5'); bg2.addColorStop(1, '#e84f88');
    ctx.fillStyle = bg2; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(92, -12); ctx.bezierCurveTo(108, -40, 132, -44, 142, -30); ctx.stroke();
    // 刃の葉脈
    ctx.strokeStyle = 'rgba(200,60,120,0.55)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(96, -10); ctx.quadraticCurveTo(112, -30, 132, -34); ctx.moveTo(98, -4); ctx.quadraticCurveTo(110, -18, 122, -22); ctx.stroke();
    ctx.restore();

    // 前腕（花の籠手）
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 5.2, c.skin, OUTL);
    ell(ctx, 10, -59, 6.4, 5.2, c.sub, OUTL, 1.1);
    ell(ctx, HH[0], HH[1], 3.4, 3.2, c.skin, OUTL, 0.9);
    drawFlower(ctx, 9, -63, 4.4, '#ffb7d5', '#ffd166', 0.2);

    // 舞う花びら
    if (P.pose === 'slash' || P.pose === 'spin' || P.pose === 'burst' || P.pose === 'cast' || P.pose === 'jump') {
      for (let i = 0; i < 4; i++) {
        const a = t * 2.4 + i * 1.6;
        const px = 22 + Math.cos(a) * 30, py = -46 + Math.sin(a * 1.3) * 26;
        ell(ctx, px, py, 4.2, 2.2, i % 2 ? '#ffb7d5' : '#fff1f8', 'rgba(200,70,130,0.5)', 0.7, a);
      }
    }
  }
  H.register('flora', drawFlora);

  /* =========================================================
   *  アーチェ — 月弓の狙撃手（月の大弓）
   * ========================================================= */
  function drawArcher(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 2.8) * 3 + (P.pose === 'run' ? 7 : 0) + (P.pose === 'jump' ? 7 : 0) + (P.pose === 'rise' ? 4 : 0) + (P.pose === 'dash' ? 10 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(18,22,66,0.8)';
    const NAVY = c.dark, MOON = c.sub, SKY = c.main;

    // 星降るマント（後ろ）
    ctx.beginPath();
    ctx.moveTo(-11, -62);
    ctx.quadraticCurveTo(-28, -52 + sway * 0.3, -34 - sway, -22 + sway * 0.5);
    ctx.quadraticCurveTo(-22, -14, -12, -16);
    ctx.quadraticCurveTo(-2, -12, 8, -22);
    ctx.lineTo(8, -60);
    ctx.closePath();
    const cg = ctx.createLinearGradient(-30, -60, 4, -14);
    cg.addColorStop(0, '#39459a'); cg.addColorStop(0.55, NAVY); cg.addColorStop(1, '#161c4e');
    ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    // 月と星の刺繍
    ctx.strokeStyle = MOON; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(-18, -40, 6.0, 0.5, Math.PI * 1.6); ctx.stroke();
    star(ctx, -24, -30, 2.6, 1.1, 4, '#fff3c2'); star(ctx, -10, -24, 2.2, 0.9, 4, SKY);
    ell(ctx, -20, -52, 1.5, 1.5, '#fff3c2'); ell(ctx, -28, -22, 1.3, 1.3, '#ffffff');

    // 長いストレートの後ろ髪
    ctx.beginPath();
    ctx.moveTo(-2, -93);
    ctx.bezierCurveTo(-24, -93, -30, -72, -28 - sway * 0.4, -42 + sway * 0.4);
    ctx.quadraticCurveTo(-26, -30 + sway * 0.4, -18, -28 + sway * 0.4);
    ctx.quadraticCurveTo(-18, -46, -10, -60);
    ctx.closePath();
    const hg = ctx.createLinearGradient(-28, -90, -4, -28);
    hg.addColorStop(0, '#8b9cff'); hg.addColorStop(0.45, c.hair); hg.addColorStop(1, '#2a357f');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    curve(ctx, [-13, -86, -22, -72, -24 - sway * 0.3, -50 + sway * 0.4, -21 - sway * 0.3, -36 + sway * 0.4], SKY, 2.0);
    // 星の髪飾り
    star(ctx, -22, -62 + sway * 0.2, 3.2, 1.4, 4, MOON, OUTL, 0.6, 0.4);

    // 矢筒（背中）
    ctx.save();
    ctx.translate(-13, -58); ctx.rotate(-0.42 + P.lean * 0.3);
    rr(ctx, -5.5, -16, 11, 30, 4.0, '#5a3a3a', OUTL, 1.1);
    rr(ctx, -6.5, -17, 13, 5.5, 2.2, MOON, OUTL, 0.9);
    ctx.strokeStyle = '#e8dcc8'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-3, -17); ctx.lineTo(-4, -27); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0.5, -29); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -17); ctx.lineTo(4, -26); ctx.stroke();
    poly(ctx, [[-4, -27], [-8, -31], [-3, -29]], SKY, OUTL, 0.6);
    poly(ctx, [[0.5, -29], [-3, -33], [2, -31]], MOON, OUTL, 0.6);
    poly(ctx, [[4, -26], [8, -30], [4, -28]], '#ffffff', OUTL, 0.6);
    ctx.restore();

    // 脚（紺のニーハイ＋月のブーツ）
    H.drawLegs(ctx, c, P, o, NAVY, SKY, MOON, '#1a2050');

    // アーチャーのチュニック（スリット入り）
    ctx.beginPath();
    ctx.moveTo(-10, -45); ctx.lineTo(10, -45);
    ctx.lineTo(18, -24); ctx.lineTo(8, -21); ctx.lineTo(2, -27); ctx.lineTo(0, -20); ctx.lineTo(-2, -27); ctx.lineTo(-8, -21); ctx.lineTo(-18, -24);
    ctx.closePath();
    ctx.fillStyle = NAVY; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    ctx.strokeStyle = MOON; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-16, -25); ctx.lineTo(-8, -23); ctx.moveTo(16, -25); ctx.lineTo(8, -23); ctx.stroke();
    // 前垂れ
    poly(ctx, [[-4, -44], [4, -44], [5, -20], [0, -13], [-5, -20]], SKY, OUTL, 0.9);
    star(ctx, 0, -24, 3.4, 1.4, 4, MOON, OUTL, 0.6, Math.PI / 4);

    // 胴（氷色のチュニック＋革ベルト）
    ctx.beginPath();
    ctx.moveTo(-11, -62); ctx.quadraticCurveTo(0, -66, 11, -62);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    const bg = ctx.createLinearGradient(-9, -63, 9, -45);
    bg.addColorStop(0, '#dfe9ff'); bg.addColorStop(0.5, SKY); bg.addColorStop(1, '#5c78d8');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    // 胸元の月紋
    ctx.strokeStyle = '#fff5c8'; ctx.lineWidth = 2.0; ctx.beginPath(); ctx.arc(1, -55, 3.6, 0.5, Math.PI * 1.6); ctx.stroke();
    // 肩から斜めのベルト
    ctx.strokeStyle = '#6b4a3a'; ctx.lineWidth = 3.0; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, -62); ctx.lineTo(8, -45); ctx.stroke();
    // 腰ベルトとポーチ
    rr(ctx, -10, -47.4, 20, 5.0, 2.0, '#6b4a3a', OUTL, 0.9);
    ell(ctx, 0.5, -44.9, 2.4, 2.4, MOON, OUTL, 0.7);
    rr(ctx, 6.5, -45.5, 6.0, 7.0, 1.8, '#8a6448', OUTL, 0.8);

    // 後ろ腕（弓を支える）
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 5.0, c.skin, OUTL);
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 1, (-58 + B[1]) / 2]], 5.8, SKY, OUTL);
    ell(ctx, B[0], B[1], 3.1, 3.1, c.skin, OUTL, 0.9);

    // 頭
    ell(ctx, 2, -77, 14.6, 14.0, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#ffd050', dark: '#8a5a00', expr: o.expr || 'calm', brow: '#39458a' }, P, o);
    // 前髪（流し分け）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-16, -93, -4, -98, 7, -97);
    ctx.bezierCurveTo(18, -96, 22, -85, 19, -72);
    ctx.bezierCurveTo(16, -81, 12, -85, 6, -86);
    ctx.bezierCurveTo(4, -80, 1, -77, -3, -75);
    ctx.bezierCurveTo(-4, -80, -7, -84, -11, -85);
    ctx.bezierCurveTo(-11, -80, -12, -77, -14, -72);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-7, -89, 0, -95, 8, -94, 14, -88], SKY, 2.1);
    // サイドの長い毛束
    ctx.beginPath(); ctx.moveTo(13, -80); ctx.quadraticCurveTo(22, -70, 19 - sway * 0.1, -48); ctx.quadraticCurveTo(14, -60, 9, -74); ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.stroke();
    // 三日月の髪飾り
    ctx.save();
    ctx.translate(15, -84); ctx.rotate(0.3);
    ctx.beginPath(); ctx.arc(0, 0, 6.4, -Math.PI * 0.72, Math.PI * 0.55);
    ctx.arc(2.6, 0, 5.0, Math.PI * 0.45, -Math.PI * 0.62, true); ctx.closePath();
    ctx.fillStyle = MOON; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.0; ctx.stroke();
    ell(ctx, -1, -1, 1.4, 1.4, '#ffffff');
    ctx.restore();

    // 月の大弓（本体）
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    // 弓の反り（三日月型）
    const drawK = (P.pose === 'cast' || P.pose === 'burst' || P.pose === 'thrust') ? 0.22 : 0;
    ctx.beginPath();
    ctx.moveTo(8, -40 - drawK * 8);
    ctx.bezierCurveTo(40, -34 - drawK * 6, 40, 34 + drawK * 6, 8, 40 + drawK * 8);
    ctx.bezierCurveTo(24, 22 + drawK * 4, 24, -22 - drawK * 4, 8, -40 - drawK * 8);
    ctx.closePath();
    const bowG = ctx.createLinearGradient(8, -40, 36, 40);
    bowG.addColorStop(0, '#fff7d6'); bowG.addColorStop(0.35, MOON); bowG.addColorStop(0.7, SKY); bowG.addColorStop(1, '#5a78e0');
    ctx.fillStyle = bowG; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 弓の金属装飾
    ell(ctx, 10, -40 - drawK * 8, 4.0, 4.0, MOON, OUTL, 0.9);
    ell(ctx, 10, 40 + drawK * 8, 4.0, 4.0, MOON, OUTL, 0.9);
    star(ctx, 19, 0, 5.2, 2.2, 4, '#ffffff', OUTL, 0.6, 0.4 + t * 0.5);
    // 弦
    ctx.strokeStyle = 'rgba(255,250,230,0.95)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(9, -40 - drawK * 8); ctx.lineTo(9 - drawK * 14, 0); ctx.lineTo(9, 40 + drawK * 8); ctx.stroke();
    // 番えた光の矢
    if (drawK > 0) {
      ctx.strokeStyle = '#fff5c8'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(52, 0); ctx.stroke();
      poly(ctx, [[52, 0], [42, -4], [44, 0], [42, 4]], '#ffffff', OUTL, 0.7);
      star(ctx, 54, 0, 5.0, 2.0, 4, '#fff5c8', null, 0, t * 4 + 0.4);
    }
    ctx.restore();

    // 前腕
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 5.0, c.skin, OUTL);
    limb(ctx, [[(9 + HH[0]) / 2 + 1, (-58 + HH[1]) / 2], HH], 5.8, SKY, OUTL);
    ell(ctx, HH[0], HH[1], 3.3, 3.1, c.skin, OUTL, 0.9);

    // 月の光の粒
    if (P.pose === 'cast' || P.pose === 'burst' || P.pose === 'rise') {
      for (let i = 0; i < 4; i++) {
        const a = t * 1.8 + i * 1.57;
        star(ctx, 26 + Math.cos(a) * 20, -54 + Math.sin(a) * 18, 3.0, 1.2, 4, i % 2 ? '#fff5c8' : '#ffffff', null, 0, a);
      }
    }
  }
  H.register('archer', drawArcher);
})(typeof window !== 'undefined' ? window : globalThis);
