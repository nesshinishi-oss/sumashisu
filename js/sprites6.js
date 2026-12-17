/* =========================================================
 *  スマッシュシスターズ — sprites6.js
 *  リン／プリマ／クロノ／ノア の描画
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const H = SS.SpriteHelpers;
  const ell = H.ell, rr = H.rr, poly = H.poly, limb = H.limb, star = H.star, curve = H.curve, TAU = H.TAU;

  /* =========================================================
   *  リン — 気功の拳士（素手＋気功弾）
   * ========================================================= */
  function drawLin(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 3.4) * 3.6 + (P.pose === 'run' ? 8 : 0) + (P.pose === 'jump' ? 7 : 0) + (P.pose === 'rise' ? 5 : 0) + (P.pose === 'dash' ? 13 : 0) + (P.pose === 'hit' ? 6 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), sw = P.sw || 0;
    const OUTL = 'rgba(72,30,24,0.78)';
    const ORANGE = c.main, CREAM = c.light, GOLD = c.sub;

    // なびく長いポニーテール
    ctx.beginPath();
    ctx.moveTo(-4, -93);
    ctx.bezierCurveTo(-28, -94, -40 - sway * 0.6, -70 + sway * 0.4, -46 - sway * 1.1, -34 + sway * 0.6);
    ctx.quadraticCurveTo(-38 - sway * 0.9, -24 + sway * 0.5, -30 - sway * 0.8, -26 + sway * 0.5);
    ctx.bezierCurveTo(-30 - sway * 0.5, -46 + sway * 0.4, -18, -74, -2, -84);
    ctx.closePath();
    const tg = ctx.createLinearGradient(-42, -86, -6, -40);
    tg.addColorStop(0, '#5a3a44'); tg.addColorStop(0.5, c.hair); tg.addColorStop(1, '#221620');
    ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.4; ctx.stroke();
    curve(ctx, [-10, -88, -24, -82, -34 - sway * 0.5, -60 + sway * 0.4, -42 - sway * 0.9, -38 + sway * 0.5], ORANGE, 2.0);
    // 髪の毛先の跳ね
    poly(ctx, [[-30 - sway * 0.8, -26 + sway * 0.5], [-44 - sway * 0.9, -20 + sway * 0.5], [-36 - sway * 0.9, -32 + sway * 0.5]], c.hair, OUTL, 0.9);

    // ハチマキのたなびき（後ろ）
    ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      const off = k * 7;
      ctx.beginPath();
      ctx.moveTo(-8, -82 + off * 0.2);
      ctx.bezierCurveTo(-22, -80 + off * 0.5, -34 - sway * 0.8, -72 + sway * 0.4 - off * 0.6, -46 - sway * 1.3, -66 + sway * 0.5 - off);
      ctx.strokeStyle = OUTL; ctx.lineWidth = 5.6; ctx.stroke();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 3.4; ctx.stroke();
    }

    // 脚（ゆったりした道着パンツ＋白い足袋）
    H.drawLegs(ctx, c, P, o, ORANGE, CREAM, GOLD, '#5a3a2a');
    // パンツの裾のライン
    ell(ctx, -7, -25, 5.0, 2.0, 'rgba(255,255,255,0.28)');
    ell(ctx, 7, -25, 5.0, 2.0, 'rgba(255,255,255,0.28)');

    // 腰の帯＋垂れ下がる端
    ctx.beginPath();
    ctx.moveTo(-10, -47); ctx.lineTo(10, -47); ctx.lineTo(9, -41); ctx.lineTo(-9, -41); ctx.closePath();
    ctx.fillStyle = GOLD; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.stroke();
    poly(ctx, [[6, -43], [14 + sway * 0.4, -24 + sway * 0.4], [8 + sway * 0.3, -25 + sway * 0.4], [2, -43]], GOLD, OUTL, 0.9);
    poly(ctx, [[-5, -43], [-12 - sway * 0.3, -28 + sway * 0.3], [-7 - sway * 0.2, -29 + sway * 0.3], [-1, -43]], GOLD, OUTL, 0.9);
    ell(ctx, 0, -44, 4.4, 4.0, GOLD, OUTL, 1.0);
    ell(ctx, 0, -44, 2.0, 1.8, ORANGE, null, 0);

    // 胴（白い道着＋オレンジの襟）
    ctx.beginPath();
    ctx.moveTo(-11, -62); ctx.quadraticCurveTo(0, -66, 11, -62);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    ctx.fillStyle = CREAM; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 交差する襟
    ctx.strokeStyle = ORANGE; ctx.lineWidth = 3.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-9, -62); ctx.lineTo(3, -48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -62); ctx.lineTo(-3, -47); ctx.stroke();
    ctx.strokeStyle = OUTL; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(-10, -64); ctx.lineTo(4, -48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(11, -64); ctx.lineTo(-4, -47); ctx.stroke();
    // 胸の気の紋
    ell(ctx, 1, -55, 2.6, 2.6, GOLD, OUTL, 0.7);
    ctx.strokeStyle = ORANGE; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(1, -55, 4.2, 0.4, 2.4); ctx.stroke();

    // 後ろ腕（振りかぶり気味の大きな袖）
    const Bm = [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2 - 1];
    limb(ctx, [[-10, -58], Bm, B], 8.4, CREAM, OUTL);
    limb(ctx, [[-10, -58], Bm], 8.4, CREAM, null);
    ell(ctx, -10, -59, 5.8, 5.4, ORANGE, OUTL, 1.1);
    limb(ctx, [Bm, B], 6.6, ORANGE, OUTL);
    // 包帯の拳
    ell(ctx, B[0], B[1], 4.6, 4.4, CREAM, OUTL, 1.0);
    ctx.strokeStyle = 'rgba(190,150,110,0.8)'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(B[0] - 3, B[1] - 1); ctx.lineTo(B[0] + 3, B[1] + 1); ctx.moveTo(B[0] - 2, B[1] + 2); ctx.lineTo(B[0] + 3, B[1] - 2); ctx.stroke();

    // 頭
    ell(ctx, 2, -77, 14.8, 14.2, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#ff8c1a', dark: '#7e3f00', expr: o.expr || 'fire', brow: '#33242a' }, P, o);
    // 前髪（元気なスパイキー）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-16, -92, -5, -98, 7, -97);
    ctx.bezierCurveTo(19, -96, 23, -84, 19, -72);
    ctx.lineTo(15, -80); ctx.lineTo(12, -74); ctx.lineTo(8, -83); ctx.lineTo(3, -75); ctx.lineTo(-2, -84); ctx.lineTo(-7, -76); ctx.lineTo(-11, -82);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-7, -88, -1, -94, 7, -94, 14, -89], '#7a5560', 2.0);
    // ハチマキ
    ctx.fillStyle = GOLD; ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-15, -83); ctx.quadraticCurveTo(2, -89, 19, -82); ctx.lineTo(19, -78.5); ctx.quadraticCurveTo(2, -85.5, -15, -79.5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ell(ctx, 1, -84.5, 2.4, 2.4, ORANGE, OUTL, 0.7);
    // 跳ねた後ろ髪
    poly(ctx, [[-10, -94], [-6, -102], [0, -95]], c.hair, OUTL, 0.9);
    poly(ctx, [[4, -97], [9, -104], [12, -95]], c.hair, OUTL, 0.9);
    // 耳飾り（気の玉）
    ell(ctx, -12.5, -73, 2.2, 2.2, GOLD, OUTL, 0.7);

    // 前腕（大きな袖＋包帯の拳）
    const Hm = [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2];
    limb(ctx, [[10, -58], Hm, HH], 8.6, CREAM, OUTL);
    limb(ctx, [[10, -58], Hm], 8.6, CREAM, null);
    ell(ctx, 10, -59, 6.0, 5.4, ORANGE, OUTL, 1.1);
    limb(ctx, [Hm, HH], 6.8, ORANGE, OUTL);
    ell(ctx, HH[0], HH[1], 4.8, 4.6, CREAM, OUTL, 1.0);
    ctx.strokeStyle = 'rgba(190,150,110,0.8)'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(HH[0] - 3, HH[1] - 1); ctx.lineTo(HH[0] + 3, HH[1] + 1); ctx.moveTo(HH[0] - 2, HH[1] + 2); ctx.lineTo(HH[0] + 3, HH[1] - 2); ctx.stroke();

    // 気のオーラ（拳のまわり）
    const chiPoses = ['cast', 'burst', 'thrust', 'slash', 'slam', 'rise', 'dash'];
    if (chiPoses.indexOf(P.pose) >= 0) {
      const a = t * 5.5, r = 9 + Math.sin(t * 11) * 2;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ell(ctx, HH[0] + 2, HH[1] - 1, r + 5, r + 5, 'rgba(255,176,92,0.22)');
      ell(ctx, HH[0] + 2, HH[1] - 1, r, r, 'rgba(255,224,122,0.55)');
      star(ctx, HH[0] + 2, HH[1] - 1, r + 3, 3.4, 6, 'rgba(255,255,220,0.9)', null, 0, a);
      ctx.restore();
    }
    // 拳から立ちのぼる気
    if (P.pose === 'idle' || P.pose === 'run') {
      ctx.strokeStyle = 'rgba(255,224,122,0.45)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(HH[0] - 3, HH[1] - 6); ctx.quadraticCurveTo(HH[0] - 7, HH[1] - 12, HH[0] - 3 + Math.sin(t * 3) * 2, HH[1] - 17); ctx.stroke();
    }
  }
  H.register('lin', drawLin);

  /* =========================================================
   *  プリマ — 情熱の舞踏家（二枚の扇子）
   * ========================================================= */
  function drawFan(ctx, x, y, ang, open, c, OUTL) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    // 扇子の骨
    const n = 6, rad = 27, spread = 1.45 * open;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 0; i <= n; i++) {
      const a = -spread + (spread * 2) * i / n;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rad);
    g.addColorStop(0, c.sub); g.addColorStop(0.55, c.main); g.addColorStop(1, c.light);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.stroke();
    // 骨の線
    ctx.strokeStyle = 'rgba(60,20,40,0.55)'; ctx.lineWidth = 0.8;
    for (let i = 0; i <= n; i++) {
      const a = -spread + (spread * 2) * i / n;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, rad * 0.72, -spread * 0.78, spread * 0.78); ctx.stroke();
    ell(ctx, 0, 0, 2.4, 2.4, c.sub, OUTL, 0.7);
    ctx.restore();
  }

  function drawPrima(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 3.1) * 3.2 + (P.pose === 'run' ? 6 : 0) + (P.pose === 'jump' ? 8 : 0) + (P.pose === 'rise' ? 5 : 0) + (P.pose === 'dash' ? 11 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(62,14,38,0.82)';
    const RED = '#e23f6e', CRIMSON = '#9b1c45', GOLD = c.sub;

    // ふわりと広がる黒髪（シニヨン＋後れ毛）
    ctx.beginPath();
    ctx.moveTo(-2, -91);
    ctx.bezierCurveTo(-22, -90, -28, -72, -26 - sway * 0.4, -50 + sway * 0.4);
    ctx.quadraticCurveTo(-22, -38 + sway * 0.4, -14, -34 + sway * 0.4);
    ctx.quadraticCurveTo(-16, -50, -8, -64);
    ctx.closePath();
    const hg = ctx.createLinearGradient(-26, -88, -4, -36);
    hg.addColorStop(0, '#4a2a4e'); hg.addColorStop(0.5, c.hair); hg.addColorStop(1, '#1f1224');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-11, -86, -20, -74, -21 - sway * 0.3, -56 + sway * 0.4, -18 - sway * 0.3, -44 + sway * 0.4], RED, 1.9);
    // シニヨン（お団子）
    ell(ctx, -12, -91, 8.2, 8.2, c.hair, OUTL, 1.3);
    ell(ctx, -14, -93, 4.0, 3.2, '#4a2a4e', null, 0, -0.4);
    // お団子の花飾り
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + 0.4;
      ell(ctx, -12 + Math.cos(a) * 5.4, -94 + Math.sin(a) * 4.6, 4.2, 3.0, RED, OUTL, 0.8, a);
    }
    ell(ctx, -12, -94, 2.8, 2.8, GOLD, OUTL, 0.7);
    // お団子から垂れる金の房飾り
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-19, -91); ctx.quadraticCurveTo(-27 + sway * 0.3, -82, -25 + sway * 0.4, -70); ctx.stroke();
    ell(ctx, -25 + sway * 0.4, -68, 2.2, 2.6, GOLD, OUTL, 0.6);

    // 脚（赤いヒール）
    H.drawLegs(ctx, c, P, o, '#ffe6d8', CRIMSON, GOLD, '#3a0c20');

    // フラメンコドレス（大輪のスカート、2段フリル）
    // 下段フリル
    ctx.beginPath();
    ctx.moveTo(-14, -34);
    ctx.bezierCurveTo(-26, -30, -34 - sway * 0.25, -22, -36 - sway * 0.3, -14);
    ctx.bezierCurveTo(-28, -7, -18, -12, -12, -8);
    ctx.bezierCurveTo(-4, -4, 6, -5, 12, -9);
    ctx.bezierCurveTo(18, -12, 28, -7, 36 + sway * 0.3, -14);
    ctx.bezierCurveTo(34 + sway * 0.25, -22, 26, -30, 14, -34);
    ctx.closePath();
    const sg = ctx.createLinearGradient(0, -34, 0, -7);
    sg.addColorStop(0, CRIMSON); sg.addColorStop(0.55, RED); sg.addColorStop(1, '#ff8aa8');
    ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    // 下段の水玉
    for (let i = 0; i < 7; i++) {
      const px = -27 + i * 9 + Math.sin(i * 1.7) * 1.6;
      ell(ctx, px, -17 - Math.abs(i - 3) * 0.9, 1.7, 1.7, '#fff2c2');
    }
    // 下段の金フリル
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-35 - sway * 0.3, -14); ctx.bezierCurveTo(-28, -8, -18, -13, -12, -9);
    ctx.bezierCurveTo(-4, -5, 6, -6, 12, -10); ctx.bezierCurveTo(18, -13, 28, -8, 35 + sway * 0.3, -15); ctx.stroke();
    // 上段フリル（赤）
    ctx.beginPath();
    ctx.moveTo(-10, -45); ctx.lineTo(10, -45);
    ctx.bezierCurveTo(24, -40, 30, -30, 30, -22);
    ctx.bezierCurveTo(22, -18, 16, -25, 10, -21);
    ctx.bezierCurveTo(4, -17, -4, -17, -10, -21);
    ctx.bezierCurveTo(-16, -25, -22, -18, -30, -22);
    ctx.bezierCurveTo(-30, -30, -24, -40, -10, -45);
    ctx.closePath();
    const sg2 = ctx.createLinearGradient(0, -45, 0, -18);
    sg2.addColorStop(0, RED); sg2.addColorStop(1, '#ff6f95');
    ctx.fillStyle = sg2; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,242,194,0.9)'; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-29, -22); ctx.bezierCurveTo(-22, -18, -16, -25, -10, -21); ctx.bezierCurveTo(-4, -17, 4, -17, 10, -21); ctx.bezierCurveTo(16, -25, 22, -18, 29, -22); ctx.stroke();
    // 腰の大きな薔薇
    ell(ctx, 10, -43, 6.4, 6.0, '#ffd166', OUTL, 1.1);
    ctx.strokeStyle = '#b8862e'; ctx.lineWidth = 1.0; ctx.beginPath(); ctx.arc(10, -43, 3.0, 0.4, 4.6); ctx.stroke();

    // 胴（赤のボディス＋金の飾り）
    ctx.beginPath();
    ctx.moveTo(-10, -62); ctx.quadraticCurveTo(0, -66, 10, -62);
    ctx.quadraticCurveTo(8, -54, 9, -44); ctx.lineTo(-9, -44); ctx.quadraticCurveTo(-8, -54, -10, -62);
    ctx.closePath();
    const bg = ctx.createLinearGradient(-8, -63, 8, -44);
    bg.addColorStop(0, '#ff6d92'); bg.addColorStop(0.5, RED); bg.addColorStop(1, CRIMSON);
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 胸元のレース
    poly(ctx, [[-11, -62], [0, -54], [11, -62], [9, -64], [-9, -64]], GOLD, OUTL, 0.9);
    for (let i = 0; i < 3; i++) ell(ctx, -4 + i * 4, -58 + Math.abs(i - 1) * 1.2, 1.6, 1.6, '#fff5d8');
    // 金の帯
    rr(ctx, -9.5, -47.5, 19, 5.0, 2.2, GOLD, OUTL, 1.0);
    ell(ctx, 0.5, -45, 2.6, 2.6, CRIMSON, OUTL, 0.8);
    // 首元のバラ
    ell(ctx, 0, -64, 4.6, 3.4, RED, OUTL, 0.9);
    ell(ctx, 0, -64, 2.0, 1.4, '#ff9ab4', null, 0);

    // 後ろ腕（扇子を高く掲げる）
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 5.0, c.skin, OUTL);
    ell(ctx, -10, -59, 5.8, 4.8, RED, OUTL, 1.1);
    ell(ctx, B[0], B[1], 3.0, 3.0, c.skin, OUTL, 0.9);
    drawFan(ctx, B[0], B[1], -2.5 + Math.sin(t * 4) * 0.18 + (P.pose === 'spin' ? 0.6 : 0), 0.85, { main: '#ff7a9e', sub: GOLD, light: '#fff1d0' }, OUTL);

    // 頭
    ell(ctx, 2, -77, 14.6, 14.0, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#e83a68', dark: '#7a1236', expr: o.expr || 'grin', brow: '#3a1a2a', fang: false }, P, o);
    // 前髪（センター分けのウェーブ）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-16, -93, -4, -97, 6, -96);
    ctx.bezierCurveTo(17, -95, 21, -85, 19, -72);
    ctx.bezierCurveTo(16, -81, 11, -85, 5, -86);
    ctx.bezierCurveTo(3, -81, 0, -78, -4, -76);
    ctx.bezierCurveTo(-5, -81, -8, -84, -12, -85);
    ctx.quadraticCurveTo(-12, -80, -14, -72);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-7, -88, 0, -94, 8, -93, 14, -87], '#7a4a6e', 2.0);
    // 大きな丸いピアス
    ell(ctx, -12.5, -71, 2.6, 2.6, GOLD, OUTL, 0.8);
    ell(ctx, 16.5, -70.5, 2.6, 2.6, GOLD, OUTL, 0.8);
    // 前髪の赤い花
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + 0.2;
      ell(ctx, 13 + Math.cos(a) * 3.6, -89 + Math.sin(a) * 3.2, 3.2, 2.4, RED, OUTL, 0.7, a);
    }
    ell(ctx, 13, -89, 1.8, 1.8, GOLD, OUTL, 0.5);

    // 前腕＋メインの扇子
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 5.0, c.skin, OUTL);
    ell(ctx, 10, -59, 5.8, 4.8, RED, OUTL, 1.1);
    ell(ctx, HH[0], HH[1], 3.0, 3.0, c.skin, OUTL, 0.9);
    drawFan(ctx, HH[0], HH[1], ang + 0.35, 1.0, { main: '#ff5f8c', sub: GOLD, light: '#fff3d6' }, OUTL);

    // 舞い散る花びら
    if (P.pose === 'spin' || P.pose === 'burst' || P.pose === 'slash' || P.pose === 'cast') {
      for (let i = 0; i < 4; i++) {
        const a = t * 3 + i * 1.57;
        ell(ctx, 4 + Math.cos(a) * 34, -38 + Math.sin(a) * 22, 4.0, 2.2, i % 2 ? '#ffd166' : '#ff8aa8', 'rgba(90,20,50,0.5)', 0.7, a);
      }
    }
  }
  H.register('prima', drawPrima);

  /* =========================================================
   *  クロノ — 時計仕掛けの魔導士（歯車の杖＋ゼンマイ）
   * ========================================================= */
  function drawGear(ctx, x, y, r, teeth, col, stroke, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a = i * Math.PI / teeth;
      const rr2 = i % 2 === 0 ? r : r * 0.76;
      const px = Math.cos(a) * rr2, py = Math.sin(a) * rr2;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.1; ctx.stroke(); }
    ell(ctx, 0, 0, r * 0.45, r * 0.45, '#fff7dd', stroke || null, 0.9);
    ell(ctx, 0, 0, r * 0.18, r * 0.18, col, null, 0);
    ctx.restore();
  }

  function drawChrono(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 2.8) * 3 + (P.pose === 'run' ? 7 : 0) + (P.pose === 'jump' ? 7 : 0) + (P.pose === 'rise' ? 4 : 0) + (P.pose === 'dash' ? 10 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(36,24,64,0.8)';
    const GOLD = c.main, TEAL = c.sub, PURPLE = c.dark;

    // 背中のゼンマイ（大きな鍵）
    ctx.save();
    ctx.translate(-8, -58); ctx.rotate(-0.38 + Math.sin(t * 2.2) * 0.05 + P.lean * 0.4);
    rr(ctx, -3.4, -20, 6.8, 26, 2.6, '#7a6a9a', OUTL, 1.1);
    rr(ctx, -4.4, -22, 8.8, 7.0, 2.6, GOLD, OUTL, 1.0);
    // 鍵の輪（8の字）
    ctx.strokeStyle = OUTL; ctx.lineWidth = 8.4;
    ctx.beginPath(); ctx.arc(-8.5, -30, 8.2, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(8.5, -30, 8.2, 0, TAU); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 5.2;
    ctx.beginPath(); ctx.arc(-8.5, -30, 8.2, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(8.5, -30, 8.2, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#fff4c8'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(-8.5, -30, 9.4, 3.5, 5.0); ctx.arc(8.5, -30, 9.4, 3.5, 5.0); ctx.stroke();
    ctx.restore();

    // 長いコートの裾（後ろ）
    ctx.beginPath();
    ctx.moveTo(-11, -46);
    ctx.quadraticCurveTo(-22, -34, -26 - sway * 0.6, -12 + sway * 0.4);
    ctx.quadraticCurveTo(-14, -6 + sway * 0.2, -2, -12);
    ctx.lineTo(4, -44);
    ctx.closePath();
    const cg = ctx.createLinearGradient(-24, -44, 0, -8);
    cg.addColorStop(0, '#fff6dc'); cg.addColorStop(0.6, '#d9c9f5'); cg.addColorStop(1, '#8f7cc0');
    ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24 - sway * 0.5, -13 + sway * 0.4); ctx.quadraticCurveTo(-14, -8, -3, -14); ctx.stroke();

    // 脚（縞ストッキング＋編み上げブーツ）
    H.drawLegs(ctx, c, P, o, '#efe8ff', '#5a4888', GOLD, '#2c2048');

    // コートの前裾（スリット）
    ctx.beginPath();
    ctx.moveTo(-10, -45); ctx.lineTo(10, -45);
    ctx.lineTo(17, -20); ctx.lineTo(8, -17); ctx.lineTo(2, -24); ctx.lineTo(0, -16); ctx.lineTo(-2, -24); ctx.lineTo(-8, -17); ctx.lineTo(-17, -20);
    ctx.closePath();
    ctx.fillStyle = '#efe6ff'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-16, -21); ctx.lineTo(-8, -18); ctx.moveTo(16, -21); ctx.lineTo(8, -18); ctx.stroke();
    drawGear(ctx, -7, -32, 5.2, 6, 'rgba(242,193,78,0.85)', OUTL, t * 0.3);
    drawGear(ctx, 7, -28, 3.8, 5, 'rgba(125,224,230,0.85)', OUTL, -t * 0.4);

    // 胴（紫のベスト＋白いシャツ＋金のボタン）
    ctx.beginPath();
    ctx.moveTo(-11, -62); ctx.quadraticCurveTo(0, -66, 11, -62);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    ctx.fillStyle = '#f7f1ff'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // ベスト
    poly(ctx, [[-11, -62], [-2, -61], [-1, -45], [-9, -45]], PURPLE, OUTL, 0.9);
    poly(ctx, [[11, -62], [2, -61], [1, -45], [9, -45]], PURPLE, OUTL, 0.9);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-9, -59); ctx.lineTo(-3, -58); ctx.moveTo(9, -59); ctx.lineTo(3, -58); ctx.stroke();
    // ボタン
    ell(ctx, 1, -58, 1.7, 1.7, GOLD, OUTL, 0.6);
    ell(ctx, 1, -53, 1.7, 1.7, GOLD, OUTL, 0.6);
    ell(ctx, 1, -48, 1.7, 1.7, GOLD, OUTL, 0.6);
    // 襟のリボン（タイ）
    poly(ctx, [[1, -61], [-5, -56], [-1, -54]], TEAL, OUTL, 0.7);
    poly(ctx, [[1, -61], [6, -55], [2, -53]], TEAL, OUTL, 0.7);
    ell(ctx, 1, -60, 2.2, 2.2, GOLD, OUTL, 0.7);
    // ベルト
    rr(ctx, -9.5, -47, 19, 4.8, 2.0, '#3d3155', OUTL, 0.9);
    drawGear(ctx, 0, -44.8, 3.6, 6, GOLD, OUTL, t * 0.2);

    // 後ろ腕
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 4.8, c.skin, OUTL);
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 1, (-58 + B[1]) / 2]], 6.2, '#efe6ff', OUTL);
    ell(ctx, B[0], B[1], 3.1, 3.1, c.skin, OUTL, 0.9);

    // 頭
    ell(ctx, 2, -77, 14.6, 14.0, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#22b8c8', dark: '#0c5a6a', expr: o.expr || 'calm', brow: '#6a5a8a' }, P, o);
    // 前髪（無造作なショートボブ）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-16, -92, -5, -98, 6, -97);
    ctx.bezierCurveTo(18, -96, 22, -85, 19, -72);
    ctx.quadraticCurveTo(16, -80, 12, -84);
    ctx.lineTo(9, -76); ctx.lineTo(5, -84); ctx.lineTo(1, -75); ctx.lineTo(-4, -84); ctx.lineTo(-9, -77); ctx.lineTo(-13, -82);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-7, -88, -1, -94, 7, -94, 13, -88], '#c6b8e8', 2.0);
    // サイドの跳ね
    poly(ctx, [[-12, -80], [-19, -70], [-13, -66]], c.hair, OUTL, 0.9);
    poly(ctx, [[17, -80], [23, -69], [17, -66]], c.hair, OUTL, 0.9);
    // 額のゴーグル（時計屋の目印）
    ctx.save();
    ctx.translate(2, -87); ctx.rotate(-0.05);
    rr(ctx, -13, -5.6, 26, 11.2, 4.0, '#5a4888', OUTL, 1.2);
    ell(ctx, -6, 0, 5.6, 5.2, '#3a2f66', OUTL, 1.0);
    ell(ctx, -6, 0, 4.0, 3.8, 'rgba(160,240,250,0.85)', null, 0);
    ell(ctx, 7, 0, 5.6, 5.2, '#3a2f66', OUTL, 1.0);
    ell(ctx, 7, 0, 4.0, 3.8, 'rgba(160,240,250,0.85)', null, 0);
    ell(ctx, -7.4, -1.2, 1.6, 1.4, 'rgba(255,255,255,0.9)');
    ell(ctx, 5.6, -1.2, 1.6, 1.4, 'rgba(255,255,255,0.9)');
    ctx.restore();

    // 時計針の杖
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    rr(ctx, -34, -2.0, 96, 4.0, 2.0, '#5a4888', OUTL, 1.1);
    rr(ctx, -34, -2.4, 10, 4.8, 2.2, GOLD, OUTL, 0.9);
    rr(ctx, 46, -3.0, 5, 6.0, 1.6, TEAL, OUTL, 0.8);
    // 先端の時計塔
    ctx.save();
    ctx.translate(72, 0); ctx.rotate(-ang * 0.4);
    ell(ctx, 0, 0, 15.5, 15.5, '#3d3155', OUTL, 1.5);
    ell(ctx, 0, 0, 12.6, 12.6, '#fff6dc', OUTL, 1.0);
    // 目盛り
    ctx.strokeStyle = '#5a4888'; ctx.lineWidth = 1.3;
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 9.6, Math.sin(a) * 9.6); ctx.lineTo(Math.cos(a) * 11.4, Math.sin(a) * 11.4); ctx.stroke();
    }
    // 時計の針（回る）
    ctx.strokeStyle = '#3d3155'; ctx.lineWidth = 2.0; ctx.lineCap = 'round';
    const hand = t * 1.6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hand - 1.2) * 7.6, Math.sin(hand - 1.2) * 7.6); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hand) * 10.8, Math.sin(hand) * 10.8); ctx.stroke();
    ell(ctx, 0, 0, 1.8, 1.8, '#3d3155');
    ctx.restore();
    // 小さな歯車
    drawGear(ctx, 48, -9, 5.0, 6, TEAL, OUTL, t * 0.8);
    ctx.restore();

    // 前腕
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 4.8, c.skin, OUTL);
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 1, (-58 + HH[1]) / 2]], 6.2, '#efe6ff', OUTL);
    ell(ctx, 9, -59, 5.6, 4.8, PURPLE, OUTL, 1.0);
    ell(ctx, HH[0], HH[1], 3.1, 3.1, c.skin, OUTL, 0.9);

    // 時を刻む光
    if (P.pose === 'cast' || P.pose === 'burst' || P.pose === 'thrust') {
      for (let i = 0; i < 4; i++) {
        const a = t * 2.2 + i * 1.57;
        star(ctx, 24 + Math.cos(a) * 22, -54 + Math.sin(a) * 18, 3.2, 1.3, 4, i % 2 ? GOLD : TEAL, null, 0, a);
      }
    }
  }
  H.register('chrono', drawChrono);

  /* =========================================================
   *  ノア — 重力を操る魔女（鉄球フレイル＋魔女帽）
   * ========================================================= */
  function drawNoa(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 2.5) * 3.4 + (P.pose === 'run' ? 6 : 0) + (P.pose === 'jump' ? 10 : 0) + (P.pose === 'rise' ? 7 : 0) + (P.pose === 'dash' ? 10 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(26,14,62,0.84)';
    const PURPLE = c.main, PINK = c.sub, DARK = '#241a52';

    // 魔女帽のつば（後ろ）
    ctx.save();
    ctx.translate(1, -86); ctx.rotate(-0.05 + P.lean * 0.3);
    ell(ctx, -2, 0, 34, 8.2, DARK, OUTL, 1.5);
    ctx.strokeStyle = PURPLE; ctx.lineWidth = 2.0; ctx.beginPath(); ctx.ellipse(-2, -0.5, 31, 6.4, 0, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();

    // たなびく長い髪
    ctx.beginPath();
    ctx.moveTo(-4, -88);
    ctx.bezierCurveTo(-26, -86, -34, -64, -34 - sway * 0.5, -40 + sway * 0.5);
    ctx.quadraticCurveTo(-42 - sway * 0.8, -24 + sway * 0.5, -46 - sway * 1.1, -12 + sway * 0.6);
    ctx.quadraticCurveTo(-34 - sway * 0.7, -18 + sway * 0.4, -22 - sway * 0.4, -34 + sway * 0.4);
    ctx.quadraticCurveTo(-14, -50, -6, -64);
    ctx.closePath();
    const hg = ctx.createLinearGradient(-40, -84, -6, -18);
    hg.addColorStop(0, '#efe6ff'); hg.addColorStop(0.45, c.hair); hg.addColorStop(1, '#7a63d8');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.4; ctx.stroke();
    curve(ctx, [-13, -82, -24, -68, -28 - sway * 0.4, -46 + sway * 0.4, -34 - sway * 0.7, -26 + sway * 0.5], '#ffffff', 2.0);
    star(ctx, -28 - sway * 0.6, -34 + sway * 0.4, 3.2, 1.4, 4, PINK, null, 0, t * 0.4);
    ell(ctx, -35 - sway * 0.8, -21 + sway * 0.4, 1.6, 1.6, '#ffe36e');

    // 脚（ゆったりした魔女ブーツ）
    H.drawLegs(ctx, c, P, o, '#f1eaff', '#4a3494', PURPLE, '#2a1a5e');
    // ブーツの星
    star(ctx, 8, -14, 2.6, 1.1, 4, PINK, null, 0, 0.4);

    // 魔女ドレスのスカート（夜空の刺繍）
    ctx.beginPath();
    ctx.moveTo(-10, -45); ctx.lineTo(10, -45);
    ctx.quadraticCurveTo(22, -34, 27 + sway * 0.2, -18);
    ctx.bezierCurveTo(18, -10, 8, -16, 2, -12);
    ctx.bezierCurveTo(-6, -7, -14, -15, -20, -11);
    ctx.bezierCurveTo(-28, -9, -30 - sway * 0.2, -18, -28, -22);
    ctx.quadraticCurveTo(-20, -36, -10, -45);
    ctx.closePath();
    const sg = ctx.createLinearGradient(0, -45, 0, -10);
    sg.addColorStop(0, '#3a2c82'); sg.addColorStop(0.55, DARK); sg.addColorStop(1, '#5a44b8');
    ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    // 裾の星と波
    star(ctx, -17, -22, 3.6, 1.5, 4, '#ffe36e', null, 0, 0.3);
    star(ctx, -3, -20, 4.2, 1.8, 4, PINK, null, 0, -0.2);
    star(ctx, 12, -21, 3.2, 1.3, 4, '#ffffff', null, 0, 0.5);
    ctx.strokeStyle = PURPLE; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-27, -16); ctx.bezierCurveTo(-20, -12, -14, -18, -7, -14); ctx.bezierCurveTo(0, -9, 6, -15, 13, -12); ctx.bezierCurveTo(19, -10, 23, -13, 26, -17); ctx.stroke();
    ctx.strokeStyle = '#ffe36e'; ctx.lineWidth = 1.3;
    for (let i = 0; i < 3; i++) ell(ctx, -8 + i * 9, -32 - (i % 2) * 4, 1.4, 1.4, '#fff3c2');

    // 胴（紫のドレス＋大きな胸リボン）
    ctx.beginPath();
    ctx.moveTo(-10, -62); ctx.quadraticCurveTo(0, -66, 10, -62);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    const bg = ctx.createLinearGradient(-8, -63, 8, -45);
    bg.addColorStop(0, '#8f7bff'); bg.addColorStop(0.5, PURPLE); bg.addColorStop(1, '#3f2f8f');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 襟の白フリル
    poly(ctx, [[-11, -62], [-5, -56], [0, -60], [5, -56], [11, -62], [9, -65], [-9, -65]], '#f6f0ff', OUTL, 0.8);
    // 胸のリボン
    poly(ctx, [[1, -57], [-7, -62], [-6, -52]], PINK, OUTL, 0.8);
    poly(ctx, [[1, -57], [9, -62], [8, -52]], PINK, OUTL, 0.8);
    ell(ctx, 1, -57, 2.8, 2.8, PURPLE, OUTL, 0.8);
    // 金の星ブローチ
    star(ctx, 1, -57, 2.2, 1.0, 4, '#ffe36e', null, 0, 0);
    // ベルト
    rr(ctx, -9.5, -47, 19, 4.8, 2.0, DARK, OUTL, 0.9);
    ell(ctx, 0.5, -44.6, 2.8, 2.8, PINK, OUTL, 0.8);
    ell(ctx, 0.5, -44.6, 1.3, 1.3, '#fff3c2');

    // 後ろ腕（重力を操る手）
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 5.2, c.skin, OUTL);
    ell(ctx, -10, -59, 6.4, 5.2, PURPLE, OUTL, 1.1);
    ell(ctx, B[0], B[1], 3.2, 3.2, c.skin, OUTL, 0.9);
    // 手のひらの重力玉
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ell(ctx, B[0] - 2, B[1] - 6, 7.5, 7.5, 'rgba(160,130,255,0.28)');
    ell(ctx, B[0] - 2, B[1] - 6, 3.6, 3.6, 'rgba(200,180,255,0.75)');
    ctx.restore();

    // 頭
    ell(ctx, 2, -77, 14.6, 14.0, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#a37bff', dark: '#4a2a9a', expr: o.expr || 'smile', brow: '#6a58a8' }, P, o);
    // 前髪（ゆるく分けたロングバング）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-16, -92, -5, -98, 6, -97);
    ctx.bezierCurveTo(18, -96, 22, -85, 19, -72);
    ctx.bezierCurveTo(16, -80, 11, -84, 6, -86);
    ctx.bezierCurveTo(3, -80, 0, -77, -4, -74);
    ctx.bezierCurveTo(-5, -80, -8, -83, -12, -85);
    ctx.bezierCurveTo(-12, -80, -13, -77, -14, -72);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-7, -88, 0, -94, 8, -93, 14, -87], '#f6f0ff', 2.0);
    // 魔女帽の円錐（折れ曲がった先端）
    ctx.save();
    ctx.translate(1, -86); ctx.rotate(-0.05 + P.lean * 0.3);
    ctx.beginPath();
    ctx.moveTo(-21, -2);
    ctx.bezierCurveTo(-17, -26, -4, -44, 10, -48);
    ctx.bezierCurveTo(22, -51, 32, -44, 34, -34 + Math.sin(t * 2.2) * 2);
    ctx.bezierCurveTo(26, -37, 20, -34, 18, -24);
    ctx.bezierCurveTo(16, -14, 18, -6, 21, -2);
    ctx.quadraticCurveTo(0, 5, -21, -2);
    ctx.closePath();
    const hatG = ctx.createLinearGradient(-16, -44, 22, -2);
    hatG.addColorStop(0, '#4a379c'); hatG.addColorStop(0.55, '#2c1f6a'); hatG.addColorStop(1, '#1a1145');
    ctx.fillStyle = hatG; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.45; ctx.stroke();
    // 紫の帯
    ctx.strokeStyle = PURPLE; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-19, -8); ctx.quadraticCurveTo(0, -2, 20, -8); ctx.stroke();
    // 帯の星飾り
    star(ctx, 6, -9, 4.6, 2.0, 4, '#ffe36e', OUTL, 0.7, 0.3);
    star(ctx, -10, -26, 2.8, 1.2, 4, PINK, null, 0, 0.5);
    star(ctx, 10, -38, 2.6, 1.1, 4, '#ffffff', null, 0, 0.2);
    ell(ctx, 22, -30, 1.6, 1.6, '#ffe36e');
    ctx.restore();

    // 鉄球フレイル
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    // 柄
    rr(ctx, -22, -3.0, 44, 6.0, 2.6, '#4a3a8a', OUTL, 1.2);
    rr(ctx, -22, -3.4, 10, 6.8, 2.6, '#ffe36e', OUTL, 0.9);
    rr(ctx, 8, -3.4, 5, 6.8, 1.6, PINK, OUTL, 0.8);
    ell(ctx, 22, 0, 3.6, 5.2, '#ffe36e', OUTL, 0.9);
    // 鎖（たるむ）
    const drop = 16 + Math.sin(t * 3.4) * 3;
    ctx.strokeStyle = OUTL; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(20, 2); ctx.quadraticCurveTo(28, 10 + drop * 0.5, 40, 8 + drop); ctx.stroke();
    ctx.strokeStyle = '#cfc4ff'; ctx.lineWidth = 2.0; ctx.setLineDash([3.4, 3.0]);
    ctx.beginPath(); ctx.moveTo(20, 2); ctx.quadraticCurveTo(28, 10 + drop * 0.5, 40, 8 + drop); ctx.stroke();
    ctx.setLineDash([]);
    // 巨大な鉄球
    const bx = 49, by = 10 + drop;
    ctx.save();
    ctx.translate(bx, by);
    // 重力の輪
    ctx.strokeStyle = 'rgba(179,162,255,0.65)'; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.ellipse(0, 0, 21, 8, -0.35 + Math.sin(t * 1.8) * 0.18, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, 23, 10, 0.75 + Math.sin(t * 1.4 + 1) * 0.16, 0, TAU); ctx.stroke();
    // 鉄球本体
    const og = ctx.createRadialGradient(-5, -6, 2, 0, 0, 14.5);
    og.addColorStop(0, '#b9a8ff'); og.addColorStop(0.4, '#6f5ac8'); og.addColorStop(1, '#2c1e64');
    ell(ctx, 0, 0, 14.0, 14.0, og, OUTL, 1.55);
    // 表面の星
    star(ctx, -3, -2, 4.8, 2.0, 4, 'rgba(255,240,180,0.92)', null, 0, 0.3 + t * 0.4);
    ell(ctx, -6, -7, 2.6, 2.0, 'rgba(255,255,255,0.55)', null, 0, -0.5);
    // たれ下がる重力の雫
    ell(ctx, 3, 15 + Math.sin(t * 5) * 1.5, 1.8, 3.0, 'rgba(200,180,255,0.8)');
    ctx.restore();
    ctx.restore();

    // 前腕（パフスリーブ）
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 5.2, c.skin, OUTL);
    ell(ctx, 10, -59, 7.2, 5.8, PURPLE, OUTL, 1.2);
    ell(ctx, 10, -55.5, 5.6, 2.0, '#c9b8ff', null, 0);
    ell(ctx, HH[0], HH[1], 3.4, 3.2, c.skin, OUTL, 0.9);

    // 浮遊する星屑
    for (let i = 0; i < 3; i++) {
      const a = t * 1.4 + i * 2.1;
      star(ctx, -24 + Math.cos(a) * 12, -60 + Math.sin(a * 1.3) * 14, 3.0, 1.2, 4, i % 2 ? PINK : '#ffe36e', null, 0, a);
    }
  }
  H.register('noa', drawNoa);
})(typeof window !== 'undefined' ? window : globalThis);
