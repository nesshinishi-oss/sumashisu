/* =========================================================
 *  スマッシュシスターズ — sprites2.js
 *  ソラ／ガーネットの描画
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const H = SS.SpriteHelpers;
  const ell = H.ell, rr = H.rr, poly = H.poly, limb = H.limb, star = H.star, curve = H.curve;

  /* =========================================================
   *  ソラ — 星の精霊
   * ========================================================= */
  function drawSora(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 3.0) * 3.5 + (P.pose === 'run' ? 7 : 0) + (P.pose === 'jump' ? 8 : 0) + (P.pose === 'rise' ? 4 : 0) + (P.pose === 'dash' ? 11 : 0) + (P.pose === 'hit' ? 6 : 0);
    const HH = H.weaponHand(P);
    const ang = P.weaponAngle;
    const sw = P.sw || 0;
    const NAVY = '#2b2166';

    // ロングヘア（後ろ）
    ctx.beginPath();
    ctx.moveTo(-12, -86);
    ctx.bezierCurveTo(-29, -78, -35, -52 + sway * 0.6, -26 + sway * 0.5, -20 + sway * 0.3);
    ctx.quadraticCurveTo(-17 + sway * 0.4, -10, -9, -20 + sway * 0.2);
    ctx.quadraticCurveTo(-17, -33, -9, -45);
    ctx.quadraticCurveTo(-2, -58, -4, -78);
    ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(45,32,105,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
    curve(ctx, [-14, -82, -27, -70 + sway * 0.3, -30, -44 + sway * 0.5, -22 + sway * 0.4, -25], c.hair2, 2.2);
    // 右側の後ろ髪
    ctx.beginPath();
    ctx.moveTo(11, -84);
    ctx.bezierCurveTo(24, -72, 26, -48 + sway * 0.4, 17 + sway * 0.3, -25);
    ctx.quadraticCurveTo(12, -36, 9, -50); ctx.quadraticCurveTo(14, -66, 8, -78);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(45,32,105,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
    // 毛先のカール
    ell(ctx, -22 + sway * 0.5, -22 + sway * 0.2, 6.2, 4.4, c.hair, 'rgba(45,32,105,0.45)', 1.0, -0.5);
    ell(ctx, -14 + sway * 0.3, -16 + sway * 0.2, 5.2, 3.6, c.hair2, null, 0, -0.2);

    // 星屑のマント（後ろ）
    ctx.beginPath();
    ctx.moveTo(-10, -62);
    ctx.quadraticCurveTo(-28, -52 + sway * 0.4, -34 + sway * 0.6, -24 + sway * 0.3);
    ctx.quadraticCurveTo(-22 + sway * 0.5, -20 + sway * 0.2, -12, -34);
    ctx.quadraticCurveTo(-2, -44, 6, -62);
    ctx.closePath();
    const capeG = ctx.createLinearGradient(-32, -60, -4, -24);
    capeG.addColorStop(0, '#42309a'); capeG.addColorStop(1, '#231a58');
    ctx.fillStyle = capeG; ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,55,0.65)'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = c.sub; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(-33 + sway * 0.6, -24 + sway * 0.3); ctx.quadraticCurveTo(-22 + sway * 0.5, -20 + sway * 0.2, -12, -34); ctx.stroke();
    star(ctx, -22 + sway * 0.4, -39 + sway * 0.2, 3.2, 1.4, 4, c.sub);
    star(ctx, -15 + sway * 0.4, -29 + sway * 0.2, 2.2, 1.0, 4, '#ffffff');
    ell(ctx, -26 + sway * 0.4, -31 + sway * 0.2, 1.2, 1.2, '#fff2b0');

    // 脚のかわりに、星の尾が浮遊する（人外の精霊）
    const tail = sway * 0.7;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-9, -26);
    ctx.bezierCurveTo(-16 + tail, -18, -12 + tail, -8, -3 + tail, -4);
    ctx.bezierCurveTo(2 + tail, -1, 7 + tail, -5, 10 + tail, -11);
    ctx.bezierCurveTo(13, -17, 10, -23, 8, -26);
    ctx.closePath();
    const tailG = ctx.createLinearGradient(0, -26, 0, -2);
    tailG.addColorStop(0, 'rgba(182,166,255,0.9)');
    tailG.addColorStop(0.55, 'rgba(140,123,255,0.5)');
    tailG.addColorStop(1, 'rgba(140,123,255,0)');
    ctx.fillStyle = tailG;
    ctx.shadowColor = c.glow; ctx.shadowBlur = 14;
    ctx.fill();
    ctx.shadowBlur = 0;
    star(ctx, -1 + tail, -9, 3.2, 1.3, 5, '#fff5c2', null, 0, t * 1.4);
    star(ctx, 5 + tail, -14, 2.2, 0.9, 4, '#ffffff', null, 0, -t * 1.8);
    ell(ctx, 1 + tail, -5, 1.4, 1.4, 'rgba(255,255,255,0.8)');
    ctx.restore();

    // 後ろ腕
    const B = H.offHand(P);
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 5.2, c.skin, 'rgba(30,20,80,0.5)');
    ell(ctx, -10, -59, 6.2, 5.4, '#6d5bd0', 'rgba(30,20,80,0.6)', 1.0);
    ell(ctx, B[0], B[1], 3.2, 3.2, c.skin, 'rgba(30,20,80,0.55)', 1.0);

    // スカート（星のドレス）
    ctx.beginPath();
    ctx.moveTo(-9, -45); ctx.lineTo(9, -45);
    ctx.quadraticCurveTo(19, -37, 23, -21);
    ctx.quadraticCurveTo(4, -13, -20, -21);
    ctx.quadraticCurveTo(-17, -36, -9, -45); ctx.closePath();
    const skirtG = ctx.createLinearGradient(0, -45, 0, -16);
    skirtG.addColorStop(0, '#f4f0ff'); skirtG.addColorStop(0.6, '#d9d0ff'); skirtG.addColorStop(1, '#a696f5');
    ctx.fillStyle = skirtG; ctx.fill();
    ctx.strokeStyle = 'rgba(35,22,95,0.65)'; ctx.lineWidth = 1.3; ctx.stroke();
    // 裾の夜空帯
    ctx.beginPath(); ctx.moveTo(-20, -21); ctx.quadraticCurveTo(3, -14, 23, -21);
    ctx.strokeStyle = NAVY; ctx.lineWidth = 4.0; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-18, -24.5); ctx.quadraticCurveTo(3, -17.5, 21, -24.5);
    ctx.strokeStyle = c.sub; ctx.lineWidth = 1.5; ctx.stroke();
    star(ctx, -8, -28, 3.0, 1.25, 5, c.sub);
    star(ctx, 8, -24, 2.6, 1.1, 5, '#fff5c2');
    ell(ctx, 0, -33, 1.3, 1.3, '#ffffff');
    curve(ctx, [-5, -43, -8, -36, -11, -30, -13, -25], 'rgba(80,60,170,0.35)', 1.3);
    curve(ctx, [6, -43, 8, -36, 10, -30, 12, -25], 'rgba(80,60,170,0.35)', 1.3);

    // 胴（紺のボディス＋白い胸元）
    ctx.beginPath();
    ctx.moveTo(-10, -62); ctx.quadraticCurveTo(0, -66, 10, -62);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    const bodG = ctx.createLinearGradient(0, -64, 0, -44);
    bodG.addColorStop(0, '#4b37a8'); bodG.addColorStop(1, '#2b2166');
    ctx.fillStyle = bodG; ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,55,0.7)'; ctx.lineWidth = 1.3; ctx.stroke();
    // 胸元の白いV
    poly(ctx, [[-8, -62], [0, -52], [8, -62], [6, -63], [0, -56], [-6, -63]], '#f4f0ff', 'rgba(20,12,55,0.5)', 0.7);
    // 金のライン
    ctx.strokeStyle = c.sub; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-9, -46); ctx.lineTo(9, -46); ctx.stroke();
    // 三日月の紋章
    ctx.save();
    ctx.beginPath(); ctx.arc(0, -58.2, 3.0, 0.35, Math.PI * 2 - 0.35); ctx.strokeStyle = c.sub; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
    // リボン
    ell(ctx, 0, -45.8, 2.8, 2.8, c.sub, 'rgba(20,12,55,0.65)', 0.9);
    poly(ctx, [[-1.5, -44.5], [-7, -39], [-3, -39.5]], c.sub, 'rgba(20,12,55,0.6)', 0.7);
    poly(ctx, [[1.5, -44.5], [7, -39], [3, -39.5]], c.sub, 'rgba(20,12,55,0.6)', 0.7);

    // 頭（ほのかに発光する精霊の肌）
    ctx.save();
    ctx.shadowColor = c.glow; ctx.shadowBlur = 10;
    ell(ctx, 2, -77, 14.8, 14.2, c.skin, 'rgba(35,22,95,0.7)', 1.3);
    ctx.restore();
    // 横髪
    ctx.beginPath(); ctx.moveTo(-11, -84); ctx.quadraticCurveTo(-18, -72, -14, -58);
    ctx.quadraticCurveTo(-10, -63, -9, -71); ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(45,32,105,0.55)'; ctx.lineWidth = 1.1; ctx.stroke();
    H.drawFace(ctx, { iris: '#3fd6ff', dark: '#17598f', expr: o.expr || 'calm', brow: '#4a3a9e' }, P, o);
    // 前髪（センター分けの柔らかいバング）
    ctx.beginPath();
    ctx.moveTo(-14, -77);
    ctx.bezierCurveTo(-16, -92, -5, -97, 5, -97);
    ctx.bezierCurveTo(16, -96, 21, -86, 18, -75);
    ctx.bezierCurveTo(15, -82, 11, -85, 7, -86);
    ctx.bezierCurveTo(5, -80, 2, -76, -1, -73);
    ctx.bezierCurveTo(-1, -79, -4, -83, -8, -86);
    ctx.bezierCurveTo(-8, -81, -10, -78, -13, -74);
    ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(45,32,105,0.7)'; ctx.lineWidth = 1.25; ctx.stroke();
    curve(ctx, [-9, -89, -2, -94, 5, -94, 11, -89], c.hair2, 1.8);
    // 右のサイドロック
    ctx.beginPath(); ctx.moveTo(12, -80); ctx.quadraticCurveTo(21, -72, 16, -56);
    ctx.quadraticCurveTo(11, -65, 8, -74); ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(45,32,105,0.55)'; ctx.lineWidth = 1.0; ctx.stroke();

    // 星の帽子
    ctx.save();
    ctx.translate(1, -86); ctx.rotate(-0.06 + P.lean * 0.25);
    // つば
    ell(ctx, 0, -2, 29, 6.8, '#2b2166', 'rgba(15,9,45,0.8)', 1.4, 0.02);
    // 三角の cone
    ctx.beginPath();
    ctx.moveTo(-17, -3);
    ctx.bezierCurveTo(-12, -24, -2, -36, 10, -39);
    ctx.bezierCurveTo(15, -40, 19, -36, 16, -32);
    ctx.bezierCurveTo(9, -30, 15, -15, 17, -3);
    ctx.closePath();
    const hatG = ctx.createLinearGradient(-10, -38, 14, -2);
    hatG.addColorStop(0, '#6a55d6'); hatG.addColorStop(0.55, '#3b2a8a'); hatG.addColorStop(1, '#241a5c');
    ctx.fillStyle = hatG; ctx.fill();
    ctx.strokeStyle = 'rgba(15,9,45,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
    // 金の帯
    ctx.beginPath(); ctx.moveTo(-16, -7); ctx.quadraticCurveTo(0, -2, 16, -7);
    ctx.strokeStyle = c.sub; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.stroke();
    // 星飾り
    star(ctx, 11, -10, 4.6, 2.0, 5, c.sub, 'rgba(80,50,20,0.6)', 0.7, 0.2);
    star(ctx, -7, -26, 2.4, 1.0, 4, '#fff5c2');
    ell(ctx, 5, -31, 1.3, 1.3, '#fff5c2');
    ctx.restore();

    // 杖
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    // シャフト
    rr(ctx, -16, -2.2, 64, 4.4, 2.0, '#e7b94d', 'rgba(70,42,15,0.8)', 1.2);
    rr(ctx, -16, -2.2, 10, 4.4, 2.0, '#6d5bd0', 'rgba(70,42,15,0.8)', 1.0);
    rr(ctx, 22, -2.4, 5, 4.8, 1.5, c.sub, 'rgba(70,42,15,0.8)', 0.8);
    // 星の先端
    const tw = 0.9 + Math.sin(t * 6) * 0.12;
    ell(ctx, 52, 0, 9.5 * tw, 9.5 * tw, 'rgba(255,230,130,0.28)');
    ell(ctx, 52, 0, 6.2 * tw, 6.2 * tw, 'rgba(255,245,200,0.45)');
    star(ctx, 52, 0, 10.5, 4.9, 5, c.sub, 'rgba(90,55,20,0.8)', 1.1, 0.15);
    ell(ctx, 52, 0, 3.4, 3.4, '#fffbe6');
    ell(ctx, 50.5, -1.2, 1.2, 1.2, '#ffffff');
    // リボン
    poly(ctx, [[-8, 1], [-15, 7], [-6, 6]], '#8c7bff', 'rgba(45,30,105,0.65)', 0.7);
    poly(ctx, [[-8, 1], [-14, -4], [-6, -2]], '#b6a6ff', 'rgba(45,30,105,0.65)', 0.7);
    ctx.restore();

    // cast時の星粒
    if (P.pose === 'cast' || P.pose === 'burst') {
      for (let k = 0; k < 3; k++) {
        const a = t * 2.4 + k * 2.1;
        star(ctx, 24 + Math.cos(a) * 10, -52 + Math.sin(a) * 10, 2.4, 1.0, 4, k % 2 ? c.sub : '#ffffff', null, 0, a);
      }
    }

    // 前腕（パフスリーブ）
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2 + 2], HH], 5.2, c.skin, 'rgba(30,20,80,0.55)');
    ell(ctx, 10, -59, 6.3, 5.6, '#6d5bd0', 'rgba(30,20,80,0.65)', 1.0);
    ell(ctx, 10, -55, 4.8, 2.0, c.light, null, 0);
    ell(ctx, HH[0], HH[1], 3.3, 3.3, c.skin, 'rgba(30,20,80,0.6)', 1.0);
  }
  H.register('sora', drawSora);

  /* =========================================================
   *  ガーネット — 大地の重戦士
   * ========================================================= */
  function drawGarnet(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 2.8) * 3 + (P.pose === 'run' ? 7 : 0) + (P.pose === 'jump' ? 7 : 0) + (P.pose === 'rise' ? 5 : 0) + (P.pose === 'dash' ? 10 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P);
    const ang = P.weaponAngle;
    const sw = P.sw || 0;
    const DARK = '#2c2438';
    const ORANGE = c.main;

    // 短く刈り上げた髪（後ろ）
    ctx.beginPath();
    ctx.moveTo(-12, -88);
    ctx.bezierCurveTo(-21, -80, -19, -68, -12, -59);
    ctx.quadraticCurveTo(-6, -66, -8, -77);
    ctx.quadraticCurveTo(-3, -86, 5, -88);
    ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(30,18,28,0.65)'; ctx.lineWidth = 1.3; ctx.stroke();
    // オレンジのメッシュ
    curve(ctx, [-10, -84, -13, -76, -12, -68, -10, -62], c.hair2, 2.0);

    H.drawLegs(ctx, c, P, o, c.skin, DARK, ORANGE, '#ffb24d');

    // 後ろ腕（ガントレット）
    const B = H.offHand(P);
    limb(ctx, [[-10, -58], [(-10 + B[0]) / 2 - 3, (-58 + B[1]) / 2 - 1]], 8.0, c.skin, 'rgba(50,20,30,0.55)');
    limb(ctx, [[(-10 + B[0]) / 2 - 3, (-58 + B[1]) / 2 - 1], B], 10.5, '#40344f', 'rgba(20,12,25,0.8)');
    ell(ctx, B[0], B[1], 6.2, 6.0, '#40344f', 'rgba(20,12,25,0.8)', 1.2);
    // ガントレットのオレンジライン
    curve(ctx, [(-10 + B[0]) / 2 - 2, (-58 + B[1]) / 2, (-10 + B[0]) / 2 + 1, (-58 + B[1]) / 2 + 2, B[0] - 3, B[1] - 2, B[0] - 1, B[1] - 1], ORANGE, 2.2);

    // ショートパンツ＋腰のフリル
    ctx.beginPath();
    ctx.moveTo(-10, -43); ctx.lineTo(10, -43);
    ctx.quadraticCurveTo(17, -35, 17, -26);
    ctx.lineTo(2, -24); ctx.lineTo(0, -29); ctx.lineTo(-2, -24); ctx.lineTo(-17, -26);
    ctx.quadraticCurveTo(-17, -35, -10, -43); ctx.closePath();
    ctx.fillStyle = DARK; ctx.fill();
    ctx.strokeStyle = 'rgba(15,10,22,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
    // サイドのオレンジアーマー
    poly(ctx, [[-17, -35], [-21, -29], [-16, -24], [-13, -32]], ORANGE, 'rgba(80,35,20,0.7)', 0.9);
    poly(ctx, [[17, -35], [21, -29], [16, -24], [13, -32]], ORANGE, 'rgba(80,35,20,0.7)', 0.9);
    ctx.strokeStyle = ORANGE; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-13, -27); ctx.lineTo(-2, -25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(13, -27); ctx.lineTo(2, -25); ctx.stroke();

    // 胴（厚い胸板のタンクトップ）
    ctx.beginPath();
    ctx.moveTo(-11, -45); ctx.lineTo(11, -45); ctx.lineTo(12, -62);
    ctx.quadraticCurveTo(0, -67, -12, -62); ctx.closePath();
    ctx.fillStyle = c.skin; ctx.fill();
    ctx.strokeStyle = 'rgba(50,20,30,0.6)'; ctx.lineWidth = 1.2; ctx.stroke();
    // タンクトップ
    ctx.beginPath();
    ctx.moveTo(-11, -63); ctx.quadraticCurveTo(0, -67, 11, -63);
    ctx.lineTo(10, -45); ctx.lineTo(-10, -45); ctx.closePath();
    ctx.fillStyle = DARK; ctx.fill();
    ctx.strokeStyle = 'rgba(15,10,22,0.8)'; ctx.lineWidth = 1.3; ctx.stroke();
    // 胸元のV（肌）
    poly(ctx, [[-7, -63], [0, -54], [7, -63]], c.skin, 'rgba(40,20,30,0.5)', 0.8);
    // 胸筋のライン
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.moveTo(-8, -55); ctx.quadraticCurveTo(0, -51, 8, -55); ctx.stroke();
    // オレンジのクロスストラップ
    ctx.strokeStyle = ORANGE; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, -62); ctx.lineTo(7, -49); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -62); ctx.lineTo(-7, -49); ctx.stroke();
    // ベルト
    rr(ctx, -11, -46.5, 22, 5.2, 2.2, '#1c1626', 'rgba(15,10,22,0.85)', 1.0);
    rr(ctx, -3.2, -47.4, 6.4, 7.0, 1.8, c.sub, 'rgba(70,30,20,0.8)', 0.9);
    ell(ctx, 0, -43.8, 1.6, 1.6, '#fff2c2');

    // 頭
    ell(ctx, 2, -77, 15.2, 14.6, c.skin, 'rgba(50,20,30,0.75)', 1.35);
    // 横の髪
    ctx.beginPath(); ctx.moveTo(-12, -84); ctx.quadraticCurveTo(-19, -74, -15, -63);
    ctx.quadraticCurveTo(-12, -67, -11, -73); ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(70,18,48,0.6)'; ctx.lineWidth = 1.1; ctx.stroke();
    H.drawFace(ctx, { iris: '#ffb000', dark: '#854500', expr: o.expr || 'grin', fang: true, brow: '#8a2440' }, P, o);
    // 前髪（元気なスパイキーショート）
    ctx.beginPath();
    ctx.moveTo(-15, -76);
    ctx.bezierCurveTo(-18, -93, -5, -99, 6, -98);
    ctx.bezierCurveTo(17, -97, 22, -86, 18, -74);
    ctx.quadraticCurveTo(15, -82, 11, -84);
    ctx.quadraticCurveTo(9, -78, 5, -75);
    ctx.quadraticCurveTo(5, -81, 1, -86);
    ctx.quadraticCurveTo(-1, -79, -5, -76);
    ctx.quadraticCurveTo(-5, -81, -8, -85);
    ctx.quadraticCurveTo(-9, -80, -13, -73);
    ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(70,18,48,0.7)'; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-8, -89, -2, -94, 6, -94, 12, -89], '#ffb88c', 2.0);
    // 跳ねた後ろ髪
    poly(ctx, [[-8, -95], [-2, -106], [3, -96]], c.hair, 'rgba(30,18,28,0.6)', 1.0);
    poly(ctx, [[6, -97], [12, -105], [13, -94]], c.hair, 'rgba(30,18,28,0.6)', 1.0);
    // 耳の星飾り
    star(ctx, 15, -70, 3.0, 1.3, 4, c.sub, 'rgba(70,35,15,0.7)', 0.6, 0.2);

    // ハンマー
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    // シャフト
    rr(ctx, -15, -2.8, 55, 5.6, 2.4, '#5a3a2b', 'rgba(25,12,15,0.85)', 1.2);
    rr(ctx, -15, -2.8, 10, 5.6, 2.4, ORANGE, 'rgba(25,12,15,0.85)', 1.0);
    rr(ctx, 16, -3.0, 5, 6.0, 1.5, c.sub, 'rgba(25,12,15,0.85)', 0.9);
    // ヘッド（大きな結晶ハンマー）
    const hx = 42;
    ctx.beginPath();
    ctx.moveTo(hx - 4, -14); ctx.lineTo(hx + 20, -17); ctx.lineTo(hx + 27, -8);
    ctx.lineTo(hx + 27, 8); ctx.lineTo(hx + 20, 17); ctx.lineTo(hx - 4, 14); ctx.closePath();
    const hg = ctx.createLinearGradient(hx, -16, hx + 24, 16);
    hg.addColorStop(0, '#ffe08a'); hg.addColorStop(0.45, '#ff9f43'); hg.addColorStop(1, '#d9527a');
    ctx.fillStyle = hg; ctx.fill();
    ctx.strokeStyle = 'rgba(40,16,30,0.85)'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
    // 結晶の面
    poly(ctx, [[hx + 2, -12], [hx + 10, -7], [hx + 8, 6], [hx + 1, 11]], 'rgba(255,246,200,0.55)');
    poly(ctx, [[hx + 14, -12], [hx + 22, -9], [hx + 21, 9], [hx + 14, 12]], 'rgba(255,120,120,0.35)');
    ctx.strokeStyle = 'rgba(255,250,220,0.65)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(hx + 10, -7); ctx.lineTo(hx + 14, -12); ctx.moveTo(hx + 10, -7); ctx.lineTo(hx + 14, 12); ctx.moveTo(hx + 8, 6); ctx.lineTo(hx + 14, 12); ctx.stroke();
    // 金属バンド
    rr(ctx, hx - 2, -15, 6, 30, 2, '#3a2c42', 'rgba(20,12,25,0.9)', 1.0);
    rr(ctx, hx + 19, -17, 5.5, 34, 2, '#3a2c42', 'rgba(20,12,25,0.9)', 1.0);
    ell(ctx, hx + 1, -9, 1.3, 1.3, '#ffe9a8'); ell(ctx, hx + 1, 9, 1.3, 1.3, '#ffe9a8');
    ell(ctx, hx + 22, -11, 1.2, 1.2, '#ffe9a8'); ell(ctx, hx + 22, 11, 1.2, 1.2, '#ffe9a8');
    // 先端キャップ
    ell(ctx, hx + 29, 0, 3.4, 8.5, c.sub, 'rgba(40,16,30,0.85)', 1.0);
    ctx.restore();

    // 前腕（大ガントレット）
    limb(ctx, [[10, -58], [(10 + HH[0]) / 2 + 3, (-58 + HH[1]) / 2 - 1]], 8.2, c.skin, 'rgba(50,20,30,0.55)');
    limb(ctx, [[(10 + HH[0]) / 2 + 3, (-58 + HH[1]) / 2 - 1], HH], 10.5, '#40344f', 'rgba(20,12,25,0.85)');
    curve(ctx, [(10 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2, (10 + HH[0]) / 2 + 5, (-58 + HH[1]) / 2 + 2, HH[0] - 2, HH[1] - 2, HH[0], HH[1]], ORANGE, 2.2);
    ell(ctx, HH[0], HH[1], 6.0, 5.8, '#40344f', 'rgba(20,12,25,0.85)', 1.2);
    ell(ctx, HH[0] + 1, HH[1] - 1, 3.0, 2.8, c.skin, 'rgba(50,20,30,0.55)', 0.8);
    // 肩当て（両肩）
    ell(ctx, 10, -59, 6.6, 5.4, ORANGE, 'rgba(80,35,20,0.8)', 1.0);
    ell(ctx, -10, -60, 6.2, 5.2, '#40344f', 'rgba(20,12,25,0.8)', 1.0);
    curve(ctx, [-14, -62, -10, -64, -6, -61, -5, -58], ORANGE, 2.0);
    // 地面を叩いた時の土煙風
    if (P.pose === 'slam' && sw > 0.75) {
      ell(ctx, HH[0] + 30, -2, 12, 4, 'rgba(255,200,120,0.35)');
      ell(ctx, HH[0] + 22, -6, 7, 3, 'rgba(255,230,170,0.3)');
    }
  }
  H.register('garnet', drawGarnet);
})(typeof window !== 'undefined' ? window : globalThis);
