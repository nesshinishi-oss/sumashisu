/* =========================================================
 *  スマッシュシスターズ — ai.js
 *  CPUレベル1〜9の思考ルーチン
 *  ※ DOM 非依存（テスト用に単体実行可能）
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const DT = 1 / 60;
  const STAGE = SS.NetConst ? SS.NetConst.STAGE : { x1: 320, x2: 960, y: 560 };

  const PARAMS = [
    // Lv1: まだ不慣れ。反応が遅く、復帰もよく失敗する
    { atkCd: 1.00, atkProb: 0.72, skip: 0.55, spProb: 0.01, projProb: 0.05, projCd: 2.1, jumpProb: 0.02, jumpCd: 1.8, di: 0.00, rec: 0.48, recDelay: 0.46, guardAtk: 0.25, react: 0.48 },
    // Lv2
    { atkCd: 0.88, atkProb: 0.77, skip: 0.49, spProb: 0.02, projProb: 0.09, projCd: 1.9, jumpProb: 0.03, jumpCd: 1.7, di: 0.03, rec: 0.62, recDelay: 0.40, guardAtk: 0.34, react: 0.41 },
    // Lv3
    { atkCd: 0.77, atkProb: 0.81, skip: 0.43, spProb: 0.03, projProb: 0.14, projCd: 1.7, jumpProb: 0.04, jumpCd: 1.55, di: 0.08, rec: 0.76, recDelay: 0.33, guardAtk: 0.44, react: 0.34 },
    // Lv4
    { atkCd: 0.66, atkProb: 0.85, skip: 0.37, spProb: 0.05, projProb: 0.19, projCd: 1.48, jumpProb: 0.05, jumpCd: 1.4, di: 0.16, rec: 0.87, recDelay: 0.26, guardAtk: 0.55, react: 0.27 },
    // Lv5: ふつう
    { atkCd: 0.55, atkProb: 0.88, skip: 0.31, spProb: 0.07, projProb: 0.25, projCd: 1.25, jumpProb: 0.06, jumpCd: 1.25, di: 0.28, rec: 0.94, recDelay: 0.20, guardAtk: 0.65, react: 0.20 },
    // Lv6
    { atkCd: 0.45, atkProb: 0.91, skip: 0.25, spProb: 0.09, projProb: 0.31, projCd: 1.08, jumpProb: 0.07, jumpCd: 1.12, di: 0.42, rec: 0.98, recDelay: 0.15, guardAtk: 0.75, react: 0.15 },
    // Lv7
    { atkCd: 0.36, atkProb: 0.93, skip: 0.19, spProb: 0.11, projProb: 0.37, projCd: 0.94, jumpProb: 0.08, jumpCd: 1.0, di: 0.58, rec: 1.00, recDelay: 0.11, guardAtk: 0.84, react: 0.11 },
    // Lv8
    { atkCd: 0.27, atkProb: 0.96, skip: 0.14, spProb: 0.13, projProb: 0.43, projCd: 0.82, jumpProb: 0.09, jumpCd: 0.9, di: 0.76, rec: 1.00, recDelay: 0.07, guardAtk: 0.92, react: 0.07 },
    // Lv9: さいきょう
    { atkCd: 0.18, atkProb: 0.99, skip: 0.09, spProb: 0.15, projProb: 0.50, projCd: 0.70, jumpProb: 0.10, jumpCd: 0.82, di: 0.93, rec: 1.00, recDelay: 0.04, guardAtk: 1.00, react: 0.03 }
  ];

  class AI {
    constructor(level, charId) {
      this.level = Math.max(1, Math.min(9, Math.round(level || 5)));
      this.charId = charId;
      this.p = PARAMS[this.level - 1];
      this.t = (this.level - 1) / 8;
      this.lock = { j: 0, k: 0, l: 0, jump: 0 };
      this.attackCd = 0.25 + Math.random() * 0.25;
      this.projCd = 0.5 + Math.random() * 0.6;
      this.jumpCd = 0.6 + Math.random() * 0.5;
      this.diDecided = false;
      this.diHold = 0;
      this.gimped = false;
      this.needGimp = true;
      this.wasGrounded = true;
      this.recTimer = 0;
      this.inRangeT = 0;
    }

    newInput() {
      return { left: false, right: false, jump: false, jumpP: false, j: false, jP: false, k: false, kP: false, l: false, lP: false };
    }

    hold(o, dir) {
      if (dir < 0) o.left = true; else if (dir > 0) o.right = true;
    }

    think(me, opp, game) {
      const p = this.p;
      const o = this.newInput();
      const cl = function (v, a, b) { return v < a ? a : (v > b ? b : v); };

      // タイマー類
      for (const k in this.lock) if (this.lock[k] > 0) this.lock[k] = Math.max(0, this.lock[k] - DT);
      if (this.attackCd > 0) this.attackCd -= DT;
      if (this.projCd > 0) this.projCd -= DT;
      if (this.jumpCd > 0) this.jumpCd -= DT;

      const press = (key) => {
        if (this.lock[key] > 0) return false;
        o[key] = true;
        o[key + 'P'] = true;
        this.lock[key] = key === 'jump' ? 0.10 : 0.08;
        return true;
      };

      if (!me || !opp) return o;
      const char = me.char;
      const theme = char.id;
      const lvlT = this.t;

      // 死亡中
      if (me.dead) {
        this.needGimp = true; this.wasGrounded = false; this.diDecided = false;
        return o;
      }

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
          this.inRangeT = 0;
        }
      }

      // 気絶中：ふっとび方向を調整（DI）
      if (me.state === 'hitstun') {
        if (!this.diDecided) {
          this.diDecided = true;
          this.diHold = Math.random() < p.di ? (me.x > 640 ? -1 : 1) : 0;
        }
        if (this.diHold !== 0) this.hold(o, this.diHold);
        return o;
      }
      this.diDecided = false;

      // 攻撃中・着地硬直中は原則おまかせ（offstageだけは復帰方向へ）
      if (me.state === 'attack' || me.state === 'landing') {
        const overStage = me.x >= STAGE.x1 - 8 && me.x <= STAGE.x2 + 8;
        if (!me.grounded && !overStage) this.hold(o, me.x < 640 ? 1 : -1);
        return o;
      }

      const onStageZone = me.x >= STAGE.x1 - 6 && me.x <= STAGE.x2 + 6;
      const offstage = !me.grounded && (!onStageZone || me.y > STAGE.y + 24);

      /* ================= 復帰ルーチン ================= */
      if (offstage) {
        const dxEdge = me.x < STAGE.x1 ? STAGE.x1 - me.x : (me.x > STAGE.x2 ? me.x - STAGE.x2 : 0);
        const overStageX = me.x >= STAGE.x1 - 4 && me.x <= STAGE.x2 + 4;
        let dir = 0;
        if (overStageX) {
          dir = me.x < 636 ? 1 : (me.x > 644 ? -1 : 0);
        } else if (me.x < STAGE.x1) {
          dir = 1;
        } else {
          dir = -1;
        }
        this.hold(o, dir);

        // 空中ジャンプ
        if (me.jumpsLeft > 0 && me.vy > -70) {
          const underStage = overStageX && me.y > STAGE.y + 20;
          const safeFall = overStageX && me.y < STAGE.y - 40 && Math.abs(me.vx) < 300 && !underStage;
          const needJump = !safeFall && (me.y > STAGE.y - 160 || dxEdge > 120 || me.vy > 160 || underStage);
          if (needJump) press('jump');
        }
        // L復帰技
        if (!me.recoveryUsed && !this.gimped) {
          const lowReady = me.y > STAGE.y - 105;
          const spentJump = me.jumpsLeft === 0 && me.vy > 80;
          const deep = me.y > STAGE.y + 80;
          const ready = (me.vy > -190) && (lowReady || spentJump || deep);
          const reach = (theme === 'garnet' ? 300 : 350) + (overStageX ? 80 : 0);
          if (ready && dxEdge < reach) {
            this.recTimer -= DT;
            if (this.recTimer <= 0) press('l');
          }
        }
        return o;
      }

      // 以降はステージ上（またはその上空）の攻撃・立ち回り
      const dx = opp.x - me.x;
      const dy = opp.y - me.y; // 正なら相手が下
      const adx = Math.abs(dx);
      const dirToOpp = dx >= 0 ? 1 : -1;
      const facingOpp = me.facing === dirToOpp;
      const centerDir = me.x < 620 ? 1 : (me.x > 660 ? -1 : 0);

      // 相手が復活待ち
      if (opp.dead) {
        if (me.grounded) this.hold(o, centerDir);
        else this.hold(o, centerDir);
        return o;
      }

      const oppOnStage = opp.x > STAGE.x1 - 12 && opp.x < STAGE.x2 + 12 && opp.y <= STAGE.y + 8;

      /* ================= 相手が場外：復帰狩り ================= */
      if (!oppOnStage) {
        const edgeX = opp.x < 640 ? STAGE.x1 + 64 : STAGE.x2 - 64;
        if (!me.grounded) {
          // 自分が空中なら中央へ戻る
          this.hold(o, centerDir || (me.x < 640 ? 1 : -1));
          return o;
        }
        const goDir = edgeX > me.x + 12 ? 1 : (edgeX < me.x - 12 ? -1 : 0);
        if (goDir !== 0) {
          // 端を越えないように
          const nextX = me.x + goDir * 30;
          if (nextX > STAGE.x1 + 24 && nextX < STAGE.x2 - 24) this.hold(o, goDir);
          return o;
        }
        if (!facingOpp) {
          this.hold(o, dirToOpp);
          return o;
        }
        const extra = theme === 'garnet' ? -20 : 130;
        const guardRange = char.projRange + extra;
        // 遠くの相手に飛び道具
        if (this.projCd <= 0 && adx < guardRange && Math.abs(dy) < 300) {
          if (Math.random() < 0.25 + 0.7 * lvlT) {
            if (press('k')) {
              this.projCd = Math.max(0.22, p.projCd * 0.72 + Math.random() * 0.3);
              return o;
            }
          } else {
            this.projCd = 0.25;
          }
        }
        // 戻ってきた相手を叩く
        if (this.attackCd <= 0 && adx < char.range + 58 && dy > -105 && dy < 85) {
          if (Math.random() < p.guardAtk) {
            this.hold(o, dirToOpp);
            const useK = Math.random() < p.spProb;
            const canLunge = me.x + dirToOpp * 95 > STAGE.x1 + 4 && me.x + dirToOpp * 95 < STAGE.x2 - 4;
            if (useK && canLunge) {
              if (press('k')) { this.attackCd = p.atkCd + 0.12; return o; }
            } else if (canLunge) {
              if (press('j')) { this.attackCd = p.atkCd + 0.12; return o; }
            } else if (facingOpp && press('j')) {
              this.attackCd = p.atkCd + 0.12; return o;
            }
          } else {
            this.attackCd = 0.2 + Math.random() * 0.2;
          }
        }
        return o;
      }

      /* ================= 空中（ステージ上空） ================= */
      if (!me.grounded) {
        // 空中攻撃の判定
        const airReach = 82 + (theme === 'garnet' ? 8 : 0);
        const vertOk = dy > -105 && dy < 92;
        if (this.attackCd <= 0 && adx < airReach && vertOk && opp.y < STAGE.y + 30) {
          if (Math.random() < p.atkProb) {
            const canForward = me.x + dirToOpp * 165 > STAGE.x1 - 6 && me.x + dirToOpp * 165 < STAGE.x2 + 6;
            const canK = canForward && Math.random() < p.spProb + 0.08;
            if (canK) {
              this.hold(o, dirToOpp);
              if (press('k')) { this.attackCd = p.atkCd; return o; }
            } else {
              const neutral = adx < 54 && Math.abs(dy) < 78 && Math.random() < 0.42;
              if (neutral) {
                if (press('j')) { this.attackCd = p.atkCd; return o; }
              } else if (canForward) {
                this.hold(o, dirToOpp);
                if (press('j')) { this.attackCd = p.atkCd; return o; }
              } else if (press('j')) {
                this.attackCd = p.atkCd; return o;
              }
            }
          } else {
            this.attackCd = p.skip + Math.random() * 0.15;
          }
        }
        // 相手に近づく／端を越えない
        if (adx > 24) {
          const nx = me.x + dirToOpp * 28;
          if (nx > STAGE.x1 - 2 && nx < STAGE.x2 + 2) this.hold(o, dirToOpp);
          else this.hold(o, centerDir);
        } else {
          // 真上付近なら中央方向へ少し
          if (centerDir !== 0 && Math.random() < 0.3) this.hold(o, centerDir);
        }
        return o;
      }

      /* ================= 地上：相手と近い ================= */
      const trigger = char.range + 30;
      const oppNearHeight = dy > -125 && dy < 64;

      if (adx <= trigger + 6 && oppNearHeight) {
        this.inRangeT += DT;
        // 反応時間：レベルが低いほど、間合いに入ってから動き出すまで遅い
        if (this.inRangeT < p.react) return o;
        if (this.attackCd > 0) return o;

        // 攻撃するか
        if (Math.random() > p.atkProb) {
          this.attackCd = p.skip + Math.random() * 0.16;
          // たまにバックステップ／距離を取る
          if (adx < 46 && Math.random() < 0.45) {
            const backX = me.x - dirToOpp * 46;
            if (backX > STAGE.x1 + 20 && backX < STAGE.x2 - 20) this.hold(o, -dirToOpp);
          }
          return o;
        }

        const canLunge = me.x + dirToOpp * 96 > STAGE.x1 + 4 && me.x + dirToOpp * 96 < STAGE.x2 - 4;
        const canDash = me.x + dirToOpp * 215 > STAGE.x1 + 6 && me.x + dirToOpp * 215 < STAGE.x2 - 6;
        const killPct = 72 + (opp.char.stats.weight - 84) * 0.56;
        const wantKill = opp.percent >= killPct;
        const r = Math.random();
        let useK = r < p.spProb;
        if (wantKill && Math.random() < 0.28 + 0.70 * lvlT) useK = true;
        // 相手が上にいるなら通常打ち上げを優先
        if (dy < -86) useK = Math.random() < 0.25;

        if (useK) {
          if (canDash) {
            this.hold(o, dirToOpp);
            if (press('k')) { this.attackCd = p.atkCd + 0.10; return o; }
          } else if (canLunge) {
            this.hold(o, dirToOpp);
            if (press('j')) { this.attackCd = p.atkCd + 0.06; return o; }
          } else if (facingOpp) {
            if (press('j')) { this.attackCd = p.atkCd + 0.06; return o; }
          }
          return o;
        }

        // 通常攻撃：距離と向きで技を選ぶ
        const neutralReach = 62 + (theme === 'garnet' ? 2 : 0);
        const useNeutral = facingOpp && adx <= neutralReach && Math.random() < 0.5;
        if (useNeutral) {
          if (press('j')) { this.attackCd = p.atkCd; return o; }
        } else if (canLunge) {
          this.hold(o, dirToOpp);
          if (press('j')) { this.attackCd = p.atkCd; return o; }
        } else if (facingOpp) {
          if (press('j')) { this.attackCd = p.atkCd; return o; }
        }
        return o;
      }

      /* ================= 地上：相手から離れている ================= */
      this.inRangeT = 0;
      // 飛び道具（高レベルほど近距離では撃たず、牽制として使う）
      const projRange = char.projRange;
      const projMin = 115 + 95 * lvlT;
      if (this.projCd <= 0 && adx < projRange && Math.abs(dy) < 180 && adx > projMin) {
        if (Math.random() < p.projProb) {
          if (facingOpp) {
            if (press('k')) {
              this.projCd = p.projCd + Math.random() * 0.3;
              return o;
            }
          } else {
            this.hold(o, dirToOpp); // まず向き直る
            return o;
          }
        } else {
          this.projCd = 0.2 + Math.random() * 0.25;
        }
      }

      // ジャンプイン攻撃
      if (this.jumpCd <= 0 && adx > 95 && adx < 255 && Math.abs(dy) < 80) {
        const landingX = me.x + dirToOpp * 150;
        const safe = landingX > STAGE.x1 + 38 && landingX < STAGE.x2 - 38;
        if (safe && Math.random() < p.jumpProb) {
          this.hold(o, dirToOpp);
          if (press('jump')) {
            this.jumpCd = p.jumpCd + Math.random() * 0.3;
            return o;
          }
        } else if (this.jumpCd <= 0) {
          this.jumpCd = 0.22 + Math.random() * 0.25;
        }
      }

      // 接近
      if (adx > trigger - 8) {
        // 端を越えない
        const nx = me.x + dirToOpp * 26;
        if (nx > STAGE.x1 + 22 && nx < STAGE.x2 - 22) this.hold(o, dirToOpp);
        else if (centerDir !== 0) this.hold(o, centerDir);
      }
      return o;
    }
  }

  AI.PARAMS = PARAMS;
  SS.AI = AI;
})(typeof window !== 'undefined' ? window : globalThis);
