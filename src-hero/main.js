// main.js — 紅髮少年橫版動作（第一階段）：一個測試關卡。
// 架構沿用骨架：kaplayCtx 建 context、controls 虛擬輸入層、player 實體工廠、
// 場景內 setGravity + 靜態 body 平台。地面/平台/背景全是程式自繪色塊，
// 不使用原遊戲的任何美術素材；角色圖集是 Xiao 的紅髮少年幀（見 hero-sheet 說明）。

import { k } from "./kaplayCtx.js";
import { GAME_W, GAME_H, LEVEL_W, PHYSICS, CAMERA } from "./config.js";
import { bindKeyboard, bindTouchButtons, resetInput } from "./controls.js";
import { makePlayer } from "./player.js";

// --- 角色圖集 -------------------------------------------------------------
// hero-assets/hero-sheet.png：11×4 格，每格 187×260。
// 格序：0–30 待機（idle-frames 31 幀）、31–43 跑動（run-frames 13 幀）。
// 跑動 speed 18 fps ≈ 每幀 0.055s（先前調過的可用值）；待機 12 fps 呼吸感。
k.loadSprite("hero", "hero-assets/hero-sheet.png", {
  sliceX: 11,
  sliceY: 4,
  anims: {
    idle: { from: 0, to: 30, speed: 12, loop: true },
    run: { from: 31, to: 43, speed: 18, loop: true },
    jump: 36, // 跑動幀借用：上升姿勢
    fall: 39, // 跑動幀借用：下落姿勢
    skid: 31, // 跑動首幀借用：煞車姿勢
    land: 2,  // 待機幀借用：落地微蹲
  },
});

// --- 關卡幾何（世界座標，y 向下；地面頂面 y=624） ---------------------------
const GROUND_Y = 624;
const SPAWN = k.vec2(140, 520);

const SOLIDS = [
  // 地面兩段（中間一道 112px 溝，跑跳距離綽綽有餘：全速跳約可飛 240px）
  { x: -50, y: GROUND_Y, w: 950, h: 96, kind: "ground" },        // -50 … 900
  { x: 1012, y: GROUND_Y, w: LEVEL_W + 50 - 1012, h: 96, kind: "ground" },
  // 平台階梯（每階上升 ≤119px < 跳躍最高點 ≈148px，保證跳得上）
  { x: 330, y: 505, w: 180, h: 20, kind: "plat" },
  { x: 590, y: 408, w: 160, h: 20, kind: "plat" },
  { x: 1130, y: 520, w: 170, h: 20, kind: "plat" },
  { x: 1420, y: 432, w: 160, h: 20, kind: "plat" },
  { x: 1700, y: 344, w: 160, h: 20, kind: "plat" },
  { x: 2050, y: 452, w: 180, h: 20, kind: "plat" },
  { x: 2300, y: 368, w: 160, h: 20, kind: "plat" },
];

const GOAL_X = 2480; // 終點旗位置（第二段地面上）

const COLORS = {
  groundBody: k.rgb(84, 96, 120),
  groundTop: k.rgb(96, 168, 92),
  platBody: k.rgb(146, 112, 78),
  platTop: k.rgb(196, 154, 102),
  hill: k.rgb(148, 186, 226),
  hillFar: k.rgb(178, 205, 238),
  cloud: k.rgb(255, 255, 255),
  sun: k.rgb(255, 214, 90),
  pole: k.rgb(60, 60, 70),
  flag: k.rgb(224, 62, 62),
};

function addSolid({ x, y, w, h, kind }) {
  const body = kind === "ground" ? COLORS.groundBody : COLORS.platBody;
  const top = kind === "ground" ? COLORS.groundTop : COLORS.platTop;
  k.add([
    k.rect(w, h),
    k.pos(x, y),
    k.anchor("topleft"),
    k.color(body),
    k.area(),
    k.body({ isStatic: true }),
    k.z(0),
  ]);
  // 頂面亮色唇邊（純裝飾，無碰撞）
  k.add([k.rect(w, kind === "ground" ? 12 : 6), k.pos(x, y), k.anchor("topleft"), k.color(top), k.z(1)]);
}

