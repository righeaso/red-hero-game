// main.js — 紅髮少年橫版動作（第二階段）：測試關卡美化 + 史萊姆 + 木劍。
// 架構沿用骨架：kaplayCtx 建 context、controls 虛擬輸入層、player 實體工廠、
// 場景內 setGravity + 靜態 body 平台。
// 美術紀律：不使用原公主遊戲的任何素材（公主/背景/敵人/圖磚/字型皆不用）。
// 場景全部程式繪製：天空漸層帶、遠山雪峰、近丘、雲、樹木灌木、
// 草皮＋泥土分層地面（斑點/石塊）、木棧板平台、精緻終點旗。
// 角色圖集是 Xiao 的紅髮少年幀（hero-sheet，見下方說明），原幀未改。
// 手感：config.js 的 PHYSICS 一字未動（土狼 0.08s、預輸入 0.067s、可變跳高）。

import { k } from "./kaplayCtx.js";
import { GAME_W, GAME_H, LEVEL_W, PHYSICS, CAMERA } from "./config.js";
import { bindKeyboard, bindTouchButtons, resetInput } from "./controls.js";
import { makePlayer } from "./player.js";
import { makeSlime } from "./slime.js";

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

// --- 關卡幾何（與第一階段完全相同，碰撞邊界不動） -------------------------
const GROUND_Y = 624;
const SPAWN = k.vec2(140, 520);

