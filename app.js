// Kitty's 2000s LED Aquarium - Game & Web Serial Controller

const NORMAL_FISH_TYPES = [
  { id: "nemo", name: "Clownfish", alt: "Orange and white clownfish (Nemo)", src: "Images/nemo.PNG", sizePct: 20 },
  { id: "bannerfish", name: "Striped Banner", alt: "Black and white striped bannerfish", src: "Images/bannerfish.PNG", sizePct: 20 },
  { id: "yellowfish", name: "Sunny Tang", alt: "Yellow aquarium fish", src: "Images/yellowfish.PNG", sizePct: 14 },
  { id: "pinkfish", name: "Rosy Fin", alt: "Pink aquarium fish", src: "Images/pinkfish.PNG", sizePct: 14 },
  { id: "moorish", name: "Phantom Fin", alt: "Yellow, black, and white Moorish idol fish", src: "Images/moorish%20idol.PNG", sizePct: 32 },
  { id: "dory", name: "Regal Dory", alt: "Blue tang fish (Dory)", src: "Images/dory.PNG", sizePct: 21 },
  { id: "seahorse", name: "Seahorse", alt: "Seahorse", src: "Images/Seahorse.PNG", sizePct: 12 },
  { id: "tetra_blue", name: "Electric Tetra", alt: "Blue neon tetra fish", src: "Images/tetra(blue).PNG", sizePct: 12 },
  { id: "tetra_green", name: "Lime Neon", alt: "Green neon tetra fish", src: "Images/tetra(green).PNG", sizePct: 12 }
];

const RARE_PUFFER = {
  id: "puffer",
  name: "Puffer Fish",
  alt: "Swimming puffer fish",
  rareAlt: "Puffed-up rare puffer fish",
  src: "Images/puffer_fish.PNG",
  rareSrc: "Images/puffer_fish(rare).PNG",
  sizePct: 25
};

const MAX_SWIMMING_FISH = 7;

// Tank swimming bounds (percentages inside #fish-layer glass window)
const TANK_BOUNDS = {
  minX: 2,
  maxX: 98,
  minY: 10,
  maxY: 64
};

// Cat paw vertical travel (percentages) & sensor distance mapping (cm)
const PAW_MIN_TOP_PCT = -32;
const PAW_MAX_TOP_PCT = 32;
const SENSOR_MIN_CM = 3.0;
const SENSOR_MAX_CM = 25.0;
const NO_HAND_TIMEOUT_MS = 6000;

// DOM Elements
const fishLayer = document.getElementById("fish-layer");
const catPawEl = document.getElementById("cat-paw");
const tankViewport = document.getElementById("tank-viewport");
const totalScoreEl = document.getElementById("total-score");
const bestScoreEl = document.getElementById("best-score");
const rareScoreEl = document.getElementById("rare-score");
const scoreBreakdownEl = document.getElementById("score-breakdown");
const statusPillEl = document.getElementById("status-pill");
const distReadoutEl = document.getElementById("dist-readout");
const sensorMessageEl = document.getElementById("sensor-message");
const errorBannerEl = document.getElementById("error-banner");
const connectBtn = document.getElementById("connect-btn");
const resetBtn = document.getElementById("reset-btn");
const demoBtn = document.getElementById("demo-btn");
const rareModalEl = document.getElementById("rare-modal");
const modalRestartBtn = document.getElementById("modal-restart-btn");
const catchLogListEl = document.getElementById("catch-log-list");

// Game State
const BEST_SCORE_KEY = "purrfect_catch_best";
let fishes = [];
let totalCaught = 0;
let bestScore = Number(localStorage.getItem(BEST_SCORE_KEY) || 0) || 0;
let rareCaught = 0;
let speciesCounts = {};
let demoMode = false;
let pawTopPct = PAW_MIN_TOP_PCT;
let targetPawTopPct = PAW_MIN_TOP_PCT;
let isRetracting = false;
let retractUntilMs = 0;
let gamePaused = false;
let nextRareSpawnMs = 0;
let lastFrameMs = performance.now();

