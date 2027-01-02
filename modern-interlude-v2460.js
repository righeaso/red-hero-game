/* 本機版：序章之後進入現代廣告公司，一路走到墜入異世界，再開始第一關。不改序章、不上傳雲端。 */
(function () {
  const canvas = document.getElementById("c");
  const ctx = canvas.getContext("2d");

  function loadImg(src) {
    const im = new Image();
    im.src = src;
    return im;
  }

  const ART_VER = "art29";
  const interludeBgm = new Audio("assets/interlude-night.mp3?v=" + ART_VER);
  interludeBgm.loop = true;
  interludeBgm.preload = "auto";
  const INTERLUDE_VOL = 0.34;
  const VOICE_VER = "voice2"; // 2027-01-02 主管兩句換低沉權威款新語音
  const voiceClips = {};
  let voiceAudio = null;
  let voiceState = "idle";
  let voiceHoldUntil = 0;
  function loadWalk(folder, count) {
    const frames = [];
    for (let i = 0; i < count; i++) {
      const n = String(i).padStart(2, "0");
      frames.push(loadImg("assets/" + folder + "/" + n + ".png?v=" + ART_VER));
    }
    return frames;
  }
  const ART = {
    office: loadImg("assets/bg-office-play.jpg?v=" + ART_VER),
    street: loadImg("assets/bg-street-play.jpg?v=" + ART_VER),
    sleepDesk: loadImg("assets/Shiou5.jpeg?v=" + ART_VER),
    fallScene: loadImg("assets/DOWN.jpeg?v=" + ART_VER),
    heroStand: loadImg("assets/hero-stand/idle.png?v=" + ART_VER),
    mateStand: loadImg("assets/mate-stand/idle.png?v=" + ART_VER),
    heroIdle: loadImg("assets/hero-manga/idle.png?v=" + ART_VER),
    heroSleep: loadImg("assets/hero-manga/sleep.png?v=" + ART_VER),
    girlIdle: loadImg("assets/girl-game/idle.png?v=" + ART_VER),
    bossIdle: loadImg("assets/boss-walk/07.png?v=" + ART_VER),
    bossPoint: loadImg("assets/boss-point.png?v=" + ART_VER),
    mateIdle: loadImg("assets/mate-game/idle.png?v=" + ART_VER),
    heroWalk: loadWalk("hero-walk-step", 38),
    girlWalk: loadWalk("girl-walk-step", 20),
    bossWalk: loadWalk("boss-walk", 34),
    mateWalk: loadWalk("mate-game-walk", 2),
    faceXi: loadImg("assets/face/hero-face-xi.png?v=face1"),
    faceNu: loadImg("assets/face/hero-face-nu.png?v=face1"),
    faceAi: loadImg("assets/face/hero-face-ai.png?v=face1"),
    faceLe: loadImg("assets/face/hero-face-le.png?v=face1"),
    mateXi: loadImg("assets/face/mate-face-xi.png?v=face4"),
    mateNu: loadImg("assets/face/mate-face-nu.png?v=face4"),
    bossNu: loadImg("assets/face/boss-face-nu.png?v=face4"),
  };
  const FACE = {
    hero: { xi: ART.faceXi, nu: ART.faceNu, ai: ART.faceAi, le: ART.faceLe },
    mate: { xi: ART.mateXi, nu: ART.mateNu },
    boss: { nu: ART.bossNu },
  };
  function linePortrait(line) {
    if (!line || !line.speaker || !line.face || !FACE[line.speaker]) return null;
    const im = FACE[line.speaker][line.face];
    if (!im || !im.complete || !im.naturalWidth) return null;
    return im;
  }

  const HERO_CYCLE = 106;
  const GIRL_CYCLE = 23;
  const BOSS_CYCLE = 35;

  const GROUND = 534; // 2027-01-02 Xiao 定案：520 還要再往下，貼近畫面下緣
  const HERO_H = 215;
  const BOSS_H = 215;
  const GIRL_H = 143;
  const HERO_R = 22;
  const GIRL_R = 14;
  const BOSS_R = 19;
  const HERO_SPD = 67;
  const GIRL_SPD = 32;
  const BOSS_SPD = 25;

  const MOD = {
    active: false,
    phase: "fadein",
    t: 0,
    fade: 1,
    cam: 0,
    worldW: 2200,
    px: 180,
    vx: 0,
    face: 1,
    walk: 0,
    girlX: 0,
    girlOn: false,
    girlWalk: 0,
    bossX: 1680,
    bossOn: true,
    bossLeave: false,
    bossFace: -1,
    bossWalk: 0,
    mateX: 520,
    mateOn: false,
    mateFace: -1,
    mateWalk: 0,
    woke: false,
    sleepCalled: false,
    dlg: null,
    dlgI: 0,
    lock: false,
    hint: "",
    rain: [],
    ended: false,
    streetTalked: false,
  };

  // 每一句只顯示正在說話的人。表情跟這一句的台詞、聲音綁在一起。
  const SLEEP_CALL = [
    { who: "女同事", speaker: "mate", face: "xi", tx: "玄朗~玄朗~你怎麼還在睡啊？", voice: "meta-01" },
  ];
  const WAKE_TALK = [
    { who: "女同事", speaker: "mate", face: "xi", tx: "該下班了。" },
    { who: "魏玄朗", speaker: "hero", face: "ai", tx: "……嗯？已經這麼晚了。" },
    { who: "女同事", speaker: "mate", face: "nu", tx: "主管還在。你自己小心。", voice: "meta-02" },
    { who: "旁白", tx: "他離開自己的位子，往會議室走去。" },
  ];
  const MEET = [
    { who: "主管", speaker: "boss", face: "nu", tx: "客戶那邊不能再讓。你再幫對方說話，這個案子就砸了。", voice: "boss-01" },
    { who: "魏玄朗", speaker: "hero", face: "nu", tx: "可是對方已經被逼到沒路走了。我們不能只看數字。", voice: "hero-05" },
    { who: "主管", speaker: "boss", face: "nu", tx: "你又想要自作主張結束掉事情嗎？這不是你一個人說了算！", voice: "boss-02" },
    { who: "魏玄朗", speaker: "hero", face: "nu", tx: "那就讓我去。這件事我來扛。就算最後吃虧的是我，我也不會看著不管。", voice: "hero-01" },
    { who: "旁白", tx: "整層樓只剩加班的燈，還有窗外越下越大的雨。" },
  ];
  const STREET = [
    { who: "魏玄朗", speaker: "hero", face: "xi", tx: "小朋友，妳的家人呢？", voice: "hero-02" },
    { who: "旁白", tx: "紅衣小女孩沒有回答。雨那麼大，她卻像走在另一個世界裡。" },
    { who: "魏玄朗", speaker: "hero", face: "nu", tx: "喂，前面很暗，不要再走了。", voice: "hero-03" },
    { who: "旁白", tx: "她沒有停，也沒有回頭。街燈開始一盞一盞熄滅。" },
  ];

  function voiceClip(name) {
    if (!voiceClips[name]) {
      const clip = new Audio("assets/voice/" + name + ".mp3?v=" + VOICE_VER);
      clip.preload = "auto";
      voiceClips[name] = clip;
    }
    return voiceClips[name];
  }

  function stopVoice() {
    if (voiceAudio) {
      try {
        voiceAudio.pause();
        voiceAudio.currentTime = 0;
      } catch (e) {}
    }
    voiceAudio = null;
    voiceState = "idle";
    voiceHoldUntil = 0;
  }

  function voiceHolding() {
    if (voiceState === "playing") return true;
    if (voiceState === "grace") {
      if (performance.now() < voiceHoldUntil) return true;
      voiceState = "idle";
    }
    return false;
  }

  function playLineVoice(line) {
    stopVoice();
    if (!line || !line.voice) return;
    const musicOn = typeof bgmOn === "undefined" || bgmOn;
    if (!musicOn) return;
    const clip = voiceClip(line.voice);
    voiceAudio = clip;
    voiceState = "playing";
    try {
      clip.currentTime = 0;
    } catch (e) {}
    clip.volume = 1;
    clip.onended = function () {
      if (voiceAudio !== clip) return;
      voiceState = "grace";
      voiceHoldUntil = performance.now() + 400;
    };
    const pr = clip.play();
    if (pr && pr.catch) {
      pr.catch(function () {
        if (voiceAudio === clip) {
          voiceState = "idle";
          voiceAudio = null;
        }
      });
    }
  }

  function syncVoicePause() {
    if (!voiceAudio) return;
    const blocked = (typeof paused !== "undefined" && paused) || document.hidden;
    const musicOn = typeof bgmOn === "undefined" || bgmOn;
    try {
      if (!musicOn) {
        stopVoice();
        return;
      }
      if (blocked) {
        if (!voiceAudio.paused) voiceAudio.pause();
      } else if (voiceState === "playing" && voiceAudio.paused) {
        const pr = voiceAudio.play();
        if (pr && pr.catch) pr.catch(function () {});
      }
    } catch (e) {}
  }

  function axis() {
    let v = 0;
    if (typeof keys === "object") {
      if (keys.a || keys.arrowleft) v -= 1;
      if (keys.d || keys.arrowright) v += 1;
    }
    if (!v && typeof joy === "object") {
      if (joy.x > 0.28) v = 1;
      if (joy.x < -0.28) v = -1;
    }
    return v;
  }

  function startDlg(lines, nextPhase) {
    MOD.dlg = { lines: lines, next: nextPhase };
    MOD.dlgI = 0;
    MOD.lock = true;
    MOD.vx = 0;
    playLineVoice(lines[0]);
  }

  function advanceDlg() {
    if (!MOD.dlg) return;
    if (voiceHolding()) return;
    stopVoice();
    MOD.dlgI += 1;
    if (MOD.dlgI >= MOD.dlg.lines.length) {
      const next = MOD.dlg.next;
      MOD.dlg = null;
      MOD.lock = false;
      if (next) setPhase(next);
      return;
    }
    playLineVoice(MOD.dlg.lines[MOD.dlgI]);
  }

  function setPhase(name) {
    MOD.phase = name;
    MOD.t = 0;
    if (name === "sleepdesk" || name === "wakeFlash" || name === "waketalk") {
      MOD.worldW = 960;
      MOD.px = 300;
      MOD.vx = 0;
      MOD.cam = 0;
      MOD.face = 1;
      MOD.girlOn = false;
      MOD.bossOn = false;
      MOD.mateOn = false;
      MOD.woke = name === "waketalk";
      MOD.lock = true;
      MOD.hint = "";
    } else if (name === "office") {
      MOD.worldW = 2400;
      if (!MOD.woke) {
        MOD.px = 220;
        MOD.cam = 0;
      }
      MOD.vx = 0;
      MOD.girlOn = false;
      MOD.bossX = 1680;
      MOD.bossOn = true;
      MOD.bossLeave = false;
      MOD.bossFace = -1;
      MOD.mateOn = false;
      MOD.hint = "往右走，去會議室";
    } else if (name === "leave") {
      MOD.bossLeave = true;
      MOD.bossFace = -1;
      MOD.hint = "主管先走了，往右離開公司";
    } else if (name === "street") {
      MOD.worldW = 3200;
      MOD.px = 180;
      MOD.vx = 0;
      MOD.cam = 0;
      MOD.girlOn = true;
      MOD.girlX = 620;
      MOD.girlWalk = 0;
      MOD.bossOn = false;
      MOD.streetTalked = false;
      MOD.hint = "雨夜裡有個紅衣小女孩，跟上她";
      startDlg(
        [{ who: "", tx: "他走出廣告公司。雨把整座城市澆成一塊發亮的鐵。" }],
        null
      );
    } else if (name === "threshold" || name === "fall") {
      MOD.lock = true;
      MOD.vx = 0;
      MOD.hint = "";
      MOD.girlOn = false;
      MOD.bossOn = false;
      startDlg(
        [
          { who: "", tx: "地面裂開。他腳下一空。" },
          { who: "", tx: "下一瞬，他掉進了異世界。" },
        ],
        "fadeout"
      );
    } else if (name === "fadeout") {
      MOD.lock = true;
      MOD.fade = 0;
    }
  }

  function stopStoryMusic() {
    try {
      interludeBgm.pause();
      if (typeof titleBgm !== "undefined" && titleBgm) titleBgm.pause();
      if (typeof bgm !== "undefined" && bgm) bgm.pause();
      if (typeof bossBgm !== "undefined" && bossBgm) bossBgm.pause();
    } catch (e) {}
  }

  function syncMusic() {
    try {
      if (typeof titleBgm !== "undefined" && titleBgm && !titleBgm.paused) titleBgm.pause();
      if (typeof bgm !== "undefined" && bgm && !bgm.paused) bgm.pause();
      if (typeof bossBgm !== "undefined" && bossBgm && !bossBgm.paused) bossBgm.pause();
      if (typeof l2Bgm !== "undefined" && l2Bgm && !l2Bgm.paused) l2Bgm.pause();
      if (typeof elfBgm !== "undefined" && elfBgm && !elfBgm.paused) elfBgm.pause();
      const musicOn = typeof bgmOn === "undefined" || bgmOn;
      const blocked = (typeof paused !== "undefined" && paused) || document.hidden;
      if (!musicOn || blocked) {
        if (!interludeBgm.paused) interludeBgm.pause();
        return;
      }
      if (typeof bgmWanted !== "undefined") bgmWanted = true;
      interludeBgm.volume = voiceHolding() ? INTERLUDE_VOL * 0.42 : INTERLUDE_VOL;
      if (interludeBgm.paused) {
        const pr = interludeBgm.play();
        if (pr && pr.catch) pr.catch(function () {});
      }
    } catch (e) {}
  }

  function finish() {
    if (MOD.ended) return;
    MOD.ended = true;
    MOD.active = false;
    document.body.classList.remove("modern");
    const skip = document.getElementById("skipModern");
    if (skip) skip.style.display = "none";
    stopVoice();
    stopStoryMusic();
    if (window.__TUT && typeof window.__TUT.start === "function") window.__TUT.start();
    else if (typeof beginSavedLevelOne === "function") beginSavedLevelOne();
    else if (typeof reset === "function") reset();
    else if (typeof startL2 === "function") startL2();
  }

  MOD.start = function () {
    MOD.active = true;
    MOD.ended = false;
    MOD.phase = "fadein";
    MOD.t = 0;
    MOD.fade = 1;
    MOD.dlg = null;
    MOD.lock = true;
    MOD.vx = 0;
    MOD.streetTalked = false;
    MOD.sleepCalled = false;
    MOD.rain = [];
    for (let i = 0; i < 80; i++) {
      MOD.rain.push({
        x: Math.random() * 960,
        y: Math.random() * 540,
        l: 10 + Math.random() * 16,
        s: 420 + Math.random() * 280,
      });
    }
    if (typeof state !== "undefined") state = "office";
    document.body.classList.add("modern");
    const ov = document.getElementById("storyOv");
    if (ov) ov.classList.remove("on");
    const skip = document.getElementById("skipModern");
    if (skip) skip.style.display = "flex";
    syncMusic();
  };

  MOD.skip = function () {
    if (!MOD.active) return;
    stopVoice();
    finish();
  };

  MOD.advance = function () {
    if (!MOD.active) return;
    if (MOD.dlg) advanceDlg();
  };

  function separateFrom(otherX, otherR) {
    const minGap = HERO_R + otherR;
    const dx = MOD.px - otherX;
    if (Math.abs(dx) < minGap) {
      if (dx <= 0) {
        MOD.px = otherX - minGap;
        if (MOD.vx > 0) MOD.vx = 0;
      } else {
        MOD.px = otherX + minGap;
        if (MOD.vx < 0) MOD.vx = 0;
      }
    }
  }

  function update(dt) {
    MOD.t += dt;
    if (MOD.phase === "fadein") {
      MOD.fade = Math.max(0, 1 - MOD.t / 1.1);
      if (MOD.t >= 1.2) {
        setPhase("sleepdesk");
      }
      return;
    }
    if (MOD.phase === "sleepdesk") {
      MOD.lock = true;
      if (!MOD.dlg && !MOD.sleepCalled && MOD.t >= 0.45) {
        MOD.sleepCalled = true;
        startDlg(SLEEP_CALL, "wakeFlash");
      }
      return;
    }
    if (MOD.phase === "wakeFlash") {
      MOD.lock = true;
      if (MOD.t >= 1.25) {
        setPhase("waketalk");
        startDlg(WAKE_TALK, "office");
      }
      return;
    }
    if (MOD.phase === "fadeout") {
      MOD.fade = Math.min(1, MOD.t / 1.2);
      if (MOD.girlOn) {
        MOD.girlX += GIRL_SPD * dt;
        MOD.girlWalk += GIRL_SPD * dt;
      }
      if (MOD.t >= 1.35) finish();
      return;
    }

    if (MOD.girlOn && (MOD.phase === "street" || MOD.phase === "threshold")) {
      MOD.girlX += GIRL_SPD * dt;
      MOD.girlWalk += GIRL_SPD * dt;
      MOD.girlX = Math.min(MOD.worldW - 90, MOD.girlX);
    }

    if (MOD.bossOn && MOD.bossLeave) {
      MOD.bossX += BOSS_SPD * dt;
      MOD.bossWalk += BOSS_SPD * dt;
      if (MOD.bossX > MOD.worldW + 60) MOD.bossOn = false;
    }

    if (!MOD.lock) {
      const dir = axis();
      const target = dir * HERO_SPD;
      MOD.vx += (target - MOD.vx) * Math.min(1, dt * 10);
      if (!dir && Math.abs(MOD.vx) < 7) MOD.vx = 0;
      if (dir) MOD.face = dir;
      MOD.px += MOD.vx * dt;
      if (Math.abs(MOD.vx) > 9) MOD.walk += Math.abs(MOD.vx) * dt;
    } else {
      MOD.vx = 0;
    }

    MOD.px = Math.max(80, Math.min(MOD.worldW - 80, MOD.px));

    if (MOD.bossOn && (MOD.phase === "office" || MOD.phase === "leave")) {
      separateFrom(MOD.bossX, BOSS_R);
    }
    if (MOD.girlOn) separateFrom(MOD.girlX, GIRL_R);

    MOD.px = Math.max(80, Math.min(MOD.worldW - 80, MOD.px));
    MOD.cam += (Math.max(0, Math.min(MOD.worldW - 960, MOD.px - 380)) - MOD.cam) * Math.min(1, dt * 6);

    if (MOD.phase === "office" && !MOD.dlg && MOD.bossOn && MOD.bossX - MOD.px < 122) {
      startDlg(MEET, "leave");
    }
    if (MOD.phase === "leave" && !MOD.dlg && MOD.px > 2220) {
      setPhase("street");
    }
    if (
      MOD.phase === "street" &&
      !MOD.dlg &&
      !MOD.streetTalked &&
      MOD.girlOn &&
      MOD.girlX - MOD.px < 200 &&
      MOD.girlX > MOD.px
    ) {
      MOD.streetTalked = true;
      startDlg(STREET, null);
    }
    if (MOD.phase === "street" && !MOD.dlg && MOD.streetTalked && MOD.px > 2680) {
      setPhase("fall");
    }

    if (MOD.phase === "street" || MOD.phase === "threshold") {
      for (const r of MOD.rain) {
        r.y += r.s * dt;
        r.x -= 80 * dt;
        if (r.y > 540) {
          r.y = -20;
          r.x = Math.random() * 960;
        }
      }
    }
  }

  function ready(im) {
    return im && im.complete && im.naturalWidth;
  }

  // 背景拉遠：場景退到角色後方，門、桌、垃圾桶都比前景人物小。角色尺寸與腳底 GROUND 不動。
  const FAR_H = 418;
  const OFFICE_CARPET_Y = 506;
  const STREET_ROAD_BAND = 108;
  let farLayer = null;

  function camRatio() {
    const span = Math.max(1, MOD.worldW - 960);
    return Math.max(0, Math.min(1, MOD.cam / span));
  }

  function layerCanvas() {
    if (!farLayer) {
      farLayer = document.createElement("canvas");
      farLayer.width = 960;
      farLayer.height = 540;
    }
    return farLayer;
  }

  function drawHorizon(y) {
    const horizon = ctx.createLinearGradient(0, y - 18, 0, y + 16);
    horizon.addColorStop(0, "rgba(0,0,0,0)");
    horizon.addColorStop(0.48, "rgba(0,0,0,0.32)");
    horizon.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = horizon;
    ctx.fillRect(0, y - 18, 960, 34);
  }

  function continueGround(horizonY, band, widenAmt) {
    const layer = layerCanvas();
    const lctx = layer.getContext("2d");
    lctx.drawImage(canvas, 0, 0);
    const srcTop = Math.max(0, horizonY - band);
    const join = horizonY - 8;
    const destH = 540 - join;
    ctx.imageSmoothingEnabled = true;
    for (let row = 0; row < destH; row++) {
      const u = row / Math.max(1, destH - 1);
      const srcY = srcTop + (0.38 + 0.62 * u) * Math.max(1, band - 1);
      const widen = 1 + widenAmt * u;
      const dw = 960 * widen;
      const dx = (960 - dw) / 2;
      const fade = row < 16 ? row / 16 : 1;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.drawImage(layer, 0, srcY, 960, 1, dx, join + row, dw, 1.2);
      ctx.restore();
    }
  }

  function drawFarBg(im, kind) {
    if (!ready(im)) {
      ctx.fillStyle = "#0b1020";
      ctx.fillRect(0, 0, 960, 540);
      return;
    }
    // 2027-01-02 Xiao 定案：背景照片整張一體成形——高 540 滿版、人物站照片自己的地板，
    // 隨鏡頭比例平移整張照片；不再另外拼地毯層（會跟背景切開、走路時還會不同步滑動）。
    const scale = 540 / im.naturalHeight;
    const bw = im.naturalWidth * scale;
    const t = camRatio();
    const maxScroll = Math.max(0, bw - 960);
    const x = -maxScroll * t;
    ctx.fillStyle = "#07080e";
    ctx.fillRect(0, 0, 960, 540);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(im, x, 0, bw, 540);
    return;

    if (kind === "office") {
      const srcH = Math.max(1, im.naturalHeight - OFFICE_CARPET_Y);
      const tileScale = Math.max(0.96, scale * 1.22);
      const tw = im.naturalWidth * tileScale;
      const th = Math.max(8, srcH * tileScale);
      const fgTop = FAR_H - 4;
      const carpetScroll = Math.max(0, tw - 960);
      let cx = -carpetScroll * t;
      let cy = fgTop;
      let flip = false;
      while (cy < 540) {
        ctx.save();
        if (flip) {
          ctx.translate(0, cy + th);
          ctx.scale(1, -1);
          ctx.drawImage(im, 0, OFFICE_CARPET_Y, im.naturalWidth, srcH, cx, 0, tw, th);
          if (cx > -tw + 1) ctx.drawImage(im, 0, OFFICE_CARPET_Y, im.naturalWidth, srcH, cx - tw, 0, tw, th);
        } else {
          ctx.drawImage(im, 0, OFFICE_CARPET_Y, im.naturalWidth, srcH, cx, cy, tw, th);
          if (cx > -tw + 1) ctx.drawImage(im, 0, OFFICE_CARPET_Y, im.naturalWidth, srcH, cx - tw, cy, tw, th);
        }
        ctx.restore();
        cy += th;
        flip = !flip;
      }
    } else {
      continueGround(FAR_H, STREET_ROAD_BAND, 0.1);
    }
    drawHorizon(FAR_H - 2);
  }

  function drawStillFar(im, floorFrac) {
    if (!ready(im)) {
      ctx.fillStyle = "#05060c";
      ctx.fillRect(0, 0, 960, 540);
      return;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.save();
    ctx.filter = "blur(16px) brightness(0.4)";
    ctx.drawImage(im, -28, -18, 1016, 576);
    ctx.restore();

    const scale = 0.88;
    const bw = 960 * scale;
    const bh = 540 * scale;
    const x = (960 - bw) / 2;
    const y = 6;
    ctx.drawImage(im, x, y, bw, bh);
    continueGround(y + bh, Math.max(18, Math.round(bh * (1 - floorFrac))), 0.04);
    drawHorizon(y + bh - 2);
  }

  function drawSprite(im, x, h, face) {
    drawCharacter(im, x, h, face, false, 0, null);
  }

  function walkImage(frames, idle, walkDist, cycle) {
    if (!frames || !frames.length) return idle;
    const step = cycle / frames.length;
    const i = Math.floor(walkDist / step) % frames.length;
    if (ready(frames[i])) return frames[i];
    for (let k = 1; k < frames.length; k++) {
      const ahead = frames[(i + k) % frames.length];
      const back = frames[(i - k + frames.length) % frames.length];
      if (ready(ahead)) return ahead;
      if (ready(back)) return back;
    }
    return idle;
  }

  function drawCharacter(im, x, h, face, moving, walkDist, frames, cycle, yOff, rim) {
    const pic = moving ? walkImage(frames, im, walkDist, cycle) : im;
    if (!ready(pic)) return;
    const iw = pic.naturalWidth;
    const ih = pic.naturalHeight;
    const scale = h / ih;
    const w = iw * scale;

    ctx.save();
    ctx.imageSmoothingEnabled = ih > 200;
    ctx.translate(x, GROUND + (yOff || 0));
    ctx.scale(face, 1);
    ctx.fillStyle = "rgba(0,0,0,.42)";
    ctx.beginPath();
    ctx.ellipse(0, -1, Math.max(7, h * 0.16), 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    // v24.60：rim 改「背後柔光」——舊版兩層 drop-shadow 在真機上整個人發光、頭像被洗成半透明（Xiao 2027-01-02 回報），改成只在人物背後墊一層淡淡的徑向光暈，人本身不動
    if (rim) {
      const rg = ctx.createRadialGradient(0, -h * 0.60, 4, 0, -h * 0.60, h * 0.62);
      rg.addColorStop(0, "rgba(190,205,235,.20)");
      rg.addColorStop(1, "rgba(190,205,235,0)");
      ctx.fillStyle = rg;
      ctx.fillRect(-h * 0.62, -h * 1.22, h * 1.24, h * 1.24);
    }
    ctx.drawImage(pic, -w / 2, -h, w, h);
    ctx.restore();
  }

  function drawOfficeBg() {
    const cam = MOD.cam;
    ctx.fillStyle = "#151a2c";
    ctx.fillRect(0, 0, 960, 540);
    ctx.fillStyle = "#1c2438";
    ctx.fillRect(0, 70, 960, GROUND - 70);
    for (let i = -1; i < 8; i++) {
      const x = i * 180 - (cam % 180);
      ctx.fillStyle = "#0d1730";
      ctx.fillRect(x + 16, 92, 148, 150);
      ctx.fillStyle = "#243656";
      ctx.fillRect(x + 22, 98, 136, 138);
      ctx.fillStyle = "rgba(255, 214, 140, .55)";
      for (let wy = 0; wy < 4; wy++) {
        for (let wx = 0; wx < 4; wx++) {
          if ((i + wx + wy) % 3 !== 0) ctx.fillRect(x + 34 + wx * 30, 112 + wy * 28, 10, 12);
        }
      }
      ctx.fillStyle = "#2a3348";
      ctx.fillRect(x + 28, 268, 120, 18);
      ctx.fillStyle = "#3a455c";
      ctx.fillRect(x + 40, 286, 16, GROUND - 286);
      ctx.fillRect(x + 120, 286, 16, GROUND - 286);
    }
    ctx.fillStyle = "#f4f1e4";
    for (let i = 0; i < 6; i++) ctx.fillRect(40 + i * 160, 28, 88, 8);
    ctx.fillStyle = "#2c3348";
    ctx.fillRect(0, GROUND, 960, 540 - GROUND);
    ctx.strokeStyle = "rgba(255,255,255,.08)";
    ctx.lineWidth = 2;
    for (let x = -((cam | 0) % 48); x < 960; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND);
      ctx.lineTo(x, 540);
      ctx.stroke();
    }
  }

  function drawStreetBg() {
    const cam = MOD.cam;
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, "#14182c");
    sky.addColorStop(1, "#2a2438");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 960, 540);
    for (let i = -1; i < 7; i++) {
      const x = i * 220 - (cam % 220);
      const h = 150 + ((i * 37) % 50);
      ctx.fillStyle = i % 2 ? "#1b2033" : "#22283c";
      ctx.fillRect(x, GROUND - h, 200, h);
      ctx.fillStyle = "rgba(255, 196, 120, .7)";
      for (let wy = 0; wy < 3; wy++) {
        for (let wx = 0; wx < 3; wx++) {
          if ((i + wx + wy) % 2 === 0) ctx.fillRect(x + 24 + wx * 52, GROUND - h + 28 + wy * 36, 16, 18);
        }
      }
      ctx.fillStyle = "#3a3328";
      ctx.fillRect(x + 92, GROUND - 78, 8, 78);
      ctx.fillStyle = "#ffe2a0";
      ctx.beginPath();
      ctx.arc(x + 96, GROUND - 82, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#1a2230";
    ctx.fillRect(0, GROUND, 960, 540 - GROUND);
    ctx.fillStyle = "rgba(180, 210, 255, .12)";
    ctx.fillRect(0, GROUND, 960, 10);
  }

  function drawSleep() {
    const pic = ART.heroSleep;
    if (!ready(pic)) return;
    const h = 118;
    const scale = h / pic.naturalHeight;
    const w = pic.naturalWidth * scale;
    const x = MOD.px - MOD.cam;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pic, x - w / 2, GROUND - h + 8, w, h);
    ctx.restore();
  }

  function drawMate() {
    if (!MOD.mateOn) return;
    drawCharacter(
      ART.mateIdle,
      MOD.mateX - MOD.cam,
      HERO_H,
      MOD.mateFace,
      Math.abs(MOD.mateX - 392) > 2 && !MOD.woke,
      MOD.mateWalk,
      ART.mateWalk,
      BOSS_CYCLE,
      6,
      true
    );
  }

  function drawOffice() {
    drawFarBg(ART.office, "office");
    ctx.fillStyle = "rgba(255,255,255,.62)";
    ctx.font = "600 16px 'Microsoft JhengHei', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("23:41　廣告公司　加班中", 24, 36);
    if (MOD.bossOn) {
      const bossMoving = MOD.bossLeave;
      const curLine = MOD.dlg && MOD.dlg.lines[MOD.dlgI];
      if (!bossMoving && curLine && curLine.voice === "boss-02") {
        // 主管唸第 2 句時換指人圖（原圖面向左，與站姿左右相反，x 左移 28 對齊身體位置）
        drawCharacter(ART.bossPoint, MOD.bossX - MOD.cam - 28, BOSS_H, 1, false, 0, null, BOSS_CYCLE, 0, true);
      } else {
        drawCharacter(
          ART.bossIdle,
          MOD.bossX - MOD.cam,
          BOSS_H,
          bossMoving ? 1 : MOD.bossFace,
          bossMoving,
          MOD.bossWalk,
          ART.bossWalk,
          BOSS_CYCLE,
          0,
          true
        );
      }
    }
  }

  function drawStreet() {
    drawFarBg(ART.street, "street");
    const lampDie = MOD.phase === "threshold" ? Math.min(1, MOD.t / 1.4) : 0;
    if (lampDie > 0) {
      ctx.fillStyle = "rgba(0,0,0," + lampDie * 0.45 + ")";
      ctx.fillRect(0, 0, 960, 540);
    }
    if (MOD.phase === "threshold") {
      ctx.strokeStyle = "rgba(180, 40, 50, .7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(520, GROUND);
      ctx.lineTo(560, GROUND + 28);
      ctx.lineTo(610, GROUND + 10);
      ctx.lineTo(670, GROUND + 36);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(190, 214, 255, .22)";
    ctx.lineWidth = 1.2;
    for (const r of MOD.rain) {
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - 4, r.y + r.l);
      ctx.stroke();
    }
  }

  function drawFall() {
    const im = ART.fallScene;
    if (!ready(im)) {
      ctx.fillStyle = "#05060c";
      ctx.fillRect(0, 0, 960, 540);
      return;
    }
    drawStillFar(im, 0.78);
  }

  function drawSleepDesk() {
    const im = ART.sleepDesk;
    if (!ready(im)) {
      ctx.fillStyle = "#0b1020";
      ctx.fillRect(0, 0, 960, 540);
      return;
    }
    drawStillFar(im, 0.8);
    ctx.fillStyle = "rgba(255,255,255,.62)";
    ctx.font = "600 16px 'Microsoft JhengHei', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("23:41　廣告公司　加班中", 24, 36);
  }

  function drawWakeFlash() {
    drawSleepDesk();
    const blink = MOD.t % 0.32;
    if (blink < 0.14) {
      const a = 0.72 * (1 - blink / 0.14);
      ctx.fillStyle = "rgba(255,255,255," + a + ")";
      ctx.fillRect(0, 0, 960, 540);
    }
  }

  function drawStandHero(x, face) {
    const pic = ART.heroStand;
    if (!ready(pic)) return;
    const h = HERO_H;
    const scale = h / pic.naturalHeight;
    const w = pic.naturalWidth * scale;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.translate(x, GROUND);
    ctx.scale(face || 1, 1);
    ctx.fillStyle = "rgba(0,0,0,.42)";
    ctx.beginPath();
    ctx.ellipse(0, -1, Math.max(7, h * 0.16), 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(pic, -w / 2, -h, w, h);
    ctx.restore();
  }

  function drawStandMate() {
    const pic = ART.mateStand;
    if (!ready(pic)) return;
    const h = HERO_H;
    const scale = h / pic.naturalHeight;
    const w = pic.naturalWidth * scale;
    const x = 470;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.translate(x, GROUND + 6);
    ctx.scale(-1, 1);
    ctx.fillStyle = "rgba(0,0,0,.42)";
    ctx.beginPath();
    ctx.ellipse(0, -1, Math.max(7, h * 0.16), 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.filter = "drop-shadow(0 0 3px rgba(235,242,255,.9)) drop-shadow(0 0 7px rgba(235,242,255,.35))";
    ctx.drawImage(pic, -w / 2, -h, w, h);
    ctx.filter = "none";
    ctx.restore();
  }

  function drawHero() {
    if (MOD.phase === "waketalk") {
      drawStandHero(300, 1);
      drawStandMate();
      return;
    }
    const moving = Math.abs(MOD.vx) > 9;
    if (!moving && ready(ART.heroStand)) {
      drawStandHero(MOD.px - MOD.cam, MOD.face);
      return;
    }
    drawCharacter(
      ART.heroStand,
      MOD.px - MOD.cam,
      HERO_H,
      MOD.face,
      moving,
      MOD.walk,
      ART.heroWalk,
      HERO_CYCLE
    );
  }

  function drawGirl() {
    drawCharacter(ART.girlIdle, MOD.girlX - MOD.cam, GIRL_H, 1, true, MOD.girlWalk, ART.girlWalk, GIRL_CYCLE);
  }

  function drawHud() {
    if (MOD.hint && !MOD.dlg) {
      ctx.fillStyle = "rgba(8,10,18,.62)";
      ctx.fillRect(180, 18, 600, 36);
      ctx.fillStyle = "#f3e6c4";
      ctx.font = "700 18px 'Microsoft JhengHei', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(MOD.hint, 480, 42);
    }
    if (MOD.dlg) {
      const line = MOD.dlg.lines[MOD.dlgI];
      const face = linePortrait(line);
      const showSlot = !!(line.who && line.who !== "旁白");
      const boxX = 48, boxY = 28, boxW = 864, boxH = 156;
      const textX = showSlot ? 196 : 72;
      const textW = showSlot ? 692 : 812;
      ctx.fillStyle = "rgba(10,10,18,.88)";
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeStyle = "rgba(224,194,122,.45)";
      ctx.strokeRect(boxX, boxY, boxW, boxH);
      if (showSlot) {
        ctx.fillStyle = "rgba(18,16,28,.95)";
        ctx.fillRect(60, 40, 124, 132);
        if (face) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(60, 40, 124, 132);
          ctx.clip();
          const crop = line.speaker === "mate" ? [240, 180, 1480, 1480] : line.speaker === "boss" ? [120, 120, 1680, 1680] : [90, 80, 1760, 1760];
          ctx.drawImage(face, crop[0], crop[1], crop[2], crop[3], 60, 40, 124, 132);
          ctx.restore();
        } else {
          ctx.fillStyle = "#ffd98a";
          ctx.font = "800 22px 'Microsoft JhengHei', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(line.who, 122, 112);
        }
        ctx.strokeStyle = "rgba(224,194,122,.7)";
        ctx.strokeRect(60, 40, 124, 132);
      }
      ctx.textAlign = "left";
      if (line.who) {
        ctx.fillStyle = "#ffd98a";
        ctx.font = "800 18px 'Microsoft JhengHei', sans-serif";
        ctx.fillText(line.who, textX, 62);
      }
      ctx.fillStyle = "#f6edd8";
      ctx.font = "600 20px 'Microsoft JhengHei', sans-serif";
      wrapText(line.tx, textX, line.who ? 94 : 78, textW, 28);
      ctx.fillStyle = "rgba(246,237,216,.6)";
      ctx.font = "500 13px 'Microsoft JhengHei', sans-serif";
      ctx.fillText("點一下或按空白鍵繼續", textX, 168);
    }
    if (MOD.fade > 0) {
      ctx.fillStyle = "rgba(0,0,0," + MOD.fade + ")";
      ctx.fillRect(0, 0, 960, 540);
      if (MOD.phase === "fadein") {
        ctx.fillStyle = "rgba(243,230,196," + Math.min(1, MOD.t) + ")";
        ctx.font = "700 28px 'Microsoft JhengHei', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("廣告公司", 480, 270);
      }
    }
  }

  function wrapText(text, x, y, maxW, lh) {
    let line = "";
    let yy = y;
    for (const ch of text) {
      const test = line + ch;
      if (ctx.measureText(test).width > maxW) {
        ctx.fillText(line, x, yy);
        line = ch;
        yy += lh;
      } else line = test;
    }
    if (line) ctx.fillText(line, x, yy);
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (MOD.phase === "fall" || (MOD.phase === "fadeout" && !MOD.girlOn)) {
      drawFall();
    } else if (MOD.phase === "street" || MOD.phase === "threshold" || (MOD.phase === "fadeout" && MOD.girlOn)) {
      drawStreet();
    } else if (MOD.phase === "fadein") {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, 960, 540);
    } else if (MOD.phase === "sleepdesk") {
      drawSleepDesk();
    } else if (MOD.phase === "wakeFlash") {
      drawWakeFlash();
    } else {
      drawOffice();
    }
    if (MOD.phase !== "fadein" && MOD.phase !== "sleepdesk" && MOD.phase !== "wakeFlash" && MOD.phase !== "fall" && !(MOD.phase === "fadeout" && !MOD.girlOn)) {
      if (MOD.girlOn) drawGirl();
      if (MOD.bossOn && (MOD.phase === "office" || MOD.phase === "leave")) {
        /* boss already drawn in office */
      }
      drawHero();
    }
    drawHud();
  }

  MOD.frame = function (dt) {
    if (!MOD.active) return;
    syncVoicePause();
    syncMusic();
    update(dt);
    draw();
  };

  MOD.voiceState = function () {
    const line = MOD.dlg && MOD.dlg.lines[MOD.dlgI];
    return {
      state: voiceState,
      holding: voiceHolding(),
      src: voiceAudio ? voiceAudio.currentSrc || voiceAudio.src : "",
      paused: voiceAudio ? voiceAudio.paused : true,
      t: voiceAudio ? voiceAudio.currentTime : 0,
      dur: voiceAudio && isFinite(voiceAudio.duration) ? voiceAudio.duration : 0,
      line: line ? line.tx : "",
      voice: line && line.voice ? line.voice : "",
      face: line && line.face ? line.face : "",
      who: line && line.who ? line.who : "",
      speaker: line && line.speaker ? line.speaker : "",
    };
  };

  canvas.addEventListener("pointerdown", function () {
    if (MOD.active && MOD.dlg) MOD.advance();
  });

  MOD.musicState = function () {
    return {
      src: interludeBgm.currentSrc || interludeBgm.src,
      paused: interludeBgm.paused,
      t: interludeBgm.currentTime,
      vol: interludeBgm.volume,
    };
  };

  window.__MODERN = MOD;
})();
