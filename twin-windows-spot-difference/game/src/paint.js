// paint.js — storybook drawing primitives shared by every scene.
// Each helper paints one small thing (a cat, a lamp, a cloud) at a
// position, so scenes.js reads like a stage direction list and every
// difference is a single parameter flipped between the two panels.

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// Vertical gradient sky filling the whole 560x420 panel.
export function sky(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 560, 420);
}

// Soft ground shadow under a standing object.
export function shadow(ctx, x, y, rx) {
  ellipse(ctx, x, y, rx, rx * 0.22, 'rgba(40,30,60,0.18)');
}

export function sun(ctx, x, y, r, rays = true) {
  if (rays) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(255,196,64,0.55)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r + 5), Math.sin(a) * (r + 5));
      ctx.lineTo(Math.cos(a) * (r + 15), Math.sin(a) * (r + 15));
      ctx.stroke();
    }
    ctx.restore();
  }
  circle(ctx, x, y, r + 7, 'rgba(255,214,90,0.35)');
  circle(ctx, x, y, r, '#ffd65a');
  circle(ctx, x - r * 0.3, y - r * 0.3, r * 0.55, '#ffe79a');
}

// Crescent moon; flip mirrors which side is lit. The shadow disc is
// painted in the local sky colour, so pass the colour behind the moon.
export function moonOn(ctx, x, y, r, skyColour, flip = false) {
  circle(ctx, x, y, r + 7, 'rgba(246,239,206,0.16)');
  circle(ctx, x, y, r, '#f6efce');
  circle(ctx, x - r * 0.35, y + r * 0.3, r * 0.16, '#e3d9ae');
  circle(ctx, x + r * 0.1, y - r * 0.45, r * 0.12, '#e3d9ae');
  circle(ctx, x + (flip ? -r * 0.52 : r * 0.52), y - r * 0.28, r * 0.84, skyColour);
}

export function cloud(ctx, x, y, s, fill = 'rgba(255,255,255,0.92)') {
  ellipse(ctx, x, y, 34 * s, 15 * s, fill);
  ellipse(ctx, x - 22 * s, y + 4 * s, 22 * s, 11 * s, fill);
  ellipse(ctx, x + 24 * s, y + 4 * s, 24 * s, 12 * s, fill);
  ellipse(ctx, x + 2 * s, y - 9 * s, 22 * s, 13 * s, fill);
}

// A distant gull: two arcs. flip mirrors the wingbeat.
export function bird(ctx, x, y, s, colour = '#3c4a63', flip = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-8, 0, 8, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8, 0, 8, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
  ctx.restore();
}

export function star(ctx, x, y, r, fill = '#fff6cf') {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.38;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

// Deterministic scatter of tiny stars (seeded, so both panels match).
export function starField(ctx, seed, count, colour = 'rgba(255,246,207,0.85)') {
  let s = seed;
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = 0; i < count; i++) {
    const x = rand() * 560;
    const y = rand() * 240;
    const r = 0.8 + rand() * 1.7;
    circle(ctx, x, y, r, colour);
  }
}

export function tree(ctx, x, y, s, leaf = '#4e9a51', trunk = '#7a5230') {
  rect(ctx, x - 5 * s, y - 52 * s, 10 * s, 52 * s, trunk);
  circle(ctx, x, y - 78 * s, 34 * s, leaf);
  circle(ctx, x - 26 * s, y - 58 * s, 24 * s, leaf);
  circle(ctx, x + 26 * s, y - 58 * s, 24 * s, leaf);
  circle(ctx, x - 12 * s, y - 88 * s, 18 * s, 'rgba(255,255,255,0.14)');
}

export function pine(ctx, x, y, s, colour = '#2e6b5e', snow = false) {
  rect(ctx, x - 4 * s, y - 16 * s, 8 * s, 16 * s, '#6b4630');
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 11) * s;
    const top = y - (96 - i * 26) * s;
    tri(ctx, x - w / 2, top + 34 * s, x + w / 2, top + 34 * s, x, top, colour);
    if (snow) {
      tri(ctx, x - w / 4, top + 17 * s, x + w / 4, top + 17 * s, x, top, 'rgba(255,255,255,0.75)');
    }
  }
}

