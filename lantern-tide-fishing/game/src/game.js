// Lantern Tide gameplay: aim -> charge -> cast -> wait -> bite -> fight -> catch,
// with a day clock, three spots, a shop, a species log and a coin goal.
// Rendering of the harbour lives in scene.js, panels in ui.js; this file owns
// the state machine and everything that moves in the water.

import { SPOTS, SPECIES, GEAR, speciesById } from "./species.js";
import { drawScene, rodTip, WATER_Y, W, H } from "./scene.js";
import { drawFish } from "./fish-art.js";
import { drawUI } from "./ui.js";
import { sfx, unlockAudio, toggleMute } from "./audio.js";

const SAVE_KEY = "lantern-tide-save-v1";
export const CASTS_PER_DAY = 12;

function rand(a, b) { return a + Math.random() * (b - a); }
function pickWeighted(items, weightOf) {
  let total = 0;
  for (const item of items) total += weightOf(item);
  let roll = Math.random() * total;
  for (const item of items) {
    roll -= weightOf(item);
    if (roll <= 0) return item;
  }
  return items[items.length - 1];
}

export function createGame() {
  const state = {
    phase: "title",
    returnPhase: "aim",
    day: 1,
    clock: 17,
    castsLeft: CASTS_PER_DAY,
    coins: 30,
    earnedToday: 0,
    goal: 600,
    catchCount: 0,
    spotIndex: 1, // start on Lantern Pier, the prettiest water
    unlockedDeep: false,
    gear: { rod: 0, reel: 0, line: 0, lantern: 0, bait: 0 },
    log: {},
    dayLog: [],
    aimX: 820,
    power: 0,
    perfectZone: [0.55, 0.75],
    castSwing: 0,
    tension: 0,
    holding: false,
    bobber: null, // {x, y, vx, vy, landed}
    baitDepth: 0,
    castDistance: 0,
    perfectCast: false,
    waitTimer: 0,
    nibbleTimer: 0,
    biteWindow: 0,
    approaching: null, // species drawn swimming to the bait
    fish: null, // hooked fish during the fight
    lastCatch: null,
    message: "",
    subMessage: "",
    toast: null,
    particles: [],
    rings: [],
    ambient: [],
    time: 0,
    reelClickTimer: 0,
  };
  for (let i = 0; i < 8; i++) state.ambient.push(spawnAmbient(state, true));
  loadSave(state);
  return state;
}

function spawnAmbient(state, anywhere = false) {
  const pool = SPECIES.filter((s) => s.rarity <= 3);
  const species = pool[Math.floor(Math.random() * pool.length)];
  const dir = Math.random() < 0.5 ? 1 : -1;
  return {
    species,
    x: anywhere ? rand(360, 1240) : dir > 0 ? 330 : 1270,
    y: rand(WATER_Y + 70, H - 90),
    dir,
    speed: rand(14, 38),
    len: rand(46, 96),
    phase: rand(0, 6.28),
  };
}

function saveGame(state) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      day: state.day, coins: state.coins, goal: state.goal,
      catchCount: state.catchCount, unlockedDeep: state.unlockedDeep,
      gear: state.gear, log: state.log,
    }));
  } catch { /* private mode: the game still plays, it just forgets */ }
}

function loadSave(state) {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const save = JSON.parse(raw);
    Object.assign(state, {
      day: save.day || 1, coins: save.coins ?? 30, goal: save.goal || 300,
      catchCount: save.catchCount || 0, unlockedDeep: !!save.unlockedDeep,
    });
    if (save.gear) state.gear = { ...state.gear, ...save.gear };
    if (save.log) state.log = save.log;
  } catch { /* a corrupt save should never stop the fishing */ }
}

function toast(state, text) {
  state.toast = { text, until: state.time + 2.6 };
}

function spot(state) { return SPOTS[state.spotIndex]; }
function isNight(state) { return state.clock >= 19.5; }

