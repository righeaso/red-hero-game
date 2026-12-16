// player.js — 紅髮少年玩家實體。
// 改編自骨架 src/entities/player.js：移動/跳躍的物理與手感邏輯（微加速、土狼時間、
// 跳躍預輸入、可變跳高、下落加重、落地/起跳 squash & stretch、動畫狀態機）
// 幾乎原樣保留；拿掉的是與原遊戲綁定的部分：音效（sfx）、塵土粒子（juice）、
// 服裝 skin 圖層。精靈改用 Xiao 的紅髮少年圖集（hero-assets/hero-sheet.png）。

import { k } from "./kaplayCtx.js";
import { PHYSICS } from "./config.js";
import { getInput, consumeJump } from "./controls.js";

// 原始幀 187×260，縮放 0.5 → 顯示約 94×130（與先前 GDevelop 版調過的顯示尺寸一致）。
const PLAYER_SCALE = 0.5;

export function makePlayer(pos) {
  const player = k.add([
    k.sprite("hero"),
    k.pos(pos),
    k.anchor("center"),
    k.scale(PLAYER_SCALE),
    // 碰撞框：比圖窄（約 51px 寬）、近全高（約 125px），過縫 forgiving、站立感實在。
    // 算法沿用骨架：area scale 是相對於精靈原始尺寸的比例。
    k.area({ scale: k.vec2(0.55, 0.96) }),
    k.body(), // 重力 + 碰撞（k.setGravity 由場景設定）
    "player",
    { facing: 1 }, // 1 = 朝右，-1 = 朝左
  ]);

  // 動畫鎖：場景有腳本化演出（如抵達終點）時用 setAnim 接管自動狀態機。
  player.animLock = false;
  player.setAnim = (name) => {
    player.animLock = true;
    player.play(name);
  };
  player.play("idle");

  // Squash & stretch（沿用骨架）：起跳拉長、落地壓扁，係數指數緩回中性。
  const BASE = PLAYER_SCALE;
  player.squashX = 1;
  player.squashY = 1;
  let wasGrounded = true;

  // 手感狀態（沿用骨架）：vx 微加速斜坡、土狼/預輸入計時、可變跳高的單次截斷旗標。
  player.vx = 0;
  let sinceGrounded = 0;
  let sinceJumpPressed = Infinity;
  let jumpCut = true;
  let landT = 0; // 落地瞬間短暫顯示 land 幀的視窗

  player.onUpdate(() => {
    const input = getInput();
    const dt = k.dt();

    // 水平移動：vx 在 ACCEL_TIME 內斜坡到目標速度（骨架寫法原樣）。
    let target = 0;
    if (input.left && !input.right) {
      target = -PHYSICS.RUN_SPEED;
      player.facing = -1;
    } else if (input.right && !input.left) {
      target = PHYSICS.RUN_SPEED;
      player.facing = 1;
    }
    const groundedNow = player.isGrounded();
    const skidding =
      groundedNow && target !== 0 && Math.sign(target) !== Math.sign(player.vx) && Math.abs(player.vx) > PHYSICS.SKID_MIN;
    const maxStep = (PHYSICS.RUN_SPEED / PHYSICS.ACCEL_TIME) * dt;
    const delta = target - player.vx;
    player.vx += Math.abs(delta) <= maxStep ? delta : Math.sign(delta) * maxStep;
    player.move(player.vx, 0);

    // 面向行進方向（素材幀本身朝右）。
    player.flipX = player.facing === -1;

    // 跳躍：土狼時間 + 預輸入（骨架寫法原樣，視窗秒數見 config.js）。
    sinceGrounded = groundedNow ? 0 : sinceGrounded + dt;
    sinceJumpPressed = consumeJump() ? 0 : sinceJumpPressed + dt;
    if (sinceJumpPressed <= PHYSICS.JUMP_BUFFER && (groundedNow || sinceGrounded <= PHYSICS.COYOTE_TIME)) {
      player.jump(PHYSICS.JUMP_FORCE);
      player.squashX = 0.9;  // 起跳拉長
      player.squashY = 1.18;
      sinceJumpPressed = Infinity; // 吃掉這次預輸入
      sinceGrounded = Infinity;    // 避免土狼視窗內二段跳
      jumpCut = false;             // 武裝可變跳高截斷
    }

    // 可變跳高：上升途中放開跳鍵 → 速度砍一刀（每次跳躍最多一次）。
    if (!input.jumpHeld && player.vel.y < 0 && !jumpCut) {
      player.vel.y *= PHYSICS.JUMP_CUT;
      jumpCut = true;
    }
    // 下落加重：比上升更快，弧線不飄。
    if (player.vel.y > 0) {
      player.vel.y += (PHYSICS.FALL_MULT - 1) * PHYSICS.GRAVITY * dt;
    }

    // 落地瞬間：壓扁 + 短暫 land 幀。
    if (groundedNow && !wasGrounded) {
      player.squashX = 1.1;
      player.squashY = 0.82;
      landT = 0.12;
    }
    wasGrounded = groundedNow;
    landT -= dt;

    // Squash 緩回中性並套用。
    const ease = 1 - Math.exp(-dt * 15);
    player.squashX += (1 - player.squashX) * ease;
    player.squashY += (1 - player.squashY) * ease;
    player.scale = k.vec2(BASE * player.squashX, BASE * player.squashY);

    // 動畫狀態機（由物理推導，沿用骨架）：jump / fall / skid / land / run / idle。
    if (!player.animLock) {
      const next = !groundedNow
        ? (player.vel.y < 0 ? "jump" : "fall")
        : skidding ? "skid"
        : landT > 0 ? "land"
        : player.vx !== 0 ? "run" : "idle";
      if (player.curAnim() !== next) player.play(next);
    }
  });

  // 彈簧式彈跳（第二階段的機關會用到，先沿用骨架介面）：固定上拋速度，
  // 且解除可變跳高截斷，保證彈跳高度可靠。
  player.bounce = (vy) => {
    player.vel.y = -vy;
    jumpCut = true;
  };

  return player;
}