export function bush(ctx, x, y, s, colour = '#5da85f') {
  circle(ctx, x, y, 18 * s, colour);
  circle(ctx, x - 16 * s, y + 4 * s, 13 * s, colour);
  circle(ctx, x + 16 * s, y + 4 * s, 13 * s, colour);
}

export function flower(ctx, x, y, petal, centre = '#ffd65a', s = 1) {
  line(ctx, x, y, x, y - 14 * s, '#3f7d44', 2);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 5 * s, y - 16 * s + Math.sin(a) * 5 * s, 4.2 * s, petal);
  }
  circle(ctx, x, y - 16 * s, 3.2 * s, centre);
}

// A sitting cat in profile. flip faces it the other way; eyesOpen
// toggles between watching you and napping.
export function cat(ctx, x, y, s, fur, flip = false, eyesOpen = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  // tail curled around the base
  ctx.strokeStyle = fur;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-4, -4, 15, Math.PI * 0.15, Math.PI * 1.05);
  ctx.stroke();
  ellipse(ctx, 0, -13, 14, 15, fur); // body
  circle(ctx, 7, -32, 10.5, fur); // head
  tri(ctx, -1, -40, 3, -50, 7, -41, fur); // ears
  tri(ctx, 9, -41, 14, -50, 16, -39, fur);
  ellipse(ctx, 10, -3, 9, 4, fur); // front paws
  if (eyesOpen) {
    circle(ctx, 12, -33, 1.8, '#26303f');
  } else {
    line(ctx, 9, -33, 15, -33, '#26303f', 1.8);
  }
  circle(ctx, 17, -29, 1.6, '#e88ca0'); // nose
  ctx.restore();
}

export function lampPost(ctx, x, y, s, lit = true) {
  rect(ctx, x - 2.5 * s, y - 78 * s, 5 * s, 78 * s, '#33415c');
  rect(ctx, x - 9 * s, y - 4 * s, 18 * s, 5 * s, '#33415c');
  if (lit) circle(ctx, x, y - 88 * s, 17 * s, 'rgba(255,214,90,0.30)');
  tri(ctx, x - 11 * s, y - 96 * s, x + 11 * s, y - 96 * s, x, y - 108 * s, '#33415c');
  rr(ctx, x - 8 * s, y - 96 * s, 16 * s, 17 * s, 3 * s);
  ctx.fillStyle = lit ? '#ffe79a' : '#9fb2c8';
  ctx.fill();
  line(ctx, x, y - 96 * s, x, y - 79 * s, '#33415c', 2 * s);
}

// Window with frame, cross bars and optional warm light / curtains.
export function windowPane(ctx, x, y, w, h, lit = true, curtain = null) {
  rr(ctx, x - 3, y - 3, w + 6, h + 6, 4);
  ctx.fillStyle = '#fdf6e9';
  ctx.fill();
  rect(ctx, x, y, w, h, lit ? '#ffd98a' : '#a8c6dd');
  if (curtain) {
    rect(ctx, x, y, w * 0.32, h, curtain);
    rect(ctx, x + w * 0.68, y, w * 0.32, h, curtain);
  }
  line(ctx, x + w / 2, y, x + w / 2, y + h, '#fdf6e9', 3);
  line(ctx, x, y + h / 2, x + w, y + h / 2, '#fdf6e9', 3);
}

// Striped shop awning with a scalloped hem.
export function awning(ctx, x, y, w, colourA, colourB) {
  const stripes = 8;
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? colourA : colourB;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y);
    ctx.lineTo(x + (i + 1) * sw + 4, y + 20);
    ctx.lineTo(x + i * sw + 4, y + 20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + i * sw + sw / 2 + 4, y + 20, sw / 2, 0, Math.PI);
    ctx.fill();
  }
}

// Hanging shop sign with a word on it.
export function signBoard(ctx, x, y, w, text, board = '#7a5230', ink = '#fdf6e9') {
  line(ctx, x + 8, y - 12, x + 8, y, '#54402c', 2.5);
  line(ctx, x + w - 8, y - 12, x + w - 8, y, '#54402c', 2.5);
  rr(ctx, x, y, w, 26, 5);
  ctx.fillStyle = board;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 14);
}

