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

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function easeOutBack(t) { t = clamp(t, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function hexA(hex, a) { return SS.Sprites.hexA(hex, a); }
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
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
        this.canvas.width = w; this.canvas.height = h;
      }
      this.q = q;
    }

    canDowngrade() { return this.q > this.qMin + 0.01; }

    downgrade() {
      this.qCap = Math.max(this.qMin, Math.round((this.q - 0.15) * 100) / 100);
      this.resize();
    }

    render(game, time, opts) {
      opts = opts || {};
      if (!game || !this.ctx) return;
      this.time = time;
      const ctx = this.ctx;
      ctx.setTransform(this.q, 0, 0, this.q, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const shake = game.shake || 0;
      const shx = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      const shy = shake > 0 ? (Math.random() - 0.5) * shake : 0;

      SS.Sprites.drawBackground(ctx, time);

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

      // 飛び道具（背面のもの：衝撃波）
      for (let i = 0; i < game.projectiles.length; i++) {
        const p = game.projectiles[i];
        if (p.kind === 'shockwave') this.drawProjectile(ctx, p, time);
      }

      // ファイター（奥にいる順）
      const order = game.fighters.slice().sort((a, b) => a.y - b.y);
      for (let i = 0; i < order.length; i++) this.drawFighter(ctx, order[i], game, time, opts);

      // 手前の飛び道具
      for (let i = 0; i < game.projectiles.length; i++) {
        const p = game.projectiles[i];
        if (p.kind !== 'shockwave') this.drawProjectile(ctx, p, time);
      }

      // VFX
      for (let i = 0; i < game.vfx.length; i++) this.drawVfx(ctx, game.vfx[i]);

      // パーティクル（負荷対策で同時描画数に上限）
      const pStart = Math.max(0, game.particles.length - 160);
      for (let i = pStart; i < game.particles.length; i++) this.drawParticle(ctx, game.particles[i]);

      // 画面外インジケーター
      if (game.phase === 'playing') {
        for (let i = 0; i < game.fighters.length; i++) this.drawOffscreen(ctx, game.fighters[i], game, opts);
      }
      ctx.restore();

      // フラッシュ
      if (game.flash > 0) {
        ctx.fillStyle = 'rgba(255,250,240,' + Math.min(0.55, game.flash * 0.75).toFixed(3) + ')';
        ctx.fillRect(0, 0, W, H);
      }

      // HUD
      if (opts.hud !== false) this.drawHud(ctx, game, time, opts);

      // 低体力・残機わずかの警告ビネット
      for (let i = 0; i < 2; i++) {
        const f = game.fighters[i];
        if (f && !f.dead && f.stocks === 1 && f.percent >= 100 && game.phase === 'playing') {
          const pulse = 0.5 + 0.5 * Math.sin(time * 5 + i);
          const g = ctx.createLinearGradient(i === 0 ? 0 : W, 0, i === 0 ? W * 0.35 : W * 0.65, 0);
          g.addColorStop(0, 'rgba(255,60,110,' + (0.10 + pulse * 0.10).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(255,60,110,0)');
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }
      }
    }

    /* ---------------- ファイター ---------------- */
    fighterPose(f, time) {
      if (f.dead) return null;
      if (f.state === 'hitstun') return { pose: 'hit', p: 1 };
      if (f.state === 'landing') return { pose: 'land', p: 1 };
      if (f.state === 'attack' && f.move) {
        const dur = f.move.dur || 0.5;
        let p = clamp(f.stateT / dur, 0, 1);
        let pose = f.move.pose || 'slash';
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

      // キャラクター本体（ヒット中は専用エフェクトで明滅を表現）
      ctx.save();
      SS.Sprites.drawFighter(ctx, f.charId, {
        x: f.x, y: f.y, facing: f.facing, scale: CHAR_SCALE,
        pose: info.pose, p: info.p, t: f.animTime || time, alpha: alpha
      });
      ctx.restore();

      // 攻撃の斬撃エフェクト（前面）
      if (f.state === 'attack' && f.move) {
        this.drawAttackFx(ctx, f, time, col, info, true);
      }

      // 足元のプレイヤーマーカー
      const markerCol = f.id === 0 ? '#ff6f91' : '#5ad8ff';
      const isCPU = f.isCPU;
      const tag = isCPU
        ? ('CPU' + (f.level ? ' Lv.' + f.level : ''))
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
      ctx.globalCompositeOperation = 'lighter';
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
        default: {
          ctx.fillStyle = col.glow; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill();
        }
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
      } else if (v.type === 'dmg') {
        const rise = easeOut(k) * 42;
        const pop = k < 0.18 ? easeOutBack(k / 0.18) : 1;
        ctx.translate(v.x, v.y - rise);
        ctx.scale(pop, pop);
        ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
        ctx.font = '900 ' + (v.heavy ? 40 : 30) + 'px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(30,14,60,0.9)';
        ctx.strokeText(v.text + '%', 0, 0);
        ctx.fillStyle = v.color; ctx.fillText(v.text + '%', 0, 0);
        if (v.sub) {
          ctx.font = '800 13px "M PLUS Rounded 1c", sans-serif';
          ctx.lineWidth = 4; ctx.strokeText(v.sub, 0, -26); ctx.fillStyle = v.color; ctx.fillText(v.sub, 0, -26);
        }
      } else if (v.type === 'ring') {
        ctx.translate(v.x, v.y);
        ctx.globalCompositeOperation = 'lighter';
        const r = lerp(v.r0, v.r1, easeOut(k));
        ctx.strokeStyle = hexA(v.color, (1 - k) * 0.9); ctx.lineWidth = 5 * (1 - k) + 1;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
        ctx.strokeStyle = hexA('#ffffff', (1 - k) * 0.5); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.75, 0, TAU); ctx.stroke();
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
      } else if (p.shape === 'streak') {
        ctx.strokeStyle = p.color; ctx.lineWidth = p.size; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 34); ctx.stroke();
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
      if (f.isCPU) label += '  Lv.' + f.level;
      if (opts && opts.pov === f.id && !f.isCPU) label += '（あなた）';
      ctx.fillText(label, tx, y + 24);
      ctx.font = '700 12px "M PLUS Rounded 1c", sans-serif';
      ctx.fillStyle = col.light;
      ctx.fillText(f.char.name + ' ─ ' + f.char.title, tx, y + 42);

      // 残機（ストック）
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

      // ダメージ％
      const pc = Math.round(f.percent || 0);
      const px = side === 0 ? x + w - 30 : x + 30;
      ctx.textAlign = side === 0 ? 'right' : 'left';
      ctx.textBaseline = 'middle';
      const dmgCol = f.dead ? 'rgba(255,255,255,0.35)' : pctColor(pc);
      const shakeAmt = pc >= 100 && !f.dead ? Math.min(3, (pc - 100) / 60) * Math.sin(time * 40) : 0;
      ctx.save();
      ctx.translate(px + shakeAmt, y + 44);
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

      // コンボ表示
      if (f.comboCount >= 2 && f.comboTimer > 0 && !f.dead) {
        const cy = y + h + 12;
        const ax = side === 0 ? x + 14 : x + w - 14;
        ctx.textAlign = side === 0 ? 'left' : 'right';
        ctx.font = '900 22px "M PLUS Rounded 1c", sans-serif';
        const ct = f.comboCount + ' HIT!';
        ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,10,44,0.85)';
        ctx.strokeText(ct, ax, cy + 12);
        const cg = ctx.createLinearGradient(ax - 60, 0, ax + 120, 0);
        cg.addColorStop(0, '#ffe36e'); cg.addColorStop(1, '#ff7a9c');
        ctx.fillStyle = cg; ctx.fillText(ct, ax, cy + 12);
        ctx.font = '800 14px "M PLUS Rounded 1c", sans-serif';
        ctx.fillStyle = '#fff3d6';
        ctx.strokeText(Math.round(f.comboDamage) + '%', ax + (side === 0 ? 88 : -88), cy + 14);
        ctx.fillText(Math.round(f.comboDamage) + '%', ax + (side === 0 ? 88 : -88), cy + 14);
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
