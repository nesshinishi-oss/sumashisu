/* =========================================================
 *  スマッシュシスターズ — characters3.js
 *  追加20ファイター（独自の武器・戦法・新状態異常ギミック）
 *  ※ characters.js / characters2.js の SS.CHARACTERS / SS.CHAR_BY_ID に登録する
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const buildMoves = SS.buildMoves;
  if (!buildMoves) return;

  /* ---------------------------------------------------------
   *  ミツバ — 養蜂家の蜂蜜使い（蜜・粘着地雷＆蜂群）
   * --------------------------------------------------------- */
  const mitsuba = {
    id: 'mitsuba', name: 'ミツバ', reading: 'MITSUBA', title: '養蜂家の蜂蜜使い',
    catch: '「あまーい罠に、かかっちゃった？」',
    profile: '蜂蜜弾を地面に撒いて待ち伏せする罠型。蜂の群れを不規則に飛ばして相手の動きを鈍らせ、間合いを保って戦う。',
    theme: 'honey',
    colors: { main: '#ffc247', sub: '#ffe89a', dark: '#5a3410', light: '#fff6d8', glow: '#ffd96b', skin: '#ffe4cc', hair: '#ffcf5a', hair2: '#7a4a1c' },
    stats: { weight: 90, runSpeed: 420, airSpeed: 360, jumpVel: 855, airJumpVel: 810, gravity: 2300, fallSpeed: 880, hurtW: 34, hurtH: 80, height: 80 },
    glyph: ['罠', '蜂群', '鈍足'],
    moves: buildMoves({
      speed: 0.98, power: 0.95, reach: 54, effect: 'thrust', projKind: 'honey',
      jab: { hits: 3, dmg: [4, 6, 6] },
      fwd: { dmg: 12, vx: 150, w: 78, h: 64 },
      back: { dmg: 12, w: 80, h: 68 },
      air: { hits: 2, dmg: [6, 6], size: 0.98 },
      airF: { dmg: 12, w: 76, h: 64 },
      airB: { dmg: 12, w: 80, h: 68 },
      kGround: { dur: 0.52, proj: { ox: 54, oy: -48, speed: 430, vAngle: 8, w: 42, h: 36, life: 1.7, damage: 15, angle: 30, bkb: 280, kbg: 3.0, gravity: 420, stick: true, blast: { kind: 'honey', w: 124, h: 96, life: 0.18, damageMul: 1.5 } } },
      kGF: { vx: 460, hits: 2, dmgArr: [4, 7], dur: 0.56, w: 82, h: 62, y: -46 },
      kGB: { dmg: 14, proj: { ox: -48, oy: -46, speed: 440, vAngle: 6, w: 36, h: 34, life: 1.0, damage: 5, angle: 32, bkb: 280, kbg: 3.0, wobble: 16 } },
      kAir: { lift: -165, dmg: 14, w: 116, h: 86 },
      kAF: { proj: { ox: 42, oy: -52, speed: 500, vAngle: -18, w: 36, h: 34, life: 0.9, damage: 6, angle: 38, bkb: 285, kbg: 3.4, gravity: 160, homing: 520, wobble: 12 }, lift: -80 },
      kAB: { proj: { ox: -42, oy: -48, speed: 440, vAngle: 0, w: 36, h: 34, life: 0.9, damage: 5, angle: 34, bkb: 285, kbg: 3.2, wobble: 18 } },
      L: { vy: -930, vx: 95, drift: 0.95, dmg: 10, hw: 88, hh: 116 }
    }, ['蜜針三連', 'ハニースティング', '甘い返し', 'ビースピン', '蜂の一刺し', 'バックフライト', '粘着ハニー弾', '蜂蜜タックル', '後方蜂玉', 'ハニーバースト', '蜜蝋ダイブ', '後方蜂群', 'ロイヤルジャンプ']),
    range: 60, projectileMove: 'k_ground', projRange: 470
  };

  /* ---------------------------------------------------------
   *  レイ — 骨の墓守（骨・地雷＆呪い）
   * --------------------------------------------------------- */
  const rei = {
    id: 'rei', name: 'レイ', reading: 'REI', title: '骨の墓守',
    catch: '「ここは墓場だよ。踏み荒らすと、起きるけど。」',
    profile: '骨を投げて地面に突き刺し、近づく相手を爆ぜさせる墓地の番人。呪いをまとわせた一撃は、相手の受けるダメージを増やす。',
    theme: 'bone',
    colors: { main: '#e8e2d0', sub: '#b9a4ff', dark: '#2c2640', light: '#f7f4ea', glow: '#cbb8ff', skin: '#e9e4dc', hair: '#cfc7e8', hair2: '#6f6394' },
    stats: { weight: 94, runSpeed: 540, airSpeed: 540, jumpVel: 850, airJumpVel: 800, gravity: 2350, fallSpeed: 790, hurtW: 38, hurtH: 84, height: 86 },
    glyph: ['地雷', '呪い', '我慢'],
    moves: buildMoves({
      speed: 0.95, power: 1.0, reach: 64, effect: 'blunt', projKind: 'bone',
      jab: { hits: 3, dmg: [4, 4, 7] },
      fwd: { dmg: 14, vx: 140, w: 88, h: 66 },
      back: { dmg: 10, w: 88, h: 72 },
      air: { hits: 2, dmg: [4, 6], size: 1.02 },
      airF: { dmg: 10, w: 84, h: 66 },
      airB: { dmg: 10, w: 86, h: 72 },
      kGround: { dur: 0.52, proj: { ox: 58, oy: -50, speed: 560, vAngle: 10, w: 28, h: 40, life: 2.0, damage: 10, angle: 30, bkb: 280, kbg: 3.0, gravity: 820, stick: true, blast: { kind: 'bone', w: 112, h: 104, life: 0.18, damageMul: 1.6 } } },
      kGF: { vx: 480, dmg: 12, dur: 0.58, w: 92, h: 62, y: -48, angle: 36 },
      kGB: { dmg: 10, proj: { ox: -52, oy: -44, speed: 500, vAngle: 18, w: 30, h: 38, life: 1.0, damage: 5, angle: 34, bkb: 280, kbg: 3.0, gravity: 560 } },
      kAir: { lift: -165, dmg: 8, w: 118, h: 88 },
      kAF: { proj: { ox: 42, oy: -52, speed: 500, vAngle: 22, w: 30, h: 38, life: 1.0, damage: 6, angle: 38, bkb: 290, kbg: 3.4, gravity: 520 }, lift: -80 },
      kAB: { proj: { ox: -44, oy: -46, speed: 480, vAngle: 0, w: 28, h: 36, life: 0.9, damage: 5, angle: 34, bkb: 280, kbg: 3.0, gravity: 380 } },
      L: { vy: -950, vx: 85, drift: 0.9, dmg: 11, hw: 88, hh: 120 }
    }, ['骨連打', '墓掘り一撃', '骨返し', 'ボーンスピン', '骸のダイブ', 'バックボーン', '骨の地雷', '骨砕きタックル', '後方骨弾', '墓場の爆発', '落下骨', '後方呪骨', '墓守の帰還']),
    range: 70, projectileMove: 'k_ground', projRange: 520
  };

  /* ---------------------------------------------------------
   *  カゲロウ — 陽炎の煙管師（煙・長い突き＆混乱の煙弾）
   * --------------------------------------------------------- */
  const kagerou = {
    id: 'kagerou', name: 'カゲロウ', reading: 'KAGEROU', title: '陽炎の煙管師',
    catch: '「ゆらり、揺らぐは煙の中。どこを見ている？」',
    profile: '煙管のように長い間合いの突きを操る中距離型。残る煙弾は何度もヒットして相手の左右操作を狂わせる。',
    theme: 'smoke',
    colors: { main: '#a997ff', sub: '#d9e4ff', dark: '#2e2548', light: '#f2efff', glow: '#c9b8ff', skin: '#ffe6d8', hair: '#7b6aa8', hair2: '#d9d0f5' },
    stats: { weight: 90, runSpeed: 400, airSpeed: 355, jumpVel: 870, airJumpVel: 840, gravity: 2200, fallSpeed: 980, hurtW: 34, hurtH: 82, height: 84 },
    glyph: ['間合い', '煙弾', '混乱'],
    moves: buildMoves({
      speed: 0.94, power: 1.04, reach: 92, effect: 'thrust', projKind: 'steam',
      poses: { j_ground: 'thrust', j_ground_forward: 'thrust', j_air_forward: 'thrust' },
      jab: { hits: 3, dmg: [4, 4, 8] },
      fwd: { dmg: 11, vx: 150, w: 108, h: 54, y: -52, angle: 34 },
      back: { dmg: 10, w: 100, h: 64 },
      air: { hits: 2, dmg: [4, 7], size: 1.06 },
      airF: { dmg: 11, w: 100, h: 58, y: -50 },
      airB: { dmg: 10, w: 96, h: 66 },
      kGround: { dur: 0.52, proj: { ox: 82, oy: -52, speed: 420, vAngle: 0, w: 56, h: 56, life: 1.8, damage: 2, angle: 26, bkb: 270, kbg: 2.6, linger: 0.85, rehit: 0.1, pierce: true, status: { type: 'confuse', dur: 1.9 } } },
      kGF: { vx: 560, dmg: 13, dur: 0.60, w: 112, h: 52, y: -50, angle: 36, bkb: 370, kbg: 7.4 },
      kGB: { dmg: 10, proj: { ox: -72, oy: -50, speed: 400, vAngle: 0, w: 52, h: 52, life: 1.4, damage: 5, angle: 30, bkb: 270, kbg: 2.6, linger: 0.7, rehit: 0.34, pierce: true } },
      kAir: { lift: -165, dmg: 8, w: 124, h: 84 },
      kAF: { proj: { ox: 44, oy: -52, speed: 460, vAngle: -14, w: 48, h: 48, life: 1.2, damage: 6, angle: 36, bkb: 280, kbg: 3.0, gravity: 120, linger: 0.6, rehit: 0.34, pierce: true }, lift: -80 },
      kAB: { proj: { ox: -44, oy: -48, speed: 420, vAngle: 0, w: 48, h: 48, life: 1.2, damage: 5, angle: 34, bkb: 280, kbg: 3.0, linger: 0.6, rehit: 0.34, pierce: true } },
      L: { vy: -940, vx: 70, drift: 0.85, dmg: 12, hw: 100, hh: 118 }
    }, ['煙管三突き', '陽炎穿ち', '霞返し', '煙旋脚', '揺らめき落とし', '後方煙突き', '煙管煙弾', '陽炎突進', '後方煙幕', '煙管旋風', '煙の中へ', '後方残煙', '陽炎上昇']),
    range: 100, projectileMove: 'k_ground', projRange: 450
  };

  /* ---------------------------------------------------------
   *  クロハ — 冥府の鎌使い（冥・大鎌の長リーチ＆引き寄せ）
   * --------------------------------------------------------- */
  const kuroha = {
    id: 'kuroha', name: 'クロハ', reading: 'KUROHA', title: '冥府の鎌使い',
    catch: '「冥府の土産だ。受け取れ。」',
    profile: '大鎌の圧倒的なリーチで相手を狩る重量型。影の鎖で相手を引き寄せ、呪いで畳みかける。動きは鈍め。',
    theme: 'hades',
    colors: { main: '#b58cff', sub: '#7df9ff', dark: '#1e1438', light: '#efe8ff', glow: '#9f7bff', skin: '#e8e0f5', hair: '#3a2a5e', hair2: '#b58cff' },
    stats: { weight: 107, runSpeed: 370, airSpeed: 325, jumpVel: 835, airJumpVel: 785, gravity: 2420, fallSpeed: 1150, hurtW: 40, hurtH: 88, height: 92 },
    glyph: ['大鎌', '引き寄せ', '呪い'],
    moves: buildMoves({
      speed: 0.90, power: 1.10, reach: 88, effect: 'slash', projKind: 'shadow',
      jab: { hits: 3, dmg: [5, 4, 9] },
      fwd: { dmg: 13, vx: 150, w: 112, h: 66, y: -48, angle: 36, bkb: 380, kbg: 7.6 },
      back: { dmg: 12, w: 108, h: 78, angle: 44 },
      air: { hits: 2, dmg: [5, 8], size: 1.12 },
      airF: { dmg: 13, w: 104, h: 68, y: -48 },
      airB: { dmg: 12, w: 104, h: 76 },
      kGround: { dur: 0.58, proj: { ox: 76, oy: -52, speed: 640, vAngle: 0, w: 48, h: 34, life: 0.85, damage: 24, angle: 30, bkb: 300, kbg: 3.4, hook: 760, status: { type: 'curse', dur: 1.6 } } },
      kGF: { vx: 500, dmg: 15, dur: 0.64, w: 118, h: 64, y: -50, angle: 38, bkb: 400, kbg: 8.2 },
      kGB: { dmg: 12, proj: { ox: -66, oy: -50, speed: 560, vAngle: 0, w: 44, h: 32, life: 0.75, damage: 5, angle: 32, bkb: 295, kbg: 3.0, hook: 560 } },
      kAir: { lift: -160, dmg: 9, w: 130, h: 92 },
      kAF: { vx: 500, vy: -50, dmg: 13, w: 108, h: 64, y: -48, angle: 34, bkb: 350, kbg: 6.8 },
      kAB: { dmg: 12, w: 104, h: 76 },
      L: { vy: -1000, vx: 55, drift: 0.6, dmg: 14, scale: 0.24, armor: [0.03, 0.20], hw: 100, hh: 126, until: 0.27 }
    }, ['冥鎌三閃', '大鎌刈り', '後方一閃', '死神回転', '冥府落とし', '逆さ鎌', '影の鎖', '鎌鼬突進', '後方影鎖', '冥府の渦', '魂の溜め', '後方刈り', '冥府昇り']),
    range: 96, projectileMove: 'k_ground', projRange: 620
  };

  /* ---------------------------------------------------------
   *  ルージュ — 真紅の吸血姫（血・吸血＆出血）
   * --------------------------------------------------------- */
  const rouge = {
    id: 'rouge', name: 'ルージュ', reading: 'ROUGE', title: '真紅の吸血姫',
    catch: '「あなたの血、ちょっとだけ頂戴ね。」',
    profile: 'すべての攻撃で相手の血を吸い、自分のダメージを回復する吸血鬼。出血を重ねるほど相手をじわじわ追い詰める。',
    theme: 'blood',
    colors: { main: '#ff4f6d', sub: '#ffd1dc', dark: '#3a0d22', light: '#ffe9ef', glow: '#ff7a90', skin: '#ffe7e0', hair: '#f2e6ef', hair2: '#7a1630' },
    stats: { weight: 86, runSpeed: 440, airSpeed: 380, jumpVel: 870, airJumpVel: 850, gravity: 2280, fallSpeed: 1020, hurtW: 34, hurtH: 80, height: 82 },
    glyph: ['吸血', '出血', '速攻'],
    moves: buildMoves({
      speed: 1.02, power: 1.0, reach: 56, effect: 'thrust', projKind: 'blood',
      poses: { j_ground_forward: 'thrust' },
      jab: { hits: 3, dmg: [4, 7, 7] },
      fwd: { dmg: 13, vx: 200, w: 80, h: 62, angle: 34 },
      back: { dmg: 10, w: 82, h: 68 },
      air: { hits: 3, dmg: [4,5, 6], size: 1.0 },
      airF: { dmg: 11, w: 78, h: 62 },
      airB: { dmg: 11, w: 82, h: 70 },
      kGround: { dur: 0.52, proj: { ox: 56, oy: -52, speed: 520, vAngle: 0, w: 40, h: 34, life: 1.15, damage: 6, angle: 30, bkb: 285, kbg: 3.2, wobble: 12 } },
      kGF: { vx: 560, hits: 2, dmgArr: [5, 8], dur: 0.56, w: 82, h: 62, y: -46 },
      kGB: { dmg: 9, proj: { ox: -48, oy: -46, speed: 480, vAngle: 0, w: 36, h: 32, life: 0.95, damage: 5, angle: 32, bkb: 285, kbg: 3.0, homing: 420 } },
      kAir: { lift: -170, dmg: 8, w: 116, h: 88 },
      kAF: { proj: { ox: 42, oy: -52, speed: 520, vAngle: -10, w: 36, h: 32, life: 0.95, damage: 6, angle: 38, bkb: 290, kbg: 3.4, homing: 460 }, lift: -80 },
      kAB: { proj: { ox: -44, oy: -48, speed: 480, vAngle: 0, w: 36, h: 32, life: 0.95, damage: 5, angle: 34, bkb: 285, kbg: 3.0, homing: 400 } },
      L: { vy: -960, vx: 100, drift: 1.0, dmg: 11, hw: 86, hh: 116 }
    }, ['紅刃三突き', 'ヴァンパイアクロー', '血の返し', 'バットスピン', '吸血ダイブ', '後方血牙', 'ブラッドバット', '真紅の牙', '後方コウモリ', 'ブラッドムーン', '夜の舞', '後方吸血', '真紅の翼']),
    range: 62, projectileMove: 'k_ground', projRange: 540
  };

  /* ---------------------------------------------------------
   *  メル — 奇術の見習い（魔・カード弾＆テレポート）
   * --------------------------------------------------------- */
  const meru = {
    id: 'meru', name: 'メル', reading: 'MERU', title: '奇術の見習い',
    catch: '「タネも仕掛けも、ぜーんぶ本物だよ！」',
    profile: 'トランプを投げて技を封じ、瞬時に姿を消して不意を突く若き奇術師。手数は多いが一発の重さは控えめ。',
    theme: 'magic',
    colors: { main: '#c98bff', sub: '#ffe36e', dark: '#3c2168', light: '#f7edff', glow: '#e3b3ff', skin: '#ffe6d9', hair: '#a678e8', hair2: '#ffe36e' },
    stats: { weight: 84, runSpeed: 430, airSpeed: 390, jumpVel: 880, airJumpVel: 880, gravity: 2150, fallSpeed: 980, hurtW: 33, hurtH: 78, height: 78 },
    glyph: ['カード', '転移', '封印'],
    moves: buildMoves({
      speed: 1.04, power: 0.94, reach: 52, effect: 'blunt', projKind: 'card',
      jab: { hits: 4, dmg: [3, 2, 2, 5] },
      fwd: { dmg: 9, vx: 210, w: 76, h: 62 },
      back: { dmg: 8, w: 78, h: 66 },
      air: { hits: 2, dmg: [3, 6], size: 0.96 },
      airF: { dmg: 9, w: 74, h: 62 },
      airB: { dmg: 9, w: 78, h: 68 },
      kGround: { dur: 0.46, proj: { ox: 54, oy: -52, speed: 720, vAngle: 0, w: 34, h: 42, life: 0.95, damage: 5, angle: 28, bkb: 280, kbg: 3.0, status: { type: 'silence', dur: 1.8 } } },
      kGF: { vx: 500, dmg: 10, dur: 0.52, w: 78, h: 60, y: -46 },
      kGB: { dmg: 8, proj: { ox: -46, oy: -46, speed: 560, vAngle: 0, w: 30, h: 38, life: 0.85, damage: 5, angle: 32, bkb: 280, kbg: 3.0 } },
      kAir: { lift: -180, dmg: 7, w: 114, h: 86 },
      kAF: { proj: { ox: 42, oy: -52, speed: 520, vAngle: -14, w: 32, h: 40, life: 0.9, damage: 6, angle: 38, bkb: 285, kbg: 3.4, gravity: 150 }, lift: -80 },
      kAB: { proj: { ox: -42, oy: -48, speed: 500, vAngle: 0, w: 30, h: 38, life: 0.85, damage: 5, angle: 34, bkb: 280, kbg: 3.0 } },
      L: { vy: -920, vx: 110, drift: 1.05, dmg: 10, hw: 84, hh: 114 }
    }, ['カード四連撃', 'マジックステップ', 'バックシャッフル', 'カードスピン', 'トランプダイブ', '裏返し', 'シールカード', 'トリックダッシュ', '後方カード', 'カードバースト', '空中手品', '後方手品', 'マジカルライズ']),
    range: 58, projectileMove: 'k_ground', projRange: 700
  };

  /* ---------------------------------------------------------
   *  スミレ — 墨染めの画家（墨・留まる墨弾＆鈍足/混乱）
   * --------------------------------------------------------- */
  const sumire = {
    id: 'sumire', name: 'スミレ', reading: 'SUMIRE', title: '墨染めの画家',
    catch: '「この一筆で、あなたの動きを染め上げる。」',
    profile: '筆から放つ墨弾はその場に留まり、触れるたびに鈍足と混乱を与える。相手の足を止めてから大筆で仕留める。',
    theme: 'ink',
    colors: { main: '#5b7cff', sub: '#c9d6ff', dark: '#12162e', light: '#eef1ff', glow: '#8fa6ff', skin: '#ffe8dc', hair: '#1d2140', hair2: '#5b7cff' },
    stats: { weight: 92, runSpeed: 540, airSpeed: 345, jumpVel: 860, airJumpVel: 810, gravity: 2320, fallSpeed: 1060, hurtW: 36, hurtH: 82, height: 84 },
    glyph: ['墨弾', '鈍足', '混乱'],
    moves: buildMoves({
      speed: 0.97, power: 1.0, reach: 62, effect: 'slash', projKind: 'ink',
      jab: { hits: 3, dmg: [4, 6, 7] },
      fwd: { dmg: 14, vx: 160, w: 86, h: 64 },
      back: { dmg: 13, w: 88, h: 70 },
      air: { hits: 3, dmg: [4,5, 6], size: 1.02 },
      airF: { dmg: 10, w: 84, h: 66 },
      airB: { dmg: 10, w: 86, h: 70 },
      kGround: { dur: 0.52, proj: { ox: 60, oy: -50, speed: 480, vAngle: 0, w: 52, h: 46, life: 1.5, damage: 5, angle: 26, bkb: 270, kbg: 2.6, linger: 0.65, rehit: 0.30, pierce: true, status: { type: 'slow', dur: 1.4 }, status2: { type: 'confuse', dur: 1.0 } } },
      kGF: { vx: 500, hits: 3, dmgArr: [5,5,8], dur: 0.58, w: 94, h: 64, y: -48 },
      kGB: { dmg: 10, proj: { ox: -54, oy: -46, speed: 440, vAngle: 0, w: 46, h: 42, life: 1.2, damage: 5, angle: 30, bkb: 270, kbg: 2.6, linger: 0.55, rehit: 0.30, pierce: true } },
      kAir: { lift: -165, dmg: 8, w: 120, h: 88 },
      kAF: { proj: { ox: 44, oy: -52, speed: 460, vAngle: -12, w: 44, h: 40, life: 1.1, damage: 6, angle: 36, bkb: 280, kbg: 3.0, gravity: 140, linger: 0.5, rehit: 0.30, pierce: true }, lift: -80 },
      kAB: { proj: { ox: -44, oy: -48, speed: 440, vAngle: 0, w: 42, h: 40, life: 1.1, damage: 5, angle: 34, bkb: 280, kbg: 3.0, linger: 0.5, rehit: 0.30, pierce: true } },
      L: { vy: -940, vx: 85, drift: 0.92, dmg: 11, hw: 90, hh: 118 }
    }, ['墨筆三連', '一筆払い', '返し墨', '墨旋風', '滴る墨', '後方墨弾', '墨染め弾', '大筆突進', '後方墨溜まり', '墨の渦', '空中一筆', '後方飛沫', '墨染めの舞']),
    range: 68, projectileMove: 'k_ground', projRange: 480
  };

  /* ---------------------------------------------------------
   *  アイリス — 虹光のプリズム術師（虹・固定ビーム＆分裂弾）
   * --------------------------------------------------------- */
  const iris = {
    id: 'iris', name: 'アイリス', reading: 'IRIS', title: '虹光のプリズム術師',
    catch: '「七色の光で、ぜんぶ照らしてあげる。」',
    profile: 'プリズムを通した必殺の光線を前方に放つ遠距離型。光線は一定時間その場に残り、多段ヒットで相手を封じる。',
    theme: 'prism',
    colors: { main: '#ff8fd6', sub: '#9fe8ff', dark: '#4a2d86', light: '#fff0fb', glow: '#ffe9a0', skin: '#ffe7dd', hair: '#ffc2ea', hair2: '#9fe8ff' },
    stats: { weight: 97, runSpeed: 360, airSpeed: 360, jumpVel: 860, airJumpVel: 850, gravity: 2200, fallSpeed: 950, hurtW: 34, hurtH: 80, height: 82 },
    glyph: ['光線', '分裂', '封印'],
    moves: buildMoves({
      speed: 0.98, power: 0.90, reach: 54, effect: 'burst', projKind: 'prism',
      jab: { hits: 3, dmg: [3, 3, 6] },
      fwd: { dmg: 10, vx: 130, w: 78, h: 64 },
      back: { dmg: 10, w: 80, h: 68 },
      air: { hits: 2, dmg: [3, 5], size: 0.98 },
      airF: { dmg: 10, w: 76, h: 64 },
      airB: { dmg: 10, w: 78, h: 68 },
      kGround: { dur: 0.60, proj: { kind: 'prism', beam: true, ox: 24, oy: -52, speed: 0, vAngle: 0, w: 560, h: 28, life: 0.38, damage:5, angle: 34, bkb: 330, kbg: 4.8, rehit: 0.07, pierce: true, status: { type: 'silence', dur: 1.0 } } },
      kGF: { vx: 420, dmg: 10, dur: 0.54, w: 80, h: 62 },
      kGB: { dmg: 8, proj: { ox: -48, oy: -48, speed: 520, vAngle: 0, w: 36, h: 36, life: 0.95, damage: 5, angle: 32, bkb: 280, kbg: 3.0 } },
      kAir: { lift: -175, dmg: 7, w: 116, h: 88 },
      kAF: { proj: { ox: 42, oy: -52, speed: 520, vAngle: -12, w: 36, h: 36, life: 0.95, damage: 6, angle: 38, bkb: 285, kbg: 3.4, gravity: 120 }, lift: -80 },
      kAB: { proj: { ox: -44, oy: -48, speed: 500, vAngle: 0, w: 34, h: 34, life: 0.9, damage: 5, angle: 34, bkb: 280, kbg: 3.0 } },
      L: { vy: -925, vx: 90, drift: 0.95, dmg: 10, hw: 86, hh: 116 }
    }, ['プリズム三連', '虹光斬り', '反射の輪', '虹色回転', 'プリズムダイブ', '後方虹光', 'レインボーレーザー', '虹の突進', '後方光弾', 'プリズムバースト', '空中光線', '後方屈折', '虹の架け橋']),
    range: 60, projectileMove: 'k_ground', projRange: 580
  };

  /* ---------------------------------------------------------
   *  ハナビ — 花火職人の少女（華・重力付き花火弾＆大爆発）
   * --------------------------------------------------------- */
  const hanabi = {
    id: 'hanabi', name: 'ハナビ', reading: 'HANABI', title: '花火職人の少女',
    catch: '「ドーン！って、いっちゃうよ！」',
    profile: '山なりに投げた花火弾が落下地点で大爆発する遠距離型。爆風は広く、当てれば燃焼で追い打ちできる。',
    theme: 'firework',
    colors: { main: '#ff8a3d', sub: '#ffd166', dark: '#2a1a4a', light: '#fff3dd', glow: '#ffb347', skin: '#ffe5cf', hair: '#ff9d5c', hair2: '#ffe36e' },
    stats: { weight: 88, runSpeed: 410, airSpeed: 365, jumpVel: 880, airJumpVel: 840, gravity: 2250, fallSpeed: 1000, hurtW: 34, hurtH: 80, height: 70 },
    glyph: ['花火', '爆発', '燃焼'],
    moves: buildMoves({
      speed: 0.96, power: 1.02, reach: 56, effect: 'blunt', projKind: 'firework',
      jab: { hits: 3, dmg: [4, 4, 7] },
      fwd: { dmg: 12, vx: 160, w: 82, h: 64 },
      back: { dmg: 12, w: 84, h: 70 },
      air: { hits: 2, dmg: [4, 6], size: 1.0 },
      airF: { dmg: 12, w: 80, h: 64 },
      airB: { dmg: 12, w: 84, h: 70 },
      kGround: { dur: 0.56, proj: { ox: 56, oy: -54, speed: 600, vAngle: 28, w: 30, h: 30, life: 1.4, damage: 12, angle: 42, bkb: 310, kbg: 4.2, gravity: 720, blast: { kind: 'burst', w: 170, h: 150, life: 0.50, damageMul: 1.7 } } },
      kGF: { vx: 500, dmg: 16, dur: 0.58, w: 88, h: 64, y: -48 },
      kGB: { dmg: 12, proj: { ox: -50, oy: -46, speed: 460, vAngle: 30, w: 26, h: 26, life: 1.1, damage: 5, angle: 36, bkb: 285, kbg: 3.2, gravity: 900, blast: { kind: 'burst', w: 112, h: 100, life: 0.50, damageMul: 1.4 } } },
      kAir: { lift: -170, dmg: 10, w: 118, h: 88 },
      kAF: { proj: { ox: 42, oy: -52, speed: 560, vAngle: 18, w: 28, h: 28, life: 1.1, damage: 6, angle: 38, bkb: 290, kbg: 3.4, gravity: 640, blast: { kind: 'burst', w: 128, h: 118, life: 0.50, damageMul: 1.5 } }, lift: -80 },
      kAB: { proj: { ox: -44, oy: -46, speed: 460, vAngle: 24, w: 26, h: 26, life: 1.0, damage: 5, angle: 34, bkb: 285, kbg: 3.2, gravity: 820, blast: { kind: 'burst', w: 108, h: 96, life: 0.50, damageMul: 1.4 } } },
      L: { vy: -940, vx: 90, drift: 0.95, dmg: 11, hw: 88, hh: 118 }
    }, ['線香花火三連', '打ち上げ一閃', '火花返し', '花火回転', '落下花火', '後方火花', '打ち上げ花火', 'ロケットタックル', '後方小型花火', '大輪の花', '空中線香花火', '後方導火線', 'フィナーレ']),
    range: 62, projectileMove: 'k_ground', projRange: 560
  };

  /* ---------------------------------------------------------
   *  ネネ — 泡沫の魔女（泡・低速で漂う多段泡弾＆混乱）
   * --------------------------------------------------------- */
  const nene = {
    id: 'nene', name: 'ネネ', reading: 'NENE', title: '泡沫の魔女',
    catch: '「ぱちんって割れたら、ネネ中で会いましょう。」',
    profile: 'ふわふわと漂う泡を操る低重量の浮遊型。泡はゆっくり進んで残り、触れると混乱させる。打たれ弱いが空中機動は随一。',
    theme: 'bubble',
    colors: { main: '#7fe3ff', sub: '#ffc2e8', dark: '#1c3a66', light: '#eefcff', glow: '#a8f0ff', skin: '#ffe8e0', hair: '#bfefff', hair2: '#ffc2e8' },
    stats: { weight: 80, runSpeed: 320, airSpeed: 520, jumpVel: 880, airJumpVel: 960, gravity: 1650, fallSpeed: 630, hurtW: 32, hurtH: 76, height: 74 },
    glyph: ['浮遊', '泡弾', '混乱'],
    moves: buildMoves({
      speed: 1.0, power: 0.86, reach: 48, effect: 'blunt', projKind: 'bubble',
      jab: { hits: 2, dmg: [4, 6] },
      fwd: { dmg: 12, vx: 120, w: 74, h: 62 },
      back: { dmg: 12, w: 78, h: 68 },
      air: { hits: 3, dmg: [5,7,9], size: 1.52 },
      airF: { dmg: 16, w: 72, h: 62 },
      airB: { dmg: 16, w: 76, h: 68 },
      kGround: { dur: 0.52, proj: { ox: 52, oy: -50, speed: 300, vAngle: 0, w: 48, h: 48, life: 1.9, damage: 5, angle: 30, bkb: 280, kbg: 2.8, waveAmp: 16, waveFreq: 5, linger: 0.95, rehit: 0.35, pierce: true, status: { type: 'confuse', dur: 1.8 } } },
      kGF: { vx: 420, dmg: 14, dur: 0.56, w: 78, h: 64 },
      kGB: { dmg: 13, proj: { ox: -46, oy: -48, speed: 320, vAngle: 0, w: 42, h: 42, life: 1.5, damage: 5, angle: 32, bkb: 280, kbg: 2.8, waveAmp: 12, waveFreq: 5, linger: 0.8, rehit: 0.35, pierce: true } },
      kAir: { lift: -195, dmg: 16, w: 114, h: 86 },
      kAF: { proj: { ox: 42, oy: -52, speed: 340, vAngle: 18, w: 42, h: 42, life: 1.4, damage: 12, angle: 38, bkb: 285, kbg: 3.2, gravity: 120, waveAmp: 12, waveFreq: 5, linger: 0.7, rehit: 0.35, pierce: true }, lift: -80 },
      kAB: { proj: { ox: -42, oy: -48, speed: 320, vAngle: 0, w: 40, h: 40, life: 1.4, damage: 10, angle: 34, bkb: 280, kbg: 2.8, waveAmp: 12, waveFreq: 5, linger: 0.7, rehit: 0.35, pierce: true } },
      L: { vy: -840, vx: 95, drift: 1.15, dmg: 16, scale: 0.16, hw: 84, hh: 112, dur: 0.56 }
    }, ['泡二連', 'バブルタッチ', 'はじける返し', '泡スピン', 'ふわふわダイブ', '後方泡', '泡沫弾', 'バブルダッシュ', '後方漂い泡', 'バブルバースト', '空中泡', '後方泡沫', 'ふわりライズ']),
    range: 54, projectileMove: 'k_ground', projRange: 420
  };

  /* ---------------------------------------------------------
   *  ザラ — 砂塵の踊り子（砂・砂波弾＆鈍足）
   * --------------------------------------------------------- */
  const zara = {
    id: 'zara', name: 'ザラ', reading: 'ZARA', title: '砂塵の踊り子',
    catch: '「砂の舞に、足を取られるわよ。」',
    profile: '舞うように砂の波を放つ高速型。うねる砂波は地面を這って進み、当たった相手の足を鈍らせる。',
    theme: 'sand',
    colors: { main: '#f2c14e', sub: '#7fe0d0', dark: '#4a3720', light: '#fff7dd', glow: '#ffd76b', skin: '#f0c9a4', hair: '#6b4a2a', hair2: '#f2c14e' },
    stats: { weight: 95, runSpeed: 550, airSpeed: 380, jumpVel: 890, airJumpVel: 850, gravity: 2300, fallSpeed: 1040, hurtW: 35, hurtH: 82, height: 82 },
    glyph: ['砂波', '鈍足', '機動'],
    moves: buildMoves({
      speed: 1.02, power: 0.98, reach: 64, effect: 'slash', projKind: 'sand',
      jab: { hits: 3, dmg: [4, 3, 7] },
      fwd: { dmg: 14, vx: 200, w: 88, h: 64, angle: 34 },
      back: { dmg: 12, w: 90, h: 70 },
      air: { hits: 2, dmg: [4, 6], size: 1.02 },
      airF: { dmg: 14, w: 84, h: 64 },
      airB: { dmg: 12, w: 86, h: 70 },
      kGround: { dur: 0.52, proj: { ox: 56, oy: -46, speed: 480, vAngle: 0, w: 64, h: 44, life: 1, damage: 2, angle: 30, bkb: 290, kbg: 3.2, waveAmp: 16, waveFreq: 7, linger: 0.55, rehit: 0.05, pierce: true, status: { type: 'slow', dur: 1.4 } } },
      kGF: { vx: 560, hits: 2, dmgArr: [5, 8], dur: 0.58, w: 90, h: 64, y: -46 },
      kGB: { dmg: 10, proj: { ox: -50, oy: -46, speed: 460, vAngle: 0, w: 46, h: 38, life: 0.95, damage: 5, angle: 32, bkb: 285, kbg: 3.0, waveAmp: 12, waveFreq: 7, linger: 0.45, rehit: 0.28, pierce: true } },
      kAir: { lift: -170, dmg: 8, w: 118, h: 88 },
      kAF: { proj: { ox: 42, oy: -50, speed: 480, vAngle: -12, w: 46, h: 38, life: 1.0, damage: 6, angle: 38, bkb: 290, kbg: 3.4, gravity: 160, waveAmp: 14, waveFreq: 7, linger: 0.45, rehit: 0.28, pierce: true }, lift: -80 },
      kAB: { proj: { ox: -44, oy: -46, speed: 460, vAngle: 0, w: 44, h: 36, life: 0.95, damage: 5, angle: 34, bkb: 285, kbg: 3.0, waveAmp: 12, waveFreq: 7, linger: 0.45, rehit: 0.28, pierce: true } },
      L: { vy: -950, vx: 95, drift: 0.98, dmg: 11, hw: 88, hh: 118 }
    }, ['砂舞三連', 'サンドステップ', '舞い戻り', '砂塵旋風', '砂落とし', '後方砂払い', '砂波弾', '流砂タックル', '後方砂しぶき', '砂嵐の舞', '空中砂舞', '後方砂波', '砂塵昇り']),
    range: 70, projectileMove: 'k_ground', projRange: 520
  };

  /* ---------------------------------------------------------
   *  フミカ — 紙符の陰陽師（符・貼り付いて爆ぜる符＆封印/呪い）
   * --------------------------------------------------------- */
  const fumika = {
    id: 'fumika', name: 'フミカ', reading: 'FUMIKA', title: '紙符の陰陽師',
    catch: '「急急如律令——あなたの術、封じます。」',
    profile: '紙符を投げ、当たると炸裂させて相手の必殺技を封じる陰陽師。呪いの符も操り、相手の力を削ぐ。',
    theme: 'talisman',
    colors: { main: '#ff5c6c', sub: '#ffe36e', dark: '#2a1c48', light: '#fff2e8', glow: '#ff8a7a', skin: '#ffe7d8', hair: '#3a2b5a', hair2: '#ff5c6c' },
    stats: { weight: 96, runSpeed: 385, airSpeed: 365, jumpVel: 870, airJumpVel: 830, gravity: 2250, fallSpeed: 980, hurtW: 34, hurtH: 80, height: 77 },
    glyph: ['符術', '封印', '呪い'],
    moves: buildMoves({
      speed: 0.99, power: 0.96, reach: 58, effect: 'slash', projKind: 'paper',
      jab: { hits: 3, dmg: [4, 7, 7] },
      fwd: { dmg: 14, vx: 150, w: 82, h: 64 },
      back: { dmg: 16, w: 84, h: 70 },
      air: { hits: 2, dmg: [10, 5], size: 1.0 },
      airF: { dmg: 11, w: 80, h: 64 },
      airB: { dmg: 11, w: 82, h: 70 },
      kGround: { dur: 0.52, proj: { ox: 58, oy: -50, speed: 580, vAngle: 0, w: 32, h: 44, life: 0.4, damage: 10, angle: 30, bkb: 285, kbg: 3.2, blast: { kind: 'paper', w: 116, h: 104, life: 1.18, damageMul: 1.65 } } },
      kGF: { vx: 500, dmg: 14, dur: 0.56, w: 86, h: 62 },
      kGB: { dmg: 9, proj: { ox: -48, oy: -48, speed: 520, vAngle: 0, w: 30, h: 42, life: 0.9, damage: 5, angle: 32, bkb: 285, kbg: 3.0 } },
      kAir: { lift: -170, dmg: 8, w: 116, h: 88 },
      kAF: { proj: { ox: 42, oy: -52, speed: 520, vAngle: -14, w: 30, h: 42, life: 0.95, damage: 6, angle: 38, bkb: 290, kbg: 3.4, gravity: 160 }, lift: -80 },
      kAB: { proj: { ox: -44, oy: -48, speed: 500, vAngle: 0, w: 30, h: 42, life: 0.9, damage: 5, angle: 34, bkb: 285, kbg: 3.0 } },
      L: { vy: -940, vx: 90, drift: 0.95, dmg: 10, hw: 86, hh: 116 }
    }, ['符三連', '破邪の一閃', '裏符', '符回転', '符落とし', '後方符', '爆裂符', '符術突進', '後方封符', '符爆発', '空中符', '後方呪符', '急急如律令']),
    range: 64, projectileMove: 'k_ground', projRange: 600
  };

  /* ---------------------------------------------------------
   *  ルリ — 宝掘りのドリル娘（宝・貫通多段ドリル＆アーマー突進）
   * --------------------------------------------------------- */
  const ruri = {
    id: 'ruri', name: 'ルリ', reading: 'RURI', title: '宝掘りのドリル娘',
    catch: '「掘り当てた宝物、ぜんぶ持ってくね！」',
    profile: '回転ドリルで相手を貫くパワー型。結晶弾は貫通しながら多段ヒットし、アーマー付きの突進で押し切る。',
    theme: 'gem',
    colors: { main: '#39d6c8', sub: '#ffd166', dark: '#173c4a', light: '#e8fff9', glow: '#6ff0e2', skin: '#ffe3cf', hair: '#2fb8b0', hair2: '#ffd166' },
    stats: { weight: 108, runSpeed: 600, airSpeed: 300, jumpVel: 800, airJumpVel: 800, gravity: 2420, fallSpeed: 1240, hurtW: 38, hurtH: 84, height: 84 },
    glyph: ['ドリル', '貫通', 'アーマー'],
    moves: buildMoves({
      speed: 0.92, power: 1.06, reach: 66, effect: 'thrust', projKind: 'drill',
      poses: { j_ground_forward: 'thrust', j_air_forward: 'thrust' },
      jab: { hits: 3, dmg: [4, 6, 8] },
      fwd: { dmg: 17, vx: 180, w: 92, h: 60, angle: 34 },
      back: { dmg: 14, w: 90, h: 68 },
      air: { hits: 2, dmg: [6, 7], size: 1.04 },
      airF: { dmg: 14, w: 88, h: 60 },
      airB: { dmg: 13, w: 88, h: 70 },
      kGround: { dur: 0.54, proj: { ox: 58, oy: -50, speed: 620, vAngle: 0, w: 46, h: 32, life: 0.85, damage: 8, angle: 26, bkb: 285, kbg: 3.3, pierce: true, rehit: 0.08 } },
      kGF: { vx: 580, hits: 3, dmgArr: [4, 6, 7], dur: 0.62, w: 92, h: 58, y: -48, armor: [0.08, 0.34], angle: 36, bkb: 360, kbg: 7.0 },
      kGB: { dmg: 12, proj: { ox: -50, oy: -48, speed: 560, vAngle: 0, w: 40, h: 30, life: 0.75, damage: 7, angle: 30, bkb: 280, kbg: 3.0, pierce: true, rehit: 0.08 } },
      kAir: { lift: -160, dmg: 10, w: 122, h: 88 },
      kAF: { proj: { ox: 44, oy: -50, speed: 600, vAngle: -10, w: 42, h: 30, life: 0.8, damage: 7, angle: 34, bkb: 290, kbg: 3.2, gravity: 160, pierce: true, rehit: 0.08 }, lift: -75 },
      kAB: { proj: { ox: -44, oy: -46, speed: 560, vAngle: 0, w: 40, h: 30, life: 0.75, damage: 6, angle: 32, bkb: 285, kbg: 3.0, pierce: true, rehit: 0.08 } },
      L: { vy: -1100, vx: 65, drift: 0.6, dmg: 13, scale: 0.26, armor: [0.03, 0.20], hw: 88, hh: 124, until: 0.27 }
    }, ['ドリル三連', '岩盤突破', '後方掘削', 'ドリルスピン', '落下ドリル', '後方ドリル', '結晶ドリル弾', 'アーマードリル', '後方結晶弾', 'クリスタルバースト', '空中ドリル', '後方結晶', '大深度ライズ']),
    range: 74, projectileMove: 'k_ground', projRange: 500
  };

  /* ---------------------------------------------------------
   *  ネフェル — 古代の包帯姫（古・包帯の引き寄せ＆スカラベ降下弾）
   * --------------------------------------------------------- */
  const nefer = {
    id: 'nefer', name: 'ネフェル', reading: 'NEFER', title: '古代の包帯姫',
    catch: '「いにしえの呪いで、あなたを縛るわ。」',
    profile: '長い包帯を投げて相手を引き寄せ、スカラベの群れを降らせる古代の姫。当てた相手を拘束してから追撃する。',
    theme: 'ancient',
    colors: { main: '#ffd166', sub: '#39d6c8', dark: '#2e2a3f', light: '#fff6dd', glow: '#ffe08a', skin: '#e8c6a8', hair: '#2e2a3f', hair2: '#ffd166' },
    stats: { weight: 92, runSpeed: 430, airSpeed: 340, jumpVel: 860, airJumpVel: 810, gravity: 2280, fallSpeed: 1050, hurtW: 36, hurtH: 82, height: 86 },
    glyph: ['包帯', '拘束', 'スカラベ'],
    moves: buildMoves({
      speed: 0.95, power: 0.96, reach: 80, effect: 'slash', projKind: 'lasso',
      jab: { hits: 3, dmg: [4, 4, 7] },
      fwd: { dmg: 18, vx: 150, w: 100, h: 56, y: -50, angle: 34 },
      back: { dmg: 10, w: 96, h: 68 },
      air: { hits: 2, dmg: [4, 6], size: 1.06 },
      airF: { dmg: 10, w: 92, h: 60 },
      airB: { dmg: 10, w: 92, h: 70 },
      kGround: { dur: 0.56, proj: { ox: 78, oy: -48, speed: 720, vAngle: 0, w: 52, h: 28, life: 0.8, damage: 18, angle: 30, bkb: 300, kbg: 3.3, hook: 680 } },
      kGF: { vx: 500, dmg: 12, dur: 0.58, w: 104, h: 56, y: -50, angle: 36 },
      kGB: { dmg: 10, proj: { ox: -64, oy: -48, speed: 620, vAngle: 0, w: 46, h: 26, life: 0.7, damage: 5, angle: 32, bkb: 295, kbg: 3.0, hook: 520 } },
      kAir: { lift: -165, dmg: 8, w: 124, h: 86 },
      kAF: { proj: { ox: 42, oy: -54, speed: 420, vAngle: 20, w: 30, h: 30, life: 1.0, damage: 8, angle: 36, bkb: 285, kbg: 3.2, gravity: 180, dropInt: 0.16, dropCount: 3, dropKind: 'scarab' }, lift: -80 },
      kAB: { proj: { ox: -44, oy: -46, speed: 560, vAngle: 0, w: 42, h: 26, life: 0.7, damage: 5, angle: 34, bkb: 290, kbg: 3.0, hook: 460 } },
      L: { vy: -945, vx: 85, drift: 0.92, dmg: 11, hw: 92, hh: 118 }
    }, ['包帯三連', 'ラッソーウィップ', '後方包帯', '包帯旋風', '古代の落とし', 'バックバインド', '引き寄せ包帯', '包帯ダッシュ', '後方拘束', 'スカラベの舞', '空中包帯', '後方スカラベ', 'ファラオライズ']),
    range: 86, projectileMove: 'k_ground', projRange: 700
  };

  /* ---------------------------------------------------------
   *  ティア — 錬金調合師（錬・調合瓶＆技ごとに異なる属性）
   * --------------------------------------------------------- */
  const tia = {
    id: 'tia', name: 'ティア', reading: 'TIA', title: '錬金調合師',
    catch: '「よく混ぜて……はい、いい反応が出た！」',
    profile: '調合した薬品の瓶を投げ分ける錬金術師。技ごとに燃焼・感電・氷結と異なる属性が乗り、爆発する瓶で広範囲を焼く。',
    theme: 'alchemy',
    colors: { main: '#5fe3a1', sub: '#c78bff', dark: '#1e3a34', light: '#eafff4', glow: '#8ff5c2', skin: '#ffe5d4', hair: '#7fd8b0', hair2: '#c78bff' },
    stats: { weight: 88, runSpeed: 395, airSpeed: 370, jumpVel: 875, airJumpVel: 840, gravity: 2220, fallSpeed: 990, hurtW: 34, hurtH: 80, height: 82 },
    glyph: ['調合', '多属性', '爆発'],
    moves: buildMoves({
      speed: 0.98, power: 0.95, reach: 54, effect: 'blunt', projKind: 'flask',
      jab: { hits: 3, dmg: [4, 3, 6] },
      fwd: { dmg: 15, vx: 150, w: 78, h: 64 },
      back: { dmg: 9, w: 80, h: 68 },
      air: { hits: 2, dmg: [3, 6], size: 0.98 },
      airF: { dmg: 9, w: 76, h: 64 },
      airB: { dmg: 9, w: 80, h: 68 },
      kGround: { dur: 0.54, proj: { ox: 56, oy: -52, speed: 540, vAngle: 0, w: 42, h: 42, life: 1.1, damage: 18, angle: 30, bkb: 290, kbg: 3.2, gravity: 240, blast: { kind: 'flask', w: 124, h: 104, life: 0.18, damageMul: 1.35 } } },
      kGF: { vx: 480, dmg: 11, dur: 0.56, w: 84, h: 62 },
      kGB: { dmg: 9, proj: { ox: -48, oy: -46, speed: 480, vAngle: 18, w: 38, h: 38, life: 1.0, damage: 15, angle: 32, bkb: 285, kbg: 3.1, gravity: 420 } },
      kAir: { lift: -170, dmg: 8, w: 116, h: 88 },
      kAF: { proj: { ox: 42, oy: -52, speed: 500, vAngle: -16, w: 38, h: 38, life: 1.0, damage: 18, angle: 38, bkb: 290, kbg: 3.4, gravity: 260 }, lift: -80 },
      kAB: { proj: { ox: -44, oy: -46, speed: 470, vAngle: 14, w: 36, h: 36, life: 0.95, damage: 15, angle: 34, bkb: 285, kbg: 3.1, gravity: 380 } },
      L: { vy: -940, vx: 90, drift: 0.95, dmg: 10, hw: 86, hh: 116 }
    }, ['調合三連', 'フラスコフラリッシュ', 'こぼれ返し', '攪拌スピン', '沈殿ダイブ', '後方調合', 'バーンフラスコ', '錬金ダッシュ', '後方ショック瓶', 'エクスプロージョン', '空中フリーズ瓶', '後方氷結瓶', '大錬成ライズ']),
    range: 60, projectileMove: 'k_ground', projRange: 560
  };

  /* ---------------------------------------------------------
   *  パティ — 甘味のパティシエ（菓・バウンドする飴弾＆放物線のお菓子）
   * --------------------------------------------------------- */
  const pati = {
    id: 'pati', name: 'パティ', reading: 'PATI', title: '甘味のパティシエ',
    catch: '「はい、できたての甘い一撃をどうぞ！」',
    profile: '跳ねる飴玉と山なりに飛ぶお菓子を投げるクセ者。バウンドする弾は地面に当たっても消えず、甘い香りで相手を鈍らせる。',
    theme: 'sweets',
    colors: { main: '#ff8fb8', sub: '#ffe8c2', dark: '#5a2a44', light: '#fff2f8', glow: '#ffb3d1', skin: '#ffe7d8', hair: '#ffb3d1', hair2: '#8a4a2a' },
    stats: { weight: 90, runSpeed: 415, airSpeed: 360, jumpVel: 865, airJumpVel: 825, gravity: 2280, fallSpeed: 1020, hurtW: 35, hurtH: 80, height: 80 },
    glyph: ['バウンド', '放物線', '鈍足'],
    moves: buildMoves({
      speed: 0.99, power: 0.98, reach: 56, effect: 'blunt', projKind: 'candy',
      jab: { hits: 3, dmg: [4, 3, 7] },
      fwd: { dmg: 10, vx: 160, w: 80, h: 64 },
      back: { dmg: 9, w: 82, h: 68 },
      air: { hits: 2, dmg: [4, 6], size: 1.0 },
      airF: { dmg: 10, w: 78, h: 64 },
      airB: { dmg: 10, w: 82, h: 68 },
      kGround: { dur: 0.52, proj: { ox: 54, oy: -52, speed: 600, vAngle: 12, w: 34, h: 34, life: 1.6, damage: 35, angle: 32, bkb: 285, kbg: 3.2, gravity: 800, bounce: 2, bounceDamp: 1.62 } },
      kGF: { vx: 500, hits: 2, dmgArr: [5, 8], dur: 0.56, w: 84, h: 62, y: -46 },
      kGB: { dmg: 9, proj: { ox: -48, oy: -46, speed: 520, vAngle: 14, w: 30, h: 30, life: 1.1, damage: 35, angle: 32, bkb: 285, kbg: 3.0, gravity: 760, bounce: 1, bounceDamp: 1.6 } },
      kAir: { lift: -170, dmg: 8, w: 116, h: 88 },
      kAF: { proj: { ox: 42, oy: -52, speed: 500, vAngle: 40, w: 40, h: 36, life: 1.5, damage: 32, angle: 36, bkb: 290, kbg: 3.4, gravity: 900 }, lift: -80 },
      kAB: { proj: { ox: -44, oy: -46, speed: 500, vAngle: 12, w: 30, h: 30, life: 1.1, damage: 30, angle: 34, bkb: 285, kbg: 3.0, gravity: 760, bounce: 1, bounceDamp: 1.6 } },
      L: { vy: -940, vx: 90, drift: 0.95, dmg: 10, hw: 86, hh: 116 }
    }, ['お菓子三連撃', 'クリームクロー', 'こぼれチョコ', 'キャンディスピン', 'シュークリーム落とし', '後方クッキー', 'バウンドキャンディ', 'パティシエダッシュ', '後方グミ', 'スイーツパレード', '空中ケーキ', '後方マカロン', 'デコレーションライズ']),
    range: 62, projectileMove: 'k_ground', projRange: 600
  };

  /* ---------------------------------------------------------
   *  ハルカ — 蒼穹のブーメラン使い（空・往復貫通ブーメラン）
   * --------------------------------------------------------- */
  const haruka = {
    id: 'haruka', name: 'ハルカ', reading: 'HARUKA', title: '蒼穹のブーメラン使い',
    catch: '「風を切って、戻ってくるまでが私の間合い。」',
    profile: 'ブーメランを投げて行きと帰りで二度斬る浮遊型。低めの重力で長く宙に留まり、立体的に相手をかく乱する。',
    theme: 'sky',
    colors: { main: '#6fc8ff', sub: '#fff6c2', dark: '#1f3d70', light: '#eef9ff', glow: '#9fdcff', skin: '#ffe6d5', hair: '#8fd6ff', hair2: '#fff6c2' },
    stats: { weight: 88, runSpeed: 600, airSpeed: 540, jumpVel: 1000, airJumpVel: 980, gravity: 2100, fallSpeed: 700, hurtW: 34, hurtH: 80, height: 82 },
    glyph: ['往復', '貫通', '浮遊'],
    moves: buildMoves({
      speed: 1.0, power: 0.96, reach: 62, effect: 'slash', projKind: 'boomerang',
      jab: { hits: 3, dmg: [4, 3, 7] },
      fwd: { dmg: 16, vx: 180, w: 84, h: 64 },
      back: { dmg: 9, w: 86, h: 68 },
      air: { hits: 4, dmg: [4,4,4,6], size: 1.0 },
      airF: { dmg: 10, w: 80, h: 64 },
      airB: { dmg: 10, w: 84, h: 68 },
      kGround: { dur: 0.50, proj: { ox: 54, oy: -52, speed: 660, vAngle: 0, w: 40, h: 40, life: 1.5, damage: 7, angle: 32, bkb: 290, kbg: 3.2, returning: true, boomDelay: 0.38, boomDecel: 480, pierce: true } },
      kGF: { vx: 520, dmg: 11, dur: 0.56, w: 86, h: 62 },
      kGB: { dmg: 9, proj: { ox: -48, oy: -48, speed: 560, vAngle: 0, w: 36, h: 36, life: 1.2, damage: 5, angle: 32, bkb: 285, kbg: 3.0, returning: true, boomDelay: 0.32, boomDecel: 460, pierce: true } },
      kAir: { lift: -190, dmg: 8, w: 116, h: 88 },
      kAF: { proj: { ox: 42, oy: -52, speed: 600, vAngle: -10, w: 38, h: 38, life: 1.4, damage: 6, angle: 38, bkb: 290, kbg: 3.4, returning: true, boomDelay: 0.36, boomDecel: 460, pierce: true }, lift: -85 },
      kAB: { proj: { ox: -44, oy: -48, speed: 540, vAngle: 0, w: 36, h: 36, life: 1.2, damage: 5, angle: 34, bkb: 285, kbg: 3.0, returning: true, boomDelay: 0.32, boomDecel: 440, pierce: true } },
      L: { vy: -900, vx: 105, drift: 1.1, dmg: 10, scale: 0.18, hw: 86, hh: 114, dur: 0.56 }
    }, ['旋風三連', 'スカイスラッシュ', '後方旋風', 'ブーメランスピン', '空中滑空斬り', '後方風斬り', '往復ブーメラン', '蒼穹ダッシュ', '後方帰還弾', 'スカイバースト', '空中ブーメラン', '後方旋風弾', '蒼穹の舞']),
    range: 68, projectileMove: 'k_ground', projRange: 640
  };

  /* ---------------------------------------------------------
   *  クルリ — 独楽の曲芸師（転・回転して留まる独楽弾＆曲芸キック）
   * --------------------------------------------------------- */
  const kururi = {
    id: 'kururi', name: 'クルリ', reading: 'KURURI', title: '独楽の曲芸師',
    catch: '「くるくる回って、目が回る前に決めちゃうよ！」',
    profile: '独楽を放ってその場で回転させ、多段ヒットさせる曲芸師。軽やかな身のこなしと曲芸キックで翻弄する。',
    theme: 'spin',
    colors: { main: '#ff6b6b', sub: '#ffd166', dark: '#2a2d5a', light: '#fff3e6', glow: '#ff9a8a', skin: '#ffe5d2', hair: '#5ad1c8', hair2: '#ffd166' },
    stats: { weight: 86, runSpeed: 480, airSpeed: 380, jumpVel: 890, airJumpVel: 850, gravity: 2350, fallSpeed: 1050, hurtW: 34, hurtH: 80, height: 80 },
    glyph: ['多段', '残置', '曲芸'],
    moves: buildMoves({
      speed: 1.02, power: 0.98, reach: 58, effect: 'blunt', projKind: 'top',
      jab: { hits: 3, dmg: [4, 9, 7] },
      fwd: { dmg: 10, vx: 190, w: 82, h: 64 },
      back: { dmg: 9, w: 84, h: 68 },
      air: { hits: 2, dmg: [8, 6], size: 1.0 },
      airF: { dmg: 10, w: 80, h: 64 },
      airB: { dmg: 10, w: 82, h: 68 },
      kGround: { dur: 0.50, proj: { ox: 54, oy: -48, speed: 380, vAngle: 0, w: 44, h: 44, life: 1.15, damage: 4, angle: 28, bkb: 275, kbg: 2.8, wobble: 8, linger: 0.5, rehit: 0.09, pierce: true, status: { type: 'slow', dur: 1.0 } } },
      kGF: { vx: 520, hits: 2, dmgArr: [5, 8], dur: 0.56, w: 84, h: 62, y: -46 },
      kGB: { dmg: 9, proj: { ox: -48, oy: -48, speed: 440, vAngle: 0, w: 38, h: 38, life: 0.9, damage: 5, angle: 32, bkb: 280, kbg: 3.0, wobble: 8, pierce: true, rehit: 0.2 } },
      kAir: { lift: -175, dmg: 8, w: 116, h: 88 },
      kAF: { vx: 560, vy: -80, dmg: 11, w: 84, h: 78, dur: 0.48, y: -48, angle: 32, bkb: 340, kbg: 6.4 },
      kAB: { proj: { ox: -44, oy: -48, speed: 440, vAngle: 0, w: 38, h: 38, life: 0.9, damage: 5, angle: 32, bkb: 280, kbg: 3.0, wobble: 8, pierce: true, rehit: 0.2 } },
      L: { vy: -940, vx: 95, drift: 0.98, dmg: 10, hw: 86, hh: 116 }
    }, ['独楽三連撃', 'スピニングキック', '逆回転', 'クルクルスピン', '空中独楽', 'バックターン', '回転独楽弾', '曲芸ダッシュ', '後方独楽', '大回転バースト', '曲芸キック', '後方回転弾', '曲芸ライズ']),
    range: 64, projectileMove: 'k_ground', projRange: 460
  };

  /* ---------------------------------------------------------
   *  ロザリー — 狙撃の銃士（銃・高速長射程の単発弾＆銃床近接）
   * --------------------------------------------------------- */
  const rosalie = {
    id: 'rosalie', name: 'ロザリー', reading: 'ROSALIE', title: '狙撃の銃士',
    catch: '「狙った獲物は、逃がさないわ。」',
    profile: '超高速の単発銃弾で遠くから狙い撃つ銃士。一発は強力だが発射後の隙は大きい。近づかれたら銃床で叩き返す。',
    theme: 'gun',
    colors: { main: '#c9d6e8', sub: '#ffd166', dark: '#1c2238', light: '#f2f6ff', glow: '#ffdf8a', skin: '#ffe4d2', hair: '#d4b06a', hair2: '#3a4468' },
    stats: { weight: 92, runSpeed: 380, airSpeed: 330, jumpVel: 855, airJumpVel: 800, gravity: 2420, fallSpeed: 1120, hurtW: 36, hurtH: 84, height: 86 },
    glyph: ['狙撃', '長射程', '隙あり'],
    moves: buildMoves({
      speed: 0.90, power: 1.04, reach: 68, effect: 'blunt', projKind: 'bullet',
      jab: { hits: 3, dmg: [4, 4, 8] },
      fwd: { dmg: 11, vx: 150, w: 92, h: 62 },
      back: { dmg: 11, w: 92, h: 68 },
      air: { hits: 2, dmg: [4, 7], size: 1.04 },
      airF: { dmg: 11, w: 88, h: 62 },
      airB: { dmg: 10, w: 88, h: 68 },
      kGround: { dur: 0.50, t: 0.05, recoil: 130, proj: { ox: 76, oy: -52, speed: 2000, vAngle: 0, w: 54, h: 16, life: 0.9, damage: 32, angle: 30, bkb: 340, kbg: 15.4, damageScale: 1.5 } },
      kGF: { vx: 420, dmg: 13, dur: 0.56, w: 92, h: 64, y: -48, angle: 38, bkb: 380, kbg: 8.0 },
      kGB: { dmg: 11, proj: { ox: -60, oy: -48, speed: 1100, vAngle: 0, w: 34, h: 14, life: 0.55, damage: 10, angle: 30, bkb: 290, kbg: 3.0 } },
      kAir: { lift: -160, dmg: 9, w: 120, h: 86 },
      kAF: { vx: 480, vy: -40, dmg: 11, w: 88, h: 64, dur: 0.48, y: -48, angle: 34, bkb: 340, kbg: 6.2 },
      kAB: { proj: { ox: -56, oy: -46, speed: 1000, vAngle: 0, w: 32, h: 14, life: 0.5, damage: 9, angle: 32, bkb: 285, kbg: 3.0 } },
      L: { vy: -1000, vx: 60, drift: 0.65, dmg: 13, scale: 0.24, hw: 88, hh: 124, until: 0.27 }
    }, ['銃床三連', 'ライフルバット', '後方銃床', 'バットスピン', '狙撃落下', '後方一撃', 'スナイパーライフル', '銃床タックル', '後方拳銃', 'マグナムショット', '空中狙撃', '後方速射', '狙撃手の帰還']),
    range: 74, projectileMove: 'k_ground', projRange: 1000
  };

  /* ---------------------------------------------------------
   *  プルル — ぷるぷるの粘体娘（粘・分裂するスライム弾＆高機動）
   * --------------------------------------------------------- */
  const pururu = {
    id: 'pururu', name: 'プルル', reading: 'PURURU', title: 'ぷるぷるの粘体娘',
    catch: '「ぷるんって弾けたら、増えちゃうよ〜。」',
    profile: '飛ばしたスライム弾が当たると分裂する粘体娘。とても軽くて動き回れるが、吹っ飛ばされやすい。',
    theme: 'slime',
    colors: { main: '#7ff0c2', sub: '#a8e6ff', dark: '#1d4a4a', light: '#effff9', glow: '#9ff5d6', skin: '#f0fff8', hair: '#7ff0c2', hair2: '#a8e6ff' },
    stats: { weight: 78, runSpeed: 470, airSpeed: 430, jumpVel: 850, airJumpVel: 900, gravity: 1950, fallSpeed: 880, hurtW: 34, hurtH: 74, height: 72 },
    glyph: ['分裂', '高機動', '軽量'],
    moves: buildMoves({
      speed: 1.0, power: 0.90, reach: 50, effect: 'blunt', projKind: 'slime',
      jab: { hits: 2, dmg: [4, 6] },
      fwd: { dmg: 9, vx: 150, w: 76, h: 62 },
      back: { dmg: 8, w: 78, h: 66 },
      air: { hits: 2, dmg: [4, 4], size: 1.26 },
      airF: { dmg: 9, w: 74, h: 62 },
      airB: { dmg: 9, w: 78, h: 68 },
      kGround: { dur: 0.52, proj: { ox: 52, oy: -46, speed: 750, vAngle: 0, w: 44, h: 40, life: 1.1, damage: 6, angle: 28, bkb: 600, kbg: 1.0, split: 2, splitKind: 'slime', splitSpread: 0.7, splitSpeed: 340 } },
      kGF: { vx: 520, dmg: 10, dur: 0.54, w: 78, h: 62 },
      kGB: { dmg: 8, proj: { ox: -46, oy: -46, speed: 460, vAngle: 0, w: 36, h: 34, life: 0.9, damage: 5, angle: 30, bkb: 280, kbg: 2.8, split: 1, splitKind: 'slime', splitSpread: 0.4, splitSpeed: 300 } },
      kAir: { lift: -185, dmg: 7, w: 114, h: 86 },
      kAF: { proj: { ox: 42, oy: -50, speed: 480, vAngle: -14, w: 36, h: 34, life: 0.95, damage: 6, angle: 36, bkb: 285, kbg: 3.2, gravity: 160, split: 1, splitKind: 'slime', splitSpread: 0.45, splitSpeed: 300 }, lift: -85 },
      kAB: { proj: { ox: -44, oy: -46, speed: 460, vAngle: 0, w: 36, h: 34, life: 0.9, damage: 5, angle: 32, bkb: 280, kbg: 2.8, split: 1, splitKind: 'slime', splitSpread: 0.4, splitSpeed: 300 } },
      L: { vy: -930, vx: 100, drift: 1.05, dmg: 10, hw: 84, hh: 112 }
    }, ['ぷるるん二連', 'スライムタッチ', 'ぷるん返し', 'ぷるぷるスピン', '粘体ダイブ', '後方ぷるん', '分裂スライム弾', 'ぷるるんダッシュ', '後方分裂弾', 'ぷるるんバースト', '空中粘体', '後方ぷるぷる', 'ぷるるんライズ']),
    range: 56, projectileMove: 'k_ground', projRange: 560
  };

  /* ---- 技の追加効果（状態異常・テレポートなど） ---- */
  const TRAITS = {
    mitsuba: {
      '*': { status: { type: 'slow', dur: 0.8 } },
      k_ground: { status: { type: 'slow', dur: 1.5 } },
      k_ground_back: { status: { type: 'slow', dur: 1.0 } },
      k_air_forward: { status: { type: 'slow', dur: 1.0 } },
      k_air_back: { status: { type: 'slow', dur: 1.0 } },
      l: { status: { type: 'slow', dur: 1.0 } }
    },
    rei: {
      k_ground: { status: { type: 'curse', dur: 2.0 } },
      k_ground_forward: { status: { type: 'curse', dur: 0.9 } },
      k_ground_back: { status: { type: 'curse', dur: 1.4 } },
      k_air_forward: { status: { type: 'curse', dur: 1.2 } },
      k_air_back: { status: { type: 'curse', dur: 1.4 } },
      l: { status: { type: 'curse', dur: 1.2 } }
    },
    kagerou: {
      k_ground: { status: { type: 'confuse', dur: 2.0 } },
      k_ground_forward: { status: { type: 'confuse', dur: 0.8 } },
      k_ground_back: { status: { type: 'confuse', dur: 1.4 } },
      k_air_forward: { status: { type: 'confuse', dur: 1.2 } },
      k_air_back: { status: { type: 'confuse', dur: 1.4 } },
      l: { status: { type: 'confuse', dur: 1.0 } }
    },
    kuroha: {
      k_ground: { status: { type: 'curse', dur: 2.0 } },
      k_ground_forward: { status: { type: 'curse', dur: 1.4 } },
      k_ground_back: { status: { type: 'curse', dur: 1.4 } },
      k_air_forward: { status: { type: 'curse', dur: 1.3 } },
      k_air_back: { status: { type: 'curse', dur: 1.4 } },
      l: { status: { type: 'curse', dur: 1.4 } }
    },
    rouge: {
      '*': { status: { type: 'bleed', dur: 1.8, dps: 1.6 }, hit: { lifesteal: 0.3 } },
      k_ground: { status: { type: 'bleed', dur: 2.4, dps: 2.0 } },
      k_ground_forward: { status: { type: 'bleed', dur: 2.0, dps: 1.8 } },
      k_ground_back: { status: { type: 'bleed', dur: 2.0, dps: 1.8 } },
      k_air_forward: { status: { type: 'bleed', dur: 2.0, dps: 1.8 } },
      k_air_back: { status: { type: 'bleed', dur: 2.0, dps: 1.8 } },
      l: { status: { type: 'bleed', dur: 2.0, dps: 1.8 } }
    },
    meru: {
      k_ground: {
        status: { type: 'silence', dur: 2.0 },
        addSpawns: [
          { t: 0.12, proj: { kind: 'card', ox: 54, oy: -52, speed: 720, vAngle: -3, w: 34, h: 42, life: 0.95, damage: 5, angle: 28, bkb: 280, kbg: 3.0, status: { type: 'silence', dur: 1.8 } } },
          { t: 0.20, proj: { kind: 'card', ox: 54, oy: -52, speed: 720, vAngle: 0, w: 34, h: 42, life: 0.95, damage: 5, angle: 28, bkb: 280, kbg: 3.0, status: { type: 'silence', dur: 1.8 } } },
          { t: 0.28, proj: { kind: 'card', ox: 54, oy: -52, speed: 720, vAngle: 3, w: 34, h: 42, life: 0.95, damage: 5, angle: 28, bkb: 280, kbg: 3.0, status: { type: 'silence', dur: 1.8 } } }
        ]
      },
      k_ground_forward: { status: { type: 'silence', dur: 0.8 }, hitScale: { w: 1.55, h: 1.35 }, teleport: { t: 0.09, dx: 110 }, invuln: { t0: 0.06, t1: 0.16 } },
      k_ground_back: { status: { type: 'silence', dur: 0.8 }, teleport: { t: 0.07, dx: -120 }, invuln: { t0: 0.05, t1: 0.14 } },
      k_air_forward: { status: { type: 'silence', dur: 1.4 } },
      k_air_back: { status: { type: 'silence', dur: 1.4 } },
      l: { status: { type: 'silence', dur: 1.2 } }
    },
    sumire: {
      k_ground: { status: { type: 'slow', dur: 1.6 }, status2: { type: 'confuse', dur: 1.2 } },
      k_ground_forward: { status: { type: 'slow', dur: 0.9 } },
      k_ground_back: { status: { type: 'slow', dur: 1.3 }, status2: { type: 'confuse', dur: 1.0 } },
      k_air_forward: { status: { type: 'slow', dur: 1.2 }, status2: { type: 'confuse', dur: 0.9 } },
      k_air_back: { status: { type: 'slow', dur: 1.2 }, status2: { type: 'confuse', dur: 0.9 } },
      l: { status: { type: 'slow', dur: 1.2 } }
    },
    iris: {
      k_ground: { status: { type: 'silence', dur: 1.0 } },
      k_ground_forward: { status: { type: 'silence', dur: 0.6 } },
      k_ground_back: { status: { type: 'silence', dur: 0.9 } },
      k_air_forward: { status: { type: 'silence', dur: 0.9 } },
      k_air_back: { status: { type: 'silence', dur: 0.9 } },
      l: { status: { type: 'silence', dur: 0.8 } }
    },
    hanabi: {
      k_ground: { status: { type: 'burn', dur: 2.0, dps: 2.2 } },
      k_ground_forward: { status: { type: 'burn', dur: 1.2, dps: 1.6 } },
      k_ground_back: { status: { type: 'burn', dur: 1.6, dps: 1.8 } },
      k_air_forward: { status: { type: 'burn', dur: 1.6, dps: 1.8 } },
      k_air_back: { status: { type: 'burn', dur: 1.6, dps: 1.8 } },
      l: { status: { type: 'burn', dur: 1.4, dps: 1.8 } }
    },
    nene: {
      j_ground: { hitScale: { w: 1.35, h: 1.25 } },
      j_ground_forward: { hitScale: { w: 1.35, h: 1.25 } },
      j_ground_back: { hitScale: { w: 1.35, h: 1.25 } },
      j_air: { hitScale: { w: 1.35, h: 1.25 } },
      j_air_forward: { hitScale: { w: 1.35, h: 1.25 } },
      j_air_back: { hitScale: { w: 1.35, h: 1.25 } },
      k_ground: { status: { type: 'confuse', dur: 2.0 } },
      k_ground_forward: { status: { type: 'confuse', dur: 0.9 } },
      k_ground_back: { status: { type: 'confuse', dur: 1.5 } },
      k_air_forward: { status: { type: 'confuse', dur: 1.4 } },
      k_air_back: { status: { type: 'confuse', dur: 1.4 } },
      l: { status: { type: 'confuse', dur: 1.0 } }
    },
    zara: {
      k_ground: { status: { type: 'slow', dur: 1.6 } },
      k_ground_forward: { status: { type: 'slow', dur: 0.9 } },
      k_ground_back: { status: { type: 'slow', dur: 1.3 } },
      k_air_forward: { status: { type: 'slow', dur: 1.1 } },
      k_air_back: { status: { type: 'slow', dur: 1.2 } },
      l: { status: { type: 'slow', dur: 1.2 } }
    },
    fumika: {
      k_ground: { status: { type: 'silence', dur: 1.8 }, status2: { type: 'curse', dur: 1.6 } },
      k_ground_forward: { status: { type: 'curse', dur: 1.0 } },
      k_ground_back: { status: { type: 'silence', dur: 1.4 }, status2: { type: 'curse', dur: 1.2 } },
      k_air_forward: { status: { type: 'silence', dur: 1.2 } },
      k_air_back: { status: { type: 'silence', dur: 1.4 }, status2: { type: 'curse', dur: 1.2 } },
      l: { status: { type: 'curse', dur: 1.3 } }
    },
    ruri: {
      k_ground: { status: { type: 'slow', dur: 0.8 } },
      k_ground_forward: { status: { type: 'slow', dur: 1.0 } },
      k_ground_back: { status: { type: 'slow', dur: 0.8 } },
      l: { status: { type: 'slow', dur: 0.8 } }
    },
    nefer: {
      j_ground: { hitScale: { w: 1.35, h: 1.25 } },
      j_ground_forward: { hitScale: { w: 1.35, h: 1.25 } },
      j_ground_back: { hitScale: { w: 1.35, h: 1.25 } },
      j_air: { hitScale: { w: 1.35, h: 1.25 } },
      j_air_forward: { hitScale: { w: 1.35, h: 1.25 } },
      j_air_back: { hitScale: { w: 1.35, h: 1.25 } },
      k_ground: { status: { type: 'root', dur: 0.9 } },
      k_ground_forward: { status: { type: 'root', dur: 0.55 } },
      k_ground_back: { status: { type: 'root', dur: 0.7 } },
      k_air_forward: { status: { type: 'root', dur: 0.5 } },
      k_air_back: { status: { type: 'root', dur: 0.7 } },
      l: { status: { type: 'root', dur: 0.6 } }
    },
    tia: {
      k_ground: { status: { type: 'burn', dur: 2.0, dps: 2.0 } },
      k_ground_forward: { status: { type: 'shock', dur: 0.4 } },
      k_ground_back: { status: { type: 'shock', dur: 0.45 } },
      k_air_forward: { status: { type: 'freeze', dur: 0.55 } },
      k_air_back: { status: { type: 'shock', dur: 0.45 } },
      l: { status: { type: 'shock', dur: 0.5 } }
    },
    pati: {
      k_ground: { status: { type: 'slow', dur: 1.4 } },
      k_ground_forward: { status: { type: 'slow', dur: 0.8 } },
      k_ground_back: { status: { type: 'slow', dur: 1.2 } },
      k_air_forward: { status: { type: 'slow', dur: 1.0 } },
      k_air_back: { status: { type: 'slow', dur: 1.2 } },
      l: { status: { type: 'slow', dur: 1.0 } }
    },
    haruka: {
      j_ground: { hitScale: { w: 1.35, h: 1.25 } },
      j_ground_forward: { hitScale: { w: 1.35, h: 1.25 } },
      j_ground_back: { hitScale: { w: 1.35, h: 1.25 } },
      j_air: { hitScale: { w: 1.35, h: 1.25 } },
      j_air_forward: { hitScale: { w: 1.35, h: 1.25 } },
      j_air_back: { hitScale: { w: 1.35, h: 1.25 } }
    },
    kururi: {
      j_ground: { hitScale: { w: 1.35, h: 1.25 } },
      j_ground_forward: { hitScale: { w: 1.35, h: 1.25 } },
      j_ground_back: { hitScale: { w: 1.35, h: 1.25 } },
      j_air: { hitScale: { w: 1.35, h: 1.25 } },
      j_air_forward: { hitScale: { w: 1.35, h: 1.25 } },
      j_air_back: { hitScale: { w: 1.35, h: 1.25 } },
      k_ground: { status: { type: 'slow', dur: 1.2 } },
      k_ground_forward: { status: { type: 'slow', dur: 0.8 } },
      k_ground_back: { status: { type: 'slow', dur: 0.9 } },
      k_air_back: { status: { type: 'slow', dur: 0.9 } },
      l: { status: { type: 'slow', dur: 0.8 } }
    },
    rosalie: {
      k_ground: { status: { type: 'silence', dur: 1.2 } },
      k_ground_forward: { status: { type: 'silence', dur: 0.6 } },
      k_ground_back: { status: { type: 'silence', dur: 0.9 } },
      k_air_back: { status: { type: 'silence', dur: 0.9 } },
      l: { status: { type: 'silence', dur: 0.8 } }
    },
    pururu: {
      k_ground: { status: { type: 'slow', dur: 1.2 } },
      k_ground_forward: { status: { type: 'slow', dur: 0.8 } },
      k_ground_back: { status: { type: 'slow', dur: 1.0 } },
      k_air_forward: { status: { type: 'slow', dur: 0.9 } },
      k_air_back: { status: { type: 'slow', dur: 1.0 } },
      l: { status: { type: 'slow', dur: 0.8 } }
    }
  };

  /* ---- 飛び道具の個性（追加20キャラ） ---- */
  const PROJ_TRAITS = {
    mitsuba: {
      '*': { proj: { grow: 115, growMax: 4.5 } }
    },
    rouge: {
      '*': { proj: { lifesteal: 0.4 } },
      k_ground: { proj: { homing: 320 } }
    },
    iris: {
      '*': { proj: { split: 2, splitKind: 'prism', splitSpread: 0.7, splitSpeed: 360 } },
      k_ground: { proj: { split: 0, beam: true } }
    },
    nefer: {
      '*': { proj: { status2: { type: 'mark', dur: 2.0 } } }
    },
    haruka: {
      k_ground: { proj: { boomDelay: 0.38, boomDecel: 480, pierce: true } }
    },
    kururi: {
      '*': { proj: { wobble: 6 } }
    },
    tia: {
      '*': { proj: { sizeMul: 1.6, gs: 1.6 } },
      k_ground: { blastScale: { w: 1.6, h: 1.6 } }
    },
    pururu: {
      k_ground: { proj: { split: 4, splitUp: 1.35, splitSpeed: 560, splitLife: 6.0, splitRoam: true, splitJitter: 0.24, splitSpeedVar: 0.30, splitLift: 0, splitIgnoreT: 0.25, splitSpawnDist: 26 } },
      k_ground_back: { proj: { split: 3, splitUp: 1.25, splitSpeed: 520, splitLife: 6.0, splitRoam: true, splitJitter: 0.24, splitSpeedVar: 0.30, splitLift: 0, splitIgnoreT: 0.25, splitSpawnDist: 24 } },
      k_air_forward: { proj: { split: 3, splitUp: 1.30, splitSpeed: 540, splitLife: 6.0, splitRoam: true, splitJitter: 0.24, splitSpeedVar: 0.30, splitLift: 0, splitIgnoreT: 0.25, splitSpawnDist: 24 } },
      k_air_back: { proj: { split: 3, splitUp: 1.25, splitSpeed: 520, splitLife: 6.0, splitRoam: true, splitJitter: 0.24, splitSpeedVar: 0.30, splitLift: 0, splitIgnoreT: 0.25, splitSpawnDist: 24 } }
    }
  };

  /* ---- 登録 ---- */
  const extras = [
    mitsuba, rei, kagerou, kuroha, rouge, meru, sumire, iris, hanabi, nene,
    zara, fumika, ruri, nefer, tia, pati, haruka, kururi, rosalie, pururu
  ];
  extras.forEach(function (c) {
    if (SS.applyMoveTrait) {
      SS.applyMoveTrait(c, TRAITS[c.id]);
      SS.applyMoveTrait(c, PROJ_TRAITS[c.id]);
    }
    SS.CHARACTERS.push(c);
    SS.CHAR_BY_ID[c.id] = c;
  });
  if (SS.applyProjectileBalance) extras.forEach(function (c) { SS.applyProjectileBalance(c); });
  // メルのシールカードは4枚撃ち終わったあと 0.5 秒の硬直を追加（全体バランス適用後に上書き）
  const meruCards = SS.CHAR_BY_ID.meru && SS.CHAR_BY_ID.meru.moves && SS.CHAR_BY_ID.meru.moves.k_ground;
  if (meruCards) {
    let lastShot = 0;
    (meruCards.spawns || []).forEach(function (sp) {
      if (sp.t != null) lastShot = Math.max(lastShot, sp.t);
    });
    meruCards.dur = Math.round((lastShot + 0.5) * 1000) / 1000;
  }
  // スミレは墨染め弾(k_ground)以外の技の後隙を半分にする
  if (SS.applyRecoveryLag && SS.CHAR_BY_ID.sumire) {
    SS.applyRecoveryLag(SS.CHAR_BY_ID.sumire, 0.5, ['k_ground']);
  }
  if (SS.applyRecoveryArmor) {
    SS.CHARACTERS.forEach(function (c) { SS.applyRecoveryArmor(c); });
  }
})(typeof window !== 'undefined' ? window : globalThis);
