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
  const RATINGS = { akane: [4, 4, 5], mint: [5, 3, 5], sora: [5, 5, 4], garnet: [5, 4, 4] };
  const HERO_CYCLES = {
    akane: ['idle', 'slash', 'cast', 'rise'],
    mint: ['idle', 'run', 'spin', 'rise'],
    sora: ['idle', 'cast', 'burst', 'rise'],
    garnet: ['idle', 'slam', 'dash', 'rise']
  };
  const THEME_LABEL = { fire: '炎', wind: '風', star: '星', earth: '大地', rock: '大地' };
  const THEME_COLOR = { fire: '#ff7a45', wind: '#2fe0a3', star: '#b6a6ff', earth: '#ffbe55', rock: '#ffbe55' };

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
    cards.innerHTML = SS.CHARACTERS.map(function (c) {
      const sel = c.id === state.selectedChar;
      return '<button class="char-card' + (sel ? ' selected' : '') + '" data-select-char="' + c.id + '" style="--c:' + c.colors.main + ';--c2:' + c.colors.glow + '" aria-pressed="' + sel + '">' +
        '<div class="char-card-art">' + spriteCanvas(c.id, { baseY: 0.9 }) + '</div>' +
        '<div class="char-card-name">' + esc(c.name) + '</div>' +
        '<div class="char-card-title">' + esc(c.title) + '</div>' +
        '</button>';
    }).join('');
    UI.updateSelectDetail(state);
    if (SS.Sprites.mountPreviews) SS.Sprites.mountPreviews(cards);
  };

  UI.updateSelectDetail = function (state) {
    const char = SS.CHAR_BY_ID[state.selectedChar] || SS.CHARACTERS[0];
    if (!char) return;
    const set = function (id, text) { const el = document.getElementById(id); if (el) el.textContent = text; };
    set('detail-name', char.name);
    set('detail-reading', char.reading);
    set('detail-subtitle', char.title);
    set('detail-catch', char.catch);
    set('detail-profile', char.profile);
    const themeEl = document.getElementById('detail-theme');
    if (themeEl) {
      themeEl.textContent = '属性：' + (THEME_LABEL[char.theme] || '');
      themeEl.style.color = THEME_COLOR[char.theme] || '#fff';
    }
    const glyphEl = document.getElementById('detail-glyphs');
    const rating = RATINGS[char.id] || [3, 3, 3];
    if (glyphEl) {
      glyphEl.innerHTML = char.glyph.map(function (g, i) {
        let pips = '';
        for (let k = 0; k < 5; k++) pips += '<i class="' + (k < rating[i] ? 'on' : '') + '"></i>';
        return '<div class="glyph-row"><span>' + esc(g) + '</span><div class="pips2">' + pips + '</div></div>';
      }).join('');
    }
    const movesEl = document.getElementById('detail-moves');
    if (movesEl) {
      movesEl.innerHTML = MOVE_ROWS.map(function (row) {
        const m = char.moves[row[0]];
        if (!m) return '';
        return '<li><span class="mv-cond">' + row[1] + '<small>' + row[2] + '</small></span><span class="mv-name">' + esc(m.name || '') + '</span></li>';
      }).join('');
    }
    const cards = document.querySelectorAll('#select-cards .char-card');
    for (let i = 0; i < cards.length; i++) {
      const on = cards[i].getAttribute('data-select-char') === char.id;
      cards[i].classList.toggle('selected', on);
      cards[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    const prev = document.getElementById('select-preview');
    if (prev) { prev._charId = char.id; }
    const rootEl = document.querySelector('.select-detail');
    if (rootEl) { rootEl.style.setProperty('--c', char.colors.main); rootEl.style.setProperty('--c2', char.colors.glow); }
  };

  UI.drawSelectPreview = function (canvas, charId, t) {
    if (!canvas) return;
    SS.Sprites.drawPreview(canvas, charId, { t: t, cycle: HERO_CYCLES[charId] || ['idle', 'slash', 'cast', 'rise'], sparkle: true, phase: 0.2 });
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
      const c = SS.CHAR_BY_ID[info.charId] || SS.CHARACTERS[0];
      const readyBadge = role === 'host'
        ? '<span class="ready-badge host">ホスト</span>'
        : (info.ready ? '<span class="ready-badge ready">準備OK！</span>' : '<span class="ready-badge wait">準備中…</span>');
      return '<div class="slot-inner" style="--c:' + c.colors.main + ';--c2:' + c.colors.glow + '">' +
        '<div class="slot-art">' + spriteCanvas(info.charId, { cycle: HERO_CYCLES[info.charId] ? HERO_CYCLES[info.charId].slice(0, 2).join(',') : null, baseY: 0.88, facing: isYou ? 'right' : 'left' }) + '</div>' +
        '<div class="slot-meta">' +
          '<div class="slot-tags"><span class="slot-role">' + (isYou ? 'あなた' : 'あいて') + '</span>' + readyBadge + '</div>' +
          '<div class="slot-name">' + esc(info.name || 'プレイヤー') + '</div>' +
          '<div class="slot-char"><b>' + esc(c.name) + '</b><span>' + esc(c.title) + '</span></div>' +
        '</div></div>';
    }

    const youEl = document.getElementById('slot-you');
    const peerEl = document.getElementById('slot-peer');
    if (youEl) youEl.innerHTML = slotHtml(o.you, true, o.role);
    if (peerEl) {
      peerEl.innerHTML = slotHtml(o.peer, false, 'guest');
      peerEl.classList.toggle('empty', !o.peer);
      peerEl.classList.toggle('is-ready', !!(o.peer && o.peer.ready));
    }

    const statusEl = document.getElementById('lobby-status');
    if (statusEl) {
      let txt, cls = '';
      if (!o.peer) { txt = '相手の参加を待っています… ルームコード「' + (o.room || '----') + '」を伝えてください。'; }
      else if (o.role === 'host') {
        if (o.peer.ready) { txt = '相手の準備ができました！「対戦開始！」を押そう。'; cls = 'ok'; }
        else { txt = '相手がキャラクターを選んでいます… 準備完了の合図を待っています。'; }
      } else {
        if (o.you.ready) { txt = '準備完了！ホストが「対戦開始！」を押すのを待っています…'; cls = 'ok'; }
        else { txt = 'キャラクターを選んで「準備完了」を押そう。'; }
      }
      statusEl.textContent = txt;
      statusEl.className = 'lobby-status ' + cls;
    }

    const readyBtn = document.getElementById('btn-lobby-ready');
    if (readyBtn) {
      const isGuest = o.role === 'guest';
      readyBtn.classList.toggle('hidden', !isGuest);
      readyBtn.textContent = (o.you && o.you.ready) ? '準備をとりけす' : '準備完了にする';
      readyBtn.classList.toggle('primary', !!(o.you && o.you.ready));
      readyBtn.classList.toggle('secondary', !(o.you && o.you.ready));
    }
    const startBtn = document.getElementById('btn-lobby-start');
    if (startBtn) {
      const isHost = o.role === 'host';
      startBtn.classList.toggle('hidden', !isHost);
      startBtn.disabled = !o.peer || o.busy;
    }

    const grid = document.getElementById('lobby-char-grid');
    if (grid) {
      grid.innerHTML = SS.CHARACTERS.map(function (c) {
        const sel = o.you && o.you.charId === c.id;
        return '<button class="lobby-char' + (sel ? ' selected' : '') + '" data-lobby-char="' + c.id + '" style="--c:' + c.colors.main + ';--c2:' + c.colors.glow + '" aria-pressed="' + sel + '">' +
          '<span class="lc-art">' + spriteCanvas(c.id, { baseY: 0.9, sparkle: false, cycle: 'idle,slash' }) + '</span>' +
          '<span class="lc-name">' + esc(c.name) + '</span><span class="lc-title">' + esc(c.title) + '</span></button>';
      }).join('');
      if (SS.Sprites.mountPreviews) SS.Sprites.mountPreviews(grid);
    }
    if (SS.Sprites.mountPreviews) SS.Sprites.mountPreviews(document.getElementById('screen-online'));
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
    if (preview) { preview._charId = char.id; }

    // スタッツ表
    const statsEl = document.getElementById('result-stats');
    if (statsEl) {
      let html = '<div class="stats-head"><span>プレイヤー</span><span>KO</span><span>落下</span><span>残ストック</span><span>与ダメージ</span></div>';
      for (let i = 0; i < game.fighters.length; i++) {
        const f = game.fighters[i];
        const isWin = r.winner === i;
        const dmg = (r.dealt && r.dealt[i] != null) ? Math.round(r.dealt[i]) + '%' : '—';
        html += '<div class="stats-row' + (isWin ? ' winner' : '') + '">' +
          '<span class="st-player"><i style="background:' + f.char.colors.main + '"></i>' + esc(f.name) + (f.isCPU ? ' <small>Lv.' + f.level + '</small>' : '') + ' <em>' + esc(f.char.name) + '</em></span>' +
          '<span>' + f.kos + '</span><span>' + f.falls + '</span><span>' + f.stocks + '</span><span>' + dmg + '</span></div>';
      }
      html += '<div class="stats-time">試合時間 ' + Math.floor((game.matchTime || 0) / 60) + ':' + ('0' + Math.floor((game.matchTime || 0) % 60)).slice(-2) + '</div>';
      statsEl.innerHTML = html;
    }

    const noteEl = document.getElementById('result-online-note');
    if (noteEl) {
      let note = '';
      if (r.online) {
        if (r.note) note = r.note;
        else if (r.rematchWaiting) note = '再戦のリクエストを送りました。ホストが開始するのを待っています…';
        else if (r.rematchWanted) note = '相手が再戦を希望しています！「もういちど対戦」を押そう。';
        else note = '「もういちど対戦」を押すと、同じメンバーで再戦できます。';
      } else if (r.note) note = r.note;
      noteEl.textContent = note;
      noteEl.classList.toggle('hidden', !note);
      noteEl.classList.toggle('highlight', !!(r.rematchWanted || r.rematchWaiting));
    }
    const rematchBtn = document.getElementById('btn-rematch');
    if (rematchBtn) {
      rematchBtn.disabled = !!(r.online && (r.rematchWaiting || r.noPeer));
      rematchBtn.textContent = r.online ? (r.rematchWaiting ? '相手の開始を待っています…' : 'もういちど対戦') : 'もういちど対戦';
      rematchBtn.classList.toggle('hidden', !!r.noPeer && r.online);
    }
    const changeBtn = document.getElementById('btn-change-char');
    if (changeBtn) {
      changeBtn.textContent = r.online ? 'ロビーにもどる' : 'キャラクターを変える';
      changeBtn.disabled = !!(r.online && (r.noPeer || r.rematchWaiting));
    }
  };

  UI.drawResultPreview = function (canvas, charId, t) {
    if (!canvas) return;
    SS.Sprites.drawPreview(canvas, charId, { t: t, cycle: ['idle', 'idle', 'slash', 'idle', 'cast'], sparkle: true, phase: 0.5, expr: 'grin' });
  };

  /* ---------------------------------------------------------
   *  ヒーローアート（4ファイター）
   * --------------------------------------------------------- */
  function cyclePose(t, cycle, phase) {
    const seg = 1.9;
    const tt = (t + phase) % (seg * cycle.length);
    const idx = Math.floor(tt / seg);
    const lt = tt % seg;
    let pose = cycle[idx];
    if (pose === 'idle') return { pose: 'idle', p: 1 };
    if (pose === 'run') return { pose: 'run', p: 1 };
    const p = Math.min(1, lt / 0.62);
    if (lt > 1.15) pose = 'idle';
    return { pose: pose, p: p };
  }

  UI.drawHero = function (canvas, t) {
    if (!canvas) return;
    const ctx = canvas._ctx || (canvas._ctx = canvas.getContext('2d'));
    const dpr = Math.min(2, root.devicePixelRatio || 1);
    const cw = canvas.clientWidth || 560, ch = canvas.clientHeight || 420;
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    const sx = cw / 560, sy = ch / 420;
    ctx.save();
    ctx.scale(sx, sy);

    // オーラの輪
    const cx = 280, cy = 220;
    const rg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 260);
    rg.addColorStop(0, 'rgba(255,140,190,0.30)'); rg.addColorStop(0.45, 'rgba(140,110,255,0.18)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, 260, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 190 + Math.sin(t * 0.8) * 6, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([6, 14]);
    ctx.strokeStyle = 'rgba(255,225,150,0.28)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 218, t * 0.15, t * 0.15 + Math.PI * 1.5); ctx.stroke();
    ctx.setLineDash([]);

    // 浮遊する星
    for (let i = 0; i < 14; i++) {
      const a = t * 0.25 + i * 0.95;
      const r = 150 + (i % 4) * 30 + Math.sin(t * 0.9 + i) * 8;
      const px = cx + Math.cos(a) * r, py = cy + Math.sin(a * 1.15) * r * 0.62;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7));
      const colStars = ['#ffe36e', '#ff9ec4', '#9df3ff', '#c9b6ff'];
      ctx.save();
      ctx.globalAlpha = tw;
      ctx.fillStyle = colStars[i % 4];
      ctx.shadowColor = colStars[i % 4]; ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const rr2 = k % 2 === 0 ? 6 : 2.4;
        const ang = a + k * Math.PI / 4;
        const qx = px + Math.cos(ang) * rr2, qy = py + Math.sin(ang) * rr2;
        if (k === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // 足元のステージ
    const gy = 356;
    const sg = ctx.createLinearGradient(0, gy - 14, 0, gy + 50);
    sg.addColorStop(0, 'rgba(190,150,255,0.55)'); sg.addColorStop(0.5, 'rgba(90,60,190,0.5)'); sg.addColorStop(1, 'rgba(40,20,110,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(22, gy - 6); ctx.lineTo(538, gy - 6); ctx.lineTo(480, gy + 42); ctx.lineTo(280, gy + 68); ctx.lineTo(80, gy + 42);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(190,240,255,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.shadowColor = '#9df3ff'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(26, gy - 6); ctx.lineTo(534, gy - 6); ctx.stroke();
    ctx.shadowBlur = 0;

    // 4ファイター
    const members = [
      { id: 'akane', x: 118, y: gy, s: 1.30, f: 1, phase: 0.0 },
      { id: 'mint', x: 242, y: gy + 2, s: 1.06, f: 1, phase: 3.1 },
      { id: 'sora', x: 366, y: gy, s: 1.08, f: -1, phase: 5.4 },
      { id: 'garnet', x: 474, y: gy, s: 1.24, f: -1, phase: 7.9 }
    ];
    // 影
    members.forEach(function (m) {
      ctx.fillStyle = 'rgba(10,4,32,0.35)';
      ctx.beginPath(); ctx.ellipse(m.x, m.y + 2, 34 * m.s / 1.2, 8, 0, 0, Math.PI * 2); ctx.fill();
    });
    members.forEach(function (m) {
      const cp = cyclePose(t, HERO_CYCLES[m.id], m.phase);
      // キャラごとの後光
      const c = SS.CHAR_BY_ID[m.id];
      const g2 = ctx.createRadialGradient(m.x, m.y - 58 * m.s, 4, m.x, m.y - 58 * m.s, 86 * m.s);
      g2.addColorStop(0, SS.Sprites.hexA(c.colors.glow, 0.22)); g2.addColorStop(1, SS.Sprites.hexA(c.colors.glow, 0));
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(m.x, m.y - 58 * m.s, 86 * m.s, 0, Math.PI * 2); ctx.fill();
      const bob = cp.pose === 'idle' ? Math.sin(t * 2.6 + m.phase) * 1.5 : 0;
      SS.Sprites.drawFighter(ctx, m.id, { x: m.x, y: m.y + bob, facing: m.f, scale: m.s, pose: cp.pose, p: cp.p, t: t + m.phase });
    });
    ctx.restore();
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
