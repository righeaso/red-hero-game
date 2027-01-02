/* 《約定之地・艾爾法》教學關（第一關）模組 — 2027-01-02 重排版
   位置：現代篇 interlude 結束 → 本關 → beginSavedLevelOne()（鬼王關）
   劇本（Xiao 12:55–13:27 親述定案）：墜落跌坐→拍屁股起身→往右走自言自語→狼從後方追→
   絆倒趴地→女騎士騎馬救場（下馬斬狼→斜眼→收劍→馬轉向→上馬往左騎走）→玄郎起身→
   老頭從右邊走出來→跟著老頭走→老頭先進屋→玩家自己走進小木屋→屋內（前段完，練拳段另建）
   控制權：只有玄朗可控；劇情段全鎖；進木屋由玩家自己走進去。
   音樂：教學關專屬 BGM（assets/tut-bgm.mp3，未到貨先用 l2-bgm 頂）；女騎士專屬曲
   （assets/knight-bgm.mp3）從她登場播到她消失在螢幕為止。 */
(function () {
  const canvas = document.getElementById("c");
  const ctx = canvas.getContext("2d");

  function loadImg(src) { const im = new Image(); im.src = src; return im; }
  function loadWalk(folder, count) {
    const frames = [];
    for (let i = 0; i < count; i++) frames.push(loadImg("assets/" + folder + "/" + String(i).padStart(2, "0") + ".png?v=tut1"));
    return frames;
  }
  function loadSet(names) { return names.map(n => loadImg("assets/" + n + "?v=tut5")); }
  const ART = {
    heroStand: loadImg("assets/hero-stand/idle.png?v=tut1"),
    heroWalk: loadWalk("hero-walk-step", 38),
    heroSit: loadImg("assets/hero-sit.png?v=tut5"),
    heroProne: loadImg("assets/hero-prone.png?v=tut5"),
    punch: loadSet(["hero-punch-1.png", "hero-punch-2.png", "hero-punch-3.png", "hero-punch-4.png", "hero-punch-5.png"]),
    post: loadImg("assets/post.png?v=tut5"),
    tombstone: loadImg("assets/tombstone.png?v=tut5"),
    tombBare: loadImg("assets/tombstone-bare.png?v=tut5"),
    swordLayer: loadImg("assets/sword-layer.png?v=tut5"),
    swordFull: loadImg("assets/sword-full.png?v=tut5"),
    pullC1: loadImg("assets/hero-pull-c1b.png?v=tut6"),
    pullC3: loadImg("assets/hero-pull-c3b.png?v=tut6"),
    pull1: loadImg("assets/hero-pull-1.png?v=tut6"),
    pullMid: loadImg("assets/hero-pull-2.png?v=tut6"),
    pull2: loadImg("assets/hero-pull-3.png?v=tut6"),
    getup: loadSet(["hero-getup-1.png", "hero-getup-2.png", "hero-getup-3.png", "hero-getup-4.png"]),
    knight: loadImg("assets/knight-stand.png?v=tut1"),
    knightDown: loadImg("assets/knight-lookdown.png?v=tut2"),
    knightSheathe: loadImg("assets/knight-sheathe.png?v=tut5"),
    knightMount: loadImg("assets/knight-mount.png?v=tut4"),
    knightRide: loadImg("assets/knight-ride.png?v=tut4"),
    dismount: loadSet(["knight-dismount-1.png", "knight-dismount-2.png"]),
    knightSlash: loadSet(["knight-slash-1.png", "knight-slash-2.png"]),
    dismountSeq: [1, 2, 3, 4, 5, 6].map(i => loadImg("assets/knight-dismount-seq-" + i + ".png?v=tut7")),
    jumpSeq: [1, 2, 3, 4, 5].map(i => loadImg("assets/hero-jump-" + i + ".png?v=tut8")),
    dashSeq: [1, 2, 3, 4].map(i => loadImg("assets/hero-dash-" + i + ".png?v=tut8")),
    sheatheSeq: [1, 2, 3, 4, 5].map(i => loadImg("assets/knight-sheathe-seq-" + i + ".png?v=tut7")),
    mountSeq: [1, 2, 3, 4, 5, 6].map(i => loadImg("assets/knight-mount-seq-" + i + ".png?v=tut7")),
    horseTurn: loadSet(["horse-turn-1.png", "horse-turn-2.png", "horse-turn-3.png"]),
    oldmanWalk: loadSet(["oldman-walk-1.png", "oldman-walk-2.png", "oldman-walk-3.png", "oldman-walk-4.png"]),
    wolfDead: loadImg("assets/wolf-dead.png?v=tut4"),
    plain: loadImg("assets/tut-plain-bg.jpg?v=tut1"),
    horse: loadImg("assets/horse.png?v=tut1"),
    oldman: loadImg("assets/oldman-stand.png?v=tut1"),
    wolf: loadImg("assets/wolf.png?v=tut1"),
    hut: loadImg("assets/hut.png?v=tut2"),
    hutOpen: loadImg("assets/hut-open.png?v=tut2"),
    hudFrame: loadImg("assets/hud-frame.png?v=tut3"),
    hutIn: loadImg("assets/hut-interior.jpg?v=tut2"),
    heroBack: loadImg("assets/hero-back.png?v=tut2"),
    oldmanBack: loadImg("assets/oldman-back.png?v=tut2"),
    faceXi: loadImg("assets/face/hero-face-xi.png?v=tut1"),
    faceNu: loadImg("assets/face/hero-face-nu.png?v=tut1"),
    faceAi: loadImg("assets/face/hero-face-ai.png?v=tut1"),
    faceLe: loadImg("assets/face/hero-face-le.png?v=tut1"),
  };
  ART.pull1._anch = 0.217; ART.pullMid._anch = 0.210; ART.pull2._anch = 0.195;
  const FACE = { hero: { xi: ART.faceXi, nu: ART.faceNu, ai: ART.faceAi, le: ART.faceLe } };
  function linePortrait(line) {
    if (!line || !line.speaker || !line.face || !FACE[line.speaker]) return null;
    const im = FACE[line.speaker][line.face];
    return im && im.complete && im.naturalWidth ? im : null;
  }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function walkImage(frames, fallback, dist, cycle) {
    if (!frames || !frames.length) return fallback;
    const f = frames[Math.floor(dist / cycle) % frames.length];
    return ready(f) ? f : fallback;
  }

  const WORLD_W = 6400, GROUND = 534, HERO_H = 215, HERO_CYCLE = 5; /* 38 格走路循環：每 5px 換一格（舊值 106 讓雙腳幾乎不交替，Xiao 18:33 抓到） */
  const WALK = 150, RUN = 272;
  const SPAWN_X = 300, MUTTER_X = 1250, HOWL_X = 2050, TRIP_X = 3350, HUT_X = 5450;
  const POST_X = 1500, GRAVE_X = 6050;

  const bgm = new Audio("assets/tut-bgm.mp3");
  bgm.loop = true; bgm.volume = 0.3; bgm.preload = "auto";
  let bgmFellBack = false;
  bgm.addEventListener("error", () => {
    if (bgmFellBack) return;
    bgmFellBack = true;
    bgm.src = "l2-bgm.mp3";
    if (window.__TUT && window.__TUT.active) bgm.play().catch(() => {});
  });
  const kbgm = new Audio("assets/knight-bgm.mp3");
  kbgm.loop = true; kbgm.volume = 0.34; kbgm.preload = "auto";
  /* 拔劍一剎那（Xiao 16:29 定案）：專屬音效＋BGM 換成鬼王戰太鼓曲，劍消散後全部回到平常 */
  const sbgm = new Audio("bossbgm.mp3");
  sbgm.loop = true; sbgm.volume = 0.34; sbgm.preload = "auto";
  const sfxPull = new Audio("assets/sfx-sword-pull.mp3");
  sfxPull.volume = 0.85; sfxPull.preload = "auto";
  const sfxHowl = new Audio("assets/sfx-wolf-howl.mp3");
  sfxHowl.volume = 0.8; sfxHowl.preload = "auto";
  /* 關鍵句語音（Xiao 17:46 定案：只配 7 句入戲，其餘文字）；檔案未到時自動靜音走文字 */
  const dlgVoice = new Audio(); dlgVoice.volume = 0.92;
  function playLineVoice(line) {
    try {
      dlgVoice.pause();
      if (line && line.v) { dlgVoice.src = "assets/voice/" + line.v + ".mp3"; dlgVoice.currentTime = 0; dlgVoice.play().catch(() => {}); }
    } catch (e) {}
  }

  const SIT = [
    { speaker: "hero", face: "ai", who: "玄郎", tx: "這裡是哪裡……？", v: "tut-v01" },
    { speaker: "hero", face: "ai", who: "玄郎", tx: "我沒看過的地方，沒看過的景色……" },
    { speaker: "hero", face: "ai", who: "玄郎", tx: "我不是剛剛還在大街上嗎？" },
  ];
  const MUTTER = [
    { speaker: "hero", face: "ai", who: "玄郎", tx: "……好像沒有人。" },
    { speaker: "hero", face: "ai", who: "玄郎", tx: "有人在嗎？有人在嗎？" },
    { speaker: "hero", face: "ai", who: "玄郎", tx: "真的沒有人……" },
  ];
  const WOLF_SPOT = [
    { speaker: "hero", face: "nu", who: "玄郎", tx: "可惡，這裡怎麼會有狼存在啊?!", v: "tut-v02" },
  ];
  const PRONE = [
    { speaker: "hero", face: "ai", who: "玄郎", tx: "（我要死了嗎……？）", v: "tut-v03" },
    { speaker: "hero", face: "ai", who: "玄郎", tx: "（我不要死在這個……我完全不認識的世界……）" },
  ];
  const NARR1 = [{ speaker: "narr", tx: "——白馬、長劍，她比狼更快。" }];
  const NARR2 = [{ speaker: "narr", tx: "她什麼也沒說。收劍、上馬，頭也不回。" }];
  const AFTER = [
    { speaker: "hero", face: "xi", who: "玄郎", tx: "那個女孩是誰……？" },
    { speaker: "hero", face: "xi", who: "玄郎", tx: "怎麼感覺……好像有種熟悉的感覺。", v: "tut-v04" },
  ];
  const OLD = [
    { speaker: "old", who: "老人", tx: "年輕人，你如果不想死的話，就跟我走。" },
    { speaker: "old", who: "老人", tx: "這裡是荒野，要是被奇怪的生物咬死了，我可沒有辦法。" },
  ];
  const PRACTICE_INTRO = [
    { speaker: "old", who: "老人", tx: "就在這裡。這根木樁，從今天起就是你的對手。" },
    { speaker: "old", who: "老人", tx: "先打給我看——用你的拳頭。" },
  ];
  const PRACTICE_DONE = [
    { speaker: "old", who: "老人", tx: "嗯……差不多了。" },
    { speaker: "old", who: "老人", tx: "我已經沒什麼可以教你的了。你該離開這裡了。" },
  ];
  const HUT_TALK = [
    { speaker: "old", who: "老人", tx: "走之前，跟我去看個地方。" },
  ];
  const GRAVE = [
    { speaker: "old", who: "老人", tx: "這把劍，插在這裡不知道多少年了。從來沒有人拔得出來。" },
    { speaker: "old", who: "老人", tx: "我年輕的時候也試過，動都不動。你啊，看就好，別亂碰。", v: "tut-v05" },
    { speaker: "hero", face: "xi", who: "玄郎", tx: "……摸一下，應該沒關係吧。" },
  ];
  const PULLED = [
    { speaker: "old", who: "老人", tx: "你……竟然拔得出來。", v: "tut-v06" },
    { speaker: "hero", face: "xi", who: "玄郎", tx: "這把劍……好像在呼喚我。", v: "tut-v07" },
  ];
  const INDOOR = [
    { speaker: "old", who: "老人", tx: "從今天起，你就先住在這裡。" },
    { speaker: "old", who: "老人", tx: "想在這個世界活下去，光會跑還不夠。明天開始，我教你防身的本事。" },
  ];

  const T = {
    active: false, ended: false, phase: "idle", t: 0,
    px: SPAWN_X, face: 1, vx: 0, walk: 0, cam: 0, dlg: null, hint: "",
    fallY: -320, fallV: 0, shake: 0, dustT: -1, getupT: 0,
    muttered: false, howled: false, howlT: 0, chaseT: 0, tripT: 0,
    wolf: null, knight: null, horseX: 0, knightX: 0, rescueT: 0, slashDone: false, flashA: 0,
    old: null, afterT: 0, enter: null, eO: null, eH: null, doorT: 0, endT: 0, hutX: HUT_X,
    step: "", hits: 0, jumps: 0, dashed: false, punchT: 0, punchAlt: false, punchPend: false,
    postShake: 0, airY: 0, vy: 0, inAtk: false, inJump: false, dashReq: 0, dashT: 0, dashDir: 1,
    jumpCharge: 0, landT: 0, brakeT: 0,
    lastTap: null, xfade: null, hutTalked: false, pullT: 0, swordRise: 0, dipX: 0, pullSettle: 0, animT: 0, skyRed: 0, swordSnd: false,
  };
  window.__TUT = T;

  function axis() {
    let v = 0;
    if (typeof keys === "object") {
      if (keys.a || keys.arrowleft) v -= 1;
      if (keys.d || keys.arrowright) v += 1;
    }
    if (!v && typeof joy === "object" && joy && typeof joy.x === "number" && Math.abs(joy.x) > 0.25) v = joy.x > 0 ? 1 : -1;
    return v;
  }
  function startDlg(lines, onDone) { T.dlg = { lines, i: 0, onDone: onDone || null }; playLineVoice(lines[0]); }
  addEventListener("keydown", (e) => {
    if (!T.active) return;
    const k = (e.key || "").toLowerCase();
    if (k === "j" || k === "z") T.inAtk = true;
    if (k === " " || k === "w" || k === "arrowup") T.inJump = true;
    if (k === "arrowright" || k === "d") tapDir(1);
    if (k === "arrowleft" || k === "a") tapDir(-1);
  });
  function tapDir(d) {
    const now = performance.now();
    if (T.lastTap && T.lastTap.d === d && now - T.lastTap.t < 300) { T.dashReq = d; T.lastTap = null; }
    else T.lastTap = { d, t: now };
  }
  function pollTouch() {
    if (typeof q === "object") {
      if (q.atk > 0) { T.inAtk = true; q.atk = 0; }
      if (q.jump > 0) { T.inJump = true; q.jump = 0; }
    }
  }
  function startXfade(setup, next) {
    T.phase = "xfade"; T.hint = "";
    T.xfade = { t: 0, mid: false, setup, next };
  }
  function practiceSetup() {
    T.px = 760; T.face = 1; T.vx = 0; T.airY = 0; T.vy = 0;
    T.old = { x: 1210, face: 1, walkD: 0, state: "stand" };
    T.step = "punch"; T.hits = 0; T.jumps = 0; T.dashed = false;
    T.punchT = 0; T.punchPend = false; T.postShake = 0;
    T.inAtk = false; T.inJump = false;
  }
  T.advance = function () {
    if (!T.active || !T.dlg) return;
    T.dlg.i++;
    if (T.dlg.i >= T.dlg.lines.length) { const cb = T.dlg.onDone; T.dlg = null; try { dlgVoice.pause(); } catch (e) {} if (cb) cb(); }
    else playLineVoice(T.dlg.lines[T.dlg.i]);
  };
  T.start = function () {
    T.active = true; T.ended = false; T.phase = "fall"; T.t = 0;
    T.px = SPAWN_X; T.face = 1; T.vx = 0; T.walk = 0; T.cam = 0; T.dlg = null; T.hint = "";
    T.fallY = -320; T.fallV = 0; T.shake = 0; T.dustT = -1; T.getupT = 0;
    T.muttered = false; T.howled = false; T.howlT = 0; T.chaseT = 0; T.tripT = 0;
    T.wolf = null; T.knight = null; T.horseX = 0; T.knightX = 0; T.rescueT = 0; T.slashDone = false; T.flashA = 0; T.narr1 = false; T.narr2 = false;
    T.old = null; T.afterT = 0; T.afterDlg = false; T.enter = null; T.eO = null; T.eH = null; T.doorT = 0; T.endT = 0; T.hutX = HUT_X;
    T.step = ""; T.hits = 0; T.jumps = 0; T.dashed = false; T.punchT = 0; T.punchAlt = false; T.punchPend = false;
    T.postShake = 0; T.airY = 0; T.vy = 0; T.inAtk = false; T.inJump = false; T.dashReq = 0; T.dashT = 0; T.dashDir = 1;
    T.lastTap = null; T.xfade = null; T.hutTalked = false; T.pullT = 0; T.swordRise = 0; T.dipX = 0; T.pullSettle = 0; T.skyRed = 0; T.swordSnd = false;
    document.body.classList.add("modern");
    try { bgm.currentTime = 0; bgm.play().catch(() => {}); } catch (e) {}
  };
  function finish() {
    if (!T.active) return;
    T.active = false; T.ended = true;
    document.body.classList.remove("modern");
    try { bgm.pause(); kbgm.pause(); sbgm.pause(); sfxPull.pause(); sfxHowl.pause(); dlgVoice.pause(); } catch (e) {}
    if (typeof beginSavedLevelOne === "function") beginSavedLevelOne();
    else if (typeof reset === "function") reset();
  }
  T.skip = function () { if (T.active) finish(); };
  T.debug = function () { return { phase: T.phase, ks: T.knight ? T.knight.state : null, px: Math.round(T.px), dlg: !!T.dlg, step: T.step, hits: T.hits, jumps: T.jumps, pullT: +T.pullT.toFixed(2), skyRed: +T.skyRed.toFixed(2) }; };

  function moveHero(dt, speed) {
    const dir = axis();
    const target = dir * speed;
    T.vx += (target - T.vx) * Math.min(1, dt * 11);
    if (!dir && Math.abs(T.vx) < 7) T.vx = 0;
    if (dir) T.face = dir;
    T.px += T.vx * dt;
    if (Math.abs(T.vx) > 9) T.walk += Math.abs(T.vx) * dt;
    T.px = Math.max(90, Math.min(WORLD_W - 90, T.px));
  }
  function startTrip() {
    T.phase = "trip"; T.tripT = 0; T.dustT = 0; T.vx = 0; T.hint = "";
  }
  function startRescue() {
    T.phase = "rescue"; T.rescueT = 0;
    T.horseX = T.px - 980;
    T.knight = { state: "ridein", t: 0, rideV: 150, rideD: 0 };
    T.rideInD = 0; T.dustP = []; T.dustT = 0;
    try { bgm.pause(); } catch (e) {}
    try { kbgm.currentTime = 0; kbgm.play().catch(() => {}); } catch (e) {}
  }
  function knightGone() {
    try { kbgm.pause(); } catch (e) {}
    try { bgm.play().catch(() => {}); } catch (e) {}
    T.knight = null;
    T.phase = "after"; T.afterT = 0;
  }
  const HUT_CLOSED = { fx: 0.458, fb: 0.879, HH: 452 };
  const HUT_OPEN = { fx: 0.465, fb: 0.900, HH: 475 };
  function hutState() {
    const open = (T.phase === "oldenter" || T.phase === "enter" || T.phase === "doorfade") && ready(ART.hutOpen);
    const img = open ? ART.hutOpen : ART.hut;
    if (!ready(img) || !T.hutX) return null;
    const m = open ? HUT_OPEN : HUT_CLOSED;
    const HH = m.HH, HW = HH * img.naturalWidth / img.naturalHeight;
    return { img, HH, HW, doorX: T.hutX + (m.fx - 0.5) * HW, threshY: (GROUND + 4 - HH) + m.fb * HH };
  }

  function upd(dt) {
    T.animT += dt;
    T.t += dt;
    if (T.shake > 0) T.shake = Math.max(0, T.shake - dt);
    if (T.dustT >= 0) { T.dustT += dt; if (T.dustT > 0.7) T.dustT = -1; }
    if (T.flashA > 0) T.flashA = Math.max(0, T.flashA - dt * 1.5);
    const locked = !!T.dlg;
    const P = T.phase;

    if (P === "fall") {
      T.fallV += 3000 * dt; T.fallY += T.fallV * dt;
      if (T.fallY >= 0) {
        T.fallY = 0; T.shake = 0.16; T.dustT = 0; T.phase = "sit";
        startDlg(SIT, () => { T.phase = "getup"; T.getupT = 0; });
      }
    }
    else if (P === "getup") {
      T.getupT += dt;
      if (T.getupT > 0.78) { T.phase = "walk"; T.hint = "往右走，看看這是什麼地方"; }
    }
    else if (P === "walk") {
      if (!locked) {
        moveHero(dt, WALK);
        if (!T.muttered && T.px >= MUTTER_X) { T.muttered = true; T.vx = 0; startDlg(MUTTER, () => {}); }
        else if (!T.howled && T.px >= HOWL_X) {
          T.howled = true; T.vx = 0; T.phase = "howl"; T.howlT = 0; T.spotShown = false;
          T.wolf = { x: T.px - 830, face: 1, dead: false, deadT: 0, pounce: 0 };
          T.hint = "……！";
          try { sfxHowl.currentTime = 0; sfxHowl.play().catch(() => {}); } catch (e) {}
        }
      }
    }
    else if (P === "howl") {
      T.howlT += dt;
      const w = T.wolf;
      if (w && w.x < T.px - 395) w.x += 130 * dt;
      if (T.howlT > 1.25 && !T.spotShown) {
        /* 玄郎發現狼的那句（Xiao 17:27 定案），講完才開跑，後面接絆倒 */
        T.spotShown = true;
        startDlg(WOLF_SPOT, () => { T.phase = "chase"; T.chaseT = 0; T.hint = "跑！往右跑！"; });
      }
    }
    else if (P === "chase") {
      T.chaseT += dt;
      if (!locked) moveHero(dt, RUN);
      const w = T.wolf;
      const gap = T.px - w.x;
      let ws = 296 + Math.sin(T.chaseT * 2.3) * 22;
      if (gap > 400) ws = 368;
      else if (gap < 265) ws = 238;
      w.x += ws * dt;
      w.face = 1;
      if (T.px >= TRIP_X || w.x >= T.px - 42) startTrip();
    }
    else if (P === "trip") {
      T.tripT += dt;
      if (T.tripT > 0.42) {
        T.phase = "prone";
        startDlg(PRONE, () => {});
      }
    }
    else if (P === "prone") {
      const w = T.wolf;
      if (w && !w.dead) {
        // 狼停在玄郎背後（左側）站著戒備，不撲到他前面（Xiao 13:49 定案）
        const stopX = T.px - 205;
        if (Math.abs(w.x - stopX) > 4) w.x += Math.sign(stopX - w.x) * Math.min(Math.abs(stopX - w.x), 105 * dt);
        w.face = 1;
      }
      if (!T.dlg && w && Math.abs(w.x - (T.px - 205)) <= 30) startRescue();
    }
    else if (P === "rescue") {
      T.rescueT += dt;
      const w = T.wolf, k = T.knight;
      if (k && !T.dlg) {
        k.t += dt;
        /* 馬蹄揚塵（奔馳時持續產生、自然消散） */
        if (T.dustP) {
          for (let i = T.dustP.length - 1; i >= 0; i--) { const d = T.dustP[i]; d.a -= dt * 1.7; d.r += dt * 26; d.x += d.vx * dt; d.y -= dt * 9; if (d.a <= 0) T.dustP.splice(i, 1); }
          if (k.state === "ridein" || k.state === "ride") {
            T.dustT = (T.dustT || 0) + dt;
            if (T.dustT > 0.045) {
              T.dustT = 0;
              const bx = k.state === "ridein" ? T.horseX - 55 : k.x + 55;
              T.dustP.push({ x: bx + (Math.random() - 0.5) * 30, y: GROUND - 2, r: 5 + Math.random() * 5, a: 0.34, vx: (k.state === "ridein" ? -34 : 34) * (0.6 + Math.random() * 0.6) });
            }
          }
        }
        if (k.state === "ridein") {
          T.horseX += 470 * dt;
          T.rideInD = (T.rideInD || 0) + 470 * dt;
          if (T.horseX >= T.px - 350) { T.horseX = T.px - 350; k.state = "leap"; k.t = 0; if (!T.narr1) { T.narr1 = true; startDlg(NARR1); } }
        } else if (k.state === "leap") {
          if (k.t > 0.62) { k.state = "slash1"; k.t = 0; }
        } else if (k.state === "slash1") {
          if (k.t > 0.16) {
            w.dead = true; w.deadT = 0; T.slashDone = true; T.flashA = 0.5;
            k.state = "slash2"; k.t = 0;
          }
        } else if (k.state === "slash2") {
          if (k.t > 0.5) { k.state = "glance"; k.t = 0; T.knightX = T.horseX + 85; }
        } else if (k.state === "glance") {
          if (k.t > 1.15) { k.state = "sheathe"; k.t = 0; }
        } else if (k.state === "sheathe") {
          if (k.t > 1.0) { k.state = "turn"; k.t = 0; }
        } else if (k.state === "turn") {
          if (k.t > 0.9) { k.state = "mount"; k.t = 0; }
        } else if (k.state === "mount") {
          if (k.t > 0.7) { k.state = "ride"; k.t = 0; k.rideV = 150; k.rideD = 0; k.x = T.horseX; if (!T.narr2) { T.narr2 = true; startDlg(NARR2); } }
        } else if (k.state === "ride") {
          k.rideV = Math.min(580, k.rideV + 640 * dt);
          k.x -= k.rideV * dt; k.rideD += k.rideV * dt;
          if (k.x < T.cam - 380) knightGone();
        }
      }
    }
    else if (P === "after") {
      T.afterT += dt;
      if (T.afterT > 0.62 && !T.dlg && !T.afterDlg) {
        T.afterDlg = true;
        T.face = -1;
        startDlg(AFTER, () => {
          T.phase = "oldin";
          T.old = { x: T.px + 720, face: -1, walkD: 0, state: "in" };
        });
      }
    }
    else if (P === "oldin") {
      const o = T.old;
      if (o && o.state === "in") {
        o.x -= 128 * dt; o.walkD += 128 * dt;
        if (o.x <= T.px + 185) {
          o.x = T.px + 185; o.state = "talk"; T.face = 1;
          startDlg(OLD, () => { T.phase = "follow"; T.hint = "跟著老人走"; });
        }
      }
    }
    else if (P === "follow") {
      if (!locked) moveHero(dt, 196);
      const o = T.old, HS = hutState();
      if (o && HS) {
        const stopX = HS.doorX - 130;
        if (o.x < stopX) {
          if (o.x - T.px < 330) { o.x += 118 * dt; o.walkD += 118 * dt; o.face = 1; o.state = "walk"; }
          else { o.face = -1; o.state = "wait"; }
        } else {
          o.x = stopX; o.state = "door";
          T.phase = "oldenter";
          T.enter = { stage: "oldWalk", t: 0 };
          T.eO = { x: o.x, feet: GROUND, s: 1, a: 1, back: false };
          T.eH = { x: T.px, feet: GROUND, s: 1, a: 1, back: false };
        }
      }
    }
    else if (P === "oldenter") {
      const E = T.enter, HS = hutState(), doorX = HS ? HS.doorX : T.hutX, THRESH_Y = HS ? HS.threshY : 483;
      E.t += dt;
      if (E.stage === "oldWalk") {
        const dx = doorX - T.eO.x, step = 120 * dt;
        if (Math.abs(dx) <= step) { T.eO.x = doorX; T.eO.back = true; E.stage = "oldEnter"; E.t = 0; }
        else T.eO.x += Math.sign(dx) * step;
      } else if (E.stage === "oldEnter") {
        const k = Math.min(1, E.t / 1.05);
        T.eO.feet = GROUND + (THRESH_Y - GROUND) * k;
        T.eO.s = 1 - 0.05 * k;
        T.eO.a = k < 0.78 ? 1 : 1 - (k - 0.78) / 0.22;
        if (k >= 1) { T.phase = "hutwait"; T.hint = "走進小木屋"; T.old = null; }
      }
    }
    else if (P === "hutwait") {
      if (!locked) {
        moveHero(dt, WALK);
        const HS = hutState();
        if (HS && Math.abs(T.px - HS.doorX) < 46) {
          T.phase = "enter";
          T.enter = { stage: "heroEnter", t: 0 };
          T.eH = { x: HS.doorX, feet: GROUND, s: 1, a: 1, back: true };
          T.px = HS.doorX; T.vx = 0;
        }
      }
    }
    else if (P === "enter") {
      const E = T.enter, HS = hutState(), THRESH_Y = HS ? HS.threshY : 483;
      E.t += dt;
      const k = Math.min(1, E.t / 1.05);
      T.eH.feet = GROUND + (THRESH_Y - GROUND) * k;
      T.eH.s = 1 - 0.05 * k;
      T.eH.a = k < 0.78 ? 1 : 1 - (k - 0.78) / 0.22;
      if (k >= 1) { T.phase = "doorfade"; T.doorT = 0; }
    }
    else if (P === "doorfade") {
      T.doorT += dt;
      if (T.doorT >= 0.95) { T.phase = "interior"; startDlg(INDOOR, () => { startXfade(practiceSetup, "practice"); }); }
    }
    else if (P === "xfade") {
      const X = T.xfade;
      if (X) {
        X.t += dt / 0.9;
        if (!X.mid && X.t >= 0.5) { X.mid = true; X.setup(); }
        if (X.t >= 1) {
          const nx = X.next; T.xfade = null; T.phase = nx;
          if (nx === "practice") startDlg(PRACTICE_INTRO, () => { T.hint = "走到木樁前，按 J／攻擊鈕出拳——打中木樁 5 下"; });
        }
      }
    }
    else if (P === "practice") {
      pollTouch();
      if (T.postShake > 0) T.postShake = Math.max(0, T.postShake - dt);
      if (T.brakeT > 0) T.brakeT = Math.max(0, T.brakeT - dt);
      if (T.landT > 0) T.landT = Math.max(0, T.landT - dt);
      if (T.punchT > 0) {
        T.punchT -= dt;
        if (T.punchPend && T.punchT <= 0.22) {
          T.punchPend = false; T.postShake = 0.32;
          if (T.step === "punch") {
            T.hits++;
            if (T.hits >= 5) { T.step = "jump"; T.hint = "按 空白鍵／上／W：跳躍——跳 2 次"; }
          }
        }
      }
      if (!locked) {
        if (T.dashReq) {
          T.dashDir = T.dashReq; T.dashT = 0.22;
          if (T.step === "dash" && T.dashReq === 1) T.dashed = true;
          T.dashReq = 0;
        }
        if (T.dashT > 0) {
          T.dashT -= dt; T.vx = T.dashDir * 560; T.face = T.dashDir;
          T.px += T.vx * dt; T.walk += Math.abs(T.vx) * dt;
          T.px = Math.max(90, Math.min(WORLD_W - 90, T.px));
          if (T.dashT <= 0) T.brakeT = 0.12;
        } else moveHero(dt, WALK);
        if (Math.abs(T.px - POST_X) < 48 && T.airY === 0) T.px = POST_X + (T.px < POST_X ? -48 : 48);
        /* 跳躍先蹲 0.09 秒蓄力（jumpCharge，畫跳躍格 1），時間到才起跳並計次 */
        if (T.inJump && T.airY === 0 && T.jumpCharge <= 0 && T.landT <= 0) T.jumpCharge = 0.09;
        if (T.jumpCharge > 0) {
          T.jumpCharge -= dt;
          if (T.jumpCharge <= 0) {
            T.vy = -580; T.airY = -0.01;
            if (T.step === "jump") {
              T.jumps++;
              if (T.jumps >= 2) { T.step = "dash"; T.hint = "同一個方向連按兩下：衝刺——往右衝一次"; }
            }
          }
        }
        if (T.inAtk && T.punchT <= 0) {
          T.punchT = 0.36; T.punchAlt = !T.punchAlt;
          const reach = (POST_X - T.px) * T.face;
          T.punchPend = reach >= 0 && reach <= 170;
        }
        if (T.step === "dash" && T.dashed) {
          T.step = "done"; T.hint = "";
          startDlg(PRACTICE_DONE, () => {
            startXfade(() => {
              T.px = HUT_X - 300; T.face = 1; T.vx = 0; T.airY = 0; T.vy = 0;
              T.old = { x: HUT_X - 120, face: -1, walkD: 0, state: "stand" };
            }, "backhut");
          });
        }
      }
      if (T.airY < 0 || T.vy < 0) {
        T.vy += 1600 * dt; T.airY += T.vy * dt;
        if (T.airY >= 0) { T.airY = 0; T.vy = 0; T.landT = 0.13; }
      }
      T.inAtk = false; T.inJump = false;
    }
    else if (P === "backhut") {
      if (!locked) moveHero(dt, WALK);
      if (!T.hutTalked) {
        T.hutTalked = true;
        startDlg(HUT_TALK, () => { T.phase = "toGrave"; if (T.old) T.old.state = "walk"; T.hint = "跟著老人走"; });
      }
    }
    else if (P === "toGrave") {
      if (!locked) moveHero(dt, 196);
      if (T.px > GRAVE_X - 78) T.px = GRAVE_X - 78;
      const o = T.old;
      if (o) {
        const stopX = GRAVE_X - 170;
        if (o.x < stopX) {
          if (o.x - T.px < 330) { o.x += 118 * dt; o.walkD += 118 * dt; o.face = 1; o.state = "walk"; }
          else { o.face = -1; o.state = "wait"; }
        } else {
          o.x = stopX; o.face = 1; o.state = "stand";
          T.phase = "grave";
          startDlg(GRAVE, () => { T.phase = "pulling"; T.pullT = 0; T.hint = ""; });
        }
      }
    }
    else if (P === "pulling") {
      // 全劇情自動演：走近→伸手握柄→使勁拔（劍沿劍軸緩緩上升、震動漸強）→拔出
      T.pullT += dt;
      /* 站位照 G2 三格的握點對位：目標＝沉劍後的握柄點 (GRAVE_X-17)，每格用自己的握點偏移反推腳位 */
      const hiltX = GRAVE_X - 17;
      const gx = T.pullT < 0.95 ? hiltX - 76 : (T.pullT < 1.30 ? hiltX - 77 : hiltX - 72);
      if (T.pullT < 0.45) { if (T.px < gx) { T.px = Math.min(gx, T.px + 95 * dt); T.face = 1; } }
      else T.px += Math.max(-500 * dt, Math.min(500 * dt, gx - T.px));
      if (T.pullT > 0.55) {
        const k = Math.min(1, (T.pullT - 0.55) / 1.15);
        T.swordRise = 11 * k * k;
        T.shake = 0.05 + k * 0.17;
      }
      if (T.pullT >= 1.8) {
        T.shake = 0; T.flashA = 1;
        T.phase = "pulled"; T.pullSettle = 0;
        /* 魔劍降臨：音效＋換 BGM（Xiao 16:29 定案） */
        T.swordSnd = true;
        try { sfxPull.currentTime = 0; sfxPull.play().catch(() => {}); } catch (e) {}
        try { bgm.pause(); sbgm.currentTime = 0; sbgm.play().catch(() => {}); } catch (e) {}
      }
    }
    else if (P === "pulled") {
      // 拔出！玄郎踉蹌退一步、手裡握著劍（血紅天還在）→約 0.95 秒後劍與天色一起消散→才開對話（Xiao 14:55 定案）
      T.pullSettle += dt;
      T.dipX = T.pullSettle < 0.45 ? -26 * (1 - T.pullSettle / 0.45) : 0;
      if (T.swordSnd && T.pullSettle >= 1.7) {
        /* 劍消散完畢：BGM 換回平常（Xiao 16:29 定案） */
        T.swordSnd = false;
        try { sbgm.pause(); bgm.play().catch(() => {}); } catch (e) {}
      }
      if (T.pullSettle >= 1.75 && !T.dlg) {
        startDlg(PULLED, () => { T.phase = "endcard"; T.endT = 0; T.dipX = 0; });
      }
    }
    else if (P === "endcard") {
      T.endT += dt;
      if (T.endT > 2.2) finish();
    }

    // 血紅天：拔的後段漸紅、拔出持劍期間全紅、消散時退回
    if (P === "pulling") T.skyRed = Math.max(0, Math.min(1, (T.pullT - 1.05) / 0.75));
    else if (P === "pulled") T.skyRed = T.pullSettle < 0.95 ? 1 : Math.max(0, 1 - (T.pullSettle - 0.95) / 0.75);
    else T.skyRed = 0;
    if (T.wolf && T.wolf.dead && ["after", "oldin", "follow", "oldenter", "hutwait"].includes(P)) T.wolf.deadT += dt;
    let focusX = T.px;
    if (T.phase === "rescue") focusX = (T.px + T.horseX) / 2 + 30;
    const targetCam = Math.max(0, Math.min(WORLD_W - 960, focusX - 480));
    T.cam += (targetCam - T.cam) * Math.min(1, dt * 6);
  }

  // ---------- 繪製 ----------
  function shadow(x, y, rx) {
    ctx.fillStyle = "rgba(0,0,0,.32)";
    ctx.beginPath(); ctx.ellipse(x, y, rx, 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  /* 精靈圖逐格繪製：以 refH（該組最伸展的一格高度）為基準縮放，各格高依自身 bbox 高等比，
     才不會蹲姿被拉成跟站姿一樣高；anch 是該格髖部中心 x 分率（琪琪切幀實測） */
  const JUMP_REF = 999, JUMP_ANCH = [0.515, 0.475, 0.548, 0.496, 0.451];
  const DASH_REF = 1020, DASH_ANCH = [0.611, 0.542, 0.502, 0.416];
  function drawSeqFrame(im, x, feetY, face, refH, anch) {
    if (!ready(im)) return;
    const h = HERO_H * im.naturalHeight / refH, w = h * im.naturalWidth / im.naturalHeight;
    shadow(x, GROUND - 1, 40);
    ctx.save();
    ctx.translate(x, feetY);
    ctx.scale(face, 1);
    ctx.drawImage(im, -anch * w, -h, w, h);
    ctx.restore();
  }

  function drawChar(im, x, h, face, moving, walkDist, frames, yOff) {
    const pic = moving ? walkImage(frames, im, walkDist, HERO_CYCLE) : im;
    if (!ready(pic)) return;
    const iw = pic.naturalWidth, ih = pic.naturalHeight, w = iw * (h / ih);
    ctx.save();
    ctx.imageSmoothingEnabled = ih > 200;
    ctx.translate(x, GROUND + (yOff || 0));
    ctx.scale(face, 1);
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath(); ctx.ellipse(0, -1, Math.max(7, h * 0.16), 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(pic, -w / 2, -h, w, h);
    ctx.restore();
  }
  function drawGroundIm(im, cx, h, flip) {
    if (!ready(im)) return;
    const w = h * im.naturalWidth / im.naturalHeight;
    ctx.save();
    ctx.translate(cx, GROUND);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(im, -w / 2, -h, w, h);
    ctx.restore();
  }
  function drawSit() {
    const im = ART.heroSit;
    if (!ready(im)) return;
    const h = 172, w = h * im.naturalWidth / im.naturalHeight;
    const x = T.px - T.cam;
    shadow(x + 10, GROUND - 1, 62);
    ctx.drawImage(im, x - w / 2, GROUND - h, w, h);
  }
  function drawGetup(idx) {
    const im = ART.getup[Math.max(0, Math.min(3, idx))];
    if (!ready(im)) { drawChar(ART.heroStand, T.px - T.cam, HERO_H, T.face, false, 0, null, 0); return; }
    const s = HERO_H / 1428, w = im.naturalWidth * s, h = im.naturalHeight * s;
    const x = T.px - T.cam;
    shadow(x, GROUND - 1, 40);
    ctx.save();
    ctx.translate(x, GROUND);
    if (T.face === -1) ctx.scale(-1, 1);
    ctx.drawImage(im, -w / 2, -h, w, h);
    ctx.restore();
  }
  function drawProne() {
    const im = ART.heroProne;
    const x = T.px - T.cam;
    if (!ready(im)) return;
    const w = 258, h = w * im.naturalHeight / im.naturalWidth;
    shadow(x, GROUND - 1, 104);
    ctx.drawImage(im, x - w / 2, GROUND - h + 2, w, h);
  }
  const PUNCH_ANCH = [0.465, 0.362, 0.465, 0.378, 0.466];
  function drawPunch() {
    const t = 0.36 - T.punchT;
    let idx;
    if (T.punchAlt) idx = t < 0.09 ? 0 : (t < 0.23 ? 1 : 2);
    else idx = t < 0.09 ? 2 : (t < 0.23 ? 3 : 4);
    const im = ART.punch[idx], x = T.px - T.cam;
    if (!ready(im)) { drawChar(ART.heroStand, x, HERO_H, T.face, false, 0, null, T.airY || 0); return; }
    const h = HERO_H, w = h * im.naturalWidth / im.naturalHeight;
    shadow(x, GROUND - 1, 40);
    ctx.save();
    ctx.translate(x, GROUND + (T.airY || 0));
    if (T.face === -1) ctx.scale(-1, 1);
    ctx.drawImage(im, -PUNCH_ANCH[idx] * w, -h, w, h);
    ctx.restore();
  }
  function drawPost() {
    const im = ART.post;
    if (!ready(im)) return;
    const x = POST_X - T.cam;
    if (x < -120 || x > 1080) return;
    const h = 168, w = h * im.naturalWidth / im.naturalHeight;
    ctx.save();
    ctx.translate(x, GROUND);
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath(); ctx.ellipse(0, -1, Math.max(10, w * 0.62), 3.2, 0, 0, Math.PI * 2); ctx.fill();
    if (T.postShake > 0) ctx.rotate(Math.sin(T.t * 75) * 0.055 * (T.postShake / 0.32));
    ctx.drawImage(im, -w / 2, -h, w, h);
    ctx.restore();
  }
  // 墳場一角：土包地＋石圈＋後方矮木柵，讓墓碑像一塊被圈起來的墳地（Xiao 14:37 提議）
  function drawGravePlot() {
    const cx = GRAVE_X - T.cam;
    if (cx < -260 || cx > 1220) return;
    ctx.save();
    // 矮木柵（在石頭後方）
    ctx.fillStyle = "#6b5136";
    ctx.fillRect(cx - 158, GROUND - 66, 7, 66);
    ctx.fillRect(cx + 151, GROUND - 66, 7, 66);
    ctx.save();
    ctx.translate(cx + 76, GROUND - 52); ctx.rotate(0.012);
    ctx.fillRect(-84, -3, 168, 6);
    ctx.restore();
    ctx.save();
    ctx.translate(cx - 76, GROUND - 52); ctx.rotate(-0.01);
    ctx.fillRect(-82, -3, 166, 6);
    ctx.restore();
    ctx.fillStyle = "rgba(0,0,0,.18)";
    ctx.fillRect(cx - 158, GROUND - 40, 7, 3);
    ctx.fillRect(cx + 151, GROUND - 40, 7, 3);
    // 土包地
    ctx.fillStyle = "rgba(122,100,62,.5)";
    ctx.beginPath(); ctx.ellipse(cx, GROUND + 2, 182, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(105,86,52,.45)";
    ctx.beginPath(); ctx.ellipse(cx, GROUND + 1, 122, 8, 0, 0, Math.PI * 2); ctx.fill();
    // 石圈（固定排布，不逐幀亂跳）
    const cols = ["#8d8578", "#a79d8b", "#7a7264", "#98917f"];
    for (let i = 0; i < 15; i++) {
      const a = Math.PI * (0.06 + 0.88 * (i / 14));
      const sx = cx + Math.cos(a) * 176, sy = GROUND + 2 + Math.sin(a) * 10;
      const r = 6.5 + ((i * 37) % 5);
      ctx.fillStyle = cols[i % 4];
      ctx.beginPath(); ctx.ellipse(sx, sy, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.14)";
      ctx.beginPath(); ctx.ellipse(sx - r * 0.25, sy - r * 0.2, r * 0.5, r * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function drawTombstone() {
    const x = GRAVE_X - T.cam;
    if (x < -220 || x > 1180) return;
    const bare = ART.tombBare, sword = ART.swordLayer;
    if (ready(bare)) {
      const h = 252, w = h * bare.naturalWidth / bare.naturalHeight;
      shadow(x, GROUND - 1, w * 0.4);
      ctx.drawImage(bare, x - w / 2, GROUND - h, w, h);
      if (ready(sword) && ["toGrave", "grave", "pulling"].includes(T.phase)) {
        /* 2027-01-02 Xiao 尺寸定案：劍全長頂多身高一半多一點（單手劍）。
           劍層已在圖檔端沿石頭頂緣裁切（入石部分不畫），繪製再縮到 207 高：
           握點落在 (GRAVE_X-17, GROUND-182)，對 G2 三格的手 */
        const rise = T.swordRise || 0;
        /* 沉劍 +12：實測劍柄中心在 GROUND-188，比玄郎拳頭可及高度（約 176）高，
           沉下去讓劍柄回到他雙手的位置（Xiao 16:15 指正手與劍柄沒湊在一起） */
        const dx = -0.454 * rise, dy = -0.891 * rise + 12;
        const sh2 = 207, sw2 = sh2 * sword.naturalWidth / sword.naturalHeight;
        ctx.drawImage(sword, x - sw2 / 2 + 14 + dx, GROUND - sh2 + dy, sw2, sh2);
      }
      if (T.phase === "pulling" && T.pullT > 0.7) {
        const k = Math.min(1, (T.pullT - 0.55) / 1.15);
        ctx.save();
        ctx.fillStyle = "rgba(216,204,170," + (0.35 * k) + ")";
        for (let i = 0; i < 5; i++) {
          const px = x + (i - 2) * 26 + Math.sin(T.animT * 31 + i * 2.1) * 3;
          ctx.beginPath(); ctx.ellipse(px, GROUND - 3, 7 + k * 6, 3.4, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    } else if (ready(ART.tombstone)) {
      const im = ART.tombstone, h = 235, w = h * im.naturalWidth / im.naturalHeight;
      shadow(x, GROUND - 1, w * 0.4);
      ctx.drawImage(im, x - w / 2, GROUND - h, w, h);
    }
  }
  function drawHero() {
    const P = T.phase;
    if (P === "fall") {
      const im = ART.heroStand;
      if (!ready(im)) return;
      const h = HERO_H, w = h * im.naturalWidth / im.naturalHeight;
      ctx.save();
      ctx.translate(T.px - T.cam, GROUND + T.fallY);
      ctx.rotate(-0.1);
      ctx.drawImage(im, -w / 2, -h, w, h);
      ctx.restore();
      return;
    }
    if (P === "sit") { drawSit(); return; }
    if (P === "getup") { drawGetup(Math.min(3, Math.floor(T.getupT / 0.19))); return; }
    if (P === "after") { drawGetup(T.afterT < 0.2 ? 1 : (T.afterT < 0.4 ? 2 : 3)); return; }
    if (P === "trip" || P === "prone" || P === "rescue") { drawProne(); return; }
    if (P === "practice") {
      if (T.punchT > 0) { drawPunch(); return; }
      const sx = T.px - T.cam;
      /* 衝刺精靈圖（Xiao 包 I，2027-01-02 到貨）：蓄勢→爆發→全速，結束煞車格停 0.12 秒 */
      if ((T.dashT > 0 || T.brakeT > 0) && ready(ART.dashSeq[2])) {
        const fi = T.brakeT > 0 ? 3 : (T.dashT > 0.15 ? 0 : (T.dashT > 0.07 ? 1 : 2));
        drawSeqFrame(ART.dashSeq[fi], sx, GROUND, T.face, DASH_REF, DASH_ANCH[fi]);
        return;
      }
      /* 跳躍精靈圖（Xiao 包 H）：蓄力蹲→起跳→最高點→下落→落地緩衝，照 vy 選格 */
      if ((T.jumpCharge > 0 || T.airY < 0 || T.landT > 0) && ready(ART.jumpSeq[2])) {
        const fi = T.jumpCharge > 0 ? 0 : T.landT > 0 ? 4 : (T.vy < -300 ? 1 : (T.vy < 60 ? 2 : 3));
        drawSeqFrame(ART.jumpSeq[fi], sx, GROUND + (T.airY || 0), T.face, JUMP_REF, JUMP_ANCH[fi]);
        return;
      }
      drawChar(ART.heroStand, sx, HERO_H, T.face, Math.abs(T.vx) > 9, T.walk, ART.heroWalk, T.airY || 0);
      return;
    }
    if (P === "pulling") {
      const x = T.px - T.cam;
      if (T.pullT < 0.45) { drawChar(ART.heroStand, x, HERO_H, T.face, T.px < GRAVE_X - 100, T.walk, ART.heroWalk, 0); return; }
      /* 2027-01-02 Xiao 動作分解（包 G2 三格已到貨、巨劍已擦除、握點對沉劍後的握柄）：
         <0.95 右手先握＋微微前傾 → <1.30 左手不受控制跟上 → 之後雙手咬牙拔出（後仰＋抖動） */
      const fr = T.pullT < 0.95 ? ART.pull1 : (T.pullT < 1.30 ? ART.pullMid : ART.pull2);
      const im = ready(fr) ? fr : ART.punch[1];
      if (ready(im)) {
        const h = HERO_H, w = h * im.naturalWidth / im.naturalHeight;
        const anch = im === ART.punch[1] ? 0.362 : (im._anch || 0.45);
        const k = Math.max(0, Math.min(1, (T.pullT - 0.55) / 1.15));
        const tilt = im === ART.pull1 ? -0.04 : (im === ART.pull2 ? 0.05 + 0.075 * k + Math.sin(T.animT * 39) * 0.018 * k : 0);
        const jx = im === ART.pull2 ? Math.sin(T.animT * 47) * 1.6 * k : 0;
        /* 握點偏移（實測各格拳頭中心相對腳錨；格3 用上拳）：直接把拳頭釘在劍層實測的
           劍柄中心（GRAVE_X-17, GROUND-176，沉劍後），旋轉也以該點為軸，手不離柄 */
        const GD = im === ART.pull1 ? [76, 173] : im === ART.pullMid ? [77, 173] : im === ART.pull2 ? [72, 177] : null;
        shadow(x, GROUND - 1, 40);
        ctx.save();
        if (GD) {
          const rise2 = T.swordRise || 0;
          ctx.translate(GRAVE_X - T.cam - 17 - 0.454 * rise2, GROUND - 176 - 0.891 * rise2);
          ctx.rotate(-tilt);
          ctx.drawImage(im, -anch * w - GD[0] + jx, -(h - GD[1]), w, h);
        } else {
          ctx.translate(x + jx, GROUND);
          ctx.rotate(-tilt);
          ctx.drawImage(im, -anch * w, -h, w, h);
        }
        ctx.restore();
      }
      return;
    }
    if (P === "pulled" && !T.dlg && (ready(ART.pullC3) || ready(ART.pullC1))) {
      /* 拔出定格：包 G3 雙手版優先（Xiao 16:29 拍板），包 G 單手版備援。
         劍先畫、人在上（拳頭蓋住劍柄＝真的握住）；消散期間真劍淡出，對話開始前切回站姿 */
      const useC3 = ready(ART.pullC3);
      const im = useC3 ? ART.pullC3 : ART.pullC1, h = HERO_H, w = h * im.naturalWidth / im.naturalHeight;
      const anch = useC3 ? 0.223 : 0.283;
      const dx = T.dipX || 0, x0 = T.px - T.cam + dx;
      shadow(x0, GROUND - 1, 40);
      if (T.pullSettle < 1.7 && ready(ART.swordFull)) {
        const diss = T.pullSettle < 0.95 ? 0 : (T.pullSettle - 0.95) / 0.75;
        const sim = ART.swordFull, sh = 122, sw2 = sh * sim.naturalWidth / sim.naturalHeight;
        const gx = x0 + ((useC3 ? 0.656 : 0.486) - anch) * w, gy = GROUND - h + (useC3 ? 0.390 : 0.151) * h - diss * 12;
        ctx.save();
        ctx.globalAlpha = 1 - diss;
        ctx.translate(gx, gy);
        if (useC3) ctx.rotate(0.35 + diss * 0.06);
        else { ctx.rotate(-0.45 - diss * 0.1); ctx.scale(1, -1); }
        if (diss > 0) { ctx.shadowColor = "rgba(255,60,40,.85)"; ctx.shadowBlur = 18 * diss; }
        ctx.drawImage(sim, -sw2 * 0.5, -sh * 0.86, sw2, sh);
        ctx.restore();
      }
      ctx.drawImage(im, x0 - anch * w, GROUND - h, w, h);
      return;
    }
    drawChar(ART.heroStand, T.px - T.cam + (T.dipX || 0), HERO_H, T.face, Math.abs(T.vx) > 9, T.walk, ART.heroWalk, 0);
    if (P === "pulled" && T.pullSettle < 1.7 && ready(ART.swordFull)) {
      // 拔出後握在手上；0.95 秒後開始消散（上飄＋淡出＋紅光）
      const diss = T.pullSettle < 0.95 ? 0 : (T.pullSettle - 0.95) / 0.75;
      const im = ART.swordFull, sh = 168, sw2 = sh * im.naturalWidth / im.naturalHeight;
      const hx = T.px - T.cam + (T.dipX || 0) + 20, hy = GROUND - 100 - diss * 12;
      ctx.save();
      ctx.globalAlpha = 1 - diss;
      ctx.translate(hx, hy); ctx.rotate(0.30 + diss * 0.1);
      if (diss > 0) { ctx.shadowColor = "rgba(255,60,40,.85)"; ctx.shadowBlur = 18 * diss; }
      ctx.drawImage(im, -sw2 * 0.5, -sh * 0.88, sw2, sh);
      ctx.restore();
    }
  }
  function drawDust() {
    if (T.dustT < 0) return;
    const x = T.px - T.cam, k = T.dustT / 0.7;
    ctx.save();
    ctx.fillStyle = "rgba(216,204,170," + (0.5 * (1 - k)) + ")";
    for (let i = 0; i < 6; i++) {
      const dx = (i - 2.5) * (14 + k * 46), r = 5 + k * 13;
      ctx.beginPath(); ctx.ellipse(x + dx, GROUND - 3 - k * 7, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function drawRock() {
    if (!["walk", "howl", "chase"].includes(T.phase)) return;
    const x = TRIP_X - T.cam;
    if (x < -40 || x > 1000) return;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,.25)";
    ctx.beginPath(); ctx.ellipse(x, GROUND - 1, 17, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8d8578";
    ctx.beginPath(); ctx.ellipse(x, GROUND - 5, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#a79d8b";
    ctx.beginPath(); ctx.ellipse(x - 4, GROUND - 8, 8, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawPlain() {
    const pim = ART.plain;
    if (ready(pim)) {
      const bh = 540, bw = bh * pim.naturalWidth / pim.naturalHeight;
      const shift = T.cam * 0.35, k = Math.floor(shift / bw);
      let x = -(shift - k * bw);
      for (let j = k; x < 960; x += bw, j++) {
        ctx.save();
        /* 每塊往右多畫 2px 重疊，避免小數座標下相鄰圖塊間露出底色的髮絲黑線（Xiao 18:33 抓到）；
           v24.60 修正：鏡像塊的 +2 原本往左長（translate x+bw），跟下一塊的交界仍是零重疊、黑線還在（Xiao 19:29 再抓），改 translate x+bw+2 讓它跟直向塊一樣往右重疊 */
        if (Math.abs(j) % 2 === 1) { ctx.translate(x + bw + 2, 0); ctx.scale(-1, 1); ctx.drawImage(pim, 0, 0, bw + 2, bh); }
        else ctx.drawImage(pim, x, 0, bw + 2, bh);
        ctx.restore();
      }
      ctx.fillStyle = "#b3a05f";
      ctx.fillRect(0, GROUND, 960, 540 - GROUND + 2);
      ctx.fillStyle = "rgba(194,175,107,.9)"; ctx.fillRect(0, GROUND, 960, 3);
      return;
    }
    ctx.fillStyle = "#cfe3ee"; ctx.fillRect(0, 0, 960, GROUND);
    ctx.fillStyle = "#b9a05e"; ctx.fillRect(0, GROUND, 960, 540 - GROUND + 2);
  }
  function drawBackSprite(im, x, feetY, h, alpha) {
    if (!ready(im) || alpha <= 0) return;
    const w = h * im.naturalWidth / im.naturalHeight;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath(); ctx.ellipse(x, feetY - 1, w * 0.32, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(im, x - w / 2, feetY - h, w, h);
    ctx.restore();
  }
  function drawHut() {
    const HS = hutState();
    if (!HS) return;
    const him = HS.img, HH = HS.HH, hw = HS.HW;
    const x = T.hutX - T.cam;
    ctx.fillStyle = "rgba(0,0,0,.16)";
    ctx.beginPath(); ctx.ellipse(x, GROUND + 3, hw * 0.44, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(him, x - hw / 2, GROUND + 4 - HH, hw, HH);
  }
  function drawInteriorScene() {
    const im = ART.hutIn;
    if (ready(im)) ctx.drawImage(im, 0, 0, 960, 540);
    else { ctx.fillStyle = "#241a12"; ctx.fillRect(0, 0, 960, 540); }
    const him = ART.heroStand;
    if (ready(him)) {
      const h = 252, w = h * him.naturalWidth / him.naturalHeight;
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.beginPath(); ctx.ellipse(330, 500, 40, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(him, 330 - w / 2, 500 - h, w, h);
    }
    const oim = ART.oldman;
    if (ready(oim)) {
      const h = 236, w = h * oim.naturalWidth / oim.naturalHeight;
      ctx.fillStyle = "rgba(0,0,0,.35)";
      ctx.beginPath(); ctx.ellipse(618, 498, 36, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(oim, 618 - w / 2, 498 - h, w, h);
    }
  }
  function drawWolf(x, face, dead, deadT, run) {
    const wim = ART.wolf;
    if (dead && ready(ART.wolfDead)) {
      const dim = ART.wolfDead, WW = 168, wh = WW * dim.naturalHeight / dim.naturalWidth;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - deadT / 1.4);
      ctx.translate(x, GROUND);
      ctx.fillStyle = "rgba(0,0,0,.3)";
      ctx.beginPath(); ctx.ellipse(0, -1, 74, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.scale(face === 1 ? -1 : 1, 1);
      ctx.drawImage(dim, -WW / 2, -wh, WW, wh);
      ctx.restore();
      return;
    }
    if (ready(wim)) {
      const WW = 238, wh = WW * wim.naturalHeight / wim.naturalWidth;
      ctx.save();
      ctx.translate(x, GROUND);
      ctx.fillStyle = "rgba(0,0,0,.3)";
      ctx.beginPath(); ctx.ellipse(0, -1, 62, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.scale(face === 1 ? -1 : 1, 1);
      const bob = run ? -Math.abs(Math.sin(T.t * 13)) * 4 : 0;
      ctx.drawImage(wim, -WW / 2, -wh + bob, WW, wh);
      ctx.restore();
      return;
    }
  }
  function drawHorseStand(x, faceRight) {
    const him = ART.horse;
    if (!ready(him)) return;
    const HH = 250, hw = HH * him.naturalWidth / him.naturalHeight;
    ctx.save();
    ctx.translate(x, GROUND);
    ctx.fillStyle = "rgba(0,0,0,.30)";
    ctx.beginPath(); ctx.ellipse(0, -1, 100, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    if (faceRight) ctx.scale(-1, 1); // 原生朝左
    ctx.drawImage(him, -hw / 2, -HH, hw, HH);
    ctx.restore();
  }
  function drawKnightStand(x, im, flip) {
    const pic = ready(im) ? im : ART.knight;
    if (!ready(pic)) return;
    const KH = 224, kw = KH * pic.naturalWidth / pic.naturalHeight;
    ctx.save();
    ctx.translate(x, GROUND);
    ctx.fillStyle = "rgba(0,0,0,.3)";
    ctx.beginPath(); ctx.ellipse(0, -1, 30, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(pic, -kw / 2, -KH, kw, KH);
    ctx.restore();
  }
  function drawRescue() {
    const k = T.knight, hx = T.horseX - T.cam;
    if (!k) { if (T.horseX) drawHorseStand(hx, true); return; }
    /* 揚塵畫在馬身後面 */
    if (T.dustP) for (const d of T.dustP) {
      ctx.save();
      ctx.fillStyle = "rgba(198,180,128," + Math.max(0, d.a).toFixed(3) + ")";
      ctx.beginPath(); ctx.ellipse(d.x - T.cam, d.y, d.r * 1.5, d.r * 0.62, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (k.state === "ridein") {
      /* 奔入改用奔馳圖集翻面＋逐格循環＋落蹄起伏，不再拿靜幀滑行（Xiao 18:33 抓「馬用飄的、女主角像貼圖」） */
      const im = ART.knightRide;
      if (ready(im)) {
        const cw = im.naturalWidth / 4, chh = im.naturalHeight;
        const HH = 302, w = HH * cw / chh;
        const ph = (T.rideInD || 0) / 48, fi = Math.floor(ph) % 4;
        const bobY = -Math.abs(Math.sin(ph * Math.PI)) * 6;
        shadow(hx, GROUND - 1, 105);
        ctx.save();
        ctx.translate(hx, GROUND + bobY); ctx.scale(-1, 1);
        ctx.drawImage(im, fi * cw, 0, cw, chh, -w / 2, -HH, w, HH);
        ctx.restore();
      } else {
        drawGroundIm(ART.dismount[0], hx, 373, false);
        shadow(hx, GROUND - 1, 105);
      }
    } else if (k.state === "leap") {
      /* 下馬改用 Xiao 的 6 格精靈圖逐格播（複合圖以馬身高 250 等比縮放、貼地、馬身錨 0.48） */
      const fim = ART.dismountSeq[Math.min(5, Math.floor(k.t / 0.62 * 6))];
      if (ready(fim)) {
        const S = 250 / 624, w = fim.naturalWidth * S, h = fim.naturalHeight * S;
        shadow(hx, GROUND - 1, 105);
        ctx.drawImage(fim, hx - w * 0.48, GROUND - h, w, h);
      } else {
        drawGroundIm(ART.dismount[1], hx + 26, 368, false);
        shadow(hx, GROUND - 1, 105);
      }
    } else if (k.state === "slash1") {
      drawGroundIm(ART.knightSlash[0], hx, 287, false);
      shadow(hx, GROUND - 1, 105);
    } else if (k.state === "slash2") {
      drawGroundIm(ART.knightSlash[1], hx, 287, false);
      shadow(hx, GROUND - 1, 105);
    } else if (k.state === "glance") {
      drawHorseStand(hx, true);
      drawKnightStand(T.knightX - T.cam, ART.knightDown, true); // 朝右下看倒地的玄郎
    } else if (k.state === "sheathe") {
      drawHorseStand(hx, true);
      /* 收劍改用 Xiao 的 5 格精靈圖逐格播，以頭部中心為錨避免身體左右跳 */
      const SANCH = [0.483, 0.550, 0.550, 0.547, 0.490];
      const fi = Math.min(4, Math.floor(k.t / 1.0 * 5));
      const fim = ART.sheatheSeq[fi];
      if (ready(fim)) {
        const KH = 224, w = KH * fim.naturalWidth / fim.naturalHeight;
        const kx = T.knightX - T.cam;
        ctx.save();
        ctx.translate(kx, GROUND);
        ctx.fillStyle = "rgba(0,0,0,.3)";
        ctx.beginPath(); ctx.ellipse(0, -1, 30, 2.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(fim, -w * SANCH[fi], -KH, w, KH);
        ctx.restore();
      } else drawKnightStand(T.knightX - T.cam, ART.knightSheathe, false);
    } else if (k.state === "turn") {
      const idx = Math.min(2, Math.floor(k.t / 0.3));
      const im = ART.horseTurn[idx];
      if (ready(im)) {
        const h = 250, w = h * im.naturalWidth / im.naturalHeight;
        shadow(hx, GROUND - 1, 100);
        ctx.drawImage(im, hx - w / 2, GROUND - h, w, h);
      } else drawHorseStand(hx, true);
      drawKnightStand(T.knightX - T.cam, ART.knight, false);
    } else if (k.state === "mount") {
      /* 上馬改用 Xiao 的 6 格精靈圖逐格播（複合圖以馬身高 250 等比縮放、貼地、馬身錨 0.42） */
      const fim = ART.mountSeq[Math.min(5, Math.floor(k.t / 0.7 * 6))];
      if (ready(fim)) {
        const S = 250 / 658, w = fim.naturalWidth * S, h = fim.naturalHeight * S;
        shadow(hx, GROUND - 1, 100);
        ctx.drawImage(fim, hx - w * 0.42, GROUND - h, w, h);
      } else {
        const im = ART.knightMount;
        if (ready(im)) {
          const h = 252, w = h * im.naturalWidth / im.naturalHeight;
          shadow(hx, GROUND - 1, 100);
          ctx.drawImage(im, hx - w / 2, GROUND - h, w, h);
        } else drawHorseStand(hx, false);
      }
    } else if (k.state === "ride") {
      const im = ART.knightRide;
      const x = k.x - T.cam;
      if (ready(im)) {
        const cw = im.naturalWidth / 4, chh = im.naturalHeight;
        const HH = 208, w = HH * cw / chh;
        const ph = (k.rideD || 0) / 62, fi = Math.floor(ph) % 4;
        const bobY = -Math.abs(Math.sin(ph * Math.PI)) * 5;
        shadow(x, GROUND - 1, 92);
        ctx.drawImage(im, fi * cw, 0, cw, chh, x - w / 2, GROUND - HH + bobY, w, HH);
      }
    }
  }
  function drawOldmanAt(x, face, walkD) {
    let im = ART.oldman, stand = false;
    if (walkD != null) {
      const f = ART.oldmanWalk[Math.floor(walkD / 52) % 4];
      if (ready(f)) im = f; else stand = true;
    } else stand = true;
    if (!ready(im)) return;
    const OH = 200, ow = OH * im.naturalWidth / im.naturalHeight;
    ctx.save();
    ctx.translate(x, GROUND);
    ctx.fillStyle = "rgba(0,0,0,.32)";
    ctx.beginPath(); ctx.ellipse(0, -1, 34, 2.8, 0, 0, Math.PI * 2); ctx.fill();
    // 站姿圖原生目光朝左、走路幀原生朝右，翻面條件相反，統一 face：1=朝右、-1=朝左
    if (stand ? face === 1 : face === -1) ctx.scale(-1, 1);
    ctx.drawImage(im, -ow / 2, -OH, ow, OH);
    ctx.restore();
  }
  function drawEnter() {
    const o = T.eO, hh = T.eH;
    if (o && o.a > 0 && T.phase === "oldenter") {
      if (o.back) drawBackSprite(ART.oldmanBack, o.x - T.cam, o.feet, 200 * o.s, o.a);
      else drawOldmanAt(o.x - T.cam, 1, null);
    }
    if (hh && hh.a > 0 && T.phase === "enter") {
      drawBackSprite(ART.heroBack, hh.x - T.cam, hh.feet, HERO_H * hh.s, hh.a);
    }
  }
  // 填法照 Xiao 的方法：拿外框溝槽的原形（同角度、帶尖端）縮小一圈實體填滿；
  // 減少時右端整組（上緣＋尖端＋下緣）平行左移、斜度不變，形狀永遠跟框一致，不會卡卡。
  function barFill(X, Y, W, H, poly, frac, c1, c2) {
    const f = Math.max(0, Math.min(1, frac));
    // 四個角先往形心內縮一點，保證填色永遠在框裡面、不超出
    const cx = poly.reduce((a, p) => a + p[0], 0) / 4, cy = poly.reduce((a, p) => a + p[1], 0) / 4;
    const P = poly.map(p => [X + W * (p[0] + (cx - p[0]) * 0.04), Y + H * (p[1] + (cy - p[1]) * 0.04)]);
    const dx = (1 - f) * (P[1][0] - P[0][0]);
    const Q = P.map((p, i) => (i === 1 || i === 2) ? [p[0] - dx, p[1]] : p);
    ctx.save();
    ctx.beginPath();
    Q.forEach((p, i) => { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
    ctx.closePath(); ctx.clip();
    const g = ctx.createLinearGradient(0, Y, 0, Y + H);
    g.addColorStop(0, c2); g.addColorStop(0.5, c1); g.addColorStop(1, c1);
    ctx.fillStyle = g;
    ctx.fillRect(Q[0][0] - 4, Y, (Q[2][0] - Q[0][0]) + 8, H);
    ctx.fillStyle = "rgba(255,255,255,.20)";
    ctx.fillRect(Q[0][0] - 4, Q[0][1] + 2, (Q[1][0] - Q[0][0]) + 4, H * 0.055);
    ctx.restore();
  }
  function drawHUD() {
    const F = ART.hudFrame;
    if (ready(F)) {
      const X = 12, Y = 8, W = 445, H = W * F.naturalHeight / F.naturalWidth;
      ctx.save();
      ctx.drawImage(F, X, Y, W, H);
      const im = ART.faceXi;
      if (ready(im)) {
        const cx = X + W * 0.143, cy = Y + H * 0.483, r = W * 0.098;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy); ctx.closePath(); ctx.clip();
        ctx.drawImage(im, cx - r, cy - r, r * 2, r * 2);
        ctx.restore();
      }
      const hp = (T.hp == null ? 100 : T.hp), mhp = (T.mhp == null ? 100 : T.mhp);
      const mp = (T.mp == null ? 100 : T.mp), mmp = (T.mmp == null ? 100 : T.mmp);
      barFill(X, Y, W, H, [[0.254, 0.308], [0.990, 0.300], [0.960, 0.447], [0.291, 0.446]], hp / mhp, "#d92c30", "#ff8a75");
      barFill(X, Y, W, H, [[0.265, 0.584], [0.930, 0.574], [0.852, 0.729], [0.205, 0.743]], mp / mmp, "#1f6fd6", "#7cc4ff");
      ctx.textAlign = "left";
      ctx.font = "bold 15px sans-serif";
      ctx.shadowColor = "rgba(0,0,0,.85)"; ctx.shadowBlur = 4;
      ctx.fillStyle = "#eef1f6";
      ctx.fillText("魏玄朗", X + W * 0.272, Y + H * 0.205);
      ctx.font = "10px sans-serif"; ctx.fillStyle = "#ffe3de"; ctx.textAlign = "right";
      ctx.fillText("HP " + hp, X + W * 0.918, Y + H * 0.408);
      ctx.fillStyle = "#e2f1ff";
      ctx.fillText("MP " + mp, X + W * 0.862, Y + H * 0.678);
      ctx.textAlign = "left";
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffd76a"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("0", X + W * 0.054, Y + H * 0.798 + 5);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.fillStyle = "rgba(10,14,24,.55)";
    ctx.beginPath(); ctx.roundRect(14, 12, 252, 56, 10); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif";
    ctx.fillText("玄郎  Lv 0", 66, 30);
    ctx.restore();
  }
  function drawDlg() {
    if (!T.dlg) return;
    const line = T.dlg.lines[T.dlg.i];
    if (!line) return;
    if (line.speaker === "narr") {
      /* 旁白：無頭像無名字，上方置中細框（女騎士段專用，Xiao 定案） */
      ctx.save();
      ctx.font = "17px sans-serif"; ctx.textAlign = "center";
      const w = ctx.measureText(line.tx).width + 56;
      ctx.fillStyle = "rgba(8,10,18,.82)";
      ctx.beginPath(); ctx.roundRect((960 - w) / 2, 108, w, 46, 12); ctx.fill();
      ctx.strokeStyle = "rgba(255,215,106,.45)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect((960 - w) / 2, 108, w, 46, 12); ctx.stroke();
      ctx.fillStyle = "#f4f1e6";
      ctx.fillText(line.tx, 480, 137);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.textAlign = "left";
    const DY = T.phase === "prone" ? 118 : 414;
    ctx.fillStyle = "rgba(8,10,18,.88)";
    ctx.beginPath(); ctx.roundRect(70, DY, 820, 104, 14); ctx.fill();
    ctx.strokeStyle = "rgba(255,215,106,.5)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(70, DY, 820, 104, 14); ctx.stroke();
    let tx = 96;
    const im = linePortrait(line);
    if (im) {
      ctx.save();
      ctx.beginPath(); ctx.arc(118, DY + 52, 30, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(im, 88, DY + 22, 60, 60);
      ctx.restore();
      ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(118, DY + 52, 30, 0, Math.PI * 2); ctx.stroke();
      tx = 164;
    }
    ctx.fillStyle = "#ffd76a"; ctx.font = "bold 14px sans-serif";
    ctx.fillText(line.who || "", tx, DY + 30);
    ctx.fillStyle = "#f4f1e6"; ctx.font = "17px sans-serif";
    ctx.fillText(line.tx, tx, DY + 64);
    ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.font = "12px sans-serif";
    ctx.fillText("空白鍵 / 點按 ▼", 796, DY + 92);
    ctx.restore();
  }
  function drawHint() {
    if (!T.hint || T.dlg) return;
    ctx.save();
    ctx.font = "bold 15px sans-serif";
    const w = ctx.measureText(T.hint).width + 30;
    ctx.fillStyle = "rgba(8,10,18,.6)";
    ctx.beginPath(); ctx.roundRect((960 - w) / 2, 148, w, 30, 15); ctx.fill();
    ctx.fillStyle = "#ffe9a8"; ctx.textAlign = "center";
    ctx.fillText(T.hint, 480, 169);
    ctx.restore();
  }

  T.frame = function (dt) {
    if (!T.active) return;
    dt = Math.min(dt || 0.016, 0.05);
    upd(dt);
    ctx.save();
    if (T.shake > 0) ctx.translate((Math.random() - 0.5) * 7 * T.shake * 6, (Math.random() - 0.5) * 5 * T.shake * 6);
    ctx.clearRect(-12, -12, 984, 564);
    if (T.phase === "interior") {
      drawInteriorScene();
    } else {
      drawPlain();
      drawRock();
      if (T.phase === "practice") drawPost();
      if (["toGrave", "grave", "pulling", "pulled", "endcard"].includes(T.phase)) { drawGravePlot(); drawTombstone(); }
      const hutNear = T.hutX - T.cam > -500 && T.hutX - T.cam < 1300;
      if (hutNear && ["follow", "oldenter", "hutwait", "enter", "doorfade", "backhut", "toGrave"].includes(T.phase)) drawHut();
      if (T.wolf) drawWolf(T.wolf.x - T.cam, T.wolf.face, T.wolf.dead, T.wolf.deadT, T.phase === "chase");
      if (T.phase === "rescue") drawRescue();
      if (T.phase === "oldenter") { drawEnter(); drawHero(); }
      else if (T.phase === "enter") drawEnter();
      else if (T.phase !== "rescue") {
        if (T.old) drawOldmanAt(T.old.x - T.cam, T.old.face, (T.old.state === "in" || T.old.state === "walk") ? T.old.walkD : null);
        drawHero();
      } else {
        drawHero();
      }
      drawDust();
      if (T.slashDone && T.phase === "rescue" && T.rescueT < 1.2) {
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(T.wolf.x - T.cam, GROUND - 60, 66, -0.6, 1.5); ctx.stroke();
        ctx.restore();
      }
    }
    if (T.skyRed > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = T.skyRed * 0.9;
      ctx.fillStyle = "rgb(255,105,75)";
      ctx.fillRect(-12, -12, 984, 564);
      ctx.restore();
      ctx.save();
      ctx.fillStyle = "rgba(140,10,5," + (T.skyRed * 0.16) + ")";
      ctx.fillRect(-12, -12, 984, 564);
      ctx.restore();
    }
    ctx.restore();
    drawHint();
    drawDlg();
    if (T.flashA > 0) {
      ctx.fillStyle = "rgba(255,255,255," + T.flashA * 0.55 + ")";
      ctx.fillRect(0, 0, 960, 540);
    }
    if (T.phase === "xfade" && T.xfade) {
      const t = T.xfade.t;
      ctx.fillStyle = "rgba(0,0,0," + (t < 0.5 ? t * 2 : (1 - t) * 2) + ")";
      ctx.fillRect(0, 0, 960, 540);
    }
    if (T.phase === "doorfade") {
      ctx.fillStyle = "rgba(0,0,0," + Math.min(1, T.doorT / 0.9) + ")";
      ctx.fillRect(0, 0, 960, 540);
    }
    if (T.phase === "endcard") {
      ctx.fillStyle = "#0b0e16"; ctx.fillRect(0, 0, 960, 540);
      ctx.fillStyle = "#f4f1e6"; ctx.font = "bold 22px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("教學關・完", 480, 262);
      ctx.font = "14px sans-serif"; ctx.fillStyle = "rgba(255,255,255,.6)";
      ctx.fillText("玄郎拔出了赤色魔劍——旅程，才正要開始", 480, 292);
      ctx.textAlign = "left";
    }
    drawHUD();
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.font = "11px sans-serif";
    ctx.fillText("Esc 跳過教學關", 862, 530);
    ctx.restore();
  };
})();
