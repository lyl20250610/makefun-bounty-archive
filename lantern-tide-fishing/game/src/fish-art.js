// Lantern Tide fish art: each species is drawn from its shape, pattern and colours,
// so a Jade Carp never looks like a Glass Eel. All vector, no image files.

// Body proportions per shape: length is 1, height and tail size scale from it.
const SHAPES = {
  slim:  { h: 0.30, tail: 0.30, nose: 0.92 },
  deep:  { h: 0.46, tail: 0.34, nose: 0.86 },
  long:  { h: 0.20, tail: 0.22, nose: 1.0 },
  round: { h: 0.52, tail: 0.30, nose: 0.80 },
};

function bodyPath(ctx, len, h, nose) {
  // A closed teardrop: pointed nose at +x, fuller shoulder, narrow tail joint.
  ctx.beginPath();
  ctx.moveTo(len * 0.5, 0);
  ctx.bezierCurveTo(len * 0.32, -h * 0.62, len * 0.02, -h * 0.58, -len * 0.30, -h * 0.30);
  ctx.bezierCurveTo(-len * 0.42, -h * 0.16, -len * 0.44, -h * 0.05, -len * 0.44, 0);
  ctx.bezierCurveTo(-len * 0.44, h * 0.05, -len * 0.42, h * 0.16, -len * 0.30, h * 0.30);
  ctx.bezierCurveTo(len * 0.02, h * 0.58, len * 0.32, h * 0.62, len * 0.5, 0);
  ctx.closePath();
  void nose;
}