// Which fish is coming for the bait: spot, time of day, cast distance,
// a perfect cast and better bait/lantern all bend the odds toward rarity.
function rollSpecies(state) {
  const here = spot(state);
  const pool = SPECIES.filter((s) =>
    s.spots.includes(here.id) && (s.time === "any" || (s.time === "night") === isNight(state)));
  const distanceBonus = state.castDistance > 34 ? 1.1 : state.castDistance > 24 ? 0.5 : 0;
  const luck = here.rarityBoost + distanceBonus + (state.perfectCast ? 0.9 : 0)
    + state.gear.bait * 0.55 + (isNight(state) ? state.gear.lantern * 0.45 : 0);
  return pickWeighted(pool, (s) => Math.pow(0.42, s.rarity - 1) * Math.pow(1 + luck * 0.55, s.rarity - 1));
}

function rollCatch(state, species) {
  const sizeRoll = Math.pow(Math.random(), 1.4); // big ones are rare
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * sizeRoll;
  const cm = species.cm[0] + (species.cm[1] - species.cm[0]) * sizeRoll;
  const value = Math.round(species.value * (0.65 + sizeRoll * 0.9));
  return { species, kg, cm, value, sizeRoll };
}

function splash(state, x, y, count = 18, spread = 130) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x, y, vx: rand(-spread, spread) * 0.55, vy: rand(-230, -60),
      life: rand(0.35, 0.8), maxLife: 0.8, r: rand(1.6, 3.6),
    });
  }
  state.rings.push({ x, y: WATER_Y + 3, r: 6, alpha: 0.8 });
}

function startAim(state) {
  state.phase = "aim";
  state.bobber = null;
  state.fish = null;
  state.approaching = null;
  state.tension = 0;
  state.message = `Aim over the ${spot(state).name} — hold mouse or SPACE to charge your cast`;
  state.subMessage = "Farther marks hold bigger fish. B shop · L log · 1/2/3 spots";
}

function beginCharge(state) {
  if (state.phase !== "aim" || state.castsLeft <= 0) return;
  state.phase = "charge";
  state.power = 0;
  state.message = "";
  state.subMessage = "";
  // The perfect zone centres on the power that reaches the aim mark.
  const reach = (state.aimX - 380) / 780; // 0 near .. 1 far
  const centre = 0.22 + reach * 0.68;
  const half = 0.075 + state.gear.rod * 0.028;
  state.perfectZone = [Math.max(0.02, centre - half), Math.min(0.98, centre + half)];
}

function releaseCast(state) {
  if (state.phase !== "charge") return;
  const [lo, hi] = state.perfectZone;
  state.perfectCast = state.power >= lo && state.power <= hi;
  const wobble = state.perfectCast ? 0 : rand(-1, 1) * (26 - state.gear.rod * 7);
  const landX = Math.max(430, Math.min(1210, 380 + state.power * 780 + wobble));
  const tip = rodTip(0, 0.4);
  state.bobber = { x: tip.x, y: tip.y, tx: landX, t: 0, landed: false, sx: tip.x, sy: tip.y };
  state.castDistance = 8 + state.power * 38;
  state.castSwing = 1;
  state.phase = "cast";
  sfx.cast();
}

function landBobber(state) {
  const b = state.bobber;
  b.landed = true;
  b.y = WATER_Y + 2;
  state.castsLeft--;
  state.clock = Math.min(23, state.clock + 0.5);
  state.baitDepth = spot(state).depth * rand(0.85, 1.05);
  state.approaching = rollSpecies(state);
  const base = rand(2.6, 5.6) / (spot(state).biteSpeed * (1 + state.gear.bait * 0.22) * (state.perfectCast ? 1.35 : 1));
  state.waitTimer = base;
  state.nibbleTimer = rand(0.9, 1.6);
  state.phase = "wait";
  splash(state, b.x, WATER_Y, state.perfectCast ? 26 : 14);
  sfx.plop();
  state.message = state.perfectCast ? "🎯 Perfect cast! Something big noticed…" : "The bobber settles. Watch for nibbles…";
  state.subMessage = "Small dips are nibbles. Strike only on the ❗";
  if (state.perfectCast) toast(state, "🎯 Perfect cast — rarity up!");
}

function startBite(state) {
  state.phase = "bite";
  state.biteWindow = 0.72 + state.gear.lantern * 0.22;
  state.message = "❗ BITE! Click or tap SPACE!";
  state.subMessage = "";
  splash(state, state.bobber.x, WATER_Y, 22, 160);
  sfx.bite();
}