// Serial State
let port = null;
let reader = null;
let writer = null;
let serialConnected = false;
let readLoopActive = false;
let lastValidHandMs = 0;
let smoothedCm = null;

function initCounts() {
  speciesCounts = {};
  for (const f of NORMAL_FISH_TYPES) {
    speciesCounts[f.id] = 0;
  }
}

function renderScoreChart() {
  if (totalCaught > bestScore) {
    bestScore = totalCaught;
    try {
      localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
    } catch (_) {}
  }
  totalScoreEl.textContent = String(totalCaught).padStart(4, "0");
  if (bestScoreEl) {
    bestScoreEl.textContent = String(bestScore).padStart(4, "0");
  }
  rareScoreEl.textContent = String(rareCaught);

  scoreBreakdownEl.innerHTML = "";
  for (const f of NORMAL_FISH_TYPES) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="fish-cell">
          <img src="${f.src}" alt="${f.alt}" />
          <span>${f.name}</span>
        </div>
      </td>
      <td>${speciesCounts[f.id] || 0}</td>
    `;
    scoreBreakdownEl.appendChild(tr);
  }
}

function getFishMaxY(fishDef) {
  // Keep taller sprites (like Seahorse, Bannerfish, Moorish Idol) above the bottom rim
  if (fishDef.id === "seahorse") return 50;
  if (fishDef.id === "bannerfish" || fishDef.id === "moorish") return 54;
  return TANK_BOUNDS.maxY;
}

function spawnFish(fishDef, isRare = false, slotIndex = null, totalSlots = 1) {
  const fromLeft = slotIndex !== null ? slotIndex % 2 === 0 : Math.random() < 0.7;
  const maxY = getFishMaxY(fishDef);
  let x;
  let y;

  if (slotIndex !== null) {
    const usableW = Math.max(10, TANK_BOUNDS.maxX - fishDef.sizePct - TANK_BOUNDS.minX);
    const xRatio = (slotIndex + 0.5) / totalSlots;
    x = TANK_BOUNDS.minX + xRatio * usableW;
    const laneH = (maxY - TANK_BOUNDS.minY) / totalSlots;
    y = TANK_BOUNDS.minY + slotIndex * laneH + laneH * 0.25 + Math.random() * (laneH * 0.4);
  } else {
    x = fromLeft ? TANK_BOUNDS.minX : TANK_BOUNDS.maxX - fishDef.sizePct;
    y = TANK_BOUNDS.minY + Math.random() * (maxY - TANK_BOUNDS.minY);
  }

  const speed = (isRare ? 5 : 3.5 + Math.random() * 3.5) * (fromLeft ? 1 : -1);

  const img = document.createElement("img");
  img.src = fishDef.src;
  img.alt = fishDef.alt || fishDef.name;
  img.className = "fish-sprite" + (isRare ? " rare-glow" : "");
  img.style.width = `${fishDef.sizePct}%`;
  img.draggable = false;
  fishLayer.appendChild(img);

  const fish = {
    def: fishDef,
    isRare,
    transformed: false,
    x,
    y,
    vx: speed,
    bobPhase: Math.random() * Math.PI * 2,
    bobSpeed: 0.9 + Math.random() * 0.9,
    bobAmp: 1.2 + Math.random() * 1.2,
    el: img
  };

  fishes.push(fish);
  updateFishElement(fish, 0);
}

function updateFishElement(fish, timeSec) {
  const bobY = Math.sin(timeSec * fish.bobSpeed + fish.bobPhase) * fish.bobAmp;
  const maxY = getFishMaxY(fish.def);
  const clampedY = Math.max(
    TANK_BOUNDS.minY,
    Math.min(maxY, fish.y + bobY)
  );
  const facing = fish.vx >= 0 ? 1 : -1;
  fish.el.style.left = `${fish.x}%`;
  fish.el.style.top = `${clampedY}%`;
  fish.el.style.transform = `scaleX(${facing})`;
}

function populateInitialFish() {
  fishLayer.innerHTML = "";
  fishes = [];
  const shuffled = [...NORMAL_FISH_TYPES].sort(() => Math.random() - 0.5);
  for (let i = 0; i < MAX_SWIMMING_FISH; i++) {
    spawnFish(shuffled[i], false, i, MAX_SWIMMING_FISH);
  }
  scheduleNextRare();
}

function scheduleNextRare() {
  nextRareSpawnMs = performance.now() + 14000 + Math.random() * 8000;
}

function showRareExclamations(xPct, yPct) {
  const offsets = [
    { dx: -8, dy: -8, text: "!!", rot: "-18deg" },
    { dx: 27, dy: -8, text: "!", rot: "14deg" },
    { dx: 28, dy: 24, text: "!!", rot: "20deg" },
    { dx: -7, dy: 24, text: "!", rot: "-14deg" }
  ];
  for (const o of offsets) {
    const bang = document.createElement("div");
    bang.className = "rare-bang";
    bang.textContent = o.text;
    bang.style.left = `${Math.max(1, Math.min(94, xPct + o.dx))}%`;
    bang.style.top = `${Math.max(1, Math.min(90, yPct + o.dy))}%`;
    bang.style.setProperty("--rot", o.rot);
    fishLayer.appendChild(bang);
  }
}

function showCatchPop(xPct, yPct, text) {
  const pop = document.createElement("div");
  pop.className = "catch-pop";
  pop.textContent = text;
  pop.style.left = `${xPct}%`;
  pop.style.top = `${yPct}%`;
  tankViewport.appendChild(pop);
  setTimeout(() => pop.remove(), 900);
}

function triggerPawRetract() {
  isRetracting = true;
  retractUntilMs = performance.now() + 1400;
  targetPawTopPct = PAW_MIN_TOP_PCT;
  catPawEl.classList.add("catching");
  setTimeout(() => catPawEl.classList.remove("catching"), 700);
}

function rectsOverlap(a, b) {
  // Slight inset for fairer, tighter hitbox around sprite artwork
  const padX = a.width * 0.15;
  const padY = a.height * 0.15;
  return !(
    a.right - padX < b.left ||
    a.left + padX > b.right ||
    a.bottom - padY < b.top ||
    a.top + padY > b.bottom
  );
}

function addCatchLog(message, isRare = false) {
  if (!catchLogListEl) return;
  const li = document.createElement("li");
  li.textContent = `> ${message}`;
  if (isRare) li.classList.add("rare-entry");
  catchLogListEl.prepend(li);
  while (catchLogListEl.children.length > 20) {
    catchLogListEl.removeChild(catchLogListEl.lastElementChild);
  }
}

function handleFishCatch(fish, index) {
  triggerPawRetract();

  if (fish.isRare && !fish.transformed) {
    fish.transformed = true;
    fish.vx = 0;
    fish.el.src = RARE_PUFFER.rareSrc;
    fish.el.alt = RARE_PUFFER.rareAlt;
    sendSerialCommand("BUZZ_RARE");

    totalCaught += 1;
    rareCaught += 1;
    renderScoreChart();
    addCatchLog("PURRFECT! Caught Rare Puffer!", true);
    showCatchPop(fish.x, fish.y, "PURRFECT!");
    showRareExclamations(fish.x, fish.y);

    gamePaused = true;
    setTimeout(() => {
      rareModalEl.classList.remove("hidden");
    }, 1500);
    return;
  }

  sendSerialCommand("LED_PULSE");
  totalCaught += 1;
  speciesCounts[fish.def.id] = (speciesCounts[fish.def.id] || 0) + 1;
  renderScoreChart();
  addCatchLog(`Caught ${fish.def.name}! (+1)`);
  showCatchPop(fish.x, fish.y, "+1!");

  fish.el.remove();
  fishes.splice(index, 1);

  setTimeout(() => {
    if (!gamePaused) {
      const activeIds = new Set(fishes.map((f) => f.def.id));
      const available = NORMAL_FISH_TYPES.filter((f) => !activeIds.has(f.id));
      const pool = available.length > 0 ? available : NORMAL_FISH_TYPES;
      const nextFish = pool[Math.floor(Math.random() * pool.length)];
      spawnFish(nextFish, false);
    }
  }, 1200);
}

function stepGame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;
  const timeSec = nowMs / 1000;

  if (!gamePaused) {
    // Spawn rare puffer fish occasionally if none is active
    const hasRare = fishes.some((f) => f.isRare);
    if (!hasRare && nowMs >= nextRareSpawnMs) {
      spawnFish(RARE_PUFFER, true);
      scheduleNextRare();
    }

    // Gentle vertical separation so fish overlap less while swimming
    for (let i = 0; i < fishes.length; i++) {
      for (let j = i + 1; j < fishes.length; j++) {
        const a = fishes[i];
        const b = fishes[j];
        if (Math.abs(a.x - b.x) < 24 && Math.abs(a.y - b.y) < 12) {
          const push = 12 * dt;
          if (a.y <= b.y) {
            a.y = Math.max(TANK_BOUNDS.minY, a.y - push);
            b.y = Math.min(getFishMaxY(b.def), b.y + push);
          } else {
            a.y = Math.min(getFishMaxY(a.def), a.y + push);
            b.y = Math.max(TANK_BOUNDS.minY, b.y - push);
          }
        }
      }
    }

    // Move fish inside background bounds
    for (const fish of fishes) {
      fish.x += fish.vx * dt;
      const rightLimit = TANK_BOUNDS.maxX - fish.def.sizePct;
      if (fish.x <= TANK_BOUNDS.minX) {
        fish.x = TANK_BOUNDS.minX;
        fish.vx = Math.abs(fish.vx);
      } else if (fish.x >= rightLimit) {
        fish.x = rightLimit;
        fish.vx = -Math.abs(fish.vx);
      }
      updateFishElement(fish, timeSec);
    }

    // Update cat paw vertical position smoothly
    if (isRetracting && nowMs >= retractUntilMs) {
      isRetracting = false;
    }
    const desiredTop = isRetracting ? PAW_MIN_TOP_PCT : targetPawTopPct;
    const pawLerp = isRetracting ? 0.012 : 0.03;
    pawTopPct += (desiredTop - pawTopPct) * pawLerp;
    catPawEl.style.top = `${pawTopPct}%`;

    // Check collisions when paw is not retracting and has dipped into tank
    if (!isRetracting && pawTopPct > PAW_MIN_TOP_PCT + 3) {
      const pawRect = catPawEl.getBoundingClientRect();
      for (let i = fishes.length - 1; i >= 0; i--) {
        const fish = fishes[i];
        const fishRect = fish.el.getBoundingClientRect();
        if (rectsOverlap(pawRect, fishRect)) {
          handleFishCatch(fish, i);
          break;
        }
      }
    }

    // Check if sensor has been out of range / no hand for a while
    if (serialConnected && nowMs - lastValidHandMs > NO_HAND_TIMEOUT_MS) {
      setSensorStatus("warn", "No hand detected (out of range)", true);
    }
  }

  requestAnimationFrame(stepGame);
}

function mapDistanceToPawTop(distanceCm) {
  const clamped = Math.max(SENSOR_MIN_CM, Math.min(SENSOR_MAX_CM, distanceCm));
  // Closer hand (3 cm) => deeper down (PAW_MAX_TOP_PCT)
  // Farther hand (25 cm) => top/resting (PAW_MIN_TOP_PCT)
  const ratio = (clamped - SENSOR_MIN_CM) / (SENSOR_MAX_CM - SENSOR_MIN_CM);
  return PAW_MAX_TOP_PCT - ratio * (PAW_MAX_TOP_PCT - PAW_MIN_TOP_PCT);
}

function setSensorStatus(state, message, showError = false) {
  sensorMessageEl.textContent = message;
  statusPillEl.className = `status-pill ${state}`;
  if (state === "online") {
    statusPillEl.textContent = "SENSOR: ONLINE";
  } else if (state === "warn") {
    statusPillEl.textContent = "SENSOR: NO HAND";
  } else {
    statusPillEl.textContent = "SENSOR: OFFLINE";
  }
  errorBannerEl.classList.toggle("hidden", !showError);
}

function handleSerialLine(line) {
  const trimmed = line.trim();
  if (!trimmed.startsWith("DIST:")) return;

  const val = trimmed.slice(5);
  if (val === "OOR") {
    distReadoutEl.textContent = "Out of range";
    if (!isRetracting) {
      targetPawTopPct = PAW_MIN_TOP_PCT;
    }
    return;
  }

  const cm = parseFloat(val);
  if (Number.isNaN(cm) || cm <= 0 || cm > 400) {
    distReadoutEl.textContent = "Invalid";
    return;
  }

  lastValidHandMs = performance.now();
  smoothedCm = smoothedCm === null ? cm : smoothedCm * 0.8 + cm * 0.2;
  distReadoutEl.textContent = `${smoothedCm.toFixed(1)} cm`;
  setSensorStatus("online", "Tracking hand distance!", false);

  if (!isRetracting) {
    targetPawTopPct = mapDistanceToPawTop(smoothedCm);
  }
}

async function sendSerialCommand(cmd) {
  if (!writer || !serialConnected) return;
  try {
    const data = new TextEncoder().encode(cmd + "\n");
    await writer.write(data);
  } catch (err) {
    console.warn("Serial write error:", err);
  }
}

async function connectSerial() {
  if (!("serial" in navigator)) {
    setSensorStatus(
      "offline",
      "Web Serial not supported. Please use Chrome or Edge!",
      true
    );
    return;
  }

  try {
    port = await navigator.serial.requestPort();
    try {
      await port.open({ baudRate: 115200 });
    } catch (openErr) {
      if (openErr.name === "InvalidStateError") {
        await port.close();
        await port.open({ baudRate: 115200 });
      } else {
        throw openErr;
      }
    }

    // Assert DTR without toggling RTS so ESP32-S3 USB CDC streams without resetting
    try {
      await port.setSignals({ dataTerminalReady: true, requestToSend: false });
    } catch (_) {}

    serialConnected = true;
    lastValidHandMs = performance.now();
    writer = port.writable.getWriter();
    connectBtn.textContent = "Connected (ESP32-S3)";
    connectBtn.disabled = true;
    setSensorStatus("online", "Connected! Move hand over sensor.", false);

    readLoopActive = true;
    readSerialLoop();
  } catch (err) {
    setSensorStatus("offline", `Connection failed: ${err.message}`, true);
  }
}

async function readSerialLoop() {
  const decoder = new TextDecoderStream();
  const inputDone = port.readable.pipeTo(decoder.writable);
  reader = decoder.readable.getReader();
  let buffer = "";

  try {
    while (readLoopActive) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) {
        buffer += value;
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || "";
        for (const line of lines) {
          handleSerialLine(line);
        }
      }
    }
  } catch (err) {
    console.warn("Serial read error:", err);
  } finally {
    serialConnected = false;
    connectBtn.disabled = false;
    connectBtn.textContent = "Connect ESP32-S3";
    setSensorStatus("offline", "ESP32-S3 disconnected. Press Reset or reconnect.", true);
    try {
      await inputDone;
    } catch (_) {}
  }
}

function resetGame() {
  gamePaused = false;
  rareModalEl.classList.add("hidden");
  totalCaught = 0;
  rareCaught = 0;
  initCounts();
  renderScoreChart();

  isRetracting = false;
  smoothedCm = null;
  pawTopPct = PAW_MIN_TOP_PCT;
  targetPawTopPct = PAW_MIN_TOP_PCT;
  catPawEl.style.top = `${PAW_MIN_TOP_PCT}%`;
  catPawEl.classList.remove("catching");

  populateInitialFish();
  if (catchLogListEl) {
    catchLogListEl.innerHTML = "<li>&gt; Game reset! Ready to catch...</li>";
  }
  sendSerialCommand("RESET");

  if (serialConnected) {
    lastValidHandMs = performance.now();
    setSensorStatus("online", "Game reset! Move hand over sensor.", false);
  } else {
    errorBannerEl.classList.add("hidden");
  }
}

function toggleDemoMode() {
  demoMode = !demoMode;
  demoBtn.classList.toggle("active", demoMode);
  demoBtn.textContent = demoMode ? "🖱 Demo Mode: ON" : "🖱 Demo Mode: OFF";

  if (demoMode) {
    setSensorStatus("online", "Demo Mode: Move mouse over tank or press Up/Down!", false);
    statusPillEl.textContent = "DEMO: MOUSE/KEYS";
  } else {
    targetPawTopPct = PAW_MIN_TOP_PCT;
    distReadoutEl.textContent = "-- cm";
    if (serialConnected) {
      lastValidHandMs = performance.now();
      setSensorStatus("online", "Connected! Move hand over sensor.", false);
    } else {
      setSensorStatus("offline", 'Click "Connect ESP32-S3" to start!', false);
    }
  }
}

function updateDemoPawFromClientY(clientY) {
  const rect = tankViewport.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
  // Top of tank -> 25 cm (resting), bottom of tank -> 3 cm (deepest)
  const simCm = SENSOR_MAX_CM - ratio * (SENSOR_MAX_CM - SENSOR_MIN_CM);
  distReadoutEl.textContent = `${simCm.toFixed(1)} cm (demo)`;
  targetPawTopPct = mapDistanceToPawTop(simCm);
}

tankViewport.addEventListener("mousemove", (e) => {
  if (!demoMode || isRetracting || gamePaused) return;
  updateDemoPawFromClientY(e.clientY);
});

tankViewport.addEventListener(
  "touchstart",
  (e) => {
    if (!demoMode || isRetracting || gamePaused || !e.touches[0]) return;
    updateDemoPawFromClientY(e.touches[0].clientY);
  },
  { passive: true }
);

tankViewport.addEventListener(
  "touchmove",
  (e) => {
    if (!demoMode || isRetracting || gamePaused || !e.touches[0]) return;
    e.preventDefault();
    updateDemoPawFromClientY(e.touches[0].clientY);
  },
  { passive: false }
);

window.addEventListener("keydown", (e) => {
  if (!demoMode || isRetracting || gamePaused) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const delta = e.key === "ArrowDown" ? 6 : -6;
    targetPawTopPct = Math.max(PAW_MIN_TOP_PCT, Math.min(PAW_MAX_TOP_PCT, targetPawTopPct + delta));
    const ratio = (PAW_MAX_TOP_PCT - targetPawTopPct) / (PAW_MAX_TOP_PCT - PAW_MIN_TOP_PCT);
    const simCm = SENSOR_MIN_CM + ratio * (SENSOR_MAX_CM - SENSOR_MIN_CM);
    distReadoutEl.textContent = `${simCm.toFixed(1)} cm (demo)`;
  }
});

connectBtn.addEventListener("click", connectSerial);
resetBtn.addEventListener("click", resetGame);
demoBtn.addEventListener("click", toggleDemoMode);
modalRestartBtn.addEventListener("click", resetGame);

// Boot
initCounts();
renderScoreChart();
populateInitialFish();
requestAnimationFrame(stepGame);
