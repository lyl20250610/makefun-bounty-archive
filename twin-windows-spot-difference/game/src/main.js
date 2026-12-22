// main.js — Twin Windows in the browser: renders the two panels,
// routes mouse and keyboard clicks into state.js, and keeps the HUD,
// overlays and progress in sync. Scenes paint once into offscreen
// canvases; each frame composites panels, gold rings and effects.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import {
  createRound, applyClick, useHint, tick, remaining, stars,
  emptyProgress, recordWin,
} from './state.js';
import {
  playFound, playMiss, playHint, playTick, playWin, playLose,
  playClick, setMuted, isMuted,
} from './audio.js';

const GAP = 32;
const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
canvas.width = PANEL_W * 2 + GAP;
canvas.height = PANEL_H;

const el = (id) => document.getElementById(id);
const hud = {
  levelName: el('level-name'),
  levelSub: el('level-sub'),
  counter: el('counter'),
  counterLabel: el('counter-label'),
  score: el('score'),
  combo: el('combo'),
  time: el('time'),
  timeBar: el('time-bar'),
  hints: el('hint-count'),
  overlay: el('overlay'),
  overlayCard: el('overlay-card'),
  levels: el('levels'),
  toast: el('toast'),
};

const SAVE_KEY = 'twin-windows-progress-v1';
let progress = emptyProgress();
try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  if (saved && typeof saved.unlocked === 'number') progress = saved;
} catch {
  progress = emptyProgress();
}

let levelIndex = 0;
let round = null;
let panelCanvases = [null, null];
let effects = []; // {kind:'ring'|'miss'|'hint'|'burst', x, y, born, ...}
let mouse = { x: -999, y: -999, panel: -1, inside: false, stillSince: 0 };
let shiftHeld = false;
let cursor = { panel: 0, x: PANEL_W / 2, y: PANEL_H / 2, active: false };
let paused = false;
let overlayOpen = true;
let lastTickSecond = -1;
let toastTimer = 0;

const params = new URLSearchParams(location.search);
const shotMode = params.has('shot');

// ---------------------------------------------------------------------
// Level setup
// ---------------------------------------------------------------------
function renderPanels(level) {
  panelCanvases = [0, 1].map((side) => {
    const c = document.createElement('canvas');
    c.width = PANEL_W;
    c.height = PANEL_H;
    const g = c.getContext('2d');
    const variants = side === 1
      ? new Set(level.diffs.map((d) => d.id))
      : new Set();
    level.paint(g, variants);
    return c;
  });
}

function startLevel(index) {
  levelIndex = Math.max(0, Math.min(index, LEVELS.length - 1));
  const level = LEVELS[levelIndex];
  round = createRound(level);
  effects = [];
  paused = false;
  lastTickSecond = -1;
  renderPanels(level);
  hud.levelName.textContent = `${levelIndex + 1}. ${level.name}`;
  hud.levelSub.textContent = level.subtitle;
  buildLevelDots();
  syncHud();
  hideOverlay();
}

function buildLevelDots() {
  hud.levels.innerHTML = '';
  LEVELS.forEach((level, i) => {
    const btn = document.createElement('button');
    btn.className = 'level-dot';
    const locked = i > progress.unlocked;
    const earned = progress.stars[level.id] ?? 0;
    btn.textContent = locked ? '🔒' : `${i + 1}${earned ? ' ' + '★'.repeat(earned) : ''}`;
    btn.title = locked ? 'Finish the previous scene to unlock' : level.name;
    btn.disabled = locked;
    if (i === levelIndex) btn.classList.add('current');
    btn.addEventListener('click', () => {
      playClick();
      startLevel(i);
    });
    hud.levels.appendChild(btn);
  });
}

function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // Private mode: progress simply does not persist.
  }
}

// ---------------------------------------------------------------------
// HUD
// ---------------------------------------------------------------------
function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function syncHud() {
  if (!round) return;
  const left = remaining(round);
  hud.counter.textContent = String(left);
  hud.counterLabel.textContent = left === 1 ? 'difference left' : 'differences left';
  hud.counter.classList.toggle('urgent', left > 0 && round.timeLeft < 20);
  hud.score.textContent = String(round.score);
  hud.combo.textContent = round.combo > 1 ? `×${round.combo} combo` : '';
  hud.time.textContent = formatTime(round.timeLeft);
  const share = Math.max(0, round.timeLeft / round.timeLimit);
  hud.timeBar.style.width = `${share * 100}%`;
  hud.timeBar.classList.toggle('low', share < 0.18);
  hud.hints.textContent = '💡'.repeat(round.hintsLeft) || '—';
}

