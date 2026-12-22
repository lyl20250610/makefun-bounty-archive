// Lantern Tide interface: HUD, spot tabs, tension and power meters, and the
// shop / log / help / catch / summary panels. Drawn on the same canvas as the
// game; every clickable area is returned as a button rect for main.js.

import { SPOTS, SPECIES, GEAR, RARITY_NAMES, RARITY_COLORS } from "./species.js";
import { drawFish } from "./fish-art.js";
import { W, H } from "./scene.js";

const INK = "#f6ead2";
const DIM = "#c8bfa8";
const PANEL = "rgba(16,24,48,0.88)";
const PANEL_EDGE = "rgba(255,205,140,0.45)";
const GOLD = "#ffd166";

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, r = 16) {
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function text(ctx, str, x, y, size = 16, color = INK, align = "left", weight = "") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function clockLabel(clock) {
  const h = Math.floor(clock);
  const m = Math.floor((clock - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function drawTopBar(ctx, state, buttons) {
  panel(ctx, 14, 12, 308, 58, 14);
  text(ctx, "🏮 Lantern Tide", 30, 33, 21, GOLD, "left", "bold");
  text(ctx, `Day ${state.day} · ${clockLabel(state.clock)} · ${state.castsLeft} casts left`, 30, 56, 13.5, DIM);

  // Spot tabs in the centre.
  const tabW = 168, gap = 8, totalW = tabW * 3 + gap * 2, x0 = (W - totalW) / 2;
  SPOTS.forEach((spot, i) => {
    const x = x0 + i * (tabW + gap);
    const active = state.spotIndex === i;
    const locked = spot.unlock > 0 && !state.unlockedDeep;
    roundRect(ctx, x, 12, tabW, 58, 14);
    ctx.fillStyle = active ? "rgba(146,84,32,0.92)" : "rgba(16,24,48,0.82)";
    ctx.fill();
    ctx.strokeStyle = active ? GOLD : PANEL_EDGE;
    ctx.lineWidth = active ? 2.2 : 1.3;
    ctx.stroke();
    text(ctx, `${spot.key}  ${spot.name}`, x + tabW / 2, 32, 15.5, active ? "#fff3d6" : INK, "center", "bold");
    text(ctx, locked ? `🔒 ${spot.unlock} coins to moor` : spot.tab, x + tabW / 2, 54, 11.5, active ? "#ffe0ae" : DIM, "center");
    buttons.push({ id: `spot-${i}`, x, y: 12, w: tabW, h: 58 });
  });

  panel(ctx, W - 322, 12, 308, 58, 14);
  text(ctx, `🪙 ${state.coins}`, W - 306, 33, 20, GOLD, "left", "bold");
  text(ctx, `${state.catchCount} caught · goal ${state.goal}`, W - 306, 56, 12.5, DIM);
  const labels = [["shop", "Shop B"], ["log", "Log L"], ["help", "? H"]];
  labels.forEach(([id, label], i) => {
    const x = W - 196 + i * 62;
    roundRect(ctx, x, 24, 56, 34, 9);
    ctx.fillStyle = "rgba(255,209,102,0.16)";
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    text(ctx, label, x + 28, 42, 13.5, INK, "center", "bold");
    buttons.push({ id, x, y: 24, w: 56, h: 34 });
  });
}

function drawPrompt(ctx, state) {
  if (!state.message) return;
  const w = Math.max(430, state.message.length * 9.4 + 60);
  panel(ctx, (W - w) / 2, H - 64, w, state.subMessage ? 52 : 38, 14);
  text(ctx, state.message, W / 2, H - (state.subMessage ? 48 : 45), 17, INK, "center", "bold");
  if (state.subMessage) text(ctx, state.subMessage, W / 2, H - 27, 13, DIM, "center");
}

function drawPowerMeter(ctx, state) {
  const x = W / 2 - 190, y = H - 128, w = 380, h = 20;
  panel(ctx, x - 14, y - 34, w + 28, 66, 14);
  text(ctx, "CAST POWER — release in the gold to land on your mark", W / 2, y - 18, 12.5, DIM, "center", "bold");
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fill();
  // Perfect zone depends on aim distance; game.js stores it on state.
  const [lo, hi] = state.perfectZone || [0.55, 0.75];
  ctx.fillStyle = "rgba(255,209,102,0.55)";
  ctx.fillRect(x + lo * w, y, (hi - lo) * w, h);
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#6ec3ff");
  grad.addColorStop(0.6, "#8fd694");
  grad.addColorStop(1, "#ff7a59");
  roundRect(ctx, x, y, Math.max(10, state.power * w), h, 10);
  ctx.fillStyle = grad;
  ctx.fill();
}

function drawTensionMeter(ctx, state) {
  const fish = state.fish;
  if (!fish) return;
  const x = W / 2 - 230, y = H - 132, w = 460, h = 22;
  panel(ctx, x - 16, y - 58, w + 32, 112, 16);
  text(ctx, `${fish.species.name} · ${fish.kg.toFixed(1)} kg`, W / 2, y - 42, 17, RARITY_COLORS[fish.species.rarity], "center", "bold");
  const mood = fish.mood === "run" ? "IT RUNS — ease off!" : fish.mood === "thrash" ? "THRASHING — lean with A / D!" : fish.mood === "tired" ? "TIRED — reel now!" : "Steady… hold to reel";
  text(ctx, mood, W / 2, y - 20, 13.5, fish.mood === "run" ? "#ff9a7a" : DIM, "center", "bold");
  // Zones: slack (blue) / sweet (green) / strain (amber) / snap (red).
  const zones = [[0, 0.18, "#4a7ab5"], [0.18, 0.62, "#58b368"], [0.62, 0.85, "#e0a83c"], [0.85, 1, "#d94f30"]];
  for (const [a, b, color] of zones) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.75;
    ctx.fillRect(x + a * w, y, (b - a) * w, h);
  }
  ctx.globalAlpha = 1;
  roundRect(ctx, x, y, w, h, 8);
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Needle.
  const nx = x + Math.max(0, Math.min(1, state.tension)) * w;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(nx, y - 6);
  ctx.lineTo(nx - 7, y - 16);
  ctx.lineTo(nx + 7, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(nx - 1.6, y, 3.2, h);
  // Distance + stamina bars under the meter.
  text(ctx, `line ${Math.max(0, fish.distance).toFixed(0)} m`, x, y + 38, 12.5, DIM, "left");
  roundRect(ctx, x + 74, y + 32, 150, 9, 4);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fill();
  roundRect(ctx, x + 74, y + 32, 150 * Math.max(0, 1 - fish.distance / fish.startDistance), 9, 4);
  ctx.fillStyle = "#6ec3ff";
  ctx.fill();
  text(ctx, "fish stamina", x + 248, y + 38, 12.5, DIM, "left");
  roundRect(ctx, x + 338, y + 32, 122, 9, 4);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fill();
  roundRect(ctx, x + 338, y + 32, 122 * Math.max(0, fish.stamina), 9, 4);
  ctx.fillStyle = "#ff9a7a";
  ctx.fill();
}

function drawDayLogStrip(ctx, state) {
  // A slim running log on the right edge: what the day was worth so far.
  if (state.dayLog.length === 0) return;
  const rows = state.dayLog.slice(-5);
  const x = W - 252, y = 84, w = 238, h = 44 + rows.length * 24;
  panel(ctx, x, y, w, h, 14);
  text(ctx, `Today's catch · ${state.earnedToday}c`, x + 16, y + 22, 14.5, GOLD, "left", "bold");
  rows.forEach((entry, i) => {
    const ry = y + 50 + i * 24;
    ctx.fillStyle = RARITY_COLORS[entry.rarity];
    ctx.beginPath();
    ctx.arc(x + 18, ry, 4.5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, entry.name, x + 32, ry, 13.5, INK);
    text(ctx, `${entry.kg.toFixed(1)}kg · ${entry.value}c`, x + w - 14, ry, 12.5, DIM, "right");
  });
}

function drawGearIcon(ctx, icon, x, y, level) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = GOLD;
  ctx.fillStyle = GOLD;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  if (icon === "rod") {
    ctx.beginPath(); ctx.moveTo(-14, 14); ctx.quadraticCurveTo(2, -6, 16, -16); ctx.stroke();
    ctx.strokeStyle = DIM; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(16, -16); ctx.lineTo(16, 2); ctx.stroke();
    ctx.fillStyle = "#ff7a59"; ctx.beginPath(); ctx.arc(16, 5, 3.4, 0, Math.PI * 2); ctx.fill();
  } else if (icon === "reel") {
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(16, -16); ctx.stroke();
  } else if (icon === "line") {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = -16 + i * 1.35, py = Math.sin(i * 0.55) * 8;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (icon === "lantern") {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    glow.addColorStop(0, "rgba(255,190,100,0.8)");
    glow.addColorStop(1, "rgba(255,190,100,0)");
    ctx.fillStyle = glow; ctx.fillRect(-27, -27, 54, 54);
    ctx.fillStyle = "#ffb35c";
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8c3b22"; ctx.fillRect(-6, -15, 12, 3.4); ctx.fillRect(-6, 12, 12, 3.4);
  } else {
    ctx.beginPath(); ctx.ellipse(0, 4, 14, 7, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, -14, 8, -8); ctx.stroke();
    ctx.fillStyle = "#ff7a59"; ctx.beginPath(); ctx.arc(9, -8, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  void level;
}

function drawShop(ctx, state, buttons) {
  ctx.fillStyle = "rgba(4,8,20,0.55)";
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 430, y = 92, w = 860, h = 536;
  panel(ctx, x, y, w, h, 20);
  text(ctx, "🏮 Night-Market Stall", W / 2, y + 40, 27, GOLD, "center", "bold");
  text(ctx, `You have 🪙 ${state.coins} · earned today ${state.earnedToday}c · goal ${state.goal}c`, W / 2, y + 72, 15, DIM, "center");
  GEAR.forEach((gear, i) => {
    const gy = y + 104 + i * 76;
    const level = state.gear[gear.id];
    const maxed = level >= 2;
    const price = maxed ? null : gear.prices[level + 1];
    roundRect(ctx, x + 28, gy, w - 56, 64, 14);
    ctx.fillStyle = "rgba(255,255,255,0.055)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,205,140,0.25)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    drawGearIcon(ctx, gear.icon, x + 66, gy + 32, level);
    text(ctx, `${gear.name} — ${gear.levels[level]}`, x + 104, gy + 22, 17, INK, "left", "bold");
    text(ctx, maxed ? "Finest the market sells." : `Next: ${gear.levels[level + 1]} · ${gear.effect}`, x + 104, gy + 45, 13.5, DIM);
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p <= level ? GOLD : "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.arc(x + w - 236 + p * 22, gy + 32, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    const bx = x + w - 168, bw = 128;
    roundRect(ctx, bx, gy + 13, bw, 38, 10);
    const afford = !maxed && state.coins >= price;
    ctx.fillStyle = maxed ? "rgba(255,255,255,0.10)" : afford ? "rgba(255,209,102,0.9)" : "rgba(255,255,255,0.14)";
    ctx.fill();
    text(ctx, maxed ? "MAX" : `Buy · ${price}c`, bx + bw / 2, gy + 32, 15, maxed || !afford ? DIM : "#3a2408", "center", "bold");
    if (!maxed) buttons.push({ id: `buy-${gear.id}`, x: bx, y: gy + 13, w: bw, h: 38 });
  });
  text(ctx, "Press B or Esc to return to the water", W / 2, y + h - 24, 13.5, DIM, "center");
  buttons.push({ id: "close", x: x + w - 52, y: y + 16, w: 38, h: 38 });
  text(ctx, "✕", x + w - 33, y + 36, 18, DIM, "center", "bold");
}

function drawLog(ctx, state, buttons, t) {
  ctx.fillStyle = "rgba(4,8,20,0.55)";
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 460, y = 84, w = 920, h = 552;
  panel(ctx, x, y, w, h, 20);
  const found = SPECIES.filter((s) => state.log[s.id]?.count > 0).length;
  text(ctx, "🎣 Harbour Log", W / 2, y + 38, 27, GOLD, "center", "bold");
  text(ctx, `${found} of ${SPECIES.length} species · ${state.catchCount} fish all-time · today ${state.earnedToday}c of ${state.goal}c goal`, W / 2, y + 68, 15, DIM, "center");
  SPECIES.forEach((sp, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const cx = x + 26 + col * 220, cy = y + 92 + row * 142;
    const entry = state.log[sp.id];
    roundRect(ctx, cx, cy, 206, 128, 14);
    ctx.fillStyle = entry ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)";
    ctx.fill();
    ctx.strokeStyle = entry ? RARITY_COLORS[sp.rarity] : "rgba(255,205,140,0.18)";
    ctx.lineWidth = entry ? 1.8 : 1.1;
    ctx.stroke();
    drawFish(ctx, sp, cx + 103, cy + 42, 118, 1, t * 3 + i, !entry);
    if (entry) {
      text(ctx, sp.name, cx + 103, cy + 82, 14.5, RARITY_COLORS[sp.rarity], "center", "bold");
      text(ctx, `${"★".repeat(sp.rarity)} · ×${entry.count} · best ${entry.bestKg.toFixed(1)} kg`, cx + 103, cy + 103, 12, DIM, "center");
    } else {
      text(ctx, "???", cx + 103, cy + 82, 15, DIM, "center", "bold");
      const where = sp.spots.map((id) => SPOTS.find((s) => s.id === id).name).join(" / ");
      text(ctx, `${where} · ${sp.time}`, cx + 103, cy + 103, 11.5, DIM, "center");
    }
  });
  text(ctx, "Press L or Esc to return to the water", W / 2, y + h - 22, 13.5, DIM, "center");
  buttons.push({ id: "close", x: x + w - 52, y: y + 16, w: 38, h: 38 });
  text(ctx, "✕", x + w - 33, y + 36, 18, DIM, "center", "bold");
}

function drawHelp(ctx, state, buttons) {
  ctx.fillStyle = "rgba(4,8,20,0.55)";
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 380, y = 110, w = 760, h = 500;
  panel(ctx, x, y, w, h, 20);
  text(ctx, "How to fish Lantern Tide", W / 2, y + 42, 26, GOLD, "center", "bold");
  const lines = [
    ["1 · Aim", "Move the mouse over the water to place your mark."],
    ["2 · Cast", "Hold mouse or SPACE to charge, release in the gold zone."],
    ["3 · Watch", "Fish circle the bait. Small dips are nibbles — wait."],
    ["4 · Hook", "When ❗ bursts over the bobber, click or tap SPACE fast."],
    ["5 · Fight", "Hold to reel, release to ease. Keep tension in the green."],
    ["", "A run means let go. Thrashing means lean with A / D."],
    ["Spots", "Keys 1 / 2 / 3: shallows, pier, deep channel."],
    ["Market", "B opens the stall, L the harbour log, M mutes."],
    ["The day", "12 casts from 17:00. Beat the coin goal before 23:00,"],
    ["", "then buy gear and chase rarer fish tomorrow."],
  ];
  lines.forEach(([head, body], i) => {
    const ly = y + 96 + i * 38;
    if (head) text(ctx, head, x + 56, ly, 16, GOLD, "left", "bold");
    text(ctx, body, x + 168, ly, 16, INK);
  });
  text(ctx, "Press H or Esc to return", W / 2, y + h - 28, 13.5, DIM, "center");
  buttons.push({ id: "close", x: x + w - 52, y: y + 16, w: 38, h: 38 });
  text(ctx, "✕", x + w - 33, y + 36, 18, DIM, "center", "bold");
  void state;
}

function drawCatchCard(ctx, state, buttons, t) {
  const c = state.lastCatch;
  if (!c) return;
  const x = W / 2 - 300, y = 128, w = 600, h = 430;
  ctx.fillStyle = "rgba(4,8,20,0.42)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, x, y, w, h, 22);
  ctx.strokeStyle = RARITY_COLORS[c.species.rarity];
  ctx.lineWidth = 2.6;
  roundRect(ctx, x, y, w, h, 22);
  ctx.stroke();
  text(ctx, c.isNew ? "✨ NEW SPECIES! ✨" : "🎣 CAUGHT!", W / 2, y + 40, 24, GOLD, "center", "bold");
  // A little tank of water for the portrait.
  const tank = ctx.createLinearGradient(0, y + 66, 0, y + 226);
  tank.addColorStop(0, "#1d5f78");
  tank.addColorStop(1, "#0d3550");
  roundRect(ctx, x + 60, y + 66, w - 120, 160, 16);
  ctx.fillStyle = tank;
  ctx.fill();
  ctx.save();
  roundRect(ctx, x + 60, y + 66, w - 120, 160, 16);
  ctx.clip();
  drawFish(ctx, c.species, W / 2, y + 146, c.species.shape === "round" ? 228 : c.species.shape === "long" ? 320 : 282, 1, t * 4);
  ctx.restore();
  text(ctx, c.species.name, W / 2, y + 258, 30, RARITY_COLORS[c.species.rarity], "center", "bold");
  text(ctx, `${"★".repeat(c.species.rarity)} ${RARITY_NAMES[c.species.rarity]} · ${c.kg.toFixed(2)} kg · ${c.cm.toFixed(0)} cm`, W / 2, y + 290, 16.5, INK, "center");
  text(ctx, `“${c.species.blurb}”`, W / 2, y + 318, 14.5, DIM, "center");
  text(ctx, `Sold at the night market for 🪙 ${c.value}   ·   today ${state.earnedToday}c / ${state.goal}c   ·   ${state.castsLeft} casts left`, W / 2, y + 350, 15, GOLD, "center", "bold");
  const bx = W / 2 - 110, by = y + h - 58;
  roundRect(ctx, bx, by, 220, 42, 12);
  ctx.fillStyle = "rgba(255,209,102,0.92)";
  ctx.fill();
  text(ctx, state.castsLeft > 0 ? "Cast again →" : "See the day →", W / 2, by + 21, 16.5, "#3a2408", "center", "bold");
  buttons.push({ id: "keep", x: bx, y: by, w: 220, h: 42 });
}

function drawTitle(ctx, state, buttons, t) {
  ctx.fillStyle = "rgba(4,8,20,0.34)";
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 360, y = 120, w = 720, h = 452;
  panel(ctx, x, y, w, h, 24);
  text(ctx, "🏮 LANTERN TIDE 🏮", W / 2, y + 62, 44, GOLD, "center", "bold");
  text(ctx, "One harbour, twelve fish, and a night market that pays in coin.", W / 2, y + 104, 16.5, INK, "center");
  text(ctx, "Aim with the mouse · hold to charge the cast · hook on the ❗", W / 2, y + 140, 15, DIM, "center");
  text(ctx, "Then read the fish: reel the tired, ease off the runners,", W / 2, y + 166, 15, DIM, "center");
  text(ctx, "lean against the thrash — and keep the line out of the red.", W / 2, y + 192, 15, DIM, "center");
  // Three of the harbour's fish parade across the card.
  const parade = ["koi", "tetra", "elder"].map((id) => SPECIES.find((s) => s.id === id));
  parade.forEach((sp, i) => {
    drawFish(ctx, sp, W / 2 - 200 + i * 200, y + 258 + Math.sin(t * 2 + i * 2) * 6, 150, 1, t * 4 + i * 2);
  });
  text(ctx, `Day ${state.day} goal: earn ${state.goal} coins in 12 casts before the lanterns go out.`, W / 2, y + 330, 15.5, INK, "center", "bold");
  const bx = W / 2 - 130, by = y + h - 76;
  roundRect(ctx, bx, by, 260, 50, 14);
  ctx.fillStyle = "rgba(255,209,102,0.95)";
  ctx.fill();
  text(ctx, "🎣 Start fishing", W / 2, by + 25, 19, "#3a2408", "center", "bold");
  buttons.push({ id: "start", x: bx, y: by, w: 260, h: 50 });
}

function drawSummary(ctx, state, buttons) {
  ctx.fillStyle = "rgba(4,8,20,0.55)";
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 340, y = 104, w = 680, h = 512;
  panel(ctx, x, y, w, h, 22);
  const won = state.earnedToday >= state.goal;
  text(ctx, won ? "🏮 The festival lantern is lit!" : "🌙 The lanterns go out…", W / 2, y + 48, 28, GOLD, "center", "bold");
  text(ctx, `Day ${state.day}: ${state.dayLog.length} fish · earned ${state.earnedToday}c · goal ${state.goal}c`, W / 2, y + 86, 16.5, INK, "center");
  const rows = [...state.dayLog].sort((a, b) => b.value - a.value).slice(0, 7);
  if (rows.length === 0) text(ctx, "An empty bucket. The fish send their regards.", W / 2, y + 150, 16, DIM, "center");
  rows.forEach((entry, i) => {
    const ry = y + 132 + i * 36;
    ctx.fillStyle = RARITY_COLORS[entry.rarity];
    ctx.beginPath();
    ctx.arc(x + 90, ry, 5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, entry.name, x + 112, ry, 16, INK);
    text(ctx, `${entry.kg.toFixed(2)} kg`, x + w - 190, ry, 15, DIM, "right");
    text(ctx, `${entry.value}c`, x + w - 90, ry, 16, GOLD, "right", "bold");
  });
  text(ctx, won ? "Tomorrow the goal rises — and rarer fish stir after dark." : "Spend what you earned at the stall (B), then try again.", W / 2, y + h - 104, 15, DIM, "center");
  const bx = W / 2 - 130, by = y + h - 72;
  roundRect(ctx, bx, by, 260, 48, 14);
  ctx.fillStyle = "rgba(255,209,102,0.95)";
  ctx.fill();
  text(ctx, `Start day ${state.day + 1} →`, W / 2, by + 24, 18, "#3a2408", "center", "bold");
  buttons.push({ id: "next-day", x: bx, y: by, w: 260, h: 48 });
}

// Draw all interface layers for the current phase; returns clickable rects.
export function drawUI(ctx, state, t) {
  const buttons = [];
  if (state.phase !== "title") drawTopBar(ctx, state, buttons);
  if (["aim", "charge", "cast", "wait", "bite", "fight"].includes(state.phase)) drawDayLogStrip(ctx, state);
  if (state.phase === "charge") drawPowerMeter(ctx, state);
  if (state.phase === "fight") drawTensionMeter(ctx, state);
  if (["aim", "wait", "bite"].includes(state.phase)) drawPrompt(ctx, state);
  if (state.phase === "title") drawTitle(ctx, state, buttons, t);
  if (state.phase === "shop") drawShop(ctx, state, buttons);
  if (state.phase === "log") drawLog(ctx, state, buttons, t);
  if (state.phase === "help") drawHelp(ctx, state, buttons);
  if (state.phase === "catch") drawCatchCard(ctx, state, buttons, t);
  if (state.phase === "summary") drawSummary(ctx, state, buttons);
  if (state.toast && state.toast.until > t) {
    const w = state.toast.text.length * 9 + 56;
    panel(ctx, (W - w) / 2, 86, w, 42, 13);
    text(ctx, state.toast.text, W / 2, 108, 16, GOLD, "center", "bold");
  }
  return buttons;
}
