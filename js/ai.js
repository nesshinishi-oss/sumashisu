/* =========================================================
 *  スマッシュシスターズ — ai.js
 *  CPUレベル1〜9の思考ルーチン
 *  ※ DOM 非依存（テスト用に単体実行可能）
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const DT = 1 / 60;
  const STAGE = (SS.NetConst && SS.NetConst.STAGE) || { x1: 190, x2: 1090, y: 560, thick: 38 };
  const STAGE_CX = (STAGE.x1 + STAGE.x2) * 0.5;

  /* ---- レベル別パラメータ ----
   * react    : 相手の攻撃を見てから反応するまでの時間（秒）
   * evade    : 相手の攻撃が届く間合いで回避を試みる確率
   * punish   : 相手の空振り・着地硬直に反撃する確率
   * atkCd    : 攻撃後に次を狙えるまでの余裕（秒）
   * ---------- 攻撃 ---------- */
  const PARAMS = [
    /* Lv1 */ { atkCd: 1.85, atkProb: 0.3, skip: 0.9, spProb: 0.0, projProb: 0.02, projCd: 4.2, jumpProb: 0.004, jumpCd: 3.2, di: 0.0, rec: 0.25, recDelay: 0.8, guardAtk: 0.08, react: 0.55, evade: 0.03, punish: 0.02 },
    /* Lv2 */ { atkCd: 1.59, atkProb: 0.408, skip: 0.771, spProb: 0.025, projProb: 0.085, projCd: 3.671, jumpProb: 0.02, jumpCd: 2.819, di: 0.146, rec: 0.365, recDelay: 0.682, guardAtk: 0.221, react: 0.467, evade: 0.179, punish: 0.171 },
    /* Lv3 */ { atkCd: 1.34, atkProb: 0.511, skip: 0.646, spProb: 0.048, projProb: 0.147, projCd: 3.161, jumpProb: 0.036, jumpCd: 2.451, di: 0.287, rec: 0.477, recDelay: 0.567, guardAtk: 0.358, react: 0.386, evade: 0.323, punish: 0.316 },
    /* Lv4 */ { atkCd: 1.099, atkProb: 0.611, skip: 0.527, spProb: 0.071, projProb: 0.207, projCd: 2.672, jumpProb: 0.051, jumpCd: 2.098, di: 0.422, rec: 0.583, recDelay: 0.458, guardAtk: 0.489, react: 0.309, evade: 0.461, punish: 0.455 },
    /* Lv5 */ { atkCd: 0.871, atkProb: 0.706, skip: 0.413, spProb: 0.093, projProb: 0.263, projCd: 2.206, jumpProb: 0.065, jumpCd: 1.763, di: 0.551, rec: 0.685, recDelay: 0.354, guardAtk: 0.613, react: 0.236, evade: 0.592, punish: 0.588 },
    /* Lv6 */ { atkCd: 0.656, atkProb: 0.795, skip: 0.307, spProb: 0.113, projProb: 0.317, projCd: 1.769, jumpProb: 0.079, jumpCd: 1.448, di: 0.671, rec: 0.78, recDelay: 0.256, guardAtk: 0.73, react: 0.167, evade: 0.715, punish: 0.712 },
    /* Lv7 */ { atkCd: 0.459, atkProb: 0.876, skip: 0.208, spProb: 0.132, projProb: 0.366, projCd: 1.368, jumpProb: 0.091, jumpCd: 1.158, di: 0.782, rec: 0.867, recDelay: 0.166, guardAtk: 0.837, react: 0.104, evade: 0.829, punish: 0.827 },
    /* Lv8 */ { atkCd: 0.286, atkProb: 0.948, skip: 0.122, spProb: 0.148, projProb: 0.409, projCd: 1.016, jumpProb: 0.102, jumpCd: 0.904, di: 0.879, rec: 0.944, recDelay: 0.087, guardAtk: 0.932, react: 0.048, evade: 0.928, punish: 0.927 },
    /* Lv9 */ { atkCd: 0.16, atkProb: 1.0, skip: 0.06, spProb: 0.16, projProb: 0.44, projCd: 0.76, jumpProb: 0.11, jumpCd: 0.72, di: 0.95, rec: 1.0, recDelay: 0.03, guardAtk: 1.0, react: 0.008, evade: 1.0, punish: 1.0 }
  ];

  /* ---- レベル別の回避意欲 ----
   * 低レベルCPUが相手の技を避けすぎないよう、反応回避・自動回避・後退の
   * 抽選確率に掛ける。Lv5以上（ふつう以上）は従来どおり 1。
   * --------------------------------------------------------- */
  const DODGE_SKILL = [0, 0.03, 0.08, 0.16, 0.38, 1, 1, 1, 1, 1];

  /* ---- キャラ別の飛び道具使用傾向 ----
   * 100 が最も多用し、4 が最も控えめ。数値は相対的な重みとして使う。
   * --------------------------------------------------------- */
  const PROJ_USE_WEIGHTS = {
    kanade: 100, giselle: 95, chrono: 88, archer: 82, mira: 75,
    sora: 72, kagura: 65, prima: 63, nox: 59, lumina: 49,
    lin: 42, yuki: 40, noa: 39, mint: 30, raika: 28,
    flora: 14, marin: 12, akane: 11, titania: 6, garnet: 4,mitsuba:85, rei:50, kagerou:93, kuroha:62, rouge:35, meru:80, sumire:25, iris:94, hanabi:84, nene:54,
    zara:93, fumika:98, ruri:28, nefer:84, tia:80, pati:44, haruka:54, kururi:80, rosalie:95, pururu:96
  };

  /* ---- 飛び道具を優先する近距離間合いの基準 ----
   * 近距離技が届くかどうかの判定を実リーチの8割まで緩め、
   * 届き際の間合いでも飛び道具を選びやすくする。
   * --------------------------------------------------------- */
  const PROJ_MELEE_REACH_RATIO = 0.8;

  /* ---- 技データから間合いの目安を計算（キャラごとにキャッシュ） ---- */
  const REACH = {};
  function moveReach(mv) {
    if (!mv) return 0;
    let front = 0;
    const hbs = mv.hitboxes || [];
    for (let i = 0; i < hbs.length; i++) {
      const hb = hbs[i];
      if (hb.x >= 0) front = Math.max(front, hb.x + hb.w * 0.5);
    }
    let lunge = 0;
    if (mv.teleport) lunge += Math.abs(mv.teleport.dx);
    if (mv.vel) {
      let vmax = 0;
      for (let i = 0; i < mv.vel.length; i++) if (mv.vel[i].vx != null) vmax = Math.max(vmax, Math.abs(mv.vel[i].vx));
      if (mv.slide) lunge += Math.min(115, vmax * 0.2);
      else if (vmax > 400) lunge += Math.min(70, vmax * 0.14);
      else lunge += Math.min(6, vmax * 0.03);
    }
    return front + lunge + 20; // 相手の当たり判定の半分（目安）
  }
  function reachOf(char) {
    let r = REACH[char.id];
    if (r) return r;
    const ms = char.moves;
    let norm = 0;
    ['j_ground', 'j_ground_forward'].forEach(function (k) {
      const v = moveReach(ms[k]);
      if (v > norm) norm = v;
    });
    r = {
      norm: norm,
      spec: moveReach(ms.k_ground_forward),
      apex: char.stats.jumpVel * char.stats.jumpVel / (2 * char.stats.gravity),
      runMax: char.stats.runSpeed * 1.12,
      airMax: char.stats.airSpeed * 1.16
    };
    REACH[char.id] = r;
    return r;
  }

  class AI {
    constructor(level, charId) {
      this.level = Math.max(1, Math.min(9, Math.round(level || 5)));
      this.charId = charId;
      const p = Object.assign({}, PARAMS[this.level - 1]);
      const t = (this.level - 1) / 8;
      // 飛び道具をもう少し使う
      p.projProb = Math.min(1, p.projProb * 1.25);
      p.projCd = p.projCd * 0.88;
      // レベル9はそのままに、下位レベルとの強さの差を広げる
      const gap = 1 - t;
      if (gap > 0) {
        p.atkCd *= 1 + 0.25 * gap;
        p.atkProb *= 1 - 0.25 * gap;
        p.spProb *= 1 - 0.30 * gap;
        p.projProb = Math.min(1, p.projProb * (1 - 0.15 * gap));
        p.projCd *= 1 + 0.15 * gap;
        p.jumpProb *= 1 - 0.25 * gap;
        p.jumpCd *= 1 + 0.25 * gap;
        p.di *= 1 - 0.25 * gap;
        p.rec *= 1 - 0.25 * gap;
        p.recDelay *= 1 + 0.35 * gap;
        p.guardAtk *= 1 - 0.20 * gap;
        p.react *= 1 + 0.35 * gap;
        p.evade *= 1 - 0.30 * gap;
        p.punish *= 1 - 0.30 * gap;
      }
      this.p = p;
      this.t = t;
      this.dodgeSkill = DODGE_SKILL[this.level];
      this.lock = { j: 0, k: 0, l: 0, jump: 0 };
      this.o = this.newInput();
      this.lastDir = 0;
      this.attackCd = 0.25 + Math.random() * 0.25;
      this.projCd = 0.5 + Math.random() * 0.6;
      this.jumpCd = 0.6 + Math.random() * 0.5;
      this.diDecided = false;
      this.diHold = 0;
      this.gimped = false;
      this.needGimp = true;
      this.wasGrounded = true;
      this.recTimer = 0;
      this.retreatT = 0;
      this.dashPhase = 0;
      this.dashMode = 'approach';
      this.dashDir = 1;
      this.dashT = 0;
      this.dashCd = 0.8 + Math.random() * 0.7;
      this.dodgeCd = 0;
      this.projDodgeT = 0;
      this.evadeJumpT = 0;
      this.airDirT = 0;
      this.airDir = 0;
      this.jumpHold = 0;
      this.oppWasAttacking = false;
      this.oppWasHitstun = false;
      this.oppWasLanding = false;
      this.oppAtkT = 0;
      this.evadeRoll = false;
      this.retreatRoll = false;
      this.punishRoll = false;
      this.evadeApplied = false;
      this.evadeType = 0;
      this.evadeSeq = 0;
      this.projSeenId = null;
      this.projDodgeRoll = false;
      this._coolActive = false;
      this.cooldownRetreatRoll = false;
      this.chaseHit = false;
      this.punishT = 0;
      this.atkInfo = null;
      this.atkInfoKey = null;
      this.myReach = charId && SS.CHAR_BY_ID && SS.CHAR_BY_ID[charId] ? reachOf(SS.CHAR_BY_ID[charId]) : null;
      this.projUseWeight = PROJ_USE_WEIGHTS[charId] != null ? PROJ_USE_WEIGHTS[charId] : 50;
      this.oppReach = null;
      this.oppReachId = null;
      this.edgeSide = 0;
      this.itemTargetId = null;
      this.fleeing = false;
    }

    newInput() {
      return { left: false, right: false, jump: false, jumpP: false, down: false, j: false, jP: false, k: false, kP: false, l: false, lP: false };
    }
    hold(dir) {
      if (dir < 0) this.o.left = true; else if (dir > 0) this.o.right = true;
    }
    press(key) {
      if (this.lock[key] > 0) return false;
      this.o[key] = true;
      this.o[key + 'P'] = true;
      this.lock[key] = key === 'jump' ? 0.10 : 0.08;
      return true;
    }

    // 現在の技の攻撃範囲・発生タイミング
    attackInfo(opp) {
      const om = opp.move;
      const info = { hasHit: false, hasSpawn: false, hasActive: false, activeStart: 0, activeEnd: 0, spawnEnd: 0, front: 0, back: 0, needRise: 0, hasProj: false, lungeBig: false };
      if (!om) return info;
      const hbs = om.hitboxes || [];
      for (let i = 0; i < hbs.length; i++) {
        const hb = hbs[i];
        if (!info.hasHit) { info.activeStart = hb.t0; info.activeEnd = hb.t1; info.hasHit = true; }
        else { info.activeStart = Math.min(info.activeStart, hb.t0); info.activeEnd = Math.max(info.activeEnd, hb.t1); }
        if (hb.x >= 0) info.front = Math.max(info.front, hb.x + hb.w * 0.5);
        else info.back = Math.max(info.back, -hb.x + hb.w * 0.5);
        info.needRise = Math.max(info.needRise, -hb.y + hb.h * 0.5);
      }
      let lunge = 0;
      if (om.teleport) lunge += Math.abs(om.teleport.dx);
      if (om.vel) {
        let vmax = 0;
        for (let i = 0; i < om.vel.length; i++) if (om.vel[i].vx != null) vmax = Math.max(vmax, Math.abs(om.vel[i].vx));
        if (om.slide) { lunge += Math.min(115, vmax * 0.2); info.lungeBig = true; }
        else if (vmax > 400) { lunge += Math.min(60, vmax * 0.12); info.lungeBig = true; }
        else lunge += Math.min(6, vmax * 0.03);
      }
      info.front += lunge;
      info.back += lunge * 0.25;
      if (om.spawns && om.spawns.length) {
        for (let i = 0; i < om.spawns.length; i++) {
          const sp = om.spawns[i];
          const pr = sp && sp.proj;
          if (sp && sp.t != null) { info.hasSpawn = true; info.spawnEnd = Math.max(info.spawnEnd, sp.t); }
          if (pr && (pr.speed || 0) > 100) info.hasProj = true;
        }
      }
      // 攻撃判定（近接ヒットボックスまたは飛び道具の発射）が終わった後は硬直。
      // 飛び道具技だけの技でも、発射後に反撃できるよう硬直開始時刻を求める。
      info.hasActive = info.hasHit || info.hasSpawn;
      if (info.hasActive) {
        if (!info.hasHit) info.activeStart = 0;
        info.activeEnd = Math.max(info.hasHit ? info.activeEnd : 0, info.hasSpawn ? info.spawnEnd + 0.04 : 0);
      }
      return info;
    }

    /* ---- 取りに行くドロップアイテムを選ぶ ----
     * 近くのアイテムを基本に、体力が低いときの回復アイテムをやや優先する。
     * 現在の目標が残っている間はボーナスを与えて、行き先がちらつかないようにする。
     * --------------------------------------------------------- */
    findItem(me, game) {
      const list = game && game.items;
      if (!list || !list.length) { this.itemTargetId = null; return null; }
      let best = null, bestScore = Infinity;
      for (let i = 0; i < list.length; i++) {
        const it = list[i];
        if (!it || it.dead) continue;
        if (it.x < STAGE.x1 + 20 || it.x > STAGE.x2 - 20) continue;
        let score = Math.abs(it.x - me.x) + Math.max(0, me.y - it.y) * 0.15;
        // ダメージが少ないときの回復アイテムは優先度を少し下げる
        if (it.kind === 'heal' && me.percent < 20) score += 90;
        if (it.id != null && it.id === this.itemTargetId) score -= 70;
        if (score < bestScore) { bestScore = score; best = it; }
      }
      this.itemTargetId = best ? best.id : null;
      return best;
    }

    // アイテムの位置まで移動する（届いたら着地を待つ）。行動したら true
    chaseItem(me, item, allowDash) {
      if (!item || item.dead) return false;
      const tx = Math.max(STAGE.x1 + 30, Math.min(STAGE.x2 - 30, item.x));
      const dxI = tx - me.x;
      const adxI = Math.abs(dxI);
      const dirI = dxI >= 0 ? 1 : -1;
      if (!me.grounded) {
        if (adxI > 13) {
          const nx = me.x + dirI * 28;
          if (nx > STAGE.x1 + 30 && nx < STAGE.x2 - 30) this.hold(dirI);
          else this.hold(me.x < STAGE_CX ? 1 : -1);
        }
        return true;
      }
      if (adxI > 15) {
        if (allowDash && adxI > 180 && this.dashPhase === 0 && this.dashCd <= 0) {
          const nx = me.x + dirI * 240;
          if (nx > STAGE.x1 + 24 && nx < STAGE.x2 - 24) {
            this.startDash(dirI, 'item', 0.34);
            this.dashCd = 0.35;
            return true;
          }
        }
        this.hold(dirI);
        return true;
      }
      // アイテムの真下：落下中ならそのまま待つ
      return true;
    }

    // 自分に向かってくる飛び道具を探す
    projectileThreat(game, me) {
      const list = game && game.projectiles;
      if (!list || !list.length) return null;
      const hurtH = me.char.stats.hurtH;
      const cy = me.y - hurtH * 0.5;
      let best = null, bestT = 9;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        if (!p || p.dead || p.owner === me.id) continue;
        if (Math.abs(p.y - cy) > 92) continue;
        if (Math.abs(p.vx) < 60) continue;
        const rel = p.vx - me.vx;
        if (rel * (p.vx >= 0 ? 1 : -1) <= 0) continue;
        const tImpact = (me.x - p.x) / rel;
        if (tImpact < -0.03 || tImpact > 0.58) continue;
        if (tImpact < bestT) { bestT = tImpact; best = p; }
      }
      return best;
    }

    /* ---- 飛び道具を使うかどうか ----
     * 相手のダメージが少ないほど使いやすくする。
     * 近距離技が届かない間合いでは、接近より先に飛び道具を検討する。
     * --------------------------------------------------------- */
    projectileDamageFactor(opp) {
      const pct = Math.max(0, opp && opp.percent ? opp.percent : 0);
      return 1 - 0.7 * (pct / (pct + 70));
    }

    projectileChance(opp, opts) {
      const o = opts || {};
      const base = o.base != null ? o.base : this.p.projProb;
      const weight = this.projUseWeight != null ? this.projUseWeight : 50;
      const boost = o.boost != null ? o.boost : 1.5;
      const chance = base * (weight / 100) * this.projectileDamageFactor(opp) * boost;
      return Math.max(0, Math.min(0.95, chance));
    }

    tryProjectile(me, opp, adx, dy, dirToOpp, facingOpp, opts) {
      const o = opts || {};
      const char = me.char;
      const myReach = this.myReach || reachOf(char);
      this.myReach = myReach;
      const minDist = o.minDist != null ? o.minDist : myReach.norm * PROJ_MELEE_REACH_RATIO;
      const maxDist = o.maxDist != null ? o.maxDist : (char.projRange || 520) + 24;
      const maxDy = o.maxDy != null ? o.maxDy : 180;
      const pm = char.moves && char.moves[char.projectileMove || 'k_ground'];
      if (!pm || !pm.spawns || !pm.spawns.length) return false;
      if (me.dashT > 0 || this.projCd > 0) return false;
      if (adx < minDist || adx > maxDist || Math.abs(dy) > maxDy) return false;
      if (facingOpp) {
        if (Math.random() >= this.projectileChance(opp, o)) {
          this.projCd = 0.06 + Math.random() * 0.09;
          return false;
        }
        // 方向キーを離して通常K（ニュートラル飛び道具）を確実に選ぶ
        this.o.left = false;
        this.o.right = false;
        if (this.press('k')) {
          // 発射確率と発射間隔の両方に「キャラ別の重み」と「相手ダメージ係数」を
          // 反映し、実際の使用頻度が重みと係数に比例するようにする。
          // 全キャラの飛び道具使用頻度が従来の約2倍になるよう、間隔を短縮する。
          // 重み 100 のキャラが技の硬直で不利にならないよう、最低間隔を確保する。
          const weight = Math.max(0.04, (this.projUseWeight != null ? this.projUseWeight : 50) / 100);
          const dmgFactor = Math.max(0.05, this.projectileDamageFactor(opp));
          const baseCycle = Math.max(this.p.projCd, 1.5) * 0.45;
          const cycle = baseCycle / (weight * dmgFactor);
          this.projCd = Math.max(0.05, cycle * (0.9 + Math.random() * 0.2));
          return true;
        }
        this.projCd = 0.08;
        return false;
      }
      // 向き直りはこのフレームだけにして、次のフレームで発射を狙う
      this.hold(dirToOpp);
      return true;
    }

    /* ---- ダッシュ開始（0:解除 / 2:1回目 / 3:解除 / 4:2回目） ---- */
    startDash(dir, mode, time) {
      const d = dir >= 0 ? 1 : -1;
      this.dashDir = d;
      this.dashMode = mode || 'approach';
      this.dashT = time != null ? time : 0.34;
      this.dashPhase = this.lastDir === d ? 1 : 2;
    }

    startEvadeJump(dir, jumpHold, airDirT) {
      if (this.lock.jump > 0) return false;
      this.dashPhase = 0;
      this.airDir = dir;
      this.airDirT = dir !== 0 ? airDirT : 0;
      this.evadeJumpT = 0.42;
      this.jumpHold = jumpHold;
      this.evadeType = 2; this.evadeSeq++;
      if (dir !== 0) this.hold(dir);
      return this.press('jump');
    }

    // 地上の攻撃を1つ選んで出す（J: 通常 / K: 必殺）。出せたら true
    groundAttack(me, opp, adx, dy, facingOpp, dirToOpp, preferK, extraCd) {
      const char = me.char;
      const p = this.p;
      const lvlT = this.t;
      // Kは向いている方向に slid 技が出る。ダッシュ中は入力方向に関係なく前方向になる
      const kDir = me.dashT > 0 ? me.facing : dirToOpp;
      const targetX = me.x + kDir * 232;
      const safeLunge = targetX > STAGE.x1 + 20 && targetX < STAGE.x2 - 20;
      const killPct = 88 + (opp.char.stats.weight - 84) * 0.5;
      const wantKill = opp.percent >= killPct;
      let useK = Math.random() < p.spProb + (preferK ? 0.28 * lvlT : 0) + (wantKill ? 0.1 + 0.65 * lvlT : 0);
      if (dy < -86) useK = Math.random() < 0.15;
      if (useK && safeLunge) {
        this.hold(dirToOpp);
        if (this.press('k')) { this.attackCd = p.atkCd + 0.08 + (extraCd || 0); return true; }
      }
      const nearReach = char.range * 0.78;
      const useNeutral = facingOpp && adx <= nearReach && Math.random() < 0.42;
      this.hold(dirToOpp);
      if (useNeutral && this.press('j')) {
        this.attackCd = p.atkCd + (extraCd || 0);
        return true;
      }
      if (this.press('j')) { this.attackCd = p.atkCd + (extraCd || 0); return true; }
      return false;
    }

    think(me, opp, game) {
      this.o = this.newInput();
      this._think(me, opp, game);
      this.lastDir = (this.o.right ? 1 : 0) - (this.o.left ? 1 : 0);
      return this.o;
    }

    _think(me, opp, game) {
      const p = this.p;
      const o = this.o;
      const lvlT = this.t;

      // タイマー
      for (const k in this.lock) if (this.lock[k] > 0) this.lock[k] = Math.max(0, this.lock[k] - DT);
      if (this.attackCd > 0) this.attackCd -= DT;
      if (this.attackCd <= 0.02) { this._coolActive = false; this.cooldownRetreatRoll = false; }
      if (this.projCd > 0) this.projCd -= DT;
      if (this.jumpCd > 0) this.jumpCd -= DT;
      if (this.retreatT > 0) this.retreatT = Math.max(0, this.retreatT - DT);
      if (this.dashCd > 0) this.dashCd = Math.max(0, this.dashCd - DT);
      if (this.dodgeCd > 0) this.dodgeCd = Math.max(0, this.dodgeCd - DT);
      if (this.punishT > 0) this.punishT = Math.max(0, this.punishT - DT);
      if (this.projDodgeT > 0) this.projDodgeT = Math.max(0, this.projDodgeT - DT);
      if (this.evadeJumpT > 0) this.evadeJumpT = Math.max(0, this.evadeJumpT - DT);
      const holdingJump = this.jumpHold > 0;
      if (this.jumpHold > 0) this.jumpHold = Math.max(0, this.jumpHold - DT);
      if (holdingJump) o.jump = true;

      if (!me || !opp) return;
      const char = me.char;
      const theme = char.id;
      if (!this.myReach || this.myReach.norm <= 0) this.myReach = reachOf(char);
      const myReach = this.myReach;
      const myAtkReach = myReach.norm - 6;
      if (this.oppReachId !== opp.charId) { this.oppReach = reachOf(opp.char); this.oppReachId = opp.charId; }

      // 死亡中
      if (me.dead) {
        this.needGimp = true; this.wasGrounded = false; this.diDecided = false;
        this.dashPhase = 0; this.retreatT = 0; this.jumpHold = 0; this.projDodgeT = 0;
        this.evadeJumpT = 0; this.evadeApplied = true; this.punishT = 0;
        this.fleeing = false;
        return;
      }

      /* ---- 相手の攻撃検知 ---- */
      const oppAtk = opp.state === 'attack';
      const prevOppAtk = this.oppWasAttacking;
      if (oppAtk && !prevOppAtk) {
        this.oppAtkT = 0;
        this.evadeRoll = Math.random() < p.evade * this.dodgeSkill;
        this.punishRoll = Math.random() < p.punish;
        this.retreatRoll = this.dodgeSkill >= 1 || Math.random() < this.dodgeSkill;
        this.evadeApplied = false;
        this.atkInfo = null; this.atkInfoKey = null;
      }
      if (oppAtk) this.oppAtkT += DT;
      this.oppWasAttacking = oppAtk;
      if (oppAtk) {
        if (this.atkInfoKey !== opp.move || !this.atkInfo) { this.atkInfo = this.attackInfo(opp); this.atkInfoKey = opp.move; }
      } else { this.atkInfo = null; this.atkInfoKey = null; }
      const ainfo = this.atkInfo;

      const oppStun = opp.state === 'hitstun';
      if (oppStun && !this.oppWasHitstun) this.chaseHit = Math.random() < 0.25 + 0.75 * lvlT;
      this.oppWasHitstun = oppStun;
      const oppLanding = opp.state === 'landing';
      if (oppLanding && !this.oppWasLanding) this.punishRoll = Math.random() < p.punish;
      this.oppWasLanding = oppLanding;
      const oppEndlag = !!(oppAtk && ainfo && ainfo.hasActive && opp.stateT > ainfo.activeEnd + 0.015);
      // 技の硬直に入った瞬間、開始時のロールに失敗していてもレベル相応に再判定する。
      // （硬直中の毎フレーム判定にすると低レベルでも必ず反撃してしまうため、入り際の1回だけ）
      if (oppEndlag && !this.oppWasEndlag && !this.punishRoll) this.punishRoll = Math.random() < p.punish;
      if ((oppEndlag || oppLanding) && this.punishRoll) this.punishT = Math.max(this.punishT, 0.24);
      if (prevOppAtk && !oppAtk && opp.state === 'free') {
        if (!this.punishRoll && !this.oppWasEndlag) this.punishRoll = Math.random() < p.punish;
        if (this.punishRoll) this.punishT = Math.max(this.punishT, 0.15);
      }
      this.oppWasEndlag = oppEndlag;

      // 着地・復活で「今回のストックの復帰ミス判定」を更新
      if (me.grounded && !this.wasGrounded) this.needGimp = true;
      this.wasGrounded = me.grounded;
      if (this.needGimp) {
        if (me.grounded || me.invuln > 1.2) {
          this.gimped = Math.random() > p.rec;
          this.needGimp = false;
          this.recTimer = p.recDelay;
          this.diDecided = false;
          this.attackCd = Math.max(this.attackCd, 0.2);
          this.projCd = Math.max(this.projCd, 0.4 + Math.random() * 0.5);
        }
      }

      // 気絶中：DI
      if (me.state === 'hitstun') {
        this.jumpHold = 0; this.airDirT = 0; this.projDodgeT = 0; this.evadeJumpT = 0;
        if (!this.diDecided) {
          this.diDecided = true;
          this.diHold = Math.random() < p.di ? (me.x > STAGE_CX ? -1 : 1) : 0;
        }
        if (this.diHold !== 0) this.hold(this.diHold);
        return;
      }
      this.diDecided = false;

      // 攻撃中・着地硬直中（場外なら中央へ）
      if (me.state === 'attack' || me.state === 'landing') {
        const overStage = me.x >= STAGE.x1 - 8 && me.x <= STAGE.x2 + 8;
        if (!me.grounded && (!overStage || me.y > STAGE.y + 24)) this.hold(me.x < STAGE_CX ? 1 : -1);
        return;
      }

      const onStageZone = me.x >= STAGE.x1 - 6 && me.x <= STAGE.x2 + 6;
      const offstage = !me.grounded && (!onStageZone || me.y > STAGE.y + 24);

      /* ================= 復帰ルーチン ================= */
      if (offstage) {
        this.dashPhase = 0; this.projDodgeT = 0; this.evadeJumpT = 0; this.airDirT = 0;
        this.fleeing = false;
        const dxEdge = me.x < STAGE.x1 ? STAGE.x1 - me.x : (me.x > STAGE.x2 ? me.x - STAGE.x2 : 0);
        const overStageX = me.x >= STAGE.x1 - 4 && me.x <= STAGE.x2 + 4;
        const underStage = overStageX && me.y > STAGE.y + 16;
        let dir = 0;
        if (overStageX) dir = me.x < STAGE_CX - 4 ? 1 : (me.x > STAGE_CX + 4 ? -1 : 0);
        else if (me.x < STAGE.x1) dir = 1;
        else dir = -1;
        this.hold(dir);

        const canL = !me.recoveryUsed && !this.gimped;
        const low = me.y > STAGE.y - 36;
        const farOut = dxEdge > 64;
        const needBoost = low || farOut || underStage;

        // 1) ジャンプは必ずフルジャンプ（jumpHoldで押し続ける）で高さを稼ぐ
        if (me.jumpsLeft > 0 && me.vy > -140 && needBoost) {
          this.jumpHold = 0.30;
          if (this.press('jump')) return;
        }

        // 2) 復帰技L: 上昇中に早めに使うと大きく伸びる。落下中は最後の悪あがき
        if (canL) {
          if (this.recTimer > 0) this.recTimer = Math.max(0, this.recTimer - DT);
          const risingNow = me.vy < -180;
          const lastResort = me.jumpsLeft === 0 && me.vy > 40 && (low || farOut || underStage);
          const wantL = this.recTimer <= 0 && (needBoost && (risingNow || lastResort));
          const reach = (theme === 'garnet' ? 360 : 400) + (overStageX ? 140 : 0);
          if (wantL && (dxEdge < reach || underStage)) {
            if (this.press('l')) return;
          }
        }
        return;
      }

      /* ---- 以降はステージ上（またはその上空） ---- */
      const dx = opp.x - me.x;
      const dy = opp.y - me.y; // 正なら相手が下
      const adx = Math.abs(dx);
      const dirToOpp = dx >= 0 ? 1 : -1;
      const facingOpp = me.facing === dirToOpp;
      const centerDir = me.x < STAGE_CX - 20 ? 1 : (me.x > STAGE_CX + 20 ? -1 : 0);
      const away = -dirToOpp;
      const roomAway = away < 0 ? (me.x - (STAGE.x1 + 18)) : ((STAGE.x2 - 18) - me.x);
      const roomToOpp = dirToOpp < 0 ? (me.x - (STAGE.x1 + 18)) : ((STAGE.x2 - 18) - me.x);
      const canApproachSafe = (d) => {
        const nx = me.x + dirToOpp * d;
        return nx > STAGE.x1 + 16 && nx < STAGE.x2 - 16;
      };

      // 取りに行くアイテム（落ちてくる予定の位置も含めて探す）
      const itemTarget = this.findItem(me, game);

      // 相手が復活待ち：アイテムがあれば拾いに行き、なければ中央で待つ
      if (opp.dead) {
        if (itemTarget && this.chaseItem(me, itemTarget, false)) return;
        this.dashPhase = 0;
        if (centerDir !== 0 && Math.abs(me.x - STAGE_CX) > 40) this.hold(centerDir);
        return;
      }

      const oppOnStage = opp.x > STAGE.x1 - 12 && opp.x < STAGE.x2 + 12 && opp.y <= STAGE.y + 8;
      if (!me.grounded) this.dashPhase = 0;

      /* ================= 飛び道具をよける ================= */
      const incProj = (me.state === 'free' && this.dodgeCd <= 0) ? this.projectileThreat(game, me) : null;
      if (incProj) {
        // 飛び道具ごとに1回だけ「気づいて回避できるか」を抽選する
        if (this.projSeenId !== incProj.id) {
          this.projSeenId = incProj.id;
          this.projDodgeRoll = this.dodgeSkill >= 1 || Math.random() < this.dodgeSkill;
        }
      } else {
        this.projSeenId = null;
        this.projDodgeRoll = false;
      }
      if (incProj && this.projDodgeRoll) {
        const dxp = me.x - incProj.x;
        const rel = incProj.vx - me.vx;
        const tImp = dxp / rel;
        if (me.grounded) {
          if (tImp > 0.085) {
            this.dashPhase = 0; this.evadeJumpT = 0; this.airDirT = 0;
            this.projDodgeT = 0.36;
            this.dodgeCd = 0.42 - 0.2 * lvlT;
            if (me.x < STAGE.x1 + 44) o.right = true; else if (me.x > STAGE.x2 - 44) o.left = true;
            if (this.press('jump')) { this.jumpHold = 0.24; return; }
          } else if (roomAway >= 90) {
            this.hold(away);
            return;
          }
        } else if (me.jumpsLeft > 0 && me.vy > -80 && tImp > 0.04) {
          this.projDodgeT = 0.3;
          this.dodgeCd = 0.42 - 0.2 * lvlT;
          this.jumpHold = 0.16;
          if (this.press('jump')) return;
        } else {
          // 空中でジャンプなし：飛び道具の下をくぐる／端へ寄らない
          if (me.x < STAGE.x1 + 40) this.hold(1); else if (me.x > STAGE.x2 - 40) this.hold(-1);
          return;
        }
      }

      /* ---- 相手が無敵（スター・復活直後など）：距離を取って逃げる ---- */
      const oppInvincible = !!((opp.star && opp.star > 0) || (opp.invuln && opp.invuln > 0.08));
      if (oppInvincible && !this.fleeing) {
        this.fleeing = true;
        this.dashPhase = 0;
        this.projDodgeT = 0;
        this.evadeJumpT = 0;
        this.airDirT = 0;
        this.retreatT = 0;
      } else if (!oppInvincible) {
        this.fleeing = false;
      }

      /* ================= ダッシュ制御 ================= */
      if (me.grounded && this.dashPhase > 0) {
        if (!oppOnStage) {
          this.dashPhase = 0;
        } else if (this.dashPhase === 1) {
          this.dashPhase = 2; return;
        } else if (this.dashPhase === 2) {
          this.hold(this.dashDir); this.dashPhase = 3; return;
        } else if (this.dashPhase === 3) {
          this.dashPhase = 4; return;
        } else {
          // 2回目の押し → ダッシュ発生中
          const nx = me.x + this.dashDir * 130;
          if (nx < STAGE.x1 + 10 || nx > STAGE.x2 - 10) {
            this.hold(-this.dashDir); this.dashPhase = 0; return;
          }
          this.hold(this.dashDir);
          const ahead = (opp.x - me.x) * this.dashDir > 0;
          if (this.dashMode === 'approach' && ahead && adx > 16 && adx <= char.range + 58 && Math.abs(dy) < 100 && this.attackCd <= 0.04) {
            if (this.groundAttack(me, opp, adx, dy, me.facing === this.dashDir, this.dashDir, true, 0.06)) {
              this.dashPhase = 0; return;
            }
          }
          this.dashT -= DT;
          if (this.dashT <= 0 || (this.dashMode === 'approach' && !ahead)) this.dashPhase = 0;
          return;
        }
      }

      /* ================= 相手が無敵：逃げる ================= */
      if (oppInvincible && this.dashPhase === 0) {
        if (me.grounded) {
          const FAR = 300;
          if (adx >= FAR) {
            // 十分離れている：相手が反対側にいるときは端で距離を保って様子を見る
            if (me.x < STAGE.x1 + 150 && opp.x < me.x) this.hold(1);
            else if (me.x > STAGE.x2 - 150 && opp.x > me.x) this.hold(-1);
            return;
          }
          const room = away > 0 ? (STAGE.x2 - 30) - me.x : me.x - (STAGE.x1 + 30);
          if (room > 70) {
            if (room > 230 && adx < 230 && this.dashCd <= 0) {
              this.startDash(away, 'away', 0.34);
              this.dashCd = 0.45;
              return;
            }
            this.hold(away);
            return;
          }
          // 端に追い込まれた：相手を飛び越えて反対側へ逃げる
          if (adx < 260 && this.jumpCd <= 0 && this.lock.jump <= 0) {
            this.jumpHold = 0.24;
            this.jumpCd = 0.55;
            if (this.press('jump')) { this.hold(dirToOpp); return; }
          }
          if (room > 8) this.hold(away);
          return;
        }
        // 空中：相手から遠い側へドリフトして着地する
        const targetX = opp.x < STAGE_CX ? STAGE.x2 - 110 : STAGE.x1 + 110;
        if (me.x < STAGE.x1 + 46) this.hold(1);
        else if (me.x > STAGE.x2 - 46) this.hold(-1);
        else if (Math.abs(targetX - me.x) > 14) this.hold(targetX > me.x ? 1 : -1);
        return;
      }

      /* ================= 相手が場外：復帰狩り ================= */
      if (!oppOnStage) {
        const side = opp.x < STAGE_CX ? -1 : 1;
        const edgeX = side < 0 ? STAGE.x1 + 78 : STAGE.x2 - 78;
        if (me.grounded) {
          this.attackCd = Math.min(this.attackCd, p.atkCd);
          const goDir = edgeX > me.x + 12 ? 1 : (edgeX < me.x - 12 ? -1 : 0);
          if (goDir !== 0) {
            const nx = me.x + goDir * 26;
            if (nx > STAGE.x1 + 22 && nx < STAGE.x2 - 22) this.hold(goDir);
            return;
          }
          if (!facingOpp) { this.hold(dirToOpp); return; }
          // 飛び道具で牽制（キャラ別の得意度と相手のダメージ量を反映）
          if (this.tryProjectile(me, opp, adx, dy, dirToOpp, facingOpp, {
            base: 0.38 + 0.58 * lvlT,
            boost: 1,
            minDist: 20,
            maxDist: char.projRange + 40,
            maxDy: 310
          })) return;
          // 戻ってきた相手を迎撃
          const inReach = adx < char.range + 70 && dy > -120 && dy < 80;
          if (inReach && this.attackCd <= 0 && Math.random() < Math.min(1, p.guardAtk * 0.42)) {
            if (this.groundAttack(me, opp, adx, dy, facingOpp, dirToOpp, Math.random() < 0.55, 0.1)) return;
          }
          // 高レベルは崖際から短く飛び出して空中で追撃（深追いしない）
          if (lvlT > 0.28 && this.jumpCd <= 0 && this.attackCd <= 0.08 && adx < 165 && adx > 28 && dy > -110 && dy < 105 &&
              opp.y < STAGE.y + 190 && Math.random() < 0.08 + 0.3 * lvlT) {
            const room = dirToOpp < 0 ? me.x - (STAGE.x1 + 110) : (STAGE.x2 - 110) - me.x;
            if (room > 0) {
              this.jumpHold = 0.085; this.airDir = dirToOpp; this.airDirT = 0.2; this.jumpCd = 0.85;
              if (this.press('jump')) return;
            }
          }
          return;
        }
        // 空中（相手が場外）：安全圏で追撃、基本は中央へ
        if (me.x < STAGE.x1 + 24 || me.x > STAGE.x2 - 24) {
          this.airDirT = 0; this.hold(me.x < STAGE_CX ? 1 : -1); return;
        }
        if (this.attackCd <= 0 && adx < 98 && dy > -120 && dy < 75 && Math.abs(me.vy) < 700) {
          const canF = me.x + dirToOpp * 150 > STAGE.x1 - 6 && me.x + dirToOpp * 150 < STAGE.x2 + 6;
          if (canF) this.hold(dirToOpp);
          if (this.press('j')) { this.attackCd = p.atkCd; return; }
        }
        let drift = 0;
        if (this.airDirT > 0) { this.airDirT = Math.max(0, this.airDirT - DT); drift = this.airDir; }
        else drift = me.x < STAGE_CX ? 1 : -1;
        if ((drift < 0 && me.x < STAGE.x1 + 34) || (drift > 0 && me.x > STAGE.x2 - 34)) drift = me.x < STAGE_CX ? 1 : -1;
        if (drift !== 0) this.hold(drift);
        return;
      }

      /* ================= 空中（ステージ上空） ================= */
      if (!me.grounded) {
        if (this.projDodgeT > 0) {
          // 飛び道具を飛び越え中：攻撃せず端から出ないようにだけ調整
          if (me.x < STAGE.x1 + 50) o.right = true; else if (me.x > STAGE.x2 - 50) o.left = true;
          return;
        }
        if (this.evadeJumpT > 0) {
          // 回避ジャンプ中：安全圏で追撃、それ以外はドリフト指定に従う
          const r = this.myReach;
          const airReach = 46 + this.t * 40 + (theme === 'garnet' ? 8 : 0);
          const vertOk = dy > -105 && dy < 86;
          if (this.attackCd <= 0 && adx < airReach && vertOk && (this.punishT > 0 || oppStun)) {
            const canF = me.x + dirToOpp * 165 > STAGE.x1 - 6 && me.x + dirToOpp * 165 < STAGE.x2 + 6;
            if (canF) this.hold(dirToOpp);
            if (this.press('j')) { this.attackCd = p.atkCd - 0.05; this.evadeJumpT = 0; return; }
          }
          let d2 = 0;
          if (this.airDirT > 0) { this.airDirT = Math.max(0, this.airDirT - DT); d2 = this.airDir; }
          if ((d2 < 0 && me.x < STAGE.x1 + 56) || (d2 > 0 && me.x > STAGE.x2 - 56)) d2 = me.x < STAGE_CX ? 1 : -1;
          if (d2 !== 0) this.hold(d2);
          return;
        }
        // 復帰リソースが少ないときは崖際で戦わず中央へ戻って着地を優先する
        const edgeDist = Math.min(me.x - STAGE.x1, STAGE.x2 - me.x);
        const lowRes = me.recoveryUsed || me.jumpsLeft === 0;
        if (lowRes && edgeDist < 115) {
          this.hold(me.x < STAGE_CX ? 1 : -1);
          return;
        }
        if (lowRes && me.vy > 200 && me.y > STAGE.y - 170 && edgeDist < 190) {
          this.hold(me.x < STAGE_CX ? 1 : -1);
          return;
        }
        // アイテムがあれば、その真上に着地するように寄る
        if (itemTarget) {
          this.chaseItem(me, itemTarget, false);
          return;
        }
        // 空中攻撃の判定
        const airReach = 46 + this.t * 40 + (theme === 'garnet' ? 8 : 0);
        const vertOk = dy > -105 && dy < 88;
        if (this.attackCd <= 0 && adx < airReach && vertOk && opp.y < STAGE.y + 30) {
          if (oppStun && this.chaseHit && Math.random() < 0.9) {
            if (this.holdAttackAir(me, opp, adx, dy, dirToOpp, oppStun)) return;
          } else if (Math.random() < p.atkProb) {
            if (this.holdAttackAir(me, opp, adx, dy, dirToOpp, false)) return;
          } else {
            this.attackCd = p.skip + Math.random() * 0.15;
          }
        }
        // 相手に近づく／端を越えない
        let drift = 0;
        if (adx > 22) drift = dirToOpp;
        else if (centerDir !== 0 && Math.random() < 0.3) drift = centerDir;
        if (drift !== 0) {
          const nx = me.x + drift * 28;
          if (nx > STAGE.x1 + 30 && nx < STAGE.x2 - 30) this.hold(drift);
          else this.hold(centerDir || (me.x < STAGE_CX ? 1 : -1));
        }
        return;
      }

      /* ================= 地上：ここから立ち回り ================= */

      // 相手の攻撃が自分に届くか（脅威判定）
      let danger = false, dangerSlack = 0, tToActive = 0;
      if (oppAtk && ainfo && ainfo.hasHit) {
        const d = (me.x - opp.x) * opp.facing;
        const reach = (d >= 0 ? ainfo.front : ainfo.back) + me.char.stats.hurtW * 0.5 + 14 + Math.max(0, me.vx * opp.facing) * 0.03;
        danger = Math.abs(d) <= reach;
        dangerSlack = Math.max(0, reach - Math.abs(d));
        tToActive = ainfo.activeStart - opp.stateT;
        const hh = me.char.stats.hurtH, hcy = me.y - hh * 0.5;
        let vert = false;
        const hbs = opp.move.hitboxes || [];
        for (let i = 0; i < hbs.length; i++) {
          const hb = hbs[i];
          if (Math.abs(opp.y + hb.y - hcy) <= hb.h * 0.5 + hh * 0.5 + 16) { vert = true; break; }
        }
        if (!vert) danger = false;
      }

      // 回避（相手の攻撃開始から反応時間後に判断）
      if (oppAtk && ainfo && this.evadeRoll && !this.evadeApplied && this.oppAtkT >= p.react) {
        // 飛び道具モーションを予見して飛ぶ
        const oppFacingMe = (me.x - opp.x) * opp.facing > 20;
        if (ainfo.hasProj && !danger && oppFacingMe && me.state === 'free' && this.dodgeCd <= 0 && this.oppAtkT < 0.2) {
          this.evadeApplied = true;
          this.dodgeCd = 0.42 - 0.2 * lvlT;
          this.projDodgeT = 0.5;
          this.dashPhase = 0;
          if (this.press('jump')) { this.jumpHold = 0.24; return; }
        }
        if (danger && opp.stateT <= ainfo.activeEnd + 0.02) {
          const useEvade = this.tryEvade(me, opp, adx, dy, dirToOpp, away, roomAway, dangerSlack, tToActive, ainfo, oppStun);
          if (useEvade) { this.evadeApplied = true; return; }
        }
      }

      /* ---- 相手のひるみ（追撃） ---- */
      if (oppStun && this.chaseHit) {
        if (dy < -34 && dy > -180 && adx < 112 && this.jumpCd <= 0 && me.grounded) {
          this.jumpHold = 0.12; this.airDir = dirToOpp; this.airDirT = 0.2; this.jumpCd = 0.42;
          if (this.press('jump')) return;
        }
        if (adx <= myAtkReach + 8) {
          if (this.groundAttack(me, opp, adx, dy, facingOpp, dirToOpp, true, -0.05)) { this.attackCd = 0; return; }
        } else if (adx <= myAtkReach + 230) {
          if (this.dashPhase === 0 && this.dashCd <= 0.2 && canApproachSafe(215)) {
            this.attackCd = 0;
            this.startDash(dirToOpp, 'approach', 0.34);
            this.dashCd = 0.3;
            return;
          }
          if (canApproachSafe(30)) this.hold(dirToOpp);
          return;
        }
      }

      /* ---- 相手の硬直（空振り・着地）を狙う ---- */
      if (this.punishT > 0 && !oppStun) {
        const stillActive = oppAtk && !!ainfo && ainfo.hasHit && opp.stateT <= ainfo.activeEnd + 0.015;
        if (!stillActive && (oppEndlag || oppLanding || (opp.state === 'free' && opp.stateT < 0.16))) {
          if (adx <= myAtkReach + 10) {
            this.attackCd = 0;
            if (this.groundAttack(me, opp, adx, dy, facingOpp, dirToOpp, true, 0)) return;
          }
          if (adx <= myAtkReach + 250 && canApproachSafe(215)) {
            if (this.dashPhase === 0 && this.attackCd <= 0.14) {
              this.attackCd = 0;
              this.startDash(dirToOpp, 'approach', 0.34);
              return;
            }
          } else if (adx <= myAtkReach + 330 && canApproachSafe(28)) {
            this.hold(dirToOpp);
            return;
          }
        }
      }

      /* ---- 相手が攻撃中（脅威はあるが回避しなかった／できない） ---- */
      if (oppAtk && !oppEndlag) {
        if (this.retreatRoll && (danger || adx < myReach.spec)) {
          // 届く間合い：下がってやり過ごす
          if (adx < myAtkReach + 40 && roomAway > 20) this.hold(away);
          return;
        }
        // 届かない位置：間合いを保ちつつ次の反撃に備える
        if (adx > this.oppReach.norm + 90 && canApproachSafe(28)) {
          this.hold(dirToOpp);
          return;
        }
        if (this.retreatRoll) return;
        // 低レベルが回避を選ばなかったときは、そのまま通常の判断へ進む
      }

      /* ---- ドロップアイテムを取りに行く ---- */
      if (itemTarget && this.chaseItem(me, itemTarget, true)) return;

      /* ---- 通常の立ち回り ---- */
      const oppNorm = this.oppReach.norm;
      const safeDist = oppNorm + 12;              // 相手の通常攻撃が届かない距離
      const myCd = this.attackCd;

      // 近距離技が届くかどうかの判定を緩め（実リーチの8割より遠ければ）、
      // まず飛び道具を検討する。相手のダメージが少ないほど撃ちやすく、
      // キャラ別の重みで頻度を変える。
      if (adx > myReach.norm * PROJ_MELEE_REACH_RATIO && this.tryProjectile(me, opp, adx, dy, dirToOpp, facingOpp)) return;

      // 画面外への追い込み・端際で下がる余裕
      if (myCd > 0.02) {
        // クールダウン中の離脱は1回のクールダウンにつき一度だけ抽選する
        if (!this._coolActive) {
          this._coolActive = true;
          this.cooldownRetreatRoll = this.dodgeSkill >= 1 || Math.random() < this.dodgeSkill;
        }
        // クールダウン中は相手の間合いから離れて間合いを整える
        if (adx < safeDist) {
          if (this.cooldownRetreatRoll) {
            if (roomAway >= 110 && this.retreatT <= 0) {
              this.retreatT = 0.12;
              this.hold(away);
              return;
            }
            if (roomAway < 110 && adx < myAtkReach + 30 && this.jumpCd <= 0 && myCd > 0.1) {
              // 角に追い込まれたら相手を飛び越える
              if (this.startEvadeJump(dirToOpp, 0.10, 0.22)) { this.jumpCd = 0.45; return; }
            }
            if (roomAway > 16) this.hold(away);
          }
          return;
        }
        // 遠ければ次の攻撃に備えて間合いまで詰める
        if (adx > safeDist + 80) {
          if (adx > safeDist + 170 && this.dashCd <= 0 && canApproachSafe(230)) {
            this.startDash(dirToOpp, 'approach', 0.34);
            this.dashCd = 0.5 + (1 - lvlT) * 0.4;
            return;
          }
          if (canApproachSafe(26)) this.hold(dirToOpp);
        } else if (!facingOpp && adx < 240) {
          this.hold(dirToOpp);
        }
        return;
      }

      // 攻撃の準備完了
      if (adx <= myAtkReach + 6) {
        if (Math.random() < p.atkProb) {
          if (this.groundAttack(me, opp, adx, dy, facingOpp, dirToOpp, false, 0)) return;
        } else {
          // 様子見：間合いを整え直す
          this.attackCd = p.skip * (0.5 + Math.random() * 0.6);
          if (adx < safeDist - 10 && roomAway > 30) this.hold(away);
          return;
        }
      }
      if (adx > myAtkReach + 6) {
        // 少し遠い：ダッシュで一気に間合いを詰める
        if (adx > myAtkReach + 26 && this.dashPhase === 0 && this.dashCd <= 0 && canApproachSafe(Math.min(228, adx - myAtkReach + 50))) {
          this.startDash(dirToOpp, 'approach', 0.34);
          this.dashCd = 0.42 + (1 - lvlT) * 0.35;
          return;
        }
        if (canApproachSafe(28)) this.hold(dirToOpp);
      }
    }

    // 空中攻撃（J / K）を出す
    holdAttackAir(me, opp, adx, dy, dirToOpp, forceFast) {
      const p = this.p;
      const theme = me.char.id;
      const canForward = me.x + dirToOpp * 165 > STAGE.x1 - 6 && me.x + dirToOpp * 165 < STAGE.x2 + 6;
      const canK = canForward && Math.random() < p.spProb + 0.08 * this.t;
      if (canK) {
        this.hold(dirToOpp);
        if (this.press('k')) { this.attackCd = p.atkCd; return true; }
      }
      const neutral = adx < 56 && Math.abs(dy) < 80 && Math.random() < 0.4;
      if (neutral) {
        if (this.press('j')) { this.attackCd = p.atkCd + (forceFast ? -0.05 : 0); return true; }
      } else if (canForward) {
        this.hold(dirToOpp);
        if (this.press('j')) { this.attackCd = p.atkCd + (forceFast ? -0.05 : 0); return true; }
      } else if (this.press('j')) {
        this.attackCd = p.atkCd + (forceFast ? -0.05 : 0); return true;
      }
      return false;
    }

    // 地上で相手の攻撃を回避する行動を選ぶ。行動したら true
    tryEvade(me, opp, adx, dy, dirToOpp, away, roomAway, slack, tA, ainfo, oppStun) {
      const char = me.char;
      const lvlT = this.t;
      const r = this.myReach;
      const openT = Math.max(0, tA);
      // ジャンプで縦に越えられるか
      const apex = r.apex;
      const needRise = ainfo.needRise;
      const activeDur = Math.min(0.22, Math.max(0.05, ainfo.activeEnd - ainfo.activeStart));
      const tUp = (h) => {
        // 最高到達高度 h に達するまでの時間（等加速度）
        const v = char.stats.jumpVel, g = char.stats.gravity;
        const hh = Math.min(h, apex);
        const disc = Math.max(0, v * v - 2 * g * hh);
        return (v - Math.sqrt(disc)) / g;
      };
      const tRise = tUp(needRise + 10);
      const jumpVerticalOK = apex >= needRise + 14 && tRise <= openT + 0.025;
      const horizAwayByJump = (function () {
        const init = Math.max(Math.abs(me.vx) * 0.92, char.stats.runSpeed * 0.6);
        const t = Math.min(0.3, openT + 0.05);
        const d = init * t + 0.5 * 3000 * t * t;
        return Math.min(d, r.airMax * t);
      })();
      const jumpAwayOK = horizAwayByJump >= slack + 6;
      const jumpAwayRoom = Math.max(60, horizAwayByJump + 40);
      const dashAwayOK = 560 * Math.max(0, openT - 0.045) >= slack + 5 && roomAway >= 245;
      const oppAir = !opp.grounded;

      // 1) 後方へダッシュで離脱（余地があるとき最優先）
      if (dashAwayOK) {
        this.startDash(away, 'away', 0.34);
        this.retreatT = 0.22;
        this.dodgeCd = 0.12;
        this.evadeType = 3; this.evadeSeq++;
        return true;
      }
      // 2) ジャンプで回避
      if (!oppAir) {
        if (jumpVerticalOK || jumpAwayOK) {
          let jd = 0;
          if (roomAway >= jumpAwayRoom && jumpAwayOK) jd = away;
          else if (roomAway >= 120 && jumpAwayOK) jd = away;
          else if (jumpVerticalOK) {
            // 角際：相手の攻撃が縦に越えられるならその場ジャンプ、ダメならすれ違い
            jd = (roomAway < 100 && slack > 26) ? dirToOpp : 0;
          }
          if (this.startEvadeJump(jd, 0.23, jd !== 0 ? 0.2 : 0)) {
            this.dodgeCd = 0.1;
            return true;
          }
        }
      }
      // 3) 後ろへ下がる
      if (roomAway > 20) {
        this.retreatT = 0.12 + 0.05 * lvlT;
        this.hold(away);
        this.evadeType = 1; this.evadeSeq++;
        return true;
      }
      // 4) 端際で他に手がない：すれ違いジャンプ
      if (this.startEvadeJump(dirToOpp, 0.2, 0.22)) {
        this.dodgeCd = 0.1;
        return true;
      }
      return false;
    }
  }

  AI.PARAMS = PARAMS;
  AI.DODGE_SKILL = DODGE_SKILL;
  AI.PROJ_USE_WEIGHTS = PROJ_USE_WEIGHTS;
  AI.reachOf = reachOf;
  SS.AI = AI;
})(typeof window !== 'undefined' ? window : globalThis);