function toast(message) {
  hud.toast.textContent = message;
  hud.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => hud.toast.classList.remove('show'), 2600);
}

// ---------------------------------------------------------------------
// Overlays: start, pause, help, win, lose
// ---------------------------------------------------------------------
function showOverlay(html) {
  overlayOpen = true;
  hud.overlayCard.innerHTML = html;
  hud.overlay.classList.add('open');
  hud.overlayCard.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', () => handleAction(btn.dataset.action));
  });
}

function hideOverlay() {
  overlayOpen = false;
  hud.overlay.classList.remove('open');
}

function starRow(count) {
  return `<div class="stars">${'★'.repeat(count)}<span class="dim">${'★'.repeat(3 - count)}</span></div>`;
}

function showStart() {
  showOverlay(`
    <h1>Twin Windows</h1>
    <p class="tagline">Two windows, one street — and a handful of quiet lies.</p>
    <p>Each scene is painted twice. Click every spot where the twins
    disagree before the clock runs out. A wrong click costs
    <b>5 seconds</b>; a hint costs <b>50 points</b>.</p>
    <p class="keys">Mouse to hunt · hold still for the magnifier ·
    arrow keys + Enter work too · <b>H</b> hint · <b>P</b> pause</p>
    <button class="primary" data-action="play">Open the first window</button>
  `);
}

function showHelp() {
  showOverlay(`
    <h2>How to play</h2>
    <p>Find all the differences between the left and right pictures.
    Click either panel — a gold ring marks each find on both sides.</p>
    <ul>
      <li>Finds score 100, plus 25 per combo link.</li>
      <li>A miss costs 30 points and 5 seconds, and breaks the combo.</li>
      <li>Hints (💡, key <b>H</b>) pulse around a remaining difference.</li>
      <li>Hover to magnify. Arrow keys or WASD move the ring,
      <b>Tab</b> switches panels, <b>Enter</b> marks a spot.</li>
      <li>Finish fast and clean for three stars. Six scenes in all.</li>
    </ul>
    <button class="primary" data-action="resume">Back to the hunt</button>
  `);
}

function showWin() {
  const earned = stars(round);
  const isLast = levelIndex === LEVELS.length - 1;
  const foundList = round.diffs
    .map((d) => `<li>${d.label}</li>`)
    .join('');
  showOverlay(`
    <h2>${isLast ? 'Every window matched!' : 'Scene complete!'}</h2>
    ${starRow(earned)}
    <p class="big-score">${round.score} points</p>
    <p>${formatTime(round.timeLeft)} to spare · best combo ×${round.bestCombo}
    · ${round.misses} miss${round.misses === 1 ? '' : 'es'}</p>
    <details><summary>What was different?</summary><ul>${foundList}</ul></details>
    <div class="row">
      <button data-action="replay">Replay</button>
      ${isLast
        ? '<button class="primary" data-action="restart-all">Play from scene 1</button>'
        : '<button class="primary" data-action="next">Next scene →</button>'}
    </div>
  `);
}

function showLose() {
  const left = remaining(round);
  showOverlay(`
    <h2>Out of time</h2>
    <p>${left} difference${left === 1 ? '' : 's'} still hiding in
    ${LEVELS[levelIndex].name}. The twins keep their secrets — this time.</p>
    <p class="big-score">${round.score} points</p>
    <div class="row">
      <button data-action="reveal">Show me the rest</button>
      <button class="primary" data-action="replay">Try again</button>
    </div>
  `);
}

function handleAction(action) {
  playClick();
  if (action === 'play' || action === 'replay') startLevel(levelIndex);
  else if (action === 'next') startLevel(levelIndex + 1);
  else if (action === 'restart-all') startLevel(0);
  else if (action === 'resume') {
    paused = false;
    hideOverlay();
  } else if (action === 'reveal') {
    hideOverlay();
    for (const d of round.diffs) {
      if (!round.found.has(d.id)) {
        effects.push({ kind: 'hint', x: d.x, y: d.y, born: performance.now(), long: true });
      }
    }
    toast('The pulsing rings are the ones that got away.');
  }
}

// ---------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------
function panelPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (event.clientX - rect.left) * scaleX;
  const y = (event.clientY - rect.top) * scaleY;
  if (y < 0 || y > PANEL_H) return null;
  if (x >= 0 && x < PANEL_W) return { panel: 0, x, y };
  if (x >= PANEL_W + GAP && x < PANEL_W * 2 + GAP) {
    return { panel: 1, x: x - PANEL_W - GAP, y };
  }
  return null;
}

