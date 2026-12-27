/* =========================================================
 *  スマッシュシスターズ — game.js
 *  バトルシミュレーション（ホスト／ローカル権威）
 *  ※ このファイルは DOM に依存しません（テスト・共有用）
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});

  const W = 1280, H = 720;
  // 終点ステージ（画面幅 1280 に対して 900 幅）
  const STAGE = { x1: 190, x2: 1090, y: 560, thick: 38 };
  // 撃墜ライン（ステージ端から左右 570、下面から 730 下）
  const BLAST = { l: -380, r: 1660, t: -340, b: 1290 };
  // 奈落（ステージより下）では上昇気流で落下がゆるやかになり、復帰の猶予が増える
  const ABYSS = { liftY: 18, gravityScale: 0.72, maxFall: 600 };
  // 落下速度の調整（上昇中はそのまま、下降時だけゆるやかに）
  const FALL = { gravityScale: 0.86, speedScale: 0.84, hitstunGravityScale: 0.92, hitstunSpeedScale: 0.9 };
  // ふっとび角度を上方向へ補正（スパイクなど下向きの技はそのまま）
  const KNOCKBACK = { angleLift: 10, angleMax: 84 };
  // 全攻撃共通のダメージ・ひるみ調整
  const COMBAT = { damageScale: 0.75, hitstunScale: 0.6 };
  // コンボ猶予: ひるみが解けたあとも、この時間内なら同じ相手の追撃をコンボとして数える
  const COMBO = { grace: 0.65 };
  // ドロップアイテム: 一定時間ごとにステージへ降ってくる強化アイテム
  const ITEM = {
    firstAt: 6.5,
    intervalMin: 11.5,
    intervalMax: 15.5,
    max: 2,
    fallGravity: 900,
    maxFall: 620,
    lifetime: 12.0,
    warnLead: 1.35,
    heal: 40,
    starTime: 4.5,
    hasteTime: 8.0,
    hasteMul: 1.24,
    powerTime: 8.0,
    powerMul: 1.22
  };
  const ITEM_KINDS = ['heal', 'star', 'speed', 'power'];
  const ITEM_INFO = {
    heal: { name: 'もも', label: 'かいふく！', color: '#7dffb0', glow: '#d8ffe8' },
    star: { name: 'スター', label: 'むてき！', color: '#ffe36e', glow: '#fff6c9' },
    speed: { name: 'いなずま', label: 'スピードアップ！', color: '#6fe3ff', glow: '#d6f8ff' },
    power: { name: 'グローブ', label: 'パワーアップ！', color: '#ff7a9c', glow: '#ffd0dc' }
  };
  // キャラクターの属性（theme）ごとの被弾・KOパーティクルと演出傾向
  // a/b: メイン・サブのパーティクル形状 / fx: 挙動（burst=標準, sparkle=軽く舞う, puff=ゆっくり広がる, shard=鋭く飛散, shock=重く落ちる, ripple=波紋, zap=素早く弾ける）
  const THEME_FX = {
    fire:     { a: 'ember',   b: 'spark',  fx: 'burst' },
    wind:     { a: 'wisp',    b: 'petal',  fx: 'sparkle' },
    star:     { a: 'star',    b: 'plus',   fx: 'sparkle' },
    rock:     { a: 'debris',  b: 'spark',  fx: 'shock' },
    ice:      { a: 'shard',   b: 'plus',   fx: 'shard' },
    thunder:  { a: 'bolt',    b: 'spark',  fx: 'zap' },
    water:    { a: 'droplet', b: 'ringlet', fx: 'burst' },
    sound:    { a: 'note',    b: 'ringlet', fx: 'ripple' },
    light:    { a: 'plus',    b: 'star',   fx: 'sparkle' },
    shadow:   { a: 'wisp',    b: 'spark',  fx: 'puff' },
    flower:   { a: 'petal',   b: 'plus',   fx: 'sparkle' },
    moon:     { a: 'plus',    b: 'star',   fx: 'ripple' },
    chi:      { a: 'ringlet', b: 'spark',  fx: 'shock' },
    dance:    { a: 'note',    b: 'petal',  fx: 'ripple' },
    time:     { a: 'gear',    b: 'spark',  fx: 'ripple' },
    gravity:  { a: 'ringlet', b: 'wisp',   fx: 'puff' },
    steel:    { a: 'shard',   b: 'spark',  fx: 'shard' },
    poison:   { a: 'droplet', b: 'wisp',   fx: 'puff' },
    rain:     { a: 'droplet', b: 'petal',  fx: 'ripple' },
    puppet:   { a: 'note',    b: 'star',   fx: 'ripple' },
    honey:    { a: 'droplet', b: 'spark',  fx: 'burst' },
    bone:     { a: 'debris',  b: 'wisp',   fx: 'shock' },
    smoke:    { a: 'wisp',    b: 'ringlet', fx: 'puff' },
    hades:    { a: 'ember',   b: 'wisp',   fx: 'puff' },
    blood:    { a: 'droplet', b: 'spark',  fx: 'slash' },
    magic:    { a: 'star',    b: 'plus',   fx: 'sparkle' },
    ink:      { a: 'droplet', b: 'wisp',   fx: 'puff' },
    prism:    { a: 'shard',   b: 'plus',   fx: 'sparkle' },
    firework: { a: 'spark',   b: 'star',   fx: 'burst' },
    bubble:   { a: 'ringlet', b: 'droplet', fx: 'ripple' },
    sand:     { a: 'debris',  b: 'wisp',   fx: 'puff' },
    talisman: { a: 'paper',   b: 'plus',   fx: 'sparkle' },
    gem:      { a: 'shard',   b: 'star',   fx: 'sparkle' },
    ancient:  { a: 'ringlet', b: 'plus',   fx: 'shock' },
    alchemy:  { a: 'droplet', b: 'plus',   fx: 'burst' },
    sweets:   { a: 'petal',   b: 'plus',   fx: 'sparkle' },
    sky:      { a: 'wisp',    b: 'spark',  fx: 'burst' },
    spin:     { a: 'ringlet', b: 'spark',  fx: 'slash' },
    gun:      { a: 'spark',   b: 'debris', fx: 'zap' },
    slime:    { a: 'droplet', b: 'ringlet', fx: 'puff' }
  };
  const DEFAULT_THEME_FX = { a: 'star', b: 'spark', fx: 'burst' };
  // 技の当たり方（hitboxes[].effect）ごとの演出傾向
  // n: 粒子数倍率 / pow: 飛散速度倍率 / grav: 重力 / bias: 上下バイアス / ring: 追加リング数
  // spread: 縦方向の広がり / dir: 攻撃方向への集中度（0=放射, 1=一直線）
  const HIT_EFFECT_FX = {
    slash:  { n: 1.0,  pow: 1.1,  grav: 420, bias: 0,   ring: 0, spread: 0.6,  dir: 0.5 },
    blunt:  { n: 0.9,  pow: 0.78, grav: 320, bias: -10, ring: 1, spread: 1.0,  dir: 0 },
    thrust: { n: 0.75, pow: 1.2,  grav: 180, bias: -15, ring: 0, spread: 0.3,  dir: 0.85 },
    burst:  { n: 1.25, pow: 1.05, grav: 360, bias: -20, ring: 1, spread: 1.0,  dir: 0 },
    rise:   { n: 0.85, pow: 0.95, grav: -220, bias: -90, ring: 0, spread: 0.7, dir: 0 },
    slam:   { n: 1.3,  pow: 1.12, grav: 700, bias: 60,  ring: 2, spread: 1.0,  dir: 0 },
    kick:   { n: 0.85, pow: 1.0,  grav: 340, bias: 0,   ring: 0, spread: 0.75, dir: 0.65 }
  };
  const DEFAULT_HIT_EFFECT_FX = HIT_EFFECT_FX.slash;
  // フィーバー: 攻撃を当てる／受けることでヒートが溜まり、満タンで一定時間
  // 攻撃力・ふっとばし・移動速度が上がる逆転のチャンス（KO中は発動解除）
  const FEVER = {
    threshold: 100,
    gainDealt: 0.8,
    gainTaken: 0.45,
    clashGain: 12,
    duration: 6.5,
    dmgMul: 1.2,
    kbMul: 1.12,
    speedMul: 1.12
  };
  // 技の系統ごとの補正（dmg: ダメージ倍率 / kb: ふっとばし倍率）
  const ATTACK_TUNING = {
    normal: { dmg: 1, kb: 1 },
    weak: { dmg: 0.8, kb: 0.88 },      // 地上の中立攻撃・前攻撃を弱体化
    dash: { dmg: 1, kb: 1 },           // ダッシュ攻撃は弱体化しない
    air: { dmg: 1.5, kb: 1.05 },       // 空中攻撃を強化
    recovery: { dmg: 0.55, kb: 0.55 }  // 復帰技のダメージ・ふっとばしを低減
  };
  function attackTagOf(ctx, dashAttack) {
    if (ctx === 'l') return 'recovery';
    if (ctx && ctx.indexOf('_air') >= 0) return 'air';
    if (dashAttack) return 'dash';
    if (ctx === 'j_ground' || ctx === 'j_ground_forward') return 'weak';
    return 'normal';
  }
  // 技の強さ（ダメージ＋吹っ飛ばし）を 0.15〜1.15 の演出強度に変換する
  // 弱い技は控えめ、大ダメージ・大ふっとばしの技ほど粒子・衝撃波・揺れが大きくなる
  function hitPowerOf(dmg, kb) {
    const d = clamp((dmg || 0) / 20, 0, 1);
    const k = clamp((kb || 0) / 2200, 0, 1);
    return clamp(0.16 + d * 0.48 + k * 0.38, 0.15, 1.15);
  }
  // コンボの強さ（連撃数＋累積ダメージ）を 0.15〜1.15 の演出強度に変換する
  // 2ヒットの軽いコンボは控えめ、連撃数と合計ダメージが伸びるほど演出が派手になる
  function comboPowerOf(count, dmg) {
    const n = clamp(((count || 0) - 1) / 11, 0, 1);
    const d = clamp((dmg || 0) / 90, 0, 1);
    return clamp(0.16 + n * 0.44 + d * 0.4, 0.15, 1.15);
  }
  // 操作感の調整値
  const MOVE = {
    groundMul: 1.12,      // 地上移動速度
    airMul: 1.16,         // 空中移動速度
    airAccel: 3400,       // 空中の加速
    airReverse: 1500,     // 空中で逆方向へ切り返す加速
    dashMul: 1.6,         // ダッシュ速度倍率
    dashTime: 0.34,       // ダッシュ持続
    dashWindow: 0.3,      // 同じ方向の2回押しを受け付ける時間
    jumpCut: 1.5,         // ジャンプボタンを離したときの追加重力（小ジャンプ）
    fastFall: 1220,       // 急降下の落下速度
    landLagMul: 0.68      // 着地硬直の倍率
  };
  const TICK = 1 / 60;
  // パーティクルの総数上限（長時間の乱戦でも更新・描画負荷が膨らまないようにする）
  const MAX_PARTICLES = 220;
  const EMPTY_INPUT = {
    left: false, right: false, jump: false, jumpP: false,
    j: false, jP: false, k: false, kP: false, l: false, lP: false, dir: 0, down: false
  };
  const SPAWN_X = [448, 832];
  const RESPAWN_X = 640, RESPAWN_Y = 208;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function sign(v) { return v < 0 ? -1 : (v > 0 ? 1 : 0); }
  function approach(v, target, delta) {
    if (v < target) return Math.min(v + delta, target);
    if (v > target) return Math.max(v - delta, target);
    return v;
  }
  function r1(v) { return Math.round(v * 10) / 10; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function r3(v) { return Math.round(v * 1000) / 1000; }

  // 入力オブジェクトを正規化
  function normInput(raw) {
    const i = Object.assign({}, EMPTY_INPUT, raw || {});
    i.left = !!i.left; i.right = !!i.right;
    i.dir = (i.right ? 1 : 0) - (i.left ? 1 : 0);
    return i;
  }

  // マーク（時限爆弾）の基本性能
  const MARK_BOMB = { damage: 2.6, bkb: 360, kbg: 4.5, angle: 64 };
  function makeStatus() {
    return {
      burn: 0, burnDps: 0, poison: 0, poisonDps: 0,
      bleed: 0, bleedDps: 0, curse: 0, confuse: 0, silence: 0,
      freeze: 0, shock: 0, slow: 0, root: 0, mark: 0,
      markBy: -1, markDir: 1,
      markDmg: MARK_BOMB.damage, markBkb: MARK_BOMB.bkb,
      markKbg: MARK_BOMB.kbg, markAngle: MARK_BOMB.angle
    };
  }

  class Game {
    constructor(opts) {
      opts = opts || {};
      this.mode = opts.mode || 'local'; // 'local' | 'online-host' | 'online-guest'
      this.settings = {
        stocks: 3,
        infiniteStocks: !!opts.infiniteStocks,
        countdown: opts.countdown != null ? opts.countdown : 3.2,
        items: opts.items !== false
      };
      this.fighters = (opts.players || []).map((p, i) => this.makeFighter(p, i));
      this.projectiles = [];
      this.items = [];
      this.nextItemId = 1;
      this.itemTimer = 0;
      this.nextItemAt = ITEM.firstAt + Math.random() * 1.5;
      this.nextItemX = null;
      this.itemWarned = false;
      this.vfx = [];
      this.particles = [];
      this.events = [];
      this.phase = 'countdown';
      this.countdown = this.settings.countdown;
      this.countdownShown = 0;
      this.goFlash = 0;
      this.winner = null;
      this.matchTime = 0;
      this.frame = 0;
      this.nextProjId = 1;
      this.flash = 0;
      this.shake = 0;
      this.shakeX = 0;
      this.shakeY = 0;
      this.hitFreeze = 0;
      this.overAt = 0;
      this.onEvent = opts.onEvent || null;
      this.lastSnapshotAt = 0;
      this._lastSnapshotFxAt = 0;
      this._lastSmoothAt = 0;
    }

    makeFighter(cfg, i) {
      const char = SS.CHAR_BY_ID[cfg.charId] || SS.CHARACTERS[0];
      return {
        id: i, charId: char.id, char: char,
        name: cfg.name || (i === 0 ? 'プレイヤー1' : 'プレイヤー2'),
        isCPU: !!cfg.isCPU, level: cfg.level || 5,
        x: SPAWN_X[i] || 640, y: STAGE.y, vx: 0, vy: 0,
        facing: i === 0 ? 1 : -1, grounded: true,
        state: 'free', stateT: 0,
        moveKey: null, move: null, moveDir: 0, moveEvIdx: 0, moveVelIdx: 0, hitGroups: {},
        percent: 0, stocks: this.settings.stocks,
        jumpsLeft: (char.stats && char.stats.airJumps) || 1, recoveryUsed: false, airSpecialUsed: false,
        hitstun: 0, invuln: 0, hitstop: 0,
        prevDir: 0, lastTapDir: 0, tapT: 0, dashT: 0, dashDir: 1, dashDust: 0, fastFall: false,
        jumpBuf: 0, coyote: 0, usedCoyote: false,
        dead: false, eliminated: false, respawnTimer: 0,
        landLag: 0, hitFlash: 0,
        comboBy: -1, comboCount: 0, comboDamage: 0, comboTimer: 0,
        maxCombo: 0, maxComboDamage: 0,
        haste: 0, power: 0, star: 0, heat: 0, fever: 0,
        kos: 0, falls: 0, lastHitBy: -1,
        status: makeStatus(),
        dotAcc: 0,
        animTime: i * 1.7 + 0.4
      };
    }

    emit(ev) { this.events.push(ev); }

    // ダッシュの土煙
    spawnDust(f) {
      const dir = f.facing;
      for (let i = 0; i < 2; i++) {
        this.particles.push({
          x: f.x - dir * (10 + Math.random() * 14),
          y: f.y - 2 - Math.random() * 7,
          vx: -dir * (70 + Math.random() * 110),
          vy: -30 - Math.random() * 70,
          life: 0.3 + Math.random() * 0.18, maxLife: 0.5,
          size: 2.5 + Math.random() * 3,
          color: i ? 'rgba(200,225,255,0.55)' : 'rgba(255,220,180,0.5)',
          gravity: -20, shape: 'circle', rot: 0, vr: 0
        });
      }
    }

    other(f) { return this.fighters[1 - f.id] || null; }

    // 描画補間用：前ティックの位置を保存する（高リフレッシュレートでも滑らかに描画する）
    capturePrevPositions() {
      for (let i = 0; i < this.fighters.length; i++) {
        const f = this.fighters[i];
        f._px = f.x; f._py = f.y;
      }
      for (let i = 0; i < this.projectiles.length; i++) {
        const p = this.projectiles[i];
        p._px = p.x; p._py = p.y;
      }
      for (let i = 0; i < this.items.length; i++) {
        const it = this.items[i];
        it._px = it.x; it._py = it.y;
      }
    }

    /* ---------------- メインステップ（ホスト／ローカル） ---------------- */
    step(rawInputs, dt) {
      dt = dt || TICK;
      this.events = [];
      this.capturePrevPositions();
      const inputs = this.fighters.map((f, i) => normInput(rawInputs && rawInputs[i]));
      // 混乱：左右の入力が反転する
      for (let ci = 0; ci < this.fighters.length; ci++) {
        const cst = this.fighters[ci].status;
        if (cst && cst.confuse > 0) {
          const cin = inputs[ci];
          const tmp = cin.left; cin.left = cin.right; cin.right = tmp;
          cin.dir = -cin.dir;
        }
      }

      // カウントダウン
      if (this.phase === 'countdown') {
        this.countdown -= dt;
        const shown = Math.min(3, Math.max(0, Math.ceil(this.countdown)));
        if (shown !== this.countdownShown && shown >= 1) {
          this.countdownShown = shown;
          this.emit({ type: 'countdown', n: shown });
        }
        if (this.countdown <= 0) {
          this.countdown = 0;
          this.phase = 'playing';
          this.goFlash = 0.9;
          this.emit({ type: 'go' });
        }
        this.updateFx(dt);
        return this.events;
      }

      if (this.phase === 'over') {
        this.updateFx(dt);
        return this.events;
      }

      // グローバルヒットストップ（強打・KO時に一瞬だけ時を止めて手応えを出す）
      if (this.hitFreeze > 0) {
        this.hitFreeze = Math.max(0, this.hitFreeze - dt);
        this.updateFx(dt * 0.2);
        return this.events;
      }

      // プレイ中
      this.matchTime += dt;
      this.frame++;
      if (this.goFlash > 0) this.goFlash = Math.max(0, this.goFlash - dt);

      // Pass A: 各自の状態更新・移動・ステージ判定・KO
      for (let i = 0; i < this.fighters.length; i++) {
        this.updateFighter(this.fighters[i], inputs[i], inputs[1 - i] || EMPTY_INPUT, dt);
      }

      // 勝敗判定
      if (this.phase === 'playing') {
        const alive = this.fighters.filter(f => f.stocks > 0);
        if (!this.settings.infiniteStocks && alive.length <= 1) {
          this.phase = 'over';
          this.winner = alive.length === 1 ? alive[0].id : -1;
          this.overAt = this.frame;
          this.emit({ type: 'gameover', winner: this.winner });
          this.updateFx(dt);
          return this.events;
        }
      }

      // Pass B: 近接攻撃の判定（同時処理で相打ち対応）
      // お互いの攻撃判定がぶつかったら「クラッシュ」で相殺して弾き合う
      let clashed = false;
      const c0 = this.fighters[0], c1 = this.fighters[1];
      if (c0 && c1 && !c0.dead && !c1.dead &&
          c0.state === 'attack' && c0.move && c1.state === 'attack' && c1.move &&
          !this.armorActive(c0) && !this.armorActive(c1)) {
        const h0 = this.activeHitboxes(c0);
        const h1 = this.activeHitboxes(c1);
        let clashPos = null;
        for (let i = 0; i < h0.length && !clashPos; i++) {
          const A = h0[i];
          for (let j = 0; j < h1.length; j++) {
            const B = h1[j];
            if (Math.abs(A.cx - B.cx) <= (A.w + B.w) * 0.5 &&
                Math.abs(A.cy - B.cy) <= (A.h + B.h) * 0.5) {
              clashPos = { x: (A.cx + B.cx) * 0.5, y: (A.cy + B.cy) * 0.5 };
              break;
            }
          }
        }
        if (clashPos) {
          clashed = true;
          // クラッシュでも双方のヒートが少し上がる
          this.addHeat(c0, FEVER.clashGain);
          this.addHeat(c1, FEVER.clashGain);
          for (let i = 0; i < 2; i++) {
            const f = this.fighters[i];
            const dir = f.x <= this.other(f).x ? -1 : 1;
            f.state = 'free'; f.stateT = 0; f.move = null; f.moveKey = null;
            f.hitGroups = {}; f.moveEvIdx = 0; f.moveVelIdx = 0; f.moveSpIdx = 0; f.landLag = 0;
            f.vx = dir * 270;
            if (!f.grounded) f.vy = Math.min(f.vy, -140);
            f.hitstop = Math.max(f.hitstop || 0, 0.05);
          }
          this.hitFreeze = Math.max(this.hitFreeze, 0.05);
          this.shake = Math.max(this.shake, 8);
          this.emit({ type: 'clash', x: clashPos.x, y: clashPos.y, c: c0.charId, c2: c1.charId });
        }
      }
      const pending = [];
      if (!clashed) {
        for (let i = 0; i < this.fighters.length; i++) {
          const a = this.fighters[i];
          if (a.dead || a.state !== 'attack' || !a.move) continue;
          const opp = this.other(a);
          if (!opp || opp.dead) continue;
          const list = this.activeHitboxes(a);
          for (let h = 0; h < list.length; h++) pending.push({ a: a, hb: list[h] });
        }
        for (let k = 0; k < pending.length; k++) {
          const a = pending[k].a, hb = pending[k].hb;
          const opp = this.other(a);
          if (!opp || opp.dead) continue;
          if (a.hitGroups[hb.group]) continue;
          if (this.overlapFighter(hb, opp)) {
            a.hitGroups[hb.group] = true;
            const ok = this.applyHit(a, opp, hb, {
              dirSign: a.facing * (hb.dir || 1),
              x: hb.cx, y: hb.cy, projectile: false
            });
            if (ok) this.emit({ type: 'swingHit', c: a.charId, heavy: hb.damage >= 10 });
          }
        }
      }

      // Pass C: 飛び道具
      this.updateProjectiles(dt, inputs);

      // Pass D: ドロップアイテム
      this.updateItems(dt);

      this.updateFx(dt);
      return this.events;
    }

    /* ---------------- ファイター更新 ---------------- */
    updateFighter(f, inp, oppInp, dt) {
      f.animTime += dt;
      if (f.hitFlash > 0) f.hitFlash = Math.max(0, f.hitFlash - dt);
      if (f.invuln > 0) f.invuln = Math.max(0, f.invuln - dt);
      if (f.comboTimer > 0) {
        f.comboTimer -= dt;
        if (f.comboTimer <= 0) { f.comboCount = 0; f.comboDamage = 0; f.comboBy = -1; }
      }
      if (f.hitstop > 0) { f.hitstop = Math.max(0, f.hitstop - dt); return; }
      // ドロップアイテムの効果時間（ヒットストップ中は止まる）
      if (f.haste > 0) f.haste = Math.max(0, f.haste - dt);
      if (f.power > 0) f.power = Math.max(0, f.power - dt);
      if (f.star > 0) f.star = Math.max(0, f.star - dt);
      if (f.fever > 0) {
        f.fever = Math.max(0, f.fever - dt);
        if (f.fever <= 0) { f.fever = 0; f.heat = 0; }
      }

      // 状態異常（燃焼・毒・鈍足・拘束・標的）
      const fst = f.status;
      if (fst) {
        if (fst.burn > 0) fst.burn = Math.max(0, fst.burn - dt);
        if (fst.poison > 0) fst.poison = Math.max(0, fst.poison - dt);
        if (fst.bleed > 0) fst.bleed = Math.max(0, fst.bleed - dt);
        if (fst.curse > 0) fst.curse = Math.max(0, fst.curse - dt);
        if (fst.confuse > 0) fst.confuse = Math.max(0, fst.confuse - dt);
        if (fst.silence > 0) fst.silence = Math.max(0, fst.silence - dt);
        if (fst.shock > 0) fst.shock = Math.max(0, fst.shock - dt);
        if (fst.slow > 0) fst.slow = Math.max(0, fst.slow - dt);
        if (fst.root > 0) fst.root = Math.max(0, fst.root - dt);
        if (fst.freeze > 0) fst.freeze = Math.max(0, fst.freeze - dt);
        if (fst.mark > 0) {
          const markBefore = fst.mark;
          fst.mark = Math.max(0, fst.mark - dt);
          if (markBefore > 0 && fst.mark <= 0 && !f.dead) {
            const attacker = fst.markBy != null && fst.markBy >= 0 ? this.fighters[fst.markBy] : null;
            const liveAttacker = attacker && !attacker.dead ? attacker : null;
            const dir = liveAttacker ? (f.x >= liveAttacker.x ? 1 : -1) : (fst.markDir || 1);
            const bombHit = {
              damage: fst.markDmg || MARK_BOMB.damage,
              angle: fst.markAngle != null ? fst.markAngle : MARK_BOMB.angle,
              bkb: fst.markBkb != null ? fst.markBkb : MARK_BOMB.bkb,
              kbg: fst.markKbg != null ? fst.markKbg : MARK_BOMB.kbg
            };
            const hitOk = this.applyHit(liveAttacker || f, f, bombHit, {
              dirSign: dir, x: f.x, y: f.y - 46, projectile: false, markBomb: true
            });
            if (hitOk) this.emit({ type: 'markBomb', c: f.charId, by: attacker ? attacker.id : -1, x: f.x, y: f.y - 46 });
          }
        }
        if ((fst.burn > 0 || fst.poison > 0 || fst.bleed > 0) && !f.dead && !(f.star > 0)) {
          f.dotAcc = (f.dotAcc || 0) + dt;
          // 出血は動き回るほど多くダメージを受ける
          const bleedActive = f.state === 'attack' || !f.grounded || Math.abs(f.vx) > 200 || Math.abs(f.vy) > 260;
          while (f.dotAcc >= 0.5) {
            f.dotAcc -= 0.5;
            let dot = 0;
            if (fst.burn > 0) dot += (fst.burnDps || 0) * 0.5;
            if (fst.poison > 0) dot += (fst.poisonDps || 0) * 0.5;
            if (fst.bleed > 0) dot += (fst.bleedDps || 1.6) * 0.5 * (bleedActive ? 1.1 : 0.4);
            if (dot > 0) {
              f.percent = Math.min(999, f.percent + dot);
              f.hitFlash = Math.max(f.hitFlash, 0.08);
              this.emit({
                type: 'statusTick', c: f.charId,
                status: fst.burn > 0 ? 'burn' : (fst.poison > 0 ? 'poison' : 'bleed'),
                dmg: dot, x: f.x, y: f.y - 46
              });
            }
          }
        }
        if (fst.burn <= 0) fst.burnDps = 0;
        if (fst.poison <= 0) fst.poisonDps = 0;
        if (fst.bleed <= 0) fst.bleedDps = 0;
      }

      // 氷結中は行動不能（吹っ飛び中はそのまま飛ばす）
      if (fst && fst.freeze > 0 && f.state !== 'hitstun') {
        if (f.state !== 'freeze') {
          f.state = 'freeze'; f.stateT = 0;
          f.move = null; f.moveKey = null; f.hitGroups = {};
        }
        if (f.grounded) f.vx = approach(f.vx, 0, 2400 * dt);
        if (!f.grounded) {
          const falling = f.vy > 0;
          const grav = f.char.stats.gravity * (falling ? FALL.hitstunGravityScale : 1);
          f.vy = Math.min(f.vy + grav * dt, f.char.stats.fallSpeed + 620);
          this.integrate(f, dt);
        } else {
          f.x += f.vx * dt;
          f.y = STAGE.y;
          this.checkSlipOff(f);
        }
        if (fst.freeze <= 0) {
          f.state = 'free'; f.stateT = 0; f.hitstun = 0; f.hitGroups = {};
        }
        this.checkKO(f);
        return;
      }
      if (f.state === 'freeze' && (!fst || fst.freeze <= 0)) {
        f.state = 'free'; f.stateT = 0; f.hitstun = 0; f.hitGroups = {};
      }

      // 復活待ち
      if (f.dead) {
        if (f.stocks > 0) {
          f.respawnTimer -= dt;
          if (f.respawnTimer <= 0) this.respawn(f);
        }
        return;
      }

      const st = f.char.stats;

      // ジャンプの先行入力（着地直前に押しても出る）と崖際の猶予（コヨーテタイム）
      f.jumpBuf = inp.jumpP ? 0.12 : Math.max(0, f.jumpBuf - dt);
      if (f.grounded) { f.coyote = 0.09; f.usedCoyote = false; }
      else f.coyote = Math.max(0, f.coyote - dt);

      // 気絶（吹っ飛び）中
      if (f.state === 'hitstun') {
        if (inp.dir !== 0 && f.stateT < 0.16) {
          f.vx += inp.dir * 1450 * dt; // ふっとび方向の調整（DI）
        }
        f.stateT += dt;
        f.hitstun -= dt;
        if (!f.grounded) {
          const falling = f.vy > 0;
          const hsGrav = st.gravity * (falling ? FALL.hitstunGravityScale : 1);
          const hsCap = (st.fallSpeed + 620) * (falling ? FALL.hitstunSpeedScale : 1);
          f.vy = Math.min(f.vy + hsGrav * dt, hsCap);
          const drag = 150 * dt;
          if (Math.abs(f.vx) <= drag) f.vx = 0; else f.vx -= sign(f.vx) * drag;
          this.integrate(f, dt);
        } else {
          f.vx = approach(f.vx, 0, 2400 * dt);
          f.x += f.vx * dt;
          f.y = STAGE.y;
          this.checkSlipOff(f);
        }
        if (f.hitstun <= 0) {
          f.hitstun = 0; f.state = 'free'; f.stateT = 0; f.hitGroups = {};
          if (f.grounded) f.vx *= 0.65;
        }
        this.checkKO(f);
        return;
      }

      // 着地硬直
      if (f.state === 'landing') {
        f.stateT += dt;
        // 着地硬直はジャンプでキャンセルできる（もたつき感の解消）
        if (f.grounded && (inp.jumpP || f.jumpBuf > 0) && f.stateT > 0.02) {
          f.state = 'free'; f.stateT = 0; f.landLag = 0;
          f.jumpBuf = 0;
          f.grounded = false;
          f.vy = -st.jumpVel;
          if (inp.dir !== 0) f.facing = inp.dir;
          f.vx = (inp.dir !== 0 ? inp.dir : f.facing) * Math.max(Math.abs(f.vx) * 0.7, st.runSpeed * MOVE.groundMul * 0.55);
          this.emit({ type: 'jump', x: f.x, y: f.y, c: f.charId });
          return;
        }
        if (f.grounded) {
          f.vx = approach(f.vx, 0, 3200 * dt);
          f.x += f.vx * dt;
          f.y = STAGE.y;
          this.checkSlipOff(f);
        } else {
          const falling = f.vy > 0;
          const landGrav = st.gravity * (falling ? FALL.gravityScale : 1);
          const landCap = (st.fallSpeed + 620) * (falling ? FALL.speedScale : 1);
          f.vy = Math.min(f.vy + landGrav * dt, landCap);
          if (inp.dir !== 0) f.vx = approach(f.vx, inp.dir * st.airSpeed, 1400 * dt);
          this.integrate(f, dt);
        }
        if (f.grounded && f.stateT >= f.landLag) {
          f.state = 'free'; f.stateT = 0; f.landLag = 0;
        }
        this.checkKO(f);
        return;
      }

      // 攻撃中
      if (f.state === 'attack') {
        this.updateAttack(f, inp, dt);
        return;
      }

      // 自由行動
      this.updateFree(f, inp, dt);
    }

    updateFree(f, inp, dt) {
      const st = f.char.stats;
      const fst = f.status || {};
      const rooted = fst.root > 0;
      const slowed = fst.slow > 0;
      const speedMul = slowed ? 0.52 : 1;
      const hasteMul = (f.haste > 0 ? ITEM.hasteMul : 1) * (f.fever > 0 ? FEVER.speedMul : 1);
      const dir = rooted ? 0 : inp.dir;
      const jumpPressed = inp.jumpP && !rooted;

      // ダッシュ: 地上で同じ方向を素早く2回押す
      if (f.dashT > 0) {
        f.dashT = Math.max(0, f.dashT - dt);
        if (dir !== 0 && dir !== f.dashDir) f.dashT = 0;
      }
      if (rooted) f.dashT = 0;
      if (f.grounded) {
        if (dir !== 0 && dir !== f.prevDir) {
          if (f.tapT > 0 && f.lastTapDir === dir) {
            f.dashT = MOVE.dashTime;
            f.dashDir = dir;
            f.dashDust = 0;
            this.emit({ type: 'dash', x: f.x, y: f.y, c: f.charId, dir: dir });
          }
          f.lastTapDir = dir;
          f.tapT = MOVE.dashWindow;
        }
        if (f.tapT > 0) f.tapT = Math.max(0, f.tapT - dt);
      }
      f.prevDir = dir;

      // 割り込み優先度: L > J > K > ジャンプ
      if (inp.lP && this.tryAttack(f, 'l', dir, inp)) return;
      if (inp.jP && this.tryAttack(f, 'j', dir, inp)) return;
      if (inp.kP && this.tryAttack(f, 'k', dir, inp)) return;

      if (!f.grounded) {
        // 崖から落ちた直後は地上ジャンプと同じ感覚で復帰できる（コヨーテタイム）
        if ((jumpPressed || f.jumpBuf > 0) && f.coyote > 0 && !f.usedCoyote) {
          f.usedCoyote = true; f.coyote = 0; f.jumpBuf = 0;
          f.vy = -st.jumpVel;
          if (dir !== 0) f.facing = dir;
          f.vx = dir !== 0
            ? dir * Math.max(Math.abs(f.vx) * 0.92, st.runSpeed * MOVE.groundMul * 0.6 * speedMul * hasteMul)
            : f.vx * 0.4;
          this.emit({ type: 'jump', x: f.x, y: f.y, c: f.charId });
        // 空中ジャンプ（1回だけ／着地で回復）。押した方向へ向き直れる
        } else if ((jumpPressed || f.jumpBuf > 0) && f.jumpsLeft > 0) {
          f.jumpsLeft--;
          f.jumpBuf = 0;
          f.vy = -st.airJumpVel;
          if (dir !== 0) {
            f.facing = dir;
            f.vx = dir * Math.max(Math.abs(f.vx) * 0.75, st.airSpeed * MOVE.airMul * 0.92 * speedMul * hasteMul);
          } else {
            f.vx *= 0.55;
          }
          this.emit({ type: 'djump', x: f.x, y: f.y, c: f.charId });
        }
      } else if (jumpPressed || f.jumpBuf > 0) {
        if (dir !== 0) f.facing = dir;
        f.grounded = false;
        f.jumpBuf = 0; f.coyote = 0;
        f.vy = -st.jumpVel;
        const jumpSpeed = (f.dashT > 0 ? st.runSpeed * MOVE.groundMul * MOVE.dashMul : st.runSpeed) * 0.6 * speedMul * hasteMul;
        f.vx = dir !== 0 ? dir * Math.max(Math.abs(f.vx) * 0.92, jumpSpeed) : f.vx * 0.4;
        f.dashT = 0;
        this.emit({ type: 'jump', x: f.x, y: f.y, c: f.charId });
      }

      if (f.grounded) {
        const runMax = st.runSpeed * MOVE.groundMul * speedMul * hasteMul;
        const maxSpeed = (f.dashT > 0 ? runMax * MOVE.dashMul : runMax) * speedMul;
        if (dir !== 0) {
          f.facing = dir;
          f.vx = approach(f.vx, dir * maxSpeed, (f.dashT > 0 ? 9000 : 4600) * hasteMul * dt);
        } else {
          f.vx = approach(f.vx, 0, 4400 * dt);
        }
        f.x += f.vx * dt;
        f.y = STAGE.y;
        if (f.dashT > 0) {
          f.dashDust = (f.dashDust || 0) - dt;
          if (f.dashDust <= 0) { f.dashDust = 0.055; this.spawnDust(f); }
        }
        this.checkSlipOff(f);
      } else {
        // 急降下（↓）。ふっとび中は無効
        f.fastFall = !!(inp.down && f.vy > -260);
        const accel = (f.fastFall ? 1500 : MOVE.airAccel) * dt;
        if (dir !== 0) {
          const airMax = st.airSpeed * MOVE.airMul * speedMul * hasteMul;
          if (f.vx * dir < airMax) f.vx = approach(f.vx, dir * airMax, accel);
          else f.vx = approach(f.vx, dir * airMax, MOVE.airReverse * dt);
        } else {
          f.vx = approach(f.vx, 0, 900 * dt);
        }
        // 小ジャンプ: 上昇中にジャンプボタンを離すと上昇が早く止まる
        if (f.vy < 0 && !inp.jump) f.vy += st.gravity * MOVE.jumpCut * dt;
        // 奈落では上昇気流でゆっくり落ちる（急降下中は除く）
        const abyss = !f.fastFall && f.y > STAGE.y + ABYSS.liftY;
        const falling = f.vy > 0;
        const grav = st.gravity * (falling ? FALL.gravityScale : 1) * (abyss ? ABYSS.gravityScale : 1);
        const baseMax = st.fallSpeed * (falling ? FALL.speedScale : 1);
        const maxFall = f.fastFall ? MOVE.fastFall * FALL.speedScale
          : (abyss ? Math.min(baseMax, ABYSS.maxFall) : baseMax);
        f.vy = Math.min(f.vy + grav * dt, maxFall);
        this.integrate(f, dt);
      }
      this.checkKO(f);
    }

    tryAttack(f, key, dir, inp) {
      let ctx;
      let dashAttack = false;
      // 封印：必殺技（K）と復帰技（L）が出せない
      if (f.status && f.status.silence > 0 && (key === 'k' || key === 'l')) return false;
      if (key === 'l') {
        if (f.recoveryUsed) return false;
        ctx = 'l';
        f.recoveryUsed = true;
      } else {
        // ダッシュ中は前方向の技で攻撃し、勢いを乗せる（ダッシュ攻撃）
        if (f.grounded && f.dashT > 0) {
          dashAttack = true;
          if (dir === 0) dir = f.facing;
          f.dashT = 0;
        }
        const base = key + (f.grounded ? '_ground' : '_air');
        if (dir !== 0) {
          let back = dir !== f.facing;
          if (!back) {
            const opp = this.other(f);
            if (opp && !opp.dead) {
              const toward = opp.x >= f.x ? 1 : -1;
              if (dir === -toward) back = true;
            }
          }
          ctx = base + (back ? '_back' : '_forward');
        } else ctx = base;
        // 空中の必殺技（K）は何度でも出せる（復帰技 L のみ1回制限）
      }
      const move = f.char.moves[ctx];
      if (!move) return false;
      this.startAttack(f, ctx, move, dir, inp, dashAttack);
      if (dashAttack) f.vx = f.facing * f.char.stats.runSpeed * MOVE.groundMul * 0.7;
      return true;
    }

    startAttack(f, ctx, move, dir, inp, dashAttack) {
      f.state = 'attack'; f.stateT = 0;
      f.moveKey = ctx; f.move = move;
      f.attackTag = attackTagOf(ctx, dashAttack);
      f.moveDir = dir !== 0 ? dir : f.facing;
      f.moveEvIdx = 0; f.moveVelIdx = 0; f.moveSpIdx = 0;
      f.hitGroups = {};
      f.landLag = 0;
      if (f.grounded) {
        f.vx *= move.slide ? 0.3 : 0.15;
      }
      const heavy = move.pose === 'slam' || move.pose === 'rise' || (move.hitboxes[0] && move.hitboxes[0].damage >= 11);
      this.emit({ type: 'swing', c: f.charId, key: ctx, pose: move.pose, heavy: !!heavy });
    }

    applyMoveEvent(f, ev, inp) {
      if (ev.type === 'lunge') {
        if (ev.vy != null) {
          f.vy = ev.vy;
          if (ev.vy < 0) f.grounded = false;
        }
        if (ev.vx != null) {
          const d = ev.useInputDir && f.moveDir ? f.moveDir : f.facing;
          f.vx = d * ev.vx;
        }
        this.emit({ type: 'lunge', c: f.charId, key: f.moveKey, air: !f.grounded, x: f.x, y: f.y });
      } else if (ev.type === 'lift') {
        f.vy += ev.vy || 0;
        if (ev.vy < 0) f.grounded = false;
        this.emit({ type: 'lift', c: f.charId, x: f.x, y: f.y });
      } else if (ev.type === 'recoil') {
        f.vx += f.facing * (ev.vx || 0);
      } else if (ev.type === 'cast') {
        this.emit({ type: 'cast', c: f.charId, key: f.moveKey, pose: f.move ? f.move.pose : '', x: f.x, y: f.y, kind: f.move && f.moveKey === 'k_air_back' ? 'back' : 'fwd' });
      } else if (ev.type === 'recovery') {
        this.emit({ type: 'recovery', c: f.charId, key: f.moveKey, x: f.x, y: f.y });
      } else if (ev.type === 'slam') {
        this.emit({ type: 'slam', c: f.charId, key: f.moveKey, x: f.x, y: f.y });
      } else if (ev.type === 'armor') {
        this.emit({ type: 'armor', c: f.charId, key: f.moveKey, x: f.x, y: f.y });
      }
    }

    updateAttack(f, inp, dt) {
      const st = f.char.stats;
      const move = f.move;
      const prevT = f.stateT;
      f.stateT += dt;
      const t = f.stateT;

      // イベント（移動・エフェクト）
      while (f.moveEvIdx < move.events.length && move.events[f.moveEvIdx].t <= t) {
        const ev = move.events[f.moveEvIdx++];
        this.applyMoveEvent(f, ev, inp);
      }
      // テレポート
      if (move.teleport && prevT < move.teleport.t && t >= move.teleport.t) {
        const oldX = f.x, oldY = f.y;
        f.x += f.facing * (move.teleport.dx || 0);
        if (move.teleport.dy) {
          f.y += move.teleport.dy;
          if (move.teleport.dy < 0) f.grounded = false;
        }
        this.emit({ type: 'teleport', c: f.charId, x: oldX, y: oldY, nx: f.x, ny: f.y });
        if (f.grounded && !(f.x >= STAGE.x1 - 2 && f.x <= STAGE.x2 + 2)) f.grounded = false;
      }
      // 無敵フレーム（影渡り・カウンター系の特殊移動）
      if (move.invuln && t >= move.invuln.t0 && t <= move.invuln.t1) {
        f.invuln = Math.max(f.invuln, 0.04);
      }
      // 速度タイムライン
      while (f.moveVelIdx < move.vel.length && move.vel[f.moveVelIdx].t <= t) {
        const v = move.vel[f.moveVelIdx++];
        if (v.vx != null) f.vx = f.facing * v.vx;
        if (v.vy != null) {
          f.vy = v.vy;
          if (v.vy < 0) f.grounded = false;
        }
      }
      // 飛び道具生成
      while (f.moveSpIdx < move.spawns.length && move.spawns[f.moveSpIdx].t <= t) {
        const sp = move.spawns[f.moveSpIdx++];
        this.spawnProjectile(f, sp.proj);
      }
      // 溜め中はその場で静止
      if (move.charge && t < move.charge.t) {
        f.vx = approach(f.vx, 0, 6000 * dt);
      }

      if (f.grounded) {
        // 地上での踏ん張り
        if (move.slide) f.vx = approach(f.vx, 0, 620 * dt);
        else f.vx = approach(f.vx, 0, 4200 * dt);
        f.x += f.vx * dt;
        f.y = STAGE.y;
        f.vy = 0;
        this.checkSlipOff(f);
      } else {
        let gs = move.gravity != null ? move.gravity : 1;
        if (move.rise && t < move.rise.until) gs = move.rise.scale;
        const inAbyss = f.y > STAGE.y + ABYSS.liftY;
        const falling = f.vy > 0;
        const grav = st.gravity * gs * (falling ? FALL.gravityScale : 1) * (inAbyss ? ABYSS.gravityScale : 1);
        // 急降下中は最高速度を緩める
        const baseCap = move.gravity != null && move.gravity > 1 ? st.fallSpeed * 1.25 + 380 : st.fallSpeed + 620;
        const maxFall = baseCap * (falling ? FALL.speedScale : 1);
        f.vy = Math.min(f.vy + grav * dt, maxFall);
        // 空中制御
        const drift = move.drift != null ? move.drift : 0.5;
        if (drift > 0) {
          if (inp.dir !== 0) {
            const cap = st.airSpeed * (1 + Math.max(0, drift - 1) * 1.15);
            if (f.vx * inp.dir < cap) f.vx = approach(f.vx, inp.dir * cap, 2500 * drift * dt);
            else f.vx = approach(f.vx, inp.dir * cap, 700 * dt);
          } else {
            f.vx = approach(f.vx, 0, 420 * dt);
          }
        }
        const prevY = f.y;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        this.tryLand(f, prevY, move);
      }

      if (f.state === 'attack' && t >= move.dur) {
        f.state = 'free'; f.stateT = 0; f.moveKey = null; f.move = null; f.hitGroups = {}; f.moveSpIdx = 0;
      }
      this.checkKO(f);
    }

    integrate(f, dt) {
      const prevY = f.y;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      this.tryLand(f, prevY, null);
    }

    tryLand(f, prevY, move) {
      if (f.grounded) return;
      if (f.vy >= 0 && prevY <= STAGE.y + 0.01 && f.y >= STAGE.y && f.x >= STAGE.x1 - 6 && f.x <= STAGE.x2 + 6) {
        f.x = clamp(f.x, STAGE.x1 - 6, STAGE.x2 + 6);
        f.y = STAGE.y; f.vy = 0; f.grounded = true;
        this.onLand(f, move);
      }
    }

    onLand(f, move) {
      f.jumpsLeft = (f.char.stats && f.char.stats.airJumps) || 1;
      f.recoveryUsed = false;
      f.airSpecialUsed = false;
      if (f.state === 'attack') {
        const baseLag = (move && move.landingLag != null) ? move.landingLag : (f.moveKey === 'l' ? 0.16 : 0.08);
        const lag = Math.max(0.04, baseLag * MOVE.landLagMul);
        f.state = 'landing'; f.stateT = 0; f.landLag = lag;
        f.vx *= 0.55;
        f.moveKey = null; f.move = null; f.hitGroups = {}; f.moveSpIdx = 0;
        this.emit({ type: 'land', x: f.x, y: f.y, c: f.charId, lag: lag });
      } else if (f.state === 'hitstun') {
        f.vx *= 0.78;
        this.emit({ type: 'land', x: f.x, y: f.y, c: f.charId, lag: 0, hit: true });
      } else if (f.state === 'free') {
        this.emit({ type: 'land', x: f.x, y: f.y, c: f.charId, lag: 0, quiet: true });
      }
    }

    checkSlipOff(f) {
      if (f.grounded && (f.x < STAGE.x1 - 2 || f.x > STAGE.x2 + 2)) {
        f.grounded = false;
        f.y = STAGE.y;
        f.vy = 0;
        this.emit({ type: 'slip', x: f.x, y: f.y, c: f.charId });
      }
    }

    checkKO(f) {
      if (f.dead) return;
      if (f.x < BLAST.l || f.x > BLAST.r || f.y < BLAST.t || f.y > BLAST.b) {
        this.koFighter(f);
      }
    }

    koFighter(f) {
      const side = f.x < W / 2 ? 'left' : (f.x > W / 2 ? 'right' : 'bottom');
      const blastX = f.x < BLAST.l ? 28 : (f.x > BLAST.r ? W - 28 : clamp(f.x, 60, W - 60));
      const blastY = f.y < BLAST.t ? 34 : (f.y > BLAST.b ? H - 34 : clamp(f.y, 90, H - 80));
      const oldX = f.x, oldY = f.y;
      if (this.settings.infiniteStocks) f.stocks = Math.max(1, f.stocks);
      else f.stocks = Math.max(0, f.stocks - 1);
      f.falls++;
      f.percent = 0;
      f.hitstun = 0; f.hitstop = 0; f.invuln = 0;
      f.state = 'dead'; f.stateT = 0; f.moveKey = null; f.move = null; f.hitGroups = {};
      f.status = makeStatus();
      if (f.fever > 0) f.heat = 0;
      f.haste = 0; f.power = 0; f.star = 0; f.fever = 0;
      f.dotAcc = 0;
      f.vx = 0; f.vy = 0; f.grounded = false;
      f.jumpBuf = 0; f.coyote = 0; f.usedCoyote = true; f.fastFall = false;
      f.comboCount = 0; f.comboDamage = 0; f.comboBy = -1; f.comboTimer = 0;
      f.dead = true;
      if (!this.settings.infiniteStocks && f.stocks <= 0) { f.eliminated = true; f.respawnTimer = 0; }
      else f.respawnTimer = 1.45;
      const other = this.other(f);
      if (other && f.lastHitBy === other.id) other.kos++;
      // 自分の飛び道具は消滅
      this.projectiles = this.projectiles.filter(p => p.owner !== f.id);
      this.emit({
        type: 'ko', c: f.charId, x: blastX, y: blastY, ox: oldX, oy: oldY,
        side: side, stocks: f.stocks, by: f.lastHitBy, eliminated: f.stocks <= 0
      });
      if (!this.settings.infiniteStocks && f.stocks === 1) {
        this.emit({ type: 'lastStock', c: f.charId, side: side });
      }
      this.flash = Math.max(this.flash, 0.55);
      this.shake = Math.max(this.shake, 20);
      this.hitFreeze = Math.max(this.hitFreeze, 0.12);
    }

    respawn(f) {
      f.dead = false; f.eliminated = false;
      f.x = RESPAWN_X; f.y = RESPAWN_Y;
      f.vx = 0; f.vy = 0;
      f.facing = f.id === 0 ? 1 : -1;
      f.grounded = false;
      f.state = 'free'; f.stateT = 0;
      f.moveKey = null; f.move = null; f.hitGroups = {};
      f.percent = 0;
      f.jumpsLeft = (f.char.stats && f.char.stats.airJumps) || 1; f.recoveryUsed = false; f.airSpecialUsed = false;
      f.moveSpIdx = 0; f.dotAcc = 0;
      f.status = makeStatus();
      if (f.fever > 0) f.heat = 0;
      f.haste = 0; f.power = 0; f.star = 0; f.fever = 0;
      f.jumpBuf = 0; f.coyote = 0; f.usedCoyote = true;
      f.hitstun = 0; f.hitstop = 0; f.invuln = 2.0; f.hitFlash = 0;
      f.comboBy = -1; f.comboCount = 0; f.comboDamage = 0; f.comboTimer = 0;
      f.respawnTimer = 0; f.landLag = 0;
      this.emit({ type: 'respawn', c: f.charId, x: f.x, y: f.y });
    }

    /* ---------------- 当たり判定 ---------------- */
    armorActive(f) {
      if (!f || f.state !== 'attack' || !f.move || !f.move.armor) return false;
      const ar = f.move.armor;
      return f.stateT >= ar.t0 && f.stateT <= ar.t1;
    }

    activeHitboxes(a) {
      const active = [];
      if (!a.move || a.state !== 'attack') return active;
      const hbs = a.move.hitboxes;
      for (let i = 0; i < hbs.length; i++) {
        const hb = hbs[i];
        const t = a.stateT;
        if (t < hb.t0 || t > hb.t1) continue;
        if (a.hitGroups[hb.group]) continue;
        active.push({
          group: hb.group,
          cx: a.x + a.facing * hb.x,
          cy: a.y + hb.y,
          w: hb.w, h: hb.h,
          damage: hb.damage, angle: hb.angle, bkb: hb.bkb, kbg: hb.kbg,
          flatDamage: hb.flatDamage || 0,
          noFlinch: !!hb.noFlinch,
          hook: hb.hook || 0, lifesteal: hb.lifesteal || 0,
          tag: a.attackTag || 'normal', status: hb.status || null, status2: hb.status2 || null,
          dir: hb.dir != null ? hb.dir : 1, effect: hb.effect || 'slash'
        });
      }
      return active;
    }

    overlapFighter(hb, f) {
      const hw = f.char.stats.hurtW, hh = f.char.stats.hurtH;
      return Math.abs(hb.cx - f.x) <= (hb.w / 2 + hw / 2) &&
             Math.abs(hb.cy - (f.y - hh / 2)) <= (hb.h / 2 + hh / 2);
    }

    applyHit(attacker, victim, hit, meta) {
      if (!victim || victim.dead || victim.invuln > 0) return false;
      const dirSign = meta.dirSign || 1;
      const hitEffect = hit.effect || 'slash';
      const hitTheme = (attacker && attacker.char && attacker.char.theme) || '';
      // スター（むてき）中はダメージも状態異常も無効。弾く演出だけ出す
      if (victim.star > 0) {
        this.emit({
          type: 'starBlock', x: meta.x, y: meta.y,
          c: attacker ? attacker.charId : victim.charId, by: attacker ? attacker.id : -1, dir: dirSign
        });
        victim.hitstop = Math.max(victim.hitstop, 0.02);
        return true;
      }
      const tune = ATTACK_TUNING[hit.tag] || ATTACK_TUNING.normal;
      const feverAtk = !!(attacker && attacker !== victim && attacker.fever > 0);
      const powerMul = (attacker && attacker !== victim && attacker.power > 0) ? ITEM.powerMul : 1;
      const dmgBoost = powerMul * (feverAtk ? FEVER.dmgMul : 1);
      let dmg = Math.round((hit.damage || 0) * COMBAT.damageScale * tune.dmg * dmgBoost) + (hit.flatDamage || 0);
      // 呪い：受けるダメージが増加する
      if (victim.status && victim.status.curse > 0) dmg = Math.round(dmg * 1.25);
      const noLaunch = !!hit.noLaunch;
      const noFlinch = !!hit.noFlinch;

      // スーパーアーマー判定
      let armored = false;
      if (victim.state === 'attack' && victim.move && victim.move.armor) {
        const ar = victim.move.armor;
        if (victim.stateT >= ar.t0 && victim.stateT <= ar.t1) armored = true;
      }

      victim.percent = Math.min(999, victim.percent + dmg);
      victim.hitFlash = 0.13;
      victim.lastHitBy = attacker.id;
      // ヒートゲージ: 与えたダメージ・受けたダメージで溜まる（フィーバー中は停止）
      if (attacker && attacker !== victim && !attacker.dead) this.addHeat(attacker, dmg * FEVER.gainDealt);
      if (!victim.dead) this.addHeat(victim, dmg * FEVER.gainTaken);
      // 吸血：与えたダメージの一部を自分のダメージから回復する
      if (hit.lifesteal > 0 && attacker && attacker !== victim && !attacker.dead) {
        attacker.percent = Math.max(0, Math.round((attacker.percent - dmg * hit.lifesteal) * 10) / 10);
      }

      // ひるみなし: ダメージと状態異常だけを与え、行動・移動を中断させない
      if (noFlinch) {
        if (hit.status) this.applyStatus(attacker, victim, hit.status);
        if (hit.status2) this.applyStatus(attacker, victim, hit.status2);
        this.emit({
          type: 'hit', x: meta.x, y: meta.y, c: attacker.charId, by: attacker.id, dmg: dmg,
          heavy: false, dir: dirSign, armored: false, kb: 0, combo: 0,
          effect: hitEffect, theme: hitTheme,
          power: r2(hitPowerOf(dmg, hit.bkb || 0))
        });
        return true;
      }

      if (armored) {
        victim.hitstop = Math.max(victim.hitstop, 0.035);
        if (!meta.projectile) attacker.hitstop = Math.max(attacker.hitstop, 0.03);
        this.hitFreeze = Math.max(this.hitFreeze, 0.028);
        victim.vx += dirSign * 50;
        victim.comboCount = 0; victim.comboDamage = 0; victim.comboBy = -1; victim.comboTimer = 0;
        this.emit({
          type: 'hit', x: meta.x, y: meta.y, c: attacker.charId, by: attacker.id, dmg: dmg,
          heavy: dmg >= 12, dir: dirSign, armored: true, combo: 0,
          effect: hitEffect, theme: hitTheme,
          power: r2(hitPowerOf(dmg, hit.bkb || 0))
        });
        return true;
      }

      // ひるみ中だけでなく、コンボ猶予タイマーが残っていればコンボ継続扱い
      const wasCombo = victim.comboBy === attacker.id && (victim.hitstun > 0 || victim.comboTimer > 0);
      if (wasCombo) {
        victim.comboCount++;
        victim.comboDamage += dmg;
      } else {
        victim.comboCount = 1;
        victim.comboDamage = dmg;
        victim.comboBy = attacker.id;
      }
      // 最大コンボ記録（リザルト画面のスタッツ用）
      if (attacker !== victim) {
        if (victim.comboCount > (attacker.maxCombo || 0)) attacker.maxCombo = victim.comboCount;
        if (victim.comboDamage > (attacker.maxComboDamage || 0)) attacker.maxComboDamage = victim.comboDamage;
      }

      const weightFactor = 100 / victim.char.stats.weight;
      let kb = ((hit.bkb + victim.percent * hit.kbg) * weightFactor) * tune.kb;
      if (powerMul > 1) kb *= 1.08;
      if (feverAtk) kb *= FEVER.kbMul;
      if (noLaunch) kb = 0;
      else kb = Math.max(150, kb);
      let ang = hit.angle || 0;
      if (ang >= 0) ang = Math.min(KNOCKBACK.angleMax, ang + KNOCKBACK.angleLift);
      const rad = ang * Math.PI / 180;
      const dirX = dirSign;
      if (hit.hook && attacker && attacker !== victim) {
        // 引き寄せ（投げ縄・鎖など）：相手を自分のほうへ引き寄せる
        const toward = attacker.x >= victim.x ? 1 : -1;
        victim.vx = toward * hit.hook;
        victim.vy = -235;
        victim.grounded = false;
        victim.hitstun = clamp(0.3 + (hit.bkb || 0) * 0.0001, 0.3, 0.55) * COMBAT.hitstunScale;
      } else if (noLaunch) {
        // 吹っ飛ばしなし: その場で小さくひるむだけ
        victim.vx = 0; victim.vy = 0;
        if (victim.grounded) victim.y = STAGE.y;
        victim.hitstun = clamp(0.11, 0.2, 1.9) * COMBAT.hitstunScale;
      } else {
        victim.vx = dirX * Math.cos(rad) * kb;
        victim.vy = -Math.sin(rad) * kb;
        victim.grounded = false;
        victim.hitstun = clamp(0.11 + kb * 0.00095, 0.2, 1.9) * COMBAT.hitstunScale;
      }
      victim.state = 'hitstun'; victim.stateT = 0;
      victim.moveKey = null; victim.move = null; victim.hitGroups = {}; victim.moveSpIdx = 0;
      victim.comboTimer = victim.hitstun + COMBO.grace;
      victim.landLag = 0;

      if (hit.status) this.applyStatus(attacker, victim, hit.status);
      if (hit.status2) this.applyStatus(attacker, victim, hit.status2);

      const hs = Math.min(0.17, 0.045 + dmg * 0.0042);
      victim.hitstop = Math.max(victim.hitstop, hs);
      if (!meta.projectile) attacker.hitstop = Math.max(attacker.hitstop, hs * 0.62);

      // 全体ヒットストップ: 軽い技は短く、強打・高コンボほど長く溜める
      if (!noLaunch) {
        const freeze = (meta.projectile ? 0.018 : 0.028) +
          clamp((kb - 300) / 7000, 0, 0.05) +
          Math.min(0.025, Math.max(0, victim.comboCount - 1) * 0.004);
        this.hitFreeze = Math.max(this.hitFreeze, Math.min(0.085, freeze));
      }

      const comboN = victim.comboCount || 1;
      const comboDmg = Math.round(victim.comboDamage || 0);
      const comboPower = r2(comboPowerOf(comboN, victim.comboDamage || 0));
      this.emit({
        type: 'hit', x: meta.x, y: meta.y, c: attacker.charId, by: attacker.id, dmg: dmg,
        heavy: kb >= 900 || dmg >= 12, dir: dirSign, armored: false, kb: Math.round(kb),
        combo: comboN, comboDmg: comboDmg, comboPower: comboPower,
        effect: hitEffect, theme: hitTheme,
        power: r2(hitPowerOf(dmg, kb))
      });
      if (comboN === 3 || comboN === 5 || comboN === 8 || comboN === 12) {
        this.emit({ type: 'comboBig', n: comboN, by: attacker.id, c: victim.charId, dmg: comboDmg, comboPower: comboPower });
      }
      return true;
    }

    addHeat(f, amount) {
      if (!f || f.dead || !(amount > 0) || f.fever > 0) return;
      f.heat = Math.min(FEVER.threshold, (f.heat || 0) + amount);
      if (f.heat >= FEVER.threshold) this.startFever(f);
    }

    startFever(f) {
      if (!f || f.dead || f.fever > 0) return;
      f.heat = FEVER.threshold;
      f.fever = FEVER.duration;
      this.emit({
        type: 'fever', c: f.charId, by: f.id, x: f.x, y: f.y - 46, dur: FEVER.duration
      });
    }

    applyStatus(attacker, victim, status) {
      if (!victim || victim.dead || !status || !status.type) return;
      const s = victim.status;
      if (!s) return;
      let dur = status.dur != null ? status.dur : 1.0;
      // ティアが付与する状態異常は効果時間2倍
      if (attacker && attacker.charId === 'tia') dur *= 2;
      const type = status.type;
      if (type === 'burn') {
        s.burn = Math.max(s.burn, dur);
        s.burnDps = Math.max(s.burnDps || 0, status.dps || 2);
      } else if (type === 'poison') {
        s.poison = Math.max(s.poison, dur);
        s.poisonDps = Math.max(s.poisonDps || 0, status.dps || 1.5);
      } else if (type === 'freeze') {
        s.freeze = Math.max(s.freeze, dur);
        // 吹っ飛び中は氷結させてもノックバックを止めない
        if (victim.state !== 'hitstun') {
          victim.state = 'freeze'; victim.stateT = 0;
          victim.move = null; victim.moveKey = null; victim.hitGroups = {};
          victim.vx *= 0.2;
        }
      } else if (type === 'shock') {
        s.shock = Math.max(s.shock, dur);
        victim.hitstun = Math.max(victim.hitstun || 0, dur * 0.55);
        if (victim.state !== 'hitstun' && victim.state !== 'freeze') { victim.state = 'hitstun'; victim.stateT = 0; }
        victim.vx *= 0.55;
      } else if (type === 'slow') {
        s.slow = Math.max(s.slow, dur);
        victim.vx *= 0.7;
      } else if (type === 'root') {
        s.root = Math.max(s.root, dur);
      } else if (type === 'bleed') {
        s.bleed = Math.max(s.bleed, dur);
        s.bleedDps = Math.max(s.bleedDps || 0, status.dps || 1.6);
      } else if (type === 'curse') {
        s.curse = Math.max(s.curse, dur);
      } else if (type === 'confuse') {
        // 混乱は受けた側の混乱時間を半分にする
        s.confuse = Math.max(s.confuse, dur * 0.5);
        victim.vx *= 0.75;
      } else if (type === 'silence') {
        // 封印は全体的に効果時間75%へ短縮
        s.silence = Math.max(s.silence, dur * 0.75);
      } else if (type === 'mark') {
        s.mark = Math.max(s.mark, dur);
        // 時限爆弾: 爆発時のダメージ・吹っ飛ばしと、発生元の情報を保存
        s.markDmg = status.damage != null ? status.damage : (status.dmg != null ? status.dmg : MARK_BOMB.damage);
        s.markBkb = status.bkb != null ? status.bkb : MARK_BOMB.bkb;
        s.markKbg = status.kbg != null ? status.kbg : MARK_BOMB.kbg;
        s.markAngle = status.angle != null ? status.angle : MARK_BOMB.angle;
        s.markBy = attacker ? attacker.id : -1;
        s.markDir = attacker ? (victim.x >= attacker.x ? 1 : -1) : 1;
      }
      let effDur = dur;
      if (type === 'confuse') effDur = dur * 0.5;
      else if (type === 'silence') effDur = dur * 0.75;
      this.emit({ type: 'status', c: victim.charId, by: attacker ? attacker.id : -1, status: type, dur: effDur, x: victim.x, y: victim.y - 46 });
    }

    /* ---------------- 飛び道具 ---------------- */
    spawnProjectile(owner, spec) {
      const dirSign = owner.facing * (spec.dir || 1);
      const vrad = (spec.vAngle || 0) * Math.PI / 180;
      const speed = spec.speed || 0;
      const kind = spec.kind || 'fireball';
      let y = owner.y + (spec.oy != null ? spec.oy : -46);
      if (kind === 'shockwave') y = STAGE.y - 4;
      const sizeMul = spec.sizeMul || 1;
      const isBeam = !!spec.beam;
      const w = isBeam ? (spec.w || 620) : (spec.w || 32) * sizeMul;
      const h = isBeam ? (spec.h || 26) : (spec.h || 32) * sizeMul;
      const startX = isBeam
        ? owner.x + owner.facing * ((spec.ox != null ? spec.ox : 30) + w / 2)
        : owner.x + owner.facing * (spec.ox != null ? spec.ox : 40);
      const p = {
        id: this.nextProjId++, owner: owner.id, charId: owner.charId, kind: kind,
        x: startX, y: y,
        startX: owner.x, startY: y, baseY: y,
        vx: dirSign * Math.cos(vrad) * speed, vy: -Math.sin(vrad) * speed,
        w: w, h: h, w0: w, h0: h, gs: spec.gs != null ? spec.gs : 1,
        damage: spec.damage != null ? spec.damage : 5,
        angle: spec.angle != null ? spec.angle : 40,
        bkb: spec.bkb != null ? spec.bkb : 290,
        kbg: spec.kbg != null ? spec.kbg : 3.2,
        noLaunch: !!spec.noLaunch,
        noFlinch: !!spec.noFlinch,
        beam: isBeam, stick: !!spec.stick, stuck: false,
        hook: spec.hook || 0, lifesteal: spec.lifesteal || 0,
        blast: spec.blast || null, blasted: false,
        tag: owner.attackTag || 'normal',
        life: spec.life || 1.0, t: 0, gravity: spec.gravity || 0,
        wobble: spec.wobble || 0, dirSign: dirSign,
        hitSet: {}, pierce: !!spec.pierce, hitAll: !!spec.hitAll,
        status: spec.status || null, status2: spec.status2 || null,
        homing: spec.homing || 0,
        pull: spec.pull || 0, pullRange: spec.pullRange || 240,
        rehit: spec.rehit || 0, lastRehit: 0,
        boomDelay: spec.boomDelay || 0.4, boomTime: spec.boomTime || 1.0,
        boomDecel: spec.boomDecel || 420, returning: !!spec.returning,
        waveAmp: spec.waveAmp || 0, waveFreq: spec.waveFreq || 8,
        accel: spec.accel || 0, maxSpeed: spec.maxSpeed || 1400,
        bounce: spec.bounce || 0, bounceDamp: spec.bounceDamp || 0.62,
        growRate: spec.grow || 0, growMax: spec.growMax || 2.4,
        split: spec.split || 0, splitKind: spec.splitKind || '',
        splitSpread: spec.splitSpread != null ? spec.splitSpread : 0.55,
        splitSpeed: spec.splitSpeed || 380, splitLife: spec.splitLife || 0.42,
        splitJitter: spec.splitJitter || 0, splitSpeedVar: spec.splitSpeedVar || 0,
        splitLift: spec.splitLift != null ? spec.splitLift : 40,
        splitUp: spec.splitUp || 0,
        splitRoam: !!spec.splitRoam,
        splitIgnoreT: spec.splitIgnoreT || 0, splitSpawnDist: spec.splitSpawnDist || 0,
        splitDone: false,
        blinkInt: spec.blinkInt || 0, blinkDist: spec.blinkDist || 60, blinkCount: 0,
        timeStopAt: spec.timeStopAt != null ? spec.timeStopAt : 0,
        timeStopDur: spec.timeStopDur || 0,
        linger: spec.linger || 0,
        pulseAmp: spec.pulseAmp || 0, pulseFreq: spec.pulseFreq || 8,
        erraticAmp: spec.erraticAmp || 0, erraticFreq: spec.erraticFreq || 8,
        dropInt: spec.dropInt || 0, dropCount: spec.dropCount || 0, dropKind: spec.dropKind || 'raindrop',
        dropDone: 0, nextDrop: spec.dropInt || 0,
        reversed: false, dead: false, phase: Math.random() * 6.28
      };
      this.projectiles.push(p);
      this.emit({ type: 'projSpawn', c: owner.charId, kind: kind, x: p.x, y: p.y });
      return p;
    }

    spawnChild(parent, spec) {
      const w = spec.w || 20, h = spec.h || 20;
      const p = {
        id: this.nextProjId++, owner: parent.owner, charId: parent.charId,
        kind: spec.kind || parent.kind,
        x: spec.x, y: spec.y, baseY: spec.y, startX: parent.startX, startY: spec.y,
        vx: spec.vx || 0, vy: spec.vy || 0,
        w: w, h: h, w0: w, h0: h, gs: 1,
        damage: spec.damage != null ? spec.damage : parent.damage,
        angle: spec.angle != null ? spec.angle : parent.angle,
        bkb: spec.bkb != null ? spec.bkb : parent.bkb,
        kbg: spec.kbg != null ? spec.kbg : parent.kbg,
        noLaunch: spec.noLaunch != null ? spec.noLaunch : parent.noLaunch,
        beam: false, stick: false, stuck: false,
        hook: spec.hook || 0, lifesteal: spec.lifesteal || 0,
        blast: spec.blast || null, blasted: false,
        tag: parent.tag, life: spec.life != null ? spec.life : 0.6, t: 0,
        ignoreId: spec.ignoreId != null ? spec.ignoreId : -1,
        ignoreT: spec.ignoreT || 0,
        roam: !!spec.roam, roamSpeed: spec.roamSpeed || 0,
        gravity: spec.gravity || 0, wobble: 0,
        dirSign: spec.dirSign != null ? spec.dirSign : parent.dirSign,
        hitSet: {}, pierce: !!spec.pierce, hitAll: false,
        status: spec.status !== undefined ? spec.status : parent.status,
        status2: spec.status2 !== undefined ? spec.status2 : (parent.status2 || null),
        homing: spec.homing || 0, pull: 0, pullRange: 0,
        rehit: spec.rehit || 0, lastRehit: 0,
        boomDelay: 0.4, boomTime: 1.0, boomDecel: 420, returning: false,
        waveAmp: spec.waveAmp || 0, waveFreq: spec.waveFreq || 8,
        accel: 0, maxSpeed: 1400, bounce: 0, bounceDamp: 0.62, growRate: 0,
        split: 0, splitDone: true, blinkInt: 0, blinkDist: 0, blinkCount: 0,
        timeStopAt: 0, timeStopDur: 0, linger: 0,
        pulseAmp: 0, pulseFreq: 8, erraticAmp: 0, erraticFreq: 8,
        dropInt: 0, dropCount: 0, dropDone: 0, nextDrop: 0,
        reversed: false, dead: false, phase: Math.random() * 6.28
      };
      this.projectiles.push(p);
      return p;
    }

    spawnSplit(parent, x, y, victimId) {
      const n = parent.split;
      const kind = parent.splitKind || parent.kind;
      const baseVx = parent.vx || parent.dirSign * 360;
      const baseAng = Math.atan2(parent.vy || 0, baseVx);
      const sp = parent.splitSpeed || 380;
      const baseSpread = parent.splitSpread != null ? parent.splitSpread : 0.55;
      const jitter = parent.splitJitter || 0;
      const speedVar = parent.splitSpeedVar || 0;
      const childLife = parent.splitLife != null ? parent.splitLife : 0.42;
      const lift = parent.splitLift != null ? parent.splitLift : 40;
      const upFan = parent.splitUp || 0;
      const ignT = parent.splitIgnoreT || 0;
      const spawnDist = parent.splitSpawnDist || 0;
      const ignId = victimId != null ? victimId : -1;
      for (let i = 0; i < n; i++) {
        const seed = (parent.id || 0) * 12.9898 + (parent.phase || 0) * 3.7 + i * 78.233;
        const jit = jitter ? Math.sin(seed) * jitter : 0;
        let off;
        if (upFan > 0 && n > 1) {
          // 前方向を基準に、水平〜真上へ扇状に広がる（左右どちらの向きでも上方向へ）
          off = -parent.dirSign * (upFan * (i / (n - 1))) + jit;
        } else {
          off = (n === 1 ? 0 : (i - (n - 1) / 2) * baseSpread) + jit;
        }
        const ang = baseAng + off;
        const spd = sp * (speedVar ? 1 + Math.sin(seed * 1.618 + 1.3) * speedVar : 1);
        const sx = x + Math.cos(ang) * spawnDist;
        const sy = y + Math.sin(ang) * spawnDist;
        this.spawnChild(parent, {
          kind: kind, x: sx, y: sy,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - lift,
          w: Math.max(14, parent.w * 0.52), h: Math.max(14, parent.h * 0.52),
          damage: Math.max(1, Math.round(parent.damage * 0.5 * 100) / 100),
          bkb: parent.bkb * 0.5, kbg: parent.kbg * 0.5,
          angle: parent.angle, life: childLife, status: parent.status, status2: parent.status2,
          ignoreId: ignId, ignoreT: ignT, pierce: !!parent.splitRoam,
          roam: !!parent.splitRoam, roamSpeed: spd
        });
      }
      this.emit({ type: 'projSplit', c: parent.charId, kind: kind, x: x, y: y });
    }

    spawnDrop(parent) {
      const kind = parent.dropKind || 'raindrop';
      this.spawnChild(parent, {
        kind: kind, x: parent.x, y: parent.y + 10,
        vx: parent.vx * 0.15 + (Math.random() - 0.5) * 30,
        vy: 240, w: 18, h: 26,
        damage: Math.max(1, Math.round(parent.damage * 0.5 * 100) / 100),
        bkb: parent.bkb * 0.5, kbg: parent.kbg * 0.5,
        angle: 58, life: 0.95, status: parent.status, status2: parent.status2,
        pierce: !!parent.pierce,
        gravity: 240, dirSign: parent.dirSign
      });
    }

    spawnBlast(parent) {
      const b = parent.blast || {};
      const child = this.spawnChild(parent, {
        kind: b.kind || 'burst', x: parent.x, y: parent.y,
        vx: 0, vy: 0, w: b.w || 130, h: b.h || 110,
        damage: Math.round((parent.damage || 4) * (b.damageMul || 1.4) * 100) / 100,
        bkb: (parent.bkb || 290) * 1.4, kbg: (parent.kbg || 3.2) * 1.3,
        angle: parent.angle, life: b.life || 0.16,
        pierce: true, status: parent.status, status2: parent.status2,
        dirSign: parent.dirSign
      });
      child.hitAll = true;
      this.emit({
        type: 'projBlast', c: parent.charId, kind: child.kind, x: parent.x, y: parent.y,
        power: r2(hitPowerOf(child.damage, child.bkb))
      });
      return child;
    }

    updateProjectiles(dt, inputs) {
      const count = this.projectiles.length;
      for (let i = 0; i < count; i++) {
        const p = this.projectiles[i];
        if (p.dead) continue;
        p.t += dt;
        const owner = this.fighters[p.owner];

        // 再ヒット（毒霧・多段気弾など）
        if (p.rehit && p.t - (p.lastRehit || 0) >= p.rehit) {
          p.lastRehit = p.t;
          p.hitSet = {};
        }
        // 影渡り（一定間隔で前方へワープ）
        if (p.blinkInt > 0) {
          const n = Math.floor(p.t / p.blinkInt);
          if (n > p.blinkCount) {
            p.blinkCount = n;
            p.x += p.dirSign * p.blinkDist;
            p.hitSet = {};
            this.emit({ type: 'projBlink', c: p.charId, kind: p.kind, x: p.x, y: p.y });
          }
        }
        // 雨粒を落とす和傘
        if (p.dropInt > 0 && p.dropDone < p.dropCount && p.t >= p.nextDrop) {
          p.nextDrop += p.dropInt;
          p.dropDone++;
          this.spawnDrop(p);
        }
        // 引力（重力球など）
        if (p.pull) {
          const target = this.other(owner);
          if (target && !target.dead) {
            const dx = p.x - target.x, dy = p.y - (target.y - 46);
            const d = Math.hypot(dx, dy) || 1;
            if (d < p.pullRange) {
              const force = p.pull * (1 - d / p.pullRange);
              target.vx += dx / d * force * dt;
              target.vy += dy / d * force * dt * 0.55;
            }
          }
        }

        const frozenTime = p.timeStopDur > 0 && p.t >= p.timeStopAt && p.t < p.timeStopAt + p.timeStopDur;
        if (!frozenTime) {
          // ホーミング（音弾・人形など）
          if (p.homing) {
            const target = this.other(owner);
            if (target && !target.dead) {
              const tx = target.x, ty = target.y - 46;
              const dx = tx - p.x, dy = ty - p.y;
              const d = Math.hypot(dx, dy) || 1;
              const sp = Math.hypot(p.vx, p.vy) || 320;
              let ax = dx / d, ay = dy / d;
              if (p.erraticAmp) {
                const wa = Math.sin(p.t * p.erraticFreq) * p.erraticAmp;
                const cs = Math.cos(wa), sn = Math.sin(wa);
                const rx = ax * cs - ay * sn, ry = ax * sn + ay * cs;
                ax = rx; ay = ry;
              }
              p.vx = approach(p.vx, ax * sp, p.homing * dt);
              p.vy = approach(p.vy, ay * sp, p.homing * dt);
            }
          }

          // 飛び道具の移動
          if (p.beam) {
            // レーザーなどの固定ビームは移動しない
          } else if (p.stuck) {
            // 地面に張り付いた地雷・骨はそのまま待機
          } else if (p.roam) {
            // 分裂したスライムなど、ステージ上を自由に飛び回る弾
            const rs = p.phase || 0;
            const baseSpd = p.roamSpeed || Math.hypot(p.vx, p.vy) || 420;
            let ang = Math.atan2(p.vy, p.vx);
            ang += (Math.sin(p.t * 2.7 + rs * 1.9) * 1.8 + Math.sin(p.t * 4.9 + rs * 3.3) * 0.7) * dt;
            const spd = baseSpd * (0.82 + 0.18 * Math.sin(p.t * 2.2 + rs * 1.3));
            p.vx = Math.cos(ang) * spd;
            p.vy = Math.sin(ang) * spd;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            const bx1 = STAGE.x1 + 20, bx2 = STAGE.x2 - 20;
            const by1 = 96, by2 = STAGE.y - p.h * 0.5 - 2;
            if (p.x < bx1) { p.x = bx1; p.vx = Math.abs(p.vx); }
            else if (p.x > bx2) { p.x = bx2; p.vx = -Math.abs(p.vx); }
            if (p.y < by1) { p.y = by1; p.vy = Math.abs(p.vy); }
            else if (p.y > by2) { p.y = by2; p.vy = -Math.abs(p.vy); }
            p.baseY = p.y;
          } else if (p.kind === 'boomerang' || p.returning) {
            if (!p.reversed) {
              p.vx = approach(p.vx, 0, p.boomDecel * dt);
              p.vy = approach(p.vy, 0, p.boomDecel * dt);
              if (p.t >= p.boomDelay) { p.reversed = true; p.hitSet = {}; }
            }
            if (p.reversed && owner && !owner.dead) {
              const tx = owner.x, ty = owner.y - 44;
              const dx = tx - p.x, dy = ty - p.y;
              const d = Math.hypot(dx, dy) || 1;
              const sp = 640;
              p.vx = dx / d * sp; p.vy = dy / d * sp;
              if (d < 46 && p.t > p.boomDelay + 0.12) { p.dead = true; continue; }
            } else if (p.reversed) {
              p.vx = approach(p.vx, 0, 880 * dt);
              p.vy = approach(p.vy, 0, 880 * dt);
            }
            p.x += p.vx * dt; p.y += p.vy * dt;
          } else if (p.kind === 'shockwave') {
            // 地面を進む衝撃波
            p.x += p.vx * dt;
            p.y = STAGE.y - 4;
            if (p.x < STAGE.x1 - 80 || p.x > STAGE.x2 + 80) p.dead = true;
          } else {
            const stopped = p.linger > 0 && p.t >= p.linger;
            if (stopped) {
              p.vx = 0; p.vy = 0;
            } else {
              if (p.gravity) p.vy += p.gravity * dt;
              if (p.accel) {
                p.vx += p.dirSign * p.accel * dt;
                if (Math.abs(p.vx) > p.maxSpeed) p.vx = p.dirSign * p.maxSpeed;
              }
            }
            const pf = p.pulseAmp > 0
              ? Math.max(0.1, 1 - p.pulseAmp * (0.5 + 0.5 * Math.sin(p.t * p.pulseFreq))) : 1;
            if (p.waveAmp > 0) {
              p.x += p.vx * dt * pf;
              p.baseY += p.vy * dt * pf;
              p.y = p.baseY + Math.sin(p.t * p.waveFreq) * p.waveAmp;
            } else {
              p.x += p.vx * dt * pf;
              p.y += p.vy * dt * pf;
            }
            // 床での接地・バウンド
            if (p.y + p.h * 0.5 >= STAGE.y && p.vy >= 0) {
              if (p.stick) {
                p.y = STAGE.y - p.h * 0.5;
                p.vy = 0; p.vx = 0; p.gravity = 0; p.stuck = true;
                this.emit({ type: 'projStick', c: p.charId, kind: p.kind, x: p.x, y: p.y });
              } else if (!stopped && p.vy > 0) {
                if (p.bounce > 0) {
                  p.y = STAGE.y - p.h * 0.5;
                  p.vy = -p.vy * p.bounceDamp;
                  p.bounce--;
                  p.hitSet = {};
                  this.emit({ type: 'projBounce', c: p.charId, kind: p.kind, x: p.x, y: STAGE.y });
                } else if (p.gravity > 0) {
                  if (p.kind === 'arrow') {
                    // 矢は地面に落ちても消えず、地面に沿って飛び続ける
                    p.y = STAGE.y - p.h * 0.5;
                    p.vy = 0;
                    p.gravity = 0;
                  } else {
                    if (p.blast && !p.blasted) { p.blasted = true; this.spawnBlast(p); }
                    p.dead = true;
                  }
                }
              }
            }
          }
          // 成長する弾
          if (p.growRate > 0) {
            const gm = p.growMax || 2.4;
            p.w = Math.min(p.w0 * gm, p.w + p.growRate * dt);
            p.h = Math.min(p.h0 * gm, p.h + p.growRate * dt);
            p.gs = p.w / p.w0;
          }
        }
        if (p.t >= p.life) {
          if (p.blast && !p.blasted) { p.blasted = true; this.spawnBlast(p); }
          p.dead = true; continue;
        }

        // 命中判定
        for (let vi = 0; vi < this.fighters.length; vi++) {
          const v = this.fighters[vi];
          if (v.id === p.owner || v.dead || v.invuln > 0) continue;
          if (p.hitSet[v.id]) continue;
          // 分裂直後は元の相手に当たらず、弾が広がってから判定する
          if (p.ignoreId === v.id && p.t < p.ignoreT) continue;
          const cx = p.x;
          const cy = p.kind === 'shockwave' ? p.y - p.h * 0.42 : p.y;
          const hw = v.char.stats.hurtW, hh = v.char.stats.hurtH;
          const overlap = Math.abs(cx - v.x) <= (p.w / 2 + hw / 2) && Math.abs(cy - (v.y - hh / 2)) <= (p.h / 2 + hh / 2);
          if (!overlap) continue;
          let launchDir = p.dirSign;
          if ((p.kind === 'boomerang' || p.returning) && p.reversed) launchDir = (v.x >= p.x ? 1 : -1);
          if (p.kind === 'burst') launchDir = (v.x >= p.x ? 1 : -1);
          const att = owner || this.fighters[p.owner];
          const ok = this.applyHit(att, v, p, {
            dirSign: launchDir, x: cx, y: cy, projectile: true
          });
          if (ok) {
            p.hitSet[v.id] = true;
            if (p.blast && !p.blasted && !p.beam) {
              p.blasted = true;
              this.spawnBlast(p);
            }
            if (p.split > 0 && !p.splitDone) {
              p.splitDone = true;
              this.spawnSplit(p, cx, cy, v.id);
            }
            if (p.rehit > 0) p.lastRehit = p.t;
            if (!(p.pierce || p.hitAll)) { p.dead = true; break; }
          }
        }
      }
      this.projectiles = this.projectiles.filter(p => !p.dead);
    }

    /* ---------------- ドロップアイテム ---------------- */
    applyItem(f, kind) {
      if (kind === 'heal') {
        f.percent = Math.max(0, f.percent - ITEM.heal);
      } else if (kind === 'star') {
        f.star = ITEM.starTime;
      } else if (kind === 'speed') {
        f.haste = ITEM.hasteTime;
      } else if (kind === 'power') {
        f.power = ITEM.powerTime;
      }
    }

    pickItemX() {
      const span = (STAGE.x2 - STAGE.x1) - 170;
      return STAGE.x1 + 85 + Math.random() * Math.max(1, span);
    }

    updateItems(dt) {
      // アイテムなしのルールでは降らせない
      if (!this.settings.items) return;
      // 一定間隔で最大 ITEM.max 個まで降らせる
      this.itemTimer += dt;
      // 降下前に光のビーコンで予告する
      if (!this.itemWarned && this.itemTimer >= this.nextItemAt - ITEM.warnLead && this.items.length < ITEM.max) {
        this.itemWarned = true;
        // 枠が空くのを待っていた場合も、ここから必ず予告時間を確保してから降らせる
        if (this.itemTimer > this.nextItemAt - ITEM.warnLead) this.itemTimer = this.nextItemAt - ITEM.warnLead;
        if (this.nextItemX == null) this.nextItemX = this.pickItemX();
        this.emit({ type: 'itemWarn', x: this.nextItemX, y: -30 });
      }
      if (this.itemTimer >= this.nextItemAt && this.items.length < ITEM.max) {
        this.itemTimer = 0;
        this.itemWarned = false;
        this.nextItemAt = ITEM.intervalMin + Math.random() * (ITEM.intervalMax - ITEM.intervalMin);
        const kind = ITEM_KINDS[Math.floor(Math.random() * ITEM_KINDS.length)];
        const x = this.nextItemX != null ? this.nextItemX : this.pickItemX();
        this.nextItemX = null;
        const it = {
          id: this.nextItemId++, kind: kind,
          x: x,
          y: -36, vy: 0, landed: false, dead: false,
          age: 0, phase: Math.random() * 6.28
        };
        this.items.push(it);
        this.emit({ type: 'itemSpawn', id: it.id, kind: it.kind, x: it.x, y: it.y });
      }

      for (let i = 0; i < this.items.length; i++) {
        const it = this.items[i];
        if (it.dead) continue;
        it.age += dt;
        if (!it.landed) {
          it.vy = Math.min(ITEM.maxFall, it.vy + ITEM.fallGravity * dt);
          it.y += it.vy * dt;
          if (it.y >= STAGE.y - 28) {
            if (it.x >= STAGE.x1 - 4 && it.x <= STAGE.x2 + 4) {
              it.x = clamp(it.x, STAGE.x1 + 26, STAGE.x2 - 26);
              it.y = STAGE.y - 28; it.vy = 0; it.landed = true;
              this.emit({ type: 'itemLand', id: it.id, kind: it.kind, x: it.x, y: it.y });
            } else if (it.y > STAGE.y + 140) {
              it.dead = true;
              this.emit({ type: 'itemGone', id: it.id, kind: it.kind, x: it.x, y: it.y, reason: 'fall' });
              continue;
            }
          }
        }
        // 取得判定（キャラの体に触れたら入手）
        for (let j = 0; j < this.fighters.length; j++) {
          const f = this.fighters[j];
          if (f.dead) continue;
          const h = f.char.stats.height;
          const dx = Math.abs(f.x - it.x);
          const dy = Math.abs((f.y - h * 0.45) - (it.y - 4));
          const reach = 42 + f.char.stats.hurtW * 0.22;
          if (dx <= reach && dy <= 58 + h * 0.22) {
            this.applyItem(f, it.kind);
            it.dead = true;
            const info = ITEM_INFO[it.kind] || ITEM_INFO.heal;
            this.emit({
              type: 'itemPickup', id: it.id, kind: it.kind, by: f.id, c: f.charId,
              x: it.x, y: it.y, label: info.label, color: info.color
            });
            break;
          }
        }
        if (it.dead) continue;
        // 寿命切れ（点滅して消える）
        if (it.age >= ITEM.lifetime) {
          it.dead = true;
          this.emit({ type: 'itemGone', id: it.id, kind: it.kind, x: it.x, y: it.y, reason: 'expire' });
        }
      }
      this.items = this.items.filter(it => !it.dead);
    }

    /* ---------------- 演出（ホスト・ゲスト共通） ---------------- */
    handleEvents(events) {
      if (!events || !events.length) return;
      for (let i = 0; i < events.length; i++) {
        const ev = events[i];
        if (ev.type === 'hit') {
          // 技の強さ: 弱い技は控えめ、大ダメージ・大ふっとばしの技ほど演出が大きくなる
          const power = ev.power != null ? clamp(ev.power, 0.15, 1.15) : hitPowerOf(ev.dmg, ev.kb || 0);
          this.shake = Math.max(this.shake, (ev.heavy ? 8 : 3) + power * 7);
          if (ev.heavy) this.flash = Math.max(this.flash, 0.035 + power * 0.11);
          else if (power >= 0.72) this.flash = Math.max(this.flash, (power - 0.6) * 0.12);
          const ch = SS.CHAR_BY_ID[ev.c];
          const col = ev.armored ? '#ffe36e' : (ch ? ch.colors.glow : '#ffffff');
          const theme = ev.theme || (ch ? ch.theme : '');
          this.spawnHitFx(ev.x, ev.y, col, ev.dmg, ev.dir, ev.heavy, ev.armored, ev.effect || 'slash', theme, power);
          if (ev.heavy && !ev.armored) {
            this.vfx.push({
              type: 'ring', x: ev.x, y: ev.y, color: '#fff3c4', t: 0,
              dur: 0.24 + power * 0.1, r0: 14 + power * 4, r1: 48 + power * 52
            });
          }
          // 強打・コンボ中は放射状のインパクトラインを足して手応えを強調
          if (!ev.armored && (ev.heavy || ev.dmg >= 9 || ev.combo >= 4 || power >= 0.8)) {
            this.vfx.push({
              type: 'impact', x: ev.x, y: ev.y, color: col, dir: ev.dir || 1,
              big: !!ev.heavy, scale: power, t: 0, dur: 0.16 + power * 0.16
            });
          }
          // コンボの強さ: 連撃数と累積ダメージに応じてテロップ・粒子・波紋・揺れを強める
          const comboN = ev.combo || 0;
          const comboDmg = ev.comboDmg != null ? ev.comboDmg : (ev.dmg || 0);
          const comboPw = ev.comboPower != null ? clamp(ev.comboPower, 0.15, 1.15) : comboPowerOf(comboN, comboDmg);
          if (comboN >= 2) {
            this.vfx.push({
              type: 'combo', x: ev.x, y: ev.y - 72 - Math.min(26, (comboN - 2) * 5), n: comboN, dmg: comboDmg,
              power: comboPw, color: col, t: 0, dur: 0.5 + comboPw * 0.36
            });
            const tf = THEME_FX[theme] || DEFAULT_THEME_FX;
            const cpN = Math.max(2, Math.round(2 + comboPw * 7));
            for (let ci = 0; ci < cpN; ci++) {
              const ca = Math.random() * Math.PI * 2;
              const csp = (60 + Math.random() * 130) * (0.65 + comboPw * 0.65);
              this.particles.push({
                x: ev.x, y: ev.y, vx: Math.cos(ca) * csp, vy: Math.sin(ca) * csp - 30,
                life: (0.24 + Math.random() * 0.24) * (0.75 + comboPw * 0.45),
                maxLife: 0.55 * (0.8 + comboPw * 0.38),
                size: (2 + Math.random() * 2.6) * (0.7 + comboPw * 0.5),
                color: ci % 3 === 0 ? '#ffffff' : col,
                gravity: -40, shape: ci % 4 === 0 ? 'spark' : (ci % 2 ? tf.a : tf.b),
                rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12
              });
            }
            if (comboPw >= 0.55) {
              this.vfx.push({
                type: 'ring', x: ev.x, y: ev.y, color: col, t: 0,
                dur: 0.22 + comboPw * 0.14, r0: 10 + comboPw * 6, r1: 44 + comboPw * 58
              });
              this.shake = Math.max(this.shake, comboPw * 7);
            }
            if (comboPw >= 0.72) this.flash = Math.max(this.flash, (comboPw - 0.55) * 0.14);
          }
          // コンボの節目は画面全体で盛り上げる（強さに応じて規模と時間が伸びる）
          if (comboN === 3 || comboN === 5 || comboN === 8 || comboN === 12) {
            this.vfx.push({
              type: 'comboBig', n: comboN, dmg: comboDmg, power: comboPw, color: col, t: 0,
              dur: 0.86 + comboPw * 0.38
            });
            this.flash = Math.max(this.flash, 0.04 + comboPw * 0.1);
            this.shake = Math.max(this.shake, 5 + comboPw * 7);
            this.vfx.push({
              type: 'ring', x: W * 0.5, y: 218, color: col, t: 0,
              dur: 0.3 + comboPw * 0.18, r0: 26 + comboPw * 12, r1: 130 + comboPw * 130
            });
            const bN = Math.round(6 + comboPw * 10);
            for (let bi = 0; bi < bN; bi++) {
              const ba = Math.random() * Math.PI * 2;
              const bsp = (90 + Math.random() * 190) * (0.6 + comboPw * 0.7);
              this.particles.push({
                x: W * 0.5, y: 218, vx: Math.cos(ba) * bsp, vy: Math.sin(ba) * bsp * 0.6 - 40,
                life: 0.36 + Math.random() * 0.36, maxLife: 0.72,
                size: (2.4 + Math.random() * 3.4) * (0.7 + comboPw * 0.5),
                color: bi % 3 === 0 ? '#ffffff' : (bi % 2 ? col : '#ffe36e'),
                gravity: 120, shape: bi % 4 === 0 ? 'star' : (bi % 2 ? 'spark' : 'confetti'),
                rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10
              });
            }
          }
        } else if (ev.type === 'projBlast') {
          const ch = SS.CHAR_BY_ID[ev.c];
          const col = ch ? ch.colors.glow : '#ffd166';
          const tf = (ch && THEME_FX[ch.theme]) || DEFAULT_THEME_FX;
          const power = ev.power != null ? clamp(ev.power, 0.15, 1.15) : 0.55;
          const blastN = Math.round(6 + power * 8);
          this.shake = Math.max(this.shake, 4 + power * 5);
          this.vfx.push({
            type: 'ring', x: ev.x, y: ev.y, color: col, t: 0,
            dur: 0.24 + power * 0.1, r0: 14 + power * 6, r1: 70 + power * 72
          });
          for (let k = 0; k < blastN; k++) {
            const a = Math.random() * Math.PI * 2, sp = (60 + Math.random() * 250) * (0.7 + power * 0.45);
            this.particles.push({
              x: ev.x, y: ev.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
              life: (0.24 + Math.random() * 0.34) * (0.8 + power * 0.35),
              maxLife: 0.65, size: (2.5 + Math.random() * 4.5) * (0.8 + power * 0.35),
              color: k % 2 ? col : '#fff3c4',
              gravity: tf.fx === 'puff' ? 90 : (tf.fx === 'shock' ? 380 : 220),
              shape: k % 4 === 0 ? 'spark' : (k % 2 ? tf.a : tf.b),
              rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10
            });
          }
        } else if (ev.type === 'ko') {
          this.flash = Math.max(this.flash, 0.55);
          this.shake = Math.max(this.shake, 20);
          const col = SS.CHAR_BY_ID[ev.c] ? SS.CHAR_BY_ID[ev.c].colors.main : '#ff5c8a';
          this.vfx.push({ type: 'ko', x: ev.x, y: ev.y, side: ev.side, color: col, t: 0, dur: 0.95 });
          this.vfx.push({
            type: 'koBanner', x: ev.x, y: ev.y, side: ev.side, color: col,
            charId: ev.c, eliminated: !!ev.eliminated, stocks: ev.stocks,
            t: 0, dur: 1.4
          });
          for (let k = 0; k < 26; k++) {
            const a = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 380;
            this.particles.push({
              x: ev.x, y: ev.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
              life: 0.6 + Math.random() * 0.5, maxLife: 1.1, size: 3 + Math.random() * 6,
              color: k % 3 === 0 ? '#fff5c2' : col, gravity: 380, shape: k % 2 ? 'star' : 'circle',
              rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12
            });
          }
          // 撃墜を祝う紙吹雪
          const CONF = ['#ffe36e', '#ff7a9c', '#6fe3ff', '#b6a6ff', '#ffffff'];
          for (let k = 0; k < 22; k++) {
            const a = Math.random() * Math.PI * 2, sp = 80 + Math.random() * 300;
            this.particles.push({
              x: ev.x + (Math.random() - 0.5) * 60, y: ev.y + (Math.random() - 0.5) * 40,
              vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120,
              life: 1.0 + Math.random() * 0.7, maxLife: 1.7, size: 3.5 + Math.random() * 3.5,
              color: CONF[k % CONF.length], gravity: 250, shape: 'confetti',
              rot: Math.random() * 6, vr: (Math.random() - 0.5) * 18
            });
          }
        } else if (ev.type === 'djump') {
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y - 6, color: SS.CHAR_BY_ID[ev.c].colors.glow, t: 0, dur: 0.36, r0: 16, r1: 62 });
          this.spawnDust(ev.x, ev.y, 6, SS.CHAR_BY_ID[ev.c].colors.light, 1);
        } else if (ev.type === 'land' && !ev.quiet) {
          this.spawnDust(ev.x, ev.y, ev.lag > 0.1 ? 8 : 4, '#fff2df', ev.lag > 0.1 ? 1.2 : 0.7);
        } else if (ev.type === 'teleport') {
          const col = SS.CHAR_BY_ID[ev.c].colors.glow;
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y - 44, color: col, t: 0, dur: 0.35, r0: 10, r1: 66 });
          this.vfx.push({ type: 'ring', x: ev.nx, y: ev.y - 44, color: col, t: 0, dur: 0.35, r0: 10, r1: 66 });
        } else if (ev.type === 'markBomb') {
          // マークの時限爆弾: 赤い爆発リングと火花
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y, color: '#ff5f7d', t: 0, dur: 0.55, r0: 14, r1: 130 });
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y, color: '#ffd166', t: 0, dur: 0.38, r0: 8, r1: 86 });
          for (let k = 0; k < 16; k++) {
            const a = Math.random() * Math.PI * 2, sp = 140 + Math.random() * 320;
            this.particles.push({
              x: ev.x, y: ev.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
              life: 0.35 + Math.random() * 0.3, maxLife: 0.65, size: 2.5 + Math.random() * 4,
              color: k % 3 === 0 ? '#ffd166' : '#ff5f7d', gravity: 360, shape: k % 2 ? 'star' : 'circle',
              rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12
            });
          }
        } else if (ev.type === 'lunge' && ev.air) {
          for (let k = 0; k < 4; k++) this.spawnSpeedLine(ev.x, ev.y - 40, SS.CHAR_BY_ID[ev.c].colors.glow);
        } else if (ev.type === 'cast') {
          // 技の発動: キャラの属性に合わせた小さなリングと光粒
          const ch = SS.CHAR_BY_ID[ev.c];
          if (ch) {
            const col = ch.colors.glow || ch.colors.main;
            const tf = THEME_FX[ch.theme] || DEFAULT_THEME_FX;
            const cy = (ev.y != null ? ev.y : 0) - 46;
            this.vfx.push({ type: 'ring', x: ev.x, y: cy, color: col, t: 0, dur: 0.26, r0: 8, r1: 46 });
            for (let k = 0; k < 4; k++) {
              const a = Math.random() * Math.PI * 2, sp = 50 + Math.random() * 90;
              this.particles.push({
                x: ev.x, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50,
                life: 0.2 + Math.random() * 0.22, maxLife: 0.46, size: 2.5 + Math.random() * 2.5,
                color: k % 2 ? col : '#ffffff', gravity: tf.fx === 'puff' ? 30 : 60,
                shape: k % 2 ? tf.a : tf.b, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10
              });
            }
          }
        } else if (ev.type === 'slam') {
          // 叩きつけ技: 接地の衝撃波と土煙
          const ch = SS.CHAR_BY_ID[ev.c];
          if (ch) {
            const col = ch.colors.glow || ch.colors.main;
            this.vfx.push({ type: 'ring', x: ev.x, y: ev.y, color: col, t: 0, dur: 0.34, r0: 14, r1: 96 });
            this.spawnDust(ev.x, ev.y, 6, col, 1.0);
            this.shake = Math.max(this.shake, 5);
          }
        } else if (ev.type === 'projSpawn') {
          // 弾の発射: 発射点にキャラ属性の光輪と光粒を添える
          const ch = SS.CHAR_BY_ID[ev.c];
          if (ch) {
            const col = ch.colors.glow || ch.colors.main;
            const tf = THEME_FX[ch.theme] || DEFAULT_THEME_FX;
            this.vfx.push({ type: 'ring', x: ev.x, y: ev.y, color: col, t: 0, dur: 0.22, r0: 6, r1: 30 });
            for (let k = 0; k < 3; k++) {
              const a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 70;
              this.particles.push({
                x: ev.x, y: ev.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20,
                life: 0.18 + Math.random() * 0.16, maxLife: 0.36, size: 2 + Math.random() * 2.5,
                color: k === 0 ? '#ffffff' : col, gravity: 30, shape: k % 2 ? tf.a : tf.b,
                rot: Math.random() * 6, vr: (Math.random() - 0.5) * 8
              });
            }
          }
        } else if (ev.type === 'clash') {
          // 攻撃同士のクラッシュ: 白金色の閃光と衝撃波
          const c1 = SS.CHAR_BY_ID[ev.c] ? SS.CHAR_BY_ID[ev.c].colors.glow : '#ffe36e';
          const c2 = SS.CHAR_BY_ID[ev.c2] ? SS.CHAR_BY_ID[ev.c2].colors.glow : '#9df3ff';
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y, color: '#ffffff', t: 0, dur: 0.34, r0: 12, r1: 112 });
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y, color: c1, t: 0, dur: 0.44, r0: 8, r1: 84 });
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y, color: c2, t: 0, dur: 0.5, r0: 6, r1: 62 });
          this.vfx.push({ type: 'clash', x: ev.x, y: ev.y, t: 0, dur: 0.6 });
          this.vfx.push({ type: 'impact', x: ev.x, y: ev.y, color: '#ffe36e', dir: 1, big: true, t: 0, dur: 0.36 });
          this.vfx.push({
            type: 'hitflash', x: ev.x, y: ev.y, color: '#ffe36e', t: 0, dur: 0.26, size: 54, dir: 1
          });
          this.flash = Math.max(this.flash, 0.1);
          this.shake = Math.max(this.shake, 11);
          for (let k = 0; k < 18; k++) {
            const a = Math.random() * Math.PI * 2, sp = 180 + Math.random() * 420;
            this.particles.push({
              x: ev.x, y: ev.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
              life: 0.26 + Math.random() * 0.28, maxLife: 0.55, size: 2.5 + Math.random() * 4,
              color: k % 3 === 0 ? '#ffffff' : (k % 3 === 1 ? c1 : c2), gravity: 260,
              shape: k % 2 ? 'star' : 'spark', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 16
            });
          }
        } else if (ev.type === 'starBlock') {
          // むてき中の被弾: 金色のバリアが弾く
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y, color: '#ffe36e', t: 0, dur: 0.3, r0: 12, r1: 68 });
          for (let k = 0; k < 8; k++) {
            const a = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 220;
            this.particles.push({
              x: ev.x, y: ev.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
              life: 0.22 + Math.random() * 0.22, maxLife: 0.45, size: 2.5 + Math.random() * 3,
              color: k % 2 ? '#fff6c9' : '#ffe36e', gravity: 260, shape: 'star',
              rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12
            });
          }
        } else if (ev.type === 'lastStock') {
          this.vfx.push({ type: 'lastStock', charId: ev.c, side: ev.side, t: 0, dur: 1.3 });
          this.flash = Math.max(this.flash, 0.14);
          this.shake = Math.max(this.shake, 8);
        } else if (ev.type === 'fever') {
          // フィーバー突入: 炎のオーラとバナーで盛り上げる
          const ch = SS.CHAR_BY_ID[ev.c];
          const c1 = ch ? ch.colors.main : '#ff8a4c';
          const c2 = ch ? ch.colors.glow : '#ffe36e';
          this.vfx.push({
            type: 'fever', c: ev.c, x: ev.x, y: ev.y,
            color: c1, color2: c2, t: 0, dur: 1.15
          });
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y, color: c2, t: 0, dur: 0.5, r0: 16, r1: 150 });
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y, color: c1, t: 0, dur: 0.62, r0: 10, r1: 100 });
          this.vfx.push({ type: 'impact', x: ev.x, y: ev.y, color: c2, dir: 1, big: true, t: 0, dur: 0.4 });
          for (let k = 0; k < 20; k++) {
            const a = Math.random() * Math.PI * 2, sp = 140 + Math.random() * 360;
            this.particles.push({
              x: ev.x, y: ev.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
              life: 0.4 + Math.random() * 0.45, maxLife: 0.85, size: 3 + Math.random() * 5,
              color: k % 3 === 0 ? '#ffffff' : (k % 2 ? c1 : c2), gravity: 320,
              shape: k % 2 ? 'star' : 'spark', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 16
            });
          }
          this.flash = Math.max(this.flash, 0.14);
          this.shake = Math.max(this.shake, 10);
        } else if (ev.type === 'itemWarn') {
          this.vfx.push({ type: 'itemWarn', x: ev.x, t: 0, dur: ITEM.warnLead, color: '#ffe36e' });
          this.vfx.push({ type: 'ring', x: ev.x, y: 532, color: '#ffe36e', t: 0, dur: 0.45, r0: 10, r1: 64 });
        } else if (ev.type === 'itemSpawn') {
          const info = ITEM_INFO[ev.kind] || ITEM_INFO.heal;
          this.vfx.push({ type: 'ring', x: ev.x, y: 26, color: info.color, t: 0, dur: 0.45, r0: 8, r1: 72 });
        } else if (ev.type === 'itemLand') {
          const info = ITEM_INFO[ev.kind] || ITEM_INFO.heal;
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y + 10, color: info.glow, t: 0, dur: 0.32, r0: 8, r1: 46 });
          this.spawnDust(ev.x, ev.y + 24, 5, info.glow, 0.7);
        } else if (ev.type === 'itemPickup') {
          const info = ITEM_INFO[ev.kind] || ITEM_INFO.heal;
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y - 4, color: info.color, t: 0, dur: 0.42, r0: 14, r1: 92 });
          this.vfx.push({ type: 'ring', x: ev.x, y: ev.y - 4, color: '#ffffff', t: 0, dur: 0.3, r0: 8, r1: 54 });
          this.vfx.push({
            type: 'itemText', x: ev.x, y: ev.y - 40, text: ev.label || info.label,
            color: info.color, t: 0, dur: 0.95
          });
          for (let k = 0; k < 14; k++) {
            const a = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 300;
            this.particles.push({
              x: ev.x, y: ev.y - 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
              life: 0.32 + Math.random() * 0.34, maxLife: 0.66, size: 2.5 + Math.random() * 4,
              color: k % 3 === 0 ? '#ffffff' : info.color, gravity: 220,
              shape: k % 2 ? 'star' : 'circle', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12
            });
          }
          this.flash = Math.max(this.flash, 0.1);
        } else if (ev.type === 'itemGone') {
          const info = ITEM_INFO[ev.kind] || ITEM_INFO.heal;
          this.spawnDust(ev.x, ev.y, 4, info.glow, 0.6);
        } else if (ev.type === 'gameover') {
          this.flash = Math.max(this.flash, 0.2);
        }
      }
      if (this.onEvent) {
        for (let i = 0; i < events.length; i++) this.onEvent(events[i]);
      }
    }

    spawnDust(x, y, n, color, power) {
      for (let i = 0; i < n; i++) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        this.particles.push({
          x: x + dir * Math.random() * 18, y: y - 2, vx: dir * (40 + Math.random() * 110) * power,
          vy: -(20 + Math.random() * 75) * power, life: 0.28 + Math.random() * 0.22, maxLife: 0.5,
          size: 3 + Math.random() * 4, color: color, gravity: 120, shape: 'circle', rot: 0, vr: 0
        });
      }
    }

    spawnSpeedLine(x, y, color) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 36, y: y + (Math.random() - 0.5) * 58,
        vx: (Math.random() - 0.5) * 80, vy: 180 + Math.random() * 240,
        life: 0.22 + Math.random() * 0.16, maxLife: 0.4, size: 2 + Math.random() * 2,
        color: color, gravity: 0, shape: 'streak', rot: 0, vr: 0
      });
    }

    spawnHitFx(x, y, color, dmg, dir, heavy, armored, effect, theme, power) {
      const ef = HIT_EFFECT_FX[effect] || DEFAULT_HIT_EFFECT_FX;
      const tf = THEME_FX[theme] || DEFAULT_THEME_FX;
      const pwr = power != null ? clamp(power, 0.15, 1.15) : (heavy ? 0.8 : 0.45);
      // 強さに応じたスケール（弱い技は小さく少なく、強い技は大きく多く長く）
      const nScale = 0.5 + pwr * 0.75;
      const spScale = 0.7 + pwr * 0.42;
      const szScale = 0.75 + pwr * 0.45;
      const lfScale = 0.8 + pwr * 0.38;
      const bdir = dir >= 0 ? 1 : -1;
      const n = Math.max(3, Math.round((heavy ? 18 : 10) * ef.n * nScale));
      const grav = ef.grav + (tf.fx === 'shock' ? 160 : (tf.fx === 'puff' || tf.fx === 'sparkle' || tf.fx === 'ripple' ? -160 : 0));
      const pow = ef.pow * (tf.fx === 'shard' || tf.fx === 'zap' ? 1.2 : (tf.fx === 'puff' || tf.fx === 'ripple' ? 0.68 : 1));
      const spread = Math.max(0.25, ef.spread * (tf.fx === 'slash' ? 0.6 : 1));
      const lifeMul = (tf.fx === 'sparkle' || tf.fx === 'puff' ? 1.45 : (tf.fx === 'zap' ? 0.85 : 1)) * lfScale;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        let vx = Math.cos(a), vy = Math.sin(a);
        if (ef.dir > 0) {
          vx = vx * (1 - ef.dir) + bdir * (0.45 + Math.random() * 0.55) * ef.dir;
          vy = vy * spread;
        } else {
          vy = vy * spread;
        }
        const sp = ((heavy ? 150 : 90) + Math.random() * (heavy ? 420 : 260)) * pow * spScale;
        this.particles.push({
          x: x, y: y, vx: vx * sp, vy: vy * sp + ef.bias,
          life: (0.24 + Math.random() * 0.3) * lifeMul,
          maxLife: (tf.fx === 'sparkle' || tf.fx === 'puff' ? 0.8 : 0.55) * lfScale,
          size: (2.5 + Math.random() * (heavy ? 5 : 3.5)) * (tf.fx === 'puff' ? 1.25 : 1) * szScale,
          color: i % 4 === 0 ? '#ffffff' : color,
          gravity: grav, shape: i % 5 === 0 ? 'spark' : (i % 2 ? tf.a : tf.b),
          rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14
        });
      }
      // 技の性質（斬撃・打撃・突き・爆発・浮上・叩きつけ・蹴り）に合わせた当たり軌跡
      this.vfx.push({
        type: 'effectHit', effect: effect || 'slash', x: x, y: y, color: color, dir: bdir,
        heavy: !!heavy, scale: 0.65 + pwr * 0.65, t: 0, dur: 0.2 + pwr * 0.16
      });
      // テーマに応じた追加の波紋・衝撃リング（強い技は1本多い）
      const rings = (ef.ring || 0) + (tf.fx === 'ripple' ? 2 : (tf.fx === 'shock' ? 1 : (tf.fx === 'burst' && (heavy || pwr >= 0.9) ? 1 : 0)))
        + (pwr >= 0.95 ? 1 : 0);
      for (let r = 0; r < rings; r++) {
        this.vfx.push({
          type: 'ring', x: x, y: y, color: r % 2 ? '#ffffff' : color,
          t: 0, dur: (0.26 + pwr * 0.12) + r * 0.08,
          r0: (10 + pwr * 3) + r * 6,
          r1: ((heavy ? 86 : 62) + r * 24) * (0.7 + pwr * 0.45)
        });
      }
      this.vfx.push({
        type: 'hitflash', x: x, y: y, color: color, t: 0, dur: 0.14 + pwr * 0.16,
        size: ((heavy ? 44 : 28) + pwr * 36) * (szScale * 0.4 + 0.6), dir: dir || 1
      });
      this.vfx.push({
        type: 'dmg', x: x, y: y - 22, text: String(dmg), color: armored ? '#ffe36e' : (heavy ? '#fff3a8' : '#ffffff'),
        t: 0, dur: 0.72, heavy: heavy, scale: pwr, sub: armored ? 'ARMOR' : ''
      });
    }

    updateFx(dt) {
      if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.0);
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 46);
      for (let i = this.vfx.length - 1; i >= 0; i--) {
        const v = this.vfx[i];
        v.t += dt;
        if (v.t >= v.dur) this.vfx.splice(i, 1);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) { this.particles.splice(i, 1); continue; }
        p._px = p.x; p._py = p.y;
        p.vy += (p.gravity || 0) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.rot += (p.vr || 0) * dt;
        if (p.shape === 'spark' || p.shape === 'ember' || p.shape === 'bolt') {
        p.vx *= (1 - 2.2 * dt); p.vy *= (1 - 2.2 * dt);
      } else if (p.shape === 'wisp' || p.shape === 'ringlet' || p.shape === 'petal') {
        p.vx *= (1 - 1.4 * dt); p.vy *= (1 - 0.6 * dt);
      }
      }
      // 上限を超えた分は古いものから間引く
      if (this.particles.length > MAX_PARTICLES) {
        this.particles.splice(0, this.particles.length - MAX_PARTICLES);
      }
    }

    /* ---------------- スナップショット（オンライン同期） ---------------- */
    snapshot() {
      const packF = (f) => ({
        x: r1(f.x), y: r1(f.y), vx: r1(f.vx), vy: r1(f.vy),
        fc: f.facing, gr: f.grounded ? 1 : 0, st: f.state, stt: r3(f.stateT),
        mk: f.moveKey, pc: Math.round(f.percent), sk: f.stocks,
        jl: f.jumpsLeft, ru: f.recoveryUsed ? 1 : 0, au: f.airSpecialUsed ? 1 : 0,
        inv: r2(f.invuln), hf: r2(f.hitFlash), lg: r2(f.landLag),
        ha: r2(f.haste || 0), pw: r2(f.power || 0), sr: r2(f.star || 0),
        ht: r1(f.heat || 0), fv: r2(f.fever || 0),
        cc: f.comboCount, cb: f.comboBy, cd: f.comboDamage, ct: r2(f.comboTimer),
        mcb: f.maxCombo || 0, mcd: r1(f.maxComboDamage || 0),
        rt: r2(f.respawnTimer), el: f.eliminated ? 1 : 0, ko: f.kos, fa: f.falls,
        hs: r2(f.hitstun),
        sf: f.status ? {
          bu: r2(f.status.burn), bd: r2(f.status.burnDps), po: r2(f.status.poison), pd: r2(f.status.poisonDps),
          bl: r2(f.status.bleed), bld: r2(f.status.bleedDps),
          cu: r2(f.status.curse), cf: r2(f.status.confuse), si: r2(f.status.silence),
          fz: r2(f.status.freeze), sh: r2(f.status.shock), sl: r2(f.status.slow),
          ro: r2(f.status.root), mk: r2(f.status.mark),
          mb: f.status.markBy != null ? f.status.markBy : -1, md: f.status.markDir || 1,
          mg: r2(f.status.markDmg || 0), mkb: r2(f.status.markBkb || 0),
          mkg: r3(f.status.markKbg || 0), ma: r2(f.status.markAngle != null ? f.status.markAngle : 0)
        } : null
      });
      const packP = (p) => ({
        id: p.id, o: p.owner, c: p.charId, k: p.kind, x: r1(p.x), y: r1(p.y),
        vx: r1(p.vx), vy: r1(p.vy), w: Math.round(p.w), h: Math.round(p.h), t: r2(p.t),
        ds: p.dirSign, rv: p.reversed ? 1 : 0, ph: r1(p.phase || 0), lf: r2(p.life),
        gs: r2(p.gs || 1),
        bl: p.blinkInt ? 1 : 0,
        bm: p.beam ? 1 : 0, sk: p.stuck ? 1 : 0,
        fr: (p.timeStopDur > 0 && p.t >= p.timeStopAt && p.t < p.timeStopAt + p.timeStopDur) ? 1 : 0
      });
      const packI = (it) => ({
        id: it.id, k: it.kind, x: r1(it.x), y: r1(it.y), vy: r1(it.vy || 0),
        ln: it.landed ? 1 : 0, a: r2(it.age || 0), ph: r1(it.phase || 0)
      });
      return {
        f: this.frame, ph: this.phase, cd: r2(this.countdown), w: this.winner,
        tm: r2(this.matchTime), fz: r2(this.hitFreeze || 0), fs: this.fighters.map(packF),
        ps: this.projectiles.map(packP), it: this.items.map(packI), ev: this.events || []
      };
    }

    applySnapshot(s) {
      const prevPhase = this.phase;
      // ゲストは step() を回さないので、ここでエフェクト・画面揺れ・フラッシュを進める。
      // これを行わないと vfx / particles / shake / flash が残り続けてしまう。
      const nowMs = Date.now();
      let fxDt = TICK;
      if (this._lastSnapshotFxAt) {
        const elapsed = (nowMs - this._lastSnapshotFxAt) / 1000;
        fxDt = elapsed > 0 ? Math.min(0.25, elapsed) : TICK;
      }
      this._lastSnapshotFxAt = nowMs;
      // ホスト側がヒットストップ中ならゲスト側の演出も同じくらい止めて手触りを揃える
      if (s.fz && s.fz > 0) fxDt *= 0.2;
      this.updateFx(fxDt);
      this.phase = s.ph;
      this.countdown = s.cd;
      this.winner = s.w;
      this.matchTime = s.tm;
      this.frame = s.f;
      this.events = s.ev || [];
      if (prevPhase !== 'playing' && s.ph === 'playing') this.goFlash = 0.9;
      else if (this.goFlash > 0) this.goFlash = Math.max(0, this.goFlash - TICK);

      for (let i = 0; i < s.fs.length && i < this.fighters.length; i++) {
        const f = this.fighters[i], d = s.fs[i];
        const becameDead = (d.st === 'dead');
        // 位置は目標値として保存し、描画時に補間する（スナップショットの到着ゆらぎ対策）。
        // 初回・死亡/復活・大きなワープ時だけ即座に合わせる。
        const snapPos = !f._hasSnap || f.dead !== becameDead || f._tx == null ||
          Math.abs(d.x - f._tx) > 220 || Math.abs(d.y - f._ty) > 220;
        if (snapPos) { f.x = d.x; f.y = d.y; }
        f._tx = d.x; f._ty = d.y; f._hasSnap = true;
        f.vx = d.vx; f.vy = d.vy;
        f.facing = d.fc; f.grounded = !!d.gr;
        const snapAnim = f.state !== d.st || f._tstt == null || d.stt < f._tstt - 0.001 || Math.abs(d.stt - f._tstt) > 0.12;
        f.state = d.st;
        if (snapAnim) f.stateT = d.stt;
        f._tstt = d.stt;
        if (f.moveKey !== d.mk) {
          f.moveKey = d.mk;
          f.move = d.mk && f.char.moves[d.mk] ? f.char.moves[d.mk] : null;
        }
        f.percent = d.pc; f.stocks = d.sk;
        f.jumpsLeft = d.jl; f.recoveryUsed = !!d.ru; f.airSpecialUsed = !!d.au;
        f.invuln = d.inv; f.hitFlash = d.hf; f.landLag = d.lg;
        f.haste = d.ha || 0; f.power = d.pw || 0; f.star = d.sr || 0;
        f.heat = d.ht || 0; f.fever = d.fv || 0;
        f.comboCount = d.cc; f.comboBy = d.cb; f.comboDamage = d.cd; f.comboTimer = d.ct;
        f.maxCombo = d.mcb || 0; f.maxComboDamage = d.mcd || 0;
        f.respawnTimer = d.rt; f.eliminated = !!d.el; f.kos = d.ko; f.falls = d.fa || 0;
        f.hitstun = d.hs;
        if (d.sf && f.status) {
          f.status.burn = d.sf.bu || 0; f.status.burnDps = d.sf.bd || 0;
          f.status.poison = d.sf.po || 0; f.status.poisonDps = d.sf.pd || 0;
          f.status.bleed = d.sf.bl || 0; f.status.bleedDps = d.sf.bld || 0;
          f.status.curse = d.sf.cu || 0; f.status.confuse = d.sf.cf || 0; f.status.silence = d.sf.si || 0;
          f.status.freeze = d.sf.fz || 0; f.status.shock = d.sf.sh || 0;
          f.status.slow = d.sf.sl || 0; f.status.root = d.sf.ro || 0; f.status.mark = d.sf.mk || 0;
          f.status.markBy = d.sf.mb != null ? d.sf.mb : -1;
          f.status.markDir = d.sf.md || 1;
          f.status.markDmg = d.sf.mg || 0;
          f.status.markBkb = d.sf.mkb || 0;
          f.status.markKbg = d.sf.mkg || 0;
          f.status.markAngle = d.sf.ma != null ? d.sf.ma : 0;
        }
        f.dead = (d.st === 'dead');
        if (d.st === 'dead') { f.move = null; f.moveKey = null; }
        f.animTime += TICK;
      }
      // 飛び道具の同期
      const prevProj = {};
      for (let i = 0; i < this.projectiles.length; i++) {
        const old = this.projectiles[i];
        if (old && old.id != null) prevProj[old.id] = old;
      }
      const arr = [];
      for (let i = 0; i < s.ps.length; i++) {
        const d = s.ps[i];
        const old = prevProj[d.id];
        const snapP = !old || old._tx == null ||
          Math.abs(d.x - old._tx) > 220 || Math.abs(d.y - old._ty) > 220;
        arr.push({
          id: d.id, owner: d.o, charId: d.c, kind: d.k,
          x: snapP ? d.x : old.x, y: snapP ? d.y : old.y,
          _tx: d.x, _ty: d.y,
          vx: d.vx, vy: d.vy, w: d.w, h: d.h, t: d.t, dirSign: d.ds,
          reversed: !!d.rv, phase: d.ph, life: d.lf, dead: false,
          gs: d.gs || 1, bl: d.bl || 0, fr: d.fr || 0,
          beam: !!d.bm, stuck: !!d.sk,
          blinkInt: d.bl || 0, timeStopDur: 0, timeStopAt: 0
        });
      }
      this.projectiles = arr;
      // ドロップアイテムの同期（ゲストは描画のみ）
      const prevItem = {};
      for (let i = 0; i < this.items.length; i++) {
        const old = this.items[i];
        if (old && old.id != null) prevItem[old.id] = old;
      }
      const itemArr = [];
      const sItems = s.it || [];
      for (let i = 0; i < sItems.length; i++) {
        const d = sItems[i];
        const old = prevItem[d.id];
        const snapIt = !old || old._tx == null || d.ln ||
          Math.abs(d.x - old._tx) > 140 || Math.abs(d.y - old._ty) > 140;
        itemArr.push({
          id: d.id, kind: d.k,
          x: snapIt ? d.x : old.x, y: snapIt ? d.y : old.y,
          _tx: d.x, _ty: d.y, vy: d.vy || 0,
          landed: !!d.ln, age: d.a || 0, phase: d.ph || 0, dead: false
        });
      }
      this.items = itemArr;
      this.handleEvents(this.events);
    }

    // ゲスト側の描画をスナップショット間で補間してカクつきを抑える
    updateGuestVisual(nowMs) {
      if (!this._lastSmoothAt) { this._lastSmoothAt = nowMs; return; }
      let dt = (nowMs - this._lastSmoothAt) / 1000;
      this._lastSmoothAt = nowMs;
      if (!(dt > 0)) return;
      if (dt > 0.05) dt = 0.05;
      const k = 1 - Math.exp(-42 * dt);
      for (let i = 0; i < this.fighters.length; i++) {
        const f = this.fighters[i];
        if (f._tx != null) {
          const dx = f._tx - f.x, dy = f._ty - f.y;
          if (Math.abs(dx) > 260 || Math.abs(dy) > 260) { f.x = f._tx; f.y = f._ty; }
          else {
            f.x = Math.abs(dx) < 0.05 ? f._tx : f.x + dx * k;
            f.y = Math.abs(dy) < 0.05 ? f._ty : f.y + dy * k;
          }
        }
        if (f._tstt != null) {
          const da = f._tstt - f.stateT;
          if (da > 0.12 || da < -0.05) f.stateT = f._tstt;
          else f.stateT += da * k;
        }
      }
      for (let i = 0; i < this.projectiles.length; i++) {
        const p = this.projectiles[i];
        if (p._tx == null) continue;
        const dx = p._tx - p.x, dy = p._ty - p.y;
        if (Math.abs(dx) > 220 || Math.abs(dy) > 220) { p.x = p._tx; p.y = p._ty; }
        else {
          p.x = Math.abs(dx) < 0.05 ? p._tx : p.x + dx * k;
          p.y = Math.abs(dy) < 0.05 ? p._ty : p.y + dy * k;
        }
      }
      for (let i = 0; i < this.items.length; i++) {
        const it = this.items[i];
        if (it._tx == null) continue;
        const dx = it._tx - it.x, dy = it._ty - it.y;
        if (Math.abs(dx) > 140 || Math.abs(dy) > 140) { it.x = it._tx; it.y = it._ty; }
        else {
          it.x = Math.abs(dx) < 0.05 ? it._tx : it.x + dx * k;
          it.y = Math.abs(dy) < 0.05 ? it._ty : it.y + dy * k;
        }
      }
    }

    // 勝者情報
    getWinnerFighter() {
      return this.winner != null && this.winner >= 0 ? this.fighters[this.winner] : null;
    }
  }

  SS.Game = Game;
  SS.NetConst = { W: W, H: H, STAGE: STAGE, BLAST: BLAST, TICK: TICK, EMPTY_INPUT: EMPTY_INPUT };
  SS.FEVER = FEVER;
  SS.THEME_FX = THEME_FX;
  SS.HIT_EFFECT_FX = HIT_EFFECT_FX;
  SS.comboPowerOf = comboPowerOf;
})(typeof window !== 'undefined' ? window : globalThis);
