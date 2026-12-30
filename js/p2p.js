/* =========================================================
 *  スマッシュシスターズ — p2p.js
 *  サーバー不要のブラウザ同士（WebRTC / PeerJS）で対戦する。
 *  - ホスト側のブラウザがルーム管理とメッセージ中継を担当する
 *  - 待ち合わせ（シグナリング）だけ公開の PeerJS クラウドを使う
 *  - 対戦データは 2 人のブラウザ間を直接やり取りする
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const PEER_PREFIX = 'ssmash-v2-room-';
  const QUICK_PEER_ID = 'ssmash-v2-quick-wait';
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const DEFAULT_CHAR = 'akane';
  const PEER_OPTS = { debug: 0 };
  const PING_MS = 1500;
  const P2P_TIMEOUT_MS = 9000;
  const JOIN_TIMEOUT_MS = 12000;
  const QUICK_ROOM_TIMEOUT_MS = 9000;
  const QUICK_HANDOFF_TIMEOUT_MS = 1800;
  const QUICK_RETRY_MS = 650;
  const QUICK_MAX_MS = 60000;

  function nowMs() { return Date.now(); }

  function randomCode() {
    let out = '';
    try {
      const buf = new Uint8Array(4);
      root.crypto.getRandomValues(buf);
      for (let i = 0; i < 4; i++) out += CODE_ALPHABET[buf[i] % CODE_ALPHABET.length];
    } catch (e) {
      for (let i = 0; i < 4; i++) out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    return out;
  }

  function cleanName(raw) {
    let name = String(raw == null ? '' : raw).trim().replace(/[\u0000-\u001f\u007f]/g, '').trim();
    if (!name) name = 'プレイヤー';
    return name.slice(0, 12);
  }

  function cleanChar(raw) {
    const c = String(raw == null ? '' : raw).trim().toLowerCase();
    if (c === 'auto') return 'auto';
    if (SS.CHAR_BY_ID && SS.CHAR_BY_ID[c]) return c;
    return DEFAULT_CHAR;
  }

  function parseJSON(raw) {
    if (typeof raw !== 'string') {
      if (raw && typeof raw === 'object') return raw;
      return null;
    }
    try {
      const v = JSON.parse(raw);
      return (v && typeof v === 'object') ? v : null;
    } catch (e) {
      return null;
    }
  }

  function safeDestroyPeer(peer) {
    if (!peer) return;
    try {
      peer.__ssClosing = true;
      peer.destroy();
    } catch (e) {}
  }

  function userError(message, code) {
    const err = new Error(message);
    err.userMessage = message;
    if (code) err.code = code;
    return err;
  }

  function mapPeerError(err, forJoin) {
    const type = err && err.type;
    if (type === 'peer-unavailable') {
      return userError('そのルームコードは見つかりませんでした。ホストが同じページを開いてルームを作成しているか確認してください。', 'not_found');
    }
    if (type === 'browser-incompatible') {
      return userError('このブラウザはP2P対戦に対応していません。Chrome / Edge / Firefox / Safari の新しい版でお試しください。', 'unsupported');
    }
    if (type === 'unavailable-id') {
      return userError('ルームコードが重複しました。もう一度お試しください。', 'unavailable_id');
    }
    if (type === 'network' || type === 'server-error' || type === 'socket-error' || type === 'socket-closed' || type === 'ssl-unavailable') {
      return userError('待ち合わせサーバーに接続できませんでした。インターネットに接続しているか、同じWi-Fiにつないでいるか確認してください。', 'signal_failed');
    }
    if (type === 'webrtc') {
      return userError('相手と通信できませんでした。同じWi-Fiにつないでいるか、ルーターの端末間通信（AP分離）が許可されているか確認してください。', 'webrtc_failed');
    }
    if (forJoin) {
      return userError('ルームに接続できませんでした。ルームコードと通信環境を確認してください。', 'connect_failed');
    }
    return userError('P2P接続でエラーが発生しました。' + (type ? '（' + type + '）' : ''), 'p2p_error');
  }

  class P2PTransport {
    constructor(handlers) {
      this.handlers = handlers || {};
      this.peer = null;
      this.conn = null;
      this.role = null;
      this.room = null;
      this.open = false;
      this.rtt = 0;
      this._session = 0;
      this._host = null;
      this._guest = null;
      this._quick = null;
      this._quickInfo = null;
      this._pingTimer = null;
      this._lastRecvAt = 0;
      this._timeoutHandler = null;
    }

    /* ---------- 通知 ---------- */
    _state(s) {
      if (this.handlers.onState) this.handlers.onState(s);
    }
    _message(msg) {
      if (this.handlers.onMessage) {
        try { this.handlers.onMessage(msg); } catch (e) {
          if (root.console && console.error) console.error('[SS][P2P] onMessage error', e);
        }
      }
    }
    _url(u) {
      if (this.handlers.onUrl) this.handlers.onUrl(u);
    }
    _info(client, role) {
      return { name: client.name, charId: client.charId, ready: !!client.ready, role: role, items: client.items !== false };
    }

    /* ---------- 低レベル送受信 ---------- */
    _sendConn(conn, obj) {
      if (!conn) return false;
      try {
        if (conn.open === false) return false;
        conn.send(JSON.stringify(obj));
        return true;
      } catch (e) {
        return false;
      }
    }

    _handleInternal(msg, conn) {
      if (!msg || typeof msg !== 'object') return false;
      if (msg.__ss === 'ping') {
        this._sendConn(conn, { __ss: 'pong', t: msg.t });
        return true;
      }
      if (msg.__ss === 'pong') {
        const rtt = Math.max(0, nowMs() - Number(msg.t || 0));
        this.rtt = rtt;
        if (this.handlers.onRtt) this.handlers.onRtt(rtt);
        return true;
      }
      if (msg.__ss === 'quickRoom' || msg.__ss === 'quickAck' || msg.__ss === 'quickBusy') return true;
      return false;
    }

    _markRecv() {
      this._lastRecvAt = nowMs();
    }

    _startPing(token, onTimeout) {
      this._stopPing();
      this._lastRecvAt = nowMs();
      this._timeoutHandler = onTimeout || null;
      const self = this;
      const ping = function () {
        if (token !== self._session || !self._timeoutHandler) return;
        if (nowMs() - self._lastRecvAt > P2P_TIMEOUT_MS) {
          const cb = self._timeoutHandler;
          self._stopPing();
          if (cb) { try { cb(); } catch (e) {} }
          return;
        }
        if (self.conn && self.conn.open) self._sendConn(self.conn, { __ss: 'ping', t: nowMs() });
      };
      ping();
      this._pingTimer = setInterval(ping, PING_MS);
    }

    _stopPing() {
      if (this._pingTimer) { clearInterval(this._pingTimer); this._pingTimer = null; }
      this._timeoutHandler = null;
      this._lastRecvAt = 0;
    }

    /* ---------- セッション破棄 ---------- */
    _teardownQuick(q) {
      if (!q) return;
      q.canceled = true;
      clearTimeout(q.retryTimer);
      clearTimeout(q.handoffTimer);
      clearTimeout(q.waitTimer);
      clearTimeout(q.deadlineTimer);
      q.retryTimer = q.handoffTimer = q.waitTimer = q.deadlineTimer = null;
      if (q.roomPeer) { safeDestroyPeer(q.roomPeer); q.roomPeer = null; }
      if (q.handoffConn) { try { q.handoffConn.close(); } catch (e) {} q.handoffConn = null; }
      if (q.conn) { try { q.conn.close(); } catch (e) {} q.conn = null; }
      if (q.peer) { safeDestroyPeer(q.peer); q.peer = null; }
    }

    _resetAll() {
      const oldPeer = this.peer;
      const oldConn = this.conn;
      const oldQuick = this._quick;
      this._session++;
      this._stopPing();
      this.peer = null;
      this.conn = null;
      this.role = null;
      this.room = null;
      this.open = false;
      this.rtt = 0;
      this._host = null;
      this._guest = null;
      this._quick = null;
      this._quickInfo = null;
      if (oldConn) { try { oldConn.close(); } catch (e) {} }
      if (oldPeer) { safeDestroyPeer(oldPeer); }
      if (oldQuick) this._teardownQuick(oldQuick);
    }

    /* ---------- 共通: PeerJS の再接続 ---------- */
    _bindPeerSignaling(peer, token) {
      const self = this;
      peer.on('error', function (err) {
        if (token !== self._session) return;
        if (err && err.type === 'network') {
          try { peer.reconnect(); } catch (e) {}
          return;
        }
        if (root.console && console.warn) console.warn('[SS][P2P] peer error:', err);
      });
      peer.on('disconnected', function () {
        if (token !== self._session) return;
        if (!peer || peer.__ssClosing || peer.destroyed) return;
        try { peer.reconnect(); } catch (e) {}
      });
    }

    /* =====================================================
     *  ルーム作成（ホスト）
     * ===================================================== */
    createRoom(info) {
      if (!root.Peer) {
        return Promise.reject(userError('P2P通信ライブラリを読み込めませんでした。Ctrl + F5 で再読み込みしてください。', 'no_lib'));
      }
      this._resetAll();
      const token = this._session;
      const me = { name: cleanName(info && info.name), charId: cleanChar(info && info.charId), ready: false };
      this._state('connecting');
      const self = this;
      return new Promise(function (resolve, reject) {
        let attempts = 0;
        let settled = false;
        const attempt = function () {
          if (token !== self._session) return;
          if (attempts++ >= 6) {
            if (!settled) {
              settled = true;
              reject(userError('ルームを作成できませんでした。時間をおいてもう一度お試しください。', 'no_code'));
            }
            return;
          }
          const code = randomCode();
          let peer;
          try { peer = new root.Peer(PEER_PREFIX + code, PEER_OPTS); } catch (e) {
            if (!settled) { settled = true; reject(mapPeerError(e)); }
            return;
          }
          let opened = false;
          try { peer.on('open', function () {
            if (opened) return;
            opened = true;
            if (token !== self._session) { safeDestroyPeer(peer); return; }
            self._bindPeerSignaling(peer, token);
            self._setupHost(peer, code, me, token, false);
            if (!settled) {
              settled = true;
              resolve({ room: code, transport: 'p2p' });
            }
          }); } catch (e) {}
          peer.on('error', function (err) {
            if (token !== self._session) return;
            if (!opened && err && err.type === 'unavailable-id') {
              opened = true;
              safeDestroyPeer(peer);
              attempt();
              return;
            }
            if (!opened) {
              opened = true;
              safeDestroyPeer(peer);
              if (!settled) { settled = true; reject(mapPeerError(err)); }
            }
          });
        };
        attempt();
      });
    }

    _setupHost(peer, code, me, token, fromQuick) {
      this.peer = peer;
      this.conn = null;
      this.role = 'host';
      this.room = code;
      this.open = !fromQuick;
      this.rtt = 0;
      this._host = { code: code, me: me, peer: null, conn: null, fromQuick: !!fromQuick };
      if (!fromQuick) {
        this._state('open');
        this._url('p2p://' + code);
        this._message({
          type: 'joined', role: 'host', room: code, cid: 1,
          you: this._info(me, 'host'), peer: null
        });
      }
      const self = this;
      try {
        peer.on('connection', function (conn) {
          const host = self._host;
          if (token !== self._session || !host || host.code !== code) {
            try { conn.close(); } catch (e) {}
            return;
          }
          if (host.conn) {
            // すでに相手がいる（または参加処理中）なら満員として断る
            const rejectFull = function () {
              self._sendConn(conn, { type: 'error', code: 'full', message: 'そのルームは満員です。' });
              setTimeout(function () { try { conn.close(); } catch (e) {} }, 200);
            };
            try {
              if (conn.open) rejectFull();
              else conn.on('open', rejectFull);
            } catch (e) {}
            return;
          }
          self._acceptGuest(conn, token);
        });
      } catch (e) {}
    }

    _acceptGuest(conn, token) {
      const self = this;
      const host = this._host;
      if (!host) { try { conn.close(); } catch (e) {} return; }
      host.conn = conn;
      this.conn = conn;
      let joined = false;
      const joinTimer = setTimeout(function () {
        if (!joined && token === self._session) {
          try { conn.close(); } catch (e) {}
          if (host.conn === conn) { host.conn = null; if (self.conn === conn) self.conn = null; }
        }
      }, JOIN_TIMEOUT_MS);

      conn.on('data', function (raw) {
        if (token !== self._session) return;
        self._markRecv();
        const msg = parseJSON(raw);
        if (!msg) return;
        if (self._handleInternal(msg, conn)) return;

        if (!joined) {
          if (msg.type !== 'join') {
            if (msg.type === 'error') return;
            self._sendConn(conn, { type: 'error', code: 'bad_type', message: '参加メッセージが必要です。' });
            return;
          }
          clearTimeout(joinTimer);
          if (String(msg.room || '').toUpperCase() !== host.code) {
            self._sendConn(conn, { type: 'error', code: 'not_found', message: 'そのルームコードは見つかりませんでした。' });
            host.conn = null;
            if (self.conn === conn) self.conn = null;
            setTimeout(function () { try { conn.close(); } catch (e) {} }, 180);
            return;
          }
          joined = true;
          host.peer = { name: cleanName(msg.name), charId: cleanChar(msg.charId), ready: false };
          const guestInfo = self._info(host.peer, 'guest');
          const hostInfo = self._info(host.me, 'host');
          const fromQuick = !!host.fromQuick;
          host.fromQuick = false;
          self._sendConn(conn, {
            type: 'joined', role: 'guest', room: host.code, cid: 2,
            quick: fromQuick || undefined,
            you: guestInfo, peer: hostInfo
          });
          self.open = true;
          self._startPing(token, function () {
            if (token !== self._session) return;
            if (host.conn === conn) self._guestLeft(conn, token);
          });
          if (fromQuick) {
            self.rtt = 0;
            self._state('open');
            self._url('p2p://' + host.code);
            self._message({
              type: 'joined', role: 'host', room: host.code, cid: 1, quick: true,
              you: hostInfo, peer: guestInfo
            });
          } else {
            self._message({ type: 'peer', peer: guestInfo, room: host.code });
          }
          return;
        }

        // 参加後のメッセージ
        if (msg.type === 'lobby') {
          if (host.peer) {
            if ('name' in msg) host.peer.name = cleanName(msg.name);
            if ('charId' in msg) host.peer.charId = cleanChar(msg.charId);
            if ('ready' in msg) host.peer.ready = !!msg.ready;
            if ('items' in msg) host.peer.items = !!msg.items;
            const gi = self._info(host.peer, 'guest');
            self._sendConn(conn, { type: 'lobbyAck', you: gi });
            self._message({ type: 'lobby', peer: gi });
          }
        } else if (msg.type === 'in' || msg.type === 'input') {
          self._message(msg);
        } else if (msg.type === 'rematchReq') {
          self._message({ type: 'rematchReq', from: 'guest' });
        } else if (msg.type === 'leave') {
          self._guestLeft(conn, token);
        }
      });

      conn.on('close', function () {
        clearTimeout(joinTimer);
        if (token !== self._session) return;
        if (host.conn !== conn) return;
        if (joined) {
          self._guestLeft(conn, token);
        } else {
          host.conn = null;
          if (self.conn === conn) self.conn = null;
        }
      });
      conn.on('error', function () { try { conn.close(); } catch (e) {} });
    }

    /* ホスト側: ゲスト退出でルームを解散 */
    _guestLeft(conn, token) {
      if (token !== this._session) return;
      const host = this._host;
      if (!host || host.conn !== conn) return;
      host.conn = null;
      const hadPeer = !!host.peer;
      host.peer = null;
      if (this.conn === conn) this.conn = null;
      try { conn.close(); } catch (e) {}
      if (hadPeer) this._message({ type: 'peerLeft' });
      this._finishHost();
    }

    _finishHost() {
      const p = this.peer;
      this._session++;
      this._stopPing();
      this.peer = null;
      this.conn = null;
      this.role = null;
      this.room = null;
      this.open = false;
      this.rtt = 0;
      this._host = null;
      if (p) { safeDestroyPeer(p); }
      this._state('closed');
    }

    /* ホスト側: アプリからの送信をローカル処理してゲストへ中継 */
    _hostSend(obj) {
      const host = this._host;
      if (!host || !obj) return false;
      const t = obj.type;
      if (t === 'lobby') {
        if ('name' in obj) host.me.name = cleanName(obj.name);
        if ('charId' in obj) host.me.charId = cleanChar(obj.charId);
        if ('ready' in obj) host.me.ready = !!obj.ready;
        if ('items' in obj) host.me.items = !!obj.items;
        const hi = this._info(host.me, 'host');
        if (host.conn && host.conn.open) this._sendConn(host.conn, { type: 'lobby', peer: hi });
        this._message({ type: 'lobbyAck', you: hi });
        return true;
      }
      if (t === 'start') {
        const payload = {};
        for (const k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) payload[k] = obj[k];
        payload.type = 'start';
        payload.room = host.code;
        if (!(host.conn && host.conn.open)) return false;
        // 対戦開始後は準備OKをリセットしておく（再びロビーに戻ったとき用）
        host.me.ready = false;
        if (host.peer) host.peer.ready = false;
        return this._sendConn(host.conn, payload);
      }
      if (t === 'snap') {
        if (host.conn && host.conn.open) return this._sendConn(host.conn, obj);
        return false;
      }
      if (t === 'rematchReq') {
        if (host.conn && host.conn.open) return this._sendConn(host.conn, { type: 'rematchReq', from: 'host' });
        return false;
      }
      if (t === 'leave') {
        const conn = host.conn;
        const oldPeer = this.peer;
        this._message({ type: 'left' });
        this._session++;
        this._stopPing();
        this.peer = null;
        this.conn = null;
        this.role = null;
        this.room = null;
        this.open = false;
        this.rtt = 0;
        this._host = null;
        if (conn) {
          if (conn.open) { try { conn.send(JSON.stringify({ type: 'peerLeft' })); } catch (e) {} }
          setTimeout(function () { try { conn.close(); } catch (e) {} }, 140);
        }
        setTimeout(function () { if (oldPeer) { safeDestroyPeer(oldPeer); } }, 180);
        this._state('closed');
        return true;
      }
      return false;
    }

    /* =====================================================
     *  ルーム参加（ゲスト）
     * ===================================================== */
    joinRoom(code, info) {
      if (!root.Peer) {
        return Promise.reject(userError('P2P通信ライブラリを読み込めませんでした。Ctrl + F5 で再読み込みしてください。', 'no_lib'));
      }
      code = String(code == null ? '' : code).trim().toUpperCase();
      this._resetAll();
      const token = this._session;
      const clean = { name: cleanName(info && info.name), charId: cleanChar(info && info.charId) };
      this._state('connecting');
      return this._joinInternal(code, clean, token);
    }

    _joinInternal(code, info, token) {
      const self = this;
      return new Promise(function (resolve, reject) {
        let peer = null;
        let conn = null;
        let settled = false;
        let joined = false;
        let closedByUs = false;
        let peerLeftSeen = false;
        const timer = setTimeout(function () {
          if (!settled) failJoin(userError('接続がタイムアウトしました。ホストがルームを開いたままか確認してください。', 'timeout'));
        }, JOIN_TIMEOUT_MS);

        const destroyTemp = function () {
          try { if (conn) conn.close(); } catch (e) {}
          safeDestroyPeer(peer);
        };
        const failJoin = function (err) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          destroyTemp();
          if (token === self._session) {
            self._stopPing();
            self.peer = null;
            self.conn = null;
            self.role = null;
            self.room = null;
            self.open = false;
            self.rtt = 0;
            self._guest = null;
            self._session++;
            self._state('closed');
          }
          reject(err);
        };
        const joinedCleanup = function (notifyPeerLeft) {
          if (closedByUs) return;
          closedByUs = true;
          clearTimeout(timer);
          if (notifyPeerLeft) self._message({ type: 'peerLeft' });
          try { if (conn) conn.close(); } catch (e) {}
          safeDestroyPeer(peer);
          if (token === self._session) {
            self._stopPing();
            self.peer = null;
            self.conn = null;
            self.role = null;
            self.room = null;
            self.open = false;
            self.rtt = 0;
            self._guest = null;
            self._session++;
            self._state('closed');
          }
        };

        try { peer = new root.Peer(PEER_OPTS); } catch (e) { failJoin(mapPeerError(e, true)); return; }

        // 参加成立後の合図（ホスト切断など）に備える
        try { peer.on('error', function (err) {
          if (token !== self._session) return;
          if (!joined) { failJoin(mapPeerError(err, true)); return; }
          if (err && err.type === 'network') { try { peer.reconnect(); } catch (e) {} }
        }); } catch (e) {}
        try { peer.on('disconnected', function () {
          if (token !== self._session || closedByUs) return;
          if (!peer || peer.__ssClosing || peer.destroyed) return;
          try { peer.reconnect(); } catch (e) {}
        }); } catch (e) {}

        try { peer.on('open', function () {
          if (token !== self._session || settled) return;
          try {
            conn = peer.connect(PEER_PREFIX + code, { reliable: true });
          } catch (e) { failJoin(userError('ホストに接続できませんでした。', 'connect_failed')); return; }
          self.conn = conn;
          try { conn.on('open', function () {
            if (token !== self._session || settled) return;
            self._sendConn(conn, { type: 'join', room: code, name: info.name, charId: info.charId });
          }); } catch (e) {}
          try { conn.on('data', function (raw) {
            if (token !== self._session) return;
            self._markRecv();
            const msg = parseJSON(raw);
            if (!msg) return;
            if (self._handleInternal(msg, conn)) return;
            if (!joined) {
              if (msg.type === 'joined') {
                joined = true;
                settled = true;
                clearTimeout(timer);
                self.peer = peer;
                self.conn = conn;
                self.role = 'guest';
                self.room = code;
                self.open = true;
                self.rtt = 0;
                self._guest = { code: code, me: { name: info.name, charId: info.charId, ready: false } };
                self._startPing(token, function () {
                  if (token !== self._session || closedByUs) return;
                  joinedCleanup(true);
                });
                self._url('p2p://' + code);
                self._state('open');
                self._message(msg);
                resolve({ room: code, transport: 'p2p' });
                return;
              }
              if (msg.type === 'error') {
                if (settled) return;
                settled = true;
                closedByUs = true;
                clearTimeout(timer);
                destroyTemp();
                if (token === self._session) {
                  self.peer = null;
                  self.conn = null;
                  self.role = null;
                  self.room = null;
                  self.open = false;
                  self._guest = null;
                  self._session++;
                  self._state('closed');
                }
                self._message(msg);
                resolve({ error: true });
                return;
              }
              return;
            }
            if (msg.type === 'peerLeft') {
              peerLeftSeen = true;
              self._message(msg);
              joinedCleanup(false);
              return;
            }
            if (msg.type === 'joined') return;
            self._message(msg);
          }); } catch (e) {}
          try { conn.on('close', function () {
            if (token !== self._session) return;
            if (!joined) {
              if (!settled) failJoin(userError('ホストとの接続が切れました。もう一度お試しください。', 'connect_failed'));
              return;
            }
            if (closedByUs) return;
            joinedCleanup(!peerLeftSeen);
          }); } catch (e) {}
          try { conn.on('error', function () {}); } catch (e) {}
        }); } catch (e) {}
      });
    }

    /* ゲスト側: アプリからの送信 */
    _guestSend(obj) {
      const conn = this.conn;
      if (!conn || !conn.open) return false;
      if (!obj) return false;
      if (obj.type === 'leave') {
        const oldPeer = this.peer;
        const self = this;
        const ok = this._sendConn(conn, { type: 'leave' });
        this._session++;
        this._stopPing();
        this.peer = null;
        this.conn = null;
        this.role = null;
        this.room = null;
        this.open = false;
        this.rtt = 0;
        this._guest = null;
        setTimeout(function () { try { conn.close(); } catch (e) {} }, 120);
        setTimeout(function () { if (oldPeer) { safeDestroyPeer(oldPeer); } }, 160);
        this._state('closed');
        return ok || true;
      }
      return this._sendConn(conn, obj);
    }

    /* =====================================================
     *  クイックマッチ
     *  - 待ち合わせ用の固定 Peer ID を先に確保できた方が待つ
     *  - 相手が来たらルーム用 Peer を作り直し、直接対戦へ
     * ===================================================== */
    quickMatch(info) {
      if (!root.Peer) {
        return Promise.reject(userError('P2P通信ライブラリを読み込めませんでした。Ctrl + F5 で再読み込みしてください。', 'no_lib'));
      }
      this._resetAll();
      const token = this._session;
      const clean = { name: cleanName(info && info.name), charId: cleanChar(info && info.charId) };
      this._quickInfo = clean;
      this._quick = {
        token: token, mode: 'wait', peer: null, conn: null, handoffConn: null,
        roomPeer: null, roomCode: null, retryTimer: null, handoffTimer: null,
        waitTimer: null, deadlineTimer: null, canceled: false, info: clean
      };
      this._state('connecting');
      this._quickBeginWait(token);
      // 待機状態は即座に表示し、失敗は onMessage('error') で通知する
      return Promise.resolve({ started: true });
    }

    _quickBeginWait(token) {
      const self = this;
      const q = this._quick;
      if (!q || q.token !== token || q.canceled) return;
      if (nowMs() > q.deadline) {
        this._quickFail(token, userError('クイックマッチで相手が見つかりませんでした。時間をおいてもう一度お試しください。', 'quick_timeout'));
        return;
      }
      q.mode = 'wait';
      q.conn = null;
      q.handoffConn = null;
      let peer;
      try { peer = new root.Peer(QUICK_PEER_ID, PEER_OPTS); } catch (e) {
        this._quickFail(token, mapPeerError(e));
        return;
      }
      q.peer = peer;
      let opened = false;
      try { peer.on('open', function () {
        if (!self._quick || self._quick !== q || q.token !== token || q.canceled) {
          safeDestroyPeer(peer);
          return;
        }
        if (opened) return;
        opened = true;
        q.mode = 'waiting';
        q.peer = peer;
        if (!q.deadline) {
          q.deadline = nowMs() + QUICK_MAX_MS;
          q.deadlineTimer = setTimeout(function () {
            if (!self._quick || self._quick !== q) return;
            self._quickFail(token, userError('クイックマッチで相手が見つかりませんでした。時間をおいてもう一度お試しください。', 'quick_timeout'));
          }, QUICK_MAX_MS);
        }
        self._message({ type: 'queued', position: 1 });
        try { peer.on('connection', function (conn) { self._quickOnConn(conn, token); }); } catch (e) {}
      }); } catch (e) {}
      try { peer.on('error', function (err) {
        if (!self._quick || self._quick !== q || q.token !== token) return;
        if (!opened && err && err.type === 'unavailable-id') {
          opened = true;
          q.peer = null;
          safeDestroyPeer(peer);
          if (q.canceled) return;
          self._quickBeginConnect(token);
          return;
        }
        if (!opened) {
          opened = true;
          self._quickFail(token, mapPeerError(err));
          return;
        }
        if (err && err.type === 'network') { try { peer.reconnect(); } catch (e) {} }
      }); } catch (e) {}
      try { peer.on('disconnected', function () {
        if (!self._quick || self._quick !== q || q.token !== token || q.canceled) return;
        if (q.mode !== 'wait' && q.mode !== 'waiting') return;
        if (!peer || peer.__ssClosing || peer.destroyed) return;
        try { peer.reconnect(); } catch (e) {}
      }); } catch (e) {}
    }

    _quickBeginConnect(token) {
      const self = this;
      const q = this._quick;
      if (!q || q.token !== token || q.canceled) return;
      q.mode = 'connect';
      if (nowMs() > q.deadline) {
        this._quickFail(token, userError('クイックマッチで相手が見つかりませんでした。時間をおいてもう一度お試しください。', 'quick_timeout'));
        return;
      }
      let peer;
      try { peer = new root.Peer(PEER_OPTS); } catch (e) {
        this._quickFail(token, mapPeerError(e));
        return;
      }
      q.peer = peer;
      let opened = false;
      let conn = null;
      let finished = false;
      const cleanupTemp = function () {
        clearTimeout(q.waitTimer);
        q.waitTimer = null;
        if (conn) { try { conn.close(); } catch (e) {} conn = null; }
        if (q.peer === peer) q.peer = null;
        safeDestroyPeer(peer);
      };
      const retry = function (delay) {
        if (finished) return;
        finished = true;
        cleanupTemp();
        if (!self._quick || self._quick !== q || q.canceled) return;
        q.retryTimer = setTimeout(function () {
          if (!self._quick || self._quick !== q || q.canceled) return;
          if (nowMs() > q.deadline) {
            self._quickFail(token, userError('クイックマッチで相手が見つかりませんでした。時間をおいてもう一度お試しください。', 'quick_timeout'));
            return;
          }
          self._quickBeginWait(token);
        }, delay || QUICK_RETRY_MS);
      };
      try { peer.on('open', function () {
        if (finished || !self._quick || self._quick !== q || q.token !== token || q.canceled) return;
        if (opened) return;
        opened = true;
        try {
          conn = peer.connect(QUICK_PEER_ID, { reliable: true });
        } catch (e) { retry(QUICK_RETRY_MS); return; }
        q.conn = conn;
        try { conn.on('open', function () {
          if (finished) return;
          q.waitTimer = setTimeout(function () { retry(QUICK_RETRY_MS); }, QUICK_ROOM_TIMEOUT_MS);
        }); } catch (e) {}
        try { conn.on('data', function (raw) {
          if (finished) return;
          const msg = parseJSON(raw);
          if (!msg) return;
          if (msg.__ss === 'quickBusy') { retry(QUICK_RETRY_MS); return; }
          if (msg.__ss !== 'quickRoom' || !msg.room) return;
          if (!self._quick || self._quick !== q || q.token !== token || q.canceled) return;
          finished = true;
          clearTimeout(q.waitTimer);
          q.waitTimer = null;
          self._sendConn(conn, { __ss: 'quickAck' });
          const code = String(msg.room).trim().toUpperCase();
          const joinInfo = self._quickInfo || q.info;
          // 待ち合わせ用の一時 Peer を片付けてから、ルームへ参加する
          q.canceled = true;
          self._quick = null;
          self._quickInfo = null;
          clearTimeout(q.retryTimer);
          clearTimeout(q.handoffTimer);
          clearTimeout(q.waitTimer);
          clearTimeout(q.deadlineTimer);
          const oldPeer = peer;
          if (conn) { try { conn.close(); } catch (e) {} }
          setTimeout(function () { safeDestroyPeer(oldPeer); }, 80);
          self._resetAll();
          const token2 = self._session;
          self._state('connecting');
          self._joinInternal(code, joinInfo, token2).catch(function (err) {
            self._message({
              type: 'error', code: (err && err.code) || 'quick_failed',
              message: (err && err.userMessage) || 'クイックマッチの対戦準備に失敗しました。'
            });
            self._state('closed');
          });
        }); } catch (e) {}
        try { conn.on('close', function () { if (!finished) retry(QUICK_RETRY_MS); }); } catch (e) {}
        try { conn.on('error', function () {}); } catch (e) {}
      }); } catch (e) {}
      try { peer.on('error', function (err) {
        if (finished) return;
        if (!self._quick || self._quick !== q || q.token !== token || q.canceled) return;
        if (opened) {
          // 接続先がいない／切れた場合は待つ側に戻って再試行
          if (err && (err.type === 'peer-unavailable' || err.type === 'webrtc' || err.type === 'network')) {
            retry(QUICK_RETRY_MS);
            return;
          }
          retry(QUICK_RETRY_MS);
          return;
        }
        if (err && (err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error' || err.type === 'ssl-unavailable')) {
          self._quickFail(token, mapPeerError(err));
          return;
        }
        retry(QUICK_RETRY_MS);
      }); } catch (e) {}
    }

    _quickOnConn(conn, token) {
      const self = this;
      const q = this._quick;
      if (!q || q.token !== token || q.canceled || q.mode !== 'waiting') {
        const busy = function () {
          self._sendConn(conn, { __ss: 'quickBusy' });
          setTimeout(function () { try { conn.close(); } catch (e) {} }, 120);
        };
        try {
          if (conn.open) busy();
          else conn.on('open', busy);
        } catch (e) {}
        return;
      }
      q.mode = 'handoff';
      q.handoffConn = conn;
      let done = false;
      let abortHandoff = function () {
        if (done) return;
        done = true;
        clearTimeout(q.handoffTimer);
        q.handoffTimer = null;
        if (q.roomPeer) { safeDestroyPeer(q.roomPeer); q.roomPeer = null; }
        try { conn.close(); } catch (e) {}
        q.handoffConn = null;
        q.mode = 'waiting';
        if (self._quick === q && !q.canceled) self._message({ type: 'queued', position: 1 });
      };
      let finishHandoff = function () {
        if (done) return;
        if (!self._quick || self._quick !== q || q.token !== token || q.canceled) return;
        if (!q.roomPeer || !q.roomCode) return;
        done = true;
        clearTimeout(q.handoffTimer);
        q.handoffTimer = null;
        const roomPeer = q.roomPeer;
        const code = q.roomCode;
        const me = self._quickInfo || q.info;
        const oldPeer = q.peer;
        const oldConn = q.handoffConn;
        q.roomPeer = null;
        q.peer = null;
        q.handoffConn = null;
        q.canceled = true;
        self._quick = null;
        clearTimeout(q.deadlineTimer);
        clearTimeout(q.retryTimer);
        if (oldConn) { try { oldConn.close(); } catch (e) {} }
        if (oldPeer) { safeDestroyPeer(oldPeer); }
        self._setupHost(roomPeer, code, me, token, true);
      };
      try { conn.on('data', function (raw) {
        if (done) return;
        const msg = parseJSON(raw);
        if (msg && msg.__ss === 'quickAck') finishHandoff();
      }); } catch (e) {}
      try { conn.on('close', function () {
        if (done) return;
        // ルーム Peer の作成前に切れた場合は待機へ戻る
        abortHandoff();
      }); } catch (e) {}
      try { conn.on('open', function () {
        if (done) return;
        self._createRoomPeerForQuick(q.info, token, function (roomPeer, code) {
          if (done || !self._quick || self._quick !== q || q.canceled) {
            safeDestroyPeer(roomPeer);
            return;
          }
          q.roomPeer = roomPeer;
          q.roomCode = code;
          self._sendConn(conn, { __ss: 'quickRoom', room: code });
          clearTimeout(q.handoffTimer);
          q.handoffTimer = setTimeout(function () {
            if (done) return;
            if (!self._quick || self._quick !== q || q.canceled) return;
            abortHandoff();
          }, QUICK_HANDOFF_TIMEOUT_MS);
        }, function (err) {
          if (done) return;
          done = true;
          self._quickFail(token, err);
        });
      }); } catch (e) {}
    }

    _createRoomPeerForQuick(me, token, onReady, onError) {
      const self = this;
      let attempts = 0;
      const attempt = function () {
        if (token !== self._session) return;
        if (attempts++ >= 6) { onError(userError('ルームを作成できませんでした。', 'no_code')); return; }
        const code = randomCode();
        let peer;
        try { peer = new root.Peer(PEER_PREFIX + code, PEER_OPTS); } catch (e) { onError(mapPeerError(e)); return; }
        let opened = false;
        try { peer.on('open', function () {
          if (opened) return;
          opened = true;
          if (token !== self._session) { safeDestroyPeer(peer); return; }
          self._bindPeerSignaling(peer, token);
          onReady(peer, code);
        }); } catch (e) {}
        try { peer.on('error', function (err) {
          if (token !== self._session) return;
          if (!opened && err && err.type === 'unavailable-id') {
            opened = true;
            safeDestroyPeer(peer);
            attempt();
            return;
          }
          if (!opened) {
            opened = true;
            safeDestroyPeer(peer);
            onError(mapPeerError(err));
          }
        }); } catch (e) {}
      };
      attempt();
    }

    _quickFail(token, err) {
      const q = this._quick;
      if (q && q.token === token) {
        this._quick = null;
        this._quickInfo = null;
        this._teardownQuick(q);
        if (token === this._session) this._session++;
        this._stopPing();
        this.peer = null;
        this.conn = null;
        this.role = null;
        this.room = null;
        this.open = false;
        this.rtt = 0;
        this._state('closed');
      }
      this._message({
        type: 'error', code: (err && err.code) || 'p2p_error',
        message: (err && err.userMessage) || 'クイックマッチに失敗しました。'
      });
    }

    cancelQuick() {
      const q = this._quick;
      if (!q) return;
      this._quick = null;
      this._quickInfo = null;
      const token = q.token;
      this._teardownQuick(q);
      if (token === this._session) {
        this._session++;
        this._stopPing();
        this.peer = null;
        this.conn = null;
        this.role = null;
        this.room = null;
        this.open = false;
        this.rtt = 0;
        this._state('closed');
      }
      this._message({ type: 'quickCanceled' });
    }

    /* =====================================================
     *  アプリから見た共通インターフェース
     * ===================================================== */
    isQuickActive() { return !!this._quick; }

    isOpen() {
      if (this._quick) return false;
      return !!this.open;
    }

    send(obj) {
      if (!obj) return false;
      if (obj.type === 'cancelQuick') { this.cancelQuick(); return true; }
      if (this._quick) return false;
      if (this.role === 'host') return this._hostSend(obj);
      if (this.role === 'guest') return this._guestSend(obj);
      return false;
    }

    close(manual) {
      const q = this.isQuickActive();
      const had = !!(this.peer || this.conn || this._quick || this.role);
      this._resetAll();
      if (manual !== false) {
        // 画面側は既に離脱処理済みなので通知しない
        if (q) this._message({ type: 'quickCanceled' });
        if (had) this._state('closed');
      } else {
        if (this.role || q) this._state('closed');
      }
    }
  }

  SS.P2PTransport = P2PTransport;
})(typeof window !== 'undefined' ? window : globalThis);