function drawPattern(ctx, sp, len, h, t) {
  ctx.save();
  bodyPath(ctx, len, h);
  ctx.clip();
  ctx.fillStyle = sp.accent;
  if (sp.pattern === "stripes") {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i++) {
      const x = len * (0.28 - i * 0.15);
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.6);
      ctx.quadraticCurveTo(x - len * 0.05, 0, x, h * 0.6);
      ctx.lineTo(x - len * 0.055, h * 0.6);
      ctx.quadraticCurveTo(x - len * 0.105, 0, x - len * 0.055, -h * 0.6);
      ctx.closePath();
      ctx.fill();
    }
  } else if (sp.pattern === "bands") {
    ctx.globalAlpha = 0.7;
    for (let i = 0; i < 3; i++) {
      const x = len * (0.22 - i * 0.24);
      ctx.fillRect(x - len * 0.035, -h * 0.62, len * 0.07, h * 1.24);
    }
  } else if (sp.pattern === "spots") {
    ctx.globalAlpha = 0.6;
    const seed = sp.id.length * 7;
    for (let i = 0; i < 16; i++) {
      const fx = ((i * 37 + seed) % 90) / 100 - 0.42;
      const fy = (((i * 53 + seed) % 70) / 100 - 0.35) * h;
      const r = len * (0.018 + ((i * 29) % 10) / 500);
      ctx.beginPath();
      ctx.arc(len * fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === "patches") {
    ctx.globalAlpha = 0.85;
    const blobs = [[0.24, -0.14, 0.16], [-0.02, 0.12, 0.19], [-0.26, -0.10, 0.13], [0.08, -0.26, 0.10]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(len * bx, h * by, len * br, h * br * 1.15, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Scale sheen: two soft arcs along the flank.
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = Math.max(1, len * 0.012);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(len * (0.18 - i * 0.16), 0, h * 0.34, -1.1, 1.1);
    ctx.stroke();
  }
  ctx.restore();
  void t;
}

/**
 * Draw one fish centred on (x, y). `len` is nose-to-tail pixels, `dir` is
 * +1 facing right / -1 facing left, `swim` is a phase for tail and fin motion.
 * `silhouette` renders a flat dark shape for undiscovered log entries.
 */
export function drawFish(ctx, sp, x, y, len, dir = 1, swim = 0, silhouette = false) {
  const shape = SHAPES[sp.shape] || SHAPES.slim;
  const h = len * shape.h;
  const wag = Math.sin(swim) * len * 0.045;
  const body = silhouette ? "#16203a" : sp.body;
  const belly = silhouette ? "#16203a" : sp.belly;
  const accent = silhouette ? "#16203a" : sp.accent;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(Math.sin(swim * 0.5) * 0.03);

  // Tail fin, wagging against the swim phase.
  ctx.fillStyle = accent;
  ctx.globalAlpha = silhouette ? 1 : 0.88;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * (0.42 + shape.tail * 0.7), -h * 0.62 + wag, -len * (0.44 + shape.tail), -h * 0.55 + wag);
  ctx.quadraticCurveTo(-len * (0.46 + shape.tail * 0.55), wag * 0.6, -len * (0.44 + shape.tail), h * 0.55 + wag);
  ctx.quadraticCurveTo(-len * (0.42 + shape.tail * 0.7), h * 0.62 + wag, -len * 0.42, 0);
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(len * 0.16, -h * 0.42);
  ctx.quadraticCurveTo(-len * 0.02, -h * 0.78, -len * 0.24, -h * 0.34);
  ctx.quadraticCurveTo(-len * 0.02, -h * 0.46, len * 0.16, -h * 0.42);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Body with a belly gradient.
  const grad = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.6);
  grad.addColorStop(0, body);
  grad.addColorStop(0.55, body);
  grad.addColorStop(1, belly);
  bodyPath(ctx, len, h, shape.nose);
  ctx.fillStyle = grad;
  ctx.fill();
  if (!silhouette) drawPattern(ctx, sp, len, h, swim);

  // Gill curve.
  ctx.strokeStyle = accent;
  ctx.globalAlpha = silhouette ? 0 : 0.65;
  ctx.lineWidth = Math.max(1, len * 0.014);
  ctx.beginPath();
  ctx.arc(len * 0.30, 0, h * 0.34, -1.15, 1.15);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Pectoral fin, rowing.
  const row = Math.sin(swim * 1.4) * 0.35;
  ctx.save();
  ctx.translate(len * 0.18, h * 0.18);
  ctx.rotate(0.7 + row);
  ctx.fillStyle = accent;
  ctx.globalAlpha = silhouette ? 1 : 0.8;
  ctx.beginPath();
  ctx.ellipse(len * 0.07, 0, len * 0.085, h * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;

  if (!silhouette) {
    // Eye with a lantern glint.
    ctx.fillStyle = "#10182a";
    ctx.beginPath();
    ctx.arc(len * 0.36, -h * 0.14, Math.max(1.6, len * 0.028), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(len * 0.37, -h * 0.17, Math.max(0.8, len * 0.011), 0, Math.PI * 2);
    ctx.fill();
    // Mouth.
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1, len * 0.012);
    ctx.beginPath();
    ctx.arc(len * 0.475, h * 0.05, len * 0.035, 0.4, 2.2);
    ctx.stroke();
    // Catfish whiskers / elder lantern lure: species signatures.
    if (sp.id === "catfish") {
      ctx.strokeStyle = sp.belly;
      ctx.lineWidth = Math.max(1, len * 0.01);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.48, h * 0.06 * s);
        ctx.quadraticCurveTo(len * 0.62, h * 0.22 * s, len * 0.58, h * 0.42 * s);
        ctx.stroke();
      }
    }
    if (sp.id === "elder") {
      const lx = len * 0.56, ly = -h * 0.52 + Math.sin(swim * 1.2) * 3;
      ctx.strokeStyle = sp.accent;
      ctx.lineWidth = Math.max(1, len * 0.012);
      ctx.beginPath();
      ctx.moveTo(len * 0.28, -h * 0.4);
      ctx.quadraticCurveTo(len * 0.5, -h * 0.72, lx, ly);
      ctx.stroke();
      const glow = ctx.createRadialGradient(lx, ly, 0, lx, ly, len * 0.16);
      glow.addColorStop(0, "rgba(255,209,102,0.95)");
      glow.addColorStop(0.35, "rgba(255,180,84,0.45)");
      glow.addColorStop(1, "rgba(255,180,84,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, len * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(lx, ly, len * 0.035, 0, Math.PI * 2);
      ctx.fill();
    }
    if (sp.id === "tetra") {
      // A soft lantern glow inside the body.
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, len * 0.42);
      glow.addColorStop(0, "rgba(255,190,90,0.35)");
      glow.addColorStop(1, "rgba(255,190,90,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, len * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
