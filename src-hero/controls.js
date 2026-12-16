// controls.js — 虛擬輸入層，幾乎逐字沿用骨架 src/controls.js。
// 把「玩家意圖」和「怎麼觸發的」（鍵盤 / 螢幕觸控按鈕）分開，玩家實體只讀 getInput()。
// - left / right / jumpHeld：按住旗標
// - jump：邊緣旗標，按下瞬間設 true，由 consumeJump() 取走（按住不會連跳）

import { k } from "./kaplayCtx.js";

const input = {
  left: false,
  right: false,
  jump: false,     // 邊緣旗標，玩家每幀 consume
  jumpHeld: false, // 按住旗標 — 驅動可變跳高
  attack: false,   // 邊緣旗標（第二階段木劍），玩家每幀 consume
};

/** 即時輸入物件（玩家每幀讀取）。 */
export function getInput() {
  return input;
}

/** 每按一次回傳一次 true，之後清除跳躍邊緣旗標。 */
export function consumeJump() {
  if (input.jump) {
    input.jump = false;
    return true;
  }
  return false;
}

/** 每按一次回傳一次 true，之後清除攻擊邊緣旗標。 */
export function consumeAttack() {
  if (input.attack) {
    input.attack = false;
    return true;
  }
  return false;
}

// --- 鍵盤（場景作用域：在 k.scene() 內呼叫，換場景時 Kaplay 自動拆綁） -----------
export function bindKeyboard() {
  k.onKeyDown("left", () => (input.left = true));
  k.onKeyDown("right", () => (input.right = true));
  k.onKeyRelease("left", () => (input.left = false));
  k.onKeyRelease("right", () => (input.right = false));
  // 方向鍵上 / 空白鍵跳躍；A/D 也能左右移（順手加上，骨架只有方向鍵）。
  k.onKeyDown("a", () => (input.left = true));
  k.onKeyDown("d", () => (input.right = true));
  k.onKeyRelease("a", () => (input.left = false));
  k.onKeyRelease("d", () => (input.right = false));
  k.onKeyPress(["space", "up", "w"], () => (input.jump = true));
  k.onKeyDown(["space", "up", "w"], () => (input.jumpHeld = true));
  k.onKeyRelease(["space", "up", "w"], () => (input.jumpHeld = false));
  // 木劍攻擊：J 鍵（第二階段）。
  k.onKeyPress("j", () => (input.attack = true));
}

// --- 手機 DOM 按鈕（沿用骨架寫法：pointer + touch 雙路、多點觸控可同時作用） -----
let touchBound = false;

export function bindTouchButtons() {
  if (touchBound) return;
  const left = document.getElementById("btn-left");
  const right = document.getElementById("btn-right");
  const jump = document.getElementById("btn-jump");
  const sword = document.getElementById("btn-sword");
  if (!left || !right || !jump) return;
  touchBound = true;

  const hold = (el, set) => {
    const down = (e) => {
      e.preventDefault();
      set(true);
      el.classList.add("is-active");
    };
    const up = (e) => {
      e.preventDefault();
      set(false);
      el.classList.remove("is-active");
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
    el.addEventListener("touchstart", down, { passive: false });
    el.addEventListener("touchend", up, { passive: false });
    el.addEventListener("touchcancel", up, { passive: false });
  };

  hold(left, (v) => (input.left = v));
  hold(right, (v) => (input.right = v));

  const jumpDown = (e) => {
    e.preventDefault();
    input.jump = true;
    input.jumpHeld = true;
    jump.classList.add("is-active");
  };
  const jumpUp = (e) => {
    e.preventDefault();
    input.jumpHeld = false;
    jump.classList.remove("is-active");
  };
  jump.addEventListener("pointerdown", jumpDown);
  jump.addEventListener("pointerup", jumpUp);
  jump.addEventListener("pointercancel", jumpUp);
  jump.addEventListener("pointerleave", jumpUp);
  jump.addEventListener("touchstart", jumpDown, { passive: false });
  jump.addEventListener("touchend", jumpUp, { passive: false });
  jump.addEventListener("touchcancel", jumpUp, { passive: false });

  // 木劍鈕（第二階段；舊頁面沒有此鈕時自動略過）。
  if (sword) {
    const swordDown = (e) => {
      e.preventDefault();
      input.attack = true;
      sword.classList.add("is-active");
    };
    const swordUp = (e) => {
      e.preventDefault();
      sword.classList.remove("is-active");
    };
    sword.addEventListener("pointerdown", swordDown);
    sword.addEventListener("pointerup", swordUp);
    sword.addEventListener("pointercancel", swordUp);
    sword.addEventListener("pointerleave", swordUp);
    sword.addEventListener("touchstart", swordDown, { passive: false });
    sword.addEventListener("touchend", swordUp, { passive: false });
    sword.addEventListener("touchcancel", swordUp, { passive: false });
  }
}

/** 離開遊戲時清除所有按住狀態，避免方向黏到下一場景。 */
export function resetInput() {
  input.left = false;
  input.right = false;
  input.jump = false;
  input.jumpHeld = false;
  input.attack = false;
}
