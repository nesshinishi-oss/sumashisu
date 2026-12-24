/* =========================================================
 *  スマッシュシスターズ — characters.js
 *  基本ファイター4人のステータス・技データ（すべてオリジナル）
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});

  function mv(o) {
    const out = Object.assign({
      pose: 'slash',
      dur: 0.45,
      drift: 0.55,
      landingLag: 0.08,
      hitboxes: [],
      spawns: [],
      vel: [],
      events: []
    }, o);
    out.hitboxes = (o.hitboxes || []).map(function (h, i) {
      return Object.assign({
        t0: 0.08, t1: 0.16, x: 46, y: -48, w: 64, h: 48,
        damage: 8, angle: 38, bkb: 320, kbg: 5.5, dir: 1,
        group: 'h' + i, effect: 'slash'
      }, h);
    });
    out.spawns = (o.spawns || []).map(function (s, i) {
      return Object.assign({ t: 0.15 }, s, { index: i });
    });
    out.vel = (o.vel || []).slice().sort(function (a, b) { return a.t - b.t; });
    return out;
  }

  /* ---------------------------------------------------------
   *  アカネ — 紅蓮の剣士（バランス型・攻め寄り）
   * --------------------------------------------------------- */
  const akane = {
    id: 'akane',
    name: 'アカネ',
    reading: 'AKANE',
    title: '紅蓮の剣士',
    catch: '「燃え尽きる前に、決着をつけよう！」',
    profile: '攻守のバランスがよく、炎をまとった剣技で中距離から一気に畳みかける。',
    theme: 'fire',
    colors: { main: '#ff4f70', sub: '#ffd166', dark: '#7c1d3f', light: '#ffe3e8', glow: '#ff7a45', skin: '#ffe0cc', hair: '#e83b62', hair2: '#ff7b8f' },
    stats: {
      weight: 98, runSpeed: 405, airSpeed: 362, jumpVel: 870, airJumpVel: 815,
      gravity: 2350, fallSpeed: 1080, hurtW: 38, hurtH: 82, height: 82
    },
    glyph: ['俊敏', '火力', '扱いやすさ'],
    moves: {
      j_ground: mv({
        name: '紅蓮三段斬り', pose: 'slash', dur: 0.48, drift: 0.2,
        hitboxes: [
          { t0: 0.06, t1: 0.11, x: 44, y: -48, w: 58, h: 46, damage: 6, angle: 22, bkb: 270, kbg: 1.2, group: 'a' },
          { t0: 0.15, t1: 0.20, x: 46, y: -48, w: 60, h: 46, damage: 5, angle: 22, bkb: 270, kbg: 1.0, group: 'b' },
          { t0: 0.25, t1: 0.32, x: 54, y: -46, w: 70, h: 56, damage: 9, angle: 38, bkb: 335, kbg: 4.6, group: 'c' }
        ]
      }),
      j_ground_forward: mv({
        name: '烈火斬', pose: 'slash', dur: 0.43, drift: 0.1,
        vel: [{ t: 0.04, vx: 180 }],
        hitboxes: [
          { t0: 0.11, t1: 0.20, x: 62, y: -46, w: 82, h: 72, damage: 13, angle: 36, bkb: 345, kbg: 6.6 }
        ]
      }),
      j_ground_back: mv({
        name: '返し炎刃', pose: 'spin', dur: 0.42, drift: 0.1,
        hitboxes: [
          { t0: 0.10, t1: 0.20, x: -58, y: -50, w: 82, h: 74, damage: 12, angle: 42, bkb: 335, kbg: 6.1, dir: -1 }
        ]
      }),
      j_air: mv({
        name: '紅蓮旋風', pose: 'spin', dur: 0.44, drift: 0.65, landingLag: 0.10,
        hitboxes: [
          { t0: 0.07, t1: 0.13, x: 0, y: -48, w: 106, h: 74, damage: 7, angle: 45, bkb: 270, kbg: 2.0, group: 'a' },
          { t0: 0.19, t1: 0.27, x: 0, y: -46, w: 114, h: 80, damage: 8, angle: 45, bkb: 310, kbg: 3.8, group: 'b' }
        ]
      }),
      j_air_forward: mv({
        name: '飛燕斬', pose: 'slash', dur: 0.42, drift: 0.55, landingLag: 0.10,
        hitboxes: [
          { t0: 0.10, t1: 0.18, x: 54, y: -46, w: 76, h: 68, damage: 13, angle: 38, bkb: 335, kbg: 6.3 }
        ]
      }),
      j_air_back: mv({
        name: '逆袈裟斬り', pose: 'slash', dur: 0.45, drift: 0.55, landingLag: 0.11,
        hitboxes: [
          { t0: 0.11, t1: 0.21, x: -54, y: -46, w: 80, h: 74, damage: 14, angle: 42, bkb: 345, kbg: 7.0, dir: -1 }
        ]
      }),
      k_ground: mv({
        name: '紅蓮弾', pose: 'cast', dur: 0.50, drift: 0.25,
        events: [{ t: 0.04, type: 'cast' }, { t: 0.04, type: 'recoil', vx: -70 }],
        spawns: [{
          t: 0.04,
          proj: { kind: 'fireball', ox: 46, oy: -52, speed: 640, vAngle: 0, w: 36, h: 36, life: 1.15, damage: 15, angle: 28, bkb: 285, kbg: 3.2 }
        }]
      }),
      k_ground_forward: mv({
        name: '烈火突進', pose: 'dash', dur: 0.58, drift: 0, slide: true, landingLag: 0.14,
        events: [{ t: 0.04, type: 'lunge' }],
        vel: [{ t: 0.04, vx: 0 }, { t: 0.13, vx: 590 }, { t: 0.34, vx: 140 }],
        hitboxes: [
          { t0: 0.13, t1: 0.32, x: 38, y: -50, w: 86, h: 66, damage: 15, angle: 38, bkb: 375, kbg: 7.9 }
        ]
      }),
      k_ground_back: mv({
        name: '焼野原', pose: 'spin', dur: 0.50, drift: 0.1,
        events: [{ t: 0.08, type: 'cast' }],
        hitboxes: [
          { t0: 0.11, t1: 0.20, x: -54, y: -46, w: 74, h: 66, damage: 12, angle: 42, bkb: 335, kbg: 6.0, dir: -1 }
        ],
        spawns: [{
          t: 0.09,
          proj: { kind: 'fireball', ox: -40, oy: -30, speed: 500, vAngle: 0, dir: -1, w: 34, h: 32, life: 0.75, damage: 7, angle: 32, bkb: 280, kbg: 3.0 }
        }]
      }),
      k_air: mv({
        name: '鳳翼', pose: 'burst', dur: 0.46, drift: 0.7, landingLag: 0.10,
        events: [{ t: 0.10, type: 'lift', vy: -170 }, { t: 0.10, type: 'cast' }],
        hitboxes: [
          { t0: 0.11, t1: 0.23, x: 0, y: -46, w: 124, h: 94, damage: 13, angle: 55, bkb: 325, kbg: 5.3 }
        ]
      }),
      k_air_forward: mv({
        name: '飛翔斬', pose: 'dash', dur: 0.46, drift: 0.25, gravity: 0.35, landingLag: 0.13,
        events: [{ t: 0.07, type: 'lunge', air: true }],
        vel: [{ t: 0.08, vx: 540, vy: -80 }],
        hitboxes: [
          { t0: 0.08, t1: 0.25, x: 46, y: -48, w: 90, h: 68, damage: 14, angle: 35, bkb: 335, kbg: 6.5 }
        ]
      }),
      k_air_back: mv({
        name: '火車', pose: 'spin', dur: 0.46, drift: 0.5, landingLag: 0.11,
        vel: [{ t: 0.06, vx: -150, vy: -50 }],
        hitboxes: [
          { t0: 0.10, t1: 0.23, x: -50, y: -48, w: 88, h: 76, damage: 13, angle: 45, bkb: 335, kbg: 6.2, dir: -1 }
        ]
      }),
      l: mv({
        name: '昇炎斬', pose: 'rise', dur: 0.50, drift: 0.78, landingLag: 0.16, rise: { until: 0.28, scale: 0.22 },
        events: [{ t: 0.05, type: 'lunge', air: true, vy: -1000, vx: 130, useInputDir: true }, { t: 0.05, type: 'recovery' }],
        hitboxes: [
          { t0: 0.08, t1: 0.30, x: 16, y: -80, w: 82, h: 112, damage: 19, angle: 78, bkb: 365, kbg: 5.8, effect: 'rise' }
        ]
      })
    }
  };

  /* ---------------------------------------------------------
   *  ミント — 疾風の踊り子（軽量・高速）
   * --------------------------------------------------------- */
  const mint = {
    id: 'mint',
    name: 'ミント',
    reading: 'MINT',
    title: '疾風の踊り子',
    catch: '「遅い遅い！風についていけてる？」',
    profile: '軽やかな身のこなしと手数の多さが持ち味。吹き飛ばされやすいが、復帰性能は随一。唯一4回ジャンプできる。',
    theme: 'wind',
    colors: { main: '#2fe0a3', sub: '#fff1a8', dark: '#0e6b58', light: '#dcfff3', glow: '#7dffd2', skin: '#ffe2ce', hair: '#55e6b6', hair2: '#a8ffdf' },
    stats: {
      weight: 84, airJumps: 4, runSpeed: 532, airSpeed: 532, jumpVel: 1005, airJumpVel: 1005,
      gravity: 2000, fallSpeed: 1200, hurtW: 34, hurtH: 78, height: 74
    },
    glyph: ['最速', '手数', '緊急回避力'],
    moves: {
      j_ground: mv({
        name: 'ミント四連撃', pose: 'slash', dur: 0.49, drift: 0.25,
        hitboxes: [
          { t0: 0.05, t1: 0.09, x: 40, y: -46, w: 56, h: 42, damage: 2, angle: 25, bkb: 260, kbg: 0.8, group: 'a' },
          { t0: 0.11, t1: 0.15, x: 42, y: -46, w: 58, h: 42, damage: 2, angle: 25, bkb: 260, kbg: 0.8, group: 'b' },
          { t0: 0.17, t1: 0.21, x: 44, y: -46, w: 60, h: 42, damage: 3, angle: 25, bkb: 265, kbg: 1.0, group: 'c' },
          { t0: 0.24, t1: 0.31, x: 54, y: -46, w: 70, h: 52, damage: 5, angle: 40, bkb: 325, kbg: 4.2, group: 'd' }
        ]
      }),
      j_ground_forward: mv({
        name: 'ウインドピアス', pose: 'thrust', dur: 0.37, drift: 0.1,
        vel: [{ t: 0.04, vx: 165 }],
        hitboxes: [
          { t0: 0.09, t1: 0.18, x: 66, y: -48, w: 92, h: 44, damage: 9, angle: 30, bkb: 335, kbg: 5.9, effect: 'thrust' }
        ]
      }),
      j_ground_back: mv({
        name: 'バック宙キック', pose: 'spin', dur: 0.40, drift: 0.1,
        hitboxes: [
          { t0: 0.10, t1: 0.20, x: -56, y: -40, w: 84, h: 54, damage: 9, angle: 48, bkb: 340, kbg: 6.1, dir: -1, effect: 'kick' }
        ]
      }),
      j_air: mv({
        name: 'ミントホイール', pose: 'spin', dur: 0.50, drift: 0.75, landingLag: 0.09,
        hitboxes: [
          { t0: 0.06, t1: 0.12, x: 0, y: -46, w: 110, h: 78, damage: 3, angle: 45, bkb: 275, kbg: 2.4, group: 'a' },
          { t0: 0.16, t1: 0.22, x: 0, y: -46, w: 112, h: 78, damage: 3, angle: 45, bkb: 280, kbg: 2.6, group: 'b' },
          { t0: 0.26, t1: 0.34, x: 0, y: -46, w: 118, h: 82, damage: 4, angle: 45, bkb: 325, kbg: 4.2, group: 'c' }
        ]
      }),
      j_air_forward: mv({
        name: 'ツバメ落とし', pose: 'dive', dur: 0.46, drift: 0.5, landingLag: 0.12,
        hitboxes: [
          { t0: 0.12, t1: 0.27, x: 46, y: -28, w: 66, h: 64, damage: 12, angle: -52, bkb: 310, kbg: 5.2, effect: 'kick' }
        ]
      }),
      j_air_back: mv({
        name: 'バク転キック', pose: 'spin', dur: 0.44, drift: 0.6, landingLag: 0.10,
        hitboxes: [
          { t0: 0.10, t1: 0.20, x: -52, y: -48, w: 80, h: 72, damage: 12, angle: 40, bkb: 345, kbg: 7.1, dir: -1, effect: 'kick' }
        ]
      }),
      k_ground: mv({
        name: '風のブーメラン', pose: 'cast', dur: 0.48, drift: 0.25,
        events: [{ t: 0.03, type: 'cast' }],
        spawns: [{
          t: 0.04,
          proj: { kind: 'boomerang', ox: 42, oy: -50, speed: 590, vAngle: 0, w: 44, h: 48, life: 1.25, damage: 6, angle: 35, bkb: 285, kbg: 3.0, boomDelay: 0.38, boomTime: 0.9 }
        }]
      }),
      k_ground_forward: mv({
        name: '疾風連脚', pose: 'dash', dur: 0.58, drift: 0, slide: true, landingLag: 0.13,
        events: [{ t: 0.04, type: 'lunge' }],
        vel: [{ t: 0.05, vx: 60 }, { t: 0.12, vx: 560 }, { t: 0.34, vx: 140 }],
        hitboxes: [
          { t0: 0.10, t1: 0.17, x: 42, y: -46, w: 68, h: 52, damage: 4, angle: 40, bkb: 280, kbg: 2.2, group: 'a', effect: 'kick' },
          { t0: 0.19, t1: 0.26, x: 44, y: -46, w: 70, h: 52, damage: 4, angle: 40, bkb: 290, kbg: 2.6, group: 'b', effect: 'kick' },
          { t0: 0.28, t1: 0.37, x: 48, y: -48, w: 76, h: 58, damage: 6, angle: 40, bkb: 345, kbg: 5.5, group: 'c', effect: 'kick' }
        ]
      }),
      k_ground_back: mv({
        name: '風返し', pose: 'spin', dur: 0.48, drift: 0.1,
        events: [{ t: 0.10, type: 'cast' }],
        hitboxes: [
          { t0: 0.09, t1: 0.19, x: -54, y: -50, w: 80, h: 74, damage: 9, angle: 45, bkb: 325, kbg: 5.7, dir: -1, effect: 'kick' }
        ],
        spawns: [{
          t: 0.07,
          proj: { kind: 'windblade', ox: -38, oy: -46, speed: 470, vAngle: 0, dir: -1, w: 44, h: 50, life: 0.5, damage: 5, angle: 35, bkb: 290, kbg: 3.5 }
        }]
      }),
      k_air: mv({
        name: '風の輪', pose: 'burst', dur: 0.42, drift: 0.75, landingLag: 0.09,
        events: [{ t: 0.07, type: 'lift', vy: -185 }, { t: 0.07, type: 'cast' }],
        hitboxes: [
          { t0: 0.10, t1: 0.22, x: 0, y: -48, w: 124, h: 88, damage: 7, angle: 55, bkb: 305, kbg: 4.2 }
        ]
      }),
      k_air_forward: mv({
        name: '飛燕脚', pose: 'dive', dur: 0.50, drift: 0.4, gravity: 0.45, landingLag: 0.14,
        events: [{ t: 0.06, type: 'lunge', air: true }],
        vel: [{ t: 0.08, vx: 480, vy: 250 }],
        hitboxes: [
          { t0: 0.08, t1: 0.29, x: 42, y: -30, w: 66, h: 58, damage: 11, angle: 35, bkb: 325, kbg: 6.1, effect: 'kick' }
        ]
      }),
      k_air_back: mv({
        name: '真空刃', pose: 'cast', dur: 0.42, drift: 0.65, landingLag: 0.09,
        events: [{ t: 0.06, type: 'lift', vy: -90 }, { t: 0.11, type: 'cast' }],
        spawns: [{
          t: 0.07,
          proj: { kind: 'windblade', ox: -36, oy: -46, speed: 550, vAngle: 0, dir: -1, w: 48, h: 54, life: 0.58, damage: 6, angle: 35, bkb: 295, kbg: 3.6 }
        }]
      }),
      l: mv({
        name: '天翔旋風', pose: 'rise', dur: 0.50, drift: 1.42, landingLag: 0.14, rise: { until: 0.28, scale: 0.20 },
        events: [{ t: 0.04, type: 'lunge', air: true, vy: -900, vx: 70, useInputDir: true }, { t: 0.04, type: 'recovery' }],
        hitboxes: [
          { t0: 0.06, t1: 0.11, x: 0, y: -56, w: 94, h: 108, damage: 2, angle: 80, bkb: 250, kbg: 0.5, group: 'l1', effect: 'rise' },
          { t0: 0.115, t1: 0.16, x: 0, y: -56, w: 94, h: 108, damage: 2, angle: 80, bkb: 250, kbg: 0.5, group: 'l2', effect: 'rise' },
          { t0: 0.165, t1: 0.21, x: 0, y: -56, w: 94, h: 108, damage: 2, angle: 80, bkb: 250, kbg: 0.5, group: 'l3', effect: 'rise' },
          { t0: 0.215, t1: 0.26, x: 0, y: -56, w: 94, h: 108, damage: 2, angle: 80, bkb: 250, kbg: 0.6, group: 'l4', effect: 'rise' },
          { t0: 0.265, t1: 0.35, x: 0, y: -58, w: 104, h: 118, damage: 5, angle: 74, bkb: 365, kbg: 5.0, group: 'lf', effect: 'rise' }
        ]
      })
    }
  };

  /* ---------------------------------------------------------
   *  ソラ — 星の精霊（遠距離・トリッキー）
   * --------------------------------------------------------- */
  const sora = {
    id: 'sora',
    name: 'ソラ',
    reading: 'SORA',
    title: '星の精霊',
    catch: '「星の導き、見せてあげる。」',
    profile: '星から生まれた精霊。星の魔法で遠くから攻め、ワープで翻弄する。近接は控えめだが、復帰と設置が優秀。',
    theme: 'star',
    colors: { main: '#8c7bff', sub: '#ffe36e', dark: '#3b2a86', light: '#ece8ff', glow: '#b6a6ff', skin: '#e6dcff', hair: '#a99cff', hair2: '#efeaff' },
    stats: {
      weight: 80, runSpeed: 352, airSpeed: 346, jumpVel: 835, airJumpVel: 792,
      gravity: 2150, fallSpeed: 965, hurtW: 37, hurtH: 80, height: 80
    },
    glyph: ['遠距離', 'ワープ', '星の魔法'],
    moves: {
      j_ground: mv({
        name: '星杖くるりん', pose: 'spin', dur: 0.46, drift: 0.25,
        hitboxes: [
          { t0: 0.07, t1: 0.13, x: 44, y: -48, w: 68, h: 52, damage: 4, angle: 30, bkb: 265, kbg: 1.5, group: 'a' },
          { t0: 0.20, t1: 0.29, x: 52, y: -46, w: 78, h: 58, damage: 7, angle: 42, bkb: 335, kbg: 4.5, group: 'b' }
        ]
      }),
      j_ground_forward: mv({
        name: 'スターラッシュ', pose: 'thrust', dur: 0.40, drift: 0.1,
        vel: [{ t: 0.04, vx: 150 }],
        hitboxes: [
          { t0: 0.10, t1: 0.18, x: 66, y: -48, w: 88, h: 46, damage: 10, angle: 34, bkb: 330, kbg: 6.0, effect: 'thrust' }
        ]
      }),
      j_ground_back: mv({
        name: 'リフレクトスター', pose: 'cast', dur: 0.44, drift: 0.1,
        hitboxes: [
          { t0: 0.11, t1: 0.22, x: -48, y: -50, w: 90, h: 82, damage: 9, angle: 50, bkb: 340, kbg: 5.9, dir: -1, effect: 'burst' }
        ]
      }),
      j_air: mv({
        name: 'ステラリング', pose: 'spin', dur: 0.47, drift: 0.7, landingLag: 0.09,
        hitboxes: [
          { t0: 0.07, t1: 0.12, x: 0, y: -48, w: 114, h: 84, damage: 3, angle: 50, bkb: 275, kbg: 2.2, group: 'a' },
          { t0: 0.15, t1: 0.20, x: 0, y: -48, w: 114, h: 84, damage: 3, angle: 50, bkb: 280, kbg: 2.5, group: 'b' },
          { t0: 0.23, t1: 0.31, x: 0, y: -48, w: 120, h: 88, damage: 4, angle: 50, bkb: 325, kbg: 4.1, group: 'c' }
        ]
      }),
      j_air_forward: mv({
        name: 'シューティングアーク', pose: 'slash', dur: 0.43, drift: 0.55, landingLag: 0.10,
        hitboxes: [
          { t0: 0.11, t1: 0.19, x: 54, y: -46, w: 80, h: 66, damage: 10, angle: 36, bkb: 330, kbg: 6.1 }
        ]
      }),
      j_air_back: mv({
        name: 'コメットテイル', pose: 'slash', dur: 0.46, drift: 0.55, landingLag: 0.11,
        hitboxes: [
          { t0: 0.12, t1: 0.22, x: -52, y: -46, w: 82, h: 72, damage: 11, angle: 42, bkb: 345, kbg: 6.9, dir: -1 }
        ]
      }),
      k_ground: mv({
        name: 'スターショット', pose: 'cast', dur: 0.50, drift: 0.25,
        events: [{ t: 0.04, type: 'cast' }],
        spawns: [{
          t: 0.05,
          proj: { kind: 'star', ox: 46, oy: -52, speed: 700, vAngle: 0, w: 36, h: 38, life: 1.2, damage: 6, angle: 32, bkb: 280, kbg: 3.1, wobble: 26 }
        }]
      }),
      k_ground_forward: mv({
        name: 'コズミックブリンク', pose: 'cast', dur: 0.44, drift: 0.1,
        events: [{ t: 0.07, type: 'cast' }],
        teleport: { t: 0.10, dx: 165 },
        spawns: [{
          t: 0.08,
          proj: { kind: 'burst', ox: 0, oy: -46, speed: 0, vAngle: 0, w: 84, h: 92, life: 0.14, damage: 13, angle: 50, bkb: 300, kbg: 3.2, pierce: true, hitAll: true }
        }],
        hitboxes: [
          { t0: 0.11, t1: 0.23, x: 0, y: -48, w: 124, h: 94, damage: 16, angle: 40, bkb: 345, kbg: 9.2, effect: 'burst' }
        ]
      }),
      k_ground_back: mv({
        name: 'リターンスター', pose: 'spin', dur: 0.48, drift: 0.1,
        events: [{ t: 0.13, type: 'cast' }],
        hitboxes: [
          { t0: 0.10, t1: 0.20, x: -52, y: -48, w: 86, h: 80, damage: 10, angle: 48, bkb: 335, kbg: 6.0, dir: -1, effect: 'burst' }
        ],
        spawns: [{
          t: 0.08,
          proj: { kind: 'star', ox: -42, oy: -48, speed: 530, vAngle: 0, dir: -1, w: 34, h: 36, life: 0.8, damage: 5, angle: 35, bkb: 295, kbg: 3.4, wobble: 18 }
        }]
      }),
      k_air: mv({
        name: 'ノヴァバースト', pose: 'burst', dur: 0.45, drift: 0.75, landingLag: 0.10,
        events: [{ t: 0.08, type: 'lift', vy: -175 }, { t: 0.10, type: 'cast' }],
        hitboxes: [
          { t0: 0.12, t1: 0.25, x: 0, y: -48, w: 128, h: 94, damage: 8, angle: 60, bkb: 320, kbg: 4.9, effect: 'burst' }
        ]
      }),
      k_air_forward: mv({
        name: '流星の矢', pose: 'cast', dur: 0.45, drift: 0.7, landingLag: 0.10,
        events: [{ t: 0.07, type: 'lift', vy: -80 }, { t: 0.08, type: 'cast' }],
        spawns: [{
          t: 0.09,
          proj: { kind: 'meteor', ox: 42, oy: -52, speed: 510, vAngle: -28, w: 38, h: 40, life: 1.0, damage: 8, angle: 50, bkb: 305, kbg: 4.7, gravity: 680 }
        }]
      }),
      k_air_back: mv({
        name: 'ミルキーウェイ', pose: 'spin', dur: 0.44, drift: 0.7, landingLag: 0.10,
        events: [{ t: 0.08, type: 'lift', vy: -80 }, { t: 0.12, type: 'cast' }],
        spawns: [{
          t: 0.09,
          proj: { kind: 'star', ox: -38, oy: -48, speed: 500, vAngle: 0, dir: -1, w: 38, h: 40, life: 0.85, damage: 7, angle: 40, bkb: 305, kbg: 4.4, wobble: 22 }
        }]
      }),
      l: mv({
        name: 'スターライトライズ', pose: 'rise', dur: 0.54, drift: 1.06, landingLag: 0.15, rise: { until: 0.32, scale: 0.16 },
        events: [{ t: 0.05, type: 'lunge', air: true, vy: -865, vx: 85, useInputDir: true }, { t: 0.05, type: 'recovery' }],
        hitboxes: [
          { t0: 0.08, t1: 0.13, x: 0, y: -62, w: 84, h: 98, damage: 2, angle: 80, bkb: 250, kbg: 0.5, group: 'l1', effect: 'burst' },
          { t0: 0.15, t1: 0.20, x: 0, y: -62, w: 90, h: 102, damage: 2, angle: 80, bkb: 250, kbg: 0.5, group: 'l2', effect: 'burst' },
          { t0: 0.22, t1: 0.27, x: 0, y: -64, w: 94, h: 106, damage: 3, angle: 80, bkb: 255, kbg: 0.6, group: 'l3', effect: 'burst' },
          { t0: 0.29, t1: 0.38, x: 0, y: -76, w: 104, h: 118, damage: 5, angle: 80, bkb: 370, kbg: 5.2, group: 'lf', effect: 'burst' }
        ]
      })
    }
  };

  /* ---------------------------------------------------------
   *  ガーネット — 大地の重戦士（重量級・高火力）
   * --------------------------------------------------------- */
  const garnet = {
    id: 'garnet',
    name: 'ガーネット',
    reading: 'GARNET',
    title: '大地の重戦士',
    catch: '「どっしりいくぞ、覚悟しな！」',
    profile: '最重量級のパワーファイター。動きはゆったりだが一撃が重く、鋼の踏ん張りで攻撃を受け止める。',
    theme: 'rock',
    colors: { main: '#ff9a3d', sub: '#ff4f86', dark: '#6e2230', light: '#fff0dd', glow: '#ffbe55', skin: '#c98561', hair: '#3a2638', hair2: '#ff9a5c' },
    stats: {
      weight: 134, runSpeed: 312, airSpeed: 312, jumpVel: 785, airJumpVel: 745,
      gravity: 2500, fallSpeed: 1160, hurtW: 45, hurtH: 88, height: 88
    },
    glyph: ['高火力', '重量級', '踏ん張り'],
    moves: {
      j_ground: mv({
        name: 'ガントレットコンボ', pose: 'slash', dur: 0.54, drift: 0.15,
        hitboxes: [
          { t0: 0.10, t1: 0.17, x: 46, y: -48, w: 64, h: 56, damage: 7, angle: 35, bkb: 305, kbg: 2.5, group: 'a', effect: 'blunt' },
          { t0: 0.25, t1: 0.35, x: 54, y: -46, w: 76, h: 62, damage: 8, angle: 45, bkb: 365, kbg: 5.2, group: 'b', effect: 'blunt' }
        ]
      }),
      j_ground_forward: mv({
        name: 'クラッシュハンマー', pose: 'slam', dur: 0.58, drift: 0.05,
        vel: [{ t: 0.14, vx: 90 }],
        hitboxes: [
          { t0: 0.18, t1: 0.28, x: 66, y: -44, w: 94, h: 86, damage: 15, angle: 36, bkb: 375, kbg: 7.5, effect: 'slam' }
        ]
      }),
      j_ground_back: mv({
        name: 'バックブレイカー', pose: 'spin', dur: 0.52, drift: 0.05,
        hitboxes: [
          { t0: 0.14, t1: 0.25, x: -58, y: -48, w: 92, h: 80, damage: 13, angle: 45, bkb: 365, kbg: 6.9, dir: -1, effect: 'slam' }
        ]
      }),
      j_air: mv({
        name: 'ハンマーサイクロン', pose: 'spin', dur: 0.53, drift: 0.45, landingLag: 0.13,
        hitboxes: [
          { t0: 0.10, t1: 0.18, x: 0, y: -48, w: 118, h: 86, damage: 7, angle: 50, bkb: 295, kbg: 2.8, group: 'a', effect: 'slam' },
          { t0: 0.24, t1: 0.33, x: 0, y: -48, w: 124, h: 92, damage: 8, angle: 48, bkb: 345, kbg: 4.9, group: 'b', effect: 'slam' }
        ]
      }),
      j_air_forward: mv({
        name: 'メテオハンマー', pose: 'slam', dur: 0.53, drift: 0.35, landingLag: 0.15,
        hitboxes: [
          { t0: 0.16, t1: 0.29, x: 52, y: -30, w: 80, h: 80, damage: 14, angle: -62, bkb: 315, kbg: 5.4, effect: 'slam' }
        ]
      }),
      j_air_back: mv({
        name: 'バッククラッシュ', pose: 'spin', dur: 0.53, drift: 0.4, landingLag: 0.14,
        hitboxes: [
          { t0: 0.15, t1: 0.26, x: -56, y: -46, w: 88, h: 82, damage: 14, angle: 40, bkb: 370, kbg: 7.3, dir: -1, effect: 'slam' }
        ]
      }),
      k_ground: mv({
        name: 'アースクエイク', pose: 'slam', dur: 0.60, drift: 0.05,
        events: [{ t: 0.06, type: 'slam' }],
        hitboxes: [
          { t0: 0.06, t1: 0.15, x: 46, y: -28, w: 72, h: 54, damage: 8, angle: 60, bkb: 335, kbg: 4.5, effect: 'slam' }
        ],
        spawns: [{
          t: 0.06,
          proj: { kind: 'shockwave', ox: 50, oy: 0, speed: 520, vAngle: 0, w: 58, h: 68, life: 0.75, damage: 9, angle: 48, bkb: 340, kbg: 5.9 }
        }]
      }),
      k_ground_forward: mv({
        name: 'バスターチャージ', pose: 'dash', dur: 0.62, drift: 0, slide: true, landingLag: 0.17,
        armor: { t0: 0.06, t1: 0.34 },
        events: [{ t: 0.05, type: 'lunge' }, { t: 0.06, type: 'armor' }],
        vel: [{ t: 0.06, vx: 0 }, { t: 0.15, vx: 540 }, { t: 0.34, vx: 120 }],
        hitboxes: [
          { t0: 0.15, t1: 0.35, x: 44, y: -52, w: 94, h: 82, damage: 16, angle: 35, bkb: 395, kbg: 8.0, effect: 'blunt' }
        ]
      }),
      k_ground_back: mv({
        name: 'グランドバック', pose: 'spin', dur: 0.58, drift: 0.05,
        events: [{ t: 0.06, type: 'slam' }],
        hitboxes: [
          { t0: 0.07, t1: 0.16, x: -56, y: -44, w: 84, h: 80, damage: 11, angle: 45, bkb: 355, kbg: 6.5, dir: -1, effect: 'slam' }
        ],
        spawns: [{
          t: 0.06,
          proj: { kind: 'shockwave', ox: -48, oy: 0, speed: 470, vAngle: 0, dir: -1, w: 56, h: 66, life: 0.65, damage: 8, angle: 48, bkb: 335, kbg: 5.3 }
        }]
      }),
      k_air: mv({
        name: 'ロックドロップ', pose: 'dive', dur: 0.52, drift: 0.2, gravity: 1.0, landingLag: 0.2,
        events: [{ t: 0.08, type: 'lunge', air: true }],
        vel: [{ t: 0.12, vx: 130, vy: 780 }],
        hitboxes: [
          { t0: 0.12, t1: 0.48, x: 0, y: -34, w: 84, h: 88, damage: 12, angle: 62, bkb: 345, kbg: 6.0, effect: 'slam' }
        ]
      }),
      k_air_forward: mv({
        name: 'ハンマースロー', pose: 'slam', dur: 0.53, drift: 0.4, landingLag: 0.14,
        hitboxes: [
          { t0: 0.15, t1: 0.27, x: 58, y: -46, w: 96, h: 84, damage: 13, angle: 38, bkb: 355, kbg: 7.1, effect: 'slam' }
        ]
      }),
      k_air_back: mv({
        name: 'バックドロップ', pose: 'spin', dur: 0.53, drift: 0.4, landingLag: 0.14,
        hitboxes: [
          { t0: 0.15, t1: 0.27, x: -56, y: -44, w: 92, h: 86, damage: 12, angle: 45, bkb: 355, kbg: 6.9, dir: -1, effect: 'slam' }
        ]
      }),
      l: mv({
        name: 'ロケットハンマー', pose: 'rise', dur: 0.57, drift: 0.42, landingLag: 0.20, rise: { until: 0.27, scale: 0.30 },
        armor: { t0: 0.03, t1: 0.20 },
        events: [{ t: 0.08, type: 'lunge', air: true, vy: -1220, vx: 80, useInputDir: true }, { t: 0.08, type: 'recovery' }],
        hitboxes: [
          { t0: 0.10, t1: 0.29, x: 14, y: -76, w: 96, h: 124, damage: 14, angle: 80, bkb: 405, kbg: 6.9, effect: 'slam' }
        ]
      })
    }
  };

  const list = [akane, mint, sora, garnet];
  const byId = {};
  list.forEach(function (c) { byId[c.id] = c; });

  // 各キャラのオススメ設定（AI・UI用）
  byId.akane.range = 72;
  byId.mint.range = 62;
  byId.sora.range = 70;
  byId.garnet.range = 78;
  byId.akane.projectileMove = 'k_ground';
  byId.mint.projectileMove = 'k_ground';
  byId.sora.projectileMove = 'k_ground';
  byId.garnet.projectileMove = 'k_ground';
  byId.akane.projRange = 560;
  byId.mint.projRange = 520;
  byId.sora.projRange = 600;
  byId.garnet.projRange = 330;


  /* ---------------------------------------------------------
   *  技の追加効果（状態異常・特殊弾・特殊移動）付与ヘルパー
   * --------------------------------------------------------- */
  SS.applyMoveTrait = function (char, trait) {
    if (!char || !trait || !char.moves) return;
    const copyProj = function (sp, i) {
      const out = Object.assign({}, sp);
      out.proj = Object.assign({}, sp.proj || {});
      if (i != null) out.index = i;
      return out;
    };
    Object.keys(trait).forEach(function (key) {
      const t = trait[key];
      if (!t) return;
      const targets = key === '*' ? Object.keys(char.moves) : [key];
      targets.forEach(function (mk) {
        const mv = char.moves[mk];
        if (!mv) return;
        if (t.addSpawns) {
          const base = (mv.spawns || []).length;
          mv.spawns = (mv.spawns || []).concat(t.addSpawns.map(function (sp, i) {
            return copyProj(sp, base + i);
          }));
          mv.spawns.sort(function (a, b) { return a.t - b.t; });
          mv.spawns.forEach(function (sp, i) { sp.index = i; });
        }
        if (t.spawns) {
          mv.spawns = t.spawns.map(function (sp, i) { return copyProj(sp, i); });
        }
        if (t.proj) {
          (mv.spawns || []).forEach(function (sp) {
            if (sp.proj) Object.assign(sp.proj, t.proj);
          });
        }
        if (t.projBase) {
          (mv.spawns || []).forEach(function (sp, i) {
            if (i === 0 && sp.proj) Object.assign(sp.proj, t.projBase);
          });
        }
        if (t.hit) {
          (mv.hitboxes || []).forEach(function (hb) { Object.assign(hb, t.hit); });
        }
        if (t.hitScale) {
          const sx = t.hitScale.w != null ? t.hitScale.w : (t.hitScale.x != null ? t.hitScale.x : 1);
          const sy = t.hitScale.h != null ? t.hitScale.h : (t.hitScale.y != null ? t.hitScale.y : 1);
          (mv.hitboxes || []).forEach(function (hb) {
            hb.w = Math.round(hb.w * sx * 10) / 10;
            hb.h = Math.round(hb.h * sy * 10) / 10;
          });
        }
        if (t.blastScale) {
          const bx = t.blastScale.w != null ? t.blastScale.w : (t.blastScale.x != null ? t.blastScale.x : 1);
          const by = t.blastScale.h != null ? t.blastScale.h : (t.blastScale.y != null ? t.blastScale.y : bx);
          (mv.spawns || []).forEach(function (sp) {
            const bl = sp.proj && sp.proj.blast;
            if (!bl) return;
            if (bl.w != null) bl.w = Math.round(bl.w * bx * 10) / 10;
            if (bl.h != null) bl.h = Math.round(bl.h * by * 10) / 10;
          });
        }
        if (t.damageMul) {
          (mv.hitboxes || []).forEach(function (hb) {
            hb.damage = Math.round(hb.damage * t.damageMul * 100) / 100;
          });
        }
        if (t.damageFlat) {
          (mv.hitboxes || []).forEach(function (hb) {
            hb.flatDamage = Math.round(((hb.flatDamage || 0) + t.damageFlat) * 100) / 100;
          });
        }
        if (t.kbMul) {
          (mv.hitboxes || []).forEach(function (hb) {
            hb.bkb = Math.round(hb.bkb * t.kbMul * 100) / 100;
            hb.kbg = Math.round(hb.kbg * t.kbMul * 100) / 100;
          });
        }
        if (t.move) Object.assign(mv, t.move);
        if (t.teleport) mv.teleport = Object.assign({}, mv.teleport || {}, t.teleport);
        if (t.invuln) mv.invuln = Object.assign({}, mv.invuln || {}, t.invuln);
        if (t.armor) mv.armor = Object.assign({}, mv.armor || {}, t.armor);
        if (t.status) {
          const st = Object.assign({}, t.status);
          (mv.hitboxes || []).forEach(function (hb) {
            hb.status = Object.assign({}, st, hb.status || {});
          });
          (mv.spawns || []).forEach(function (sp) {
            if (sp.proj) sp.proj.status = Object.assign({}, st, sp.proj.status || {});
          });
        }
        if (t.status2) {
          const st2 = Object.assign({}, t.status2);
          (mv.hitboxes || []).forEach(function (hb) {
            hb.status2 = Object.assign({}, st2, hb.status2 || {});
          });
          (mv.spawns || []).forEach(function (sp) {
            if (sp.proj) sp.proj.status2 = Object.assign({}, st2, sp.proj.status2 || {});
          });
        }
      });
    });
  };

  /* 復帰技の攻撃判定が出ている間、スーパーアーマーを付与する */
  SS.applyRecoveryArmor = function (char) {
    if (!char || !char.moves) return;
    const mv = char.moves.l;
    if (!mv || !mv.hitboxes || !mv.hitboxes.length) return;
    let t0 = Infinity, t1 = -Infinity;
    mv.hitboxes.forEach(function (hb) {
      if (hb.t0 != null) t0 = Math.min(t0, hb.t0);
      if (hb.t1 != null) t1 = Math.max(t1, hb.t1);
    });
    if (!isFinite(t0) || !isFinite(t1)) return;
    const cur = mv.armor;
    mv.armor = cur
      ? { t0: Math.min(cur.t0, t0), t1: Math.max(cur.t1, t1) }
      : { t0: t0, t1: t1 };
  };

  /* 技の攻撃判定が終わったあとの硬直だけを倍率で延長・短縮する（except の技は除外） */
  SS.applyRecoveryLag = function (char, mul, except) {
    if (!char || !char.moves || !mul || mul === 1) return;
    Object.keys(char.moves).forEach(function (k) {
      if (except && except.indexOf(k) >= 0) return;
      const mv = char.moves[k];
      if (!mv) return;
      let last = 0;
      (mv.hitboxes || []).forEach(function (hb) { if (hb.t1 != null) last = Math.max(last, hb.t1); });
      (mv.spawns || []).forEach(function (sp) { if (sp.t != null) last = Math.max(last, sp.t); });
      (mv.events || []).forEach(function (ev) { if (ev.t != null) last = Math.max(last, ev.t); });
      (mv.vel || []).forEach(function (v) { if (v.t != null) last = Math.max(last, v.t); });
      const oldDur = mv.dur || 0.45;
      if (last < oldDur) mv.dur = Math.round((last + (oldDur - last) * mul) * 1000) / 1000;
      if (mv.landingLag != null) mv.landingLag = Math.round(mv.landingLag * mul * 1000) / 1000;
    });
  };

  const TRAITS = {
    akane: {
      '*': { status: { type: 'burn', dur: 1.6, dps: 2.0 } },
      j_ground: { hitScale: { w: 1.35, h: 1.2 } },
      j_ground_forward: { hitScale: { w: 1.35, h: 1.2 } },
      j_ground_back: { hitScale: { w: 1.35, h: 1.2 } },
      j_air: { hitScale: { w: 1.35, h: 1.2 } },
      j_air_forward: { hitScale: { w: 1.35, h: 1.2 } },
      j_air_back: { hitScale: { w: 1.35, h: 1.2 } }
    },
    mint: {
      k_ground: { status: { type: 'slow', dur: 0.9 } },
      k_ground_back: { status: { type: 'slow', dur: 0.8 } },
      k_air_back: { status: { type: 'slow', dur: 0.8 } },
      l: { status: { type: 'slow', dur: 0.9 } }
    },
    sora: {
      k_ground: { status: { type: 'mark', dur: 2.0 }, proj: { homing: 900 } },
      k_ground_forward: { invuln: { t0: 0.08, t1: 0.18 } },
      k_air_forward: { status: { type: 'mark', dur: 1.8 } },
      k_air_back: { status: { type: 'mark', dur: 1.8 } },
      l: { status: { type: 'mark', dur: 2.0 } }
    },
    garnet: {
      j_ground: { damageMul: 1.06, damageFlat: 4 },
      j_ground_forward: { damageMul: 1.06, damageFlat: 4 },
      j_ground_back: { damageMul: 1.06, damageFlat: 4 },
      j_air: { damageMul: 1.06, damageFlat: 4 },
      j_air_forward: { damageMul: 1.06, damageFlat: 4 },
      j_air_back: { damageMul: 1.06, damageFlat: 4 },
      k_ground: { status: { type: 'root', dur: 0.8 }, proj: { pierce: true } },
      k_ground_back: { status: { type: 'root', dur: 0.7 }, proj: { pierce: true } },
      l: { status: { type: 'root', dur: 0.6 } }
    }
  };
  list.forEach(function (c) { SS.applyMoveTrait(c, TRAITS[c.id]); });

  /* ---- 飛び道具の個性（軌道・分裂・跳弾・時間停止など） ---- */
  const PROJ_TRAITS = {
    akane: {
      k_ground: { proj: { gravity: 360, bounce: 2, bounceDamp: 0.62 } },
      k_ground_back: { proj: { gravity: 300, bounce: 1, bounceDamp: 0.58 } }
    },
    mint: {
      '*': { proj: { pierce: true } },
      k_ground_back: { proj: { waveAmp: 12, waveFreq: 15 } },
      k_air_back: { proj: { waveAmp: 10, waveFreq: 13 } }
    },
    sora: {
      k_ground: { proj: { split: 2, splitKind: 'star', splitSpread: 0.7, splitSpeed: 360 } }
    },
    garnet: {
      k_ground: { proj: { grow: 70 } },
      k_ground_back: { proj: { grow: 55 } }
    }
  };
  list.forEach(function (c) { SS.applyMoveTrait(c, PROJ_TRAITS[c.id]); });

  /* ---------------------------------------------------------
   *  飛び道具の全体バランス
   *  ・発射後の硬直を 1.5 倍
   *  ・ダメージ・吹っ飛ばしを 0.5 倍（noLaunch は 0）
   *  ・charge.t がある技はその分だけ発射を遅らせる
   * --------------------------------------------------------- */
  SS.PROJ_BALANCE = { recovery: 1.5, damage: 0.5, kb: 0.5 };
  SS.applyProjectileBalance = function (char) {
    if (!char || !char.moves) return;
    Object.keys(char.moves).forEach(function (k) {
      const mv = char.moves[k];
      if (!mv || mv._projBalanced) return;
      const spawns = mv.spawns || [];
      if (!spawns.length) return;
      mv._projBalanced = true;
      const oldLastT = Math.max.apply(null, spawns.map(function (sp) { return sp.t || 0; }));
      const chargeT = mv.charge && mv.charge.t ? mv.charge.t : 0;
      if (chargeT > 0 && !mv._chargeApplied) {
        mv._chargeApplied = true;
        spawns.forEach(function (sp) { sp.t = Math.round((sp.t + chargeT) * 1000) / 1000; });
        (mv.events || []).forEach(function (ev) { ev.t = Math.round((ev.t + chargeT) * 1000) / 1000; });
        (mv.vel || []).forEach(function (v) { v.t = Math.round((v.t + chargeT) * 1000) / 1000; });
      }
      spawns.forEach(function (sp) {
        const p = sp.proj;
        if (!p) return;
        const noLaunch = !!(p.noLaunch || p.noKb);
        p.noLaunch = noLaunch;
        p.damage = Math.round((p.damage != null ? p.damage : 5) * 0.5 * 100) / 100;
        if (noLaunch) {
          p.bkb = 0; p.kbg = 0;
        } else {
          p.bkb = Math.round((p.bkb != null ? p.bkb : 290) * 0.5 * 100) / 100;
          p.kbg = Math.round((p.kbg != null ? p.kbg : 3.2) * 0.5 * 100) / 100;
        }
        // キャラ個別の最終威力倍率（上の 0.5 倍適用後にダメージへ掛ける）
        if (p.damageScale && p.damageScale !== 1) {
          p.damage = Math.round(p.damage * p.damageScale * 100) / 100;
        }
      });
      const lastT = oldLastT + chargeT;
      const oldDur = mv.dur || 0.45;
      if (oldDur > oldLastT) mv.dur = Math.round((lastT + (oldDur - oldLastT) * 1.5) * 1000) / 1000;
      else mv.dur = Math.round((lastT + oldDur * 0.5 * 1.5) * 1000) / 1000;
    });
  };
  list.forEach(function (c) { SS.applyProjectileBalance(c); });

  SS.CHARACTERS = list;
  SS.CHAR_BY_ID = byId;
  SS.MOVE_CONTEXTS = [
    'j_ground', 'j_ground_forward', 'j_ground_back',
    'j_air', 'j_air_forward', 'j_air_back',
    'k_ground', 'k_ground_forward', 'k_ground_back',
    'k_air', 'k_air_forward', 'k_air_back', 'l'
  ];
})(typeof window !== 'undefined' ? window : globalThis);
