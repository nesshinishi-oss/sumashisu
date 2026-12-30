/* =========================================================
 *  スマッシュシスターズ — app.js
 *  画面遷移・ゲームループ・CPU対戦・オンライン対戦の制御
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS;
  const doc = root.document;
  const TICK = 1 / 60;
  const EMPTY_INPUT = { left: false, right: false, jump: false, jumpP: false, down: false, j: false, jP: false, k: false, kP: false, l: false, lP: false };
  const CHAR_IDS = (SS.CHARACTERS || []).map(function (c) { return c.id; });

  const state = {
    screen: 'home',
    mode: 'cpu',
    cpuLevel: 5,
    practice: false,
    items: true,
    selectedChar: 'akane',
    charAuto: false,
    cpuChar: 'auto',
    playerName: '',
    muted: false,
    lastCpuChar: null,
    game: null,
    ai: null,
    renderer: null,
    input: null,
    net: null,
    pov: 0,
    paused: false,
    dealt: [0, 0],
    online: { connected: false, role: null, room: null, you: { name: '', charId: 'akane', ready: false }, peer: null, queued: false, busy: false, autoLast: null },
    guestInput: null,
    guestPress: { jumpP: false, jP: false, kP: false, lP: false },
    result: null,
    resultTimer: null,
    resultShown: false,
    rematchCount: 0
  };

  let acc = 0, lastNow = 0, lastRaf = 0, lastNetText = 0;
  let backdropDirty = true;
  let lastBackdropCheck = 0;
  let frameMsEma = 16, qualityTimer = 0, qualityNotified = false, lastErrorKey = '';
  let rafEma = 16.7, lastFrameAt = 0;

  function $(id) { return doc.getElementById(id); }
  function on(id, ev, fn) { const el = $(id); if (el) el.addEventListener(ev, fn); }

  function loadSettings() {
    try {
      state.cpuLevel = Math.min(9, Math.max(1, parseInt(localStorage.getItem('ss_level'), 10) || 5));
      state.practice = localStorage.getItem('ss_practice') === '1';
      state.items = localStorage.getItem('ss_items') !== '0';
      const c = localStorage.getItem('ss_char');
      if (CHAR_IDS.indexOf(c) >= 0) state.selectedChar = c;
      state.charAuto = localStorage.getItem('ss_char_auto') === '1';
      const cpuChar = localStorage.getItem('ss_cpu_char');
      state.cpuChar = (cpuChar === 'auto' || CHAR_IDS.indexOf(cpuChar) >= 0) ? cpuChar : 'auto';
      state.playerName = (localStorage.getItem('ss_name') || '').slice(0, 12);
      if (!state.playerName) state.playerName = 'プレイヤー' + (100 + Math.floor(Math.random() * 900));
      localStorage.setItem('ss_name', state.playerName);
    } catch (e) {
      state.playerName = state.playerName || 'プレイヤー';
    }
  }
  function saveSetting(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }

  function syncName() {
    const inp = $('input-name');
    let name = (inp ? inp.value : state.playerName) || '';
    name = name.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 12);
    if (!name) name = 'プレイヤー';
    state.playerName = name;
    saveSetting('ss_name', name);
    return name;
  }

  function updateLevelUI() {
    SS.UI.updateLevel(state);
  }
  function setLevel(lv) {
    state.cpuLevel = Math.min(9, Math.max(1, lv | 0));
    saveSetting('ss_level', state.cpuLevel);
    updateLevelUI();
  }
  function setPractice(on) {
    state.practice = !!on;
    saveSetting('ss_practice', state.practice ? '1' : '0');
    updateLevelUI();
  }
  function setItems(on) {
    state.items = !!on;
    saveSetting('ss_items', state.items ? '1' : '0');
    updateLevelUI();
  }
  function selectChar(id) {
    if (CHAR_IDS.indexOf(id) < 0) return;
    state.selectedChar = id;
    state.charAuto = false;
    saveSetting('ss_char', id);
    saveSetting('ss_char_auto', '0');
  }
  function selectAutoChar() {
    // おまかせは選択時点ではキャラクターを決めず、バトル開始直前にランダムで決める
    state.charAuto = true;
    saveSetting('ss_char_auto', '1');
  }
  // オンラインのロビー・同期では「おまかせ」を 'auto' として送る
  function myCharChoice() {
    return state.charAuto ? 'auto' : state.selectedChar;
  }
  function selectCpuChar(id) {
    if (id !== 'auto' && CHAR_IDS.indexOf(id) < 0) return;
    state.cpuChar = id;
    saveSetting('ss_cpu_char', id);
  }

  /* =========================================================
   *  画面遷移
   * ========================================================= */
  const SCREEN_IDS = { home: 'screen-home', select: 'screen-select', online: 'screen-online', battle: 'screen-battle', result: 'screen-result' };

  function go(name) {
    if (!SCREEN_IDS[name]) return;
    state.screen = name;
    backdropDirty = true;
    Object.keys(SCREEN_IDS).forEach(function (k) {
      const el = $(SCREEN_IDS[k]);
      if (!el) return;
      let show = (k === name);
      if (name === 'result' && k === 'battle') show = true; // 結果画面の背景にバトルを残す
      el.classList.toggle('active', show);
    });
    const inBattle = (name === 'battle' || name === 'result');
    doc.body.classList.toggle('in-battle', inBattle);
    if (state.input) state.input.enabled = (name === 'battle' && !state.paused);
    if (name !== 'battle' && state.input) state.input.clear();
    if (name === 'home') {
      if (SS.Sprites.mountPreviews) SS.Sprites.mountPreviews($('screen-home'));
      SS.Audio.startBgm('menu');
    } else if (name === 'select') {
      SS.UI.renderSelect(state);
      SS.Audio.startBgm('menu');
    } else if (name === 'online') {
      SS.UI.renderOnline(state);
      SS.Audio.startBgm('menu');
    } else if (name === 'result') {
      SS.Audio.startBgm('menu');
    }
    acc = 0;
  }

  /* =========================================================
   *  サウンド
   * ========================================================= */
  function updateSoundUI() {
    const a = $('btn-sound'), b = $('btn-battle-sound');
    if (a) { a.classList.toggle('muted', state.muted); a.textContent = state.muted ? '✕' : '♪'; a.title = state.muted ? 'サウンド OFF（クリックでON）' : 'サウンド ON（クリックでOFF）'; }
    if (b) { b.classList.toggle('muted', state.muted); b.textContent = state.muted ? '♪ OFF' : '♪ ON'; }
  }
  function toggleSound() {
    SS.Audio.unlock();
    state.muted = !state.muted;
    SS.Audio.setMuted(state.muted);
    updateSoundUI();
    if (!state.muted) SS.Audio.startBgm(state.screen === 'battle' ? 'battle' : 'menu');
    SS.Audio.sfx('click');
  }
  function firstGesture() {
    SS.Audio.unlock();
  }

  /* =========================================================
   *  ネットワーク
   * ========================================================= */
  function updateNetPill(mode) {
    const pill = $('net-pill');
    if (!pill) return;
    pill.classList.remove('offline', 'connecting', 'online');
    if (mode === 'online') { pill.classList.add('online'); pill.textContent = 'オンライン接続OK'; }
    else if (mode === 'connecting') { pill.classList.add('connecting'); pill.textContent = '接続中…'; }
    else { pill.classList.add('offline'); pill.textContent = 'オフライン'; }
  }

  /* 同じWi-Fi内のブラウザ同士（P2P）で対戦する。接続できないときの案内。 */
  function connectFailureMessage() {
    return '接続できませんでした。相手も同じWi-Fiにつないで同じページを開いているか確認してください。別のWi-Fiやモバイル回線からは接続できません。';
  }

  function onlineActionError(err) {
    if (root.console && console.warn) console.warn('[SS] オンライン操作に失敗:', err);
    setOnlineBusy(false);
    showQueued(false);
    if (err && err.handled) return;
    const msg = (err && err.userMessage) || connectFailureMessage();
    SS.UI.toast(msg, 'error', 7000);
    SS.Audio.sfx('error');
  }

  function setOnlineBusy(b) {
    state.online.busy = b;
    ['btn-create-room', 'btn-quick', 'btn-join-room'].forEach(function (id) {
      const el = $(id); if (el) el.disabled = b;
    });
    const r = $('btn-lobby-start');
    if (r) r.disabled = b || !onlineBothReady();
  }

  function onlineBothReady() {
    const o = state.online;
    return !!(o.peer && o.you && o.you.ready && o.peer.ready);
  }

  function showQueued(show) {
    state.online.queued = !!show;
    const el = $('quick-status');
    if (el) el.classList.toggle('hidden', !show);
    if (show) {
      const t = $('quick-status-text'); if (t) t.textContent = '相手を探しています…';
      setOnlineBusy(true);
    } else {
      setOnlineBusy(false);
    }
  }

  function resetOnline() {
    const o = state.online;
    o.role = null; o.room = null; o.peer = null; o.queued = false; o.busy = false;
    o.you = { name: state.playerName, charId: myCharChoice(), ready: false, items: state.items !== false };
    o.autoLast = null;
    showQueued(false);
  }

  function onNetState(s) {
    state.online.connected = (s === 'open');
    if (s === 'open') updateNetPill('online');
    else if (s === 'connecting') updateNetPill('connecting');
    else updateNetPill('offline');
  }

  function onNetClose() {
    updateNetPill('offline');
    SS.UI.toast('通信が切れました。同じWi-Fiにつないでいるか確認してください。', 'error');
    if (state.mode === 'online' && state.screen === 'battle' && state.game) {
      forfeitWin('通信が切断されました（不戦勝）');
    } else if (state.screen === 'online' || state.screen === 'result' || state.online.queued) {
      resetOnline();
      if (state.screen !== 'result') go('home');
    }
  }

  function onRtt(rtt) {
    // 表示は updateBattleNet でまとめて更新
  }

  function forfeitWin(note) {
    const o = state.online;
    o.peer = null; o.room = null; o.role = null;
    if (state.resultTimer) { clearTimeout(state.resultTimer); state.resultTimer = null; }
    if (state.game) {
      state.game.phase = 'over';
      state.game.winner = state.pov;
      state.game.matchTime = state.game.matchTime || 0;
    }
    showResult(state.pov, { note: note, noPeer: true });
  }

  function onPeerLeft() {
    const o = state.online;
    if (state.screen === 'battle') {
      SS.UI.toast('相手が退出しました。', 'info');
      forfeitWin('相手が退出しました（不戦勝）');
      return;
    }
    if (state.screen === 'result' && state.result) {
      o.peer = null; o.room = null; o.role = null;
      state.result.online = true; state.result.noPeer = true;
      state.result.rematchWaiting = false; state.result.rematchWanted = false;
      state.result.note = '相手が退出しました。';
      SS.UI.renderResult(state);
      SS.UI.toast('相手が退出しました。', 'info');
      return;
    }
    resetOnline();
    if (state.screen !== 'home') go('home');
    SS.UI.toast('相手が退出しました。', 'info');
  }

  function onMessage(msg) {
    const o = state.online;
    switch (msg.type) {
      case 'welcome':
        o.connected = true; updateNetPill('online');
        break;
      case 'joined': {
        showQueued(false);
        o.role = msg.role; o.room = msg.room; o.peer = msg.peer || null;
        o.you = msg.you || { name: state.playerName, charId: myCharChoice(), ready: false };
        if (o.you && o.you.charId === 'auto') selectAutoChar();
        else if (o.you && o.you.charId) selectChar(o.you.charId);
        SS.Audio.sfx(msg.quick ? 'matchFound' : 'select');
        go('online');
        SS.UI.renderOnline(state);
        if (msg.role === 'host') {
          // ルール（ドロップアイテムのあり・なし）をホストからゲストへ共有する
          o.you.items = state.items !== false;
          state.net.send({ type: 'lobby', charId: o.you.charId, ready: false, items: state.items !== false });
          SS.UI.renderOnline(state);
          SS.UI.toast('ルーム ' + msg.room + ' を作成しました。コードを相手に伝えてください。', 'ok');
        } else {
          SS.UI.toast('ルーム ' + msg.room + ' に参加しました。', 'ok');
        }
        break;
      }
      case 'queued':
        showQueued(true);
        break;
      case 'quickCanceled':
        showQueued(false);
        break;
      case 'peer':
        o.peer = msg.peer || null;
        if (msg.room) o.room = msg.room;
        SS.Audio.sfx('peerJoin');
        if (state.screen === 'online') SS.UI.renderOnline(state);
        SS.UI.toast('対戦相手が参加しました！', 'ok');
        break;
      case 'lobby':
        o.peer = msg.peer || null;
        if (state.screen === 'online') SS.UI.renderOnline(state);
        break;
      case 'lobbyAck':
        if (msg.you) { o.you = msg.you; if (state.screen === 'online') SS.UI.renderOnline(state); }
        break;
      case 'error':
        SS.Audio.sfx('error');
        SS.UI.toast(msg.message || 'エラーが発生しました。', 'error');
        setOnlineBusy(false);
        showQueued(false);
        break;
      case 'start':
        if (state.resultTimer) { clearTimeout(state.resultTimer); state.resultTimer = null; }
        if (msg.players) {
          o.you.ready = false;
          if (o.peer) o.peer.ready = false;
          // ホストが開始直前に決めた自分の「おまかせ」結果を控えておく（次回の回避用）
          if (o.you && o.you.charId === 'auto' && msg.players[1] && CHAR_IDS.indexOf(msg.players[1].charId) >= 0) {
            state.selectedChar = msg.players[1].charId;
            saveSetting('ss_char', state.selectedChar);
          }
        }
        beginOnlineMatch(msg.players, msg.seed || 0, 1, msg.items);
        break;
      case 'in':
        if (msg.d) {
          const d = msg.d;
          state.guestInput = {
            left: !!d.l, right: !!d.r, jump: !!d.j, jumpP: !!d.jp, down: !!d.dn,
            j: !!d.a, jP: !!d.ap, k: !!d.b, kP: !!d.bp, l: !!d.c, lP: !!d.cp
          };
          // 押した瞬間の入力は次ティックまで保持する。
          // 連続で 'in' が届くと最新の入力で上書きされ、ジャンプ・攻撃・復帰技が
          // 落ちてしまうため、押下フラグをホストのティックで消費するまでラッチする。
          const gp = state.guestPress || (state.guestPress = { jumpP: false, jP: false, kP: false, lP: false });
          if (d.jp) gp.jumpP = true;
          if (d.ap) gp.jP = true;
          if (d.bp) gp.kP = true;
          if (d.cp) gp.lP = true;
        }
        break;
      case 'snap':
        if (state.mode === 'online' && state.game && msg.s) {
          state.game.applySnapshot(msg.s);
        }
        break;
      case 'rematchReq':
        if (state.result && state.result.online) {
          // 相手が再戦を希望: ロビーへ戻ってキャラクターを選び直せるようにする
          enterRematchLobby();
        }
        break;
      case 'peerLeft':
        onPeerLeft();
        break;
      case 'left':
        break;
    }
  }

  /* =========================================================
   *  試合開始
   * ========================================================= */
  function randomSeed() { return (Math.random() * 0x7fffffff) | 0; }

  function resetMatchState() {
    if (state.resultTimer) { clearTimeout(state.resultTimer); state.resultTimer = null; }
    state.result = null; state.resultShown = false;
    state.paused = false;
    state.dealt = [0, 0];
    state.guestInput = null;
    state.guestPress = { jumpP: false, jP: false, kP: false, lP: false };
    const po = $('pause-overlay'); if (po) po.classList.add('hidden');
    if (state.input) { state.input.clear(); }
    acc = 0;
  }

  function scheduleBattleResize() {
    // レイアウト確定直後と少し後に再計測（環境によっては開始時に 0 サイズになるため）
    const again = function () {
      if (state.screen === 'battle' && state.renderer) state.renderer.resize();
    };
    if (root.requestAnimationFrame) root.requestAnimationFrame(again);
    setTimeout(again, 120);
    setTimeout(again, 500);
  }

  function pickRandomChar(avoid) {
    const list = Array.isArray(avoid) ? avoid : [avoid];
    let pool = CHAR_IDS.filter(function (c) { return list.indexOf(c) < 0; });
    if (!pool.length) pool = CHAR_IDS.slice();
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function pickCpuChar(myChar, avoidChar) {
    let pool = CHAR_IDS.filter(function (c) { return c !== myChar && c !== avoidChar; });
    if (!pool.length) pool = CHAR_IDS.filter(function (c) { return c !== myChar; });
    if (!pool.length) pool = CHAR_IDS.slice();
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function startCpuMatch(cpuCharId) {
    resetMatchState();
    state.mode = 'cpu'; state.pov = 0;
    // CPUのキャラは、指定があれば固定。おまかせのときだけこのあとランダムに選ぶ
    const fixedCpu = (cpuCharId && CHAR_IDS.indexOf(cpuCharId) >= 0) ? cpuCharId
      : ((state.cpuChar !== 'auto' && CHAR_IDS.indexOf(state.cpuChar) >= 0) ? state.cpuChar : null);
    // 自分のキャラが「おまかせ」なら、バトル開始直前のここでランダムに決める
    if (state.charAuto) {
      const avoid = [state.selectedChar];
      if (fixedCpu) avoid.push(fixedCpu);
      state.selectedChar = pickRandomChar(avoid);
      saveSetting('ss_char', state.selectedChar);
    }
    const myChar = state.selectedChar;
    const cpuChar = fixedCpu ? fixedCpu : pickCpuChar(myChar, state.lastCpuChar);
    state.lastCpuChar = cpuChar;
    const players = [
      { charId: myChar, name: state.playerName || 'あなた', isCPU: false },
      { charId: cpuChar, name: 'CPU', isCPU: true, level: state.cpuLevel }
    ];
    state.ai = new SS.AI(state.cpuLevel, cpuChar);
    state.game = new SS.Game({
      mode: 'local', players: players, countdown: 3.2,
      infiniteStocks: !!state.practice, items: state.items !== false, onEvent: handleGameEvent
    });
    state.game.onEvent = handleGameEvent;
    go('battle');
    state.renderer.resize();
    scheduleBattleResize();
    SS.Audio.startBgm('battle');
    updateBattleNet(performance.now());
    const pauseRestart = $('btn-pause-restart'); if (pauseRestart) pauseRestart.classList.remove('hidden');
  }

  function beginOnlineMatch(players, seed, pov, items) {
    resetMatchState();
    state.mode = 'online'; state.pov = pov;
    const fixed = players.map(function (p, i) {
      return {
        charId: (p && CHAR_IDS.indexOf(p.charId) >= 0) ? p.charId : 'akane',
        name: (p && p.name) ? String(p.name).slice(0, 12) : (i === 0 ? 'ホスト' : 'ゲスト'),
        isCPU: false
      };
    });
    state.guestInput = Object.assign({}, EMPTY_INPUT);
    state.guestPress = { jumpP: false, jP: false, kP: false, lP: false };
    state.game = new SS.Game({
      mode: pov === 0 ? 'online-host' : 'online-guest', players: fixed, countdown: 3.2,
      items: items !== false, onEvent: handleGameEvent
    });
    state.game.onEvent = handleGameEvent;
    go('battle');
    state.renderer.resize();
    scheduleBattleResize();
    SS.Audio.startBgm('battle');
    updateBattleNet(performance.now());
    const pauseRestart = $('btn-pause-restart'); if (pauseRestart) pauseRestart.classList.add('hidden');
  }

  function hostStartMatch() {
    const o = state.online;
    if (!o.peer) { SS.UI.toast('対戦相手の参加を待っています。', 'info'); SS.Audio.sfx('error'); return; }
    if (!state.net.isOpen()) { SS.UI.toast('相手と接続されていません。', 'error'); return; }
    if (!onlineBothReady()) {
      SS.UI.toast('おたがいに「準備OK」を押すまで対戦を開始できません。', 'info');
      SS.Audio.sfx('error');
      return;
    }
    // 「おまかせ」はバトル開始直前のここでランダムに決めて、開始メッセージで両者に配る
    const autoLast = o.autoLast || (o.autoLast = { you: null, peer: null });
    const prevPlayers = (state.game && state.game.fighters) ? state.game.fighters : null;
    const prev = [prevPlayers && prevPlayers[0] ? prevPlayers[0].charId : null,
      prevPlayers && prevPlayers[1] ? prevPlayers[1].charId : null];
    let youChar, peerChar;
    if (o.you.charId === 'auto') {
      const avoid = [state.selectedChar, autoLast.you, prev[0]];
      if (o.peer.charId !== 'auto' && CHAR_IDS.indexOf(o.peer.charId) >= 0) avoid.push(o.peer.charId);
      youChar = pickRandomChar(avoid);
      autoLast.you = youChar;
      state.selectedChar = youChar;
      saveSetting('ss_char', youChar);
    } else {
      youChar = CHAR_IDS.indexOf(o.you.charId) >= 0 ? o.you.charId : 'akane';
    }
    if (o.peer.charId === 'auto') {
      const avoid = [youChar, autoLast.peer, prev[1]];
      peerChar = pickRandomChar(avoid);
      autoLast.peer = peerChar;
    } else {
      peerChar = CHAR_IDS.indexOf(o.peer.charId) >= 0 ? o.peer.charId : 'akane';
    }
    const players = [
      { charId: youChar, name: o.you.name || state.playerName, isCPU: false },
      { charId: peerChar, name: o.peer.name || 'ゲスト', isCPU: false }
    ];
    const payload = { type: 'start', seed: randomSeed(), players: players, items: state.items !== false, rematch: state.rematchCount++ };
    if (!state.net.send(payload)) { SS.UI.toast('送信に失敗しました。接続を確認してください。', 'error'); return; }
    o.you.ready = false;
    o.peer.ready = false;
    SS.Audio.sfx('go');
    beginOnlineMatch(players, payload.seed, 0, payload.items);
  }

  /* =========================================================
   *  試合イベント → サウンド・ダメージ集計・試合終了
   * ========================================================= */
  function handleGameEvent(ev) {
    const A = SS.Audio;
    switch (ev.type) {
      case 'countdown': A.sfx('countdown', { n: ev.n }); break;
      case 'go': A.sfx('go'); break;
      case 'jump': A.sfx('jump'); break;
      case 'djump': A.sfx('djump'); break;
      case 'swing': A.sfx('swing', { heavy: ev.heavy, c: ev.c, key: ev.key, pose: ev.pose }); break;
      case 'lunge': A.sfx('lunge', { c: ev.c, key: ev.key }); break;
      case 'cast': A.sfx('cast', { c: ev.c, key: ev.key, pose: ev.pose, kind: ev.kind }); break;
      case 'recovery': A.sfx('recovery', { c: ev.c, key: ev.key }); break;
      case 'slam': A.sfx('slam', { c: ev.c, key: ev.key }); break;
      case 'armor': A.sfx('armor', { c: ev.c, key: ev.key }); break;
      case 'clash': A.sfx('clash'); break;
      case 'starBlock': A.sfx('starBlock'); break;
      case 'comboBig': A.sfx('comboBig', { n: ev.n, power: ev.comboPower }); break;
      case 'lastStock': A.sfx('lastStock'); break;
      case 'fever': A.sfx('fever'); break;
      case 'itemWarn': A.sfx('itemWarn'); break;
      case 'itemSpawn': break;
      case 'itemLand': A.sfx('itemLand'); break;
      case 'itemPickup': A.sfx('itemPickup', { kind: ev.kind }); break;
      case 'itemGone': A.sfx('itemGone'); break;
      case 'teleport': A.sfx('teleport'); break;
      case 'projBlast': A.sfx('slam'); break;
      case 'projStick': A.sfx('land'); break;
      case 'land': if (!ev.quiet) A.sfx('land'); break;
      case 'hit':
        A.sfx('hit', { heavy: ev.heavy, armored: ev.armored, combo: ev.combo || 1, comboDmg: ev.comboDmg, comboPower: ev.comboPower, effect: ev.effect, theme: ev.theme, c: ev.c, power: ev.power });
        if (ev.by != null && ev.by >= 0) state.dealt[ev.by] = (state.dealt[ev.by] || 0) + (ev.dmg || 0);
        break;
      case 'ko': A.sfx('ko'); break;
      case 'respawn': break;
      case 'gameover':
        A.sfx('gameover');
        if (state.screen === 'battle' && state.game && state.game.phase === 'over' && !state.resultTimer && !state.resultShown) {
          state.resultTimer = setTimeout(function () {
            state.resultTimer = null;
            if (state.game && state.game.phase === 'over' && !state.resultShown) showResult(ev.winner);
          }, 1750);
        }
        break;
    }
  }

  function showResult(winner, extra) {
    extra = extra || {};
    if (state.resultShown) return;
    const g = state.game;
    if (!g) return;
    const youWon = (winner != null && winner === state.pov);
    state.result = {
      youWon: youWon, winner: (winner == null ? null : winner), online: state.mode === 'online',
      dealt: state.dealt.slice(), note: extra.note || '', rematchWaiting: false, rematchWanted: false, noPeer: !!extra.noPeer
    };
    state.resultShown = true;
    state.paused = false;
    const po = $('pause-overlay'); if (po) po.classList.add('hidden');
    if (state.input) { state.input.enabled = false; state.input.clear(); }
    SS.Audio.sfx(winner == null ? 'select' : (youWon ? 'win' : 'lose'));
    go('result');
    SS.UI.renderResult(state);
    const touch = $('touch-controls'); if (touch) touch.classList.remove('show');
  }

  /* =========================================================
   *  ティック処理
   * ========================================================= */
  function tickCpu() {
    const g = state.game;
    const a = state.input.getState();
    let b;
    if (state.practice) {
      // 練習モードでは相手は動かない
      b = Object.assign({}, EMPTY_INPUT);
    } else {
      try {
        b = state.ai.think(g.fighters[1], g.fighters[0], g);
      } catch (e) {
        reportRuntimeError(e, 'CPU思考');
        b = Object.assign({}, EMPTY_INPUT);
      }
    }
    const ev = g.step([a, b]);
    g.handleEvents(ev);
  }

  function tickHost() {
    const g = state.game;
    const a = state.input.getState();
    const b = Object.assign({}, state.guestInput || EMPTY_INPUT);
    const gp = state.guestPress;
    if (gp) {
      if (gp.jumpP) { b.jumpP = true; b.jump = true; }
      if (gp.jP) b.jP = true;
      if (gp.kP) b.kP = true;
      if (gp.lP) b.lP = true;
      gp.jumpP = false; gp.jP = false; gp.kP = false; gp.lP = false;
    }
    const ev = g.step([a, b]);
    g.handleEvents(ev);
    const snap = g.snapshot();
    state.net.send({ type: 'snap', s: snap });
  }

  function tickGuest() {
    const a = state.input.getState();
    state.net.send({
      type: 'in',
      d: {
        l: a.left ? 1 : 0, r: a.right ? 1 : 0, j: a.jump ? 1 : 0, jp: a.jumpP ? 1 : 0, dn: a.down ? 1 : 0,
        a: a.j ? 1 : 0, ap: a.jP ? 1 : 0, b: a.k ? 1 : 0, bp: a.kP ? 1 : 0,
        c: a.l ? 1 : 0, cp: a.lP ? 1 : 0
      }
    });
  }

  function updateBattleNet(now) {
    const el = $('battle-net');
    if (!el) return;
    if (state.mode !== 'online' || state.screen !== 'battle') { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    if (now - lastNetText < 250) return;
    lastNetText = now;
    const o = state.online;
    const roleTxt = o.role === 'host' ? 'ホスト' : 'ゲスト';
    const ping = state.net.isOpen() ? ('Ping ' + Math.round(state.net.rtt) + 'ms') : '接続が切れました';
    el.innerHTML = '<span class="net-dot' + (state.net.isOpen() ? '' : ' off') + '"></span>' + roleTxt + ' ・ ' + ping;
  }

  /* =========================================================
   *  ポーズ
   * ========================================================= */
  function togglePause(force) {
    if (state.screen !== 'battle' || !state.game) return;
    if (state.game.phase === 'over') return;
    const show = (force != null) ? !!force : !state.paused;
    if (show === state.paused) return;
    state.paused = show;
    state.input.enabled = !show;
    if (show) {
      state._pausePrevFocus = doc.activeElement && doc.activeElement.focus ? doc.activeElement : null;
      state.input.clear();
    }
    const po = $('pause-overlay');
    if (po) po.classList.toggle('hidden', !show);
    const note = $('pause-note');
    if (note) {
      if (state.mode === 'cpu') note.textContent = 'CPU対戦を一時停止しています。';
      else if (state.online.role === 'host') note.textContent = 'あなたがホストです。ポーズすると試合全体（相手の画面も）止まります。';
      else note.textContent = 'ポーズ中はあなたの入力が止まります。ホストがポーズすると試合全体が止まります。';
    }
    if (show && SS.UI.renderPauseMoves && state.game.fighters && state.game.fighters.length) {
      const idx = (state.mode === 'online' && state.game.fighters[state.pov]) ? state.pov : 0;
      const f = state.game.fighters[idx];
      if (f) SS.UI.renderPauseMoves(f.charId);
    }
    if (show) {
      const resume = $('btn-resume');
      if (resume && resume.focus) {
        try { resume.focus({ preventScroll: true }); } catch (e) { try { resume.focus(); } catch (e2) {} }
      }
    } else {
      const prev = state._pausePrevFocus;
      state._pausePrevFocus = null;
      if (prev && prev.focus && doc.contains && doc.contains(prev)) {
        try { prev.focus({ preventScroll: true }); } catch (e) { try { prev.focus(); } catch (e2) {} }
      }
    }
    SS.Audio.sfx('click');
    acc = 0;
  }

  /* =========================================================
   *  ホーム／選択／ロビーの操作
   * ========================================================= */
  function bindEvents() {
    root.addEventListener('pointerdown', firstGesture, { passive: true });
    root.addEventListener('keydown', function () { firstGesture(); }, { passive: true });

    on('btn-logo', 'click', function () { if (state.screen !== 'battle') { SS.Audio.sfx('click'); go('home'); } });
    on('btn-sound', 'click', toggleSound);
    on('btn-battle-sound', 'click', toggleSound);

    // レベル選択
    const grid = $('home-level-grid');
    if (grid) grid.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('.level-btn') : null;
      if (!b) return;
      setLevel(parseInt(b.getAttribute('data-level'), 10));
      SS.Audio.unlock(); SS.Audio.sfx('click');
    });

    // 名前
    const nameInput = $('input-name');
    if (nameInput) {
      nameInput.value = state.playerName;
      nameInput.addEventListener('change', syncName);
      nameInput.addEventListener('blur', syncName);
      nameInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { syncName(); nameInput.blur(); } });
    }
    const roomInput = $('input-room');
    if (roomInput) {
      roomInput.addEventListener('input', function () {
        roomInput.value = roomInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      });
      roomInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); doJoinRoom(); }
      });
    }

    // ホーム → 選択
    on('btn-go-select', 'click', function () { SS.Audio.sfx('select'); go('select'); });
    const togglePractice = function () {
      setPractice(!state.practice);
      SS.Audio.unlock(); SS.Audio.sfx(state.practice ? 'select' : 'back');
    };
    on('btn-practice-home', 'click', togglePractice);
    on('btn-practice-select', 'click', togglePractice);
    const toggleItems = function () {
      setItems(!state.items);
      SS.Audio.unlock(); SS.Audio.sfx(state.items ? 'select' : 'back');
    };
    on('btn-items-home', 'click', toggleItems);
    on('btn-items-select', 'click', toggleItems);
    on('btn-items-lobby', 'click', function () {
      const o = state.online;
      if (o.role !== 'host') return;
      setItems(!state.items);
      SS.Audio.unlock(); SS.Audio.sfx(state.items ? 'select' : 'back');
      if (o.you) { o.you.items = state.items !== false; o.you.ready = false; }
      if (o.room) state.net.send({ type: 'lobby', ready: false, charId: o.you ? o.you.charId : myCharChoice(), items: state.items !== false });
      SS.UI.renderOnline(state);
    });
    const roster = $('roster-grid');
    if (roster) roster.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('[data-pick-char]') : null;
      if (!b) return;
      selectChar(b.getAttribute('data-pick-char'));
      SS.Audio.sfx('select');
      go('select');
    });

    // 選択画面
    on('btn-select-back', 'click', function () { SS.Audio.sfx('back'); go('home'); });
    const sc = $('select-cards');
    if (sc) sc.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      const autoBtn = e.target.closest('[data-select-auto]');
      if (autoBtn) {
        selectAutoChar();
        SS.Audio.sfx('click');
        SS.UI.updateSelectDetail(state);
        return;
      }
      const b = e.target.closest('[data-select-char]');
      if (!b) return;
      const id = b.getAttribute('data-select-char');
      if (id === state.selectedChar && !state.charAuto) return;
      selectChar(id);
      SS.Audio.sfx('click');
      SS.UI.updateSelectDetail(state);
    });
    const ccg = $('cpu-char-grid');
    if (ccg) ccg.addEventListener('click', function (e) {
      const b = e.target.closest ? e.target.closest('[data-cpu-char]') : null;
      if (!b) return;
      const id = b.getAttribute('data-cpu-char');
      if (id === state.cpuChar) return;
      selectCpuChar(id);
      SS.Audio.sfx('click');
      SS.UI.renderCpuPick(state);
    });
    on('btn-start-cpu', 'click', function () { SS.Audio.sfx('go'); startCpuMatch(); });

    // オンライン
    on('btn-create-room', 'click', function () {
      SS.Audio.sfx('click');
      const name = syncName();
      setOnlineBusy(true);
      state.net.createRoom({ name: name, charId: myCharChoice() }).catch(onlineActionError);
    });
    on('btn-quick', 'click', function () {
      SS.Audio.sfx('click');
      const name = syncName();
      showQueued(true);
      state.net.quickMatch({ name: name, charId: myCharChoice() }).catch(onlineActionError);
    });
    on('btn-join-room', 'click', doJoinRoom);
    on('btn-cancel-quick', 'click', function () {
      SS.Audio.sfx('back');
      state.net.cancelQuick();
      showQueued(false);
    });

    // ロビー
    on('btn-online-leave', 'click', function () { leaveLobby(); });
    on('btn-copy-room', 'click', function () {
      const code = state.online.room || '';
      if (!code) return;
      const text = code;
      let done = function () { SS.UI.toast('ルームコード「' + code + '」をコピーしました。', 'ok'); };
      if (root.navigator && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { SS.UI.toast('ルームコード: ' + code, 'info'); });
      } else { SS.UI.toast('ルームコード: ' + code, 'info'); }
      SS.Audio.sfx('click');
    });
    const lcg = $('lobby-char-grid');
    if (lcg) lcg.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      const o = state.online;
      const autoBtn = e.target.closest('[data-lobby-auto]');
      if (autoBtn) {
        if (!o.room || !o.you || o.you.charId === 'auto') return;
        selectAutoChar();
        o.you.charId = 'auto'; o.you.ready = false;
        state.net.send({ type: 'lobby', charId: 'auto', ready: false });
        SS.Audio.sfx('click');
        SS.UI.renderOnline(state);
        return;
      }
      const b = e.target.closest('[data-lobby-char]');
      if (!b) return;
      const id = b.getAttribute('data-lobby-char');
      if (!o.room || !o.you || o.you.charId === id) return;
      selectChar(id);
      o.you.charId = id; o.you.ready = false;
      state.net.send({ type: 'lobby', charId: id, ready: false });
      SS.Audio.sfx('click');
      SS.UI.renderOnline(state);
    });
    on('btn-lobby-ready', 'click', function () {
      const o = state.online;
      if (!o.room || !o.you) return;
      o.you.ready = !o.you.ready;
      state.net.send({ type: 'lobby', ready: o.you.ready, charId: o.you.charId });
      SS.Audio.sfx(o.you.ready ? 'select' : 'back');
      SS.UI.renderOnline(state);
    });
    on('btn-lobby-start', 'click', function () { hostStartMatch(); });

    // バトル中ボタン
    on('btn-pause', 'click', function () { togglePause(); });
    on('btn-resume', 'click', function () { togglePause(false); });
    on('btn-pause-restart', 'click', function () {
      if (state.mode === 'cpu') { SS.Audio.sfx('go'); startCpuMatch(state.lastCpuChar); }
    });
    on('btn-pause-quit', 'click', function () {
      const po = $('pause-overlay'); if (po) po.classList.add('hidden');
      state.paused = false;
      if (state.mode === 'online') leaveLobby(true);
      else { SS.Audio.sfx('back'); go('home'); }
    });

    // リザルト
    on('btn-rematch', 'click', onRematch);
    on('btn-change-char', 'click', onChangeChar);
    on('btn-result-home', 'click', function () {
      SS.Audio.sfx('click');
      if (state.mode === 'online') leaveLobby(true);
      else { go('home'); }
    });

    // タッチ操作
    const tc = $('touch-controls');
    if (tc) {
      const stop = function (e) { e.preventDefault(); };
      tc.addEventListener('contextmenu', stop);
      const buttons = tc.querySelectorAll('[data-key]');
      for (let i = 0; i < buttons.length; i++) {
        (function (btn) {
          const key = btn.getAttribute('data-key');
          const down = function (e) {
            e.preventDefault();
            firstGesture();
            if (state.screen !== 'battle' || state.paused) return;
            btn.classList.add('down');
            state.input.setVirtual(key, true);
            try { if (btn.setPointerCapture && e.pointerId != null) btn.setPointerCapture(e.pointerId); } catch (err) {}
          };
          const up = function (e) {
            if (e) e.preventDefault();
            btn.classList.remove('down');
            state.input.setVirtual(key, false);
          };
          btn.addEventListener('pointerdown', down);
          btn.addEventListener('pointerup', up);
          btn.addEventListener('pointercancel', up);
          btn.addEventListener('lostpointercapture', up);
        })(buttons[i]);
      }
    }

    root.addEventListener('blur', function () {
      if (state.screen === 'battle' && state.mode === 'cpu' && !state.paused && state.game && state.game.phase !== 'over') {
        togglePause(true);
      }
    });
    const redrawNow = function () {
      backdropDirty = true;
      lastBackdropCheck = 0;
      if (state.renderer) state.renderer.needsRedraw = true;
    };
    const bdEl = $('backdrop');
    if (bdEl && bdEl.addEventListener) {
      bdEl.addEventListener('contextlost', function (e) { if (e && e.preventDefault) e.preventDefault(); });
      bdEl.addEventListener('contextrestored', function () { resizeBackdrop(); redrawNow(); });
    }
    root.addEventListener('pageshow', function () {
      lastRaf = 0; lastFrameAt = 0;
      if (state.renderer) state.renderer.resize();
      resizeBackdrop();
      redrawNow();
    });
    root.addEventListener('focus', function () { redrawNow(); });
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden && state.screen === 'battle' && state.mode === 'cpu' && !state.paused && state.game && state.game.phase !== 'over') {
        togglePause(true);
      }
      if (!doc.hidden) {
        if (state.renderer) state.renderer.resize();
        resizeBackdrop();
        redrawNow();
        lastRaf = 0; lastFrameAt = 0;
      }
    });
    root.addEventListener('resize', function () { scheduleLayoutResize(); });
    root.addEventListener('orientationchange', function () {
      setTimeout(function () {
        if (state.renderer) state.renderer.resize();
        resizeBackdrop();
      }, 250);
    });
    // レイアウト変化（画面回転・全画面切替など）にも追従する
    if (root.ResizeObserver && $('screen-battle')) {
      try {
        const ro = new ResizeObserver(function () {
          if (state.screen === 'battle' || state.screen === 'result') scheduleLayoutResize();
        });
        ro.observe($('screen-battle'));
      } catch (e) {}
    }
  }

  function doJoinRoom() {
    const inp = $('input-room');
    const code = (inp ? inp.value : '').trim().toUpperCase();
    if (code.length !== 4) {
      SS.UI.toast('ルームコードは4文字で入力してください。', 'error');
      SS.Audio.sfx('error');
      if (inp) inp.focus();
      return;
    }
    SS.Audio.sfx('click');
    const name = syncName();
    setOnlineBusy(true);
    state.net.joinRoom(code, { name: name, charId: myCharChoice() }).catch(onlineActionError);
  }

  function leaveLobby(fromBattle) {
    if (state.net.isOpen() && state.online.room) state.net.send({ type: 'leave' });
    resetOnline();
    if (fromBattle) { if (state.resultTimer) { clearTimeout(state.resultTimer); state.resultTimer = null; } state.result = null; state.resultShown = false; }
    SS.Audio.sfx('back');
    go('home');
    if (state.online.room === null && !fromBattle) SS.UI.toast('ロビーを退出しました。', 'info');
  }

  // オンライン対戦後、ロビーへ戻ってキャラクターを選び直せるようにする
  function enterRematchLobby() {
    const o = state.online;
    if (!o.room || !o.peer || !state.net.isOpen()) {
      SS.UI.toast('相手が退出したためロビーにもどれません。', 'error');
      SS.Audio.sfx('error');
      return false;
    }
    o.you.ready = false;
    o.peer.ready = false;
    if (state.resultTimer) { clearTimeout(state.resultTimer); state.resultTimer = null; }
    state.result = null; state.resultShown = false;
    state.paused = false;
    const po = $('pause-overlay'); if (po) po.classList.add('hidden');
    // 準備状態をリセットし、最新のキャラクター情報・ルールを相手と共有する
    state.net.send({ type: 'lobby', ready: false, charId: o.you.charId, items: state.items !== false });
    go('online');
    SS.UI.renderOnline(state);
    return true;
  }

  function requestRematchLobby() {
    const r = state.result;
    if (!r) return;
    const o = state.online;
    if (r.noPeer || !o.room || !o.peer) {
      SS.UI.toast('相手が退出したため再戦できません。', 'error');
      SS.Audio.sfx('error');
      return;
    }
    if (!state.net.send({ type: 'rematchReq' })) {
      SS.UI.toast('送信できませんでした。', 'error');
      SS.Audio.sfx('error');
      return;
    }
    if (enterRematchLobby()) SS.Audio.sfx('select');
  }

  function onRematch() {
    const r = state.result;
    if (!r) return;
    if (r.online) {
      requestRematchLobby();
    } else {
      SS.Audio.sfx('go');
      startCpuMatch(null);
    }
  }

  function onChangeChar() {
    const r = state.result;
    if (state.mode === 'online') {
      if (!r || r.noPeer || !state.online.room || !state.online.peer) {
        SS.UI.toast('相手が退出したためロビーにもどれません。', 'info');
        leaveLobby(true);
        return;
      }
      requestRematchLobby();
    } else {
      SS.Audio.sfx('click');
      state.result = null; state.resultShown = false;
      go('select');
    }
  }

  /* =========================================================
   *  背景・ヒーロー描画
   * ========================================================= */
  let bgInfo = { w: 0, h: 0, dpr: 1 };
  let layoutResizeScheduled = false;
  function applyLayoutResize() {
    layoutResizeScheduled = false;
    if (state.renderer) state.renderer.resize();
    resizeBackdrop();
    if (state.screen === 'select') {
      const prev = $('select-preview');
      if (prev) SS.UI.drawSelectPreview(prev, state.charAuto ? null : state.selectedChar);
    }
  }
  // リサイズイベントは連続で発火するため、1 フレームに 1 回へまとめる
  function scheduleLayoutResize() {
    if (layoutResizeScheduled) return;
    layoutResizeScheduled = true;
    if (root.requestAnimationFrame) root.requestAnimationFrame(applyLayoutResize);
    else setTimeout(applyLayoutResize, 16);
  }
  function resizeBackdrop() {
    const c = $('backdrop');
    if (!c) return;
    const dpr = Math.min(1.5, root.devicePixelRatio || 1);
    const w = root.innerWidth || 1280, h = root.innerHeight || 720;
    const pw = Math.max(1, Math.round(w * dpr)), ph = Math.max(1, Math.round(h * dpr));
    // 同サイズでの再代入は内容を消すだけなので避ける
    const sizeChanged = c.width !== pw || c.height !== ph;
    if (sizeChanged) { c.width = pw; c.height = ph; }
    bgInfo.w = w; bgInfo.h = h; bgInfo.dpr = dpr;
    if (sizeChanged) backdropDirty = true;
  }
  function drawBackdrop(t) {
    const c = $('backdrop');
    if (!c) return;
    // 背景キャンバスは更新が稀で、表示消失の確認に getImageData を使うため
    // ソフトウェア描画（willReadFrequently）にして GPU 読み戻しを避ける
    const ctx = c._ctx || (c._ctx = c.getContext('2d', { willReadFrequently: true }));
    if (!ctx) return;
    const w = bgInfo.w, h = bgInfo.h, dpr = bgInfo.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const sc = Math.max(w / 1280, h / 720);
    ctx.save();
    ctx.translate((w - 1280 * sc) / 2, (h - 720 * sc) / 2);
    ctx.scale(sc, sc);
    SS.Sprites.drawBackground(ctx, t);
    ctx.restore();
  }

  /* =========================================================
   *  メインループ
   * ========================================================= */
  function simulate(now, catchUp) {
    let dt = lastNow ? (now - lastNow) / 1000 : 0.016;
    lastNow = now;
    const maxDt = catchUp ? 0.75 : 0.1;
    if (dt > maxDt) dt = maxDt;
    if (dt < 0) dt = 0;

    if (state.screen === 'battle' && state.game && !state.paused) {
      const maxSteps = catchUp ? 48 : 5;
      acc += dt; let steps = 0;
      if (state.mode === 'cpu') {
        while (acc >= TICK && steps < maxSteps) { tickCpu(); acc -= TICK; steps++; }
      } else if (state.online.role === 'host') {
        while (acc >= TICK && steps < maxSteps) { tickHost(); acc -= TICK; steps++; }
      } else {
        while (acc >= TICK && steps < maxSteps) { tickGuest(); acc -= TICK; steps++; }
      }
      if (acc > TICK * (maxSteps + 2)) acc = 0;
    }
  }

  function updateBattleMood() {
    const A = SS.Audio;
    if (!A || !A.setTension) return;
    const g = state.game;
    if (state.screen !== 'battle' || !g || (g.settings && g.settings.infiniteStocks)) { A.setTension(0); return; }
    let hot = 0;
    if (g.phase === 'playing' && g.settings && !g.settings.infiniteStocks) {
      for (let i = 0; i < g.fighters.length; i++) {
        const f = g.fighters[i];
        if (!f || f.dead) continue;
        if (f.fever > 0 || (f.stocks === 1 && f.percent >= 80)) { hot = 1; break; }
      }
    }
    A.setTension(hot);
  }

  function drawFrame(now) {
    const t = now / 1000;
    if (state.screen === 'battle' && state.game) {
      // ゲスト側はスナップショット間を補間して滑らかに描画する
      if (state.mode === 'online' && state.online.role === 'guest' && state.game.updateGuestVisual) {
        state.game.updateGuestVisual(now);
      }
      try { updateBattleMood(); } catch (e) {}
      // 60Hz固定ステップの残り時間で前後ティックを補間し、高リフレッシュレートでも滑らかに描画する
      const guestMode = state.mode === 'online' && state.online.role === 'guest';
      const interpAlpha = guestMode ? 0 : Math.max(0, Math.min(1, acc / TICK));
      state.renderer.render(state.game, t, { pov: state.pov, online: state.mode === 'online', hud: true, alpha: interpAlpha });
      updateBattleNet(now);
      return;
    }
    // 結果画面はバトルの最終フレームを背景に残す。
    // リサイズやタブ復帰でキャンバスが消えても真っ暗にならないよう描き直す。
    if (state.screen === 'result') {
      if (!state.game || !state.renderer) return;
      // 定期 getImageData は GPU 読み戻しで重くなるため行わない。
      // リサイズ・タブ復帰・フォーカス時は redrawNow() で needsRedraw が立つ。
      const need = backdropDirty || state.renderer.needsRedraw;
      if (need) {
        try {
          state.renderer.render(state.game, t, { pov: state.pov, online: state.mode === 'online', hud: true });
          backdropDirty = false;
        } catch (e) {
          backdropDirty = true;
          throw e;
        }
      }
      return;
    }
    // ホーム・選択などの背景は画面遷移・リサイズ時に描く。
    // ブラウザにキャンバス内容を破棄された場合に備えて、時々中身を確認して消えていれば描き直す。
    if (!backdropDirty) {
      if (now - lastBackdropCheck < 1500) return;
      lastBackdropCheck = now;
      if (backdropHasContent()) return;
    }
    try {
      drawBackdrop(0.8);
      backdropDirty = false;
      lastBackdropCheck = now;
    } catch (e) {
      backdropDirty = true;
      throw e;
    }
  }

  function canvasHasContent(c) {
    const ctx = c && c._ctx || (c && c.getContext ? (c._ctx = c.getContext('2d')) : null);
    if (!c || !ctx || !c.width || !c.height) return false;
    try {
      const d = ctx.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data;
      return !!(d && d[3] > 0);
    } catch (e) {
      return false;
    }
  }

  function backdropHasContent() {
    return canvasHasContent($('backdrop'));
  }

  function reportRuntimeError(err, where) {
    try {
      const msg = (err && err.message) ? err.message : String(err);
      const key = where + '|' + msg;
      if (key === lastErrorKey) return;
      lastErrorKey = key;
      if (root.console && console.error) console.error('[SS]', where, err);
      if (root.__ssShowError) root.__ssShowError(where + 'でエラー: ' + msg + (err && err.stack ? '\n' + String(err.stack).split('\n')[1] : ''));
    } catch (e) {}
  }

  // 描画が重い端末では自動的に内部解像度を下げる
  function adaptQuality(t0) {
    if (!state.renderer || !t0 || !root.performance) return;
    const ms = performance.now() - t0;
    frameMsEma = frameMsEma * 0.92 + ms * 0.08;
    qualityTimer += ms;
    if (qualityTimer < 1800) return;
    qualityTimer = 0;
    const slow = frameMsEma > 24 || rafEma > 30;
    if (slow && state.screen === 'battle' && state.renderer.canDowngrade()) {
      state.renderer.downgrade();
      if (!qualityNotified) {
        qualityNotified = true;
        SS.UI.toast('描画負荷を下げました（自動調整）', 'info');
      }
    }
  }

  function frame(now) {
    root.requestAnimationFrame(frame);
    if (lastFrameAt) {
      const fdt = now - lastFrameAt;
      if (fdt > 0 && fdt < 80) rafEma = rafEma * 0.9 + fdt * 0.1;
      else if (fdt >= 250) rafEma = 16.7; // タブ復帰時はリセット
    }
    lastFrameAt = now;
    lastRaf = now;
    try { simulate(now, false); } catch (e) { reportRuntimeError(e, 'ゲーム更新'); }
    const t0 = root.performance ? performance.now() : 0;
    try { drawFrame(now); } catch (e) { reportRuntimeError(e, '描画'); }
    adaptQuality(t0);
  }

  // 背景タブ等で requestAnimationFrame が止まっても、
  // オンライン対戦（特にホスト）が進行できるようにする補助タイマー。
  // 可視タブで rAF が動いている間は何もしない。重いフレームの最中に
  // タイマー側から simulate / drawFrame を重ねると、描画が多重実行されて
  // 雪だるま式に重くなる（画面が固まる）ため、描画は rAF に一本化する。
  function watchdog() {
    const now = performance.now();
    const hidden = !!(doc && doc.hidden);
    if (!hidden && now - lastRaf < 1000) return;
    if (state.screen !== 'battle' || !state.game || state.paused) return;
    try { simulate(now, true); } catch (e) { reportRuntimeError(e, 'ゲーム更新'); }
    // 非表示タブでは画面が見えないので描画しない（オンラインの進行だけ維持）
  }

  /* =========================================================
   *  グローバルキー（ポーズ・サウンド）
   * ========================================================= */
  function onGlobalKey(e) {
    const t = e.target;
    if (state.screen === 'battle' && state.paused && e.key === 'Tab') {
      // ポーズダイアログ内にフォーカスを閉じ込める
      const po = $('pause-overlay');
      if (po) {
        const items = po.querySelectorAll('button:not([disabled]):not(.hidden), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (items.length) {
          const first = items[0], last = items[items.length - 1];
          const active = doc.activeElement;
          if (!po.contains(active)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); return; }
          if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); return; }
          if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); return; }
        }
      }
    }
    const tag = t && t.tagName ? t.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    if (e.code === 'KeyM' && !e.repeat) { toggleSound(); return; }
    if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
      if (state.screen === 'battle') { e.preventDefault(); togglePause(); }
    }
  }

  /* =========================================================
   *  初期化
   * ========================================================= */
  // 古いキャッシュが混ざったり、スクリプトの読み込みに失敗したりすると
  // 「キャラが表示されない／画面が真っ暗」になるため、起動時に依存を確認する。
  function checkDependencies() {
    const missing = [];
    if (!SS.CHARACTERS || !SS.CHARACTERS.length) missing.push('characters.js');
    if (!SS.Game) missing.push('game.js');
    if (!SS.AI) missing.push('ai.js');
    if (!SS.InputManager) missing.push('input.js');
    if (!SS.Audio) missing.push('audio.js');
    if (!SS.Sprites || !SS.Sprites.drawFighter || !SS.Sprites.drawBackground) missing.push('sprites.js');
    if (!SS.Sprites || !SS.Sprites.drawStage || !SS.Sprites.drawPreview) missing.push('sprites3.js');
    if (!SS.Renderer) missing.push('render.js');
    if (!SS.Net) missing.push('net.js');
    if (!SS.UI || !SS.UI.drawSelectPreview) missing.push('ui.js');
    if (!SS.CHAR_BY_ID) missing.push('キャラクターデータ');
    if (missing.length) {
      const msg = 'スクリプトを読み込めませんでした: ' + missing.join(', ') +
        '\nCtrl + F5（Mac は Cmd + Shift + R）でスーパーリロードしてください。';
      if (root.console && console.error) console.error('[SS]', msg);
      if (root.__ssShowError) root.__ssShowError(msg);
      return false;
    }
    return true;
  }

  function boot() {
    if (root.console && console.info) console.info('スマッシュシスターズ build 20261230c');
    if (!checkDependencies()) return;
    loadSettings();
    SS.Audio.loadMuted();
    state.muted = !!SS.Audio.muted;

    SS.UI.initStatic();
    updateLevelUI();
    updateSoundUI();
    resizeBackdrop();

    state.input = new SS.InputManager();
    state.input.enabled = false;
    state.input.onKey = onGlobalKey;
    state.renderer = new SS.Renderer($('game-canvas'));
    state.net = new SS.Net({ onState: onNetState, onMessage: onMessage, onClose: onNetClose, onRtt: onRtt });
    state.online.you = { name: state.playerName, charId: myCharChoice(), ready: false, items: state.items !== false };

    if (root.matchMedia && root.matchMedia('(pointer: coarse)').matches) doc.body.classList.add('touch-device');
    if ('ontouchstart' in root && root.navigator && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '')) doc.body.classList.add('touch-device');

    // URL の ?room=CODE を参加コード欄へ
    try {
      const m = /[?&]room=([A-Za-z0-9]{4})/.exec(root.location.search || '');
      if (m) { const inp = $('input-room'); if (inp) inp.value = m[1].toUpperCase(); }
    } catch (e) {}

    bindEvents();
    if (SS.Sprites.mountPreviews) SS.Sprites.mountPreviews($('screen-home'));
    go('home');
    updateNetPill('offline');
    root.requestAnimationFrame(frame);
    setInterval(watchdog, 25);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();

  // テスト・デバッグ用
  SS.AppState = state;
})(typeof window !== 'undefined' ? window : globalThis);
