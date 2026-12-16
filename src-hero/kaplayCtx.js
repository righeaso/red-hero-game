// kaplayCtx.js — 建立唯一的 Kaplay context。
// 改編自骨架 src/kaplayCtx.js：同樣的初始化方式（vendored Kaplay 3001.0.19、
// 1280×720 letterbox、global:false、touchToMouse、手機 pixelDensity 1）。
// 差異：不載入骨架的 pixel 字型（那是原遊戲的美術資產），文字用瀏覽器預設字型；
// 背景色改成本作的天空藍。

import kaplay from "../vendor/kaplay-3001.0.19.mjs";
import { GAME_W, GAME_H } from "./config.js";

export const coarsePointer =
  typeof window !== "undefined" &&
  (window.matchMedia?.("(pointer: coarse)")?.matches ||
    (typeof navigator !== "undefined" && (navigator.maxTouchPoints || 0) > 0));

export const k = kaplay({
  width: GAME_W,
  height: GAME_H,
  letterbox: true,
  stretch: true,
  background: [135, 180, 235], // 天空藍（程式自訂，非原遊戲素材）
  canvas: document.querySelector("#game"),
  global: false,
  touchToMouse: true,
  pixelDensity: coarsePointer ? 1 : Math.min(window.devicePixelRatio || 1, 2),
  crisp: true,
});
