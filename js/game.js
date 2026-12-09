(() => {
  "use strict";

  const canvas = document.querySelector("#quest-canvas");
  if (!(canvas instanceof HTMLCanvasElement)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    console.error("Career Quest could not start because Canvas 2D is unavailable.");
    return;
  }

  const ui = {
    intro: document.querySelector("#intro-panel"),
    collect: document.querySelector("#collect-panel"),
    pausePanel: document.querySelector("#pause-panel"),
    finish: document.querySelector("#finish-panel"),
    start: document.querySelector("#start-button"),
    continue: document.querySelector("#continue-button"),
    resume: document.querySelector("#resume-button"),
    replay: document.querySelector("#replay-button"),
    pause: document.querySelector("#pause-button"),
    chapterNumber: document.querySelector("#chapter-number"),
    chapterName: document.querySelector("#chapter-name"),
    collectCount: document.querySelector("#collect-count"),
    collectTotal: document.querySelector("#collect-total"),
    checkpoint: document.querySelector("#checkpoint-label"),
    collectIcon: document.querySelector("#collect-icon"),
    collectKicker: document.querySelector("#collect-kicker"),
    collectTitle: document.querySelector("#collect-title"),
    collectCopy: document.querySelector("#collect-copy"),
    finishCount: document.querySelector("#finish-count"),
    announcer: document.querySelector("#game-announcer")
  };

  const chapters = [
    {
      name: "Logic Lab", theme: "lab", accent: "#f6ca83", width: 2220,
      collectibles: [
        { id: "ada", x: 300, y: 352, icon: "∑", title: "Mathematics at ADA University", copy: "I’m studying Mathematics at ADA University. My bachelor’s study period is 2025–2030." },
        { id: "school", x: 800, y: 330, icon: "◇", title: "A little school history", copy: "I studied at Khirdalan City Secondary School No. 5. My university entrance examination score was 642.1." },
        { id: "logic-gates", x: 1510, y: 336, icon: "⌘", title: "Constructing Logic Gates", copy: "For SITE 1101, I narrated the AND gate, collaborated with Güllü on the OR gate, and worked with Team 51 on the XOR gate and its narration." }
      ],
      platforms: [[0, 452, 455], [510, 452, 405], [985, 452, 455], [1518, 452, 702], [250, 382, 120], [715, 350, 155], [1120, 378, 145], [1435, 382, 135], [1765, 350, 150]],
      hazards: [{ x: 630, y: 427, w: 42, h: 25, kind: "spark" }, { x: 1280, y: 425, w: 46, h: 27, kind: "spark" }],
      checkpoint: 1080, exit: 2120
    },
    {
      name: "Code Club", theme: "code", accent: "#94e2c3", width: 2220,
      collectibles: [
        { id: "python", x: 345, y: 348, icon: "</>", title: "Python & computer applications", copy: "My technical skills include Python programming and basic knowledge of office and computer applications." },
        { id: "hour-of-code", x: 920, y: 330, icon: "⌘", title: "Hour of Code", copy: "I explained Random Mode, edited approximately half of the project video, purchased books and LEGO sets for the participation competition, and supported students in my assigned group." },
        { id: "languages", x: 1570, y: 332, icon: "文", title: "Languages I speak", copy: "Azerbaijani (native), English (B2), Turkish (C1), and Russian (A1)." }
      ],
      platforms: [[0, 452, 520], [580, 452, 395], [1042, 452, 395], [1514, 452, 706], [288, 377, 130], [715, 342, 160], [1138, 368, 142], [1460, 379, 130], [1800, 346, 140]],
      hazards: [{ x: 470, y: 427, w: 42, h: 25, kind: "spark" }, { x: 1260, y: 424, w: 50, h: 28, kind: "drone" }, { x: 1705, y: 426, w: 42, h: 26, kind: "spark" }],
      checkpoint: 1080, exit: 2120
    },
    {
      name: "Project Workshop", theme: "workshop", accent: "#ffc39f", width: 2220,
      collectibles: [
        { id: "hour-video", x: 315, y: 347, icon: "✂", title: "Making the Hour of Code video", copy: "I edited approximately 50% of the Hour of Code project video and explained its Random Mode." },
        { id: "robotics", x: 940, y: 330, icon: "⚙", title: "Robotics teamwork", copy: "For the Robotics project, I contributed ideas and suggestions, edited the project video, and supported the team during preparation." },
        { id: "teamwork", x: 1605, y: 333, icon: "✦", title: "Ideas become projects", copy: "My course projects include Constructing Logic Gates, Hour of Code, and Robotics. I’ve contributed narration, creative ideas, editing, and team support." }
      ],
      platforms: [[0, 452, 465], [530, 452, 390], [985, 452, 455], [1518, 452, 702], [258, 380, 125], [720, 345, 155], [1100, 379, 150], [1455, 382, 145], [1785, 347, 155]],
      hazards: [{ x: 405, y: 427, w: 45, h: 25, kind: "spark" }, { x: 1235, y: 425, w: 50, h: 28, kind: "drone" }, { x: 1690, y: 427, w: 42, h: 25, kind: "spark" }],
      checkpoint: 1080, exit: 2120
    },
    {
      name: "Future Business City", theme: "city", accent: "#f0c1fb", width: 2220,
      collectibles: [
        { id: "interests", x: 335, y: 346, icon: "♫", title: "A few things I’m curious about", copy: "My interests include banking, finance, accounting, management, entrepreneurship, learning, and playing piano." },
        { id: "business", x: 950, y: 330, icon: "↗", title: "A goal for the future", copy: "One of my long-term ambitions is to establish a business of my own. It’s a goal I’m still learning toward." },
        { id: "next-chapter", x: 1600, y: 334, icon: "✦", title: "The story keeps going", copy: "I’m a Mathematics student at ADA University, exploring where my interests in finance and business might lead next." }
      ],
      platforms: [[0, 452, 495], [555, 452, 380], [1000, 452, 415], [1490, 452, 730], [290, 380, 130], [720, 346, 160], [1128, 379, 145], [1440, 376, 150], [1790, 343, 150]],
      hazards: [{ x: 435, y: 427, w: 42, h: 25, kind: "spark" }, { x: 1275, y: 425, w: 50, h: 28, kind: "drone" }, { x: 1700, y: 427, w: 42, h: 25, kind: "spark" }],
      checkpoint: 1080, exit: 2120
    }
  ];

  const totalCollectibles = chapters.reduce((sum, chapter) => sum + chapter.collectibles.length, 0);
  const saveKey = "nuray-career-quest-v1";
  const world = { gravity: 1500, speed: 265, jump: 570, floor: 452 };
  const keys = new Set();
  const touch = { left: false, right: false, jump: false };
  let saved = { collected: [], chapter: 0, completed: false };
  let chapterIndex = 0;
  let chapter = chapters[0];
  let player = { x: 54, y: 414, w: 28, h: 38, vx: 0, vy: 0, onGround: false, face: 1 };
  let cameraX = 0;
  let state = "intro";
  let checkpointX = 54;
  let elapsed = 0;
  let previousTime = 0;
  let jumpQueued = false;
  let jumpBuffer = 0;
  let sceneStars = [];

  try {
    const stored = JSON.parse(localStorage.getItem(saveKey) || "null");
    if (stored && Array.isArray(stored.collected)) {
      const validIds = new Set(chapters.flatMap((item) => item.collectibles.map((collectible) => collectible.id)));
      saved = {
        collected: [...new Set(stored.collected.filter((id) => validIds.has(id)))],
        chapter: Number.isInteger(stored.chapter) ? Math.max(0, Math.min(3, stored.chapter)) : 0,
        completed: stored.completed === true
      };
    }
  } catch (error) {
    console.warn("Career Quest progress could not be loaded from this browser.", error);
  }

  ui.collectTotal.textContent = String(totalCollectibles);
  const allCollected = () => saved.collected.length;
  const updateHud = () => {
    ui.chapterNumber.textContent = String(chapterIndex + 1).padStart(2, "0");
    ui.chapterName.textContent = chapter.name;
    ui.collectCount.textContent = String(allCollected());
    ui.checkpoint.textContent = checkpointX > 54 ? "SAVED" : "START";
    ui.pause.hidden = state !== "playing" && state !== "paused";
  };
  const persist = () => {
    try {
      localStorage.setItem(saveKey, JSON.stringify(saved));
    } catch (error) {
      console.warn("Career Quest progress could not be saved in this browser.", error);
    }
  };
  const makeStars = () => {
    let seed = 164 + chapterIndex * 111;
    const random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    sceneStars = Array.from({ length: 65 }, () => ({
      x: random() * 2500, y: random() * 315, r: 0.8 + random() * 1.5, phase: random() * 6
    }));
  };
  const setChapter = (index, preserveCollected) => {
    chapterIndex = index;
    chapter = chapters[chapterIndex];
    checkpointX = 54;
    player = { x: 54, y: 414, w: 28, h: 38, vx: 0, vy: 0, onGround: false, face: 1 };
    cameraX = 0;
    makeStars();
    if (!preserveCollected && chapterIndex === 0) saved.collected = [];
    saved.chapter = chapterIndex;
    updateHud();
  };
  const begin = () => {
    if (saved.completed) {
      saved = { collected: [], chapter: 0, completed: false };
    }
    setChapter(saved.chapter, true);
    state = "playing";
    ui.intro.hidden = true;
    ui.finish.hidden = true;
    canvas.focus();
    updateHud();
    persist();
  };

  function roundedRect(x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function drawBackground() {
    const palette = {
      lab: ["#332858", "#9d81ca", "#edc690"],
      code: ["#182c43", "#5e9d91", "#a9e3c9"],
      workshop: ["#3c2946", "#ad7082", "#ffc89d"],
      city: ["#23254a", "#8271c0", "#ecc5f5"]
    }[chapter.theme];
    const gradient = ctx.createLinearGradient(0, 0, 0, 540);
    gradient.addColorStop(0, palette[0]);
    gradient.addColorStop(1, palette[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 960, 540);

    sceneStars.forEach((star) => {
      const x = ((star.x - cameraX * 0.16) % 1060 + 1060) % 1060 - 50;
      ctx.globalAlpha = 0.25 + (Math.sin(elapsed * 1.4 + star.phase) + 1) * 0.22;
      ctx.fillStyle = "#fff8e9";
      ctx.beginPath();
      ctx.arc(x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(255,255,255,.075)";
    const parallax = cameraX * 0.3;
    for (let i = 0; i < 12; i += 1) {
      const x = ((i * 148 - parallax) % 1776 + 1776) % 1776 - 150;
      const h = 75 + (i * 47 % 105);
      if (chapter.theme === "lab") {
        roundedRect(x + 24, 418 - h, 75, h, 12);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.10)";
        for (let j = 0; j < 3; j += 1) ctx.fillRect(x + 38 + j * 19, 430 - h, 5, 5);
        ctx.fillStyle = "rgba(255,255,255,.075)";
      } else if (chapter.theme === "code") {
        roundedRect(x + 20, 430 - h, 105, h, 8);
        ctx.fill();
        ctx.strokeStyle = "rgba(213,255,237,.18)";
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 34, 442 - h, 77, 42);
      } else if (chapter.theme === "workshop") {
        roundedRect(x + 18, 430 - h, 100, h, 8);
        ctx.fill();
        ctx.fillStyle = "rgba(255,216,184,.15)";
        ctx.fillRect(x + 30, 430 - h, 76, 4);
        ctx.fillStyle = "rgba(255,255,255,.075)";
      } else {
        roundedRect(x + 12, 432 - h, 102, h, 10);
        ctx.fill();
        ctx.fillStyle = "rgba(239,215,255,.17)";
        for (let wy = 0; wy < 3; wy += 1) {
          for (let wx = 0; wx < 3; wx += 1) ctx.fillRect(x + 30 + wx * 26, 405 - h + wy * 27, 8, 12);
        }
        ctx.fillStyle = "rgba(255,255,255,.075)";
      }
    }
    ctx.fillStyle = "rgba(255,255,255,.055)";
    ctx.fillRect(0, 420, 960, 120);
  }

  function drawPlatforms() {
    chapter.platforms.forEach(([x, y, width]) => {
      const screenX = x - cameraX;
      if (screenX + width < -5 || screenX > 965) return;
      ctx.fillStyle = "#342c4d";
      roundedRect(screenX, y, width, 80, 8);
      ctx.fill();
      ctx.fillStyle = chapter.accent;
      roundedRect(screenX, y, width, 9, 5);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.08)";
      for (let tile = 14; tile < width; tile += 36) ctx.fillRect(screenX + tile, y + 22, 14, 3);
    });
  }

  function drawHazards() {
    chapter.hazards.forEach((hazard, index) => {
      const drift = hazard.kind === "drone" ? Math.sin(elapsed * 2.4 + index) * 24 : Math.sin(elapsed * 3 + index) * 5;
      const x = hazard.x - cameraX + drift;
      if (x + hazard.w < -10 || x > 970) return;
      ctx.save();
      ctx.translate(x + hazard.w / 2, hazard.y + hazard.h / 2);
      if (hazard.kind === "drone") {
        ctx.fillStyle = "#342c4d";
        roundedRect(-hazard.w / 2, -hazard.h / 2, hazard.w, hazard.h, 9);
        ctx.fill();
        ctx.fillStyle = "#ffb9a2";
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#e7b5ce";
        ctx.beginPath();
        ctx.moveTo(-hazard.w / 2 - 7, 0);
        ctx.lineTo(-hazard.w / 2, 0);
        ctx.moveTo(hazard.w / 2, 0);
        ctx.lineTo(hazard.w / 2 + 7, 0);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#d68d8f";
        ctx.beginPath();
        ctx.moveTo(-hazard.w / 2, hazard.h / 2);
        for (let spike = 0; spike <= 5; spike += 1) {
          const sx = -hazard.w / 2 + spike * hazard.w / 5;
          ctx.lineTo(sx + hazard.w / 10, spike % 2 === 0 ? -hazard.h / 2 : hazard.h / 2);
          ctx.lineTo(sx + hazard.w / 5, hazard.h / 2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#f4c2b5";
        ctx.fillRect(-hazard.w / 2 + 8, hazard.h / 2 - 4, hazard.w - 16, 3);
      }
      ctx.restore();
    });
  }

  function drawCollectibles() {
    chapter.collectibles.forEach((item, index) => {
      if (saved.collected.includes(item.id)) return;
      const x = item.x - cameraX;
      if (x < -40 || x > 1000) return;
      const bob = Math.sin(elapsed * 2.5 + index) * 5;
      ctx.save();
      ctx.translate(x, item.y + bob);
      ctx.shadowColor = chapter.accent;
      ctx.shadowBlur = 20;
      ctx.fillStyle = chapter.accent;
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(13, 0);
      ctx.lineTo(0, 13);
      ctx.lineTo(-13, 0);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#372b50";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.icon.length > 3 ? "✦" : item.icon, 0, 1);
      ctx.restore();
    });
  }

  function drawCheckpoint() {
    const x = chapter.checkpoint - cameraX;
    ctx.fillStyle = "#554766";
    ctx.fillRect(x, 386, 4, 66);
    ctx.fillStyle = checkpointX > 54 ? "#e5bf7d" : "#c2a8ff";
    ctx.beginPath();
    ctx.moveTo(x + 4, 388);
    ctx.lineTo(x + 32, 398);
    ctx.lineTo(x + 4, 408);
    ctx.closePath();
    ctx.fill();
    if (checkpointX > 54) {
      ctx.fillStyle = "rgba(229,191,125,.18)";
      ctx.beginPath();
      ctx.arc(x + 3, 399, 24 + Math.sin(elapsed * 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawExit() {
    const x = chapter.exit - cameraX;
    const pulse = 0.55 + (Math.sin(elapsed * 3) + 1) * 0.2;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = "#e6ceff";
    ctx.lineWidth = 6;
    ctx.shadowColor = "#c5a5ff";
    ctx.shadowBlur = 25;
    ctx.beginPath();
    ctx.moveTo(x - 25, 452);
    ctx.lineTo(x - 25, 400);
    ctx.arc(x, 400, 25, Math.PI, 0);
    ctx.lineTo(x + 25, 452);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlayer() {
    const x = player.x - cameraX;
    const stride = player.onGround ? Math.sin(elapsed * Math.abs(player.vx) * 0.035) * Math.min(3, Math.abs(player.vx) * 0.012) : 0;
    ctx.save();
    ctx.translate(x + player.w / 2, player.y);
    if (player.face < 0) ctx.scale(-1, 1);
    ctx.fillStyle = "rgba(34,24,52,.22)";
    ctx.beginPath();
    ctx.ellipse(0, 39, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e6aa80";
    ctx.beginPath();
    ctx.arc(0, 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#49345b";
    ctx.beginPath();
    ctx.arc(0, 6, 11, Math.PI, Math.PI * 2);
    ctx.lineTo(10, 8);
    ctx.quadraticCurveTo(3, 2, -5, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff8ec";
    ctx.beginPath();
    ctx.arc(4, 9, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#39304b";
    ctx.beginPath();
    ctx.arc(4.5, 9, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7657d5";
    roundedRect(-11, 18, 22, 16, 7);
    ctx.fill();
    ctx.fillStyle = "#edc27f";
    ctx.fillRect(3, 17, 4, 12);
    ctx.fillStyle = "#f6c995";
    ctx.fillRect(-9, 32, 7, 5 + stride);
    ctx.fillRect(2, 32, 7, 5 - stride);
    ctx.fillStyle = "#423753";
    ctx.fillRect(-10, 36 + stride, 9, 3);
    ctx.fillRect(1, 36 - stride, 9, 3);
    ctx.restore();
  }

  function draw() {
    drawBackground();
    drawPlatforms();
    drawHazards();
    drawCheckpoint();
    drawExit();
    drawCollectibles();
    drawPlayer();
  }

  const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const openCollectible = (item) => {
    saved.collected.push(item.id);
    persist();
    updateHud();
    ui.collectIcon.textContent = item.icon;
    ui.collectKicker.textContent = `${chapter.name.toUpperCase()} · PROFILE FIND`;
    ui.collectTitle.textContent = item.title;
    ui.collectCopy.textContent = item.copy;
    ui.collect.hidden = false;
    state = "collect";
    ui.announcer.textContent = `Collected: ${item.title}. ${item.copy}`;
    ui.continue.focus();
  };
  const resetAtCheckpoint = () => {
    player.x = checkpointX;
    player.y = 414;
    player.vx = 0;
    player.vy = 0;
    cameraX = Math.max(0, Math.min(chapter.width - 960, player.x - 280));
    ui.announcer.textContent = `Back at checkpoint in ${chapter.name}. Collected profile finds are kept.`;
  };
  const completeChapter = () => {
    if (chapterIndex < chapters.length - 1) {
      setChapter(chapterIndex + 1, true);
      persist();
      ui.announcer.textContent = `Chapter ${chapterIndex + 1}: ${chapter.name}.`;
      return;
    }
    saved.completed = true;
    saved.chapter = 0;
    persist();
    state = "finish";
    ui.finishCount.textContent = String(allCollected());
    ui.finish.hidden = false;
    ui.announcer.textContent = `Career Quest complete. You found ${allCollected()} of ${totalCollectibles} profile keepsakes.`;
    ui.replay.focus();
    updateHud();
  };

  function update(dt) {
    if (state !== "playing") return;
    const left = keys.has("ArrowLeft") || keys.has("KeyA") || touch.left;
    const right = keys.has("ArrowRight") || keys.has("KeyD") || touch.right;
    const jumpHeld = keys.has("Space") || keys.has("ArrowUp") || keys.has("KeyW") || touch.jump;
    player.vx = (right ? 1 : 0) - (left ? 1 : 0);
    player.vx *= world.speed;
    if (player.vx !== 0) player.face = Math.sign(player.vx);
    jumpBuffer = jumpQueued ? 0.18 : Math.max(0, jumpBuffer - dt);
    if ((jumpBuffer > 0 || jumpHeld) && player.onGround) {
      player.vy = -world.jump;
      player.onGround = false;
      jumpBuffer = 0;
    }
    jumpQueued = false;

    const oldBottom = player.y + player.h;
    player.x = Math.max(0, Math.min(chapter.width - player.w, player.x + player.vx * dt));
    player.vy = Math.min(850, player.vy + world.gravity * dt);
    player.y += player.vy * dt;
    player.onGround = false;
    if (player.vy >= 0) {
      for (const [platformX, platformY, platformWidth] of chapter.platforms) {
        const horizontal = player.x + player.w > platformX && player.x < platformX + platformWidth;
        if (horizontal && oldBottom <= platformY + 2 && player.y + player.h >= platformY) {
          player.y = platformY - player.h;
          player.vy = 0;
          player.onGround = true;
          break;
        }
      }
    }

    const nextCamera = Math.max(0, Math.min(chapter.width - 960, player.x - 330));
    cameraX += (nextCamera - cameraX) * Math.min(1, dt * 8);

    for (const item of chapter.collectibles) {
      if (saved.collected.includes(item.id)) continue;
      const pickup = { x: item.x - 15, y: item.y - 15, w: 30, h: 30 };
      if (overlaps(player, pickup)) {
        openCollectible(item);
        return;
      }
    }

    for (const hazard of chapter.hazards) {
      const drift = hazard.kind === "drone" ? Math.sin(elapsed * 2.4 + chapter.hazards.indexOf(hazard)) * 24 : 0;
      const hazardBox = { x: hazard.x + drift + 4, y: hazard.y + 4, w: hazard.w - 8, h: hazard.h - 4 };
      if (overlaps(player, hazardBox)) {
        resetAtCheckpoint();
        return;
      }
    }

    if (player.y > 580) {
      resetAtCheckpoint();
      return;
    }
    if (checkpointX < chapter.checkpoint && player.x + player.w >= chapter.checkpoint) {
      checkpointX = chapter.checkpoint;
      updateHud();
      persist();
    }
    if (player.x + player.w >= chapter.exit - 14) completeChapter();
  }

  function frame(timestamp) {
    const dt = Math.min(0.032, Math.max(0, (timestamp - previousTime) / 1000 || 0));
    previousTime = timestamp;
    elapsed += dt;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  function pressJump() {
    jumpQueued = true;
  }
  const keyAliases = { " ": "Space", Spacebar: "Space" };
  document.addEventListener("keydown", (event) => {
    const code = keyAliases[event.key] || event.code;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(code)) event.preventDefault();
    if (state === "intro" && (code === "Enter" || code === "Space")) {
      begin();
      return;
    }
    if (state === "playing" && ["Space", "ArrowUp", "KeyW"].includes(code) && !event.repeat) pressJump();
    if (code === "Escape" && state === "playing") {
      state = "paused";
      ui.pausePanel.hidden = false;
      ui.pause.textContent = "▶";
      ui.pause.setAttribute("aria-label", "Resume game");
      ui.announcer.textContent = "Game paused. Press Escape or the pause button to continue.";
      ui.resume.focus();
    } else if (code === "Escape" && state === "paused") {
      state = "playing";
      ui.pausePanel.hidden = true;
      ui.pause.textContent = "Ⅱ";
      ui.pause.setAttribute("aria-label", "Pause game");
      canvas.focus();
    }
    keys.add(code);
  });
  document.addEventListener("keyup", (event) => keys.delete(keyAliases[event.key] || event.code));
  window.addEventListener("blur", () => {
    keys.clear();
    touch.left = false;
    touch.right = false;
    touch.jump = false;
    document.querySelectorAll(".touch-button").forEach((button) => button.classList.remove("is-pressed"));
  });

  ui.start.addEventListener("click", begin);
  ui.continue.addEventListener("click", () => {
    ui.collect.hidden = true;
    state = "playing";
    canvas.focus();
  });
  ui.resume.addEventListener("click", () => {
    ui.pausePanel.hidden = true;
    state = "playing";
    ui.pause.textContent = "Ⅱ";
    ui.pause.setAttribute("aria-label", "Pause game");
    canvas.focus();
  });
  ui.replay.addEventListener("click", () => {
    saved = { collected: [], chapter: 0, completed: false };
    persist();
    setChapter(0, false);
    ui.finish.hidden = true;
    state = "playing";
    canvas.focus();
    updateHud();
  });
  ui.pause.addEventListener("click", () => {
    if (state === "playing") {
      state = "paused";
      ui.pausePanel.hidden = false;
      ui.pause.textContent = "▶";
      ui.pause.setAttribute("aria-label", "Resume game");
      ui.announcer.textContent = "Game paused.";
      ui.resume.focus();
    } else if (state === "paused") {
      state = "playing";
      ui.pausePanel.hidden = true;
      ui.pause.textContent = "Ⅱ";
      ui.pause.setAttribute("aria-label", "Pause game");
      canvas.focus();
    }
  });

  document.querySelectorAll("[data-control]").forEach((button) => {
    const control = button.dataset.control;
    const release = (event) => {
      event.preventDefault();
      touch[control] = false;
      button.classList.remove("is-pressed");
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      if (control === "jump") pressJump();
      touch[control] = true;
      button.classList.add("is-pressed");
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  setChapter(0, true);
  updateHud();
  requestAnimationFrame(frame);
})();