// String of round lanterns sagging between two points; colours cycle
// through the palette, and `swapAt` recolours one bulb.
export function lanternString(ctx, x1, y1, x2, y2, palette, swapAt = -1, swapColour = '#ffffff') {
  const n = 9;
  ctx.strokeStyle = 'rgba(30,26,48,0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 26;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 26;
    const colour = i === swapAt ? swapColour : palette[i % palette.length];
    circle(ctx, x, y + 9, 10, 'rgba(255,220,130,0.22)');
    ellipse(ctx, x, y + 9, 7.5, 9, colour);
    rect(ctx, x - 3, y - 1, 6, 3, '#54402c');
    line(ctx, x, y + 18, x, y + 24, '#e8b84b', 2);
  }
}

export function balloon(ctx, x, y, s, colour) {
  ellipse(ctx, x, y, 15 * s, 18 * s, colour);
  ellipse(ctx, x - 5 * s, y - 6 * s, 5 * s, 8 * s, 'rgba(255,255,255,0.4)');
  tri(ctx, x - 3 * s, y + 18 * s, x + 3 * s, y + 18 * s, x, y + 23 * s, colour);
  ctx.strokeStyle = 'rgba(60,60,80,0.6)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y + 23 * s);
  ctx.quadraticCurveTo(x + 8 * s, y + 40 * s, x - 2 * s, y + 58 * s);
  ctx.stroke();
}

export function butterfly(ctx, x, y, s, wing) {
  ellipse(ctx, x - 8 * s, y - 4 * s, 8 * s, 5.5 * s, wing);
  ellipse(ctx, x + 8 * s, y - 4 * s, 8 * s, 5.5 * s, wing);
  ellipse(ctx, x - 6 * s, y + 4 * s, 6 * s, 4.5 * s, wing);
  ellipse(ctx, x + 6 * s, y + 4 * s, 6 * s, 4.5 * s, wing);
  ellipse(ctx, x, y, 2.2 * s, 7 * s, '#3c3348');
  line(ctx, x, y - 6 * s, x - 5 * s, y - 12 * s, '#3c3348', 1.4);
  line(ctx, x, y - 6 * s, x + 5 * s, y - 12 * s, '#3c3348', 1.4);
}

// Clay flower pot with a leafy plant; blooms add coloured dots.
export function pottedPlant(ctx, x, y, s, pot = '#c96f4a', leaf = '#4e9a51', blooms = null) {
  tri(ctx, x - 13 * s, y - 20 * s, x + 13 * s, y - 20 * s, x + 9 * s, y, pot);
  tri(ctx, x - 13 * s, y - 20 * s, x - 9 * s, y, x + 9 * s, y, pot);
  rect(ctx, x - 15 * s, y - 26 * s, 30 * s, 7 * s, pot);
  for (let i = -2; i <= 2; i++) {
    ellipse(ctx, x + i * 8 * s, y - 36 * s - (2 - Math.abs(i)) * 5 * s, 7 * s, 11 * s, leaf);
  }
  if (blooms) {
    circle(ctx, x - 10 * s, y - 42 * s, 4 * s, blooms);
    circle(ctx, x + 2 * s, y - 50 * s, 4 * s, blooms);
    circle(ctx, x + 12 * s, y - 40 * s, 4 * s, blooms);
  }
}

export function crate(ctx, x, y, s, wood = '#b07a45') {
  rect(ctx, x, y, 34 * s, 30 * s, wood);
  ctx.strokeStyle = 'rgba(90,58,32,0.7)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, 34 * s - 4, 30 * s - 4);
  line(ctx, x, y, x + 34 * s, y + 30 * s, 'rgba(90,58,32,0.55)', 2);
  line(ctx, x + 34 * s, y, x, y + 30 * s, 'rgba(90,58,32,0.55)', 2);
}

export function flag(ctx, x, y, s, colour, flip = false) {
  line(ctx, x, y, x, y - 34 * s, '#54402c', 2.5);
  ctx.beginPath();
  ctx.moveTo(x, y - 34 * s);
  ctx.quadraticCurveTo(
    x + (flip ? -16 : 16) * s, y - 30 * s,
    x + (flip ? -26 : 26) * s, y - 25 * s,
  );
  ctx.quadraticCurveTo(
    x + (flip ? -14 : 14) * s, y - 21 * s, x, y - 19 * s,
  );
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}
