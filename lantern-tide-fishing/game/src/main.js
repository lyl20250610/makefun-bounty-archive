// Lantern Tide entry point: canvas setup, mouse and keyboard wiring, the
// animation loop, and ?shot= staging for screenshots of the real game.

import {
  createGame, update, drawGame, stageShot,
  pointerMove, pressDown, pressUp, keyDown, keyUp, clickButton,
} from "./game.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const state = createGame();

// Screenshot mode: pose a named scene and hold it (still animated, so the
// frame a screenshot catches is a live render of the game's own code).
const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(state, shot);

let buttons = [];

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function buttonAt(x, y) {
  // Later buttons draw on top, so search in reverse.
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
  }
  return null;
}

canvas.addEventListener("pointermove", (event) => {
  const { x, y } = toGameCoords(event);
  pointerMove(state, x, y);
  canvas.style.cursor = buttonAt(x, y) ? "pointer" : "crosshair";
});

canvas.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  const { x, y } = toGameCoords(event);
  const button = buttonAt(x, y);
  if (button) {
    clickButton(state, button.id);
    return;
  }
  pointerMove(state, x, y);
  pressDown(state);
});

canvas.addEventListener("pointerup", (event) => {
  event.preventDefault();
  pressUp(state);
});

canvas.addEventListener("pointercancel", () => pressUp(state));

window.addEventListener("keydown", (event) => {
  if (event.repeat && event.code === "Space") {
    event.preventDefault();
    return;
  }
  if (keyDown(state, event.code)) event.preventDefault();
});

window.addEventListener("keyup", (event) => keyUp(state, event.code));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(state, dt);
  buttons = drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
