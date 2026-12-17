/* =========================================================
 *  スマッシュシスターズ — sprites7.js
 *  ティタニア／ジゼル／カグラ／ミラ の描画
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const H = SS.SpriteHelpers;
  const ell = H.ell, rr = H.rr, poly = H.poly, limb = H.limb, star = H.star, curve = H.curve, TAU = H.TAU;

  /* =========================================================
   *  ティタニア — 鋼の城塞騎士（大剣＋重装鎧）
   * ========================================================= */
  function drawTitania(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 2.4) * 2.4 + (P.pose === 'run' ? 5 : 0) + (P.pose === 'jump' ? 5 : 0) + (P.pose === 'rise' ? 3 : 0) + (P.pose === 'dash' ? 8 : 0) + (P.pose === 'hit' ? 4 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(18,26,46,0.88)';
    const STEEL = c.main, GOLD = c.sub, DARKSTEEL = '#3c4a68';

    // 背負った塔盾（後ろ）
    ctx.save();
    ctx.translate(-13, -55); ctx.rotate(-0.16 + P.lean * 0.3);
    rr(ctx, -15, -22, 30, 44, 9, '#8d9ab6', OUTL, 1.5);
    rr(ctx, -11.5, -18.5, 23, 37, 6, '#c8d4e8', OUTL, 1.0);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.0; ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, 17); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0, TAU); ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 0.7; ctx.stroke();
    ell(ctx, -8, -16, 1.4, 1.4, '#fff4c8'); ell(ctx, 8, -16, 1.4, 1.4, '#fff4c8'); ell(ctx, -8, 16, 1.4, 1.4, '#fff4c8'); ell(ctx, 8, 16, 1.4, 1.4, '#fff4c8');
    ctx.restore();

    // 赤いマント（後ろ）
    ctx.beginPath();
    ctx.moveTo(-12, -65);
    ctx.bezierCurveTo(-28, -58, -36 - sway * 0.4, -36 + sway * 0.3, -40 - sway * 0.8, -10 + sway * 0.4);
    ctx.lineTo(-24 - sway * 0.5, -8 + sway * 0.3); ctx.lineTo(-16, -22); ctx.lineTo(-2, -30);
    ctx.lineTo(-2, -58); ctx.closePath();
    const mg = ctx.createLinearGradient(-36, -60, -4, -12);
    mg.addColorStop(0, '#c2364e'); mg.addColorStop(0.6, '#8a2038'); mg.addColorStop(1, '#4a1024');
    ctx.fillStyle = mg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-38 - sway * 0.7, -12 + sway * 0.4); ctx.lineTo(-24 - sway * 0.4, -10 + sway * 0.3); ctx.stroke();

    // 脚（重い鋼のグリーヴ）
    H.drawLegs(ctx, c, P, o, '#7d8aa8', '#3a4664', GOLD, '#141a2c');
    // 膝当て
    ell(ctx, -7, -15, 5.2, 4.6, '#9aa8c6', OUTL, 1.1);
    ell(ctx, 8, -15, 5.2, 4.6, '#9aa8c6', OUTL, 1.1);
    ell(ctx, -7, -15, 2.0, 1.8, GOLD, OUTL, 0.5);
    ell(ctx, 8, -15, 2.0, 1.8, GOLD, OUTL, 0.5);

    // 腰部アーマー（タセット）
    ctx.beginPath();
    ctx.moveTo(-12, -46); ctx.lineTo(12, -46);
    ctx.lineTo(21, -28); ctx.lineTo(13, -24); ctx.lineTo(7, -30); ctx.lineTo(0, -25); ctx.lineTo(-7, -30); ctx.lineTo(-13, -24); ctx.lineTo(-21, -28);
    ctx.closePath();
    const sg = ctx.createLinearGradient(-18, -46, 18, -24);
    sg.addColorStop(0, '#d3deef'); sg.addColorStop(0.5, STEEL); sg.addColorStop(1, '#6f7e9e');
    ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.45; ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-19, -29); ctx.lineTo(-13, -25); ctx.moveTo(19, -29); ctx.lineTo(13, -25); ctx.stroke();
    // 前垂れプレート
    poly(ctx, [[-5, -46], [5, -46], [4, -15], [0, -9], [-4, -15]], '#c8d4e8', OUTL, 1.2);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-3.4, -15); ctx.lineTo(0, -11); ctx.lineTo(3.4, -15); ctx.stroke();
    star(ctx, 0, -30, 4.0, 1.6, 4, GOLD, OUTL, 0.6, 0.4);
    // 腰ベルト
    rr(ctx, -12, -48, 24, 5.6, 2.4, '#2b3448', OUTL, 1.1);
    ell(ctx, 0.5, -45.2, 3.4, 3.2, GOLD, OUTL, 0.8);

    // 胴（分厚い胸甲）
    ctx.beginPath();
    ctx.moveTo(-14, -64); ctx.quadraticCurveTo(0, -70, 14, -64);
    ctx.lineTo(11, -45); ctx.lineTo(-11, -45); ctx.closePath();
    const bg = ctx.createLinearGradient(-12, -66, 12, -46);
    bg.addColorStop(0, '#eef4ff'); bg.addColorStop(0.45, STEEL); bg.addColorStop(1, '#63708e');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.5; ctx.stroke();
    // 胸甲の中央ラインと金の縁
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, -67); ctx.lineTo(0, -47); ctx.stroke();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-12, -62); ctx.quadraticCurveTo(0, -56, 12, -62); ctx.stroke();
    // 胸の紋章
    star(ctx, 0, -57, 5.4, 2.2, 4, GOLD, OUTL, 0.8, 0.3);
    ell(ctx, 0, -57, 1.8, 1.8, '#fffbe8', OUTL, 0.5);
    // 鎖の下地（首元）
    ctx.fillStyle = '#8d9ab6'; ctx.beginPath(); ctx.ellipse(0, -64, 9, 4, 0, 0, TAU); ctx.fill();

    // 後ろ腕（分厚い籠手）
    limb(ctx, [[-12, -60], [(-12 + B[0]) / 2 - 3, (-60 + B[1]) / 2], B], 8.0, '#8d9ab6', OUTL);
    ell(ctx, B[0], B[1], 5.4, 5.2, DARKSTEEL, OUTL, 1.3);
    // 後ろの大肩当て
    ell(ctx, -13, -60, 10.5, 8.4, '#9aa8c6', OUTL, 1.5);
    ell(ctx, -13, -61.5, 7.2, 4.4, '#c8d4e8', null, 0, -0.2);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.0; ctx.beginPath(); ctx.arc(-13, -60, 10.0, 2.4, 4.2); ctx.stroke();
    poly(ctx, [[-21, -64], [-25, -74], [-15, -65]], GOLD, OUTL, 0.9);

    // 頭（騎士兜＋赤い飾り羽）
    // 兜の後ろ
    ell(ctx, 2, -81, 16.0, 15.4, STEEL, OUTL, 1.5);
    // 赤い飾り羽
    ctx.beginPath();
    ctx.moveTo(-2, -94);
    ctx.bezierCurveTo(-8, -104, 2 - sway * 0.4, -108, 10, -104);
    ctx.bezierCurveTo(6 + sway * 0.4, -102, 8, -98, 4, -94);
    ctx.closePath(); ctx.fillStyle = '#c2364e'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.2; ctx.stroke();
    // 顔の開口部
    ell(ctx, 3, -77, 12.4, 12.2, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#3d8fe8', dark: '#123c78', expr: o.expr || 'calm', brow: '#3a4a6a' }, P, o);
    // 兜の額当てと頬当て
    ctx.beginPath();
    ctx.moveTo(-12, -80);
    ctx.quadraticCurveTo(2, -94, 17, -80);
    ctx.lineTo(19, -70); ctx.quadraticCurveTo(15, -74, 13, -82);
    ctx.quadraticCurveTo(2, -89, -9, -82);
    ctx.quadraticCurveTo(-11, -74, -15, -68);
    ctx.closePath();
    const hg = ctx.createLinearGradient(-12, -92, 16, -70);
    hg.addColorStop(0, '#eef4ff'); hg.addColorStop(0.5, STEEL); hg.addColorStop(1, '#6f7e9e');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.4; ctx.stroke();
    // 額の金の冠飾り
    poly(ctx, [[-4, -88], [2, -98], [9, -87]], GOLD, OUTL, 1.0);
    ell(ctx, 2, -90.5, 2.0, 2.4, c.glow, OUTL, 0.6);
    // 頬当ての金リベット
    ell(ctx, -10.5, -74, 1.5, 1.5, GOLD, OUTL, 0.5);
    ell(ctx, 15, -74, 1.5, 1.5, GOLD, OUTL, 0.5);
    // サイドの鉄の翼飾り
    poly(ctx, [[15, -86], [25, -92], [20, -79]], '#c8d4e8', OUTL, 1.0);
    poly(ctx, [[-11, -86], [-21, -92], [-16, -79]], '#c8d4e8', OUTL, 1.0);

    // 大剣（幅広クレイモア）
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    // 柄
    rr(ctx, -24, -2.8, 26, 5.6, 2.2, '#3a2c3c', OUTL, 1.2);
    rr(ctx, -24, -2.8, 8, 5.6, 2.4, GOLD, OUTL, 0.9);
    ell(ctx, -24, 0, 3.4, 4.8, GOLD, OUTL, 1.0);
    // 十字ガード
    rr(ctx, 0, -13, 6.5, 26, 2.4, GOLD, OUTL, 1.1);
    ell(ctx, 3.2, 0, 4.2, 4.2, c.glow, OUTL, 0.8);
    // 幅広の刃
    ctx.beginPath();
    ctx.moveTo(6, -6.4);
    ctx.lineTo(50, -9.0);
    ctx.lineTo(66, -3.5);
    ctx.lineTo(72, 0);
    ctx.lineTo(66, 3.5);
    ctx.lineTo(50, 9.0);
    ctx.lineTo(6, 6.4);
    ctx.closePath();
    const blg = ctx.createLinearGradient(8, -8, 70, 8);
    blg.addColorStop(0, '#f2f7ff'); blg.addColorStop(0.35, '#c6d2e6'); blg.addColorStop(0.6, '#8d9ab6'); blg.addColorStop(1, '#dfe8f8');
    ctx.fillStyle = blg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 刃筋
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(64, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,74,104,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(9, -4.4); ctx.lineTo(50, -6.2); ctx.moveTo(9, 4.4); ctx.lineTo(50, 6.2); ctx.stroke();
    // 刻印
    star(ctx, 30, 0, 4.2, 1.7, 4, GOLD, OUTL, 0.6, t * 0.2);
    ctx.restore();

    // 前腕＋手前の大肩当て
    limb(ctx, [[12, -60], [(12 + HH[0]) / 2 + 3, (-60 + HH[1]) / 2], HH], 8.4, '#9aa8c6', OUTL);
    ell(ctx, HH[0], HH[1], 5.6, 5.4, DARKSTEEL, OUTL, 1.3);
    ell(ctx, 13, -61, 11.2, 8.8, '#9aa8c6', OUTL, 1.5);
    ell(ctx, 13, -62.5, 7.6, 4.6, '#d3deef', null, 0, 0.15);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(13, -61, 10.8, 2.3, 4.1); ctx.stroke();
    poly(ctx, [[22, -65], [27, -76], [16, -66]], GOLD, OUTL, 0.9);

    // 叩きつけの衝撃
    if ((P.pose === 'slam' || P.pose === 'slash' || P.pose === 'burst') && sw > 0.5) {
      ctx.strokeStyle = 'rgba(255,244,200,0.7)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(HH[0] + 34, HH[1], 26, -0.8, 0.8); ctx.stroke();
    }
  }
  H.register('titania', drawTitania);

  /* =========================================================
   *  ジゼル — 毒の調合師（フラスコ散布器）
   * ========================================================= */
  function drawGiselle(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 2.9) * 3.4 + (P.pose === 'run' ? 7 : 0) + (P.pose === 'jump' ? 7 : 0) + (P.pose === 'rise' ? 4 : 0) + (P.pose === 'dash' ? 10 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(28,46,22,0.82)';
    const GREEN = c.main, LIME = c.sub, PLUM = c.hair;

    // ゆるく垂らした後ろ髪（紫プラム）
    ctx.beginPath();
    ctx.moveTo(-2, -90);
    ctx.bezierCurveTo(-22, -88, -28, -68, -27 - sway * 0.4, -45 + sway * 0.4);
    ctx.quadraticCurveTo(-24, -34 + sway * 0.4, -17, -30 + sway * 0.4);
    ctx.quadraticCurveTo(-18, -48, -9, -62);
    ctx.closePath();
    const hg = ctx.createLinearGradient(-26, -86, -4, -34);
    hg.addColorStop(0, '#9a7aa8'); hg.addColorStop(0.45, PLUM); hg.addColorStop(1, '#3f2a4e');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    curve(ctx, [-11, -84, -20, -72, -22 - sway * 0.3, -54 + sway * 0.4, -19 - sway * 0.3, -40 + sway * 0.4], LIME, 2.0);

    // 脚（網タイツ風＋緑のブーツ）
    H.drawLegs(ctx, c, P, o, '#463f62', '#5f8f3a', LIME, '#243c18');
    // ブーツのベルト
    rr(ctx, -10, -17, 8, 3.0, 1.2, '#2c4a1c', OUTL, 0.6);
    rr(ctx, 3, -17, 8, 3.0, 1.2, '#2c4a1c', OUTL, 0.6);

    // 白衣の裾（後ろ）
    ctx.beginPath();
    ctx.moveTo(-11, -46);
    ctx.quadraticCurveTo(-22, -33, -24 - sway * 0.4, -16 + sway * 0.3);
    ctx.quadraticCurveTo(-14, -10, -4, -15);
    ctx.lineTo(4, -44);
    ctx.closePath();
    ctx.fillStyle = '#f3f8ea'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 裾の毒ライン
    ctx.strokeStyle = GREEN; ctx.lineWidth = 2.0; ctx.beginPath(); ctx.moveTo(-22 - sway * 0.3, -17 + sway * 0.3); ctx.quadraticCurveTo(-14, -12, -5, -16); ctx.stroke();

    // 白衣の前裾＋エプロン
    ctx.beginPath();
    ctx.moveTo(-9, -45); ctx.lineTo(9, -45);
    ctx.lineTo(15, -20); ctx.lineTo(8, -17); ctx.lineTo(2, -23); ctx.lineTo(0, -15); ctx.lineTo(-2, -23); ctx.lineTo(-8, -17); ctx.lineTo(-15, -20);
    ctx.closePath();
    ctx.fillStyle = '#f6faef'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 汚れ染み（毒の緑）
    ell(ctx, 6, -28, 3.2, 2.4, 'rgba(139,212,80,0.45)', null, 0, 0.4);
    ell(ctx, -6, -23, 2.2, 1.8, 'rgba(139,212,80,0.4)');
    ell(ctx, 9, -20, 1.6, 1.4, 'rgba(139,212,80,0.35)');

    // 胴（白シャツ＋茶緑のベスト）
    ctx.beginPath();
    ctx.moveTo(-11, -62); ctx.quadraticCurveTo(0, -66, 11, -62);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    ctx.fillStyle = '#f8fcf0'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // ベスト
    poly(ctx, [[-11, -62], [-2, -60], [-2, -45], [-9, -45]], '#4a6b2e', OUTL, 0.9);
    poly(ctx, [[11, -62], [2, -60], [2, -45], [9, -45]], '#4a6b2e', OUTL, 0.9);
    // ベストの前合わせ
    ctx.strokeStyle = LIME; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-3, -60); ctx.lineTo(-2, -45); ctx.moveTo(3, -60); ctx.lineTo(2, -45); ctx.stroke();
    // 小さな試験管（胸ポケット）
    rr(ctx, 4.5, -57, 3.6, 9, 1.6, 'rgba(190,240,150,0.9)', OUTL, 0.7);
    rr(ctx, 4.5, -52, 3.6, 4, 1.4, '#b6ff5a', null, 0);
    // ベルト＋薬品ポーチ
    rr(ctx, -9.6, -47.6, 19.2, 5.0, 2.0, '#3a2a22', OUTL, 0.9);
    // 腰の薬品瓶3本
    rr(ctx, -9, -45, 4.4, 9, 1.6, '#d9ffb0', OUTL, 0.8); rr(ctx, -9, -39, 4.4, 3, 1.4, '#7ed957', null, 0);
    rr(ctx, 4.6, -45, 4.4, 9, 1.6, '#d9ffb0', OUTL, 0.8); rr(ctx, 4.6, -39, 4.4, 3, 1.4, '#b6ff5a', null, 0);
    rr(ctx, 8.6, -42, 3.6, 8, 1.4, '#e8d0ff', OUTL, 0.7); rr(ctx, 8.6, -37, 3.6, 3, 1.2, '#b06aff', null, 0);
    ell(ctx, 0, -45, 2.8, 2.6, GREEN, OUTL, 0.8);

    // 後ろ腕（白衣の袖＋手袋）
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 5.4, '#f3f8ea', OUTL);
    ell(ctx, -10, -59, 6.4, 5.4, '#eaf3dc', OUTL, 1.1);
    ell(ctx, B[0], B[1], 3.4, 3.3, '#5f8f3a', OUTL, 1.0);

    // 頭
    ell(ctx, 2, -77, 14.6, 14.0, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#6fbf3a', dark: '#335f1a', expr: o.expr || 'grin', brow: '#6a4a7a', fang: true }, P, o);
    // 前髪（無造作なカールバング）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-16, -92, -5, -98, 6, -97);
    ctx.bezierCurveTo(18, -96, 23, -86, 20, -72);
    ctx.bezierCurveTo(17, -80, 13, -84, 8, -85);
    ctx.quadraticCurveTo(6, -79, 2, -76);
    ctx.quadraticCurveTo(0, -81, -4, -85);
    ctx.quadraticCurveTo(-7, -80, -10, -75);
    ctx.lineTo(-13, -84);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-7, -88, 0, -94, 8, -94, 14, -88], c.hair2, 2.0);
    // 跳ね毛
    poly(ctx, [[-9, -95], [-15, -103], [-3, -97]], c.hair, OUTL, 0.9);
    poly(ctx, [[6, -98], [10, -106], [13, -97]], c.hair, OUTL, 0.9);
    poly(ctx, [[16, -84], [23, -92], [21, -80]], c.hair, OUTL, 0.9);
    // 耳の試験管ピアス
    rr(ctx, 16, -74, 3.0, 7.6, 1.4, 'rgba(200,255,160,0.9)', OUTL, 0.7);
    rr(ctx, 16, -69.5, 3.0, 3.2, 1.2, '#8bd450', null, 0);

    // 大きなお茶目な魔女帽（だらりと折れた先端＋試験管飾り）
    ctx.save();
    ctx.translate(1, -87); ctx.rotate(-0.1 + P.lean * 0.25);
    // つば（前後に大きく広い）
    ell(ctx, -2, 0, 33, 8.0, '#3f5a26', OUTL, 1.5);
    ctx.strokeStyle = LIME; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.ellipse(-2, -0.6, 30, 6.3, 0, 0.2, Math.PI - 0.2); ctx.stroke();
    // 円錐（折れ曲がる）
    ctx.beginPath();
    ctx.moveTo(-19, -2);
    ctx.bezierCurveTo(-17, -22, -4, -34, 10, -34);
    ctx.bezierCurveTo(24, -34, 36, -24, 42, -12 + Math.sin(t * 2 + 0.4) * 2);
    ctx.bezierCurveTo(32, -18, 20, -20, 17, -10);
    ctx.bezierCurveTo(16, -6, 18, -3, 20, -1);
    ctx.quadraticCurveTo(0, 5, -19, -2);
    ctx.closePath();
    const hatG = ctx.createLinearGradient(-14, -34, 22, -2);
    hatG.addColorStop(0, '#8fbe5e'); hatG.addColorStop(0.5, '#5f8f3a'); hatG.addColorStop(1, '#2f4a1c');
    ctx.fillStyle = hatG; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.45; ctx.stroke();
    // 緑の帯
    ctx.strokeStyle = LIME; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18, -8); ctx.quadraticCurveTo(0, -1, 19, -8); ctx.stroke();
    // 斑点
    ell(ctx, 8, -24, 4.2, 3.0, 'rgba(215,255,122,0.65)', null, 0, 0.3);
    ell(ctx, 21, -22, 3.2, 2.4, 'rgba(215,255,122,0.55)', null, 0, -0.3);
    ell(ctx, -6, -20, 2.6, 2.0, 'rgba(215,255,122,0.55)');
    // 帯の飾り（小さな丸フラスコ）
    ell(ctx, 8, -9.5, 4.4, 4.4, 'rgba(214,255,150,0.9)', OUTL, 0.9);
    ell(ctx, 8, -8.2, 3.0, 2.8, '#8bd450', null, 0);
    rr(ctx, 6.6, -16, 2.8, 4.0, 1.2, '#c4a26a', OUTL, 0.6);
    // 折れた先端の飾り
    ctx.strokeStyle = LIME; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(41, -12 + Math.sin(t * 2 + 0.4) * 2); ctx.lineTo(44, -5); ctx.stroke();
    ell(ctx, 44.5, -3, 2.6, 2.8, LIME, OUTL, 0.7);
    ctx.restore();

    // フラスコ散布器
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    // 柄（木製＋真鍮）
    rr(ctx, -16, -2.6, 30, 5.2, 2.2, '#7a5234', OUTL, 1.1);
    rr(ctx, -16, -2.6, 8, 5.2, 2.4, '#c4a26a', OUTL, 0.8);
    // 丸い硝子瓶（手前にぶら下がる）
    const fx = 11, fy = 2;
    ell(ctx, fx, fy, 13.2, 12.6, 'rgba(214,255,190,0.38)', OUTL, 1.3);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(fx, fy + 1, 10.8, 10.2, 0, 0, TAU); ctx.clip();
    // 揺れる毒液
    const lvl = fy - 1 + Math.sin(t * 5) * 1.2;
    ctx.fillStyle = c.main;
    ctx.beginPath(); ctx.moveTo(fx - 12, lvl + 2);
    ctx.quadraticCurveTo(fx - 4, lvl - 3, fx + 2, lvl);
    ctx.quadraticCurveTo(fx + 8, lvl + 3, fx + 12, lvl - 1);
    ctx.lineTo(fx + 12, fy + 14); ctx.lineTo(fx - 12, fy + 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(215,255,122,0.65)';
    ctx.beginPath(); ctx.moveTo(fx - 10, lvl + 5); ctx.quadraticCurveTo(fx, lvl + 2, fx + 10, lvl + 5); ctx.lineTo(fx + 10, lvl + 8); ctx.quadraticCurveTo(fx, lvl + 5, fx - 10, lvl + 8); ctx.closePath(); ctx.fill();
    // 液中の気泡
    for (let i = 0; i < 3; i++) {
      const bt = (t * 0.8 + i * 0.37) % 1;
      ell(ctx, fx - 5 + i * 4.6 + Math.sin(t * 4 + i) * 1.2, fy + 8 - bt * 12, 1.6 + (i % 2) * 0.6, 1.6 + (i % 2) * 0.6, 'rgba(240,255,210,0.8)', 'rgba(255,255,255,0.6)', 0.5);
    }
    ctx.restore();
    // ガラスの光
    curve(ctx, [fx - 8, fy - 7, fx - 5, fy - 10, fx, fy - 11, fx + 4, fy - 10], 'rgba(255,255,255,0.8)', 1.8);
    // 瓶の口（コルク＋散布ノズル）
    rr(ctx, fx - 4.6, fy - 16, 9.2, 5.0, 1.8, '#c4a26a', OUTL, 0.9);
    rr(ctx, fx - 2.6, fy - 21, 5.2, 5.4, 1.6, '#8a6a3a', OUTL, 0.8);
    rr(ctx, fx + 2, fy - 24, 22, 4.4, 2.0, '#b8a070', OUTL, 1.0);
    ell(ctx, fx + 24.5, fy - 21.8, 2.6, 3.6, '#8bd450', OUTL, 0.9);
    ctx.restore();

    // 前腕（白衣の袖＋手袋）
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 5.4, '#eaf3dc', OUTL);
    ell(ctx, 10, -59, 6.4, 5.4, '#f3f8ea', OUTL, 1.1);
    ctx.strokeStyle = GREEN; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(7, -57); ctx.lineTo(13, -55); ctx.stroke();
    ell(ctx, HH[0], HH[1], 3.4, 3.3, '#5f8f3a', OUTL, 1.0);

    // 漂う毒の泡
    for (let i = 0; i < 4; i++) {
      const bt = (t * 0.55 + i * 0.27) % 1;
      ell(ctx, 24 + Math.sin(i * 2.2 + t * 2) * 12, -58 - bt * 28, 2.2 + i % 2, 2.2 + i % 2, i % 2 ? 'rgba(215,255,122,0.5)' : 'rgba(139,212,80,0.45)', 'rgba(220,255,190,0.75)', 0.6);
    }
  }
  H.register('giselle', drawGiselle);

  /* =========================================================
   *  カグラ — 雨宿りの和傘使い（和傘）
   * ========================================================= */
  function drawKagura(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 2.6) * 3.2 + (P.pose === 'run' ? 6 : 0) + (P.pose === 'jump' ? 7 : 0) + (P.pose === 'rise' ? 5 : 0) + (P.pose === 'dash' ? 10 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(18,26,72,0.84)';
    const BLUE = c.main, PINK = c.sub, NAVY = c.dark, CREAM = c.light;

    // 長い黒髪（姫カットの後ろ）
    ctx.beginPath();
    ctx.moveTo(-2, -92);
    ctx.bezierCurveTo(-24, -92, -31, -70, -29 - sway * 0.4, -40 + sway * 0.4);
    ctx.quadraticCurveTo(-28, -26 + sway * 0.4, -22, -20 + sway * 0.4);
    ctx.lineTo(-12, -24 + sway * 0.3);
    ctx.quadraticCurveTo(-18, -42, -8, -60);
    ctx.closePath();
    const hg = ctx.createLinearGradient(-28, -88, -4, -26);
    hg.addColorStop(0, '#4a4880'); hg.addColorStop(0.45, c.hair); hg.addColorStop(1, '#151330');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.4; ctx.stroke();
    curve(ctx, [-12, -86, -21, -72, -24 - sway * 0.3, -50 + sway * 0.4, -23 - sway * 0.3, -32 + sway * 0.4], BLUE, 2.1);

    // 帯の大きな結び目（後ろ）
    ctx.save();
    ctx.translate(-10, -46);
    poly(ctx, [[0, 0], [-15, -10 + sway * 0.2], [-13, 6], [-2, 5]], PINK, OUTL, 1.1);
    poly(ctx, [[0, 0], [10, -12 + sway * 0.2], [14, 2], [4, 6]], PINK, OUTL, 1.1);
    poly(ctx, [[-13, 3], [-20 - sway * 0.4, 22 + sway * 0.3], [-11, 24 + sway * 0.3], [-4, 6]], '#ffd166', OUTL, 0.9);
    ctx.restore();

    // 脚（白足袋＋黒い草履）
    H.drawLegs(ctx, c, P, o, c.skin, CREAM, PINK, '#3a2228');

    // 着物の裾（藍色に雨の波紋）
    ctx.beginPath();
    ctx.moveTo(-10, -45); ctx.lineTo(10, -45);
    ctx.quadraticCurveTo(17, -34, 18, -18);
    ctx.quadraticCurveTo(8, -14, 0, -17);
    ctx.quadraticCurveTo(-9, -13, -18, -18);
    ctx.quadraticCurveTo(-17, -34, -10, -45);
    ctx.closePath();
    const kg = ctx.createLinearGradient(0, -45, 0, -15);
    kg.addColorStop(0, '#2f4a9e'); kg.addColorStop(0.55, BLUE); kg.addColorStop(1, '#a9c4ff');
    ctx.fillStyle = kg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    // 波紋模様
    ctx.strokeStyle = 'rgba(234,240,255,0.8)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-10 + i * 11, -18, 4.6, Math.PI, 0); ctx.stroke(); }
    // 雨粒のデザイン
    poly(ctx, [[-8, -30], [-6, -24], [-8, -22], [-10, -24]], PINK, null, 0);
    poly(ctx, [[5, -36], [7, -30], [5, -28], [3, -30]], 'rgba(255,255,255,0.85)', null, 0);
    ell(ctx, 10, -25, 1.8, 2.4, PINK);

    // 胴（藍の着物＋ピンクの襟＋帯）
    ctx.beginPath();
    ctx.moveTo(-11, -62); ctx.quadraticCurveTo(0, -66, 11, -62);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    ctx.fillStyle = BLUE; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 白い半襟とピンクの襟
    poly(ctx, [[-9, -63], [2, -52], [4, -55], [-7, -65]], CREAM, OUTL, 0.8);
    poly(ctx, [[11, -63], [3, -51], [0, -54], [8, -64]], PINK, OUTL, 0.8);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-8, -63); ctx.lineTo(2, -53); ctx.stroke();
    // 帯（大）
    rr(ctx, -10.5, -47.6, 21, 8.4, 3.0, PINK, OUTL, 1.1);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-10, -45.6); ctx.lineTo(10, -45.6); ctx.moveTo(-10, -41.4); ctx.lineTo(10, -41.4); ctx.stroke();
    // 帯締めの飾り
    rr(ctx, -1.6, -47.6, 4.2, 8.4, 1.4, '#ffd166', OUTL, 0.7);
    ell(ctx, 0.5, -43.4, 1.8, 1.8, BLUE, OUTL, 0.6);

    // 後ろ腕（着物の長い袖）
    const Bm = [(-9 + B[0]) / 2 - 3, (-58 + B[1]) / 2 - 1];
    limb(ctx, [[-10, -58], Bm, B], 8.8, BLUE, OUTL);
    limb(ctx, [[-10, -58], Bm], 8.8, BLUE, null);
    poly(ctx, [[-14, -54], [-24, -34 + sway * 0.3], [-13, -30 + sway * 0.3], [-8, -48]], BLUE, OUTL, 1.1);
    poly(ctx, [[-17, -42], [-21, -33 + sway * 0.3], [-14, -31 + sway * 0.3]], PINK, OUTL, 0.7);
    ell(ctx, B[0], B[1], 3.2, 3.2, c.skin, OUTL, 0.9);

    // 頭
    ell(ctx, 2, -77, 14.6, 14.0, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#4a7cff', dark: '#162e8a', expr: o.expr || 'calm', brow: '#22203c' }, P, o);
    // 前髪（姫カットの真っ直ぐバング＋サイド）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-16, -93, -4, -98, 6, -97);
    ctx.bezierCurveTo(17, -96, 22, -85, 19, -72);
    ctx.lineTo(16, -81); ctx.lineTo(12, -81); ctx.lineTo(10, -79); ctx.quadraticCurveTo(5, -82, -1, -80);
    ctx.lineTo(-5, -79); ctx.lineTo(-8, -81); ctx.lineTo(-13, -72);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-8, -89, -2, -94, 6, -94, 13, -89], '#5a58a0', 2.0);
    // 姫カットのサイドロック
    ctx.beginPath(); ctx.moveTo(-12, -80); ctx.lineTo(-15, -56 + sway * 0.15); ctx.lineTo(-8, -55 + sway * 0.15); ctx.lineTo(-6, -80); ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(13, -80); ctx.lineTo(16, -56 + sway * 0.15); ctx.lineTo(9, -55 + sway * 0.15); ctx.lineTo(8, -80); ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.stroke();
    // 髪飾り（花簪＋垂れ飾り）
    ctx.save();
    ctx.translate(15, -86); ctx.rotate(0.3);
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 + 0.3;
      ell(ctx, Math.cos(a) * 4.4, Math.sin(a) * 4.0, 3.6, 2.8, PINK, OUTL, 0.8, a);
    }
    ell(ctx, 0, 0, 2.2, 2.2, '#ffd166', OUTL, 0.6);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(2, 3); ctx.quadraticCurveTo(4, 10, 1, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, 3); ctx.quadraticCurveTo(-2, 9, -4, 14); ctx.stroke();
    ell(ctx, 1, 17, 1.6, 2.0, PINK, OUTL, 0.5);
    ell(ctx, -4, 15, 1.4, 1.8, '#ffd166', OUTL, 0.5);
    ctx.restore();

    // 和傘（大きく開いた傘）
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    // 傘の柄（竹）
    rr(ctx, -52, -2.2, 116, 4.4, 2.0, '#8a6a3a', OUTL, 1.1);
    rr(ctx, -52, -2.6, 12, 5.2, 2.4, '#3a2a4e', OUTL, 0.9);
    rr(ctx, 60, -3.0, 5, 6.0, 1.5, PINK, OUTL, 0.8);
    // 傘の骨（開いた和傘・上向き）
    ctx.save();
    ctx.translate(46, -2);
    // 骨組み（奥）
    ctx.strokeStyle = '#5a3a2a'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const bx = -30 + i * 15;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(bx, -44 - Math.abs(i - 2) * 3 + 4); ctx.stroke();
    }
    // 傘紙（扇形のドーム）
    ctx.beginPath();
    ctx.moveTo(-39, -12);
    ctx.quadraticCurveTo(-34, -42, -16, -52);
    ctx.quadraticCurveTo(0, -58, 16, -52);
    ctx.quadraticCurveTo(34, -42, 39, -12);
    ctx.quadraticCurveTo(24, -4, 12, -8);
    ctx.quadraticCurveTo(0, -1, -12, -8);
    ctx.quadraticCurveTo(-24, -4, -39, -12);
    ctx.closePath();
    const ug = ctx.createLinearGradient(0, -56, 0, -6);
    ug.addColorStop(0, '#4f7cff'); ug.addColorStop(0.5, BLUE); ug.addColorStop(1, '#1e2f80');
    ctx.fillStyle = ug; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.5; ctx.stroke();
    // 傘紙の雨の筋
    ctx.strokeStyle = 'rgba(234,240,255,0.4)'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) {
      const bx = -30 + i * 15;
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(bx, -44 - Math.abs(i - 2) * 3 + 4); ctx.stroke();
    }
    // 赤い傘の縁と星模様
    ctx.strokeStyle = PINK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-38, -12); ctx.quadraticCurveTo(-24, -4, -12, -8); ctx.quadraticCurveTo(0, -1, 12, -8); ctx.quadraticCurveTo(24, -4, 38, -12); ctx.stroke();
    ell(ctx, -16, -30, 4.6, 4.6, 'rgba(255,143,184,0.85)', null, 0);
    star(ctx, 4, -36, 5.0, 2.2, 4, 'rgba(255,255,255,0.9)', null, 0, 0.4);
    ell(ctx, 20, -26, 3.2, 3.2, 'rgba(255,209,102,0.9)');
    // 雨粒のしずく
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.9 + i * 0.37) % 1;
      poly(ctx, [[-28 + i * 22, 4 + k * 26], [-26 + i * 22, 9 + k * 26], [-30 + i * 22, 9 + k * 26]], 'rgba(190,225,255,' + (1 - k).toFixed(2) + ')', null, 0);
    }
    ctx.restore();
    ctx.restore();

    // 前腕（着物の長い袖）
    const Hm = [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2 - 1];
    limb(ctx, [[10, -58], Hm, HH], 9.0, BLUE, OUTL);
    limb(ctx, [[10, -58], Hm], 9.0, BLUE, null);
    // 袖のたれ（手前）
    poly(ctx, [[4, -54], [12, -36 + sway * 0.2], [24, -34], [22, -50]], BLUE, OUTL, 1.1);
    poly(ctx, [[8, -42], [13, -35 + sway * 0.2], [20, -36]], PINK, OUTL, 0.7);
    ell(ctx, 10, -59, 5.8, 5.0, '#3a5ab8', OUTL, 1.0);
    ell(ctx, HH[0], HH[1], 3.3, 3.2, c.skin, OUTL, 0.9);

    // 雨のしずく（周囲）
    if (P.pose === 'cast' || P.pose === 'burst' || P.pose === 'spin' || P.pose === 'thrust') {
      ctx.strokeStyle = 'rgba(190,225,255,0.75)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const k = (t * 1.3 + i * 0.25) % 1;
        const rx = 22 + i * 11, ry = -70 + k * 40;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 8); ctx.stroke();
      }
    }
  }
  H.register('kagura', drawKagura);

  /* =========================================================
   *  ミラ — 絡繰りの人形遣い（操り人形＋操作棒）
   * ========================================================= */
  function drawMira(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 3.3) * 3.2 + (P.pose === 'run' ? 7 : 0) + (P.pose === 'jump' ? 8 : 0) + (P.pose === 'rise' ? 6 : 0) + (P.pose === 'dash' ? 11 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(64,22,64,0.82)';
    const PINK = c.main, AQUA = c.sub, GOLD = c.hair;
    const bob = Math.sin(t * 2.4 + 0.6) * 2.2;

    // 道化師フードの垂れた2本の角（後ろ）
    for (let k = 0; k < 2; k++) {
      const dir = k === 0 ? -1 : 1;
      const ex = 2 + dir * (25 + Math.sin(t * 2.6 + k * 1.4) * 3);
      const ey = -64 + sway * 0.3 + k * 5;
      ctx.beginPath();
      ctx.moveTo(2 + dir * 9, -87);
      ctx.quadraticCurveTo(2 + dir * 21, -86 + k * 3, ex, ey - 4);
      ctx.quadraticCurveTo(2 + dir * 18, -72 + k * 2, 2 + dir * 8, -78);
      ctx.closePath();
      ctx.fillStyle = k === 0 ? PINK : AQUA; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
      // 先の鈴
      ell(ctx, ex, ey, 3.6, 3.6, GOLD, OUTL, 0.9);
      ctx.strokeStyle = OUTL; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(ex - 2.4, ey); ctx.lineTo(ex + 2.4, ey); ctx.stroke();
      ell(ctx, ex - 1, ey - 1, 0.9, 0.9, '#ffffff');
    }

    // 小さなマント（後ろ・左右で色違いのパッチワーク）
    poly(ctx, [[-10, -62], [-22 - sway * 0.4, -40 + sway * 0.3], [-18 - sway * 0.4, -26 + sway * 0.2], [-8, -36], [0, -44]], PINK, OUTL, 1.25);
    poly(ctx, [[10, -62], [22 + sway * 0.4, -40 + sway * 0.3], [18 + sway * 0.4, -26 + sway * 0.2], [8, -36], [0, -44]], AQUA, OUTL, 1.25);
    // パッチワークの縫い目
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.0; ctx.setLineDash([3, 2]);
    ctx.beginPath(); ctx.moveTo(-15, -46); ctx.lineTo(-11, -32); ctx.moveTo(15, -46); ctx.lineTo(11, -32); ctx.stroke();
    ctx.setLineDash([]);
    ell(ctx, -6, -46, 3.0, 3.0, GOLD, OUTL, 0.8);
    ell(ctx, 6, -46, 3.0, 3.0, GOLD, OUTL, 0.8);
    ell(ctx, 0, -44, 4.0, 4.0, PINK, OUTL, 0.9);
    ell(ctx, 0, -44, 1.8, 1.8, '#fff3c2');

    // 脚（縞のタイツ＋おもちゃのブーツ）
    H.drawLegs(ctx, c, P, o, '#fff3fa', '#ffbe3c', PINK, '#5a3a2a');
    // ブーツの先の鈴
    ell(ctx, -5, -4, 2.0, 2.0, AQUA, OUTL, 0.6);
    ell(ctx, 10, -4, 2.0, 2.0, PINK, OUTL, 0.6);

    // パッチワークのショートパンツ＋ペプラム
    ctx.beginPath();
    ctx.moveTo(-9, -45); ctx.lineTo(9, -45);
    ctx.lineTo(14, -33); ctx.lineTo(6, -29); ctx.lineTo(0, -34); ctx.lineTo(-6, -29); ctx.lineTo(-14, -33);
    ctx.closePath();
    ctx.fillStyle = AQUA; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 左右で色分け
    ctx.beginPath(); ctx.moveTo(0, -45); ctx.lineTo(9, -45); ctx.lineTo(14, -33); ctx.lineTo(6, -29); ctx.lineTo(0, -34); ctx.closePath();
    ctx.fillStyle = PINK; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.0; ctx.stroke();
    star(ctx, -6, -37, 3.0, 1.2, 4, '#fff3c2', null, 0, 0.3);
    star(ctx, 7, -37, 3.0, 1.2, 4, '#fff3c2', null, 0, 0.5);

    // 胴（左右で色違いの道化師ベスト）
    ctx.beginPath();
    ctx.moveTo(-9, -61); ctx.quadraticCurveTo(0, -64, 9, -61);
    ctx.lineTo(8, -44); ctx.lineTo(-8, -44); ctx.closePath();
    ctx.fillStyle = '#fff8f0'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    poly(ctx, [[-9, -61], [0, -62], [0, -44], [-8, -44]], PINK, OUTL, 0.9);
    poly(ctx, [[9, -61], [0, -62], [0, -44], [8, -44]], AQUA, OUTL, 0.9);
    // 大きなジグザグのボタン
    ell(ctx, 0, -58, 1.9, 1.9, GOLD, OUTL, 0.6);
    ell(ctx, 0, -53, 1.9, 1.9, GOLD, OUTL, 0.6);
    ell(ctx, 0, -48, 1.9, 1.9, GOLD, OUTL, 0.6);
    // フリルの襟
    for (let i = 0; i < 5; i++) ell(ctx, -8 + i * 4, -62 - (i % 2) * 1.2, 3.6, 3.0, '#fff3c2', OUTL, 0.7);
    // 腰のリボン
    rr(ctx, -8.4, -46.6, 16.8, 4.0, 1.8, '#3a2a5a', OUTL, 0.8);

    // 後ろ腕（半分割の袖）
    limb(ctx, [[-8, -57], [(-8 + B[0]) / 2 - 2, (-57 + B[1]) / 2], B], 5.0, c.skin, OUTL);
    ell(ctx, -9, -58, 5.6, 4.8, AQUA, OUTL, 1.0);
    ell(ctx, B[0], B[1], 3.0, 3.0, '#fff8f0', OUTL, 0.9);

    // 頭
    ell(ctx, 2, -77, 14.0, 13.6, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#ff4f9e', dark: '#8a1650', expr: o.expr || 'grin', brow: '#c47a9a', fang: false }, P, o);
    // 前髪（金のくるんとしたバング）
    ctx.beginPath();
    ctx.moveTo(-12, -76);
    ctx.bezierCurveTo(-15, -90, -5, -95, 5, -94);
    ctx.bezierCurveTo(16, -93, 21, -84, 18, -72);
    ctx.bezierCurveTo(16, -79, 12, -83, 7, -84);
    ctx.quadraticCurveTo(3, -77, -1, -79);
    ctx.quadraticCurveTo(-4, -84, -8, -82);
    ctx.quadraticCurveTo(-10, -77, -12, -73);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.25; ctx.stroke();
    curve(ctx, [-7, -87, -1, -91, 6, -90, 12, -86], '#fff0b8', 2.0);
    // 道化師フード（頭の上を覆う・左右で色違い）
    ctx.beginPath();
    ctx.moveTo(-13, -80);
    ctx.quadraticCurveTo(-15, -95, 1, -98);
    ctx.quadraticCurveTo(17, -96, 19, -80);
    ctx.quadraticCurveTo(11, -88, 2, -87);
    ctx.quadraticCurveTo(-6, -88, -13, -80);
    ctx.closePath();
    ctx.fillStyle = PINK; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, -98);
    ctx.quadraticCurveTo(17, -96, 19, -80);
    ctx.quadraticCurveTo(11, -88, 2, -87);
    ctx.closePath();
    ctx.fillStyle = AQUA; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.0; ctx.stroke();
    // フードの縁（金のギザギザ）
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-10 + i * 6.4, -81 - (i === 1 || i === 2 ? 2 : 0)); ctx.lineTo(-7 + i * 6.4, -86 - (i === 1 || i === 2 ? 2 : 0)); ctx.stroke(); }
    // 額の星
    star(ctx, 2, -91, 3.6, 1.5, 4, GOLD, OUTL, 0.6, 0.2);
    // 頬の星ペイント
    star(ctx, 12, -70, 2.6, 1.1, 4, PINK, null, 0, 0.4);
    // 耳の鈴
    ell(ctx, -11.5, -73, 2.6, 2.6, GOLD, OUTL, 0.8);
    ell(ctx, 17, -73, 2.6, 2.6, GOLD, OUTL, 0.8);

    // 操り人形（糸で吊られ、ふわふわ揺れる）
    const dx = 48 + Math.sin(t * 3.1) * 4 + (P.pose === 'cast' || P.pose === 'burst' ? 6 : 0);
    const dy = -38 + bob + (P.pose === 'jump' || P.pose === 'rise' ? -6 : 0) + (P.pose === 'spin' ? -8 : 0);
    // 操作棒（十字）
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    rr(ctx, -12, -2.0, 34, 4.0, 1.8, '#8a5a34', OUTL, 1.0);
    rr(ctx, 8, -10, 4.2, 20, 2.0, '#8a5a34', OUTL, 1.0);
    ell(ctx, 10, -10, 2.4, 2.4, GOLD, OUTL, 0.7);
    ell(ctx, 10, 10, 2.4, 2.4, GOLD, OUTL, 0.7);
    // 糸（操作棒の先→人形へ）
    ctx.strokeStyle = 'rgba(255,250,240,0.75)'; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
    const wx = dx - HH[0], wy = dy - HH[1];
    ctx.beginPath(); ctx.moveTo(10, -10); ctx.lineTo(wx, wy - 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(wx, wy - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(wx, wy - 8); ctx.stroke();
    ctx.restore();

    // 人形本体
    ctx.save();
    ctx.translate(dx, dy); ctx.rotate(Math.sin(t * 3.1 + 0.5) * 0.18);
    // 吊り糸（人形の頭まで）
    ctx.strokeStyle = 'rgba(255,250,240,0.75)'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, -14); ctx.stroke();
    // 人形の脚（ぶらぶら）
    const legSw = Math.sin(t * 5 + 1) * 3;
    limb(ctx, [[-3, -2], [-4 - legSw, 8], [-3 - legSw, 12]], 2.6, '#ffe4d0', OUTL);
    limb(ctx, [[3, -2], [4 + legSw, 8], [4 + legSw, 12]], 2.6, '#ffe4d0', OUTL);
    ell(ctx, -3 - legSw, 13, 2.6, 1.8, AQUA, OUTL, 0.7);
    ell(ctx, 4 + legSw, 13, 2.6, 1.8, PINK, OUTL, 0.7);
    // 人形の腕
    const armSw = Math.sin(t * 5) * 3;
    limb(ctx, [[-5, -10], [-11 - armSw, -6]], 2.6, '#ffe4d0', OUTL);
    limb(ctx, [[5, -10], [11 + armSw, -7]], 2.6, '#ffe4d0', OUTL);
    ell(ctx, -11.5 - armSw, -5.6, 2.0, 2.0, '#ffe4d0', OUTL, 0.7);
    ell(ctx, 11.5 + armSw, -6.6, 2.0, 2.0, '#ffe4d0', OUTL, 0.7);
    // 人形のドレス
    poly(ctx, [[-5, -12], [5, -12], [8, 1], [0, 4], [-8, 1]], PINK, OUTL, 1.0);
    poly(ctx, [[0, -12], [5, -12], [8, 1], [0, 4]], AQUA, OUTL, 0.8);
    ell(ctx, 0, -12, 3.0, 2.2, GOLD, OUTL, 0.8);
    // 人形の頭
    ell(ctx, 0, -19, 7.2, 7.0, '#fff6ee', OUTL, 1.1);
    // 人形の髪
    ctx.beginPath(); ctx.arc(0, -19, 7.4, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(2, -23, 0, -26); ctx.closePath();
    ctx.fillStyle = '#ff9ac2'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 0.9; ctx.stroke();
    // 人形の目（ボタン）
    ell(ctx, -2.6, -18, 1.5, 1.5, '#3a2040'); ell(ctx, 2.6, -18, 1.5, 1.5, '#3a2040');
    ell(ctx, -2.2, -18.4, 0.5, 0.5, '#ffffff'); ell(ctx, 3.0, -18.4, 0.5, 0.5, '#ffffff');
    ctx.strokeStyle = '#c2476e'; ctx.lineWidth = 1.0; ctx.beginPath(); ctx.arc(0, -15.4, 2.4, 0.25, Math.PI - 0.25); ctx.stroke();
    ell(ctx, 0, -9, 1.4, 1.4, GOLD, OUTL, 0.5);
    ctx.restore();

    // 前腕（左右で色違いの袖）
    limb(ctx, [[8, -57], [(8 + HH[0]) / 2 + 2, (-57 + HH[1]) / 2], HH], 5.0, c.skin, OUTL);
    ell(ctx, 9, -58, 5.8, 4.9, PINK, OUTL, 1.0);
    ell(ctx, 9, -55.5, 4.4, 1.7, '#fff3c2', null, 0);
    ell(ctx, HH[0], HH[1], 3.1, 3.0, '#fff8f0', OUTL, 0.9);

    // 人形のきらめき
    if (P.pose === 'cast' || P.pose === 'burst' || P.pose === 'spin' || P.pose === 'dash') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ell(ctx, dx, dy - 6, 17, 17, 'rgba(160,230,255,0.22)');
      ctx.restore();
      for (let i = 0; i < 3; i++) {
        const a = t * 3.4 + i * 2.1;
        star(ctx, dx + Math.cos(a) * 15, dy - 6 + Math.sin(a) * 13, 3.2, 1.3, 4, i % 2 ? AQUA : GOLD, null, 0, a);
      }
    }
  }
  H.register('mira', drawMira);
})(typeof window !== 'undefined' ? window : globalThis);
