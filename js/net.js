/* =========================================================
 *  スマッシュシスターズ — net.js
 *  オンライン対戦用クライアント（同じWi-Fi内のブラウザP2P専用）
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const LEGACY_SERVER_KEY = 'ss_ws_server';

  class Net {
    constructor(handlers) {
      this.handlers = handlers || {};
      this.state = 'closed';
      this.rtt = 0;
      this.url = null;
      this._p2p = null;
      // 以前のバージョンで保存された接続先サーバー設定は使わないので消す
      try {
        if (root.localStorage) root.localStorage.removeItem(LEGACY_SERVER_KEY);
      } catch (e) {}
    }

    _transport() {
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

    isP2P() { return true; }

    createRoom(info) {
      info = info || {};
      this.rtt = 0; this.url = null;
      return this._transport().createRoom({ name: info.name, charId: info.charId });
    }

    joinRoom(code, info) {
      info = info || {};
      this.rtt = 0; this.url = null;
      return this._transport().joinRoom(code, { name: info.name, charId: info.charId });
    }

    quickMatch(info) {
      info = info || {};
      this.rtt = 0; this.url = null;
      return this._transport().quickMatch({ name: info.name, charId: info.charId });
    }

    cancelQuick() {
      if (this._p2p) this._p2p.cancelQuick();
    }

    send(obj) {
      return !!(this._p2p && this._p2p.send(obj));
    }

    isOpen() {
      return !!(this._p2p && this._p2p.isOpen());
    }

    close(manual) {
      this.state = 'closed';
      if (this._p2p) this._p2p.close(manual);
    }
  }

  SS.Net = Net;
})(typeof window !== 'undefined' ? window : globalThis);