function hookFish(state) {
  const species = state.approaching;
  const rolled = rollCatch(state, species);
  state.fish = {
    ...rolled,
    distance: state.castDistance,
    startDistance: state.castDistance,
    stamina: 1,
    mood: "steady",
    moodTimer: rand(1.2, 2.2),
    leanDir: 1,
    strain: 0,
    slack: 0,
    depth: state.baitDepth,
    phase: rand(0, 6.28),
  };
  state.phase = "fight";
  state.tension = 0.35;
  state.message = "";
  sfx.hook();
  splash(state, state.bobber.x, WATER_Y, 30, 190);
}

function loseFish(state, why) {
  if (why === "snap") { sfx.snap(); toast(state, "💥 The line snapped! Ease off in the red."); }
  if (why === "escape") { sfx.escape(); toast(state, "🐟 It shook the hook and vanished."); }
  if (why === "missed") { sfx.escape(); toast(state, "Too slow — the bait is gone."); }
  if (why === "scared") { sfx.escape(); toast(state, "You struck at a nibble and scared it off."); }
  state.fish = null;
  state.approaching = null;
  afterCast(state);
}

function landCatch(state) {
  const fish = state.fish;
  const isNew = !state.log[fish.species.id];
  const entry = state.log[fish.species.id] || { count: 0, bestKg: 0 };
  entry.count++;
  entry.bestKg = Math.max(entry.bestKg, fish.kg);
  state.log[fish.species.id] = entry;
  state.coins += fish.value;
  state.earnedToday += fish.value;
  state.catchCount++;
  state.dayLog.push({ name: fish.species.name, kg: fish.kg, value: fish.value, rarity: fish.species.rarity });
  state.lastCatch = { ...fish, isNew };
  state.fish = null;
  state.approaching = null;
  state.phase = "catch";
  sfx.splash();
  sfx.catchJingle(fish.species.rarity);
  setTimeout(() => sfx.coin(), 420);
  saveGame(state);
}

function afterCast(state) {
  if (state.castsLeft <= 0) {
    state.phase = "summary";
    state.bobber = null;
    saveGame(state);
  } else {
    startAim(state);
  }
}

function nextDay(state) {
  state.day++;
  state.clock = 17;
  state.castsLeft = CASTS_PER_DAY;
  state.earnedToday = 0;
  state.dayLog = [];
  state.goal = Math.round(state.goal * 1.35 / 10) * 10;
  saveGame(state);
  startAim(state);
  toast(state, `🌅 Day ${state.day} — goal ${state.goal} coins`);
}

// --- input -----------------------------------------------------------------

export function pointerMove(state, x, y) {
  if (state.phase === "aim" || state.phase === "charge") {
    state.aimX = Math.max(430, Math.min(1210, x));
  }
  void y;
}

export function pressDown(state) {
  unlockAudio();
  if (state.phase === "aim") beginCharge(state);
  else if (state.phase === "wait") loseFish(state, "scared");
  else if (state.phase === "bite") hookFish(state);
  else if (state.phase === "fight") state.holding = true;
}

export function pressUp(state) {
  if (state.phase === "charge") releaseCast(state);
  state.holding = false;
}

export function keyDown(state, code) {
  unlockAudio();
  if (code === "Space") {
    if (!state.holding) pressDown(state);
    state.holding = true;
    return true;
  }
  if (code === "Digit1" || code === "Digit2" || code === "Digit3") {
    selectSpot(state, Number(code.slice(-1)) - 1);
    return true;
  }
  if (code === "KeyB") { togglePanel(state, "shop"); return true; }
  if (code === "KeyL") { togglePanel(state, "log"); return true; }
  if (code === "KeyH") { togglePanel(state, "help"); return true; }
  if (code === "KeyM") { toast(state, toggleMute() ? "🔇 Sound off" : "🔊 Sound on"); return true; }
  if (code === "Escape" && ["shop", "log", "help"].includes(state.phase)) {
    state.phase = state.returnPhase;
    return true;
  }
  if (code === "Enter") {
    if (state.phase === "title") startAim(state);
    else if (state.phase === "catch") afterCast(state);
    else if (state.phase === "summary") nextDay(state);
    return true;
  }
  if (code === "KeyA" || code === "ArrowLeft") state.lean = -1;
  if (code === "KeyD" || code === "ArrowRight") state.lean = 1;
  return false;
}

