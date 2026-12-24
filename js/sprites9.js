/* =========================================================
 *  スマッシュシスターズ — sprites9.js
 *  追加20ファイター後半（ザラ／フミカ／ルリ／ネフェル／ティア／
 *  パティ／ハルカ／クルリ／ロザリー／プルル）の描画
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const H = SS.SpriteHelpers;
  const ell = H.ell, rr = H.rr, poly = H.poly, limb = H.limb, star = H.star, curve = H.curve, TAU = H.TAU;
  const drawBase = SS._newSpriteBase || function () {};

  function drawZara(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // 揺れる砂のヴェール
        ctx.beginPath(); ctx.moveTo(-12, -82);
        ctx.bezierCurveTo(-34, -74, -42 - X.sway, -42, -30 - X.sway * 0.6, -12);
        ctx.quadraticCurveTo(-18, -34, -8, -58); ctx.closePath();
        ctx.fillStyle = 'rgba(127,224,208,0.55)'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        // 舞う砂粒
        for (let i = 0; i < 5; i++) {
          const a = X.t * 2.6 + i * 1.3, d = 22 + (i % 2) * 12;
          ell(ctx, -16 + Math.cos(a) * d * 0.7, -38 + Math.sin(a) * d * 0.5, 1.8, 1.8, 'rgba(242,193,78,0.8)');
        }
      },
      hairBack: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-8, -82);
        ctx.bezierCurveTo(-26, -74, -32 - X.sway, -44, -22 - X.sway * 0.4, -20);
        ctx.quadraticCurveTo(-12, -34, -8, -58); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirtColor: '#e8a93a', hem: '#7fe0d0', topColor: '#fff7dd', cuff: '#7fe0d0', legs: '#f0c9a4', boots: '#4a3720', sleeve: '#ffe7b0',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -95, -2, -101, 8, -100);
        ctx.bezierCurveTo(21, -98, 24, -85, 19, -73);
        ctx.quadraticCurveTo(13, -83, 5, -85);
        ctx.lineTo(0, -75); ctx.lineTo(-6, -86);
        ctx.quadraticCurveTo(-11, -81, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        // 額の宝飾
        rr(ctx, -13, -88, 30, 4, 2, '#7fe0d0', X.OUT, 0.9);
        ell(ctx, 2, -86, 3.6, 3.6, '#ffd76b', X.OUT, 0.7);
        // ヴェールの縁
        poly(ctx, [[-15, -82], [-28, -78 + X.sway * 0.4], [-16, -68]], 'rgba(255,247,221,0.8)', X.OUT, 0.8);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.5 + Math.sin(X.t * 4) * 0.08);
        // 曲刀
        ctx.beginPath(); ctx.moveTo(-4, -3);
        ctx.quadraticCurveTo(26, -12, 48, 4);
        ctx.quadraticCurveTo(24, 2, -2, 4); ctx.closePath();
        ctx.fillStyle = '#fff3c8'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.1; ctx.stroke();
        rr(ctx, -14, -2.6, 12, 5.2, 2, '#7fe0d0', X.OUT, 0.9);
        ell(ctx, -1, 0, 2.6, 6, '#ffd76b', X.OUT, 0.8);
        ctx.restore();
      }
    });
  }

  function drawFumika(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // 背中に舞う紙符
        for (let i = 0; i < 3; i++) {
          const a = X.t * 2.2 + i * 2.1;
          ctx.save(); ctx.translate(-22 - i * 6, -62 + Math.sin(a) * 14); ctx.rotate(-0.3 + Math.sin(a) * 0.3);
          rr(ctx, -5, -10, 10, 20, 1.5, '#fff2e8', X.OUT, 0.9);
          ctx.strokeStyle = '#ff5c6c'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.moveTo(-3, -2); ctx.lineTo(3, -2); ctx.moveTo(-3, 2); ctx.lineTo(3, 2); ctx.stroke();
          ctx.restore();
        }
      },
      hairBack: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-8, -82);
        ctx.bezierCurveTo(-24, -74, -30 - X.sway, -44, -20 - X.sway * 0.4, -24);
        ctx.quadraticCurveTo(-12, -38, -8, -58); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirtColor: '#3a2b6a', hem: '#ffe36e', topColor: '#fff2e8', cuff: '#ff5c6c', legs: '#ffe7d8', boots: '#2a1c48', sleeve: '#fff2e8',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -94, -2, -100, 8, -99);
        ctx.bezierCurveTo(21, -97, 24, -85, 19, -73);
        ctx.quadraticCurveTo(13, -83, 5, -84);
        ctx.lineTo(0, -75); ctx.lineTo(-6, -85);
        ctx.quadraticCurveTo(-11, -81, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        curve(ctx, [-12, -82, -8, -90, -3, -92, 0, -86], X.c.main, 2.0);
        // 後ろで束ねた髪
        ell(ctx, -12, -78, 4, 5, X.c.hair, X.OUT, 0.9);
      },
      hat: function (ctx, X) {
        // 烏帽子
        poly(ctx, [[-9, -94], [-2, -114], [10, -112], [13, -93]], '#1e1636', X.OUT, 1.3);
        poly(ctx, [[-2, -114], [10, -112], [10, -95], [-7, -96]], '#2a1c48');
        rr(ctx, -11, -95, 25, 4, 2, '#ff5c6c', X.OUT, 0.8);
        ell(ctx, 2, -93, 2.8, 2.8, '#ffe36e', X.OUT, 0.6);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.4);
        // 御幣（紙垂のついた棒）
        rr(ctx, -12, -2, 34, 4, 2, '#6b4a2a', X.OUT, 1.0);
        poly(ctx, [[20, 0], [36, -12], [40, -4], [30, 0], [40, 4], [36, 12]], '#fff8ea', X.OUT, 0.9);
        ctx.strokeStyle = '#ff5c6c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(24, -4); ctx.lineTo(34, -6); ctx.moveTo(24, 4); ctx.lineTo(34, 6); ctx.stroke();
        ctx.restore();
      },
      front: function (ctx, X) {
        // 周囲を巡る符
        const a = X.t * 1.8;
        ctx.save(); ctx.translate(Math.cos(a) * 34 + 6, -44 + Math.sin(a) * 14); ctx.rotate(Math.sin(a) * 0.4);
        rr(ctx, -4.5, -9, 9, 18, 1.5, '#fff2e8', X.OUT, 0.9);
        ctx.strokeStyle = '#ff5c6c'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 5); ctx.moveTo(-2.5, 0); ctx.lineTo(2.5, 0); ctx.stroke();
        ctx.restore();
      }
    });
  }

  function drawRuri(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // 背負った結晶と削岩機パック
        rr(ctx, -24, -58, 16, 22, 5, '#2a5a66', X.OUT, 1.3);
        rr(ctx, -21, -55, 10, 16, 3, '#39d6c8', X.OUT, 0.8);
        poly(ctx, [[-24, -58], [-30, -74], [-18, -62]], '#ffd166', X.OUT, 0.9);
        poly(ctx, [[-12, -60], [-6, -78], [-4, -58]], '#6ff0e2', X.OUT, 0.9);
        ell(ctx, -16, -46, 3, 3, '#ffe36e', X.OUT, 0.6);
      },
      skirtColor: '#2a8f8a', hem: '#ffd166', topColor: '#e8fff9', cuff: '#173c4a', legs: '#2a5a66', boots: '#173c4a', sleeve: '#39d6c8',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -74);
        ctx.bezierCurveTo(-18, -92, -4, -97, 6, -96);
        ctx.bezierCurveTo(19, -94, 22, -84, 18, -73);
        ctx.quadraticCurveTo(12, -82, 4, -84);
        ctx.lineTo(0, -75); ctx.lineTo(-7, -85);
        ctx.quadraticCurveTo(-11, -80, -15, -74); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        curve(ctx, [-9, -88, -2, -94, 7, -93, 13, -86], X.c.hair2, 2.0);
      },
      hat: function (ctx, X) {
        // 鉱夫のヘルメット
        ctx.beginPath(); ctx.arc(2, -89, 17, Math.PI, 0); ctx.closePath();
        ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
        rr(ctx, -17, -90, 38, 5, 2.5, '#e8a93a', X.OUT, 1.1);
        ell(ctx, 2, -94, 4.5, 4.2, '#fff6c2', X.OUT, 0.9);
        ell(ctx, 2, -94, 2.2, 2.0, '#ffffff');
        poly(ctx, [[10, -102], [14, -112], [18, -101]], '#6ff0e2', X.OUT, 0.8);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.35);
        // ドリル
        rr(ctx, -12, -5, 22, 10, 3, '#2a5a66', X.OUT, 1.2);
        poly(ctx, [[10, -8], [46, 0], [10, 8]], '#c8d6e0', X.OUT, 1.2);
        poly(ctx, [[10, 0], [46, 0], [10, 8]], '#8fa6b8');
        ctx.strokeStyle = '#39d6c8'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const dx = 16 + i * 9;
          ctx.beginPath(); ctx.moveTo(dx, -6 + i * 0.6); ctx.lineTo(dx + 5, 5 - i * 0.6); ctx.stroke();
        }
        ctx.restore();
      }
    });
  }

  function drawNefer(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // 垂れ下がる包帯と黄金の飾り
        ctx.beginPath(); ctx.moveTo(-12, -64);
        ctx.bezierCurveTo(-30, -58, -38 - X.sway * 0.4, -34, -42 - X.sway * 0.8, -10);
        ctx.lineTo(-20, -8); ctx.lineTo(-4, -30); ctx.lineTo(-2, -58); ctx.closePath();
        ctx.fillStyle = '#e8d8b8'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.strokeStyle = '#bcae90'; ctx.lineWidth = 1.1;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath(); ctx.moveTo(-38 + i, -14 - i * 8); ctx.lineTo(-24 + i, -16 - i * 8); ctx.stroke();
        }
        ell(ctx, -34, -22, 3.5, 3.5, '#39d6c8', X.OUT, 0.7);
      },
      hairBack: function (ctx, X) {
        // 古代の三つ編み
        ctx.beginPath(); ctx.moveTo(-8, -84);
        ctx.bezierCurveTo(-26, -78, -32 - X.sway, -52, -22 - X.sway * 0.4, -28);
        ctx.quadraticCurveTo(-12, -40, -8, -60); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
        for (let i = 0; i < 3; i++) ell(ctx, -18 - i * 1.5, -66 + i * 10, 5, 4, '#3a3050', X.OUT, 0.8, 0.4);
        ell(ctx, -24, -34, 3, 3, '#ffd166', X.OUT, 0.7);
      },
      skirtColor: '#f0e0bd', hem: '#39d6c8', topColor: '#fff6dd', cuff: '#ffd166', legs: '#e8c6a8', boots: '#ffd166', sleeve: '#ffd166',
      expr: 'smile',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -93, -3, -99, 7, -98);
        ctx.bezierCurveTo(20, -96, 23, -84, 19, -73);
        ctx.quadraticCurveTo(13, -82, 5, -84);
        ctx.lineTo(0, -75); ctx.lineTo(-6, -85);
        ctx.quadraticCurveTo(-11, -80, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
      },
      hat: function (ctx, X) {
        // ネメス頭巾（金と青の縞）
        ctx.beginPath(); ctx.moveTo(-16, -78);
        ctx.bezierCurveTo(-20, -102, -2, -113, 8, -112);
        ctx.bezierCurveTo(23, -109, 27, -90, 22, -72);
        ctx.lineTo(16, -80); ctx.bezierCurveTo(14, -92, 8, -98, 2, -98);
        ctx.bezierCurveTo(-6, -98, -12, -90, -16, -78); ctx.closePath();
        ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
        ctx.strokeStyle = '#39d6c8'; ctx.lineWidth = 2.4;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath(); ctx.moveTo(-13 + i * 4, -88 - i * 3); ctx.quadraticCurveTo(4, -104 - i, 20 - i * 2, -86 - i * 2); ctx.stroke();
        }
        ell(ctx, 3, -97, 3.6, 4, '#39d6c8', X.OUT, 0.9);
        poly(ctx, [[-12, -80], [-24, -74], [-14, -68]], '#ffd166', X.OUT, 0.8);
        poly(ctx, [[22, -76], [28, -70], [20, -66]], '#ffd166', X.OUT, 0.8);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.35);
        // 伸びる包帯
        ctx.strokeStyle = X.OUT; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(22, -10 + X.sway, 44, 2); ctx.stroke();
        ctx.strokeStyle = '#f0e0bd'; ctx.lineWidth = 5.0;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(22, -10 + X.sway, 44, 2); ctx.stroke();
        ctx.strokeStyle = '#c9b48a'; ctx.lineWidth = 1.0;
        ctx.beginPath(); ctx.moveTo(12, -6 + X.sway * 0.4); ctx.lineTo(18, 0); ctx.moveTo(26, -4 + X.sway * 0.6); ctx.lineTo(31, 2); ctx.stroke();
        star(ctx, -2, 0, 5, 2, 4, '#39d6c8', X.OUT, 0.7, 0.4);
        ctx.restore();
      },
      front: function (ctx, X) {
        // 舞うスカラベ
        const a = X.t * 2.4;
        ell(ctx, 32 + Math.cos(a) * 10, -54 + Math.sin(a) * 8, 4, 5, '#39d6c8', X.OUT, 0.8);
        ctx.strokeStyle = '#1a2a2a'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(32 + Math.cos(a) * 10, -58 + Math.sin(a) * 8); ctx.lineTo(32 + Math.cos(a) * 10, -50 + Math.sin(a) * 8); ctx.stroke();
      }
    });
  }

  function drawTia(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // 背中の薬品棚と漂う気泡
        rr(ctx, -24, -60, 15, 24, 4, '#2a4a44', X.OUT, 1.2);
        rr(ctx, -21, -56, 9, 7, 2, '#8ff5c2', X.OUT, 0.7);
        rr(ctx, -21, -47, 9, 8, 2, '#c78bff', X.OUT, 0.7);
        ell(ctx, -18, -62, 3, 3.6, '#5fe3a1', X.OUT, 0.7);
        for (let i = 0; i < 4; i++) {
          const a = X.t * 1.8 + i * 1.6;
          ell(ctx, -22 + Math.cos(a) * 12, -72 + Math.sin(a) * 10, 2 + (i % 2), 2 + (i % 2), 'rgba(143,245,194,0.55)', 'rgba(143,245,194,0.85)', 0.8);
        }
      },
      hairBack: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-9, -82);
        ctx.bezierCurveTo(-26, -74, -32 - X.sway, -46, -22 - X.sway * 0.4, -22);
        ctx.quadraticCurveTo(-13, -36, -8, -58); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirtColor: '#2f6b5e', hem: '#c78bff', topColor: '#eafff4', cuff: '#5fe3a1', legs: '#3a6e66', boots: '#1e3a34', sleeve: '#8ff5c2',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -94, -2, -100, 8, -99);
        ctx.bezierCurveTo(21, -97, 24, -85, 19, -73);
        ctx.quadraticCurveTo(13, -83, 5, -85);
        ctx.lineTo(0, -75); ctx.lineTo(-6, -86);
        ctx.quadraticCurveTo(-11, -81, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
      },
      hat: function (ctx, X) {
        // 額の錬金ゴーグル
        rr(ctx, -12, -93, 28, 7, 3, '#c78bff', X.OUT, 1.0);
        ell(ctx, -4, -90, 6.2, 5.2, '#ffe9a0', X.OUT, 1.0);
        ell(ctx, 13, -90, 6.2, 5.2, '#ffe9a0', X.OUT, 1.0);
        ell(ctx, -4, -90, 3.6, 3, 'rgba(255,255,255,0.75)');
        ell(ctx, 13, -90, 3.6, 3, 'rgba(255,255,255,0.75)');
        // 小さな角飾り（錬金術師の髪飾り）
        poly(ctx, [[-13, -94], [-18, -104], [-8, -97]], '#5fe3a1', X.OUT, 0.8);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0] + 6, X.HH[1]); ctx.rotate(X.ang * 0.3 + 0.35);
        // 三角フラスコ
        ell(ctx, 0, -4, 9, 9, 'rgba(234,255,244,0.85)', X.OUT, 1.2);
        poly(ctx, [[-3, -11], [3, -11], [4, -20], [-4, -20]], 'rgba(234,255,244,0.85)', X.OUT, 1.1);
        rr(ctx, -5, -23, 10, 4, 1.6, '#c78bff', X.OUT, 0.8);
        ell(ctx, 0, -1, 5.5, 4.5, '#5fe3a1');
        ell(ctx, -2, -3, 1.8, 1.4, 'rgba(255,255,255,0.8)');
        ell(ctx, 2, -8, 2, 2, 'rgba(199,139,255,0.85)');
        ctx.restore();
      },
      front: function (ctx, X) {
        const bx = X.HH[0] + 8, by = X.HH[1] - 28 - (X.t * 14) % 12;
        ell(ctx, bx, by, 3, 3, 'rgba(199,139,255,0.35)', 'rgba(199,139,255,0.85)', 0.9);
      }
    });
  }

  function drawPati(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // お菓子の入ったバスケット
        rr(ctx, -24, -54, 17, 16, 5, '#c98b6a', X.OUT, 1.3);
        ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(-15.5, -54, 8, Math.PI, 0); ctx.stroke();
        ell(ctx, -19, -50, 3, 3, '#ff8fb8', X.OUT, 0.7);
        ell(ctx, -13, -48, 3, 3, '#ffe8c2', X.OUT, 0.7);
        ell(ctx, -17, -44, 3, 3, '#8a5a2a', X.OUT, 0.7);
      },
      skirtColor: '#ff8fb8', hem: '#fff2f8', topColor: '#fff8ee', cuff: '#8a5a2a', legs: '#ffe7d8', boots: '#5a2a44', sleeve: '#ffd0e2',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -94, -2, -99, 8, -98);
        ctx.bezierCurveTo(21, -96, 24, -85, 19, -73);
        ctx.quadraticCurveTo(13, -82, 5, -84);
        ctx.lineTo(0, -75); ctx.lineTo(-6, -85);
        ctx.quadraticCurveTo(-11, -81, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        curve(ctx, [-9, -89, -2, -95, 7, -94, 13, -88], X.c.hair2, 2.0);
        // サイドテール
        ctx.beginPath(); ctx.moveTo(15, -82); ctx.quadraticCurveTo(29, -76 + X.sway * 0.5, 24, -54 + X.sway); ctx.quadraticCurveTo(17, -64, 12, -76); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        ell(ctx, 16, -78, 4, 3, '#ff8fb8', X.OUT, 0.7);
      },
      hat: function (ctx, X) {
        // コック帽
        ell(ctx, 2, -107, 15, 9, '#ffffff', X.OUT, 1.3);
        ell(ctx, -7, -102, 8, 7, '#ffffff', X.OUT, 1.2);
        ell(ctx, 11, -102, 8, 7, '#ffffff', X.OUT, 1.2);
        rr(ctx, -10, -98, 25, 8, 3, '#fff2f8', X.OUT, 1.1);
        rr(ctx, -10, -93, 25, 3, 1.5, '#ff8fb8', X.OUT, 0.7);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.4);
        // 泡立て器
        rr(ctx, -12, -2.5, 26, 5, 2.4, '#8a5a2a', X.OUT, 1.1);
        ctx.strokeStyle = '#c8d6e0'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath(); ctx.moveTo(14, -4 + i); ctx.quadraticCurveTo(28, -10 + i * 5, 34, 0); ctx.quadraticCurveTo(28, 10 + i * 3, 14, 4 + i); ctx.stroke();
        }
        ctx.strokeStyle = X.OUT; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.arc(24, 0, 10, -1.1, 1.1); ctx.stroke();
        rr(ctx, 11, -6, 4, 12, 1.6, '#ff8fb8', X.OUT, 0.8);
        ctx.restore();
      },
      front: function (ctx, X) {
        for (let i = 0; i < 3; i++) {
          const a = X.t * 2.4 + i * 2.1;
          ell(ctx, -24 + Math.cos(a) * 10, -66 + Math.sin(a) * 8, 2.8, 2.8, ['#ff8fb8', '#ffe8c2', '#a8e6ff'][i], X.OUT, 0.6);
        }
      }
    });
  }

  function drawHaruka(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      back: function (ctx, X) {
        // たなびく空色のマフラー
        ctx.beginPath(); ctx.moveTo(-8, -64);
        ctx.bezierCurveTo(-24, -66, -38 - X.sway * 0.6, -58 + X.sway * 0.4, -46 - X.sway, -44 + X.sway * 0.7);
        ctx.lineTo(-38 - X.sway * 0.8, -36 + X.sway * 0.6);
        ctx.quadraticCurveTo(-30, -50, -16, -56); ctx.closePath();
        ctx.fillStyle = '#fff6c2'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
        // 風を描くライン
        ctx.strokeStyle = 'rgba(159,220,255,0.75)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
        for (let i = 0; i < 2; i++) {
          ctx.beginPath(); ctx.moveTo(-34 - i * 6, -44 - i * 10 + X.sway * 0.6);
          ctx.quadraticCurveTo(-48, -50 - i * 10, -54, -40 - i * 10); ctx.stroke();
        }
      },
      hairBack: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-8, -84);
        ctx.bezierCurveTo(-24, -78, -30 - X.sway, -48, -18 - X.sway * 0.4, -26);
        ctx.quadraticCurveTo(-10, -40, -8, -60); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirtColor: '#4f9de0', hem: '#fff6c2', topColor: '#eef9ff', cuff: '#6fc8ff', legs: '#ffe6d5', boots: '#1f3d70', sleeve: '#9fdcff',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -94, -2, -100, 8, -99);
        ctx.bezierCurveTo(21, -97, 24, -85, 19, -73);
        ctx.quadraticCurveTo(13, -83, 5, -85);
        ctx.lineTo(0, -75); ctx.lineTo(-6, -86);
        ctx.quadraticCurveTo(-11, -81, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        curve(ctx, [-9, -89, -2, -96, 7, -95, 13, -88], X.c.hair2, 2.0);
      },
      hat: function (ctx, X) {
        // 飛行帽とゴーグル
        ctx.beginPath(); ctx.arc(2, -88, 17, Math.PI, 0); ctx.closePath();
        ctx.fillStyle = '#3a5a8a'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
        rr(ctx, -15, -88, 35, 5, 2.5, '#2a4068', X.OUT, 1.0);
        poly(ctx, [[-17, -88], [-26, -80], [-15, -82]], '#3a5a8a', X.OUT, 0.9);
        rr(ctx, -12, -94, 28, 7, 3, '#8a5a2a', X.OUT, 1.0);
        ell(ctx, -4, -91, 5.4, 4.6, '#fff6c2', X.OUT, 0.9);
        ell(ctx, 13, -91, 5.4, 4.6, '#fff6c2', X.OUT, 0.9);
        ell(ctx, -4, -91, 3, 2.4, 'rgba(159,220,255,0.9)');
        ell(ctx, 13, -91, 3, 2.4, 'rgba(159,220,255,0.9)');
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.45);
        // ブーメラン
        ctx.beginPath(); ctx.moveTo(-4, -4);
        ctx.quadraticCurveTo(24, -26, 40, -6);
        ctx.quadraticCurveTo(26, -14, 12, -2);
        ctx.quadraticCurveTo(24, 2, 36, 2);
        ctx.quadraticCurveTo(20, 12, -4, 4); ctx.closePath();
        ctx.fillStyle = '#6fc8ff'; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.strokeStyle = '#fff6c2'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(2, -3); ctx.quadraticCurveTo(22, -18, 35, -6); ctx.stroke();
        ctx.restore();
      }
    });
  }

  function drawKururi(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      expr: 'grin',
      hairBack: function (ctx, X) {
        // 左右で色の違うお団子
        ell(ctx, -13, -92, 9, 8, X.c.hair, X.OUT, 1.2);
        ell(ctx, 16, -92, 9, 8, X.c.hair2, X.OUT, 1.2);
        ctx.beginPath(); ctx.moveTo(-9, -82);
        ctx.bezierCurveTo(-24, -74, -28 - X.sway, -50, -18 - X.sway * 0.4, -30);
        ctx.quadraticCurveTo(-11, -42, -8, -60); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirtColor: '#ff6b6b', hem: '#ffd166', topColor: '#fff3e6', cuff: '#2a2d5a', legs: '#ffe5d2', boots: '#2a2d5a', sleeve: '#ffd166',
      hair: function (ctx, X) {
        // ハーフツートンの前髪
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -95, -2, -100, 8, -99);
        ctx.bezierCurveTo(21, -97, 24, -85, 19, -73);
        ctx.quadraticCurveTo(13, -83, 5, -85);
        ctx.lineTo(0, -75); ctx.lineTo(-6, -86);
        ctx.quadraticCurveTo(-11, -81, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2, -98); ctx.bezierCurveTo(18, -97, 24, -85, 19, -73);
        ctx.quadraticCurveTo(13, -83, 5, -85); ctx.lineTo(1, -78); ctx.closePath();
        ctx.fillStyle = X.c.hair2; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.1; ctx.stroke();
        // 小さな独楽の飾り
        poly(ctx, [[-16, -94], [-10, -102], [-4, -94]], '#ffd166', X.OUT, 0.8);
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.4 + Math.sin(X.t * 10) * 0.1);
        // 回転する独楽
        poly(ctx, [[0, -14], [14, 4], [0, 9], [-14, 4]], '#ff6b6b', X.OUT, 1.2);
        poly(ctx, [[0, -14], [14, 4], [0, 2]], '#ffd166', X.OUT, 0.8);
        ell(ctx, 0, 3, 5, 4, '#5ad1c8', X.OUT, 0.9);
        rr(ctx, -1.6, -24, 3.2, 12, 1.6, '#2a2d5a', X.OUT, 0.8);
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, -2, 18, -0.6 + X.t * 4, 0.4 + X.t * 4); ctx.stroke();
        ctx.restore();
      },
      front: function (ctx, X) {
        // 曲芸のリボン
        curve(ctx, [-18, -50, -28, -36 + X.sway, -14, -28, -22, -12], '#5ad1c8', 2.4);
      }
    });
  }

  function drawRosalie(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      expr: 'calm',
      back: function (ctx, X) {
        // 銃士のマント
        ctx.beginPath(); ctx.moveTo(-12, -64);
        ctx.bezierCurveTo(-28, -58, -36 - X.sway * 0.4, -34, -40 - X.sway * 0.8, -10);
        ctx.lineTo(-16, -10); ctx.lineTo(-3, -30); ctx.lineTo(-2, -58); ctx.closePath();
        const g = ctx.createLinearGradient(-36, -60, -4, -10);
        g.addColorStop(0, '#3a4468'); g.addColorStop(1, '#1c2238');
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.moveTo(-37 - X.sway * 0.7, -12); ctx.lineTo(-16, -13); ctx.stroke();
      },
      hairBack: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-8, -83);
        ctx.bezierCurveTo(-24, -76, -30 - X.sway, -50, -20 - X.sway * 0.4, -28);
        ctx.quadraticCurveTo(-11, -40, -8, -60); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
      },
      skirtColor: '#2a3352', hem: '#ffd166', topColor: '#f2f6ff', cuff: '#c9d6e8', legs: '#2a3352', boots: '#1c2238', sleeve: '#c9d6e8',
      hair: function (ctx, X) {
        ctx.beginPath(); ctx.moveTo(-15, -75);
        ctx.bezierCurveTo(-18, -94, -2, -100, 8, -99);
        ctx.bezierCurveTo(21, -97, 24, -85, 19, -73);
        ctx.quadraticCurveTo(13, -83, 5, -85);
        ctx.quadraticCurveTo(4, -77, 0, -72);
        ctx.quadraticCurveTo(0, -80, -6, -86);
        ctx.quadraticCurveTo(-11, -81, -15, -75); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.2; ctx.stroke();
      },
      hat: function (ctx, X) {
        // 銃士のベレー帽
        ell(ctx, 2, -97, 18, 8, '#3a4468', X.OUT, 1.3, -0.16);
        ell(ctx, 2, -99, 14, 4.6, '#c9d6e8', null, 0, -0.16);
        star(ctx, 15, -100, 4.2, 1.8, 4, '#ffd166', X.OUT, 0.7, 0.3);
        // 片眼鏡
        ell(ctx, 8, -76, 5.2, 5.2, 'rgba(255,223,138,0.25)', '#ffd166', 1.5);
        ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(13, -76); ctx.lineTo(20, -80); ctx.stroke();
      },
      weapon: function (ctx, X) {
        ctx.save(); ctx.translate(X.HH[0], X.HH[1]); ctx.rotate(X.ang * 0.25 - 0.08);
        // 長い狙撃銃
        rr(ctx, -20, -3, 32, 7, 2.4, '#6b4a2a', X.OUT, 1.2);
        rr(ctx, 10, -2.6, 50, 5.2, 2.0, '#8a96aa', X.OUT, 1.2);
        rr(ctx, 22, -8, 22, 5, 2, '#3a4468', X.OUT, 1.0);
        ell(ctx, 44, -5.5, 4.2, 4.2, '#ffd166', X.OUT, 0.8);
        rr(ctx, 60, -2, 8, 4, 1.5, '#3a4468', X.OUT, 0.9);
        rr(ctx, 4, 2, 9, 9, 2, '#3a4468', X.OUT, 0.9);
        ctx.restore();
      },
      front: function (ctx, X) {
        // 硝煙
        const sx = X.HH[0] + 68, sy = X.HH[1] - 4;
        ell(ctx, sx, sy, 4 + Math.sin(X.t * 5) * 1.5, 3.4, 'rgba(230,240,255,0.4)');
      }
    });
  }

  function drawPururu(ctx, c, P, o) {
    drawBase(ctx, c, P, o, {
      expr: 'open',
      back: function (ctx, X) {
        // ぷるぷるの後ろ髪（スライムの雫）
        for (let i = 0; i < 4; i++) {
          const sx = -10 - i * 7, sy = -66 + i * 10 + Math.sin(X.t * 3 + i) * 3;
          ctx.strokeStyle = X.OUT; ctx.lineWidth = 6.6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(sx + 8, sy - 4); ctx.quadraticCurveTo(sx, sy + 4, sx - 3, sy + 12); ctx.stroke();
          ctx.strokeStyle = i % 2 ? X.c.sub : X.c.main; ctx.lineWidth = 4.2;
          ctx.beginPath(); ctx.moveTo(sx + 8, sy - 4); ctx.quadraticCurveTo(sx, sy + 4, sx - 3, sy + 12); ctx.stroke();
        }
        for (let i = 0; i < 3; i++) {
          const a = X.t * 1.5 + i * 2.1;
          ell(ctx, 20 + Math.cos(a) * 12, -58 + Math.sin(a) * 16, 4 + i, 4 + i, 'rgba(168,240,255,0.25)', 'rgba(168,240,255,0.8)', 1.0);
        }
      },
      skirt: function (ctx, X) {
        // とろけるスライムのスカート
        ctx.beginPath(); ctx.moveTo(-11, -45); ctx.lineTo(11, -45);
        ctx.bezierCurveTo(25, -36, 27, -16, 16, -7);
        ctx.quadraticCurveTo(12, -2, 6, -8);
        ctx.quadraticCurveTo(0, -1, -8, -8);
        ctx.quadraticCurveTo(-16, -2, -22, -14);
        ctx.quadraticCurveTo(-26, -32, -11, -45); ctx.closePath();
        const g = ctx.createLinearGradient(-20, -44, 20, -6);
        g.addColorStop(0, 'rgba(127,240,194,0.88)'); g.addColorStop(1, 'rgba(168,230,255,0.8)');
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.3; ctx.stroke();
        ell(ctx, -9, -26, 4.5, 3.2, 'rgba(255,255,255,0.7)');
        ell(ctx, 9, -18, 3.4, 2.4, 'rgba(255,255,255,0.6)');
      },
      topColor: '#effff9', cuff: '#7ff0c2', legs: 'rgba(127,240,194,0.85)', boots: '#5ab8a0', sleeve: 'rgba(127,240,194,0.8)',
      hair: function (ctx, X) {
        // ぷるぷるの頭
        ctx.beginPath(); ctx.moveTo(-15, -74);
        ctx.bezierCurveTo(-19, -96, -3, -103, 8, -102);
        ctx.bezierCurveTo(22, -100, 26, -86, 20, -73);
        ctx.quadraticCurveTo(16, -82, 8, -83);
        ctx.quadraticCurveTo(4, -71, -3, -68);
        ctx.quadraticCurveTo(-2, -78, -8, -84);
        ctx.quadraticCurveTo(-12, -80, -15, -74); ctx.closePath();
        ctx.fillStyle = X.c.hair; ctx.fill(); ctx.strokeStyle = X.OUT; ctx.lineWidth = 1.25; ctx.stroke();
        ell(ctx, -8, -88, 3.2, 2.2, 'rgba(255,255,255,0.7)');
        ell(ctx, 10, -93, 2.4, 1.8, 'rgba(255,255,255,0.6)');
        // 頭の上のぷるん
        ell(ctx, 3, -104, 5, 4.5, X.c.sub, X.OUT, 1.0);
        ell(ctx, 1.5, -105.5, 1.8, 1.4, 'rgba(255,255,255,0.8)');
      },
      weapon: function (ctx, X) {
        // 手のひらのスライム玉
        ell(ctx, X.HH[0] + 10, X.HH[1] - 4, 8, 7, 'rgba(127,240,194,0.85)', X.OUT, 1.1);
        ell(ctx, X.HH[0] + 7.5, X.HH[1] - 6.5, 2.6, 2.0, 'rgba(255,255,255,0.8)');
        ell(ctx, X.HH[0] + 14, X.HH[1] + 8 + Math.sin(X.t * 4) * 2, 2.4, 3.4, 'rgba(127,240,194,0.8)');
      }
    });
  }

  H.register('zara', drawZara);
  H.register('fumika', drawFumika);
  H.register('ruri', drawRuri);
  H.register('nefer', drawNefer);
  H.register('tia', drawTia);
  H.register('pati', drawPati);
  H.register('haruka', drawHaruka);
  H.register('kururi', drawKururi);
  H.register('rosalie', drawRosalie);
  H.register('pururu', drawPururu);
})(typeof window !== 'undefined' ? window : globalThis);
