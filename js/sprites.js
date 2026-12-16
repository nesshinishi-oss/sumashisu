/* =========================================================
 *  スマッシュシスターズ — sprites.js
 *  ファイターのオリジナル・ベクターイラスト（Canvas 2D）
 *  ※ バトル／キャラ選択／ヒーロー演出で共通利用
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const TAU = Math.PI * 2;
  const OUT = '#3a1c38';

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  function ell(ctx, x, y, rx, ry, fill, stroke, lw, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.2; ctx.stroke(); }
  }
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
  function poly(ctx, pts, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.2; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  function limb(ctx, pts, width, color, outline) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const trace = function () {
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    };
    if (outline) { trace(); ctx.strokeStyle = outline; ctx.lineWidth = width + 2.6; ctx.stroke(); }
    trace(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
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
  function star(ctx, x, y, outer, inner, points, fill, stroke, lw, rot) {
    starPath(ctx, x, y, outer, inner, points, rot);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  function curve(ctx, pts, stroke, lw) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    ctx.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
    ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
  }

  /* ---------- ポーズ情報 ---------- */
  function poseInfo(o) {
    const pose = o.pose || 'idle';
    const t = o.t || 0;
    const p = clamp(o.p == null ? 0 : o.p, 0, 1);
    const info = { pose: pose, p: p, t: t, lean: 0, offX: 0, offY: 0, sx: 1, sy: 1, weaponAngle: 0, sw: 0 };
    const sw = smooth(clamp((p - 0.18) / 0.36, 0, 1));
    switch (pose) {
      case 'idle': info.offY = Math.sin(t * 3.1) * 1.5; info.weaponAngle = -0.9; break;
      case 'run': info.lean = 0.12; info.offY = -Math.abs(Math.sin(t * 17)) * 2.2; info.weaponAngle = 2.45; break;
      case 'jump': info.lean = -0.05; info.weaponAngle = -0.45; break;
      case 'land': info.sy = 0.9; info.sx = 1.07; info.offY = 2; info.weaponAngle = 0.25; break;
      case 'hit': info.lean = -0.55; info.offX = -3; info.offY = -3 + Math.sin(t * 30); info.weaponAngle = 1.2; break;
      case 'slash': info.lean = 0.05 + 0.2 * sw; info.offX = 4 * sw; info.weaponAngle = lerp(-2.25, 0.85, sw); info.sw = sw; break;
      case 'spin': {
        info.lean = 0.08;
        const a = p * Math.PI * 2.35;
        const cs = Math.cos(a);
        info.sx = (cs >= 0 ? 1 : -1) * Math.max(0.32, Math.abs(cs));
        info.weaponAngle = -0.1; info.sw = sw;
        break;
      }
      case 'thrust': info.lean = 0.14 + 0.12 * sw; info.offX = 5 * sw; info.weaponAngle = -0.08; info.sw = sw; break;
      case 'cast': info.offY = Math.sin(t * 5) * 1.2 - 1; info.lean = -0.04; info.weaponAngle = -1.25; info.sw = smooth(clamp(p / 0.4, 0, 1)); break;
      case 'slam': info.lean = 0.05 + 0.28 * sw; info.offX = 4 * sw; info.offY = 2 * sw; info.weaponAngle = lerp(-2.0, 0.8, sw); info.sw = sw; info.sy = 1 - 0.06 * sw; break;
      case 'dash': info.lean = 0.44; info.offY = Math.sin(t * 28) * 1.2; info.offX = 4; info.weaponAngle = -0.05; break;
      case 'dive': info.lean = 0.62; info.offY = -4; info.weaponAngle = 0.5; break;
      case 'rise': info.lean = -0.03; info.sy = 1.03; info.offY = -2; info.weaponAngle = -1.48; break;
      case 'burst': info.lean = -0.05; info.offY = Math.sin(p * Math.PI) * -3; info.weaponAngle = -1.2; info.sx = 1 + 0.05 * Math.sin(p * Math.PI); break;
    }
    return info;
  }

  // 武器を持つ手の位置
  function weaponHand(P) {
    const sw = P.sw || 0;
    switch (P.pose) {
      case 'slash': case 'slam': return [8 + 17 * sw, -56 + 5 * sw];
      case 'thrust': return [22, -50];
      case 'spin': return [13, -45];
      case 'cast': return [14, -59];
      case 'dash': return [17, -47];
      case 'dive': return [17, -41];
      case 'rise': return [10, -65];
      case 'burst': return [12, -62];
      case 'jump': return [13, -47];
      case 'hit': return [15, -42];
      case 'run': return [8, -43];
      case 'land': return [14, -39];
      default: return [15, -43];
    }
  }
  function offHand(P) {
    const sw = P.sw || 0;
    switch (P.pose) {
      case 'run': return [-14, -46 + Math.sin((P.t || 0) * 17) * 4];
      case 'jump': return [-14, -54];
      case 'rise': return [-13, -56];
      case 'burst': return [-15, -56];
      case 'hit': return [-15, -40];
      case 'slash': case 'slam': return [-13 + 5 * sw, -51 + 6 * sw];
      case 'thrust': case 'dash': return [-14, -49];
      case 'cast': return [17, -50 + Math.sin((P.t || 0) * 5) * 1.5];
      default: return [-13, -45];
    }
  }

  function drawEye(ctx, x, y, iris, dark, closed, mirror) {
    if (closed) {
      ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      ctx.beginPath();
      if (mirror) { ctx.moveTo(x - 2.6, y - 1); ctx.lineTo(x, y + 1.2); ctx.lineTo(x + 2.6, y - 1); }
      else { ctx.moveTo(x - 2.6, y + 1); ctx.lineTo(x, y - 1.2); ctx.lineTo(x + 2.6, y + 1); }
      ctx.stroke(); return;
    }
    ell(ctx, x, y, 2.65, 3.55, '#2a1630');
    ell(ctx, x, y, 1.95, 2.85, '#ffffff');
    ell(ctx, x, y + 0.45, 1.7, 2.55, iris);
    ell(ctx, x, y + 0.9, 0.82, 1.55, dark);
    ell(ctx, x - 0.62, y - 0.95, 0.72, 0.92, '#ffffff');
    ell(ctx, x + 0.65, y + 1.85, 0.4, 0.46, '#ffffff');
    ctx.strokeStyle = OUT; ctx.lineWidth = 1.15; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y - 0.3, 3.05, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  }

  function drawFace(ctx, cfg, P, o) {
    // cfg: {iris, dark, expr, fang, brow}
    const cx = 2, cy = -76;
    let expr = cfg.expr || 'smile';
    if (P.pose === 'hit') expr = 'hurt';
    else if (P.pose === 'slash' || P.pose === 'slam' || P.pose === 'thrust' || P.pose === 'dash' || P.pose === 'dive' || P.pose === 'spin' || P.pose === 'burst') expr = 'fire';
    else if (P.pose === 'jump' || P.pose === 'rise') expr = 'open';
    else if (P.pose === 'cast' && cfg.expr === 'smile') expr = 'calm';

    // 頬の赤み
    ell(ctx, cx - 8.2, cy + 5.4, 3.2, 1.7, 'rgba(255,110,140,0.34)');
    ell(ctx, cx + 9.6, cy + 5.2, 3.0, 1.6, 'rgba(255,110,140,0.34)');

    const closed = expr === 'hurt';
    drawEye(ctx, cx - 3.1, cy + 1.0, cfg.iris, cfg.dark, closed, true);
    drawEye(ctx, cx + 6.9, cy + 1.0, cfg.iris, cfg.dark, closed, false);

    // 眉
    ctx.strokeStyle = cfg.brow || OUT; ctx.lineWidth = 1.35; ctx.lineCap = 'round';
    if (expr === 'fire') {
      ctx.beginPath(); ctx.moveTo(cx - 6.4, cy - 5.0); ctx.lineTo(cx - 0.5, cy - 3.6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 10.2, cy - 5.0); ctx.lineTo(cx + 4.0, cy - 3.6); ctx.stroke();
    } else if (expr === 'hurt') {
      ctx.beginPath(); ctx.moveTo(cx - 6.4, cy - 3.8); ctx.lineTo(cx - 0.8, cy - 5.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 10.2, cy - 3.8); ctx.lineTo(cx + 4.6, cy - 5.2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(cx - 6.2, cy - 4.6); ctx.lineTo(cx - 1.0, cy - 5.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 10.0, cy - 4.6); ctx.lineTo(cx + 4.8, cy - 5.3); ctx.stroke();
    }

    // 口
    const mx = cx + 2.4, my = cy + 7.4;
    if (expr === 'open') {
      ell(ctx, mx, my + 0.6, 3.1, 2.8, '#8e2b4d', OUT, 1.1);
      ell(ctx, mx, my + 1.9, 1.8, 1.2, '#ff8aa5');
    } else if (expr === 'fire') {
      ctx.fillStyle = '#8e2b4d'; ctx.strokeStyle = OUT; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(mx - 3.2, my - 0.6); ctx.quadraticCurveTo(mx, my - 1.6, mx + 3.6, my - 0.8);
      ctx.quadraticCurveTo(mx + 2.8, my + 3.2, mx + 0.4, my + 3.2); ctx.quadraticCurveTo(mx - 2.6, my + 2.8, mx - 3.2, my - 0.6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ell(ctx, mx + 0.3, my + 2.2, 1.6, 0.9, '#ff8aa5');
    } else if (expr === 'hurt') {
      ell(ctx, mx, my + 0.6, 2.2, 2.2, '#8e2b4d', OUT, 1.0);
    } else if (expr === 'grin') {
      ctx.fillStyle = '#8e2b4d'; ctx.strokeStyle = OUT; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(mx - 4.2, my - 0.8); ctx.quadraticCurveTo(mx + 0.5, my + 0.3, mx + 4.8, my - 1.2);
      ctx.quadraticCurveTo(mx + 3.4, my + 3.8, mx + 0.2, my + 3.6); ctx.quadraticCurveTo(mx - 3.2, my + 3.2, mx - 4.2, my - 0.8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // 白い歯
      ctx.fillStyle = '#fff7f0'; ctx.beginPath(); ctx.moveTo(mx - 3.3, my - 0.2); ctx.quadraticCurveTo(mx + 0.4, my + 0.5, mx + 4.0, my - 0.5);
      ctx.lineTo(mx + 3.2, my + 1.2); ctx.quadraticCurveTo(mx + 0.2, my + 1.9, mx - 2.8, my + 1.3); ctx.closePath(); ctx.fill();
      if (cfg.fang) { poly(ctx, [[mx + 1.8, my + 1.4], [mx + 3.0, my + 1.0], [mx + 2.7, my + 2.7]], '#ffffff', OUT, 0.6); }
    } else if (expr === 'calm') {
      curve(ctx, [mx - 2.6, my, mx - 0.8, my + 2.2, mx + 0.8, my + 2.2, mx + 2.8, my - 0.2], '#8e2b4d', 1.5);
    } else {
      // smile
      curve(ctx, [mx - 2.8, my - 0.2, mx - 1.2, my + 2.2, mx + 1.2, my + 2.2, mx + 3.0, my - 0.4], '#8e2b4d', 1.55);
    }
  }

  /* ---------- 脚（共通） ---------- */
  function drawLegs(ctx, c, P, o, legColor, bootColor, cuffColor, soleColor) {
    const t = o.t || 0;
    let L, R, bend = 3, footRot = 0;
    switch (P.pose) {
      case 'run': {
        const ph = t * 17;
        L = [-5 + Math.sin(ph) * 11, -1 - Math.max(0, Math.cos(ph)) * 6];
        R = [5 - Math.sin(ph) * 11, -1 - Math.max(0, -Math.cos(ph)) * 6];
        break;
      }
      case 'jump': L = [-7, -10]; R = [10, -5]; bend = 2; break;
      case 'rise': L = [-5, 1]; R = [8, -5]; bend = 2; break;
      case 'dive': L = [-6, 4]; R = [12, 0]; bend = 2; break;
      case 'hit': L = [-13, -7]; R = [14, -10]; bend = 2; break;
      case 'slash': case 'slam': L = [-13 + 2 * (P.sw || 0), -1]; R = [12 + 4 * (P.sw || 0), -1]; bend = 4; break;
      case 'thrust': case 'dash': L = [-14, -1]; R = [14 + 2 * (P.sw || 0), -1]; bend = 4; break;
      case 'spin': L = [-7, -4]; R = [9, -2]; bend = 3; break;
      case 'cast': L = [-8, -1]; R = [9, -1]; bend = 2; break;
      case 'burst': L = [-8, -2]; R = [9, -2]; bend = 3; break;
      default: L = [-8, -1]; R = [8, -1];
    }
    const parts = [[-1, L], [1, R]];
    for (let i = 0; i < 2; i++) {
      const s = parts[i][0], f = parts[i][1];
      const hip = [s * 6, -31];
      const knee = [(hip[0] + f[0]) / 2 + s * bend, (hip[1] + f[1]) / 2];
      limb(ctx, [hip, knee], 6.2, legColor, 'rgba(58,28,56,0.55)');
      limb(ctx, [knee, f], 7.4, bootColor, 'rgba(58,28,56,0.65)');
      ell(ctx, knee[0], knee[1], 4.3, 3.2, cuffColor, 'rgba(58,28,56,0.6)', 1.0);
      ell(ctx, f[0] + 2.2, f[1] - 0.5, 5.3, 3.1, bootColor, 'rgba(58,28,56,0.65)', 1.1, 0.08);
      if (soleColor) ell(ctx, f[0] + 2.4, f[1] + 1.6, 5.0, 1.3, soleColor);
    }
  }

  /* =========================================================
   *  アカネ — 紅蓮の剣士
   * ========================================================= */
  function drawAkane(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 3.3) * 3 + (P.pose === 'run' ? 5 : 0) + (P.pose === 'jump' ? 6 : 0) + (P.pose === 'rise' ? -2 : 0) + (P.pose === 'dash' ? 8 : 0) + (P.pose === 'hit' ? 4 : 0);
    const H = weaponHand(P);
    const ang = P.weaponAngle;
    const sw = P.sw || 0;

    // ツインテール（後ろ）
    function tail(sx, sy, c1x, c1y, c2x, c2y, tx, ty, ix, iy, jx, jy) {
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, tx, ty);
      ctx.bezierCurveTo(tx + 4, ty - 7, ix, iy, jx, jy);
      ctx.bezierCurveTo(jx + 2, jy - 9, sx - 5, sy + 8, sx, sy);
      ctx.closePath();
      ctx.fillStyle = c.hair; ctx.fill();
      ctx.strokeStyle = 'rgba(58,28,56,0.7)'; ctx.lineWidth = 1.3; ctx.stroke();
    }
    tail(-8, -84, -28, -94 + sway * 0.4, -40, -64 + sway, -29, -32 + sway, -23, -52 + sway, -17, -66);
    tail(9, -84, 30, -92 + sway * 0.5, 41, -58 + sway, 29, -26 + sway, 23, -46 + sway, 15, -65);
    // ツインテールのハイライト
    curve(ctx, [-11, -82, -24, -86 + sway * 0.4, -33, -64 + sway, -30, -43 + sway], c.hair2, 2.0);
    curve(ctx, [12, -82, 26, -84 + sway * 0.4, 35, -60 + sway, 31, -38 + sway], c.hair2, 2.0);

    drawLegs(ctx, c, P, o, c.skin, '#a51d40', c.sub, '#5f1028');

    // 後ろ腕
    const B = offHand(P);
    const backSleeve = '#fff4ee';
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 3, (-58 + B[1]) / 2], B], 5.6, c.skin, 'rgba(58,28,56,0.5)');
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2, (-58 + B[1]) / 2]], 7.0, backSleeve, 'rgba(58,28,56,0.55)');
    ell(ctx, B[0], B[1], 3.5, 3.5, c.skin, 'rgba(58,28,56,0.55)', 1.0);

    // スカート
    ctx.beginPath();
    ctx.moveTo(-9, -44); ctx.lineTo(9, -44);
    ctx.quadraticCurveTo(18, -35, 21, -21);
    ctx.quadraticCurveTo(4, -15, -18, -21);
    ctx.quadraticCurveTo(-16, -35, -9, -44); ctx.closePath();
    ctx.fillStyle = c.main; ctx.fill();
    ctx.strokeStyle = 'rgba(58,28,56,0.7)'; ctx.lineWidth = 1.3; ctx.stroke();
    // スカートの白フリルと炎模様
    ctx.beginPath(); ctx.moveTo(-18, -22); ctx.quadraticCurveTo(3, -16, 21, -22);
    ctx.strokeStyle = '#fff4ee'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.stroke();
    curve(ctx, [-7, -42, -10, -33, -13, -26, -15, -21], '#a51d40', 1.5);
    curve(ctx, [0, -42, -1, -33, -2, -26, -3, -20], '#a51d40', 1.5);
    curve(ctx, [7, -42, 8, -33, 10, -26, 12, -21], '#a51d40', 1.5);
    // 炎の裾飾り
    poly(ctx, [[-12, -22], [-7, -12], [-3, -21]], c.sub, 'rgba(58,28,56,0.6)', 0.8);
    poly(ctx, [[4, -21], [8, -11], [13, -22]], c.sub, 'rgba(58,28,56,0.6)', 0.8);

    // 胴（白い着物トップ）
    ctx.beginPath();
    ctx.moveTo(-11, -62); ctx.quadraticCurveTo(0, -66, 11, -62);
    ctx.lineTo(9, -43); ctx.lineTo(-9, -43); ctx.closePath();
    ctx.fillStyle = '#fff5ef'; ctx.fill();
    ctx.strokeStyle = 'rgba(58,28,56,0.7)'; ctx.lineWidth = 1.3; ctx.stroke();
    // 赤い襟
    ctx.strokeStyle = c.main; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-9, -62); ctx.lineTo(3, -49); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -62); ctx.lineTo(3, -49); ctx.stroke();
    // 金の帯
    rr(ctx, -10.5, -47, 21, 6.5, 2.5, c.sub, 'rgba(58,28,56,0.7)', 1.2);
    ell(ctx, 2, -43.5, 3.2, 3.2, c.main, 'rgba(58,28,56,0.7)', 1.0);
    // 胸のリボン
    poly(ctx, [[0, -56], [-6, -59], [-6, -53]], c.main, 'rgba(58,28,56,0.55)', 0.8);
    poly(ctx, [[4, -56], [10, -59], [10, -53]], c.main, 'rgba(58,28,56,0.55)', 0.8);
    ell(ctx, 2, -56, 2.2, 2.2, c.sub, 'rgba(58,28,56,0.55)', 0.8);

    // 頭
    ell(ctx, 2, -77, 15.3, 14.6, c.skin, 'rgba(58,28,56,0.75)', 1.35);
    // 横髪（奥）
    ctx.beginPath(); ctx.moveTo(-12, -84); ctx.quadraticCurveTo(-20, -72, -15, -58);
    ctx.quadraticCurveTo(-11, -62, -10, -70); ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = 'rgba(58,28,56,0.6)'; ctx.lineWidth = 1.1; ctx.stroke();
    drawFace(ctx, { iris: '#ffb703', dark: '#874300', expr: o.expr || 'fire', fang: false, brow: '#7b2035' }, P, o);
    // 前髪
    ctx.beginPath();
    ctx.moveTo(-15, -76);
    ctx.bezierCurveTo(-17, -93, -4, -99, 6, -98);
    ctx.bezierCurveTo(17, -96, 22, -86, 18, -74);
    ctx.bezierCurveTo(16, -80, 12, -84, 8, -86);
    ctx.bezierCurveTo(8, -80, 5, -76, 1, -72);
    ctx.bezierCurveTo(1, -79, -3, -84, -8, -86);
    ctx.bezierCurveTo(-7, -81, -10, -78, -13, -73);
    ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(58,28,56,0.7)'; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-10, -88, -4, -94, 4, -94, 10, -90], c.hair2, 2.0);
    // サイドの長い髪
    ctx.beginPath(); ctx.moveTo(12, -80); ctx.quadraticCurveTo(21, -73, 15, -58);
    ctx.quadraticCurveTo(11, -66, 8, -74); ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(58,28,56,0.65)'; ctx.lineWidth = 1.1; ctx.stroke();
    // 金の髪飾り
    ell(ctx, -9, -84, 4.2, 3.2, c.sub, 'rgba(58,28,56,0.7)', 1.0);
    ell(ctx, 10, -84, 4.2, 3.2, c.sub, 'rgba(58,28,56,0.7)', 1.0);
    poly(ctx, [[-14, -88], [-21, -93], [-18, -84]], c.main, 'rgba(58,28,56,0.6)', 0.7);
    poly(ctx, [[14, -88], [21, -93], [18, -84]], c.main, 'rgba(58,28,56,0.6)', 0.7);

    // 刀
    ctx.save();
    ctx.translate(H[0], H[1]); ctx.rotate(ang);
    // 柄
    rr(ctx, -16, -2.6, 17, 5.2, 1.6, '#5c1430', 'rgba(58,28,56,0.8)', 1.1);
    // 柄巻き
    for (let k = -13; k < 0; k += 4) { ctx.strokeStyle = c.sub; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(k, -2.3); ctx.lineTo(k + 2.4, 2.3); ctx.stroke(); }
    // 鍔
    ell(ctx, 1.5, 0, 2.2, 6.4, c.sub, 'rgba(58,28,56,0.8)', 1.1);
    // 刃
    const grd = ctx.createLinearGradient(3, -3.2, 3, 3.2);
    grd.addColorStop(0, '#ffffff'); grd.addColorStop(0.55, '#ffe9dc'); grd.addColorStop(1, '#ffb37a');
    ctx.beginPath(); ctx.moveTo(3, -3.2); ctx.lineTo(47, -2.6); ctx.lineTo(57, 0.2); ctx.lineTo(47, 2.7); ctx.lineTo(3, 3.2); ctx.closePath();
    ctx.fillStyle = grd; ctx.fill();
    ctx.strokeStyle = 'rgba(120,50,50,0.65)'; ctx.lineWidth = 1.0; ctx.stroke();
    ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(7, 1.7); ctx.lineTo(48, 1.1); ctx.stroke();
    ctx.restore();

    // 炎の手形（cast時）
    if (P.pose === 'cast') {
      const fh = offHand(P);
      ell(ctx, fh[0] + 5, fh[1] - 1, 5.2 + Math.sin(t * 18) * 0.8, 5.2, 'rgba(255,145,60,0.85)');
      ell(ctx, fh[0] + 6, fh[1] - 2, 2.8, 2.8, '#fff2b0');
    }

    // 前腕
    limb(ctx, [[9, -58], [(9 + H[0]) / 2 + 2, (-58 + H[1]) / 2 + 2], H], 5.6, c.skin, 'rgba(58,28,56,0.55)');
    limb(ctx, [[9, -58], [(9 + H[0]) / 2 + 1, (-58 + H[1]) / 2 + 1]], 7.2, '#fff4ee', 'rgba(58,28,56,0.55)');
    ell(ctx, H[0], H[1], 3.6, 3.6, c.skin, 'rgba(58,28,56,0.6)', 1.0);
    // 手甲
    rr(ctx, H[0] - 3.4, H[1] - 4.6, 6.8, 3.2, 1.2, c.main, 'rgba(58,28,56,0.55)', 0.8);
  }

  /* =========================================================
   *  ミント — 疾風の踊り子
   * ========================================================= */
  function drawMint(ctx, c, P, o) {
    const t = o.t || 0;
    const sway = Math.sin(t * 3.6) * 4 + (P.pose === 'run' ? 8 : 0) + (P.pose === 'jump' ? 7 : 0) + (P.pose === 'rise' ? -2 : 0) + (P.pose === 'dash' ? 10 : 0) + (P.pose === 'hit' ? 5 : 0);
    const H = weaponHand(P);
    const ang = P.weaponAngle;
    const sw = P.sw || 0;

    // ポニーテール（大きな後ろ髪）
    ctx.beginPath();
    ctx.moveTo(-2, -90);
    ctx.bezierCurveTo(-16, -103 + sway * 0.3, -38, -96 + sway, -43, -66 + sway);
    ctx.bezierCurveTo(-46, -50 + sway, -36, -42 + sway, -29, -36 + sway);
    ctx.bezierCurveTo(-33, -52 + sway, -25, -66 + sway, -11, -76);
    ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(20,70,60,0.55)'; ctx.lineWidth = 1.4; ctx.stroke();
    curve(ctx, [-8, -92, -24, -95 + sway * 0.4, -36, -82 + sway, -37, -58 + sway], c.hair2, 2.4);
    curve(ctx, [-18, -91, -29, -85 + sway * 0.3, -36, -70 + sway, -34, -50 + sway], '#2cc793', 1.5);
    // 後ろ髪の毛先
    ctx.beginPath(); ctx.moveTo(-33, -44 + sway); ctx.quadraticCurveTo(-28, -52 + sway, -27, -36 + sway);
    ctx.quadraticCurveTo(-23, -47 + sway, -22, -55 + sway); ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill();

    drawLegs(ctx, c, P, o, c.skin, '#f7fff9', c.sub, '#28b98d');

    // 後ろ腕
    const B = offHand(P);
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2 - 2, (-58 + B[1]) / 2], B], 5.3, c.skin, 'rgba(20,70,60,0.5)');
    limb(ctx, [[-9, -58], [(-9 + B[0]) / 2, (-58 + B[1]) / 2]], 6.8, c.light, 'rgba(20,70,60,0.55)');
    ell(ctx, B[0], B[1], 3.3, 3.3, c.skin, 'rgba(20,70,60,0.55)', 1.0);

    // スカート（ミントグリーンのプリーツ）
    ctx.beginPath();
    ctx.moveTo(-9, -45); ctx.lineTo(9, -45);
    ctx.quadraticCurveTo(19, -36, 22, -22);
    ctx.quadraticCurveTo(3, -15, -19, -22);
    ctx.quadraticCurveTo(-17, -36, -9, -45); ctx.closePath();
    ctx.fillStyle = c.main; ctx.fill();
    ctx.strokeStyle = 'rgba(15,70,58,0.65)'; ctx.lineWidth = 1.3; ctx.stroke();
    // 裾の白フリル＆イエローライン
    ctx.beginPath(); ctx.moveTo(-19, -22); ctx.quadraticCurveTo(2, -16, 22, -22);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-17, -26); ctx.quadraticCurveTo(2, -20, 20, -26);
    ctx.strokeStyle = c.sub; ctx.lineWidth = 1.8; ctx.stroke();
    curve(ctx, [-6, -43, -9, -34, -12, -27, -14, -22], '#1fb988', 1.4);
    curve(ctx, [1, -43, 0, -34, -1, -27, -2, -21], '#1fb988', 1.4);
    curve(ctx, [7, -43, 9, -34, 11, -27, 13, -22], '#1fb988', 1.4);

    // 胴（白いスポーティトップ）
    ctx.beginPath();
    ctx.moveTo(-10, -62); ctx.quadraticCurveTo(0, -66, 10, -62);
    ctx.lineTo(9, -44); ctx.lineTo(-9, -44); ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.strokeStyle = 'rgba(15,70,58,0.65)'; ctx.lineWidth = 1.3; ctx.stroke();
    // セーラー襟（ミント）
    poly(ctx, [[-11, -62], [0, -55], [11, -62], [10, -57], [0, -49], [-10, -57]], c.main, 'rgba(15,70,58,0.6)', 0.9);
    // イエローのスカーフ
    poly(ctx, [[0, -53], [-5, -47], [-2, -45], [0, -49]], c.sub, 'rgba(15,70,58,0.55)', 0.7);
    poly(ctx, [[0, -53], [5, -47], [2, -45], [0, -49]], c.sub, 'rgba(15,70,58,0.55)', 0.7);
    ell(ctx, 0, -53, 2.2, 2.2, c.sub, 'rgba(15,70,58,0.6)', 0.8);
    // ベルト
    rr(ctx, -9.5, -47.5, 19, 4.2, 2, '#265f56', 'rgba(15,70,58,0.7)', 0.9);
    rr(ctx, -2.4, -48.2, 4.8, 5.6, 1.2, c.sub, 'rgba(15,70,58,0.7)', 0.8);

    // 頭
    ell(ctx, 2, -77, 15.0, 14.4, c.skin, 'rgba(20,70,60,0.7)', 1.35);
    // 横髪
    ctx.beginPath(); ctx.moveTo(-12, -84); ctx.quadraticCurveTo(-19, -73, -15, -61);
    ctx.quadraticCurveTo(-11, -65, -10, -72); ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill(); ctx.strokeStyle = 'rgba(20,70,60,0.6)'; ctx.lineWidth = 1.1; ctx.stroke();
    drawFace(ctx, { iris: '#ff6392', dark: '#8f204b', expr: o.expr || 'open', brow: '#1e7a65' }, P, o);
    // 前髪（元気なショートバング）
    ctx.beginPath();
    ctx.moveTo(-15, -76);
    ctx.bezierCurveTo(-17, -92, -5, -98, 6, -97);
    ctx.bezierCurveTo(17, -95, 22, -85, 18, -74);
    ctx.bezierCurveTo(16, -81, 12, -84, 9, -85);
    ctx.bezierCurveTo(8, -79, 5, -76, 3, -73);
    ctx.bezierCurveTo(1, -79, -2, -82, -6, -85);
    ctx.bezierCurveTo(-5, -80, -9, -77, -13, -73);
    ctx.closePath();
    ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(20,70,60,0.7)'; ctx.lineWidth = 1.3; ctx.stroke();
    curve(ctx, [-9, -88, -3, -94, 5, -94, 11, -89], c.hair2, 2.0);
    // サイドの跳ねた髪
    ctx.beginPath(); ctx.moveTo(12, -80); ctx.quadraticCurveTo(22, -76, 18, -63);
    ctx.quadraticCurveTo(13, -68, 9, -75); ctx.closePath(); ctx.fillStyle = c.hair; ctx.fill();
    ctx.strokeStyle = 'rgba(20,70,60,0.6)'; ctx.lineWidth = 1.1; ctx.stroke();
    // ポニーテールのリボン
    ell(ctx, -3, -89, 5.2, 3.6, c.sub, 'rgba(20,70,60,0.7)', 1.0, -0.3);
    poly(ctx, [[-7, -91], [-15, -99], [-11, -88]], c.sub, 'rgba(20,70,60,0.65)', 0.7);
    poly(ctx, [[-7, -90], [-16, -86], [-10, -84]], c.sub, 'rgba(20,70,60,0.65)', 0.7);
    ell(ctx, -3, -89, 2.2, 2.2, '#2b9b7d', 'rgba(20,70,60,0.7)', 0.7);
    // 星のヘアピン
    star(ctx, 14, -80, 3.6, 1.6, 5, c.sub, 'rgba(20,70,60,0.6)', 0.7, 0.3);

    // 後ろの短剣（off-hand）
    ctx.save();
    ctx.translate(B[0], B[1]); ctx.rotate(P.pose === 'run' ? 2.0 : 2.7 + Math.sin(t * 3) * 0.08);
    poly(ctx, [[2, -1.8], [24, 0], [2, 1.8]], '#e8fff8', 'rgba(15,70,58,0.75)', 1.0);
    poly(ctx, [[2, -1.8], [15, -0.6], [2, 0]], '#7cf0c8');
    rr(ctx, -9, -2.0, 10, 4.0, 1.4, '#1f8f77', 'rgba(15,70,58,0.8)', 1.0);
    ell(ctx, 1.5, 0, 2.0, 5.0, c.sub, 'rgba(15,70,58,0.75)', 0.9);
    ctx.restore();

    // メインの短剣
    ctx.save();
    ctx.translate(H[0], H[1]); ctx.rotate(ang);
    // 柄
    rr(ctx, -12, -2.1, 13, 4.2, 1.4, '#1f8f77', 'rgba(15,70,58,0.8)', 1.0);
    ell(ctx, 1.3, 0, 2.0, 5.4, c.sub, 'rgba(15,70,58,0.8)', 1.0);
    // 刃
    const grd = ctx.createLinearGradient(2, -3, 2, 3);
    grd.addColorStop(0, '#ffffff'); grd.addColorStop(0.5, '#c9fff0'); grd.addColorStop(1, '#4fe5b7');
    ctx.beginPath(); ctx.moveTo(2.5, -3.1); ctx.lineTo(31, -2.2); ctx.lineTo(41, 0.3); ctx.lineTo(31, 2.4); ctx.lineTo(2.5, 3.1); ctx.closePath();
    ctx.fillStyle = grd; ctx.fill(); ctx.strokeStyle = 'rgba(15,70,58,0.7)'; ctx.lineWidth = 1.0; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(6, -1.3); ctx.lineTo(31, -0.9); ctx.stroke();
    ctx.restore();

    // 前腕
    limb(ctx, [[9, -58], [(9 + H[0]) / 2 + 2, (-58 + H[1]) / 2 + 2], H], 5.3, c.skin, 'rgba(20,70,60,0.55)');
    limb(ctx, [[9, -58], [(9 + H[0]) / 2 + 1, (-58 + H[1]) / 2 + 1]], 6.9, c.light, 'rgba(20,70,60,0.55)');
    ell(ctx, H[0], H[1], 3.4, 3.4, c.skin, 'rgba(20,70,60,0.6)', 1.0);
    // リストバンド
    rr(ctx, H[0] - 4.2, H[1] - 2.0, 3.2, 5.2, 1.2, c.main, 'rgba(15,70,58,0.6)', 0.8);
    // 風のミニエフェクト
    if (P.pose === 'cast' || P.pose === 'burst') {
      const fh = offHand(P);
      ctx.strokeStyle = 'rgba(125,255,210,0.85)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        ctx.arc(fh[0] + 2, fh[1] - 1, 8 + k * 4, -1.2 + t * 4 + k, 0.8 + t * 4 + k);
        ctx.stroke();
      }
    }
  }

  const DRAWERS = { akane: drawAkane, mint: drawMint };

  // 後半（Sora / Garnet / プレビュー / ヒーロー）は sprites2.js で追加
  SS.Sprites = { drawFighter: null, _drawers: DRAWERS, _poseInfo: poseInfo, _weaponHand: weaponHand, _offHand: offHand };
  SS.SpriteHelpers = {
    clamp: clamp, lerp: lerp, smooth: smooth, ell: ell, rr: rr, poly: poly, limb: limb,
    star: star, starPath: starPath, curve: curve, drawEye: drawEye, drawFace: drawFace,
    drawLegs: drawLegs, poseInfo: poseInfo, weaponHand: weaponHand, offHand: offHand, TAU: TAU, OUT: OUT,
    register: function (id, fn) { DRAWERS[id] = fn; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