const SOLIDS = [
  // 地面兩段（中間一道 112px 溝）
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

// 史萊姆配置：groundY = 腳下平面頂面 y；巡邏範圍不超出所在平面。
const SLIMES = [
  { x: 620, groundY: GROUND_Y, minX: 470, maxX: 780, speed: 55, palette: 0, dir: 1 },
  { x: 1400, groundY: GROUND_Y, minX: 1230, maxX: 1560, speed: 65, palette: 1, dir: -1 },
  { x: 1500, groundY: 432, minX: 1445, maxX: 1555, speed: 45, palette: 2, dir: 1 }, // 平台上
  { x: 2200, groundY: GROUND_Y, minX: 2060, maxX: 2360, speed: 60, palette: 3, dir: -1 },
];

// 確定性偽隨機（同種子同結果，避免每次載入裝飾亂跳）。
function mulberry32(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const lerp = (a, b, t) => Math.round(a + (b - a) * t);

// Kaplay 3001.0.19 沒有 ellipse 元件：用 circle(1) + 非等比 scale 自製橢圓。
const ellipse = (w, h) => [k.circle(1), k.scale(k.vec2(w / 2, h / 2))];

// --- 地面 / 平台 -----------------------------------------------------------
function addSolid({ x, y, w, h, kind }) {
  // 碰撞本體（不可見，與第一階段同邊界）
  k.add([
    k.rect(w, h), k.pos(x, y), k.anchor("topleft"), k.opacity(0),
    k.area(), k.body({ isStatic: true }), k.z(0),
  ]);
  if (kind === "ground") addGroundVisual(x, y, w, h);
  else addPlatformVisual(x, y, w, h);
}

function addGroundVisual(x, y, w, h) {
  const rnd = mulberry32(Math.floor(x) * 31 + w);
  // 泥土層：4 條橫帶，越深越暗
  const dirt = [[146, 108, 74], [133, 96, 64], [118, 84, 55], [100, 70, 45]];
  const dirtTop = y + 16;
  const bandH = (y + h - dirtTop) / dirt.length;
  dirt.forEach((c, i) => {
    k.add([k.rect(w, bandH + 1), k.pos(x, dirtTop + i * bandH), k.anchor("topleft"), k.color(...c), k.z(1)]);
  });
  // 泥土斑點（深/淺小圓點）
  const n = Math.floor(w / 34);
  for (let i = 0; i < n; i++) {
    const dx = x + 10 + rnd() * (w - 20);
    const dy = dirtTop + 8 + rnd() * (h - 30);
    const dark = rnd() > 0.45;
    k.add([
      k.circle(1.8 + rnd() * 2.6), k.pos(dx, dy), k.anchor("center"),
      k.color(...(dark ? [84, 58, 36] : [168, 132, 92])), k.opacity(0.55), k.z(2),
    ]);
  }
  // 石塊（灰橢圓 + 高光）
  for (let sx = x + 70 + rnd() * 60; sx < x + w - 50; sx += 150 + rnd() * 90) {
    const sy = dirtTop + 16 + rnd() * (h - 42);
    k.add([...ellipse(17, 10), k.pos(sx, sy), k.anchor("center"), k.color(148, 146, 140), k.z(2)]);
    k.add([...ellipse(8, 4), k.pos(sx - 3, sy - 2), k.anchor("center"), k.color(178, 176, 168), k.z(2)]);
  }
  // 草皮層：主體 + 亮面頂線 + 底部暗邊（邊界一眼可辨）
  k.add([k.rect(w, 17), k.pos(x, y), k.anchor("topleft"), k.color(94, 172, 82), k.z(2)]);
  k.add([k.rect(w, 5), k.pos(x, y), k.anchor("topleft"), k.color(134, 205, 108), k.z(2)]);
  k.add([k.rect(w, 4), k.pos(x, y + 14), k.anchor("topleft"), k.color(66, 138, 60), k.z(2)]);
  // 草葉（小矩形斜立在草皮頂）
  for (let gx = x + 8; gx < x + w - 6; gx += 20 + rnd() * 14) {
    const tall = 7 + rnd() * 6;
    k.add([
      k.rect(3, tall), k.pos(gx, y + 2), k.anchor("bot"), k.rotate(rnd() * 26 - 13),
      k.color(...(rnd() > 0.5 ? [110, 190, 92] : [80, 155, 70])), k.z(3),
    ]);
  }
  // 小花（白/黃點花）
  for (let fx = x + 90 + rnd() * 80; fx < x + w - 40; fx += 170 + rnd() * 120) {
    const fc = rnd() > 0.5 ? [255, 255, 255] : [255, 224, 110];
    k.add([k.circle(3.2), k.pos(fx, y + 9), k.anchor("center"), k.color(...fc), k.z(3)]);
    k.add([k.circle(1.4), k.pos(fx, y + 9), k.anchor("center"), k.color(240, 170, 60), k.z(3)]);
  }
}

function addPlatformVisual(x, y, w, h) {
  // 底下軟陰影
  k.add([k.rect(w - 6, 6), k.pos(x + 5, y + h + 2), k.anchor("topleft"), k.color(40, 60, 50), k.opacity(0.18), k.z(1)]);
  // 支撐腳 + 斜撐
  const post = (px) => k.add([k.rect(9, 17), k.pos(px, y + h - 1), k.anchor("topleft"), k.color(110, 74, 42), k.z(1)]);
  post(x + 12); post(x + w - 21);
  k.add([k.rect(30, 6), k.pos(x + 24, y + h + 7), k.anchor("center"), k.rotate(38), k.color(110, 74, 42), k.z(1)]);
  k.add([k.rect(30, 6), k.pos(x + w - 24, y + h + 7), k.anchor("center"), k.rotate(-38), k.color(110, 74, 42), k.z(1)]);
  // 木板本體 + 亮面台面 + 暗底邊
  k.add([k.rect(w, 15), k.pos(x, y + 3), k.anchor("topleft"), k.color(156, 110, 66), k.z(2)]);
  k.add([k.rect(w, 6), k.pos(x, y), k.anchor("topleft"), k.color(203, 156, 100), k.z(2)]);
  k.add([k.rect(w, 3), k.pos(x, y + 15), k.anchor("topleft"), k.color(110, 74, 42), k.z(2)]);
  // 板縫（垂直暗線）
  for (let sx = x + 28; sx < x + w - 8; sx += 30) {
    k.add([k.rect(2, 13), k.pos(sx, y + 4), k.anchor("topleft"), k.color(110, 74, 42), k.opacity(0.55), k.z(2)]);
  }
  // 木紋（淺色細線，確定性位置）
  const rnd = mulberry32(Math.floor(x) * 17 + w);
  for (let i = 0; i < 4; i++) {
    const gw = 22 + rnd() * 40;
    k.add([
      k.rect(gw, 2), k.pos(x + 8 + rnd() * (w - gw - 16), y + 8 + rnd() * 6),
      k.anchor("topleft"), k.color(190, 142, 92), k.opacity(0.5), k.z(2),
    ]);
  }
  // 螺栓
  for (const bx of [x + 9, x + w - 9]) {
    k.add([k.circle(2.6), k.pos(bx, y + 10), k.anchor("center"), k.color(74, 52, 32), k.z(3)]);
  }
}

// --- 背景裝飾 ---------------------------------------------------------------
function addBackground() {
  // 天空漸層：10 條橫帶由深藍漸到地平線淺藍
  const top = [96, 158, 236], bot = [199, 228, 252];
  for (let i = 0; i < 10; i++) {
    k.add([
      k.rect(LEVEL_W + 200, GAME_H / 10 + 1), k.pos(-100, i * (GAME_H / 10)), k.anchor("topleft"),
      k.color(lerp(top[0], bot[0], i / 9), lerp(top[1], bot[1], i / 9), lerp(top[2], bot[2], i / 9)),
      k.z(-20),
    ]);
  }
  // 太陽（光暈 + 本體 + 高光）
  k.add([k.circle(74), k.pos(1080, 104), k.anchor("center"), k.color(255, 224, 120), k.opacity(0.25), k.z(-19)]);
  k.add([k.circle(54), k.pos(1080, 104), k.anchor("center"), k.color(255, 218, 100), k.opacity(0.4), k.z(-19)]);
  k.add([k.circle(42), k.pos(1080, 104), k.anchor("center"), k.color(255, 213, 84), k.z(-19)]);
  k.add([k.circle(13), k.pos(1066, 90), k.anchor("center"), k.color(255, 236, 160), k.z(-19)]);
  // 遠山雪峰（三角 + 雪冠）
  const peaks = [[-60, 250, 215], [330, 190, 175], [760, 285, 235], [1240, 205, 180], [1620, 265, 220], [2080, 195, 170], [2380, 250, 205]];
  for (const [px, pw, ph] of peaks) {
    k.add([
      k.polygon([k.vec2(0, 0), k.vec2(pw / 2, -ph), k.vec2(pw, 0)]),
      k.pos(px, GROUND_Y), k.anchor("botleft"), k.color(163, 193, 231), k.z(-18),
    ]);
    k.add([
      k.polygon([k.vec2(pw / 2 - 26, -ph + 42), k.vec2(pw / 2, -ph), k.vec2(pw / 2 + 26, -ph + 42), k.vec2(pw / 2 + 10, -ph + 30), k.vec2(pw / 2, -ph + 40), k.vec2(pw / 2 - 10, -ph + 30)]),
      k.pos(px, GROUND_Y), k.anchor("botleft"), k.color(245, 250, 255), k.z(-18),
    ]);
  }
  // 近丘（分層橢圓，藍綠 → 草綠）
  for (const [hx, hy, hw, hh, c] of [
    [220, 668, 980, 330, [172, 208, 226]], [1180, 678, 1080, 300, [172, 208, 226]], [2180, 668, 1000, 320, [172, 208, 226]],
    [480, 694, 760, 235, [141, 196, 172]], [1560, 700, 820, 215, [141, 196, 172]], [2480, 694, 720, 230, [141, 196, 172]],
  ]) {
    k.add([...ellipse(hw, hh), k.pos(hx, hy), k.anchor("center"), k.color(...c), k.z(-16)]);
  }
  // 雲（橢圓簇 + 底部淡影）
  const cloud = (cx, cy, s) => {
    k.add([...ellipse(120 * s, 30 * s), k.pos(cx, cy + 12 * s), k.anchor("center"), k.color(190, 214, 240), k.opacity(0.7), k.z(-15)]);
    for (const [ox, oy, ow, oh] of [[-38, 2, 74, 34], [0, -8, 92, 44], [42, 3, 70, 32]]) {
      k.add([...ellipse(ow * s, oh * s), k.pos(cx + ox * s, cy + oy * s), k.anchor("center"), k.color(255, 255, 255), k.opacity(0.95), k.z(-15)]);
    }
  };
  cloud(280, 104, 1); cloud(720, 66, 0.7); cloud(1420, 118, 1.1); cloud(1980, 74, 0.8); cloud(2420, 148, 0.9);
}

function addTree(x, s, fruit) {
  // 樹幹（底部被地面遮住一截）+ 樹冠三團 + 高光 + 果子
  k.add([k.rect(13 * s, 74 * s), k.pos(x, GROUND_Y + 4), k.anchor("bot"), k.color(116, 80, 50), k.z(-2)]);
  k.add([k.rect(5 * s, 30 * s), k.pos(x + 10 * s, GROUND_Y - 34 * s), k.anchor("bot"), k.rotate(32), k.color(116, 80, 50), k.z(-2)]);
  const cy = GROUND_Y - 78 * s;
  for (const [ox, oy, r, c] of [
    [0, 0, 40, [86, 160, 84]], [-30, 14, 29, [74, 146, 74]], [30, 14, 29, [98, 172, 92]], [0, -24, 30, [104, 180, 98]],
  ]) {
    k.add([k.circle(r * s), k.pos(x + ox * s, cy + oy * s), k.anchor("center"), k.color(...c), k.z(-2)]);
  }
  k.add([...ellipse(26 * s, 12 * s), k.pos(x - 12 * s, cy - 16 * s), k.anchor("center"), k.rotate(-16), k.color(150, 205, 138), k.opacity(0.8), k.z(-2)]);
  if (fruit) {
    for (const [ox, oy] of [[-18, 6], [14, 20], [24, -8]]) {
      k.add([k.circle(4.5 * s), k.pos(x + ox * s, cy + oy * s), k.anchor("center"), k.color(232, 84, 74), k.z(-1)]);
    }
  }
}

function addBush(x, s) {
  for (const [ox, oy, r, c] of [[0, 0, 17, [88, 164, 86]], [-15, 5, 12, [76, 150, 78]], [15, 5, 12, [100, 176, 96]]]) {
    k.add([k.circle(r * s), k.pos(x + ox * s, GROUND_Y - 8 * s + oy * s), k.anchor("center"), k.color(...c), k.z(-1)]);
  }
}

function addForegroundDecor() {
  addTree(64, 1.0, true);
  addTree(706, 0.85, false);
  addTree(1196, 1.05, true);
  addTree(1888, 0.9, false);
  addTree(2268, 0.8, true);
  for (const [bx, bs] of [[268, 1], [520, 0.8], [1076, 0.9], [1640, 1], [2018, 0.85], [2408, 0.75]]) addBush(bx, bs);
}

// --- 終點旗（精緻版） --------------------------------------------------------
function addGoal() {
  // 旗座石 + 桿身（深淺雙色）+ 金球 + 波浪旗（3 片階梯切片 + 圓紋）+ 閃光點
  k.add([...ellipse(44, 13), k.pos(GOAL_X + 4, GROUND_Y - 2), k.anchor("center"), k.color(150, 148, 142), k.z(2)]);
  k.add([...ellipse(24, 8), k.pos(GOAL_X + 4, GROUND_Y - 5), k.anchor("center"), k.color(172, 170, 162), k.z(2)]);
  k.add([k.rect(5, 152), k.pos(GOAL_X, GROUND_Y - 152), k.anchor("topleft"), k.color(70, 70, 84), k.z(3)]);
  k.add([k.rect(2, 152), k.pos(GOAL_X, GROUND_Y - 152), k.anchor("topleft"), k.color(120, 120, 138), k.z(3)]);
  k.add([k.circle(9), k.pos(GOAL_X + 3, GROUND_Y - 160), k.anchor("center"), k.color(255, 205, 70), k.z(3)]);
  k.add([k.circle(3), k.pos(GOAL_X, GROUND_Y - 163), k.anchor("center"), k.color(255, 240, 180), k.z(3)]);
  const flagCols = [[224, 62, 62], [214, 52, 52], [204, 44, 44]];
  [[0, 36, 0], [19, 31, 3], [38, 25, 7]].forEach(([ox, fh, oy], i) => {
    k.add([k.rect(19, fh), k.pos(GOAL_X + 5 + ox, GROUND_Y - 150 + oy), k.anchor("topleft"), k.color(...flagCols[i]), k.z(3)]);
  });
  k.add([k.circle(6), k.pos(GOAL_X + 17, GROUND_Y - 132), k.anchor("center"), k.color(255, 255, 255), k.opacity(0.9), k.z(3)]);
  for (const [sx, sy] of [[-16, -128], [70, -108], [64, -152]]) {
    k.add([k.circle(2.6), k.pos(GOAL_X + sx, GROUND_Y + sy), k.anchor("center"), k.color(255, 226, 110), k.z(3)]);
  }
  // 感應區（無形，與第一階段相同）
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

  addBackground();
  addForegroundDecor();
  for (const s of SOLIDS) addSolid(s);
  addGoal();

  const player = makePlayer(SPAWN);
  const slimes = SLIMES.map((cfg) => makeSlime(cfg));
  let won = false;
  let hp = 3;
  let kills = 0;

  // HUD：左上說明面板 + 右上愛心
  k.add([k.rect(852, 66), k.pos(10, 8), k.anchor("topleft"), k.color(255, 255, 255), k.opacity(0.45), k.fixed(), k.z(19)]);
  k.add([
    k.text("紅髮少年・第二階段", { size: 26 }),
    k.pos(18, 14), k.fixed(), k.z(20), k.color(k.rgb(30, 40, 60)),
  ]);
  k.add([
    k.text("←→ 或 A/D 移動・空白鍵跳躍（按住跳更高）・J 木劍・踩或砍史萊姆・走到紅旗終點", { size: 17 }),
    k.pos(18, 48), k.fixed(), k.z(20), k.color(k.rgb(30, 40, 60)),
  ]);
  k.add([k.rect(168, 56), k.pos(GAME_W - 178, 8), k.anchor("topleft"), k.color(255, 255, 255), k.opacity(0.45), k.fixed(), k.z(19)]);
  const heartsText = k.add([
    k.text("♥♥♥", { size: 32 }),
    k.pos(GAME_W - 24, 18), k.anchor("topright"), k.fixed(), k.z(20), k.color(k.rgb(226, 59, 84)),
  ]);
  const updateHearts = () => {
    heartsText.text = "♥".repeat(Math.max(0, hp)) + "♡".repeat(Math.max(0, 3 - hp));
  };
  updateHearts();

  const winText = k.add([
    k.text("GOAL！抵達終點", { size: 54 }),
    k.pos(GAME_W / 2, 180), k.anchor("center"), k.fixed(), k.z(30),
    k.color(k.rgb(200, 40, 40)), k.opacity(0),
  ]);

  player.onCollide("goal", () => {
    if (won) return;
    won = true;
    winText.opacity = 1;
  });

  const respawn = () => {
    player.pos = SPAWN.clone();
    player.vel = k.vec2(0, 0);
    player.vx = 0;
    player.grantInvincible(1.5);
  };

  // 史萊姆互動：踩 → 消滅 + 小彈跳；側碰 → 扣心 + 擊退無敵。
  // 踩的判定不能只看 vel.y：Kaplay 在 onCollide 派發前已把落地速度歸零（實測）。
  // 改看幾何：玩家腳底（pos.y+62）不低於史萊姆頂面（pos.y-44）+10px 容差 = 從上方來；
  // 站在同地面側撞時腳底在地面線（624），遠低於史萊姆頂面，自然分得開。
  player.onCollide("slime", (slime) => {
    if (slime.dying) return;
    const playerBottom = player.pos.y + 62;
    const slimeTop = slime.pos.y - 44;
    const stomping = player.vel.y > 150 || playerBottom <= slimeTop + 10;
    if (stomping) {
      slime.die();
      kills++;
      player.bounce(540);
      return;
    }
    const dir = player.pos.x < slime.pos.x ? -1 : 1;
    if (player.hurt(dir)) {
      hp--;
      updateHearts();
      if (hp <= 0) {
        hp = 3;
        updateHearts();
        respawn();
      }
    }
  });

  // 木劍命中判定（每幀用玩家劍弧盒掃史萊姆中心）。
  k.onUpdate(() => {
    const box = player.attackBox();
    if (!box) return;
    for (const slime of slimes) {
      if (slime.dying) continue;
      const cx = slime.pos.x;
      const cy = slime.pos.y - 22;
      if (cx > box.x - 8 && cx < box.x + box.w + 8 && cy > box.y && cy < box.y + box.h) {
        slime.die();
        kills++;
      }
    }
  });

  // 掉出世界（溝底/邊界）→ 回出生點（不扣心，與第一階段相同）
  player.onUpdate(() => {
    if (player.pos.y > GAME_H + 140) respawn();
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
    slimes,
    setPos: (x, y) => {
      player.pos = k.vec2(x, y);
      player.vel = k.vec2(0, 0);
      player.vx = 0;
    },
    state: () => ({
      x: Math.round(player.pos.x),
      y: Math.round(player.pos.y),
      vx: Math.round(player.vx),
      vy: Math.round(player.vel.y),
      grounded: player.isGrounded(),
      anim: player.curAnim(),
      facing: player.facing,
      attackT: +player.attackT.toFixed(3),
      hurtT: +player.hurtT.toFixed(3),
      hp,
      kills,
      slimeAlive: slimes.filter((s) => !s.dying).length,
      slimes: slimes.map((s) => ({ x: Math.round(s.pos.x), y: Math.round(s.pos.y), facing: s.facing, dying: s.dying })),
      won,
    }),
  };
  window.__heroReady = true;
});

k.go("game");
