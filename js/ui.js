/* =========================================================
 *  スマッシュシスターズ — ui.js
 *  DOM 画面の描画（ホーム・キャラ選択・ロビー・リザルト）
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const UI = {};

  const LEVEL_WORDS = ['', 'とってもやさしい', 'やさしい', 'ちょっとやさしい', 'ふつうよりやさしい', 'ふつう', 'ちょっとつよい', 'つよい', 'とてもつよい', 'さいきょう'];
  const LEVEL_SHORT = ['', 'やさしい', 'やさしい', 'ふつう', 'ふつう', 'ふつう', 'つよい', 'つよい', 'つよい', 'さいきょう'];
  const RATINGS = {
    akane: [4, 4, 5], mint: [5, 3, 5], sora: [5, 5, 4], garnet: [5, 4, 4],
    yuki: [4, 4, 4], raika: [4, 5, 4], marin: [4, 4, 4], kanade: [4, 4, 3],
    lumina: [3, 5, 4], nox: [5, 4, 3], flora: [3, 5, 3], archer: [3, 5, 2],
    lin: [5, 4, 3], prima: [4, 4, 3], chrono: [3, 5, 3], noa: [2, 5, 3],
    titania: [1, 5, 4], giselle: [3, 4, 3], kagura: [3, 4, 4], mira: [4, 3, 2],
    mitsuba: [4, 4, 2], rei: [3, 4, 3], kagerou: [4, 5, 4], kuroha: [2, 5, 4],
    rouge: [5, 4, 2], meru: [4, 4, 4], sumire: [3, 4, 3], iris: [2, 5, 3],
    hanabi: [3, 5, 3], nene: [4, 3, 3], zara: [4, 4, 3], fumika: [4, 4, 3],
    ruri: [2, 5, 4], nefer: [3, 4, 4], tia: [3, 4, 3], pati: [4, 4, 3],
    haruka: [4, 4, 3], kururi: [5, 4, 2], rosalie: [2, 5, 2], pururu: [5, 3, 2]
  };
  const HERO_CYCLES = {
    akane: ['idle', 'slash', 'cast', 'rise'],
    mint: ['idle', 'run', 'spin', 'rise'],
    sora: ['idle', 'cast', 'burst', 'rise'],
    garnet: ['idle', 'slam', 'dash', 'rise'],
    yuki: ['idle', 'slash', 'cast', 'rise'],
    raika: ['idle', 'thrust', 'cast', 'rise'],
    marin: ['idle', 'slash', 'spin', 'rise'],
    kanade: ['idle', 'cast', 'burst', 'rise'],
    lumina: ['idle', 'slash', 'thrust', 'rise'],
    nox: ['idle', 'slash', 'thrust', 'rise'],
    flora: ['idle', 'slash', 'spin', 'rise'],
    archer: ['idle', 'cast', 'thrust', 'rise'],
    lin: ['idle', 'thrust', 'burst', 'rise'],
    prima: ['idle', 'spin', 'slash', 'rise'],
    chrono: ['idle', 'cast', 'burst', 'rise'],
    noa: ['idle', 'slam', 'spin', 'rise'],
    titania: ['idle', 'slam', 'slash', 'rise'],
    giselle: ['idle', 'cast', 'slash', 'rise'],
    kagura: ['idle', 'spin', 'thrust', 'rise'],
    mira: ['idle', 'cast', 'spin', 'rise'],
    mitsuba: ['idle', 'cast', 'slash', 'rise'],
    rei: ['idle', 'cast', 'slam', 'rise'],
    kagerou: ['idle', 'thrust', 'cast', 'rise'],
    kuroha: ['idle', 'slash', 'burst', 'rise'],
    rouge: ['idle', 'cast', 'slash', 'rise'],
    meru: ['idle', 'cast', 'spin', 'rise'],
    sumire: ['idle', 'slash', 'cast', 'rise'],
    iris: ['idle', 'cast', 'burst', 'rise'],
    hanabi: ['idle', 'cast', 'slam', 'rise'],
    nene: ['idle', 'spin', 'cast', 'rise'],
    zara: ['idle', 'slash', 'thrust', 'rise'],
    fumika: ['idle', 'cast', 'thrust', 'rise'],
    ruri: ['idle', 'thrust', 'dash', 'rise'],
    nefer: ['idle', 'thrust', 'cast', 'rise'],
    tia: ['idle', 'cast', 'slam', 'rise'],
    pati: ['idle', 'spin', 'slash', 'rise'],
    haruka: ['idle', 'slash', 'thrust', 'rise'],
    kururi: ['idle', 'spin', 'thrust', 'rise'],
    rosalie: ['idle', 'thrust', 'cast', 'rise'],
    pururu: ['idle', 'cast', 'spin', 'rise']
  };
  const THEME_LABEL = {
    fire: '炎', wind: '風', star: '星', earth: '大地', rock: '大地',
    ice: '氷', thunder: '雷', water: '水', sound: '音', light: '光',
    shadow: '影', flower: '花', moon: '月', chi: '気', dance: '舞',
    time: '時', gravity: '重力', steel: '鋼', poison: '毒', rain: '雨', puppet: '絡繰',
    honey: '蜜', bone: '骨', smoke: '煙', hades: '冥', blood: '血', magic: '魔', ink: '墨',
    prism: '虹', firework: '華', bubble: '泡', sand: '砂', talisman: '符', gem: '宝',
    ancient: '古', alchemy: '錬', sweets: '菓', sky: '空', spin: '転', gun: '銃', slime: '粘'
  };
  const THEME_COLOR = {
    fire: '#ff7a45', wind: '#2fe0a3', star: '#b6a6ff', earth: '#ffbe55', rock: '#ffbe55',
    ice: '#8ff2ff', thunder: '#ffe066', water: '#6fd6ff', sound: '#e3b3ff', light: '#ffe9a0',
    shadow: '#9a8cff', flower: '#ff9cc4', moon: '#cfe2ff', chi: '#ffb05c', dance: '#ff6f96',
    time: '#ffe08a', gravity: '#b3a2ff', steel: '#d6e2f5', poison: '#a6f06a', rain: '#7fa8ff', puppet: '#ffa0cf',
    honey: '#ffc83d', bone: '#e6dfc8', smoke: '#b9c6e8', hades: '#b58cff', blood: '#ff4f6d',
    magic: '#c98bff', ink: '#8fa6ff', prism: '#ff8fd6', firework: '#ff8a3d', bubble: '#8fe6ff',
    sand: '#f2c14e', talisman: '#ff5c6c', gem: '#39d6c8', ancient: '#ffd166', alchemy: '#5fe3a1',
    sweets: '#ff8fb8', sky: '#6fc8ff', spin: '#ff6b6b', gun: '#c9d6e8', slime: '#7ff0c2'
  };

  UI.LEVEL_WORDS = LEVEL_WORDS;
  UI.LEVEL_SHORT = LEVEL_SHORT;
  UI.THEME_LABEL = THEME_LABEL;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function spriteCanvas(charId, opt) {
    opt = opt || {};
    return '<canvas class="js-sprite" data-char="' + charId + '"' +
      (opt.cycle ? ' data-cycle="' + opt.cycle + '"' : '') +
      (opt.facing ? ' data-facing="' + opt.facing + '"' : '') +
      (opt.scale ? ' data-scale="' + opt.scale + '"' : '') +
      (opt.baseY ? ' data-basey="' + opt.baseY + '"' : '') +
      (opt.sparkle === false ? ' data-sparkle="off"' : '') + '></canvas>';
  }

  /* ---------------------------------------------------------
   *  静的要素の初期化（レベルボタン・ファイターカード）
   * --------------------------------------------------------- */
  UI.initStatic = function () {
    const grid = document.getElementById('home-level-grid');
    if (grid) {
      let html = '';
      for (let i = 1; i <= 9; i++) html += '<button class="level-btn" data-level="' + i + '" title="' + LEVEL_WORDS[i] + '">' + i + '</button>';
      grid.innerHTML = html;
    }
    const roster = document.getElementById('roster-grid');
    if (roster) {
      roster.innerHTML = SS.CHARACTERS.map(function (c) {
        const rating = RATINGS[c.id] || [3, 3, 3];
        const glyphs = c.glyph.map(function (g, i) {
          return '<span class="glyph-tag" style="--c:' + THEME_COLOR[c.theme] + '">' + esc(g) + '<i class="pips">' + '●'.repeat(rating[i]) + '<em>' + '○'.repeat(5 - rating[i]) + '</em></i></span>';
        }).join('');
        return '<article class="card roster-card" style="--c:' + c.colors.main + ';--c2:' + c.colors.glow + '">' +
          '<div class="roster-art">' + spriteCanvas(c.id, { baseY: 0.88 }) + '</div>' +
          '<div class="roster-body">' +
            '<div class="roster-name"><h3>' + esc(c.name) + '</h3><span>' + esc(c.reading) + '</span></div>' +
            '<div class="roster-title">' + esc(c.title) + '</div>' +
            '<p class="roster-profile">' + esc(c.profile) + '</p>' +
            '<div class="glyphs">' + glyphs + '</div>' +
            '<button class="btn ghost small roster-pick" data-pick-char="' + c.id + '">このファイターでCPU対戦 ▶</button>' +
          '</div></article>';
      }).join('');
    }
  };

  UI.updateLevel = function (state) {
    const lv = state.cpuLevel;
    const hl = document.getElementById('home-level-label'); if (hl) hl.textContent = lv;
    const hw = document.getElementById('home-level-word'); if (hw) hw.textContent = LEVEL_SHORT[lv];
    const sl = document.getElementById('select-level-label'); if (sl) sl.textContent = lv;
    const sw = document.getElementById('select-level-word'); if (sw) sw.textContent = LEVEL_SHORT[lv];
    const dl = document.getElementById('detail-level'); if (dl) dl.textContent = lv;
    const practice = !!state.practice;
    const toggles = document.querySelectorAll('.practice-toggle');
    for (let i = 0; i < toggles.length; i++) {
      toggles[i].classList.toggle('on', practice);
      toggles[i].setAttribute('aria-pressed', practice ? 'true' : 'false');
    }
    const itemsOn = state.items !== false;
    const itemToggles = document.querySelectorAll('.item-toggle:not(.lobby-item-toggle)');
    for (let i = 0; i < itemToggles.length; i++) {
      itemToggles[i].classList.toggle('on', itemsOn);
      itemToggles[i].setAttribute('aria-pressed', itemsOn ? 'true' : 'false');
      const small = itemToggles[i].querySelector('.pt-text small');
      if (small) small.textContent = itemsOn
        ? '強化アイテムが降ってくる ／ クラッシュあり'
        : 'アイテムなしの真剣勝負';
    }
    const itemChip = document.getElementById('rule-chip-items');
    if (itemChip) itemChip.textContent = itemsOn ? 'ドロップアイテム' : 'アイテムなし';
    const note = document.getElementById('detail-note');
    if (note) {
      const itemNote = itemsOn ? 'アイテムあり' : 'アイテムなし';
      note.textContent = practice
        ? ('練習モード ／ 相手は動かない ／ ストック∞ ／ ' + itemNote)
        : ('相手: CPU Lv.' + lv + ' ／ 終点 ／ 3ストック ／ ' + itemNote);
    }
    const modeLabel = document.getElementById('select-mode-label');
    if (modeLabel) modeLabel.textContent = practice ? '練習モード' : 'CPU対戦';
    const btns = document.querySelectorAll('#home-level-grid .level-btn');
    for (let i = 0; i < btns.length; i++) {
      const on = parseInt(btns[i].getAttribute('data-level'), 10) === lv;
      btns[i].classList.toggle('active', on);
    }
  };

  /* ---------------------------------------------------------
   *  キャラクター選択（CPU対戦）
   * --------------------------------------------------------- */
  const MOVE_ROWS = [
    ['j_ground', 'J', '地上'], ['j_ground_forward', 'J + 前', '地上'], ['j_ground_back', 'J + 後', '地上'],
    ['j_air', 'J', '空中'], ['j_air_forward', 'J + 前', '空中'], ['j_air_back', 'J + 後', '空中'],
    ['k_ground', 'K', '地上'], ['k_ground_forward', 'K + 前', '地上'], ['k_ground_back', 'K + 後', '地上'],
    ['k_air', 'K', '空中'], ['k_air_forward', 'K + 前', '空中'], ['k_air_back', 'K + 後', '空中'],
    ['l', 'L', '復帰技']
  ];

  UI.renderSelect = function (state) {
    const cards = document.getElementById('select-cards');
    if (!cards) return;
    const autoSel = !!state.charAuto;
    let html = '<button class="char-card auto-card' + (autoSel ? ' selected' : '') + '" data-select-auto="1" style="--c:#b6a6ff;--c2:#ffd166" aria-pressed="' + autoSel + '">' +
      '<div class="char-card-art auto-art"><span class="auto-mark">?</span><span class="auto-sub">RANDOM</span></div>' +
      '<div class="char-card-name">おまかせ</div>' +
      '</button>';
    html += SS.CHARACTERS.map(function (c) {
      const sel = !autoSel && c.id === state.selectedChar;
      return '<button class="char-card' + (sel ? ' selected' : '') + '" data-select-char="' + c.id + '" style="--c:' + c.colors.main + ';--c2:' + c.colors.glow + '" aria-pressed="' + sel + '" title="' + esc(c.title) + '">' +
        '<div class="char-card-art">' + spriteCanvas(c.id, { baseY: 0.9 }) + '</div>' +
        '<div class="char-card-name">' + esc(c.name) + '</div>' +
        '</button>';
    }).join('');
    cards.innerHTML = html;
    UI.renderCpuPick(state);
    UI.updateSelectDetail(state);
    if (SS.Sprites.mountPreviews) SS.Sprites.mountPreviews(cards);
  };

  UI.renderCpuPick = function (state) {
    const grid = document.getElementById('cpu-char-grid');
    if (!grid) return;
    const cur = state.cpuChar || 'auto';
    const autoSel = cur === 'auto';
    let html = '<button class="cpu-char-btn auto' + (autoSel ? ' selected' : '') + '" data-cpu-char="auto" style="--c:#b6a6ff;--c2:#ffd166" aria-pressed="' + autoSel + '">' +
      '<span class="cpu-char-dot"></span><span class="cpu-char-name">おまかせ</span></button>';
    html += SS.CHARACTERS.map(function (c) {
      const sel = cur === c.id;
      return '<button class="cpu-char-btn' + (sel ? ' selected' : '') + '" data-cpu-char="' + c.id + '" style="--c:' + c.colors.main + ';--c2:' + c.colors.glow + '" aria-pressed="' + sel + '">' +
        '<span class="cpu-char-dot"></span><span class="cpu-char-name">' + esc(c.name) + '</span></button>';
    }).join('');
    grid.innerHTML = html;
    const label = document.getElementById('cpu-char-label');
    if (label) {
      const c = autoSel ? null : SS.CHAR_BY_ID[cur];
      label.textContent = c ? c.name : 'おまかせ（毎回ランダム）';
    }
  };

  let autoPreviewCache = null;

  // おまかせ選択時に大きく表示する「？」アート（静止画）
  function drawAutoPreview(el) {
    if (!el) return;
    const w = Math.min(360, Math.round(el.clientWidth || 270));
    const h = Math.round(el.clientHeight || 270);
    const dpr = Math.min(1.5, root.devicePixelRatio || 1);
    const key = w + 'x' + h + '@' + dpr;
    if (!autoPreviewCache || autoPreviewCache.key !== key) {
      let url = '';
      try {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * dpr));
        c.height = Math.max(1, Math.round(h * dpr));
        const g = c.getContext('2d');
        if (g) {
          g.scale(dpr, dpr);
          const bg = g.createLinearGradient(0, 0, w, h);
          bg.addColorStop(0, '#3a2a7a'); bg.addColorStop(0.55, '#1d1248'); bg.addColorStop(1, '#120b30');
          g.fillStyle = bg; g.fillRect(0, 0, w, h);
          const cx = w / 2, cy = h * 0.47;
          const rad = Math.min(w, h);
          const glow = g.createRadialGradient(cx, cy, 4, cx, cy, rad * 0.62);
          glow.addColorStop(0, 'rgba(255,227,110,0.34)');
          glow.addColorStop(0.5, 'rgba(182,166,255,0.16)');
          glow.addColorStop(1, 'rgba(182,166,255,0)');
          g.fillStyle = glow; g.fillRect(0, 0, w, h);
          g.save();
          g.translate(cx, cy);
          // 周囲の装飾リング
          g.strokeStyle = 'rgba(255,227,110,0.38)'; g.lineWidth = 2;
          g.setLineDash([9, 7]);
          g.beginPath(); g.arc(0, 0, rad * 0.35, 0, Math.PI * 2); g.stroke();
          g.setLineDash([]);
          // キラキラ
          [[-0.34, -0.24, 0.045], [0.33, -0.18, 0.036], [0.36, 0.22, 0.05], [-0.3, 0.26, 0.03]].forEach(function (sp, i) {
            const sx = sp[0] * rad, sy = sp[1] * rad, sr = sp[2] * rad;
            g.save(); g.translate(sx, sy); g.rotate(i * 0.5);
            g.fillStyle = i % 2 ? '#9df3ff' : '#ffd166';
            g.beginPath();
            for (let k = 0; k < 8; k++) {
              const r = k % 2 === 0 ? sr : sr * 0.36;
              const a = k * Math.PI / 4;
              if (k === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
              else g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            g.closePath(); g.fill(); g.restore();
          });
          // 大きく揺れる「？」
          const fs = Math.round(rad * 0.56);
          g.font = '900 ' + fs + 'px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif';
          g.textAlign = 'center'; g.textBaseline = 'middle';
          g.rotate(-0.08);
          g.lineJoin = 'round';
          g.lineWidth = Math.max(6, fs * 0.12);
          g.strokeStyle = '#4a2270';
          g.strokeText('?', 0, fs * 0.03);
          const fg = g.createLinearGradient(0, -fs * 0.5, 0, fs * 0.5);
          fg.addColorStop(0, '#fff6c9'); fg.addColorStop(0.55, '#ffe36e'); fg.addColorStop(1, '#ff9dc0');
          g.fillStyle = fg;
          g.fillText('?', 0, fs * 0.03);
          g.rotate(0.08);
          g.font = '900 ' + Math.max(10, Math.round(rad * 0.085)) + 'px "M PLUS Rounded 1c", sans-serif';
          g.fillStyle = '#d9cbff';
          g.fillText('RANDOM', 0, rad * 0.37);
          g.restore();
          url = c.toDataURL('image/png');
        }
      } catch (e) { url = ''; }
      autoPreviewCache = { key: key, url: url };
    }
    if (autoPreviewCache.url) {
      el.src = autoPreviewCache.url;
      el._charId = null;
      el.alt = 'おまかせ（ランダム）';
    }
  }

  UI.updateSelectDetail = function (state) {
    const autoSel = !!state.charAuto;
    const char = SS.CHAR_BY_ID[state.selectedChar] || SS.CHARACTERS[0];
    if (!char) return;
    const set = function (id, text) { const el = document.getElementById(id); if (el) el.textContent = text; };
    const themeEl = document.getElementById('detail-theme');
    const glyphEl = document.getElementById('detail-glyphs');
    const movesEl = document.getElementById('detail-moves');
    if (autoSel) {
      // おまかせ選択時は、大きな表示も含めて「？」のランダム表示にする
      set('detail-name', 'おまかせ');
      set('detail-reading', 'RANDOM');
      set('detail-subtitle', 'ランダムセレクト');
      set('detail-catch', '「次は誰が来るかな？お楽しみに！」');
      set('detail-profile', 'キャラクターは対戦ごとに全キャラクターからランダムで選ばれます。誰が来ても戦えるように準備しておきましょう。');
      if (themeEl) {
        themeEl.textContent = '属性：？？？';
        themeEl.style.color = '#ffd166';
      }
      if (glyphEl) {
        glyphEl.innerHTML = '<div class="glyph-row auto-glyph"><span>おまかせ</span><div class="pips2"><i></i><i></i><i></i><i></i><i></i></div></div>';
      }
      if (movesEl) {
        movesEl.innerHTML = '<li><span class="mv-cond">おまかせ<small>全キャラ</small></span><span class="mv-name">対戦ごとにランダムで決まります</span></li>';
      }
    } else {
      set('detail-name', char.name);
      set('detail-reading', char.reading);
      set('detail-subtitle', char.title);
      set('detail-catch', char.catch);
      set('detail-profile', char.profile);
      if (themeEl) {
        themeEl.textContent = '属性：' + (THEME_LABEL[char.theme] || '');
        themeEl.style.color = THEME_COLOR[char.theme] || '#fff';
      }
      const rating = RATINGS[char.id] || [3, 3, 3];
      if (glyphEl) {
        glyphEl.innerHTML = char.glyph.map(function (g, i) {
          let pips = '';
          for (let k = 0; k < 5; k++) pips += '<i class="' + (k < rating[i] ? 'on' : '') + '"></i>';
          return '<div class="glyph-row"><span>' + esc(g) + '</span><div class="pips2">' + pips + '</div></div>';
        }).join('');
      }
      if (movesEl) {
        movesEl.innerHTML = MOVE_ROWS.map(function (row) {
          const m = char.moves[row[0]];
          if (!m) return '';
          return '<li><span class="mv-cond">' + row[1] + '<small>' + row[2] + '</small></span><span class="mv-name">' + esc(m.name || '') + '</span></li>';
        }).join('');
      }
    }
    const cards = document.querySelectorAll('#select-cards .char-card');
    for (let i = 0; i < cards.length; i++) {
      const isAuto = cards[i].getAttribute('data-select-auto') === '1';
      const on = isAuto ? autoSel : (!autoSel && cards[i].getAttribute('data-select-char') === char.id);
      cards[i].classList.toggle('selected', on);
      cards[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    const prev = document.getElementById('select-preview');
    if (prev) {
      prev._charId = autoSel ? null : char.id;
      prev.alt = autoSel ? 'おまかせ（ランダム）' : (char.name + 'の立ち絵');
      const drawPrev = function () {
        if (!prev.isConnected || prev.clientWidth <= 0) return;
        if (autoSel) drawAutoPreview(prev);
        else UI.drawSelectPreview(prev, char.id);
      };
      if (prev.clientWidth > 0) drawPrev();
      else if (root.requestAnimationFrame) root.requestAnimationFrame(drawPrev);
    }
    const rootEl = document.querySelector('.select-detail');
    if (rootEl) {
      rootEl.classList.toggle('auto-selected', autoSel);
      rootEl.style.setProperty('--c', autoSel ? '#b6a6ff' : char.colors.main);
      rootEl.style.setProperty('--c2', autoSel ? '#ffd166' : char.colors.glow);
    }
  };

  // 選択中のキャラクターは 1 枚の静止画像（<img>）として表示する
  UI.drawSelectPreview = function (el, charId) {
    if (!el) return;
    if (!charId) { drawAutoPreview(el); return; }
    const SP = SS.Sprites;
    const opt = {
      t: 0.42, cycle: HERO_CYCLES[charId] || ['idle', 'slash', 'cast', 'rise'],
      sparkle: true, phase: 0
    };
    if (SP.previewDataURL) {
      const w = Math.min(360, Math.round(el.clientWidth || 270));
      const h = Math.round(el.clientHeight || 270);
      const url = SP.previewDataURL(charId, Object.assign({
        w: w, h: h
      }, opt));
      if (url) { el.src = url; el._charId = charId; el.alt = ((SS.CHAR_BY_ID[charId] && SS.CHAR_BY_ID[charId].name) || charId) + 'の立ち絵'; }
      return;
    }
    SP.drawPreview(el, charId, opt);
  };

  /* ---------------------------------------------------------
   *  オンラインロビー
   * --------------------------------------------------------- */
  UI.renderOnline = function (state) {
    const o = state.online;
    const codeEl = document.getElementById('lobby-room-code');
    if (codeEl) codeEl.textContent = o.room || '----';

    function slotHtml(info, isYou, role) {
      if (!info) {
        return '<div class="slot-empty"><span class="spinner big"></span><div><b>対戦相手を待っています…</b><small>ルームコードを相手に伝えてください</small></div></div>';
      }
      const isAuto = info.charId === 'auto';
      const c = isAuto ? null : (SS.CHAR_BY_ID[info.charId] || SS.CHARACTERS[0]);
      const roleBadge = role === 'host' ? '<span class="ready-badge host">ホスト</span>' : '';
      const readyBadge = info.ready
        ? '<span class="ready-badge ready">準備OK！</span>'
        : '<span class="ready-badge wait">準備中…</span>';
      const art = isAuto
        ? '<div class="slot-art auto-art"><span class="auto-mark">?</span><span class="auto-sub">RANDOM</span></div>'
        : '<div class="slot-art">' + spriteCanvas(info.charId, { cycle: HERO_CYCLES[info.charId] ? HERO_CYCLES[info.charId].slice(0, 2).join(',') : null, baseY: 0.88, facing: isYou ? 'right' : 'left' }) + '</div>';
      const charTxt = isAuto
        ? '<b>おまかせ</b><span>対戦開始時にランダムで決定</span>'
        : '<b>' + esc(c.name) + '</b><span>' + esc(c.title) + '</span>';
      return '<div class="slot-inner" style="--c:' + (isAuto ? '#b6a6ff' : c.colors.main) + ';--c2:' + (isAuto ? '#ffd166' : c.colors.glow) + '">' +
        art +
        '<div class="slot-meta">' +
          '<div class="slot-tags"><span class="slot-role">' + (isYou ? 'あなた' : 'あいて') + '</span>' + roleBadge + readyBadge + '</div>' +
          '<div class="slot-name">' + esc(info.name || 'プレイヤー') + '</div>' +
          '<div class="slot-char">' + charTxt + '</div>' +
        '</div></div>';
    }

    const youEl = document.getElementById('slot-you');
    const peerEl = document.getElementById('slot-peer');
    if (youEl) youEl.innerHTML = slotHtml(o.you, true, o.role);
    if (peerEl) {
      peerEl.innerHTML = slotHtml(o.peer, false, o.role === 'host' ? 'guest' : 'host');
      peerEl.classList.toggle('empty', !o.peer);
      peerEl.classList.toggle('is-ready', !!(o.peer && o.peer.ready));
    }

    const statusEl = document.getElementById('lobby-status');
    if (statusEl) {
      let txt, cls = '';
      const youReady = !!(o.you && o.you.ready);
      const peerReady = !!(o.peer && o.peer.ready);
      if (!o.peer) {
        txt = '相手の参加を待っています… ルームコード「' + (o.room || '----') + '」を伝えてください。';
        if (o.role === 'host' && youReady) txt = 'あなたは準備OKです。相手の参加を待っています…';
      } else if (o.role === 'host') {
        if (youReady && peerReady) { txt = 'おたがいに準備OK！「対戦開始！」を押そう。'; cls = 'ok'; }
        else if (peerReady) { txt = '相手は準備OKです！あなたも「準備OK」を押そう。'; }
        else if (youReady) { txt = 'あなたは準備OKです。相手が「準備OK」を押すのを待っています…'; }
        else { txt = 'おたがいに「準備OK」を押すと対戦を開始できます。'; }
      } else {
        if (youReady && peerReady) { txt = 'おたがいに準備OK！ホストが「対戦開始！」を押すのを待っています…'; cls = 'ok'; }
        else if (youReady) { txt = '準備OK！相手（ホスト）も「準備OK」を押すのを待っています…'; }
        else { txt = 'キャラクターを選んで「準備OK」を押そう。'; }
      }
      statusEl.textContent = txt;
      statusEl.className = 'lobby-status ' + cls;
    }

    const readyBtn = document.getElementById('btn-lobby-ready');
    if (readyBtn) {
      const youReady = !!(o.you && o.you.ready);
      readyBtn.classList.remove('hidden');
      readyBtn.textContent = youReady ? '準備をとりけす' : '準備OKにする';
      readyBtn.classList.toggle('primary', youReady);
      readyBtn.classList.toggle('secondary', !youReady);
    }
    const startBtn = document.getElementById('btn-lobby-start');
    if (startBtn) {
      const isHost = o.role === 'host';
      const bothReady = !!(o.you && o.you.ready && o.peer && o.peer.ready);
      startBtn.classList.toggle('hidden', !isHost);
      startBtn.disabled = !o.peer || o.busy || !bothReady;
    }

    // ドロップアイテムのあり・なし（ホストが設定。ゲストにはホストの設定を表示）
    const hostItems = o.role === 'host'
      ? (state.items !== false)
      : (o.peer && typeof o.peer.items === 'boolean' ? o.peer.items : (state.items !== false));
    const itemBtn = document.getElementById('btn-items-lobby');
    if (itemBtn) {
      const isHost = o.role === 'host';
      itemBtn.classList.toggle('on', hostItems);
      itemBtn.setAttribute('aria-pressed', hostItems ? 'true' : 'false');
      itemBtn.disabled = !isHost;
      const itemNote = document.getElementById('lobby-items-note');
      if (itemNote) {
        itemNote.textContent = isHost
          ? (hostItems ? 'あり：強化アイテムが降る ／ クリックで切替' : 'なし：真剣勝負 ／ クリックで切替')
          : ('ホストの設定：' + (hostItems ? 'アイテムあり' : 'アイテムなし'));
      }
    }

    const grid = document.getElementById('lobby-char-grid');
    if (grid) {
      const youAuto = !!(o.you && o.you.charId === 'auto');
      const autoHtml = '<button class="lobby-char auto-lobby' + (youAuto ? ' selected' : '') + '" data-lobby-auto="1" style="--c:#b6a6ff;--c2:#ffd166" aria-pressed="' + youAuto + '">' +
        '<span class="lc-art auto-art"><span class="auto-mark">?</span><span class="auto-sub">RANDOM</span></span>' +
        '<span class="lc-name">おまかせ</span><span class="lc-title">対戦開始時に決定</span></button>';
      grid.innerHTML = autoHtml + SS.CHARACTERS.map(function (c) {
        const sel = !youAuto && o.you && o.you.charId === c.id;
        return '<button class="lobby-char' + (sel ? ' selected' : '') + '" data-lobby-char="' + c.id + '" style="--c:' + c.colors.main + ';--c2:' + c.colors.glow + '" aria-pressed="' + sel + '">' +
          '<span class="lc-art">' + spriteCanvas(c.id, { baseY: 0.9, sparkle: false, cycle: 'idle,slash' }) + '</span>' +
          '<span class="lc-name">' + esc(c.name) + '</span><span class="lc-title">' + esc(c.title) + '</span></button>';
      }).join('');
      if (SS.Sprites.mountPreviews) SS.Sprites.mountPreviews(grid);
    }
    if (SS.Sprites.mountPreviews) SS.Sprites.mountPreviews(document.getElementById('screen-online'));
  };

  // ポーズ画面用：いま使っているキャラクターの技一覧を表示する
  UI.renderPauseMoves = function (charId) {
    const char = SS.CHAR_BY_ID && SS.CHAR_BY_ID[charId];
    const list = document.getElementById('pause-moves');
    const title = document.getElementById('pause-moves-title');
    if (!char || !list) return;
    if (title) {
      title.innerHTML = '<span style="color:' + char.colors.main + '">' + esc(char.name) + '</span> のおぼえる技';
    }
    list.innerHTML = MOVE_ROWS.map(function (row) {
      const m = char.moves[row[0]];
      if (!m) return '';
      return '<li><span class="mv-cond">' + row[1] + '<small>' + row[2] + '</small></span><span class="mv-name">' + esc(m.name || '') + '</span></li>';
    }).join('');
  };

  /* ---------------------------------------------------------
   *  リザルト
   * --------------------------------------------------------- */
  UI.renderResult = function (state) {
    const r = state.result;
    if (!r) return;
    const game = state.game;
    const winner = r.winner != null ? game.fighters[r.winner] : null;
    const banner = document.getElementById('result-banner');
    if (banner) {
      banner.textContent = r.youWon ? 'WIN!' : (winner ? 'LOSE…' : 'DRAW');
      banner.className = 'result-banner ' + (r.youWon ? 'win' : 'lose');
    }
    const wf = winner || game.fighters[0];
    const set = function (id, text) { const el = document.getElementById(id); if (el) el.innerHTML = text; };
    set('result-winner-name', esc(wf.name) + (wf.isCPU ? ' <small>CPU Lv.' + wf.level + '</small>' : ''));
    const char = wf.char;
    const wc = document.getElementById('result-winner-char');
    if (wc) {
      wc.innerHTML = '<span style="color:' + char.colors.main + '">' + esc(char.name) + '</span> ／ ' + esc(char.title);
    }
    set('result-quote', esc(char.catch || ''));
    const preview = document.getElementById('result-preview');
    if (preview) {
      preview._charId = char.id;
      UI.drawResultPreview(preview, char.id);
    }

    // 試合内容に応じた称号バッジ（条件を満たしたものをすべて獲得できる）
    const awardEl = document.getElementById('result-award');
    if (awardEl) {
      const awards = [];
      if (winner) {
        const gs = game.settings || {};
        const maxC = winner.maxCombo || 0;
        const maxCD = winner.maxComboDamage || 0;
        const dealt = (r.dealt && r.dealt[winner.id]) || 0;
        const time = game.matchTime || 0;
        if (!gs.infiniteStocks && winner.falls === 0 && winner.kos >= (gs.stocks || 3)) awards.push('パーフェクト！');
        if (maxC >= 9) awards.push('コンボマスター！');
        if (maxC >= 6) awards.push('コンボ職人！');
        if (maxCD >= 30) awards.push('大打撃！');
        if (dealt >= 550) awards.push('大あばれ！');
        if (dealt >= 390) awards.push('猛攻！');
        if (time <= 75) awards.push('電光石火！');
        if (time <= 105) awards.push('スピードスター！');
        if (!gs.infiniteStocks && winner.stocks === 1) awards.push('ギリギリ勝利！');
        if (time >= 150) awards.push('長期戦の覇者！');
      }
      if (awards.length) {
        awardEl.innerHTML = awards.map(function (a, i) {
          return '<span class="award-badge" style="animation-delay:' + (0.28 + i * 0.09).toFixed(2) + 's">★ ' + esc(a) + '</span>';
        }).join('');
      } else {
        awardEl.innerHTML = '';
      }
      awardEl.classList.toggle('hidden', !awards.length);
    }

    // スタッツ表
    const statsEl = document.getElementById('result-stats');
    if (statsEl) {
      let html = '<div class="stats-head"><span>プレイヤー</span><span>KO</span><span>落下</span><span>残機</span><span>最大コンボ</span><span>与ダメージ</span></div>';
      for (let i = 0; i < game.fighters.length; i++) {
        const f = game.fighters[i];
        const isWin = r.winner === i;
        const dmg = (r.dealt && r.dealt[i] != null) ? Math.round(r.dealt[i]) + '%' : '—';
        const mc = f.maxCombo || 0;
        const mcHtml = mc >= 2
          ? (mc + ' HIT<small class="mc-dmg">' + Math.round(f.maxComboDamage || 0) + '%</small>')
          : (mc === 1 ? '1 HIT' : '—');
        html += '<div class="stats-row' + (isWin ? ' winner' : '') + '">' +
          '<span class="st-player"><i style="background:' + f.char.colors.main + '"></i>' + esc(f.name) + (f.isCPU ? ' <small>Lv.' + f.level + '</small>' : '') + ' <em>' + esc(f.char.name) + '</em></span>' +
          '<span>' + f.kos + '</span><span>' + f.falls + '</span><span>' + f.stocks + '</span><span class="st-combo">' + mcHtml + '</span><span>' + dmg + '</span></div>';
      }
      html += '<div class="stats-time">試合時間 ' + Math.floor((game.matchTime || 0) / 60) + ':' + ('0' + Math.floor((game.matchTime || 0) % 60)).slice(-2) + '</div>';
      statsEl.innerHTML = html;
    }

    const noteEl = document.getElementById('result-online-note');
    if (noteEl) {
      let note = '';
      if (r.online) {
        if (r.note) note = r.note;
        else note = '「キャラクターをえらんで再戦」を押すとロビーにもどり、キャラクターを変えて再戦できます。';
      } else if (r.note) note = r.note;
      noteEl.textContent = note;
      noteEl.classList.toggle('hidden', !note);
      noteEl.classList.toggle('highlight', false);
    }
    const rematchBtn = document.getElementById('btn-rematch');
    if (rematchBtn) {
      rematchBtn.disabled = !!(r.online && r.noPeer);
      rematchBtn.textContent = r.online ? 'キャラクターをえらんで再戦' : 'もういちど対戦';
      rematchBtn.classList.toggle('hidden', !!r.noPeer && r.online);
    }
    const changeBtn = document.getElementById('btn-change-char');
    if (changeBtn) {
      changeBtn.textContent = 'キャラクターを変える';
      changeBtn.disabled = false;
      changeBtn.classList.toggle('hidden', !!r.online);
    }
  };

  // リザルトの勝者キャラクターも 1 枚の静止画像（<img>）として表示する
  UI.drawResultPreview = function (el, charId) {
    if (!el) return;
    const SP = SS.Sprites;
    const opt = { t: 0.42, cycle: ['idle'], sparkle: true, phase: 0, expr: 'grin' };
    if (SP.previewDataURL) {
      const w = Math.round(el.clientWidth || 200);
      const h = Math.round(el.clientHeight || 220);
      const url = SP.previewDataURL(charId, Object.assign({ w: w, h: h }, opt));
      if (url) { el.src = url; el._charId = charId; }
      return;
    }
    SP.drawPreview(el, charId, opt);
  };

  /* ---------------------------------------------------------
   *  トースト通知
   * --------------------------------------------------------- */
  UI.toast = function (msg, kind, ms) {
    const box = document.getElementById('toasts');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || 'info');
    el.textContent = msg;
    box.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 320);
    }, ms || 3200);
  };

  SS.UI = UI;
})(typeof window !== 'undefined' ? window : globalThis);