function markSpot(x, y) {
  if (!round || round.status !== 'playing' || paused || overlayOpen) return;
  const event = applyClick(round, x, y);
  const now = performance.now();
  if (event.type === 'found' || event.type === 'won') {
    effects.push({ kind: 'ring', x: event.diff.x, y: event.diff.y, born: now });
    effects.push({ kind: 'burst', x: event.diff.x, y: event.diff.y, born: now });
    playFound(event.combo);
    toast(event.diff.label);
    if (event.type === 'won') {
      recordWin(progress, levelIndex, LEVELS[levelIndex].id, round);
      saveProgress();
      buildLevelDots();
      playWin();
      setTimeout(showWin, 650);
    }
  } else if (event.type === 'miss' || event.type === 'lost') {
    effects.push({ kind: 'miss', x, y, born: now });
    playMiss();
    if (event.type === 'lost') {
      playLose();
      setTimeout(showLose, 650);
    }
  }
  syncHud();
}

function askHint() {
  if (!round || paused || overlayOpen) return;
  const diff = useHint(round);
  if (!diff) {
    toast(round.hintsLeft <= 0 ? 'No hints left in this scene.' : 'Nothing left to hint at.');
    return;
  }
  effects.push({ kind: 'hint', x: diff.x, y: diff.y, born: performance.now() });
  playHint();
  syncHud();
}

canvas.addEventListener('pointermove', (event) => {
  const point = panelPoint(event);
  if (point) {
    const moved = Math.hypot(point.x - mouse.x, point.y - mouse.y) > 3
      || point.panel !== mouse.panel;
    mouse = {
      ...point,
      inside: true,
      stillSince: moved ? performance.now() : mouse.stillSince,
    };
    cursor.active = false;
  } else {
    mouse.inside = false;
  }
});
canvas.addEventListener('pointerleave', () => {
  mouse.inside = false;
});
canvas.addEventListener('pointerdown', (event) => {
  const point = panelPoint(event);
  if (point) markSpot(point.x, point.y);
});

document.addEventListener('keyup', (event) => {
  if (event.key === 'Shift') shiftHeld = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Shift') shiftHeld = true;
  const key = event.key.toLowerCase();
  if (key === 'h') askHint();
  else if (key === 'p' || key === 'escape') togglePause();
  else if (key === 'r' && !overlayOpen) startLevel(levelIndex);
  else if (key === 'm') toggleMute();
  else if (key === 'tab') {
    event.preventDefault();
    cursor.panel = 1 - cursor.panel;
    cursor.active = true;
  } else if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) {
    event.preventDefault();
    const step = event.shiftKey ? 4 : 16;
    if (key === 'arrowup' || key === 'w') cursor.y -= step;
    if (key === 'arrowdown' || key === 's') cursor.y += step;
    if (key === 'arrowleft' || key === 'a') cursor.x -= step;
    if (key === 'arrowright' || key === 'd') cursor.x += step;
    cursor.x = Math.max(0, Math.min(PANEL_W, cursor.x));
    cursor.y = Math.max(0, Math.min(PANEL_H, cursor.y));
    cursor.active = true;
  } else if (key === 'enter' || key === ' ') {
    if (cursor.active && !overlayOpen) {
      event.preventDefault();
      markSpot(cursor.x, cursor.y);
    }
  }
});

function togglePause() {
  if (!round || round.status !== 'playing') return;
  if (overlayOpen && !paused) return;
  paused = !paused;
  if (paused) {
    showOverlay(`
      <h2>Paused</h2>
      <p>The twins wait. ${remaining(round)} still hiding,
      ${formatTime(round.timeLeft)} on the clock.</p>
      <div class="row">
        <button data-action="replay">Restart scene</button>
        <button class="primary" data-action="resume">Keep hunting</button>
      </div>
    `);
  } else {
    hideOverlay();
  }
}

function toggleMute() {
  setMuted(!isMuted());
  el('mute-btn').textContent = isMuted() ? '🔇' : '🔊';
  toast(isMuted() ? 'Sound off' : 'Sound on');
}

el('hint-btn').addEventListener('click', askHint);
el('pause-btn').addEventListener('click', togglePause);
el('restart-btn').addEventListener('click', () => startLevel(levelIndex));
el('help-btn').addEventListener('click', () => {
  paused = true;
  showHelp();
});
el('mute-btn').addEventListener('click', toggleMute);

