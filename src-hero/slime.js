// slime.js — 史萊姆敵人（第二階段）。
// 全部程式繪製（橢圓身體＋高光＋眼睛＋腮紅），不使用原遊戲美術、不恐怖風。
// 行為：在 [minX, maxX] 巡邏來回走（到界轉向；卡住逾 0.5s 也轉向），
// 身體有壓扁—回彈的彈跳呼吸感（只縮放視覺層，不動碰撞框）。
// die()：被踩/被劍砍 → 壓扁消散動畫（0.18s），期間先摘掉碰撞與物理，不再傷人。

import { k } from "./kaplayCtx.js";

// Kaplay 3001.0.19 沒有 ellipse 元件：用 circle(1) + 非等比 scale 自製橢圓。
const ellipse = (w, h) => [k.circle(1), k.scale(k.vec2(w / 2, h / 2))];

const PALETTES = [
  { body: [110, 205, 105], dark: [70, 165, 70] },   // 綠
  { body: [105, 180, 235], dark: [65, 135, 200] },  // 藍
  { body: [235, 150, 205], dark: [200, 105, 170] }, // 粉
  { body: [250, 195, 95], dark: [215, 155, 55] },   // 黃
];

export function makeSlime({ x, groundY, minX, maxX, speed = 55, palette = 0, dir = 1 }) {
  const pal = PALETTES[palette % PALETTES.length];
  const bodyCol = k.rgb(...pal.body);
  const darkCol = k.rgb(...pal.dark);

  // 根物件：anchor 在底部中心，pos.y = 站立地面。自身不繪圖（無 shape 元件），
  // 碰撞框用 area shape 直接給：Rect 的 y 用 0..44（anchor "bot" 會把框底對齊 pos.y；
  // 實測若寫 -44..0 會被再往上移一格、整隻沉進地面），視覺全在子物件 vis。
  const slime = k.add([
    k.pos(x, groundY),
    k.anchor("bot"),
    k.area({ shape: new k.Rect(k.vec2(-28, 0), 56, 44) }),
    k.body(),
    k.z(5),
    "slime",
    { facing: dir },
  ]);
  slime.dying = false;
  slime.patrol = { minX, maxX, speed };

  // 視覺層（子物件群），可獨立縮放做彈跳/壓扁，不影響碰撞。
  const vis = slime.add([k.pos(0, 0), k.anchor("bot")]);
  // 身體：圓潤橢圓（深色大一圈墊底當輪廓）+ 底部深色帶（接地感）
  vis.add([...ellipse(71, 51), k.pos(0, -23), k.anchor("center"), k.color(darkCol)]);
  vis.add([...ellipse(66, 46), k.pos(0, -24), k.anchor("center"), k.color(bodyCol)]);
  vis.add([...ellipse(58, 16), k.pos(0, -8), k.anchor("center"), k.color(darkCol), k.opacity(0.35)]);
  // 高光
  vis.add([...ellipse(22, 11), k.pos(-15, -36), k.anchor("center"), k.rotate(-18), k.color(255, 255, 255), k.opacity(0.75)]);
  vis.add([k.circle(3.5), k.pos(-24, -40), k.anchor("center"), k.color(255, 255, 255), k.opacity(0.9)]);
  // 眼睛（白 + 瞳 + 高光點）
  for (const ex of [-12, 12]) {
    vis.add([k.circle(7.5), k.pos(ex, -27), k.anchor("center"), k.color(255, 255, 255)]);
    vis.add([k.circle(3.8), k.pos(ex + dir * 1.5, -26), k.anchor("center"), k.color(40, 42, 55)]);
    vis.add([k.circle(1.3), k.pos(ex + dir * 1.5 + 1, -28), k.anchor("center"), k.color(255, 255, 255)]);
  }
  // 腮紅 + 小嘴
  for (const cx of [-22, 22]) {
    vis.add([k.circle(4.5), k.pos(cx, -18), k.anchor("center"), k.color(255, 130, 150), k.opacity(0.55)]);
  }
  vis.add([...ellipse(7, 3.5), k.pos(0, -17), k.anchor("center"), k.color(90, 50, 55)]);

  let t = Math.random() * 6;
  let dieT = 0;
  let lastX = x;
  let stuckT = 0;

  slime.onUpdate(() => {
    const dt = k.dt();
    if (slime.dying) {
      dieT += dt;
      const p = Math.min(1, dieT / 0.18);
      vis.scale = k.vec2(1 + 0.5 * p, Math.max(0.1, 1 - 0.9 * p));
      vis.opacity = 1 - p;
      if (dieT >= 0.2) k.destroy(slime);
      return;
    }
    // 巡邏：到界轉向；被擋住（x 幾乎不動）逾 0.5s 也轉向。
    if (slime.pos.x <= minX) slime.facing = 1;
    else if (slime.pos.x >= maxX) slime.facing = -1;
    if (Math.abs(slime.pos.x - lastX) < 0.05 && slime.isGrounded()) {
      stuckT += dt;
      if (stuckT > 0.5) {
        slime.facing *= -1;
        stuckT = 0;
      }
    } else {
      stuckT = 0;
    }
    lastX = slime.pos.x;
    slime.move(slime.facing * speed, 0);
    // 彈跳呼吸：視覺層壓扁回彈 + 微跳。
    t += dt;
    const s = Math.sin(t * 7);
    vis.scale = k.vec2(1 + 0.07 * s, 1 - 0.09 * s);
    vis.pos.y = -Math.abs(Math.sin(t * 7)) * 3;
  });

  // 被消滅：先摘碰撞/物理（不再傷人、不再被踩），再播壓扁動畫後銷毀。
  slime.die = () => {
    if (slime.dying) return;
    slime.dying = true;
    try { slime.unuse("area"); } catch { /* 已摘除 */ }
    try { slime.unuse("body"); } catch { /* 已摘除 */ }
    slime.untag("slime");
  };

  return slime;
}
