/* =========================================================
 *  スマッシュシスターズ — net.js
 *  オンライン対戦用 WebSocket クライアント
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const WS_PATH = '/ws';
  const CONNECT_TIMEOUT_MS = 4500;
  const SERVER_STORAGE_KEY = 'ss_ws_server';

  /* 入力されたサーバー表記を WebSocket URL に正規化する
   * 例: "192.168.1.10:8000" / "http://host:8000" / "wss://host/ws" */
  function normalizeServerUrl(raw) {
    let v = String(raw == null ? '' : raw).trim();
    if (!v) return '';
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(v)) {
      let secure = false;
      try { secure = !!(root.location && root.location.protocol === 'https:'); } catch (e) {}
      v = (secure ? 'wss://' : 'ws://') + v;
    }
    v = v.replace(/^http:\/\//i, 'ws://').replace(/^https:\/\//i, 'wss://');
    try {
      const u = new URL(v);
      if (!u.pathname || u.pathname === '/') u.pathname = WS_PATH;
      return u.href;
    } catch (e) {
      return v;
    }
  }

  class Net {
    constructor(handlers) {
      this.handlers = handlers || {};
      this.ws = null;
      this.state = 'closed';
      this.rtt = 0;
      this.url = null;
      this._pingTimer = null;
      this._connectPromise = null;
      this._manualClose = false;
      this._connectToken = 0;
      this._abortConnect = null;
      this._serverOverride = '';
      this._p2p = null;
      this._mode = 'ws';
      this._loadServerOverride();
    }

    _loadServerOverride() {
      try {
        const saved = root.localStorage && root.localStorage.getItem(SERVER_STORAGE_KEY);
        if (saved) this._serverOverride = normalizeServerUrl(saved);
      } catch (e) {}
      try {
        const loc = root.location;
        const m = loc && /[?&](?:server|ws)=([^&#]+)/.exec(loc.search || '');
        if (m) {
          let raw = m[1];
          try { raw = decodeURIComponent(raw.replace(/\+/g, ' ')); } catch (e) {}
          this._serverOverride = normalizeServerUrl(raw);
          try { if (root.localStorage) root.localStorage.setItem(SERVER_STORAGE_KEY, raw.trim()); } catch (e) {}
        }
      } catch (e) {}
    }

    setServer(raw) {
      const clean = String(raw == null ? '' : raw).trim();
      this._serverOverride = normalizeServerUrl(clean);
      try {
        if (root.localStorage) {
          if (clean) root.localStorage.setItem(SERVER_STORAGE_KEY, clean);
          else root.localStorage.removeItem(SERVER_STORAGE_KEY);
        }
      } catch (e) {}
      if (!this.isOpen()) { this.url = null; this._connectToken++; }
    }

    getServerUrl() { return this._serverOverride || ''; }

    /* 接続先サーバーの指定がなければ、サーバー不要のブラウザP2Pを使う */
    isP2P() { return !this._serverOverride; }

    _ensureP2P() {
      if (!this._p2p) {
        const self = this;
        this._p2p = new SS.P2PTransport({
          onState: function (s) {
            self.state = s;
            if (self.handlers.onState) self.handlers.onState(s);
          },
          onMessage: function (msg) {
            if (self.handlers.onMessage) self.handlers.onMessage(msg);
          },
          onRtt: function (rtt) {
            self.rtt = rtt;
            if (self.handlers.onRtt) self.handlers.onRtt(rtt);
          },
          onUrl: function (u) { self.url = u; }
        });
      }
      return this._p2p;
    }

    _abortWS() {
      this._connectToken++;
      this._stopPing();
      if (this._abortConnect) {
        const abort = this._abortConnect;
        this._abortConnect = null;
        try { abort('closed'); } catch (e) {}
      }
      this._connectPromise = null;
      if (this.ws) {
        const ws = this.ws;
        this.ws = null;
        try { ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null; } catch (e) {}
        try { ws.close(); } catch (e) {}
      }
    }

    _switchToP2P() {
      if (this._mode !== 'p2p') {
        this._abortWS();
        this._mode = 'p2p';
      }
      return this._ensureP2P();
    }

    _switchToWS() {
      this._mode = 'ws';
      if (this._p2p) {
        const p = this._p2p;
        this._p2p = null;
        p.close(true);
      }
      this.state = 'closed';
    }

    /* オンライン操作の入口（P2P / server.py を自動で切り替える） */
    createRoom(info) {
      info = info || {};
      if (this.isP2P()) {
        const p2p = this._switchToP2P();
        this.rtt = 0; this.url = null;
        return p2p.createRoom({ name: info.name, charId: info.charId });
      }
      this._switchToWS();
      const self = this;
      return this.connect().then(function () {
        if (!self.send({ type: 'create', name: info.name, charId: info.charId })) {
          throw new Error('send_failed');
        }
        return { transport: 'ws' };
      });
    }

    joinRoom(code, info) {
      info = info || {};
      if (this.isP2P()) {
        const p2p = this._switchToP2P();
        this.rtt = 0; this.url = null;
        return p2p.joinRoom(code, { name: info.name, charId: info.charId });
      }
      this._switchToWS();
      const self = this;
      return this.connect().then(function () {
        if (!self.send({ type: 'join', room: code, name: info.name, charId: info.charId })) {
          throw new Error('send_failed');
        }
        return { transport: 'ws' };
      });
    }

    quickMatch(info) {
      info = info || {};
      if (this.isP2P()) {
        const p2p = this._switchToP2P();
        this.rtt = 0; this.url = null;
        return p2p.quickMatch({ name: info.name, charId: info.charId });
      }
      this._switchToWS();
      const self = this;
      return this.connect().then(function () {
        if (!self.send({ type: 'quick', name: info.name, charId: info.charId })) {
          throw new Error('send_failed');
        }
        return { transport: 'ws' };
      });
    }

    cancelQuick() {
      if (this._mode === 'p2p' && this._p2p) { this._p2p.cancelQuick(); return; }
      if (this.ws && this.ws.readyState === 1) this.send({ type: 'cancelQuick' });
    }

    /* 接続を試す URL の候補を優先順に返す。
     * ・明示指定 (?server= / 設定欄) があればそれだけを使う
     * ・同じ配信元に /ws があれば最優先
     * ・別の静的サーバー（Live Server 等）や file:// で開いていても
     *   同じマシンの server.py (既定ポート 8000) に繋げるようフォールバックする */
    candidateUrls() {
      const list = [];
      const add = function (u) { if (u && list.indexOf(u) < 0) list.push(u); };
      let explicit = this._serverOverride || '';
      if (!explicit) {
        try { explicit = root.localStorage ? (root.localStorage.getItem(SERVER_STORAGE_KEY) || '') : ''; } catch (e) {}
        explicit = normalizeServerUrl(explicit);
      }
      if (explicit) {
        add(explicit);
        return list;
      }
      let loc = null;
      try { loc = root.location; } catch (e) {}
      if (loc && (loc.protocol === 'http:' || loc.protocol === 'https:')) {
        const wsProto = loc.protocol === 'https:' ? 'wss://' : 'ws://';
        add(wsProto + loc.host + WS_PATH);
        if (loc.protocol === 'http:' && loc.hostname && loc.port !== '8000') {
          add('ws://' + loc.hostname + ':8000' + WS_PATH);
        }
      }
      add('ws://localhost:8000' + WS_PATH);
      add('ws://127.0.0.1:8000' + WS_PATH);
      return list;
    }

    defaultUrl() {
      const list = this.candidateUrls();
      return list[0] || ('ws://localhost:8000' + WS_PATH);
    }

    connect(url) {
      if (this.isOpen()) return Promise.resolve();
      if (this._connectPromise) return this._connectPromise;

      let candidates;
      if (url) {
        candidates = [normalizeServerUrl(url)];
      } else {
        candidates = this.candidateUrls();
        // 直前に成功した接続先があれば最優先で試す
        const prev = this.url ? normalizeServerUrl(this.url) : '';
        if (prev) {
          const at = candidates.indexOf(prev);
          if (at > 0) { candidates.splice(at, 1); candidates.unshift(prev); }
          else if (at < 0 && !this._serverOverride) candidates.unshift(prev);
        }
      }
      candidates = candidates.filter(function (u, i, a) { return !!u && a.indexOf(u) === i; });
      if (!candidates.length) candidates = ['ws://localhost:8000' + WS_PATH];

      const self = this;
      const token = ++this._connectToken;
      this._manualClose = false;
      this.state = 'connecting';
      if (this.handlers.onState) this.handlers.onState('connecting');

      let settledSync = false;
      let idx = 0;
      let lastError = 'connect_failed';
      let finished = false;

      const failAll = function (reason) {
        lastError = reason || lastError;
        if (finished) return;
        finished = true;
        settledSync = true;
        self._abortConnect = null;
        self._connectPromise = null;
        self._stopPing();
        self.state = 'closed';
        self.ws = null;
        if (self.handlers.onState) self.handlers.onState('closed');
        rejectOuter(new Error(lastError));
      };

      let resolveOuter, rejectOuter;
      const promise = new Promise(function (resolve, reject) {
        resolveOuter = resolve;
        rejectOuter = reject;

        const tryNext = function () {
          if (finished) return;
          if (token !== self._connectToken) { failAll('canceled'); return; }
          if (idx >= candidates.length) { failAll(lastError); return; }
          const target = candidates[idx++];
          let attemptSettled = false;
          let ws;
          try { ws = new WebSocket(target); } catch (e) { lastError = 'invalid_url'; tryNext(); return; }
          self.ws = ws;

          const failAttempt = function (reason) {
            if (attemptSettled) return;
            attemptSettled = true;
            lastError = reason || lastError;
            clearTimeout(timeout);
            if (self.ws === ws) self.ws = null;
            try { ws.close(); } catch (e) {}
            tryNext();
          };

          const timeout = setTimeout(function () { failAttempt('timeout'); }, CONNECT_TIMEOUT_MS);

          ws.onopen = function () {
            if (attemptSettled || token !== self._connectToken || self.ws !== ws) {
              try { ws.close(); } catch (e) {}
              return;
            }
            attemptSettled = true;
            clearTimeout(timeout);
            self.url = target;
            self.state = 'open';
            self._abortConnect = null;
            self._connectPromise = null;
            finished = true;
            resolveOuter();
            if (self.handlers.onUrl) self.handlers.onUrl(target);
            if (self.handlers.onState) self.handlers.onState('open');
            self._startPing();
          };
          ws.onmessage = function (ev) {
            if (ws !== self.ws) return;
            let msg;
            try { msg = JSON.parse(ev.data); } catch (e) { return; }
            if (msg && msg.type === 'pong') {
              if (msg.t != null) self.rtt = Math.max(0, Date.now() - msg.t);
              if (self.handlers.onRtt) self.handlers.onRtt(self.rtt);
              return;
            }
            if (self.handlers.onMessage) self.handlers.onMessage(msg);
          };
          ws.onerror = function () {
            if (!attemptSettled) failAttempt('connect_failed');
          };
          ws.onclose = function () {
            if (ws !== self.ws) return;
            clearTimeout(timeout);
            if (!attemptSettled) { failAttempt(lastError); return; }
            const wasOpen = self.state === 'open';
            self.state = 'closed';
            self._stopPing();
            self.ws = null;
            self._connectPromise = null;
            if (self.handlers.onState) self.handlers.onState('closed');
            if (wasOpen && !self._manualClose && self.handlers.onClose) self.handlers.onClose();
          };
        };

        self._abortConnect = function (reason) {
          if (finished) return;
          finished = true;
          const ws = self.ws;
          self.ws = null;
          if (ws) {
            try { ws.onclose = null; ws.close(); } catch (e) {}
          }
          self._abortConnect = null;
          self._connectPromise = null;
          self.state = 'closed';
          rejectOuter(new Error(reason || 'canceled'));
        };

        tryNext();
      });

      this._connectPromise = settledSync ? null : promise;
      return promise;
    }

    _startPing() {
      this._stopPing();
      const self = this;
      const ping = function () {
        if (self.ws && self.ws.readyState === 1) self.send({ type: 'ping', t: Date.now() });
      };
      ping();
      this._pingTimer = setInterval(ping, 2000);
    }

    _stopPing() {
      if (this._pingTimer) { clearInterval(this._pingTimer); this._pingTimer = null; }
    }

    send(obj) {
      if (this._mode === 'p2p') return !!(this._p2p && this._p2p.send(obj));
      if (!this.ws || this.ws.readyState !== 1) return false;
      try {
        this.ws.send(JSON.stringify(obj));
        return true;
      } catch (e) { return false; }
    }

    isOpen() {
      if (this._mode === 'p2p') return !!(this._p2p && this._p2p.isOpen());
      return !!(this.ws && this.ws.readyState === 1);
    }

    close(manual) {
      this._manualClose = manual !== false;
      this._stopPing();
      this._connectToken++;
      if (this._abortConnect) {
        const abort = this._abortConnect;
        this._abortConnect = null;
        try { abort('closed'); } catch (e) {}
      }
      if (this.ws) {
        try { this.ws.close(); } catch (e) {}
      }
      this.ws = null;
      this.state = 'closed';
      this._connectPromise = null;
      if (this._p2p) this._p2p.close(manual);
    }
  }

  SS.Net = Net;
})(typeof window !== 'undefined' ? window : globalThis);