// ---------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------
function panelOffset(panel) {
  return panel === 0 ? 0 : PANEL_W + GAP;
}

function drawFoundRings(now) {
  for (const d of round.diffs) {
    if (!round.found.has(d.id)) continue;
    const ring = effects.find((e) => e.kind === 'ring' && e.x === d.x && e.y === d.y);
    const age = ring ? (now - ring.born) / 1000 : 1;
    const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
    for (const panel of [0, 1]) {
      const x = panelOffset(panel) + d.x;
      // Dark halo under the gold so the ring pops on snow and night alike.
      ctx.beginPath();
      ctx.arc(x, d.y, 26 * pop, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(38,32,54,0.75)';
      ctx.lineWidth = 9;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, d.y, 26 * pop, 0, Math.PI * 2);
      ctx.strokeStyle = '#f5b921';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, d.y, 26 * pop, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Check badge at the ring's shoulder.
      const bx = x + 19 * pop;
      const by = d.y - 19 * pop;
      ctx.beginPath();
      ctx.arc(bx, by, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#3f9e4d';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 4.5, by);
      ctx.lineTo(bx - 1.2, by + 3.6);
      ctx.lineTo(bx + 5, by - 3.8);
      ctx.stroke();
    }
  }
}

function drawEffects(now) {
  effects = effects.filter((e) => {
    const age = (now - e.born) / 1000;
    if (e.kind === 'ring') return age < 1.2;
    if (e.kind === 'miss') return age < 0.7;
    if (e.kind === 'burst') return age < 0.8;
    if (e.kind === 'hint') return age < (e.long ? 8 : 5);
    return false;
  });
  for (const e of effects) {
    const age = (now - e.born) / 1000;
    for (const panel of [0, 1]) {
      const x = panelOffset(panel) + e.x;
      if (e.kind === 'miss') {
        const a = 1 - age / 0.7;
        ctx.strokeStyle = `rgba(217,48,49,${a})`;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        const r = 11;
        ctx.beginPath();
        ctx.moveTo(x - r, e.y - r);
        ctx.lineTo(x + r, e.y + r);
        ctx.moveTo(x + r, e.y - r);
        ctx.lineTo(x - r, e.y + r);
        ctx.stroke();
      } else if (e.kind === 'hint') {
        const pulse = 30 + Math.sin(age * 6) * 7;
        const fade = e.long ? 1 : Math.min(1, (5 - age) / 0.8);
        ctx.beginPath();
        ctx.arc(x, e.y, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(106,168,216,${0.9 * fade})`;
        ctx.lineWidth = 3.5;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (e.kind === 'burst') {
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2 + age * 2;
          const dist = 14 + age * 52;
          ctx.beginPath();
          ctx.arc(x + Math.cos(a) * dist, e.y + Math.sin(a) * dist,
            3.2 * (1 - age / 0.8), 0, Math.PI * 2);
          ctx.fillStyle = i % 2 ? '#f5b921' : '#3f9e4d';
          ctx.fill();
        }
      }
    }
  }
}

// Magnifier: a 2.1x circular lens following the mouse, drawn from the
// panel's own offscreen render so it shows exactly what is there.
function drawMagnifier(now) {
  if (!mouse.inside || paused || overlayOpen || !round || round.status !== 'playing') return;
  // The lens is deliberate: it fades in once the mouse rests (or while
  // Shift is held), so sweeping across a panel stays unobstructed.
  if (!shiftHeld && now - mouse.stillSince < 350) return;
  const radius = 62;
  const zoom = 2.1;
  const cx = panelOffset(mouse.panel) + mouse.x;
  const cy = mouse.y;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  const src = panelCanvases[mouse.panel];
  const half = radius / zoom;
  ctx.drawImage(
    src,
    mouse.x - half, mouse.y - half, half * 2, half * 2,
    cx - radius, cy - radius, radius * 2, radius * 2,
  );
  // Rings stay visible inside the lens.
  for (const d of round.diffs) {
    if (!round.found.has(d.id)) continue;
    ctx.beginPath();
    ctx.arc(
      cx + (d.x - mouse.x) * zoom,
      cy + (d.y - mouse.y) * zoom,
      26 * zoom, 0, Math.PI * 2,
    );
    ctx.strokeStyle = '#f5b921';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(51,49,63,0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245,185,33,0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Crosshair at the exact click point.
  ctx.strokeStyle = 'rgba(51,49,63,0.7)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy);
  ctx.lineTo(cx + 9, cy);
  ctx.moveTo(cx, cy - 9);
  ctx.lineTo(cx, cy + 9);
  ctx.stroke();
  // Ghost ring on the twin panel, at the matching spot.
  const gx = panelOffset(1 - mouse.panel) + mouse.x;
  ctx.beginPath();
  ctx.arc(gx, cy, 16, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245,185,33,0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 4]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(gx, cy, 2.4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(217,48,49,0.9)';
  ctx.fill();
}

function drawCursor() {
  if (!cursor.active || paused || overlayOpen) return;
  const x = panelOffset(cursor.panel) + cursor.x;
  // Double stroke (dark under cream) so the ring reads on any scene.
  for (const [style, width] of [['rgba(38,32,54,0.85)', 5.5], ['#fdf6e9', 2.5]]) {
    ctx.beginPath();
    ctx.arc(x, cursor.y, 18, 0, Math.PI * 2);
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(x, cursor.y, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = '#d93031';
  ctx.fill();
}

function draw(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const panel of [0, 1]) {
    const x = panelOffset(panel);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, 0, PANEL_W, PANEL_H, 14);
    ctx.clip();
    if (panelCanvases[panel]) ctx.drawImage(panelCanvases[panel], x, 0);
    ctx.restore();
    // Window frame: cream bevel inside, gold line, dark outer shadow.
    ctx.beginPath();
    ctx.roundRect(x + 1, 1, PANEL_W - 2, PANEL_H - 2, 13);
    ctx.strokeStyle = 'rgba(253,246,233,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(x, 0, PANEL_W, PANEL_H, 14);
    ctx.strokeStyle = 'rgba(245,185,33,0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Sill label so the twins read at a glance, even shrunk.
    const label = panel === 0 ? 'LEFT' : 'RIGHT';
    ctx.beginPath();
    ctx.roundRect(x + 12, PANEL_H - 34, 62, 22, 11);
    ctx.fillStyle = 'rgba(27,24,48,0.72)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,185,33,0.65)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 43, PANEL_H - 22);
  }
  if (round) {
    drawFoundRings(now);
    drawEffects(now);
    drawMagnifier(now);
    drawCursor();
  }
}

// ---------------------------------------------------------------------
// Main loop
// ---------------------------------------------------------------------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (round && round.status === 'playing' && !paused && !overlayOpen && !shotMode) {
    const result = tick(round, dt);
    const second = Math.ceil(round.timeLeft);
    if (second !== lastTickSecond) {
      lastTickSecond = second;
      if (second <= 10 && second > 0) playTick();
      syncHud();
    }
    if (result === 'lost') {
      playLose();
      showLose();
      syncHud();
    }
  }
  draw(now);
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------------
// Screenshot presets: ?shot=1..4 stages a real mid-game moment (found
// rings, counter, score) so marketing shots show actual gameplay.
// ---------------------------------------------------------------------
const SHOTS = [
  { level: 3, picks: [0, 2, 4, 7], score: 640, combo: 3, timeLeft: 118 },
  { level: 0, picks: [0, 1, 4], score: 375, combo: 2, timeLeft: 96 },
  { level: 4, picks: [0, 4, 5, 7], score: 725, combo: 3, timeLeft: 132 },
  {
    level: 5, picks: [0, 2, 3, 6], score: 700, combo: 3, timeLeft: 141,
    lens: { panel: 1, x: 335, y: 221 },
  },
];

function stageShot(n) {
  const preset = SHOTS[(n - 1) % SHOTS.length];
  progress.unlocked = LEVELS.length - 1;
  startLevel(preset.level);
  const level = LEVELS[preset.level];
  for (const i of preset.picks) round.found.add(level.diffs[i].id);
  round.score = preset.score;
  round.combo = preset.combo;
  round.bestCombo = preset.combo;
  round.timeLeft = preset.timeLeft;
  round.hintsLeft = 2;
  if (preset.lens) {
    // Pin the magnifier (and its ghost ring) for the staged shot.
    mouse = { ...preset.lens, inside: true, stillSince: 0 };
  }
  syncHud();
}

// Boot.
if (shotMode) {
  stageShot(Number(params.get('shot')) || 1);
} else if (params.has('level')) {
  progress.unlocked = LEVELS.length - 1;
  startLevel(Number(params.get('level')) || 0);
} else {
  startLevel(Math.min(progress.unlocked, LEVELS.length - 1));
  showStart();
}
requestAnimationFrame(frame);

// Small handle for automated play-tests.
window.__twin = {
  get round() { return round; },
  get levelIndex() { return levelIndex; },
  startLevel,
  markSpot,
  askHint,
  levels: LEVELS,
};
