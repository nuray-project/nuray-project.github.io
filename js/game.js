(() => {
  "use strict";

  const VIEW_WIDTH = 960;
  const VIEW_HEIGHT = 540;
  const PLAYER_WIDTH = 30;
  const PLAYER_HEIGHT = 40;
  const GRAVITY = 1550;
  const WALK_SPEED = 285;
  const JUMP_SPEED = 570;
  const COYOTE_SECONDS = 0.12;
  const JUMP_BUFFER_SECONDS = 0.14;
  const SAVE_KEY = "nuray-career-quest-v2";
  const MUTE_KEY = "nuray-career-quest-muted-v1";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = document.querySelector("#quest-canvas");

  if (!(canvas instanceof HTMLCanvasElement)) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    console.error("Career Quest could not start because Canvas 2D is unavailable.");
    return;
  }

  const ui = {
    wrap: document.querySelector("[data-canvas-wrap]"),
    screens: [...document.querySelectorAll("[data-screen]")],
    chapterNumber: document.querySelector("[data-chapter-number]"),
    chapterName: document.querySelector("[data-chapter-name]"),
    collectCount: document.querySelector("[data-collect-count]"),
    collectTotal: document.querySelector("[data-collect-total]"),
    message: document.querySelector("[data-world-message]"),
    announcer: document.querySelector("[data-game-announcer]"),
    pause: document.querySelector("[data-pause-button]"),
    mute: document.querySelector("[data-mute-button]"),
    play: document.querySelector("[data-play-button]"),
    savedStatus: document.querySelector("[data-saved-status]"),
    chapterOptions: document.querySelector("[data-chapter-options]"),
    codexEntries: document.querySelector("[data-codex-entries]"),
    codexCount: document.querySelector("[data-codex-count]"),
    factGlyph: document.querySelector("[data-fact-glyph]"),
    factChapter: document.querySelector("[data-fact-chapter]"),
    factTitle: document.querySelector("[data-fact-title]"),
    factCopy: document.querySelector("[data-fact-copy]"),
    chapterCompleteCopy: document.querySelector("[data-chapter-complete-copy]"),
    celebrationCount: document.querySelector("[data-celebration-count]"),
    summaryCount: document.querySelector("[data-summary-count]")
  };

  const facts = [
    { id: "mathematics", chapter: 0, glyph: "∑", title: "Mathematics at ADA University", copy: "I’m studying Mathematics at ADA University. My bachelor’s study period is 2025–2030.", x: 230, y: 475 },
    { id: "school", chapter: 0, glyph: "◇", title: "A little school history", copy: "I studied at Khirdalan City Secondary School No. 5. My university entrance examination score was 642.1.", x: 730, y: 475 },
    { id: "logic-gates", chapter: 0, glyph: "⌘", title: "Constructing Logic Gates", copy: "For SITE 1101, I narrated the AND gate, collaborated with Güllü on the OR gate, and worked with Team 51 on the XOR gate and its narration.", x: 1760, y: 475 },
    { id: "python", chapter: 1, glyph: "</>", title: "Python & computer applications", copy: "My technical skills include Python programming and basic knowledge of office and computer applications.", x: 170, y: 475 },
    { id: "hour-of-code", chapter: 1, glyph: "⌘", title: "Hour of Code", copy: "I explained Random Mode, edited approximately 50% of the project video, purchased books and LEGO sets for the participation competition, and supported students in my assigned group.", x: 1120, y: 475 },
    { id: "languages", chapter: 1, glyph: "文", title: "Languages I speak", copy: "Azerbaijani (native), English (B2), Turkish (C1), and Russian (A1).", x: 2140, y: 475 },
    { id: "video-editing", chapter: 2, glyph: "✂", title: "Making the Hour of Code video", copy: "I edited approximately 50% of the Hour of Code project video and explained its Random Mode.", x: 750, y: 475 },
    { id: "robotics", chapter: 2, glyph: "⚙", title: "Robotics teamwork", copy: "For the Robotics project, I contributed ideas and suggestions, edited the project video, and supported the team during preparation.", x: 1560, y: 475 },
    { id: "team-projects", chapter: 2, glyph: "✦", title: "Ideas become projects", copy: "My course projects include Constructing Logic Gates, Hour of Code, and Robotics. I’ve contributed narration, creative ideas, editing, and team support.", x: 2320, y: 475 },
    { id: "interests", chapter: 3, glyph: "♫", title: "A few things I’m curious about", copy: "My interests include banking, finance, accounting, management, entrepreneurship, learning, and playing piano.", x: 630, y: 1060 },
    { id: "ambition", chapter: 3, glyph: "↗", title: "A goal for the future", copy: "One of my long-term ambitions is to establish a business of my own. It’s a goal I’m still learning toward.", x: 1390, y: 720 },
    { id: "next-chapter", chapter: 3, glyph: "✦", title: "The story keeps going", copy: "I’m a Mathematics student at ADA University, exploring where my interests in finance and business might lead next.", x: 2140, y: 220 }
  ];

  const chapters = [
    {
      title: "Logic Lab",
      subtitle: "Switches, logic gates & moving platforms",
      theme: "lab",
      width: 3220,
      height: 700,
      spawn: { x: 42, y: 455 },
      exit: { x: 3090, y: 454 },
      platforms: [
        { id: "lab-start", x: 0, y: 500, w: 470, h: 44 },
        { id: "lab-or-bridge", x: 470, y: 468, w: 180, h: 24, gate: "or" },
        { id: "lab-mid", x: 650, y: 500, w: 300, h: 44 },
        { id: "lab-and-bridge", x: 950, y: 446, w: 190, h: 24, gate: "and" },
        { id: "lab-after-gate", x: 1140, y: 500, w: 270, h: 44 },
        { id: "lab-platform-a", x: 1275, y: 420, w: 130, h: 20 },
        { id: "lab-platform-b", x: 1640, y: 500, w: 260, h: 44 },
        { id: "lab-platform-c", x: 1940, y: 448, w: 150, h: 20 },
        { id: "lab-platform-d", x: 2130, y: 500, w: 420, h: 44 },
        { id: "lab-finish", x: 2620, y: 500, w: 600, h: 44 }
      ],
      movingPlatforms: [
        { id: "lab-lift-a", x: 1425, y: 444, w: 112, h: 18, range: 78, period: 3.1, phase: 0 },
        { id: "lab-lift-b", x: 1810, y: 390, w: 118, h: 18, range: 88, period: 3.8, phase: 1.4 }
      ],
      switches: [
        { id: "switch-a", x: 170, y: 480, w: 38, h: 20, label: "A" },
        { id: "switch-b", x: 350, y: 480, w: 38, h: 20, label: "B" }
      ],
      checkpoints: [
        { id: "lab-midpoint", x: 1170, y: 500 },
        { id: "lab-crossing", x: 2130, y: 500 }
      ],
      bots: [],
      pads: [],
      facts: ["mathematics", "school", "logic-gates"]
    },
    {
      title: "Code Club",
      subtitle: "Crumbling code blocks & jump pads",
      theme: "code",
      width: 2960,
      height: 700,
      spawn: { x: 42, y: 455 },
      exit: { x: 2840, y: 454 },
      platforms: [
        { id: "code-start", x: 0, y: 500, w: 350, h: 44 },
        { id: "code-crumble-a", x: 350, y: 474, w: 92, h: 22, kind: "crumble" },
        { id: "code-crumble-b", x: 470, y: 446, w: 86, h: 22, kind: "crumble" },
        { id: "code-pad-island", x: 585, y: 500, w: 262, h: 44, kind: "pad" },
        { id: "code-crumble-c", x: 882, y: 458, w: 112, h: 22, kind: "crumble" },
        { id: "code-middle", x: 1020, y: 500, w: 310, h: 44 },
        { id: "code-high", x: 1370, y: 430, w: 160, h: 22, kind: "crumble" },
        { id: "code-lower", x: 1550, y: 500, w: 300, h: 44 },
        { id: "code-crumble-d", x: 1880, y: 465, w: 110, h: 22, kind: "crumble" },
        { id: "code-last", x: 2030, y: 500, w: 330, h: 44 },
        { id: "code-finish", x: 2410, y: 500, w: 550, h: 44 }
      ],
      movingPlatforms: [
        { id: "code-lift", x: 1510, y: 380, w: 116, h: 18, range: 85, period: 3.4, phase: .8 }
      ],
      switches: [],
      checkpoints: [
        { id: "code-middle-checkpoint", x: 1020, y: 500 },
        { id: "code-late-checkpoint", x: 2030, y: 500 }
      ],
      bots: [],
      pads: [],
      facts: ["python", "hour-of-code", "languages"]
    },
    {
      title: "Robotics Workshop",
      subtitle: "Conveyor belts, spring pads & patrol bots",
      theme: "robotics",
      width: 3080,
      height: 700,
      spawn: { x: 42, y: 455 },
      exit: { x: 2970, y: 454 },
      platforms: [
        { id: "robot-start", x: 0, y: 500, w: 370, h: 44 },
        { id: "robot-conveyor-a", x: 370, y: 500, w: 220, h: 44, kind: "conveyor", speed: 115 },
        { id: "robot-mid-a", x: 650, y: 500, w: 265, h: 44 },
        { id: "robot-spring-a", x: 935, y: 500, w: 230, h: 44, kind: "spring" },
        { id: "robot-high-a", x: 1240, y: 405, w: 145, h: 22 },
        { id: "robot-conveyor-b", x: 1445, y: 500, w: 260, h: 44, kind: "conveyor", speed: -95 },
        { id: "robot-spring-b", x: 1735, y: 500, w: 230, h: 44, kind: "spring" },
        { id: "robot-high-b", x: 2020, y: 408, w: 160, h: 22 },
        { id: "robot-mid-b", x: 2200, y: 500, w: 260, h: 44 },
        { id: "robot-finish", x: 2495, y: 500, w: 585, h: 44 }
      ],
      movingPlatforms: [
        { id: "robot-lift", x: 1145, y: 455, w: 110, h: 18, range: 60, period: 2.7, phase: 2 }
      ],
      switches: [],
      checkpoints: [
        { id: "robot-workbench-checkpoint", x: 1445, y: 500 },
        { id: "robot-final-checkpoint", x: 2495, y: 500 }
      ],
      bots: [
        { id: "bot-a", y: 460, minX: 720, maxX: 860, width: 34, height: 34, speed: 72, phase: 0 },
        { id: "bot-b", y: 460, minX: 1550, maxX: 1680, width: 34, height: 34, speed: 88, phase: 1.2 },
        { id: "bot-c", y: 368, minX: 1260, maxX: 1370, width: 32, height: 32, speed: 65, phase: 2.3 },
        { id: "bot-d", y: 460, minX: 2260, maxX: 2410, width: 36, height: 34, speed: 74, phase: 3 }
      ],
      pads: [],
      facts: ["video-editing", "robotics", "team-projects"]
    },
    {
      title: "Future Business City",
      subtitle: "A vertical city climb to the summit",
      theme: "city",
      width: 2360,
      height: 1320,
      spawn: { x: 40, y: 1240 },
      exit: { x: 2180, y: 170 },
      platforms: [
        { id: "city-ground", x: 0, y: 1280, w: 340, h: 42 },
        { id: "city-conveyor", x: 360, y: 1195, w: 180, h: 22, kind: "conveyor", speed: 100 },
        { id: "city-step-a", x: 570, y: 1110, w: 160, h: 22 },
        { id: "city-spring", x: 755, y: 1015, w: 145, h: 22, kind: "spring" },
        { id: "city-crumble-a", x: 930, y: 925, w: 130, h: 22, kind: "crumble" },
        { id: "city-step-b", x: 1080, y: 850, w: 145, h: 22 },
        { id: "city-conveyor-high", x: 1245, y: 770, w: 180, h: 22, kind: "conveyor", speed: -85 },
        { id: "city-switch-step-a", x: 1445, y: 690, w: 140, h: 22 },
        { id: "city-and-bridge", x: 1590, y: 625, w: 150, h: 22, gate: "and" },
        { id: "city-spring-high", x: 1750, y: 540, w: 150, h: 22, kind: "spring" },
        { id: "city-crumble-b", x: 1920, y: 445, w: 130, h: 22, kind: "crumble" },
        { id: "city-summit", x: 2070, y: 260, w: 290, h: 32 }
      ],
      movingPlatforms: [
        { id: "city-lift-a", x: 520, y: 1000, w: 110, h: 18, range: 70, period: 3, phase: .4 },
        { id: "city-lift-b", x: 1010, y: 790, w: 110, h: 18, range: 85, period: 3.6, phase: 1.3 },
        { id: "city-lift-c", x: 1450, y: 565, w: 110, h: 18, range: 65, period: 3.2, phase: 2.1 },
        { id: "city-lift-d", x: 1870, y: 330, w: 100, h: 18, range: 60, period: 2.8, phase: .7 }
      ],
      switches: [
        { id: "city-switch-a", x: 1280, y: 750, w: 34, h: 20, label: "A" },
        { id: "city-switch-b", x: 1500, y: 670, w: 34, h: 20, label: "B" }
      ],
      checkpoints: [
        { id: "city-lower-checkpoint", x: 755, y: 1015 },
        { id: "city-mid-checkpoint", x: 1245, y: 770 },
        { id: "city-high-checkpoint", x: 1750, y: 540 }
      ],
      bots: [
        { id: "city-bot-a", y: 815, minX: 1090, maxX: 1200, width: 32, height: 32, speed: 68, phase: .5 },
        { id: "city-bot-b", y: 505, minX: 1770, maxX: 1870, width: 32, height: 32, speed: 76, phase: 1.6 }
      ],
      pads: [],
      facts: ["interests", "ambition", "next-chapter"]
    }
  ];

  const factById = new Map(facts.map((fact) => [fact.id, fact]));
  const validFactIds = new Set(factById.keys());
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const intersects = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const defaultProgress = () => ({
    currentChapter: 0,
    unlockedChapters: [0],
    collectedFacts: [],
    chapterStates: {},
    completed: false
  });

  function readProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return defaultProgress();

      const progress = defaultProgress();
      progress.unlockedChapters = Array.isArray(parsed.unlockedChapters)
        ? [...new Set(parsed.unlockedChapters.filter((index) => Number.isInteger(index) && index >= 0 && index < chapters.length))]
        : [0];
      if (!progress.unlockedChapters.includes(0)) progress.unlockedChapters.unshift(0);
      progress.currentChapter = Number.isInteger(parsed.currentChapter)
        ? clamp(parsed.currentChapter, 0, chapters.length - 1)
        : 0;
      if (!progress.unlockedChapters.includes(progress.currentChapter)) progress.currentChapter = 0;
      progress.collectedFacts = Array.isArray(parsed.collectedFacts)
        ? [...new Set(parsed.collectedFacts.filter((id) => validFactIds.has(id)))]
        : [];
      progress.completed = parsed.completed === true;

      if (parsed.chapterStates && typeof parsed.chapterStates === "object") {
        for (const [key, state] of Object.entries(parsed.chapterStates)) {
          const index = Number(key);
          if (!Number.isInteger(index) || index < 0 || index >= chapters.length || !state || typeof state !== "object") continue;
          const world = chapters[index];
          const validSwitches = new Set((world.switches || []).map((item) => item.id));
          const savedState = {};
          if (state.player && Number.isFinite(state.player.x) && Number.isFinite(state.player.y)) {
            savedState.player = {
              x: clamp(state.player.x, 0, world.width - PLAYER_WIDTH),
              y: clamp(state.player.y, 0, world.height - PLAYER_HEIGHT)
            };
          }
          if (state.checkpoint && Number.isFinite(state.checkpoint.x) && Number.isFinite(state.checkpoint.y)) {
            savedState.checkpoint = {
              id: typeof state.checkpoint.id === "string" ? state.checkpoint.id : "saved",
              x: clamp(state.checkpoint.x, 0, world.width - PLAYER_WIDTH),
              y: clamp(state.checkpoint.y, 0, world.height)
            };
          }
          savedState.switches = Array.isArray(state.switches)
            ? state.switches.filter((id) => validSwitches.has(id))
            : [];
          progress.chapterStates[index] = savedState;
        }
      }

      return progress;
    } catch (error) {
      console.warn("Career Quest progress could not be loaded from this browser.", error);
      return defaultProgress();
    }
  }

  const progress = readProgress();
  let chapterIndex = progress.currentChapter;
  let chapter = chapters[chapterIndex];
  let activeScreen = "title";
  let activeSwitches = new Set();
  let particles = [];
  let crumbleStates = new Map();
  let gameTime = 0;
  let frameHandle = 0;
  let lastFrameTime = 0;
  let saveTimer = 0;
  let celebrationTimer = 0;
  let camera = { x: 0, y: 0 };
  let canvasScale = 1;
  let canvasWidth = 0;
  let canvasHeight = 0;
  let jumpBuffer = 0;
  let jumpHeld = false;
  let muted = readMuteSetting();
  let audioContext = null;
  let audioWarningShown = false;
  let audioResumeWarningShown = false;
  const keys = new Set();
  const touchState = { left: false, right: false };
  const stars = Array.from({ length: 92 }, (_, index) => {
    let seed = 59 + index * 1597;
    seed = (seed * 9301 + 49297) % 233280;
    return { x: (seed / 233280) * 2600, y: ((seed * 13) % 1000) / 1000 * 520, size: .7 + (index % 4) * .35, phase: index * .71 };
  });

  let player = createPlayer(chapter.spawn);
  let checkpoint = { id: "start", x: chapter.spawn.x, y: chapter.spawn.y + PLAYER_HEIGHT };
  restoreChapterState(chapterIndex);

  function createPlayer(spawn) {
    return {
      x: spawn.x,
      y: spawn.y,
      vx: 0,
      vy: 0,
      grounded: false,
      coyote: 0,
      airJumps: 1,
      facing: 1,
      platformId: null,
      squash: 1,
      invulnerable: 0
    };
  }

  function restoreChapterState(index) {
    chapter = chapters[index];
    const savedState = progress.chapterStates[index];
    const validCheckpoint = savedState && savedState.checkpoint;
    checkpoint = validCheckpoint
      ? { ...savedState.checkpoint }
      : { id: "start", x: chapter.spawn.x, y: chapter.spawn.y + PLAYER_HEIGHT };
    activeSwitches = new Set(savedState ? savedState.switches : []);
    player = createPlayer(chapter.spawn);
    if (savedState && savedState.player) {
      player.x = clamp(savedState.player.x, 0, chapter.width - PLAYER_WIDTH);
      player.y = clamp(savedState.player.y, 0, chapter.height - PLAYER_HEIGHT);
    } else if (validCheckpoint) {
      player.x = checkpoint.x;
      player.y = checkpoint.y - PLAYER_HEIGHT;
    }
    crumbleStates = new Map();
    chapter.platforms.filter((platform) => platform.kind === "crumble").forEach((platform) => {
      crumbleStates.set(platform.id, { state: "stable", timer: 0 });
    });
    chapter.movingPlatforms.forEach((platform) => {
      platform.kind = "moving";
      platform.currentX = platform.x;
      platform.previousX = platform.x;
    });
    camera = { x: 0, y: 0 };
    updateCamera(1);
  }

  function readMuteSetting() {
    try {
      return localStorage.getItem(MUTE_KEY) === "true";
    } catch (error) {
      console.warn("Career Quest audio preference could not be loaded.", error);
      return false;
    }
  }

  function saveMuteSetting() {
    try {
      localStorage.setItem(MUTE_KEY, String(muted));
    } catch (error) {
      console.warn("Career Quest audio preference could not be saved.", error);
    }
  }

  function saveProgress() {
    progress.currentChapter = chapterIndex;
    progress.chapterStates[chapterIndex] = {
      player: {
        x: clamp(player.x, 0, chapter.width - PLAYER_WIDTH),
        y: clamp(player.y, 0, chapter.height - PLAYER_HEIGHT)
      },
      checkpoint: { ...checkpoint },
      switches: [...activeSwitches]
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.warn("Career Quest progress could not be saved in this browser.", error);
    }
  }

  function setMessage(message, announce = false) {
    ui.message.textContent = message;
    if (announce) ui.announcer.textContent = message;
  }

  function updateHud() {
    ui.chapterNumber.textContent = String(chapterIndex + 1).padStart(2, "0");
    ui.chapterName.textContent = chapter.title;
    ui.collectCount.textContent = String(progress.collectedFacts.length);
    ui.collectTotal.textContent = String(facts.length);
    ui.pause.hidden = activeScreen !== "playing";
    ui.mute.textContent = muted ? "Unmute audio" : "Mute audio";
    ui.mute.setAttribute("aria-pressed", String(muted));
    const hasSavedRun = Boolean(progress.chapterStates[chapterIndex] || progress.collectedFacts.length || chapterIndex > 0);
    ui.play.textContent = `${hasSavedRun ? "Continue" : "Start"} ${chapter.title} →`;
    ui.savedStatus.textContent = hasSavedRun
      ? `Saved route: ${chapter.title} · ${progress.collectedFacts.length} of ${facts.length} keepsakes`
      : "Your adventure is ready when you are.";
  }

  function setScreen(name) {
    if (activeScreen === "playing" && name !== "playing") saveProgress();
    activeScreen = name;
    ui.screens.forEach((screen) => {
      screen.hidden = screen.dataset.screen !== name;
    });
    ui.pause.hidden = name !== "playing";
    if (name === "playing") {
      canvas.focus({ preventScroll: true });
      startLoop();
    } else if (name === "celebrating") {
      const panel = ui.screens.find((screen) => screen.dataset.screen === name);
      panel.tabIndex = -1;
      panel.focus({ preventScroll: true });
      startLoop();
    } else {
      stopLoop();
      drawScene();
      const panel = ui.screens.find((screen) => screen.dataset.screen === name);
      panel?.querySelector("button:not(:disabled), a[href]")?.focus({ preventScroll: true });
    }
    updateHud();
  }

  function populateChapterSelect() {
    ui.chapterOptions.replaceChildren();
    chapters.forEach((item, index) => {
      const unlocked = progress.unlockedChapters.includes(index);
      const option = document.createElement("button");
      option.className = "chapter-option";
      option.type = "button";
      option.disabled = !unlocked;
      option.setAttribute("aria-label", `${unlocked ? "Play" : "Locked"} Chapter ${index + 1}: ${item.title}`);
      const title = document.createElement("strong");
      title.textContent = `${String(index + 1).padStart(2, "0")} · ${item.title}`;
      const subtitle = document.createElement("span");
      subtitle.textContent = unlocked ? item.subtitle : "Complete the previous world to unlock";
      option.append(title, subtitle);
      if (unlocked) {
        option.addEventListener("click", () => {
          chapterIndex = index;
          progress.currentChapter = index;
          restoreChapterState(index);
          saveProgress();
          setMessage(`${chapter.title} ready. Find its keepsakes.`, true);
          setScreen("playing");
          playSound("start");
        });
      }
      ui.chapterOptions.append(option);
    });
  }

  function populateCodex() {
    ui.codexEntries.replaceChildren();
    ui.codexCount.textContent = `${progress.collectedFacts.length} of ${facts.length} keepsakes discovered`;
    facts.forEach((fact, index) => {
      const found = progress.collectedFacts.includes(fact.id);
      const entry = document.createElement("article");
      entry.className = `codex-entry ${found ? "is-found" : "is-locked"}`;
      const number = document.createElement("span");
      number.className = "codex-index";
      number.setAttribute("aria-hidden", "true");
      number.textContent = found ? fact.glyph : "·";
      const text = document.createElement("div");
      const title = document.createElement("h3");
      title.textContent = found ? fact.title : `Keepsake ${String(index + 1).padStart(2, "0")}`;
      const description = document.createElement("p");
      description.textContent = found ? fact.copy : "Find this keepsake in its world to reveal the story.";
      text.append(title, description);
      entry.append(number, text);
      ui.codexEntries.append(entry);
    });
  }

  function openTitle() {
    updateHud();
    setScreen("title");
  }

  function openChapterSelect() {
    populateChapterSelect();
    setScreen("chapters");
  }

  function openCodex() {
    populateCodex();
    setScreen("codex");
  }

  function beginCurrentChapter() {
    restoreChapterState(chapterIndex);
    saveProgress();
    setMessage(`Explore ${chapter.title}.`, true);
    setScreen("playing");
    playSound("start");
  }

  function setCurrentChapter(index) {
    chapterIndex = index;
    progress.currentChapter = index;
    restoreChapterState(index);
    saveProgress();
    updateHud();
  }

  function showFact(fact) {
    if (progress.collectedFacts.includes(fact.id)) return;
    progress.collectedFacts.push(fact.id);
    saveProgress();
    ui.factGlyph.textContent = fact.glyph;
    ui.factChapter.textContent = `${chapter.title.toUpperCase()} · PORTFOLIO KEEPSAKE`;
    ui.factTitle.textContent = fact.title;
    ui.factCopy.textContent = fact.copy;
    setMessage(`Keepsake found: ${fact.title}.`, true);
    playSound("collect");
    burst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT / 2, ["#f1bdff", "#d787ff", "#fff1ff"], 20);
    populateCodex();
    setScreen("fact");
  }

  function activateSwitch(item) {
    if (activeSwitches.has(item.id)) return;
    activeSwitches.add(item.id);
    const count = activeSwitches.size;
    const message = count === 1
      ? "Switch A/B online. The OR bridge is active."
      : "Both switches online. The AND bridge is active.";
    setMessage(message, true);
    playSound("switch");
    burst(item.x + item.w / 2, item.y + 4, ["#b6f4ff", "#dbb5ff", "#fff0ff"], 14);
    saveProgress();
  }

  function updateSwitches() {
    if (!player.grounded) return;
    for (const item of chapter.switches) {
      if (activeSwitches.has(item.id)) continue;
      const switchArea = { x: item.x - 4, y: item.y - 7, w: item.w + 8, h: item.h + 12 };
      if (intersects(playerRect(), switchArea)) activateSwitch(item);
    }
  }

  function gateIsOpen(gate) {
    if (!gate) return true;
    if (gate === "or") return activeSwitches.size >= 1;
    if (gate === "and") return activeSwitches.size >= 2;
    return false;
  }

  function platformIsSolid(platform) {
    if (platform.gate && !gateIsOpen(platform.gate)) return false;
    const crumble = crumbleStates.get(platform.id);
    return !crumble || crumble.state !== "gone";
  }

  function platformPosition(platform) {
    const x = Number.isFinite(platform.currentX) ? platform.currentX : platform.x;
    return { x, y: platform.y, w: platform.w, h: platform.h };
  }

  function updateMovingPlatforms() {
    chapter.movingPlatforms.forEach((platform) => {
      platform.previousX = platform.currentX;
      const cycle = (gameTime / platform.period + platform.phase) * Math.PI * 2;
      platform.currentX = platform.x + Math.sin(cycle) * platform.range;
    });
  }

  function updateCrumbles(dt) {
    for (const platform of chapter.platforms) {
      if (platform.kind !== "crumble") continue;
      const state = crumbleStates.get(platform.id);
      if (state.state === "cracking") {
        state.timer -= dt;
        if (state.timer <= 0) {
          state.state = "gone";
          state.timer = 3.1;
          setMessage("A code block crumbled. Keep moving!", true);
          burst(platform.x + platform.w / 2, platform.y, ["#cb9bff", "#ff8ada"], 10);
        }
      } else if (state.state === "gone") {
        state.timer -= dt;
        if (state.timer <= 0) state.state = "stable";
      }
    }
  }

  function updateBots() {
    chapter.bots.forEach((bot) => {
      const span = bot.maxX - bot.minX;
      const travel = (gameTime * bot.speed + bot.phase * span) % (span * 2);
      bot.x = bot.minX + (travel <= span ? travel : span * 2 - travel);
    });
  }

  function playerRect() {
    return { x: player.x, y: player.y, w: PLAYER_WIDTH, h: PLAYER_HEIGHT };
  }

  function queueJump() {
    jumpBuffer = JUMP_BUFFER_SECONDS;
    jumpHeld = true;
  }

  function cutJump() {
    if (!jumpHeld) return;
    jumpHeld = false;
    if (player.vy < -150) player.vy *= .48;
  }

  function performJump(isDoubleJump) {
    player.vy = isDoubleJump ? -JUMP_SPEED * .88 : -JUMP_SPEED;
    player.grounded = false;
    player.platformId = null;
    player.coyote = 0;
    if (isDoubleJump) {
      player.airJumps -= 1;
      setMessage("Double-jump!", true);
      burst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT, ["#d9b8ff", "#f7c5ff"], 9);
    } else {
      burst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT, ["#d9b8ff", "#f7c5ff"], 6);
    }
    player.squash = .83;
    playSound("jump");
    jumpBuffer = 0;
  }

  function landOn(platform) {
    const wasAirborne = !player.grounded;
    player.grounded = true;
    player.coyote = COYOTE_SECONDS;
    player.airJumps = 1;
    player.platformId = platform.id;
    if (wasAirborne) {
      player.squash = 1.2;
      playSound("land");
      if (!reducedMotion) burst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT, ["#d9c0ff", "#f6d5ff"], 5);
    }

    if (platform.kind === "crumble") {
      const state = crumbleStates.get(platform.id);
      if (state && state.state === "stable") {
        state.state = "cracking";
        state.timer = .82;
        setMessage("Code block unstable — jump quickly!", true);
      }
    }
    if (platform.kind === "pad" || platform.kind === "spring") {
      player.vy = platform.kind === "spring" ? -JUMP_SPEED * 1.35 : -JUMP_SPEED * 1.28;
      player.grounded = false;
      player.platformId = null;
      player.coyote = 0;
      player.airJumps = 1;
      player.squash = .78;
      setMessage(platform.kind === "spring" ? "Spring pad boost!" : "Jump pad boost!", true);
      burst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT, ["#e6b3ff", "#fff0ff", "#ffb5eb"], 14);
      playSound("jump");
    }
  }

  function updateGame(dt) {
    gameTime += dt;
    updateMovingPlatforms();
    updateCrumbles(dt);
    updateBots();
    player.invulnerable = Math.max(0, player.invulnerable - dt);
    player.squash += (1 - player.squash) * Math.min(1, dt * 12);

    const moveLeft = keys.has("ArrowLeft") || keys.has("KeyA") || touchState.left;
    const moveRight = keys.has("ArrowRight") || keys.has("KeyD") || touchState.right;
    const direction = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
    if (direction) player.facing = direction;
    player.vx = direction * WALK_SPEED;

    if (player.grounded) player.coyote = COYOTE_SECONDS;
    else player.coyote = Math.max(0, player.coyote - dt);

    if (jumpBuffer > 0) {
      if (player.grounded || player.coyote > 0) performJump(false);
      else if (player.airJumps > 0) performJump(true);
      else jumpBuffer = Math.max(0, jumpBuffer - dt);
    } else {
      jumpBuffer = Math.max(0, jumpBuffer - dt);
    }

    const previousBottom = player.y + PLAYER_HEIGHT;
    const wasGrounded = player.grounded;
    const previousPlatformId = player.platformId;
    player.x = clamp(player.x + player.vx * dt, 0, chapter.width - PLAYER_WIDTH);
    if (wasGrounded && previousPlatformId) {
      const platform = [...chapter.platforms, ...chapter.movingPlatforms].find((item) => item.id === previousPlatformId);
      if (platform && platform.kind === "conveyor") player.x = clamp(player.x + platform.speed * dt, 0, chapter.width - PLAYER_WIDTH);
      if (platform && platform.kind === "moving") {
        const platformDelta = platform.currentX - platform.previousX;
        player.x = clamp(player.x + platformDelta, 0, chapter.width - PLAYER_WIDTH);
      }
    }

    player.vy = Math.min(900, player.vy + GRAVITY * dt);
    player.y += player.vy * dt;
    player.grounded = false;
    player.platformId = null;

    const allPlatforms = [...chapter.platforms, ...chapter.movingPlatforms];
    for (const platform of allPlatforms) {
      if (!platformIsSolid(platform)) continue;
      const rect = platformPosition(platform);
      const horizontalOverlap = player.x + PLAYER_WIDTH > rect.x && player.x < rect.x + rect.w;
      if (player.vy >= 0 && horizontalOverlap && previousBottom <= rect.y + 5 && player.y + PLAYER_HEIGHT >= rect.y) {
        player.y = rect.y - PLAYER_HEIGHT;
        player.vy = 0;
        landOn(platform);
        break;
      }
    }

    updateSwitches();
    collectNearbyFacts();
    if (activeScreen !== "playing") return;
    if (checkForHazards()) return;
    checkForCheckpoint();
    updateCamera(Math.min(1, dt * 7));
    updateParticles(dt);

    if (intersects(playerRect(), { x: chapter.exit.x - 20, y: chapter.exit.y - 56, w: 48, h: 62 })) completeChapter();

    saveTimer += dt;
    if (saveTimer >= 1.1) {
      saveTimer = 0;
      saveProgress();
    }
    if (player.y > chapter.height + 100) resetAtCheckpoint();
  }

  function collectNearbyFacts() {
    for (const factId of chapter.facts) {
      if (progress.collectedFacts.includes(factId)) continue;
      const fact = factById.get(factId);
      if (fact && intersects(playerRect(), { x: fact.x - 18, y: fact.y - 18, w: 36, h: 36 })) {
        showFact(fact);
        return;
      }
    }
  }

  function checkForHazards() {
    if (player.invulnerable > 0) return false;
    for (const bot of chapter.bots) {
      if (intersects(playerRect(), { x: bot.x + 3, y: bot.y + 3, w: bot.width - 6, h: bot.height - 4 })) {
        setMessage("A patrol bot bumped you back to the checkpoint.", true);
        resetAtCheckpoint(false);
        return true;
      }
    }
    return false;
  }

  function checkForCheckpoint() {
    for (const item of chapter.checkpoints) {
      if (checkpoint.id === item.id) continue;
      const near = Math.abs(player.x + PLAYER_WIDTH / 2 - item.x) < 30
        && player.y + PLAYER_HEIGHT >= item.y - 58
        && player.y < item.y + 5;
      if (near) {
        checkpoint = { ...item };
        setMessage("Checkpoint saved.", true);
        playSound("checkpoint");
        burst(item.x, item.y - 18, ["#e8c1ff", "#ffccf0", "#fff5ff"], 18);
        saveProgress();
        return;
      }
    }
  }

  function resetAtCheckpoint(announce = true) {
    player.x = checkpoint.x;
    player.y = checkpoint.y - PLAYER_HEIGHT - 2;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.coyote = 0;
    player.airJumps = 1;
    player.invulnerable = 1;
    updateCamera(1);
    if (announce) setMessage("Back at your checkpoint. Keepsakes are safe.", true);
    burst(player.x + PLAYER_WIDTH / 2, player.y + PLAYER_HEIGHT, ["#d4b8ff", "#f4d0ff"], 8);
    saveProgress();
  }

  function completeChapter() {
    if (activeScreen !== "playing") return;
    if (chapterIndex < chapters.length - 1) {
      const nextIndex = chapterIndex + 1;
      if (!progress.unlockedChapters.includes(nextIndex)) progress.unlockedChapters.push(nextIndex);
      progress.unlockedChapters.sort((a, b) => a - b);
      progress.completed = false;
      saveProgress();
      ui.chapterCompleteCopy.textContent = `${chapter.title} is complete. ${chapters[nextIndex].title} is now unlocked.`;
      setMessage(`${chapter.title} complete. New world unlocked!`, true);
      playSound("chapter");
      setScreen("chapter-complete");
      return;
    }

    progress.completed = true;
    progress.unlockedChapters = [0, 1, 2, 3];
    saveProgress();
    ui.celebrationCount.textContent = String(progress.collectedFacts.length);
    ui.summaryCount.textContent = String(progress.collectedFacts.length);
    celebrationTimer = 0;
    setMessage("Summit reached. The story keeps going.", true);
    playSound("chapter");
    setScreen("celebrating");
    if (reducedMotion) {
      celebrationTimer = 2.5;
      updateSummary();
    }
  }

  function updateSummary() {
    ui.summaryCount.textContent = String(progress.collectedFacts.length);
    populateCodex();
    setScreen("summary");
  }

  function updateCamera(smoothing) {
    const targetX = clamp(player.x - VIEW_WIDTH * .36, 0, Math.max(0, chapter.width - VIEW_WIDTH));
    const targetY = clamp(player.y - VIEW_HEIGHT * .58, 0, Math.max(0, chapter.height - VIEW_HEIGHT));
    camera.x += (targetX - camera.x) * smoothing;
    camera.y += (targetY - camera.y) * smoothing;
  }

  function burst(x, y, colors, count) {
    if (reducedMotion) return;
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count + Math.random() * .28;
      const speed = 35 + Math.random() * 145;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 2 + Math.random() * 3.5,
        color: colors[index % colors.length],
        life: .45 + Math.random() * .65,
        maxLife: 1.1,
        gravity: 300
      });
    }
  }

  function updateParticles(dt) {
    particles = particles.filter((particle) => {
      particle.life -= dt;
      particle.vy += particle.gravity * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      return particle.life > 0;
    });
  }

  function drawParticles() {
    for (const particle of particles) {
      const alpha = clamp(particle.life / particle.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = particle.color;
      ctx.shadowColor = particle.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(particle.x - camera.x, particle.y - camera.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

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

  function paletteForWorld() {
    return {
      lab: ["#302051", "#8060b7", "#e7bbff", "#9d75ed"],
      code: ["#20234d", "#5372ad", "#a9e3ff", "#85c7ff"],
      robotics: ["#321d56", "#835398", "#ffc0ec", "#b278f1"],
      city: ["#292051", "#7853aa", "#ffd0f0", "#f28ad8"]
    }[chapter.theme];
  }

  function drawBackground() {
    const palette = paletteForWorld();
    const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    gradient.addColorStop(0, palette[0]);
    gradient.addColorStop(1, palette[1]);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    for (const star of stars) {
      const x = ((star.x - camera.x * .16) % (VIEW_WIDTH + 90) + VIEW_WIDTH + 90) % (VIEW_WIDTH + 90) - 30;
      ctx.globalAlpha = reducedMotion ? .42 : .22 + (Math.sin(gameTime * 1.3 + star.phase) + 1) * .18;
      ctx.fillStyle = "#fff4ff";
      ctx.beginPath();
      ctx.arc(x, star.y - camera.y * .1, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const skylineOffset = camera.x * .27;
    ctx.fillStyle = "rgb(255 255 255 / 8%)";
    for (let index = 0; index < 12; index += 1) {
      const x = ((index * 145 - skylineOffset) % 1800 + 1800) % 1800 - 120;
      const height = 72 + (index * 37 % 98);
      roundedRect(x, 445 - height - camera.y * .12, 72 + index % 3 * 12, height, 10);
      ctx.fill();
    }

    ctx.save();
    ctx.strokeStyle = `${palette[2]}30`;
    ctx.lineWidth = 1;
    const gridOffset = (camera.x * .12) % 48;
    for (let x = -gridOffset; x < VIEW_WIDTH; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, VIEW_HEIGHT);
      ctx.stroke();
    }
    for (let y = 16; y < VIEW_HEIGHT; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_WIDTH, y);
      ctx.stroke();
    }
    ctx.restore();

    if (chapter.theme === "lab") drawLogicScenery(palette[2]);
    if (chapter.theme === "code") drawCodeScenery(palette[2]);
    if (chapter.theme === "robotics") drawRobotScenery(palette[2]);
    if (chapter.theme === "city") drawCityScenery(palette[2]);
  }

  function drawLogicScenery(accent) {
    ctx.save();
    ctx.globalAlpha = .26;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    const offset = camera.x * .22;
    for (let index = 0; index < 7; index += 1) {
      const x = ((index * 185 - offset) % 1400 + 1400) % 1400 - 90;
      ctx.beginPath();
      ctx.moveTo(x, 170 + index % 3 * 34);
      ctx.lineTo(x + 36, 170 + index % 3 * 34);
      ctx.lineTo(x + 36, 205 + index % 3 * 34);
      ctx.lineTo(x + 76, 205 + index % 3 * 34);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 84, 205 + index % 3 * 34, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCodeScenery(accent) {
    ctx.save();
    ctx.fillStyle = accent;
    ctx.globalAlpha = .2;
    ctx.font = "600 17px monospace";
    for (let index = 0; index < 9; index += 1) {
      const x = ((index * 155 - camera.x * .18) % 1450 + 1450) % 1450 - 40;
      ctx.fillText(["{ }", "01", "</>", "=>"][index % 4], x, 125 + index % 4 * 44);
    }
    ctx.restore();
  }

  function drawRobotScenery(accent) {
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = .22;
    ctx.lineWidth = 3;
    for (let index = 0; index < 6; index += 1) {
      const x = ((index * 205 - camera.x * .22) % 1500 + 1500) % 1500 - 60;
      const y = 185 + index % 3 * 65;
      ctx.beginPath();
      ctx.arc(x, y, 22 + index % 2 * 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCityScenery(accent) {
    ctx.save();
    ctx.fillStyle = accent;
    ctx.globalAlpha = .14;
    const offset = camera.x * .32;
    for (let index = 0; index < 12; index += 1) {
      const x = ((index * 118 - offset) % 1500 + 1500) % 1500 - 80;
      const height = 120 + index % 5 * 36;
      ctx.fillRect(x, VIEW_HEIGHT - height, 74, height);
      ctx.fillStyle = "#fff";
      for (let row = 0; row < 3; row += 1) ctx.fillRect(x + 13, VIEW_HEIGHT - height + 18 + row * 22, 7, 9);
      ctx.fillStyle = accent;
    }
    ctx.restore();
  }

  function drawPlatform(platform, rect) {
    const crumble = crumbleStates.get(platform.id);
    if (crumble && crumble.state === "gone") return;
    if (platform.gate && !gateIsOpen(platform.gate)) {
      ctx.save();
      ctx.globalAlpha = .28;
      ctx.strokeStyle = "#f3ceff";
      ctx.setLineDash([9, 8]);
      ctx.strokeRect(rect.x + 4, rect.y + 4, rect.w - 8, rect.h - 4);
      ctx.setLineDash([]);
      ctx.fillStyle = "#fff1ff";
      ctx.font = "700 12px sans-serif";
      ctx.fillText(platform.gate.toUpperCase(), rect.x + 9, rect.y - 8);
      ctx.restore();
      return;
    }

    const colors = paletteForWorld();
    const left = rect.x - camera.x;
    const top = rect.y - camera.y;
    const fill = ctx.createLinearGradient(left, top, left, top + rect.h);
    fill.addColorStop(0, platform.kind === "moving" ? "#7350b5" : "#40315f");
    fill.addColorStop(1, "#281f43");
    ctx.save();
    ctx.shadowColor = colors[3];
    ctx.shadowBlur = platform.kind === "moving" ? 15 : 8;
    ctx.fillStyle = fill;
    roundedRect(left, top, rect.w, rect.h, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = platform.kind === "conveyor" ? "#75e0df" : platform.kind === "spring" || platform.kind === "pad" ? "#ff9de1" : colors[2];
    roundedRect(left, top, rect.w, Math.min(7, rect.h), 4);
    ctx.fill();
    ctx.fillStyle = "rgb(255 255 255 / 12%)";
    for (let x = 14; x < rect.w - 6; x += 38) ctx.fillRect(left + x, top + 15, 15, 2);

    if (crumble && crumble.state === "cracking") {
      ctx.strokeStyle = "#ffe5ff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left + rect.w * .34, top + 4);
      ctx.lineTo(left + rect.w * .48, top + rect.h * .6);
      ctx.lineTo(left + rect.w * .43, top + rect.h);
      ctx.moveTo(left + rect.w * .64, top + 4);
      ctx.lineTo(left + rect.w * .55, top + rect.h * .55);
      ctx.stroke();
    }
    if (platform.kind === "conveyor") {
      ctx.fillStyle = "#122e48";
      ctx.font = "700 12px sans-serif";
      const arrow = platform.speed > 0 ? "›" : "‹";
      for (let x = 20; x < rect.w - 10; x += 37) ctx.fillText(arrow, left + x, top + rect.h * .75);
    }
    if (platform.kind === "spring" || platform.kind === "pad") {
      ctx.strokeStyle = "#ffd8fa";
      ctx.lineWidth = 3;
      ctx.beginPath();
      const springX = left + rect.w / 2;
      ctx.moveTo(springX - 10, top - 1);
      ctx.lineTo(springX - 5, top - 11);
      ctx.lineTo(springX, top - 1);
      ctx.lineTo(springX + 5, top - 11);
      ctx.lineTo(springX + 10, top - 1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSwitches() {
    for (const item of chapter.switches) {
      const active = activeSwitches.has(item.id);
      const x = item.x - camera.x;
      const y = item.y - camera.y;
      ctx.save();
      ctx.shadowColor = active ? "#a5fff0" : "#c89cff";
      ctx.shadowBlur = active ? 20 : 10;
      ctx.fillStyle = active ? "#72e7cf" : "#a875e9";
      roundedRect(x, y, item.w, item.h, 5);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#291d44";
      ctx.font = "800 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(item.label, x + item.w / 2, y + item.h / 2 + 4);
      ctx.restore();
    }
  }

  function drawBots() {
    for (const bot of chapter.bots) {
      const x = bot.x - camera.x;
      const y = bot.y - camera.y;
      ctx.save();
      ctx.shadowColor = "#ff91df";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#372550";
      roundedRect(x, y, bot.width, bot.height, 9);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffb1e6";
      ctx.beginPath();
      ctx.arc(x + bot.width * .68, y + bot.height * .4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#bd9bea";
      ctx.fillRect(x - 5, y + bot.height - 4, bot.width + 10, 4);
      ctx.restore();
    }
  }

  function drawKeepsakes() {
    for (const factId of chapter.facts) {
      if (progress.collectedFacts.includes(factId)) continue;
      const fact = factById.get(factId);
      const x = fact.x - camera.x;
      const bob = reducedMotion ? 0 : Math.sin(gameTime * 2.5 + fact.chapter) * 6;
      const y = fact.y - camera.y + bob;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.shadowColor = "#f4baff";
      ctx.shadowBlur = 20;
      ctx.fillStyle = "#f1c7ff";
      ctx.fillRect(-10, -10, 20, 20);
      ctx.shadowBlur = 0;
      ctx.restore();
      ctx.save();
      ctx.fillStyle = "#4b286d";
      ctx.font = "800 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(fact.glyph.length > 3 ? "✦" : fact.glyph, x, y);
      ctx.restore();
    }
  }

  function drawCheckpoints() {
    for (const item of chapter.checkpoints) {
      const x = item.x - camera.x;
      const y = item.y - camera.y;
      const current = checkpoint.id === item.id;
      ctx.save();
      ctx.strokeStyle = current ? "#ffe0ff" : "#c5a6ed";
      ctx.lineWidth = current ? 3 : 2;
      ctx.shadowColor = current ? "#ffb5ef" : "#9f7fe5";
      ctx.shadowBlur = current ? (reducedMotion ? 8 : 15 + Math.sin(gameTime * 4) * 4) : 5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - 54);
      ctx.stroke();
      ctx.fillStyle = current ? "#f5b5f2" : "#a88adb";
      ctx.beginPath();
      ctx.moveTo(x + 1, y - 53);
      ctx.lineTo(x + 27, y - 45);
      ctx.lineTo(x + 1, y - 36);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawExit() {
    const x = chapter.exit.x - camera.x;
    const y = chapter.exit.y - camera.y;
    ctx.save();
    ctx.strokeStyle = "#ffe2ff";
    ctx.lineWidth = 6;
    ctx.shadowColor = "#e7a5ff";
    ctx.shadowBlur = reducedMotion ? 10 : 24 + Math.sin(gameTime * 3) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 22, y + 34);
    ctx.lineTo(x - 22, y - 3);
    ctx.arc(x, y - 3, 22, Math.PI, 0);
    ctx.lineTo(x + 22, y + 34);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlayer() {
    const x = player.x - camera.x + PLAYER_WIDTH / 2;
    const y = player.y - camera.y;
    const stride = player.grounded && !reducedMotion
      ? Math.sin(gameTime * Math.abs(player.vx) * .025) * Math.min(3, Math.abs(player.vx) * .009)
      : 0;
    ctx.save();
    ctx.translate(x, y + PLAYER_HEIGHT / 2);
    ctx.scale(player.facing, 1);
    ctx.scale(1 / player.squash, player.squash);
    ctx.fillStyle = "rgb(27 18 42 / 30%)";
    ctx.beginPath();
    ctx.ellipse(0, 23, 16, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f0b3d5";
    ctx.beginPath();
    ctx.arc(0, -11, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#422d61";
    ctx.beginPath();
    ctx.arc(0, -13, 11, Math.PI, Math.PI * 2);
    ctx.lineTo(10, -10);
    ctx.quadraticCurveTo(3, -18, -6, -11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(4, -10, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#36264d";
    ctx.beginPath();
    ctx.arc(4.5, -10, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9c60f0";
    roundedRect(-11, 0, 22, 18, 7);
    ctx.fill();
    ctx.fillStyle = "#e8c8ff";
    ctx.fillRect(-9, 17, 7, 7 + stride);
    ctx.fillRect(2, 17, 7, 7 - stride);
    ctx.fillStyle = "#36274e";
    ctx.fillRect(-11, 23 + stride, 10, 3);
    ctx.fillRect(0, 23 - stride, 10, 3);
    if (player.invulnerable > 0 && Math.floor(gameTime * 18) % 2 === 0) ctx.globalAlpha = .45;
    ctx.restore();
  }

  function drawWorldObjects() {
    ctx.save();
    for (const platform of chapter.platforms) drawPlatform(platform, platformPosition(platform));
    for (const platform of chapter.movingPlatforms) {
      drawPlatform({ ...platform, kind: "moving" }, platformPosition({ ...platform, kind: "moving" }));
    }
    drawCheckpoints();
    drawSwitches();
    drawBots();
    drawKeepsakes();
    drawExit();
    drawPlayer();
    ctx.restore();
  }

  function drawScene() {
    if (!ctx || !canvasWidth || !canvasHeight) return;
    ctx.setTransform(canvasScale, 0, 0, canvasScale, 0, 0);
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    drawBackground();
    drawWorldObjects();
    drawParticles();
  }

  function resizeCanvas() {
    const rect = ui.wrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    canvasScale = dpr;
    canvasWidth = rect.width;
    canvasHeight = rect.height;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    drawScene();
  }

  function startLoop() {
    if (frameHandle) return;
    lastFrameTime = performance.now();
    frameHandle = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (!frameHandle) return;
    cancelAnimationFrame(frameHandle);
    frameHandle = 0;
  }

  function tick(timestamp) {
    frameHandle = 0;
    if (activeScreen !== "playing" && activeScreen !== "celebrating") return;
    const dt = clamp((timestamp - lastFrameTime) / 1000, 0, .033);
    lastFrameTime = timestamp;

    if (activeScreen === "playing") {
      updateGame(dt);
    } else {
      gameTime += dt;
      celebrationTimer += dt;
      if (!reducedMotion && Math.random() < .72) {
        const colors = ["#f5c5ff", "#ffb8e9", "#c5d5ff", "#fff3c9"];
        particles.push({
          x: camera.x + Math.random() * VIEW_WIDTH,
          y: camera.y + Math.random() * VIEW_HEIGHT * .42,
          vx: (Math.random() - .5) * 90,
          vy: 80 + Math.random() * 100,
          size: 2 + Math.random() * 4,
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 1.8,
          maxLife: 1.8,
          gravity: 25
        });
      }
      updateParticles(dt);
      if (celebrationTimer >= 3.2) {
        updateSummary();
        return;
      }
    }

    drawScene();
    if (activeScreen === "playing" || activeScreen === "celebrating") frameHandle = requestAnimationFrame(tick);
  }

  function playSound(effect) {
    if (muted) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) {
      if (!audioWarningShown) {
        console.warn("Web Audio is not available; Career Quest will continue without sound.");
        audioWarningShown = true;
      }
      return;
    }
    try {
      if (!audioContext) audioContext = new AudioCtor();
      if (audioContext.state === "suspended") {
        audioContext.resume().catch((error) => {
          if (!audioResumeWarningShown) {
            console.warn("Career Quest audio could not resume.", error);
            audioResumeWarningShown = true;
          }
        });
      }
      const notes = {
        jump: [440, 590],
        land: [170],
        switch: [520, 690],
        collect: [660, 880, 990],
        checkpoint: [490, 650],
        chapter: [523, 659, 784, 1047],
        start: [392, 523]
      }[effect] || [440];
      const now = audioContext.currentTime;
      notes.forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const start = now + index * .07;
        oscillator.type = effect === "land" ? "triangle" : "sine";
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(.09, start + .015);
        gain.gain.exponentialRampToValueAtTime(.0001, start + .11);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + .12);
      });
    } catch (error) {
      if (!audioWarningShown) {
        console.warn("Career Quest sound could not be synthesized.", error);
        audioWarningShown = true;
      }
    }
  }

  function setMuted(value) {
    muted = value;
    saveMuteSetting();
    updateHud();
    if (!muted) playSound("start");
  }

  function isNavigationOpen() {
    return document.querySelector(".menu-toggle")?.getAttribute("aria-expanded") === "true";
  }

  function isUiTarget(target) {
    return target instanceof Element && Boolean(target.closest("a, button, input, textarea, select, [role='dialog'], nav"));
  }

  function isGameFocusTarget(target) {
    return target === canvas || target === document.body || target === document.documentElement;
  }

  function onKeyDown(event) {
    if (event.key === "Escape") {
      if (isNavigationOpen() || (event.target instanceof Element && event.target.closest(".site-header"))) return;
      if (activeScreen === "playing") {
        event.preventDefault();
        setScreen("pause");
      } else if (activeScreen === "fact") {
        event.preventDefault();
        setScreen("playing");
      } else if (activeScreen === "pause") {
        event.preventDefault();
        setScreen("playing");
      } else if (activeScreen === "chapters" || activeScreen === "codex" || activeScreen === "chapter-complete" || activeScreen === "summary") {
        event.preventDefault();
        openTitle();
      }
      return;
    }

    if (event.key === "Tab" && activeScreen !== "playing") {
      const panel = ui.screens.find((screen) => screen.dataset.screen === activeScreen);
      if (!panel) return;
      const focusable = [...panel.querySelectorAll("button:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])")];
      if (!focusable.length) {
        event.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!panel.contains(document.activeElement) || (!event.shiftKey && document.activeElement === last)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
      return;
    }

    if (activeScreen !== "playing" || isUiTarget(event.target) || !isGameFocusTarget(event.target)) return;
    const code = event.code;
    const key = event.key;
    const gameControl = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "KeyA", "KeyD", "KeyW"];
    if (gameControl.includes(code)) event.preventDefault();
    if (keys.has(code)) return;
    keys.add(code);
    if (code === "Space" || code === "ArrowUp" || code === "KeyW" || key === " ") queueJump();
  }

  function onKeyUp(event) {
    keys.delete(event.code);
    if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW" || event.key === " ") cutJump();
  }

  function releaseTouch(control, button, event) {
    event.preventDefault();
    if (control !== "jump") touchState[control] = false;
    button.classList.remove("is-pressed");
    if (control === "jump") cutJump();
  }

  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", () => {
    keys.clear();
    touchState.left = false;
    touchState.right = false;
    document.querySelectorAll(".touch-button").forEach((button) => button.classList.remove("is-pressed"));
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && activeScreen === "playing") setScreen("pause");
  });

  document.querySelector("[data-play-button]").addEventListener("click", beginCurrentChapter);
  document.querySelector("[data-open-chapters]").addEventListener("click", openChapterSelect);
  document.querySelector("[data-open-codex]").addEventListener("click", openCodex);
  document.querySelectorAll("[data-back-title]").forEach((button) => button.addEventListener("click", openTitle));
  document.querySelector("[data-pause-button]").addEventListener("click", () => {
    if (activeScreen === "playing") setScreen("pause");
  });
  document.querySelector("[data-mute-button]").addEventListener("click", () => setMuted(!muted));
  document.querySelector("[data-resume]").addEventListener("click", () => setScreen("playing"));
  document.querySelector("[data-fact-continue]").addEventListener("click", () => {
    setScreen("playing");
  });
  document.querySelector("[data-restart-checkpoint]").addEventListener("click", () => {
    resetAtCheckpoint(false);
    setScreen("playing");
  });
  document.querySelector("[data-pause-title]").addEventListener("click", openTitle);
  document.querySelector("[data-next-chapter]").addEventListener("click", () => {
    setCurrentChapter(Math.min(chapterIndex + 1, chapters.length - 1));
    setMessage(`Explore ${chapter.title}.`, true);
    setScreen("playing");
  });
  document.querySelector("[data-play-again]").addEventListener("click", () => {
    delete progress.chapterStates[0];
    progress.completed = false;
    setCurrentChapter(0);
    beginCurrentChapter();
  });
  document.querySelector("[data-summary-codex]").addEventListener("click", openCodex);

  document.querySelectorAll("[data-control]").forEach((button) => {
    const control = button.dataset.control;
    button.addEventListener("pointerdown", (event) => {
      if (activeScreen !== "playing") return;
      event.preventDefault();
      if (control !== "jump") touchState[control] = true;
      button.classList.add("is-pressed");
      if (control === "jump") queueJump();
      button.setPointerCapture(event.pointerId);
      canvas.focus({ preventScroll: true });
    });
    button.addEventListener("pointerup", (event) => releaseTouch(control, button, event));
    button.addEventListener("pointercancel", (event) => releaseTouch(control, button, event));
    button.addEventListener("lostpointercapture", (event) => {
      if (touchState[control]) releaseTouch(control, button, event);
    });
  });

  const resizeObserver = new ResizeObserver(resizeCanvas);
  resizeObserver.observe(ui.wrap);
  window.addEventListener("resize", resizeCanvas);
  window.matchMedia("(resolution: 1dppx)").addEventListener?.("change", resizeCanvas);

  ui.collectTotal.textContent = String(facts.length);
  updateHud();
  setMessage(chapter.subtitle);
  resizeCanvas();
})();