export function keyUp(state, code) {
  if (code === "Space") {
    state.holding = false;
    if (state.phase === "charge") releaseCast(state);
  }
  if ((code === "KeyA" || code === "ArrowLeft") && state.lean === -1) state.lean = 0;
  if ((code === "KeyD" || code === "ArrowRight") && state.lean === 1) state.lean = 0;
}

function togglePanel(state, panelPhase) {
  if (state.phase === panelPhase) {
    state.phase = state.returnPhase;
  } else if (["aim", "title"].includes(state.phase)) {
    state.returnPhase = state.phase;
    state.phase = panelPhase;
  }
}

function selectSpot(state, index) {
  if (!["aim", "title"].includes(state.phase)) return;
  const target = SPOTS[index];
  if (target.unlock > 0 && !state.unlockedDeep) {
    if (state.coins >= target.unlock) {
      state.coins -= target.unlock;
      state.unlockedDeep = true;
      toast(state, `⚓ Deep Channel mooring rented for ${target.unlock}c`);
      sfx.buy();
      saveGame(state);
    } else {
      toast(state, `🔒 Deep Channel needs ${target.unlock} coins (you have ${state.coins})`);
      sfx.denied();
      return;
    }
  }
  state.spotIndex = index;
  if (state.phase === "aim") startAim(state);
}

export function clickButton(state, id) {
  unlockAudio();
  if (id === "start") startAim(state);
  else if (id === "keep") afterCast(state);
  else if (id === "next-day") nextDay(state);
  else if (id === "close") state.phase = state.returnPhase;
  else if (id === "shop" || id === "log" || id === "help") togglePanel(state, id);
  else if (id.startsWith("spot-")) selectSpot(state, Number(id.slice(5)));
  else if (id.startsWith("buy-")) {
    const gear = GEAR.find((g) => g.id === id.slice(4));
    const level = state.gear[gear.id];
    if (level >= 2) return;
    const price = gear.prices[level + 1];
    if (state.coins < price) {
      toast(state, `🪙 Not enough coins for ${gear.levels[level + 1]} (${price}c)`);
      sfx.denied();
      return;
    }
    state.coins -= price;
    state.gear[gear.id]++;
    toast(state, `✨ ${gear.levels[level + 1]} — ${gear.effect}`);
    sfx.buy();
    saveGame(state);
  }
}

// --- simulation --------------------------------------------------------------

function updateFight(state, dt) {
  const fish = state.fish;
  const strength = fish.species.fight * (0.75 + fish.sizeRoll * 0.6);
  fish.moodTimer -= dt;
  if (fish.moodTimer <= 0) {
    const roll = Math.random();
    if (fish.stamina < 0.3) fish.mood = roll < 0.65 ? "tired" : "steady";
    else if (roll < 0.30) fish.mood = "run";
    else if (roll < 0.52) fish.mood = "thrash";
    else if (roll < 0.66 && fish.stamina < 0.65) fish.mood = "tired";
    else fish.mood = "steady";
    if (fish.mood === "thrash") fish.leanDir = Math.random() < 0.5 ? -1 : 1;
    fish.moodTimer = rand(1.1, 2.4) * (fish.mood === "tired" ? 1.3 : 1);
    if (fish.mood === "run") splash(state, fishScreenX(fish), WATER_Y, 12, 120);
  }
  const moodPush = fish.mood === "run" ? 0.85 : fish.mood === "thrash" ? 0.42 : fish.mood === "tired" ? -0.12 : 0.14;
  if (state.holding) {
    state.tension += dt * (0.34 + strength * 0.30 + moodPush - state.gear.reel * 0.07);
    const reelSpeed = (5.2 + state.gear.reel * 1.5) * (fish.mood === "tired" ? 1.75 : 1)
      * Math.max(0.25, 1.12 - state.tension * 0.55);
    if (state.tension < 0.92) fish.distance -= dt * reelSpeed;
    state.reelClickTimer -= dt;
    if (state.reelClickTimer <= 0) { sfx.reelClick(); state.reelClickTimer = 0.09; }
  } else {
    state.tension -= dt * 0.85;
    if (fish.mood === "run") fish.distance += dt * 3.4 * strength;
    else if (fish.mood === "steady") fish.distance += dt * 0.5;
  }
  if (fish.mood === "thrash" && state.lean) {
    // Leaning the rod against the thrash bleeds tension; with it, adds.
    state.tension += dt * (state.lean === fish.leanDir ? -0.55 : 0.45);
  }
  state.tension = Math.max(0, Math.min(1.05, state.tension));
  fish.distance = Math.min(fish.startDistance + 14, fish.distance);
  // Stamina drains while you work the fish in the green zone.
  if (state.holding && state.tension > 0.18 && state.tension < 0.85) {
    fish.stamina -= dt * (0.055 + state.gear.reel * 0.012) / strength;
  }
  fish.stamina = Math.max(0, fish.stamina);
  // Line strain in the red, escape on a slack line during a run.
  if (state.tension > 0.88) {
    fish.strain += dt;
    if (Math.random() < dt * 2.4) sfx.strain();
    if (fish.strain > 1.05 + state.gear.line * 0.75) return loseFish(state, "snap");
  } else fish.strain = Math.max(0, fish.strain - dt * 1.6);
  if (state.tension < 0.05 && fish.mood === "run") {
    fish.slack += dt;
    if (fish.slack > 1.5) return loseFish(state, "escape");
  } else fish.slack = Math.max(0, fish.slack - dt);
  if (fish.distance <= 1.6) landCatch(state);
}

