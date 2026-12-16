// config.js — 紅髮少年版的調校常數。
// PHYSICS 直接沿用骨架（src/config.js）的數值，只改兩個寬容視窗，理由寫在行內：
// 骨架原值 COYOTE_TIME / JUMP_BUFFER 都是 0.1s（60fps 下約 6 幀）；
// 對照 Celeste Classic 的公開逐幀拆解（土狼時間約 4–5 幀、跳躍預輸入約 4 幀），
// 這裡收緊到 0.08s（≈4.8 幀）與 0.067s（≈4 幀），更貼近那組被驗證過的手感參數。

export const GAME_W = 1280;
export const GAME_H = 720;

// 關卡總寬度（世界座標）；高度就是 GAME_H。
export const LEVEL_W = 2640;

export const PHYSICS = {
  GRAVITY: 1800,    // 向下加速度 (px/s²) — 沿用骨架
  RUN_SPEED: 320,   // 水平跑速 (px/s) — 沿用骨架
  ACCEL_TIME: 0.06, // 起跑/煞停的微加速時間 (s) — 沿用骨架
  SKID_MIN: 200,    // 反向時 |vx| 超過此值 → 播 skid 動畫 — 沿用骨架
  JUMP_FORCE: 730,  // 跳躍初速 (px/s)，跳躍最高點 ≈ 730²/(2·1800) ≈ 148px — 沿用骨架
  JUMP_CUT: 0.45,   // 放開跳鍵且仍在上升時，vel.y 乘此值（可變跳高）— 沿用骨架
  FALL_MULT: 1.6,   // 下落時額外重力倍率（上升慢、下落快的不對稱弧線）— 沿用骨架
  COYOTE_TIME: 0.08,  // 土狼時間 ≈ 4.8 幀 @60fps（骨架原值 0.1）
  JUMP_BUFFER: 0.067, // 跳躍預輸入 ≈ 4 幀 @60fps（骨架原值 0.1）
};

// 鏡頭：朝面向方向前看 + 指數緩動（沿用骨架 src/config.js 的 CAMERA）。
export const CAMERA = {
  LOOKAHEAD: 90, // px
  EASE: 4,       // 1 - exp(-dt * EASE)
};
