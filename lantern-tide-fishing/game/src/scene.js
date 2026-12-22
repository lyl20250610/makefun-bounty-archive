// Lantern Tide scenery: a harbour at dusk turning to night as the clock runs
// 17:00 -> 23:00. Sky, mountains, pier lanterns, the fisher, and the water
// column below the surface are all drawn here; gameplay objects draw on top.

export const W = 1280;
export const H = 720;
export const WATER_Y = 302;
export const FISHER = { x: 228, y: WATER_Y }; // feet on the dock

function lerp(a, b, t) { return a + (b - a) * t; }
function mixColor(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const [r1, g1, b1] = p(c1), [r2, g2, b2] = p(c2);
  return `rgb(${Math.round(lerp(r1, r2, t))},${Math.round(lerp(g1, g2, t))},${Math.round(lerp(b1, b2, t))})`;
}

// night: 0 at 17:00 (golden dusk) -> 1 at 23:00 (deep night)
export function nightAmount(clock) {
  return Math.max(0, Math.min(1, (clock - 17.4) / 4.2));
}

function drawSky(ctx, night, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, mixColor("#3a4a8c", "#0a1130", night));
  grad.addColorStop(0.55, mixColor("#b85c7a", "#1c2a55", night));
  grad.addColorStop(0.85, mixColor("#f2a65a", "#3a3f6e", night));
  grad.addColorStop(1, mixColor("#ffd9a0", "#565a8c", night));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y + 2);

  // Stars fade in with the night.
  if (night > 0.15) {
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % W, y = (i * 97) % 210;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
      ctx.globalAlpha = (night - 0.15) * tw * 0.9;
      ctx.fillRect(x, y, i % 5 === 0 ? 2.4 : 1.4, i % 5 === 0 ? 2.4 : 1.4);
    }
    ctx.globalAlpha = 1;
  }

  // The moon climbs as the evening deepens; a low sun glow lingers at dusk.
  const moonX = lerp(980, 1060, night), moonY = lerp(150, 84, night);
  const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 130);
  halo.addColorStop(0, `rgba(255,240,200,${0.35 + night * 0.4})`);
  halo.addColorStop(1, "rgba(255,240,200,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 140, moonY - 140, 280, 280);
  ctx.fillStyle = mixColor("#ffe3b3", "#f7f3e0", night);
  ctx.beginPath();
  ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(190,180,150,0.35)";
  for (const [dx, dy, r] of [[-10, -6, 7], [12, 8, 5], [4, -16, 4]]) {
    ctx.beginPath();
    ctx.arc(moonX + dx, moonY + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (night < 0.7) {
    const sun = ctx.createRadialGradient(640, WATER_Y, 10, 640, WATER_Y, 420);
    sun.addColorStop(0, `rgba(255,170,90,${0.5 * (1 - night)})`);
    sun.addColorStop(1, "rgba(255,170,90,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(180, 0, 920, WATER_Y);
  }
}

function drawMountains(ctx, night) {
  const layers = [
    { color: mixColor("#6e5a8c", "#232c52", night), base: 268, amp: 96, seed: 3 },
    { color: mixColor("#4a4470", "#182242", night), base: 292, amp: 70, seed: 11 },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 32) {
      const y = layer.base - Math.abs(Math.sin(x * 0.004 + layer.seed)) * layer.amp
        - Math.sin(x * 0.013 + layer.seed * 2) * 14;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, WATER_Y);
    ctx.closePath();
    ctx.fill();
  }
  // A small pagoda silhouette on the right headland, windows lit.
  ctx.fillStyle = mixColor("#37305c", "#101838", night);
  const px = 1152, py = WATER_Y;
  ctx.fillRect(px - 16, py - 92, 32, 92);
  for (let i = 0; i < 3; i++) {
    const w = 58 - i * 13, y = py - 92 + i * 30;
    ctx.beginPath();
    ctx.moveTo(px - w / 2, y);
    ctx.quadraticCurveTo(px, y - 16, px + w / 2, y);
    ctx.lineTo(px + w / 2 - 6, y + 7);
    ctx.lineTo(px - w / 2 + 6, y + 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(px - 1.5, py - 118, 3, 16);
  ctx.fillStyle = "#ffd98a";
  for (const wy of [py - 74, py - 46, py - 18]) ctx.fillRect(px - 4, wy, 8, 10);
}

function drawWater(ctx, night, t, spotId) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, mixColor("#2e7d8c", "#17456e", night));
  grad.addColorStop(0.35, mixColor("#1d5f78", "#10355c", night));
  grad.addColorStop(1, mixColor("#0d3550", "#071e3a", night));
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // Moon path glittering on the surface.
  ctx.fillStyle = "rgba(255,236,190,0.5)";
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 6 + (i * 29) % 120;
    const spread = 26 + (y - WATER_Y) * 0.55;
    const x = 1030 + Math.sin(i * 12.9898) * spread + Math.sin(t * 1.6 + i) * 6;
    ctx.globalAlpha = 0.10 + 0.22 * Math.abs(Math.sin(t * 2 + i * 2.3));
    ctx.fillRect(x, y, 14 + (i % 4) * 7, 2);
  }
  ctx.globalAlpha = 1;

  // Light rays slanting into the water column.
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 180 + Math.sin(t * 0.24 + i * 1.9) * 26;
    const ray = ctx.createLinearGradient(x, WATER_Y, x + 90, H);
    ray.addColorStop(0, `rgba(150,220,220,${0.10 - night * 0.05})`);
    ray.addColorStop(1, "rgba(150,220,220,0)");
    ctx.fillStyle = ray;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y);
    ctx.lineTo(x + 56, WATER_Y);
    ctx.lineTo(x + 150, H);
    ctx.lineTo(x + 40, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Surface line with a gentle travelling wave.
  ctx.strokeStyle = "rgba(220,245,245,0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = WATER_Y + Math.sin(x * 0.02 + t * 2.1) * 1.6;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  drawLakeBed(ctx, t, spotId);
}

function drawLakeBed(ctx, t, spotId) {
  // Sandy-rocky bed, weed and stones; denser reeds in the shallows.
  ctx.fillStyle = "rgba(10,34,52,0.85)";
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) {
    ctx.lineTo(x, H - 26 - Math.sin(x * 0.008 + 2) * 14 - (x > 900 ? 10 : 0));
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(70,110,120,0.8)";
  for (let i = 0; i < 26; i++) {
    const x = (i * 211) % W, y = H - 12 - (i * 37) % 30;
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + (i % 5) * 6, 7 + (i % 3) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const weedCount = spotId === "shallows" ? 34 : spotId === "pier" ? 20 : 10;
  ctx.strokeStyle = "rgba(64,160,120,0.75)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let i = 0; i < weedCount; i++) {
    const x = 330 + ((i * 167) % 920);
    const hgt = 46 + (i * 53) % 90;
    const sway = Math.sin(t * 1.1 + i * 1.3) * 9;
    ctx.beginPath();
    ctx.moveTo(x, H - 18);
    ctx.quadraticCurveTo(x + sway * 0.4, H - 18 - hgt * 0.6, x + sway, H - 18 - hgt);
    ctx.stroke();
  }
  // Rising bubbles.
  ctx.fillStyle = "rgba(210,240,245,0.55)";
  for (let i = 0; i < 22; i++) {
    const speed = 14 + (i % 5) * 6;
    const y = H - ((t * speed + i * 83) % (H - WATER_Y - 30));
    const x = 360 + ((i * 149) % 880) + Math.sin(t * 2 + i) * 4;
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLantern(ctx, x, y, scale, t, seed) {
  const sway = Math.sin(t * 1.3 + seed) * 0.06;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.scale(scale, scale);
  const glow = ctx.createRadialGradient(0, 16, 2, 0, 16, 52);
  glow.addColorStop(0, "rgba(255,190,100,0.55)");
  glow.addColorStop(1, "rgba(255,190,100,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(-54, -38, 108, 108);
  ctx.strokeStyle = "#2a2138";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 0);
  ctx.stroke();
  const body = ctx.createLinearGradient(0, 0, 0, 34);
  body.addColorStop(0, "#ffdf9e");
  body.addColorStop(0.5, "#ffb35c");
  body.addColorStop(1, "#f07f3c");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 17, 15, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(160,70,30,0.55)";
  ctx.lineWidth = 1.2;
  for (const fx of [-9, -4.5, 0, 4.5, 9]) {
    ctx.beginPath();
    ctx.moveTo(fx, 2);
    ctx.quadraticCurveTo(fx * 1.25, 17, fx, 32);
    ctx.stroke();
  }
  ctx.fillStyle = "#8c3b22";
  ctx.fillRect(-7, -2, 14, 4);
  ctx.fillRect(-7, 32, 14, 4);
  ctx.strokeStyle = "#d94f30";
  ctx.beginPath();
  ctx.moveTo(0, 36);
  ctx.lineTo(0, 46);
  ctx.stroke();
  ctx.restore();
}

function drawPier(ctx, night, t) {
  // Wooden dock on the left where the fisher stands.
  ctx.fillStyle = "#4a3428";
  ctx.fillRect(0, WATER_Y - 6, 330, 12);
  ctx.fillStyle = "#5d4232";
  for (let x = 6; x < 330; x += 34) ctx.fillRect(x, WATER_Y - 6, 28, 5);
  ctx.fillStyle = "#3a281e";
  for (const x of [26, 120, 214, 306]) ctx.fillRect(x, WATER_Y + 4, 12, 74);
  // Mooring posts with lanterns marching into the water.
  const posts = [[392, 0.9], [560, 0.78], [742, 0.66], [938, 0.55]];
  for (let i = 0; i < posts.length; i++) {
    const [x, s] = posts[i];
    ctx.fillStyle = "#33241c";
    ctx.fillRect(x - 4 * s, WATER_Y - 64 * s, 8 * s, 64 * s + 26);
    ctx.fillRect(x - 16 * s, WATER_Y - 68 * s, 32 * s, 6 * s);
    drawLantern(ctx, x, WATER_Y - 64 * s, s, t, i * 1.7);
    // Lantern reflection shimmering below.
    ctx.fillStyle = "rgba(255,170,90,0.35)";
    for (let r = 0; r < 6; r++) {
      const ry = WATER_Y + 8 + r * 13;
      const rw = (16 - r * 1.6) * s;
      ctx.globalAlpha = 0.30 - r * 0.04;
      ctx.fillRect(x - rw / 2 + Math.sin(t * 2.4 + r + i) * 3, ry, rw, 3);
    }
    ctx.globalAlpha = 1;
  }
  void night;
}

// The rod tip position, bending under tension (0 slack .. 1 about to snap).
export function rodTip(tension = 0, castSwing = 0) {
  const baseX = FISHER.x + 118, baseY = FISHER.y - 118;
  return {
    x: baseX - tension * 46 + castSwing * 60,
    y: baseY + tension * 58 - castSwing * 34,
    handX: FISHER.x + 26,
    handY: FISHER.y - 74,
  };
}

function drawFisher(ctx, state, t) {
  const { x, y } = FISHER;
  const bob = Math.sin(t * 1.6) * 1.4;
  const tip = rodTip(state.tension || 0, state.castSwing || 0);
  ctx.save();
  ctx.translate(x, y + bob * 0.3);
  // Legs and boots.
  ctx.fillStyle = "#2e3a52";
  ctx.fillRect(-13, -52, 10, 50);
  ctx.fillRect(4, -52, 10, 50);
  ctx.fillStyle = "#1d2436";
  ctx.fillRect(-16, -4, 15, 5);
  ctx.fillRect(3, -4, 15, 5);
  // Coat with a warm sash.
  const coat = ctx.createLinearGradient(0, -108, 0, -46);
  coat.addColorStop(0, "#31556e");
  coat.addColorStop(1, "#223d52");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -46);
  ctx.quadraticCurveTo(-20, -92, -10, -106);
  ctx.lineTo(13, -106);
  ctx.quadraticCurveTo(20, -88, 17, -46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e07840";
  ctx.fillRect(-17, -62, 34, 7);
  // Head and straw hat.
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath();
  ctx.arc(2, -116, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9a84e";
  ctx.beginPath();
  ctx.ellipse(2, -124, 27, 7, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -128, 14, 8, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b03a2e";
  ctx.fillRect(-12, -128, 28, 4);
  // Arms reaching to the rod handle.
  ctx.strokeStyle = "#31556e";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(8, -96);
  ctx.quadraticCurveTo(24, -86, 30, -76);
  ctx.stroke();
  ctx.strokeStyle = "#e8b48c";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(28, -77);
  ctx.lineTo(34, -73);
  ctx.stroke();
  ctx.restore();

  // The rod itself: a bending curve from hands to tip.
  ctx.strokeStyle = "#7a4a2a";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(tip.handX - 16, tip.handY + 8);
  ctx.quadraticCurveTo(
    (tip.handX + tip.x) / 2 + 10, (tip.handY + tip.y) / 2 - 16 - (state.tension || 0) * 8,
    tip.x, tip.y,
  );
  ctx.stroke();
  ctx.strokeStyle = "#a86a3a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tip.handX, tip.handY);
  ctx.quadraticCurveTo((tip.handX + tip.x) / 2 + 10, (tip.handY + tip.y) / 2 - 16, tip.x, tip.y);
  ctx.stroke();
  // Reel drum.
  ctx.fillStyle = "#c9963c";
  ctx.beginPath();
  ctx.arc(tip.handX + 6, tip.handY + 8, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8a6420";
  ctx.beginPath();
  ctx.arc(tip.handX + 6, tip.handY + 8, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // Bucket of the day's catch beside the fisher.
  ctx.fillStyle = "#6e4a30";
  ctx.beginPath();
  ctx.moveTo(x - 74, y - 26);
  ctx.lineTo(x - 34, y - 26);
  ctx.lineTo(x - 40, y);
  ctx.lineTo(x - 68, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2e7d8c";
  ctx.beginPath();
  ctx.ellipse(x - 54, y - 26, 20, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (state.catchCount > 0) {
    ctx.fillStyle = "#cfd8e6";
    ctx.beginPath();
    ctx.ellipse(x - 58, y - 29, 11, 4, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 68, y - 33);
    ctx.lineTo(x - 76, y - 40);
    ctx.lineTo(x - 64, y - 26);
    ctx.closePath();
    ctx.fill();
  }
}

function drawForeground(ctx, t, spotId) {
  // Reeds framing the bottom corners.
  ctx.strokeStyle = "rgba(24,54,48,0.9)";
  ctx.lineCap = "round";
  const reed = (x, hgt, lean, wdt) => {
    ctx.lineWidth = wdt;
    ctx.beginPath();
    ctx.moveTo(x, H + 6);
    ctx.quadraticCurveTo(x + lean * 0.3, H - hgt * 0.6, x + lean + Math.sin(t * 1.2 + x) * 4, H - hgt);
    ctx.stroke();
  };
  const density = spotId === "shallows" ? 16 : 9;
  for (let i = 0; i < density; i++) {
    reed(8 + i * 13, 90 + (i * 47) % 130, 16 + (i % 4) * 7, 4);
    reed(W - 8 - i * 13, 80 + (i * 59) % 120, -16 - (i % 4) * 7, 4);
  }
  // Fireflies drifting over the water.
  for (let i = 0; i < 16; i++) {
    const x = 340 + ((i * 197 + Math.sin(t * 0.4 + i * 2.1) * 60 + 900) % 900);
    const y = 210 + ((i * 67) % 110) + Math.sin(t * 1.3 + i * 1.9) * 12;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.7 + i * 2.6));
    ctx.fillStyle = `rgba(255,224,140,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Draw the whole harbour behind the gameplay. `state` needs clock, spotId,
// tension, castSwing and catchCount.
export function drawScene(ctx, state, t) {
  const night = nightAmount(state.clock);
  drawSky(ctx, night, t);
  drawMountains(ctx, night);
  drawWater(ctx, night, t, state.spotId);
  drawPier(ctx, night, t);
  drawFisher(ctx, state, t);
  drawForeground(ctx, t, state.spotId);
}