function fishScreenX(fish) {
  return Math.min(1160, 372 + fish.distance * 17.5);
}

export function update(state, dt) {
  state.time += dt;
  if (state.frozen) {
    // Screenshot staging holds the posed moment; water and fish still move.
    for (const a of state.ambient) { a.x += a.dir * a.speed * dt; a.phase += dt * 5; }
    state.particles = state.particles.filter((p) => {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt;
      return p.life > 0;
    });
    state.rings = state.rings.filter((r) => { r.r += dt * 20; return r.alpha > 0; });
    return;
  }
  state.castSwing = Math.max(0, state.castSwing - dt * 2.2);
  for (const a of state.ambient) {
    a.x += a.dir * a.speed * dt;
    a.phase += dt * 5;
    if (a.x < 320 || a.x > 1290) Object.assign(a, spawnAmbient(state));
  }
  state.particles = state.particles.filter((p) => {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 620 * dt;
    return p.life > 0;
  });
  state.rings = state.rings.filter((r) => {
    r.r += dt * 46;
    r.alpha -= dt * 0.85;
    return r.alpha > 0;
  });

  if (state.phase === "charge") {
    state.power = Math.min(1, state.power + dt * 0.85);
    if (state.power >= 1) releaseCast(state);
  } else if (state.phase === "cast" && state.bobber) {
    const b = state.bobber;
    b.t += dt * 1.55;
    const t = Math.min(1, b.t);
    b.x = b.sx + (b.tx - b.sx) * t;
    b.y = b.sy + (WATER_Y - b.sy) * t - Math.sin(t * Math.PI) * 130;
    if (t >= 1) landBobber(state);
  } else if (state.phase === "wait") {
    state.waitTimer -= dt;
    state.nibbleTimer -= dt;
    if (state.nibbleTimer <= 0 && state.waitTimer > 0.5) {
      state.nibbleTimer = rand(0.8, 1.7);
      state.rings.push({ x: state.bobber.x, y: WATER_Y + 3, r: 4, alpha: 0.65 });
      sfx.nibble();
    }
    if (state.waitTimer <= 0) startBite(state);
  } else if (state.phase === "bite") {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) loseFish(state, "missed");
  } else if (state.phase === "fight" && state.fish) {
    updateFight(state, dt);
  }
}

// --- drawing -----------------------------------------------------------------

function drawLine(ctx, state, targetX, targetY) {
  const tip = rodTip(state.tension, state.castSwing);
  const sag = (1 - Math.min(1, state.tension)) * 46;
  ctx.strokeStyle = state.tension > 0.85 ? "rgba(255,120,90,0.95)" : "rgba(245,240,225,0.85)";
  ctx.lineWidth = state.tension > 0.6 ? 2 : 1.4;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const controlY = Math.min(Math.max(tip.y, targetY) + sag, targetY > WATER_Y ? targetY : WATER_Y - 8);
  ctx.quadraticCurveTo((tip.x + targetX) / 2, controlY, targetX, targetY);
  ctx.stroke();
}

