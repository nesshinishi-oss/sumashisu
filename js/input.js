/* =========================================================
 *  スマッシュシスターズ — input.js
 *  キーボード／タッチ入力
 *  A:左移動 D:右移動 S:ジャンプ J:攻撃 K:攻撃 L:復帰技
 * ========================================================= */
(function (root) {
  'use strict';
  const SS = root.SS || (root.SS = {});
  const KEYMAP = {
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
    KeyS: 'jump', ArrowUp: 'jump',
    ArrowDown: 'down',
    ShiftLeft: 'down', ShiftRight: 'down',
    KeyJ: 'j', KeyK: 'k', KeyL: 'l'
  };

  function isTyping(e) {
    const t = e.target;
    if (!t) return false;
    const tag = (t.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
  }

  class InputManager {
    constructor() {
      this.held = { left: false, right: false, jump: false, down: false, j: false, k: false, l: false };
      this.pressed = { jump: false, j: false, k: false, l: false };
      this.enabled = true;
      this.onKey = null;
      this._down = (e) => this.handleDown(e);
      this._up = (e) => this.handleUp(e);
      this._blur = () => this.clear();
      root.addEventListener('keydown', this._down, { passive: false });
      root.addEventListener('keyup', this._up, { passive: false });
      root.addEventListener('blur', this._blur);
    }

    handleDown(e) {
      if (this.onKey) this.onKey(e);
      if (isTyping(e)) return;
      const k = KEYMAP[e.code];
      if (!k) return;
      if (this.enabled) e.preventDefault();
      if (!this.enabled) return;
      if (!e.repeat) {
        this.held[k] = true;
        if (k !== 'left' && k !== 'right') this.pressed[k] = true;
      }
    }

    handleUp(e) {
      if (isTyping(e)) return;
      const k = KEYMAP[e.code];
      if (!k) return;
      this.held[k] = false;
    }

    setVirtual(key, down) {
      if (key === 'left' || key === 'right') {
        this.held[key] = !!down;
      } else {
        if (down && !this.held[key]) this.pressed[key] = true;
        this.held[key] = !!down;
      }
    }

    clear() {
      for (const k in this.held) this.held[k] = false;
      for (const k in this.pressed) this.pressed[k] = false;
    }

    // 1ティック分の入力を取り出す（押した瞬間のフラグは消費される）
    getState() {
      const s = {
        left: this.held.left, right: this.held.right,
        jump: this.held.jump, jumpP: this.pressed.jump,
        down: this.held.down,
        j: this.held.j, jP: this.pressed.j,
        k: this.held.k, kP: this.pressed.k,
        l: this.held.l, lP: this.pressed.l
      };
      s.dir = (s.right ? 1 : 0) - (s.left ? 1 : 0);
      this.pressed.jump = false; this.pressed.j = false; this.pressed.k = false; this.pressed.l = false;
      return s;
    }
  }

  SS.InputManager = InputManager;
  SS.KEYMAP = KEYMAP;
})(typeof window !== 'undefined' ? window : globalThis);
