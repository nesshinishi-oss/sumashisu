/* =========================================================
 *  スマッシュシスターズ — sprites4.js
 *  ユキ／ライカ／マリン／カナデ の描画
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const H = SS.SpriteHelpers;
  const ell = H.ell, rr = H.rr, poly = H.poly, limb = H.limb, star = H.star, curve = H.curve, TAU = H.TAU;

  /* =========================================================
   *  ユキ — 氷結のスケーター（氷の短剣＋スケート）
   * ========================================================= */
  function drawYuki(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 3.2) * 3.2 + (P.pose === 'run' ? 6 : 0) + (P.pose === 'jump' ? 6 : 0) + (P.pose === 'rise' ? 4 : 0) + (P.pose === 'dash' ? 10 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(22,54,92,0.7)';

    // なびく白いマフラー（後ろ）
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-7, -64);
    ctx.bezierCurveTo(-22, -62, -34 - sway, -50 + sway * 0.4, -46 - sway * 1.3, -40 + sway * 0.5);
    ctx.bezierCurveTo(-36 - sway, -34 + sway * 0.5, -24 - sway * 0.6, -46, -8, -52);
    ctx.closePath();
    ctx.fillStyle = c.light; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.strokeStyle = c.main; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-13, -59); ctx.bezierCurveTo(-24, -55, -32 - sway, -47 + sway * 0.4, -40 - sway * 1.1, -39 + sway * 0.5); ctx.stroke();
    ctx.restore();

    // 氷の結晶を背に散らす
    star(ctx, -20, -72 + sway * 0.3, 4.5, 1.8, 6, c.glow, null, 0, t * 0.8);
    star(ctx, -30, -56 + sway * 0.4, 3.0, 1.2, 6, c.light, null, 0, -t * 0.6);
    ell(ctx, -17, -60 + sway * 0.3, 1.4, 1.4, c.light);

    // 脚（白タイツ＋アイススケート）
    H.drawLegs(ctx, c, P, o, '#eaf9ff', '#2b6fb0', c.main, '#d9f7ff');

    // スカート（氷の花びら型）
    ctx.beginPath();
    ctx.moveTo(-9, -44); ctx.lineTo(9, -44);
    ctx.quadraticCurveTo(17, -36, 21, -24);
    ctx.lineTo(13, -20); ctx.lineTo(8, -25); ctx.lineTo(2, -19); ctx.lineTo(-4, -25); ctx.lineTo(-10, -19); ctx.lineTo(-15, -25); ctx.lineTo(-19, -28);
    ctx.quadraticCurveTo(-16, -37, -9, -44);
    ctx.closePath();
    const sg = ctx.createLinearGradient(0, -44, 0, -20);
    sg.addColorStop(0, c.main); sg.addColorStop(1, c.sub);
    ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-17, -26); ctx.quadraticCurveTo(0, -21, 19, -26); ctx.stroke();
    star(ctx, 0, -34, 3.6, 1.5, 6, '#ffffff', c.main, 0.7, 0);

    // 胴（白のフィギュアジャケット）
    ctx.beginPath();
    ctx.moveTo(-11, -62); ctx.quadraticCurveTo(0, -67, 11, -62);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    ctx.fillStyle = c.light; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 水色のライン
    ctx.strokeStyle = c.main; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, -61); ctx.lineTo(1, -50); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -61); ctx.lineTo(1, -50); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(2, -49); ctx.lineTo(2, -43); ctx.stroke();
    // ベルト
    rr(ctx, -10, -47.5, 20, 5.0, 2.2, c.dark, OUTL, 1.0);
    ell(ctx, 1, -45, 2.6, 2.6, c.sub, OUTL, 0.8);

    // 後ろ腕
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 5.2, c.skin, OUTL);
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 1, (-58 + B[1]) / 2 + 1]], 6.6, c.main, OUTL);
    ell(ctx, B[0], B[1], 3.2, 3.2, c.skin, OUTL, 0.9);

    // 頭（ボブ＋イヤーマフ）
    // 後ろ髪
    ctx.beginPath();
    ctx.moveTo(-12, -86);
    ctx.bezierCurveTo(-22, -80, -21, -66, -14, -60);
    ctx.quadraticCurveTo(-8, -66, -9, -78);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.2; ctx.stroke();
    ell(ctx, 2, -77, 15.0, 14.4, c.skin, OUTL, 1.35);
    H.drawFace(ctx, { iris: '#27a9e6', dark: '#0e4e7c', expr: o.expr || 'smile', brow: '#4f8fb8' }, P, o);
    // 前髪（まっすぐなボブバング）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-16, -93, -4, -98, 6, -97);
    ctx.bezierCurveTo(17, -96, 22, -86, 19, -73);
    ctx.quadraticCurveTo(16, -81, 12, -84);
    ctx.quadraticCurveTo(6, -80, -1, -83);
    ctx.quadraticCurveTo(-7, -80, -13, -72);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-8, -89, -2, -95, 6, -95, 13, -89], c.hair2, 2.0);
    // 横髪
    ctx.beginPath(); ctx.moveTo(12, -80); ctx.quadraticCurveTo(21, -74, 17, -60); ctx.quadraticCurveTo(12, -66, 9, -75); ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.stroke();
    // イヤーマフ
    ctx.strokeStyle = '#e8f8ff'; ctx.lineWidth = 3.0; ctx.beginPath(); ctx.arc(2, -82, 17.5, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ctx.strokeStyle = OUTL; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(2, -82, 19.0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    ell(ctx, -14.5, -76, 5.4, 6.6, c.light, OUTL, 1.1);
    ell(ctx, -14.5, -76, 3.0, 4.0, c.main, null, 0);
    ell(ctx, 16.5, -76, 5.0, 6.2, c.light, OUTL, 1.1);

    // 氷刃（曲刀）
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    rr(ctx, -12, -2.2, 20, 4.4, 2.0, c.dark, OUTL, 1.1);
    rr(ctx, -12, -2.2, 7, 4.4, 2.0, c.sub, OUTL, 0.9);
    ell(ctx, 7, 0, 2.2, 6.0, c.main, OUTL, 1.0);
    ctx.beginPath();
    ctx.moveTo(8, -3.2);
    ctx.quadraticCurveTo(36, -17, 56, 1.5);
    ctx.quadraticCurveTo(35, -6, 8, 3.4);
    ctx.closePath();
    const bg = ctx.createLinearGradient(8, -10, 54, 4);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.5, '#bff2ff'); bg.addColorStop(1, '#57c8ff');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.0; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(12, -2); ctx.quadraticCurveTo(34, -10, 48, -2); ctx.stroke();
    ctx.restore();

    // 前腕
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2 + 1], HH], 5.2, c.skin, OUTL);
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 1, (-58 + HH[1]) / 2 + 1]], 6.6, c.main, OUTL);
    ell(ctx, 9, -59, 5.8, 5.0, c.light, OUTL, 1.0);
    ell(ctx, HH[0], HH[1], 3.3, 3.2, c.skin, OUTL, 0.9);

    // 氷のきらめき
    if (P.pose === 'cast' || P.pose === 'burst' || P.pose === 'slash') {
      for (let i = 0; i < 3; i++) {
        const a = t * 2.2 + i * 2.1;
        star(ctx, 26 + Math.cos(a) * 16, -54 + Math.sin(a) * 13, 3.6, 1.5, 6, i % 2 ? c.light : '#ffffff', null, 0, a);
      }
    }
  }
  H.register('yuki', drawYuki);

  /* =========================================================
   *  ライカ — 雷鳴の槍騎兵（大槍）
   * ========================================================= */
  function drawRaika(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 3.0) * 3.5 + (P.pose === 'run' ? 8 : 0) + (P.pose === 'jump' ? 9 : 0) + (P.pose === 'rise' ? 4 : 0) + (P.pose === 'dash' ? 13 : 0) + (P.pose === 'hit' ? 6 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(34,24,78,0.78)';

    // 長い雷ポニーテール
    ctx.beginPath();
    ctx.moveTo(-6, -92);
    ctx.bezierCurveTo(-28, -90, -42 - sway * 0.6, -68 + sway * 0.4, -48 - sway, -36 + sway * 0.6);
    ctx.lineTo(-39 - sway * 0.8, -30 + sway * 0.6);
    ctx.bezierCurveTo(-34 - sway * 0.6, -48 + sway * 0.4, -20, -72, -2, -82);
    ctx.closePath();
    const tg = ctx.createLinearGradient(-44, -80, -6, -40);
    tg.addColorStop(0, c.hair2); tg.addColorStop(0.5, c.hair); tg.addColorStop(1, '#ffe36e');
    ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.4; ctx.stroke();
    // 稲妻カール
    poly(ctx, [[-48 - sway, -36 + sway * 0.6], [-58 - sway, -26 + sway * 0.5], [-44 - sway * 0.8, -28 + sway * 0.6]], c.hair2, OUTL, 0.9);
    curve(ctx, [-10, -88, -26, -82, -36 - sway * 0.4, -62 + sway * 0.3, -44 - sway * 0.8, -40 + sway * 0.5], c.hair2, 2.4);
    // 髪留めの雷
    star(ctx, -4, -91, 5.0, 2.0, 4, c.sub, OUTL, 0.8, 0.3);

    // 脚（紺のタイツ＋金のグリーヴ）
    H.drawLegs(ctx, c, P, o, '#2b2a66', '#f2c43a', c.sub, '#8b6a20');

    // 腰の装甲スカート
    ctx.beginPath();
    ctx.moveTo(-11, -45); ctx.lineTo(11, -45); ctx.lineTo(18, -29); ctx.lineTo(7, -25); ctx.lineTo(0, -30); ctx.lineTo(-7, -25); ctx.lineTo(-18, -29);
    ctx.closePath(); ctx.fillStyle = '#27235e'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.4; ctx.stroke();
    poly(ctx, [[-18, -29], [-22, -22], [-13, -24]], c.sub, OUTL, 0.9);
    poly(ctx, [[18, -29], [22, -22], [13, -24]], c.sub, OUTL, 0.9);
    ctx.strokeStyle = c.sub; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-15, -33); ctx.lineTo(-4, -29); ctx.moveTo(15, -33); ctx.lineTo(4, -29); ctx.stroke();

    // 胴（紺のボディ＋稲妻模様）
    ctx.beginPath();
    ctx.moveTo(-12, -63); ctx.quadraticCurveTo(0, -68, 12, -63);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    const bodyG = ctx.createLinearGradient(-10, -64, 10, -44);
    bodyG.addColorStop(0, '#3a3480'); bodyG.addColorStop(1, '#221e56');
    ctx.fillStyle = bodyG; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    // 胸の稲妻マーク
    poly(ctx, [[-2, -61], [4, -61], [0, -54], [5, -54], [-3, -46], [-1, -52], [-5, -52]], c.sub, OUTL, 0.7);
    // 金のベルト
    rr(ctx, -10.5, -47.5, 21, 5.2, 2.2, c.dark, OUTL, 1.0);
    rr(ctx, -2.8, -48.8, 6.2, 7.6, 1.6, c.sub, OUTL, 0.9);
    ell(ctx, 0, -45, 1.8, 1.8, '#ffffff');

    // 後ろ腕（肩当て大）
    limb(ctx, [[-11, -59], [(-11 + B[0]) / 2 - 2, (-59 + B[1]) / 2], B], 5.6, c.skin, OUTL);
    limb(ctx, [[(-11 + B[0]) / 2 - 1, (-59 + B[1]) / 2], B], 6.4, '#3a3480', OUTL);
    ell(ctx, B[0], B[1], 3.4, 3.4, '#2a2560', OUTL, 1.0);
    ell(ctx, -11, -59, 8.0, 6.2, c.sub, OUTL, 1.2);
    poly(ctx, [[-18, -62], [-22, -72], [-12, -64]], c.sub, OUTL, 0.8);

    // 頭
    ell(ctx, 2, -77, 15.0, 14.4, c.skin, OUTL, 1.35);
    H.drawFace(ctx, { iris: '#f5b400', dark: '#7f4d00', expr: o.expr || 'fire', brow: '#8b6a1e' }, P, o);
    // 前髪（流すショート）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-15, -94, -3, -99, 8, -97);
    ctx.bezierCurveTo(19, -95, 23, -84, 19, -73);
    ctx.bezierCurveTo(16, -82, 11, -86, 5, -86);
    ctx.bezierCurveTo(8, -82, 8, -78, 4, -74);
    ctx.bezierCurveTo(2, -80, -2, -84, -8, -85);
    ctx.bezierCurveTo(-8, -80, -11, -77, -13, -73);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-6, -88, 0, -95, 8, -95, 15, -88], c.hair2, 2.2);
    // 側面の跳ね髪
    poly(ctx, [[14, -88], [23, -92], [20, -80]], c.hair, OUTL, 1.0);
    // 額のサークレット
    ctx.strokeStyle = c.sub; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-9, -86); ctx.quadraticCurveTo(2, -91, 14, -85); ctx.stroke();
    star(ctx, 13, -85, 3.4, 1.5, 4, c.main, OUTL, 0.7, 0.4);

    // 雷槍
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang);
    // 柄
    const shaftG = ctx.createLinearGradient(0, -3, 0, 3);
    shaftG.addColorStop(0, '#fff3b8'); shaftG.addColorStop(0.5, c.main); shaftG.addColorStop(1, '#8a6a20');
    rr(ctx, -38, -2.8, 132, 5.6, 2.4, shaftG, OUTL, 1.2);
    // グリップ
    rr(ctx, -30, -3.2, 26, 6.4, 2.4, '#2b2a66', OUTL, 1.0);
    rr(ctx, -22, -3.4, 4, 6.8, 1.4, c.sub, null, 0);
    rr(ctx, 8, -3.4, 4, 6.8, 1.4, c.sub, null, 0);
    // 穂の付け根
    rr(ctx, 88, -5.5, 8, 11, 2.5, c.sub, OUTL, 1.1);
    ell(ctx, 84, 0, 3.0, 7.5, '#ffffff', OUTL, 0.9);
    // 稲妻型の穂先
    ctx.beginPath();
    ctx.moveTo(94, -6);
    ctx.lineTo(112, -13);
    ctx.lineTo(106, -4);
    ctx.lineTo(134, -2);
    ctx.lineTo(110, 3);
    ctx.lineTo(116, 12);
    ctx.lineTo(94, 6);
    ctx.closePath();
    const tipG = ctx.createLinearGradient(94, -10, 134, 8);
    tipG.addColorStop(0, '#ffffff'); tipG.addColorStop(0.45, c.sub); tipG.addColorStop(1, '#38bdf8');
    ctx.fillStyle = tipG; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(100, -3); ctx.lineTo(122, -2); ctx.stroke();
    // 先端の放電
    if (P.pose === 'cast' || P.pose === 'burst' || P.pose === 'thrust' || P.pose === 'rise') {
      ctx.strokeStyle = c.sub; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = t * 9 + i * 2.1;
        ctx.beginPath(); ctx.moveTo(120, 0);
        ctx.lineTo(126 + Math.cos(a) * 6, Math.sin(a) * 9);
        ctx.lineTo(132 + Math.cos(a + 0.5) * 8, Math.sin(a + 0.7) * 12);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 前腕（金のガントレット）
    limb(ctx, [[10, -58], [(10 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 5.6, c.skin, OUTL);
    limb(ctx, [[(10 + HH[0]) / 2 + 1, (-58 + HH[1]) / 2], HH], 6.8, c.sub, OUTL);
    ell(ctx, 10, -59, 6.3, 5.2, '#3a3480', OUTL, 1.1);
    ell(ctx, HH[0], HH[1], 3.6, 3.4, '#2b2a66', OUTL, 1.0);

    // 肩の金アーマー（手前）
    poly(ctx, [[5, -62], [16, -64], [21, -55], [14, -51], [8, -55]], c.sub, OUTL, 1.2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.0; ctx.beginPath(); ctx.moveTo(9, -60); ctx.lineTo(16, -58); ctx.stroke();
  }
  H.register('raika', drawRaika);

  /* =========================================================
   *  マリン — 潮流のムチ使い（水のムチ）
   * ========================================================= */
  function drawMarin(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 2.6) * 4 + (P.pose === 'run' ? 7 : 0) + (P.pose === 'jump' ? 8 : 0) + (P.pose === 'rise' ? 5 : 0) + (P.pose === 'dash' ? 12 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(12,58,100,0.78)';

    // 大きな波打つ後ろ髪
    ctx.beginPath();
    ctx.moveTo(-2, -93);
    ctx.bezierCurveTo(-26, -94, -36 - sway * 0.5, -70 + sway * 0.4, -40 - sway, -46 + sway * 0.5);
    ctx.bezierCurveTo(-48 - sway, -32 + sway * 0.5, -38 - sway * 0.8, -14 + sway * 0.6, -26 - sway * 0.5, -15 + sway * 0.5);
    ctx.bezierCurveTo(-30 - sway * 0.4, -26 + sway * 0.4, -22 - sway * 0.4, -42, -10, -58);
    ctx.quadraticCurveTo(-4, -70, -2, -84);
    ctx.closePath();
    const hg = ctx.createLinearGradient(-44, -90, -6, -20);
    hg.addColorStop(0, c.hair2); hg.addColorStop(0.45, c.hair); hg.addColorStop(1, '#1a6fb0');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.4; ctx.stroke();
    // 波のハイライト
    curve(ctx, [-22, -86, -32 - sway * 0.4, -70 + sway * 0.3, -36 - sway * 0.7, -48 + sway * 0.4, -32 - sway * 0.7, -30 + sway * 0.5], '#d4f8ff', 2.2);
    curve(ctx, [-10, -80, -18, -64, -22 - sway * 0.4, -48 + sway * 0.4, -22 - sway * 0.3, -34 + sway * 0.4], c.hair2, 2.0);
    // 髪の泡飾り
    ell(ctx, -40 - sway * 0.9, -40 + sway * 0.5, 3.6, 3.6, 'rgba(200,246,255,0.8)', 'rgba(255,255,255,0.9)', 0.8);
    ell(ctx, -34 - sway * 0.7, -24 + sway * 0.5, 2.6, 2.6, 'rgba(200,246,255,0.7)', 'rgba(255,255,255,0.85)', 0.7);
    ell(ctx, -46 - sway * 0.8, -52 + sway * 0.4, 2.2, 2.2, 'rgba(200,246,255,0.65)');

    // 脚（しなやかな素肌＋青いソール）
    H.drawLegs(ctx, c, P, o, c.skin, '#2a74bd', c.light, '#9fe8ff');

    // 波打つスカート
    ctx.beginPath();
    ctx.moveTo(-9, -45); ctx.lineTo(9, -45);
    ctx.quadraticCurveTo(20, -36, 24, -23);
    ctx.bezierCurveTo(18, -15, 12 + sway * 0.1, -22, 6, -17);
    ctx.bezierCurveTo(0, -12, -6, -21, -12, -16);
    ctx.bezierCurveTo(-18, -12, -22 - sway * 0.15, -22, -24, -25);
    ctx.quadraticCurveTo(-17, -37, -9, -45);
    ctx.closePath();
    const sg = ctx.createLinearGradient(0, -45, 0, -16);
    sg.addColorStop(0, '#1a6fb8'); sg.addColorStop(0.65, c.main); sg.addColorStop(1, '#a9efff');
    ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    // 波の白フリル
    ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-23, -24); ctx.bezierCurveTo(-17, -18, -12, -15, -6, -20); ctx.bezierCurveTo(0, -14, 6, -15, 12, -19); ctx.bezierCurveTo(17, -16, 21, -18, 23, -22); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-15, -37); ctx.quadraticCurveTo(0, -31, 16, -37); ctx.stroke();
    // 貝殻の飾り
    poly(ctx, [[0, -32], [-5, -27], [-3, -23], [3, -23], [5, -27]], c.light, OUTL, 0.8);
    ctx.strokeStyle = c.main; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(0, -24); ctx.moveTo(-2.5, -31); ctx.lineTo(-2, -24); ctx.moveTo(2.5, -31); ctx.lineTo(2, -24); ctx.stroke();

    // 胴（白いセーラービスチェ）
    ctx.beginPath();
    ctx.moveTo(-10, -62); ctx.quadraticCurveTo(0, -66, 10, -62);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    ctx.fillStyle = '#f2fbff'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // 青い襟
    poly(ctx, [[-11, -62], [1, -54], [12, -62], [11, -56], [1, -48], [-10, -56]], c.main, OUTL, 0.9);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-8, -59); ctx.lineTo(1, -53); ctx.lineTo(10, -59); ctx.stroke();
    // 水色のリボン
    poly(ctx, [[1, -53], [-5, -48], [-1, -46]], c.light, OUTL, 0.7);
    poly(ctx, [[1, -53], [6, -47], [2, -45]], c.light, OUTL, 0.7);
    ell(ctx, 1, -52, 2.4, 2.4, c.main, OUTL, 0.8);
    // ベルト
    rr(ctx, -9.8, -46.8, 19.6, 4.4, 2.0, c.dark, OUTL, 0.9);

    // 後ろ腕
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 5.0, c.skin, OUTL);
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 1, (-58 + B[1]) / 2]], 5.8, '#f2fbff', OUTL);
    ell(ctx, B[0], B[1], 3.2, 3.2, c.skin, OUTL, 0.9);
    // 後ろ手に小さな水の球
    ell(ctx, B[0] - 2, B[1] - 4, 5.5, 5.5, 'rgba(111,214,255,0.55)', 'rgba(214,248,255,0.9)', 0.8);

    // 頭
    ell(ctx, 2, -77, 14.8, 14.2, c.skin, OUTL, 1.35);
    H.drawFace(ctx, { iris: '#18a4dc', dark: '#0b4a78', expr: o.expr || 'smile', brow: '#2a7a9e' }, P, o);
    // 前髪（流すナミウエーブ）
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.bezierCurveTo(-16, -93, -5, -98, 7, -97);
    ctx.bezierCurveTo(18, -95, 22, -84, 19, -72);
    ctx.bezierCurveTo(16, -80, 12, -84, 7, -86);
    ctx.bezierCurveTo(5, -80, 1, -77, -4, -75);
    ctx.bezierCurveTo(-4, -80, -7, -83, -11, -85);
    ctx.bezierCurveTo(-11, -80, -12, -77, -14, -72);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-7, -89, 0, -95, 8, -94, 14, -88], c.hair2, 2.2);
    // 右の大きなサイドの波
    ctx.beginPath(); ctx.moveTo(12, -82);
    ctx.quadraticCurveTo(24, -74, 19, -58); ctx.quadraticCurveTo(15, -64, 10, -74); ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.stroke();
    // 貝のヘアピン
    poly(ctx, [[15, -86], [21, -88], [23, -83], [18, -81]], c.light, OUTL, 0.8);
    ell(ctx, 19, -84.5, 1.4, 1.4, c.main);

    // 水のムチ（うねる長いリボン）
    ctx.save();
    const whipWave = Math.sin(t * 5.2) * 8 + (P.pose === 'cast' ? 6 : 0);
    const wl = (P.pose === 'cast' || P.pose === 'burst') ? 108 : (P.pose === 'slash' || P.pose === 'spin' ? 96 : 78);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(HH[0], HH[1]);
    ctx.bezierCurveTo(HH[0] + 24, HH[1] - 26 + whipWave * 0.4, HH[0] + wl * 0.56, HH[1] + 26 - whipWave * 0.6, HH[0] + wl, HH[1] - 14 + whipWave);
    ctx.strokeStyle = 'rgba(111,214,255,0.45)'; ctx.lineWidth = 12; ctx.stroke();
    ctx.strokeStyle = c.main; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = '#d6f9ff'; ctx.lineWidth = 2.6; ctx.stroke();
    // ムチ先のしぶき
    const ex = HH[0] + wl, ey = HH[1] - 14 + whipWave;
    ell(ctx, ex, ey, 5.0, 5.0, c.light, OUTL, 0.9);
    ell(ctx, ex + 9, ey - 9 + whipWave * 0.12, 3.0, 3.0, 'rgba(111,214,255,0.8)');
    ell(ctx, ex + 2, ey - 15, 2.0, 2.0, 'rgba(214,248,255,0.9)');
    ell(ctx, ex - 9, ey + 8, 2.2, 2.2, 'rgba(111,214,255,0.7)');
    // グリップ
    rr(ctx, HH[0] - 10, HH[1] - 3, 16, 6, 2.4, c.dark, OUTL, 1.0);
    ell(ctx, HH[0] + 5, HH[1], 3.0, 4.0, c.sub, OUTL, 0.9);
    ctx.restore();

    // 前腕
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 5.0, c.skin, OUTL);
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 1, (-58 + HH[1]) / 2 + 1]], 5.9, '#f2fbff', OUTL);
    ell(ctx, 9, -59, 5.8, 5.0, '#f2fbff', OUTL, 1.0);
    ell(ctx, HH[0], HH[1], 3.2, 3.2, c.skin, OUTL, 0.9);
  }
  H.register('marin', drawMarin);

  /* =========================================================
   *  カナデ — 音色の吟遊詩人（リュートと音符）
   * ========================================================= */
  function drawNote(ctx, x, y, s, col, stroke, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s);
    ell(ctx, 0, 0, 4.2, 3.0, col, stroke || null, 0.9, -0.35);
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(3.4, -0.8); ctx.lineTo(3.4, -14); ctx.quadraticCurveTo(9, -12, 8.4, -6); ctx.stroke();
    ctx.restore();
  }

  function drawKanade(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 2.4) * 3.4 + (P.pose === 'run' ? 5 : 0) + (P.pose === 'jump' ? 9 : 0) + (P.pose === 'rise' ? 6 : 0) + (P.pose === 'dash' ? 8 : 0) + (P.pose === 'hit' ? 5 : 0);
    const HH = H.weaponHand(P), B = H.offHand(P), ang = P.weaponAngle, sw = P.sw || 0;
    const OUTL = 'rgba(40,22,84,0.76)';

    // 左右に垂れる三つ編み
    function braid(sx, dir, ph) {
      for (let i = 0; i < 4; i++) {
        const bx = sx + dir * (i * 3.2 + Math.sin(t * 2.2 + i + ph) * 1.4 + sway * 0.25 * (i + 1));
        const by = -72 + i * 10.5 + Math.cos(t * 2.0 + i + ph) * 1.2;
        ell(ctx, bx, by, 6.2 - i * 0.55, 7.0 - i * 0.5, c.hair, OUTL, 1.1, dir * 0.25);
        ell(ctx, bx - dir * 1.2, by - 1.4, 2.2, 2.6, c.hair2, null, 0);
      }
      const ex = sx + dir * (12.8 + sway * 0.8), ey = -72 + 4 * 10.5;
      ell(ctx, ex, ey, 4.4, 3.6, c.sub, OUTL, 0.9);
      poly(ctx, [[ex, ey + 2], [ex - 4 * dir, ey + 10], [ex + 1 * dir, ey + 9], [ex + 5 * dir, ey + 11]], c.sub, OUTL, 0.8);
      ell(ctx, ex, ey, 1.8, 1.6, '#fff3c2');
    }
    braid(-11, -1, 0);
    braid(13, 1, 1.6);

    // 吟遊詩人のマント（後ろ）
    ctx.beginPath();
    ctx.moveTo(-11, -61);
    ctx.quadraticCurveTo(-25 - sway * 0.5, -48 + sway * 0.3, -27 - sway, -22 + sway * 0.4);
    ctx.quadraticCurveTo(-12, -13, 2, -18);
    ctx.quadraticCurveTo(14, -12, 26 + sway * 0.5, -22 + sway * 0.3);
    ctx.quadraticCurveTo(20, -46, 11, -61);
    ctx.closePath();
    const capeG = ctx.createLinearGradient(-24, -60, 20, -16);
    capeG.addColorStop(0, '#3c2380'); capeG.addColorStop(1, '#231456');
    ctx.fillStyle = capeG; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    // 五線譜の縁取り
    ctx.strokeStyle = c.sub; ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-23 - sway * 0.8, -25 + i * 2.8 + sway * 0.3);
      ctx.quadraticCurveTo(-10, -18 + i * 2.6, 2, -21 + i * 2.6);
      ctx.quadraticCurveTo(14, -16 + i * 2.6, 23 + sway * 0.4, -25 + i * 2.8 + sway * 0.3); ctx.stroke();
    }
    drawNote(ctx, -14, -32, 0.7, c.sub, OUTL, -0.2);

    // 脚（縞タイツ＋紫のブーツ）
    H.drawLegs(ctx, c, P, o, '#f6ecff', '#5b37b0', c.sub, '#2f1a66');

    // スカラップのドレス
    ctx.beginPath();
    ctx.moveTo(-9, -45); ctx.lineTo(9, -45);
    ctx.quadraticCurveTo(17, -36, 22, -22);
    ctx.quadraticCurveTo(17, -17, 13, -21); ctx.quadraticCurveTo(9, -14, 4, -19);
    ctx.quadraticCurveTo(0, -13, -4, -19); ctx.quadraticCurveTo(-9, -14, -13, -21);
    ctx.quadraticCurveTo(-17, -17, -22, -22);
    ctx.quadraticCurveTo(-17, -36, -9, -45);
    ctx.closePath();
    const dg = ctx.createLinearGradient(0, -45, 0, -14);
    dg.addColorStop(0, '#8a5be0'); dg.addColorStop(0.6, c.main); dg.addColorStop(1, '#ffe7b8');
    ctx.fillStyle = dg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.strokeStyle = c.sub; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-18, -25); ctx.quadraticCurveTo(0, -19, 18, -25); ctx.stroke();
    // 音符の刺繍
    drawNote(ctx, -7, -30, 0.48, c.light, OUTL, 0.15);
    drawNote(ctx, 8, -27, 0.42, '#fff3c2', OUTL, -0.15);

    // 胴（クリーム色のブラウス＋紫のベスト）
    ctx.beginPath();
    ctx.moveTo(-10, -62); ctx.quadraticCurveTo(0, -66, 10, -62);
    ctx.lineTo(8, -44); ctx.lineTo(-8, -44); ctx.closePath();
    ctx.fillStyle = '#fdf5ff'; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.3; ctx.stroke();
    // ベスト
    poly(ctx, [[-10, -62], [-2, -60], [-2, -45], [-8, -45]], c.dark, OUTL, 0.9);
    poly(ctx, [[10, -62], [2, -60], [2, -45], [8, -45]], c.dark, OUTL, 0.9);
    // 金のボタン
    ell(ctx, 1.5, -57, 1.7, 1.7, c.sub, OUTL, 0.6);
    ell(ctx, 1.5, -51, 1.7, 1.7, c.sub, OUTL, 0.6);
    ell(ctx, 1.5, -45.5, 1.7, 1.7, c.sub, OUTL, 0.6);
    // 大きなリボンタイ
    poly(ctx, [[1, -59], [-7, -65], [-6, -55]], c.sub, OUTL, 0.8);
    poly(ctx, [[1, -59], [9, -65], [8, -55]], c.sub, OUTL, 0.8);
    ell(ctx, 1, -59, 2.6, 2.6, c.main, OUTL, 0.8);
    // ベルト
    rr(ctx, -9, -46.5, 18, 4.4, 2.0, c.dark, OUTL, 0.9);
    rr(ctx, -2.2, -47.6, 5.2, 6.2, 1.4, c.sub, OUTL, 0.8);

    // 後ろ腕（パフスリーブ）
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 4.8, c.skin, OUTL);
    ell(ctx, -10, -59, 7.2, 5.8, c.main, OUTL, 1.1);
    ell(ctx, -10, -55.5, 5.6, 2.0, c.light, null, 0);
    ell(ctx, B[0], B[1], 3.1, 3.1, c.skin, OUTL, 0.9);

    // 頭
    ell(ctx, 2, -76, 14.2, 13.6, c.skin, OUTL, 1.3);
    H.drawFace(ctx, { iris: '#a85cf5', dark: '#4d2088', expr: o.expr || 'smile', brow: '#8a5fb8' }, P, o);
    // 丸眼鏡
    ctx.strokeStyle = 'rgba(255,236,170,0.95)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(-1.2, -75, 5.6, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(8.8, -75, 5.6, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4.4, -75.5); ctx.lineTo(3.2, -75.5); ctx.stroke();
    // 前髪（ふんわりしたセンター分け）
    ctx.beginPath();
    ctx.moveTo(-13, -76);
    ctx.bezierCurveTo(-15, -91, -5, -95, 3, -94);
    ctx.bezierCurveTo(14, -94, 20, -85, 17, -72);
    ctx.bezierCurveTo(15, -80, 11, -84, 6, -86);
    ctx.bezierCurveTo(4, -80, 1, -76, -2, -73);
    ctx.bezierCurveTo(-3, -79, -6, -83, -10, -85);
    ctx.bezierCurveTo(-10, -80, -11, -77, -13, -73);
    ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.25; ctx.stroke();
    curve(ctx, [-8, -87, -2, -91, 5, -91, 11, -86], c.hair2, 2.0);
    // 大きなベレー帽（羽根飾りつき）
    ctx.save();
    ctx.translate(1, -88); ctx.rotate(-0.12 + P.lean * 0.2);
    ell(ctx, 0, 0, 25, 6.5, '#4a2a94', OUTL, 1.4);
    ctx.beginPath();
    ctx.moveTo(-17, -2);
    ctx.bezierCurveTo(-19, -14, -8, -21, 5, -20);
    ctx.bezierCurveTo(17, -19, 22, -11, 18, -2);
    ctx.quadraticCurveTo(0, 4, -17, -2);
    ctx.closePath();
    const bg = ctx.createLinearGradient(-14, -20, 14, 2);
    bg.addColorStop(0, '#a06bff'); bg.addColorStop(0.55, c.main); bg.addColorStop(1, '#5a34ac');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.35; ctx.stroke();
    ctx.strokeStyle = c.sub; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-17, -3); ctx.quadraticCurveTo(0, 3, 18, -4); ctx.stroke();
    // 羽根
    ctx.beginPath();
    ctx.moveTo(15, -8);
    ctx.quadraticCurveTo(34, -24 + Math.sin(t * 3) * 2, 40, -34);
    ctx.quadraticCurveTo(36, -18, 19, -4);
    ctx.closePath();
    ctx.fillStyle = c.sub; ctx.fill(); ctx.strokeStyle = OUTL; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.0; ctx.beginPath(); ctx.moveTo(17, -7); ctx.quadraticCurveTo(30, -20, 37, -30); ctx.stroke();
    drawNote(ctx, -6, -10, 0.55, '#fff3c2', OUTL, -0.15);
    ctx.restore();

    // リュート（弦楽器）
    ctx.save();
    ctx.translate(HH[0], HH[1]); ctx.rotate(ang + 0.55);
    // ネック
    rr(ctx, 8, -3.2, 40, 6.4, 2.2, '#8a5a34', OUTL, 1.1);
    rr(ctx, 42, -5.0, 9, 10, 2.4, '#5c381e', OUTL, 1.0);
    ell(ctx, 47, -4.5, 1.6, 1.6, c.sub, OUTL, 0.5);
    ell(ctx, 47, 0, 1.6, 1.6, c.sub, OUTL, 0.5);
    ell(ctx, 47, 4.5, 1.6, 1.6, c.sub, OUTL, 0.5);
    // ボディ
    ell(ctx, -4, 0, 16.5, 13.0, '#b5793f', OUTL, 1.35);
    ell(ctx, -8, 0, 12.0, 9.6, '#d99a56', null, 0);
    ell(ctx, 1, 0, 7.6, 7.0, 'rgba(0,0,0,0)', null, 0);
    ell(ctx, 0.5, 0, 4.6, 4.6, '#3a2010', OUTL, 0.9);
    ell(ctx, 0.5, 0, 2.6, 2.6, c.main, '#3a2010', 0.7);
    // ブリッジと弦
    rr(ctx, -6, -6.5, 3.2, 13, 1.0, '#5c381e', null, 0);
    ctx.strokeStyle = 'rgba(255,248,220,0.9)'; ctx.lineWidth = 0.9;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-5, -3.2 + i * 3.2); ctx.lineTo(46, -2.4 + i * 2.4); ctx.stroke(); }
    ctx.restore();

    // 前腕
    limb(ctx, [[9, -58], [(9 + HH[0]) / 2 + 2, (-58 + HH[1]) / 2], HH], 4.8, c.skin, OUTL);
    ell(ctx, 10, -59, 7.0, 5.6, c.main, OUTL, 1.1);
    ell(ctx, 10, -55.5, 5.4, 2.0, c.light, null, 0);
    ell(ctx, HH[0], HH[1], 3.0, 3.0, c.skin, OUTL, 0.9);

    // 漂う音符
    if (P.pose === 'cast' || P.pose === 'burst' || P.pose === 'idle' || P.pose === 'jump' || P.pose === 'rise') {
      for (let i = 0; i < 3; i++) {
        const a = t * 1.6 + i * 2.1;
        drawNote(ctx, 26 + Math.cos(a) * 15, -58 + Math.sin(a * 1.2) * 12 - 4 * Math.sin(t * 2 + i), 0.62, i % 2 ? c.sub : c.light, OUTL, Math.sin(a) * 0.3);
      }
    }
  }
  H.register('kanade', drawKanade);
})(typeof window !== 'undefined' ? window : globalThis);