function drawBobber(ctx, x, y, t, biting) {
  const dip = biting ? 7 + Math.sin(t * 26) * 2.5 : Math.sin(t * 2.2 + x) * 2;
  ctx.save();
  ctx.translate(x, y + dip);
  ctx.fillStyle = "#e8e2d2";
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d94f30";
  ctx.beginPath();
  ctx.arc(0, 0, 7, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-1.4, -15, 2.8, 9);
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(0, -16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAimMarker(ctx, state, t) {
  const x = state.aimX;
  ctx.save();
  ctx.strokeStyle = "rgba(255,209,102,0.9)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.ellipse(x, WATER_Y + 4, 44 + Math.sin(t * 3) * 4, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(255,209,102,0.9)";
  ctx.beginPath();
  ctx.moveTo(x, WATER_Y - 26 + Math.sin(t * 3) * 3);
  ctx.lineTo(x - 7, WATER_Y - 40 + Math.sin(t * 3) * 3);
  ctx.lineTo(x + 7, WATER_Y - 40 + Math.sin(t * 3) * 3);
  ctx.closePath();
  ctx.fill();
  const metres = Math.round(8 + ((x - 380) / 780) * 38);
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`${metres} m`, x, WATER_Y - 50 + Math.sin(t * 3) * 3);
  ctx.restore();
}

export function drawGame(ctx, state) {
  const t = state.time;
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, {
    clock: state.clock, spotId: spot(state).id,
    tension: state.tension, castSwing: state.castSwing, catchCount: state.catchCount,
  }, t);

  // Ambient fish drift through the water column.
  for (const a of state.ambient) {
    ctx.globalAlpha = 0.82;
    drawFish(ctx, a.species, a.x, a.y + Math.sin(t + a.phase) * 5, a.len, a.dir, a.phase);
  }
  ctx.globalAlpha = 1;

  if (state.phase === "aim" || state.phase === "charge") drawAimMarker(ctx, state, t);

  const b = state.bobber;
  if (b && ["cast", "wait", "bite"].includes(state.phase)) {
    drawLine(ctx, state, b.x, b.y - 6);
    if (b.landed) {
      // Bait sinking below the bobber, and the fish coming to inspect it.
      const baitY = WATER_Y + 40 + state.baitDepth * (H - WATER_Y - 130);
      ctx.strokeStyle = "rgba(245,240,225,0.5)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y + 4);
      ctx.lineTo(b.x + Math.sin(t * 1.8) * 5, baitY);
      ctx.stroke();
      ctx.fillStyle = "#ffb35c";
      ctx.beginPath();
      ctx.arc(b.x + Math.sin(t * 1.8) * 5, baitY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      if (state.approaching) {
        const approach = state.phase === "bite" ? 1 : Math.max(0, 1 - state.waitTimer / 5);
        const fx = b.x + (1 - approach) * 230;
        const fy = baitY + Math.sin(t * 2.4) * 8 + (1 - approach) * 26;
        const len = 74 + state.approaching.rarity * 13;
        drawFish(ctx, state.approaching, fx, fy, len, -1, t * 6);
      }
    }
    drawBobber(ctx, b.x, b.y, t, state.phase === "bite");
    if (state.phase === "bite") {
      const pulse = 1 + Math.sin(t * 18) * 0.14;
      ctx.save();
      ctx.translate(b.x, WATER_Y - 58);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#8c3b22";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#8c3b22";
      ctx.font = "bold 30px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("!", 0, 1);
      ctx.restore();
    }
  }

  if (state.phase === "fight" && state.fish) {
    const fish = state.fish;
    const fx = fishScreenX(fish);
    const struggle = Math.sin(t * 7 + fish.phase) * (fish.mood === "tired" ? 4 : 13);
    const fy = Math.min(H - 90, WATER_Y + 54 + fish.depth * (H - WATER_Y - 170) + struggle
      - Math.max(0, 1 - fish.distance / 9) * 66);
    const len = 96 + fish.sizeRoll * 96 + fish.species.rarity * 8;
    const dir = fish.mood === "run" ? 1 : -1;
    drawLine(ctx, state, fx + dir * -len * 0.48, fy);
    drawFish(ctx, fish.species, fx, fy, len, dir, t * (fish.mood === "tired" ? 4 : 10) + fish.phase);
    if (fy < WATER_Y + 74 && Math.random() < 0.35) splash(state, fx, WATER_Y, 3, 90);
    if (fish.mood === "thrash") {
      ctx.fillStyle = "#ffd166";
      ctx.font = "bold 34px Georgia, serif";
      ctx.textAlign = "center";
      const arrow = fish.leanDir < 0 ? "◀ A" : "D ▶";
      ctx.fillText(arrow, fx, fy - len * 0.42 - 22 + Math.sin(t * 9) * 4);
    }
  }

  // Rings and splash particles over everything in the water.
  for (const r of state.rings) {
    ctx.strokeStyle = `rgba(220,245,245,${Math.max(0, r.alpha)})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(225,248,250,0.9)";
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  return drawUI(ctx, state, t);
}

// --- screenshot staging --------------------------------------------------------
// ?shot=cover|bite|catch|shop poses the real game in a rich mid-action state
// so screenshots show actual gameplay systems, the way the starter kit does.

export function stageShot(state, name) {
  state.day = 3;
  state.coins = 486;
  state.goal = 540;
  state.catchCount = 23;
  state.unlockedDeep = true;
  state.gear = { rod: 1, reel: 1, line: 1, lantern: 2, bait: 1 };
  state.log = {
    minnow: { count: 5, bestKg: 0.24 }, perch: { count: 4, bestKg: 0.81 },
    dace: { count: 3, bestKg: 0.62 }, tetra: { count: 3, bestKg: 0.44 },
    trout: { count: 2, bestKg: 1.4 }, carp: { count: 2, bestKg: 2.9 },
    catfish: { count: 1, bestKg: 3.8 }, koi: { count: 1, bestKg: 3.6 },
    pike: { count: 1, bestKg: 4.7 }, eel: { count: 1, bestKg: 0.9 },
  };
  state.dayLog = [
    { name: "Reed Perch", kg: 0.8, value: 19, rarity: 1 },
    { name: "Paper Lantern Tetra", kg: 0.4, value: 41, rarity: 2 },
    { name: "Jade Carp", kg: 2.9, value: 83, rarity: 3 },
    { name: "Blossom Trout", kg: 1.4, value: 52, rarity: 2 },
    { name: "Ember Koi", kg: 3.6, value: 196, rarity: 4 },
  ];
  state.earnedToday = 391;
  state.castsLeft = 5;
  state.clock = 19.9;
  state.spotIndex = 1;
  state.time = 12.4;
  state.frozen = true;

  if (name === "cover") {
    // Mid-fight with a big Ember Koi near the surface, line taut.
    state.phase = "fight";
    state.tension = 0.58;
    state.holding = true;
    state.fish = {
      species: speciesById("koi"), kg: 4.2, cm: 71, value: 228, sizeRoll: 0.82,
      distance: 7.5, startDistance: 34, stamina: 0.42, mood: "thrash",
      moodTimer: 9, leanDir: 1, strain: 0, slack: 0, depth: 0.42, phase: 1.2,
    };
    splash(state, fishScreenX(state.fish), WATER_Y, 30, 170);
    state.rings.push({ x: fishScreenX(state.fish), y: WATER_Y + 3, r: 34, alpha: 0.7 });
  } else if (name === "bite") {
    state.phase = "bite";
    state.clock = 18.6;
    state.bobber = { x: 880, y: WATER_Y + 2, landed: true };
    state.baitDepth = 0.72;
    state.approaching = speciesById("tetra");
    state.message = "❗ BITE! Click or tap SPACE!";
    state.subMessage = "";
    splash(state, 880, WATER_Y, 20, 150);
    state.rings.push({ x: 880, y: WATER_Y + 3, r: 26, alpha: 0.75 });
  } else if (name === "catch") {
    state.phase = "catch";
    state.clock = 20.4;
    state.lastCatch = {
      species: speciesById("elder"), kg: 6.84, cm: 98, value: 512, sizeRoll: 0.9, isNew: true,
    };
  } else if (name === "shop") {
    state.phase = "shop";
    state.returnPhase = "aim";
    state.clock = 21.2;
  }
  return state;
}
