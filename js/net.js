/* =========================================================
 *  スマッシュシスターズ — net.js
 *  オンライン対戦用 WebSocket クライアント
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});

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
    }

    defaultUrl() {
      try {
        const loc = root.location;
        if (loc && (loc.protocol === 'http:' || loc.protocol === 'https:')) {
          return (loc.protocol === 'https:' ? 'wss://' : 'ws://') + loc.host + '/ws';
        }
      } catch (e) {}
      return 'ws://localhost:8000/ws';
    }

    connect(url) {
      if (this.ws && this.ws.readyState === 1) return Promise.resolve();
      if (this._connectPromise) return this._connectPromise;
      url = url || this.url || this.defaultUrl();
      this.url = url;
      this._manualClose = false;
      const self = this;
      this.state = 'connecting';
      if (this.handlers.onState) this.handlers.onState('connecting');
      this._connectPromise = new Promise(function (resolve, reject) {
        let settled = false;
        let ws;
        try { ws = new WebSocket(url); } catch (e) { self.state = 'closed'; self._connectPromise = null; reject(e); return; }
        self.ws = ws;
        const timeout = setTimeout(function () {
          if (!settled) {
            settled = true;
            try { ws.close(); } catch (e) {}
            self.state = 'closed'; self._connectPromise = null;
            reject(new Error('timeout'));
          }
        }, 6000);
        ws.onopen = function () {
          clearTimeout(timeout);
          if (ws !== self.ws) return;
          self.state = 'open';
          if (!settled) { settled = true; self._connectPromise = null; resolve(); }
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
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            self.state = 'closed'; self._connectPromise = null;
            reject(new Error('connect_failed'));
          }
        };
        ws.onclose = function () {
          clearTimeout(timeout);
          if (ws !== self.ws) return;
          const wasOpen = self.state === 'open';
          self.state = 'closed';
          self._stopPing();
          self._connectPromise = null;
          if (!settled) { settled = true; reject(new Error('closed')); }
          if (self.handlers.onState) self.handlers.onState('closed');
          if (wasOpen && !self._manualClose && self.handlers.onClose) self.handlers.onClose();
        };
      });
      return this._connectPromise;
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
      if (!this.ws || this.ws.readyState !== 1) return false;
      try {
        this.ws.send(JSON.stringify(obj));
        return true;
      } catch (e) { return false; }
    }

    isOpen() { return !!(this.ws && this.ws.readyState === 1); }

    close(manual) {
      this._manualClose = manual !== false;
      this._stopPing();
      if (this.ws) {
        try { this.ws.close(); } catch (e) {}
      }
      this.ws = null;
      this.state = 'closed';
      this._connectPromise = null;
    }
  }

  SS.Net = Net;
})(typeof window !== 'undefined' ? window : globalThis);