function addDecor() {
  // 遠山（大色塊，z 最低）
  for (const [x, y, w, h, c] of [
    [-100, 380, 700, 244, COLORS.hillFar],
    [800, 420, 760, 204, COLORS.hillFar],
    [1750, 390, 800, 234, COLORS.hillFar],
    [300, 460, 620, 164, COLORS.hill],
    [1300, 470, 680, 154, COLORS.hill],
    [2150, 460, 620, 164, COLORS.hill],
  ]) {
    k.add([k.rect(w, h), k.pos(x, y), k.anchor("topleft"), k.color(c), k.z(-3)]);
  }
  // 太陽 + 雲（幾何形）
  k.add([k.circle(46), k.pos(1050, 110), k.anchor("center"), k.color(COLORS.sun), k.z(-2)]);
  for (const [x, y, s] of [[260, 110, 1], [700, 70, 0.7], [1500, 120, 1.1], [2050, 80, 0.8], [2450, 150, 0.9]]) {
    k.add([k.rect(120 * s, 30 * s), k.pos(x, y), k.anchor("center"), k.color(COLORS.cloud), k.opacity(0.9), k.z(-2)]);
    k.add([k.rect(70 * s, 24 * s), k.pos(x, y - 24 * s), k.anchor("center"), k.color(COLORS.cloud), k.opacity(0.9), k.z(-2)]);
  }
}

function addGoal() {
  // 旗桿 + 旗幟 + 桿頭金球（全是幾何色塊）
  k.add([k.rect(8, 150), k.pos(GOAL_X, GROUND_Y - 150), k.anchor("topleft"), k.color(COLORS.pole), k.z(2)]);
  k.add([k.rect(56, 34), k.pos(GOAL_X + 8, GROUND_Y - 146), k.anchor("topleft"), k.color(COLORS.flag), k.z(2)]);
  k.add([k.circle(8), k.pos(GOAL_X + 4, GROUND_Y - 156), k.anchor("center"), k.color(COLORS.sun), k.z(2)]);
  // 感應區（無形）
  return k.add([
    k.rect(90, 170),
    k.pos(GOAL_X - 30, GROUND_Y - 170),
    k.anchor("topleft"),
    k.opacity(0),
    k.area(),
    "goal",
  ]);
}

// --- 場景 -------------------------------------------------------------------
k.scene("game", () => {
  resetInput();
  bindKeyboard();
  bindTouchButtons();
  k.setGravity(PHYSICS.GRAVITY);

  addDecor();
  for (const s of SOLIDS) addSolid(s);
  addGoal();

  const player = makePlayer(SPAWN);
  let won = false;

  // HUD（固定在畫面上，不隨鏡頭移動）
  k.add([
    k.text("紅髮少年・測試關卡", { size: 26 }),
    k.pos(18, 14),
    k.fixed(),
    k.z(20),
    k.color(k.rgb(30, 40, 60)),
  ]);
  k.add([
    k.text("←→ 或 A/D 移動・空白鍵跳躍（按住跳更高）・走到紅旗終點", { size: 19 }),
    k.pos(18, 48),
    k.fixed(),
    k.z(20),
    k.color(k.rgb(30, 40, 60)),
  ]);
  const winText = k.add([
    k.text("GOAL！抵達終點", { size: 54 }),
    k.pos(GAME_W / 2, 180),
    k.anchor("center"),
    k.fixed(),
    k.z(30),
    k.color(k.rgb(200, 40, 40)),
    k.opacity(0),
  ]);

  player.onCollide("goal", () => {
    if (won) return;
    won = true;
    winText.opacity = 1;
  });

  // 掉出世界（溝底/邊界）→ 回出生點
  player.onUpdate(() => {
    if (player.pos.y > GAME_H + 140) {
      player.pos = SPAWN.clone();
      player.vel = k.vec2(0, 0);
      player.vx = 0;
    }
  });

  // 鏡頭：跟隨 + 朝向面方向（沿用骨架 CAMERA 寫法）
  let camX = GAME_W / 2;
  k.onUpdate(() => {
    const target = Math.min(
      Math.max(player.pos.x + player.facing * CAMERA.LOOKAHEAD, GAME_W / 2),
      LEVEL_W - GAME_W / 2,
    );
    camX += (target - camX) * (1 - Math.exp(-k.dt() * CAMERA.EASE));
    k.setCamPos(camX, GAME_H / 2);
  });

  // 無頭驗證用的測試掛鉤（不影響玩法）
  window.__hero = {
    player,
    state: () => ({
      x: Math.round(player.pos.x),
      y: Math.round(player.pos.y),
      vx: Math.round(player.vx),
      grounded: player.isGrounded(),
      anim: player.curAnim(),
      won,
    }),
  };
  window.__heroReady = true;
});

k.go("game");
