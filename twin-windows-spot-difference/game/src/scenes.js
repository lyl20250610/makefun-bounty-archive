// scenes.js — the six hand-drawn scenes of Twin Windows.
//
// Every scene is a paint(ctx, variants) function: it draws the same
// picture twice, once plain (left panel, variants empty) and once with
// a set of variant ids switched on (right panel). Each variant id is
// one difference, listed in the scene's diffs with the circle a click
// must land in. Because both panels come from one function, nothing
// drifts except the differences themselves.

import {
  awning, balloon, bird, bush, butterfly, cat, circle, cloud, crate,
  ellipse, flag, flower, lanternString, line, moonOn, pine, pottedPlant,
  rect, rr, shadow, signBoard, sky, star, starField, sun, tree, tri,
  windowPane, lampPost,
} from './paint.js';

const has = (v, id) => v.has(id);

// ---------------------------------------------------------------------
// 1. Dawn on Baker's Row — big, friendly differences to learn on.
// ---------------------------------------------------------------------
function paintBakersRow(ctx, v) {
  sky(ctx, '#8ec9e8', '#ffe8c2');
  sun(ctx, 78, 72, has(v, 'sun') ? 21 : 30, !has(v, 'sun'));
  cloud(ctx, 215, 56, 1);
  cloud(ctx, 415, 42, 0.8);
  if (!has(v, 'cloud')) cloud(ctx, 498, 112, 0.62);
  bird(ctx, 300, 92, 1);
  bird(ctx, 348, 74, 0.8);

  // Street and pavement.
  rect(ctx, 0, 336, 560, 84, '#c9b8a3');
  rect(ctx, 0, 336, 560, 10, '#b7a48d');
  for (let x = 14; x < 560; x += 56) rect(ctx, x, 392, 30, 5, '#e8dcc8');

  // Left house.
  rect(ctx, 26, 196, 142, 142, '#f6d7b0');
  tri(ctx, 16, 198, 178, 198, 97, 138, '#b5533c');
  rect(ctx, 128, 148, 20, 34, '#a9714b');
  windowPane(ctx, 44, 222, 34, 42, true, '#c96f8a');
  windowPane(ctx, 112, 222, 34, 42, false);
  rr(ctx, 52, 282, 38, 56, 14);
  ctx.fillStyle = has(v, 'door') ? '#3f8f6e' : '#3a6ea5';
  ctx.fill();
  circle(ctx, 82, 312, 3.5, '#ffd65a');
  bush(ctx, 140, 330, 0.9);

  // The bakery in the middle.
  rect(ctx, 186, 176, 188, 162, '#fff1d6');
  tri(ctx, 176, 178, 384, 178, 280, 116, '#8a5a44');
  rect(ctx, 330, 124, 20, 36, '#a9714b');
  circle(ctx, 340, 108, 9, 'rgba(255,255,255,0.85)');
  circle(ctx, 348, 90, 12, 'rgba(255,255,255,0.75)');
  circle(ctx, 360, 70, 15, 'rgba(255,255,255,0.6)');
  windowPane(ctx, 210, 196, 30, 36, true, '#7fb069');
  windowPane(ctx, 320, 196, 30, 36, true, '#7fb069');
  signBoard(ctx, 232, 196, 96, has(v, 'sign') ? 'PASTRY' : 'BAKERY');
  // Shop window full of bread.
  rr(ctx, 206, 262, 148, 62, 6);
  ctx.fillStyle = '#ffe3ae';
  ctx.fill();
  ctx.strokeStyle = '#8a5a44';
  ctx.lineWidth = 4;
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    ellipse(ctx, 232 + i * 36, 302, 14, 9, '#d99a4e');
    line(ctx, 224 + i * 36, 298, 240 + i * 36, 298, '#b5772f', 2.5);
  }
  for (let i = 0; i < 3; i++) circle(ctx, 248 + i * 36, 278, 8, '#e8b84b');
  awning(ctx, 200, 238, 160, has(v, 'awning') ? '#2a9d8f' : '#d1495b', '#fdf6e9');
  pottedPlant(ctx, 196, 340, 0.85);
  pottedPlant(ctx, 366, 340, 0.85, '#c96f4a', '#4e9a51', '#e88ca0');

  // Right house.
  rect(ctx, 392, 206, 142, 132, '#d9e6f2');
  tri(ctx, 382, 208, 544, 208, 463, 150, '#5b7fa6');
  windowPane(ctx, 412, 230, 32, 40, false, '#f2c14e');
  windowPane(ctx, 480, 230, 32, 40, true);
  rr(ctx, 446, 286, 36, 52, 12);
  ctx.fillStyle = '#7a4a63';
  ctx.fill();
  circle(ctx, 474, 314, 3.5, '#ffd65a');
  tree(ctx, 398, 344, 0.78);

  if (has(v, 'balloon')) balloon(ctx, 452, 148, 1, '#e4572e');

  // Picket fence and the cat who supervises the street.
  for (let x = 6; x < 560; x += 26) {
    if (x > 196 && x < 364) continue; // gap in front of the bakery
    rect(ctx, x, 348, 7, 34, '#fdf6e9');
    tri(ctx, x, 348, x + 7, 348, x + 3.5, 340, '#fdf6e9');
  }
  rect(ctx, 0, 358, 196, 5, '#efe3cc');
  rect(ctx, 364, 358, 196, 5, '#efe3cc');
  shadow(ctx, 150, 352, 20);
  cat(ctx, 150, 350, 1, has(v, 'cat') ? '#33313f' : '#e08a3c');

  lampPost(ctx, 512, 384, 1, !has(v, 'lamp'));
  flower(ctx, 60, 398, '#e88ca0');
  flower(ctx, 88, 404, '#f2c14e');
  flower(ctx, 452, 400, '#c96f8a');
  flower(ctx, 486, 406, '#e88ca0');
}

// ---------------------------------------------------------------------
// 2. Harbor at Dusk — boats, a lighthouse and one missing buoy.
// ---------------------------------------------------------------------
function paintHarbor(ctx, v) {
  sky(ctx, '#46538a', '#f2a65a');
  moonOn(ctx, 478, 62, 23, '#4c5a92', has(v, 'moon'));
  cloud(ctx, 150, 52, 0.9, 'rgba(255,205,170,0.8)');
  cloud(ctx, 340, 84, 0.7, 'rgba(255,205,170,0.65)');
  bird(ctx, 250, 70, 0.9, '#2c3550');
  bird(ctx, 292, 92, 0.75, '#2c3550');
  if (has(v, 'gull')) bird(ctx, 362, 92, 0.85, '#2c3550');

  // Sea.
  const sea = ctx.createLinearGradient(0, 248, 0, 420);
  sea.addColorStop(0, '#3d7ea6');
  sea.addColorStop(1, '#1d3f57');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 248, 560, 172);
  // Moon glitter and wave dashes, seeded so both panels match.
  let s = 4242;
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = 0; i < 46; i++) {
    const x = rand() * 540 + 10;
    const y = 258 + rand() * 150;
    line(ctx, x, y, x + 12 + rand() * 16, y, 'rgba(255,220,170,0.35)', 2);
  }
  for (let i = 0; i < 12; i++) {
    const y = 262 + i * 13;
    line(ctx, 462 + (rand() - 0.5) * 26, y, 494 + (rand() - 0.5) * 26, y,
      'rgba(246,239,206,0.5)', 2.5);
  }

  // Lighthouse on its rocks, beam sweeping the water.
  tri(ctx, 96, 150, 300, 232, 96, 196, 'rgba(255,231,154,0.20)');
  ellipse(ctx, 70, 262, 62, 18, '#5a5f73');
  ellipse(ctx, 44, 252, 34, 14, '#6b7086');
  const stripe = has(v, 'lighthouse') ? '#2a9d8f' : '#d1495b';
  for (let i = 0; i < 4; i++) {
    const y = 238 - i * 26;
    const w = 40 - i * 4;
    ctx.beginPath();
    ctx.moveTo(70 - w / 2, y);
    ctx.lineTo(70 + w / 2, y);
    ctx.lineTo(70 + (w - 4) / 2, y - 26);
    ctx.lineTo(70 - (w - 4) / 2, y - 26);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? '#fdf6e9' : stripe;
    ctx.fill();
  }
  rect(ctx, 52, 128, 36, 8, '#33415c');
  rr(ctx, 58, 104, 24, 26, 3);
  ctx.fillStyle = '#ffe79a';
  ctx.fill();
  tri(ctx, 54, 106, 86, 106, 70, 88, '#33415c');
  circle(ctx, 70, 117, 20, 'rgba(255,231,154,0.35)');

  // The big fishing boat.
  shadow(ctx, 282, 336, 86);
  line(ctx, 282, 148, 282, 300, '#54402c', 4);
  flag(ctx, 282, 182, 1, has(v, 'flag') ? '#f2c14e' : '#d1495b');
  // Main sail with a coloured band.
  ctx.beginPath();
  ctx.moveTo(290, 168);
  ctx.quadraticCurveTo(348, 224, 340, 282);
  ctx.lineTo(290, 282);
  ctx.closePath();
  ctx.fillStyle = '#fdf6e9';
  ctx.fill();
  ctx.save();
  ctx.clip();
  rect(ctx, 288, 216, 66, 20, has(v, 'sail') ? '#2a9d8f' : '#e4572e');
  ctx.restore();
  // Jib sail.
  ctx.beginPath();
  ctx.moveTo(274, 176);
  ctx.quadraticCurveTo(232, 230, 226, 282);
  ctx.lineTo(274, 282);
  ctx.closePath();
  ctx.fillStyle = '#f3e5c8';
  ctx.fill();
  // Hull.
  ctx.beginPath();
  ctx.moveTo(196, 292);
  ctx.lineTo(368, 292);
  ctx.lineTo(340, 330);
  ctx.lineTo(224, 330);
  ctx.closePath();
  ctx.fillStyle = '#8a4b3a';
  ctx.fill();
  rect(ctx, 196, 292, 172, 9, '#6e3a2c');
  circle(ctx, 248, 312, 7, '#ffd98a');
  circle(ctx, 282, 312, 7, '#ffd98a');
  circle(ctx, 316, 312, 7, '#ffd98a');
  cat(ctx, 352, 294, 0.8, '#33313f');

  // Small boat riding at anchor.
  line(ctx, 452, 268, 452, 338, '#54402c', 3);
  ctx.beginPath();
  ctx.moveTo(458, 276);
  ctx.quadraticCurveTo(492, 306, 488, 334);
  ctx.lineTo(458, 334);
  ctx.closePath();
  ctx.fillStyle = '#fdf6e9';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(408, 340);
  ctx.lineTo(500, 340);
  ctx.lineTo(484, 364);
  ctx.lineTo(424, 364);
  ctx.closePath();
  ctx.fillStyle = has(v, 'smallboat') ? '#7a4a9e' : '#2a7f9e';
  ctx.fill();

  if (!has(v, 'buoy')) {
    ellipse(ctx, 150, 352, 20, 7, 'rgba(255,255,255,0.35)');
    tri(ctx, 136, 348, 164, 348, 150, 318, '#d1495b');
    rect(ctx, 141, 334, 18, 7, '#fdf6e9');
    circle(ctx, 150, 314, 5, '#ffd65a');
  }

  // Dock foreground: crates and a coil of rope.
  rect(ctx, 0, 386, 560, 34, '#7a5a3d');
  for (let x = 0; x < 560; x += 46) line(ctx, x, 386, x, 420, 'rgba(70,48,28,0.6)', 2);
  crate(ctx, 26, 356, 1);
  crate(ctx, 62, 356, 1);
  if (!has(v, 'crates')) crate(ctx, 44, 326, 1);
  const rope = has(v, 'rope') ? '#e4572e' : '#d9b878';
  ctx.strokeStyle = rope;
  ctx.lineWidth = 6;
  for (const r of [16, 11, 6]) {
    ctx.beginPath();
    ctx.ellipse(520, 392, r, r * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Barrel.
  rr(ctx, 468, 352, 34, 38, 8);
  ctx.fillStyle = '#9a6a42';
  ctx.fill();
  line(ctx, 468, 364, 502, 364, '#6e4a2c', 3);
  line(ctx, 468, 380, 502, 380, '#6e4a2c', 3);
}

// ---------------------------------------------------------------------
// 3. The Glasshouse — plants, panes and a napping cat.
// ---------------------------------------------------------------------
function paintGlasshouse(ctx, v) {
  sky(ctx, '#dff3e2', '#a9d6b5');
  // Sunbeams through the glass.
  tri(ctx, 120, 0, 260, 0, 420, 420, 'rgba(255,240,180,0.20)');
  tri(ctx, 330, 0, 420, 0, 560, 340, 'rgba(255,240,180,0.16)');
  // Arched glass wall.
  ctx.strokeStyle = 'rgba(70,120,90,0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(280, 300, 262, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(280, 300, 196, Math.PI, 0);
  ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    line(ctx, 280 + Math.cos(a) * 196, 300 + Math.sin(a) * 196,
      280 + Math.cos(a) * 262, 300 + Math.sin(a) * 262,
      'rgba(70,120,90,0.55)', 3);
  }
  for (const x of [70, 140, 420, 490]) {
    line(ctx, x, 128, x, 344, 'rgba(70,120,90,0.35)', 3);
  }
  // Rose window at the crown.
  circle(ctx, 280, 92, 34, '#fdf6e9');
  const petalColours = ['#e88ca0', '#f2c14e', '#7fb069', '#6aa8d8', '#c96f8a', '#f2994a'];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const colour = i === 2 && has(v, 'rosewindow') ? '#d1495b' : petalColours[i];
    circle(ctx, 280 + Math.cos(a) * 18, 92 + Math.sin(a) * 18, 11, colour);
  }
  circle(ctx, 280, 92, 9, '#ffd65a');

  // Tiled floor.
  rect(ctx, 0, 344, 560, 76, '#cfe0c8');
  for (let x = 0; x <= 560; x += 56) line(ctx, x, 344, x - 18, 420, 'rgba(110,150,110,0.5)', 2);
  line(ctx, 0, 372, 560, 372, 'rgba(110,150,110,0.5)', 2);
  line(ctx, 0, 398, 560, 398, 'rgba(110,150,110,0.5)', 2);

  // Vine climbing the left arch, with or without its blooms.
  ctx.strokeStyle = '#3f7d44';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(52, 344);
  ctx.quadraticCurveTo(34, 240, 66, 150);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const y = 320 - i * 27;
    const x = 52 + Math.sin(i * 1.7) * 14;
    ellipse(ctx, x - 10, y, 10, 6, '#5da85f');
    ellipse(ctx, x + 10, y - 8, 10, 6, '#4e9a51');
    if (!has(v, 'vine') && i % 2 === 0) circle(ctx, x + 4, y - 14, 5, '#e88ca0');
  }

  // Hanging baskets.
  const basket = (x, y) => {
    line(ctx, x, 0, x, y - 16, 'rgba(84,64,44,0.8)', 2);
    ctx.beginPath();
    ctx.arc(x, y - 16, 24, 0, Math.PI);
    ctx.fillStyle = '#9a6a42';
    ctx.fill();
    circle(ctx, x - 14, y - 20, 11, '#5da85f');
    circle(ctx, x + 14, y - 20, 11, '#4e9a51');
    circle(ctx, x, y - 28, 12, '#6cb56d');
    circle(ctx, x - 8, y - 30, 4, '#f2c14e');
    circle(ctx, x + 10, y - 26, 4, '#e88ca0');
  };
  if (!has(v, 'basket')) basket(140, 96);
  basket(420, 96);
  basket(280, 176);

  // Sunflower standing guard on the right.
  line(ctx, 505, 344, 505, 232, '#3f7d44', 5);
  ellipse(ctx, 488, 292, 14, 7, '#5da85f');
  ellipse(ctx, 522, 268, 14, 7, '#4e9a51');
  const petal = has(v, 'sunflower') ? '#e4572e' : '#f2c14e';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ellipse(ctx, 505 + Math.cos(a) * 22, 208 + Math.sin(a) * 22, 10, 6, petal);
  }
  circle(ctx, 505, 208, 17, '#7a4a26');
  circle(ctx, 499, 202, 2.5, '#5d3719');
  circle(ctx, 511, 210, 2.5, '#5d3719');
  circle(ctx, 505, 216, 2.5, '#5d3719');

  // Bench with the resident cat.
  shadow(ctx, 280, 368, 96);
  rect(ctx, 196, 330, 168, 10, '#9a6a42');
  rect(ctx, 206, 340, 10, 26, '#7a5230');
  rect(ctx, 344, 340, 10, 26, '#7a5230');
  rect(ctx, 196, 306, 168, 8, '#a97a4e');
  cat(ctx, 280, 332, 1.15, has(v, 'cat') ? '#e08a3c' : '#8d99ae', false, false);
  pottedPlant(ctx, 222, 332, 0.8, '#c96f4a', '#4e9a51', '#f2c14e');
  pottedPlant(ctx, 340, 332, 0.8);

  // Snail touring a leaf (right panel only).
  ellipse(ctx, 205, 306, 26, 10, '#6cb56d');
  if (has(v, 'snail')) {
    ellipse(ctx, 205, 300, 13, 5, '#d9c9a3');
    circle(ctx, 198, 292, 9, '#c96f4a');
    ctx.strokeStyle = '#9a4a30';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(198, 292, 5, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, 216, 296, 220, 288, '#d9c9a3', 2.5);
    circle(ctx, 220, 287, 2.2, '#54402c');
  }

  butterfly(ctx, 120, 210, 1, '#6aa8d8');
  if (has(v, 'butterfly')) butterfly(ctx, 424, 152, 1.05, '#c96f8a');

  // Watering can by the bench.
  const can = has(v, 'can') ? '#d1495b' : '#2a9d8f';
  shadow(ctx, 468, 388, 34);
  rr(ctx, 446, 356, 44, 30, 7);
  ctx.fillStyle = can;
  ctx.fill();
  if (has(v, 'can')) rect(ctx, 446, 368, 44, 6, '#fdf6e9');
  line(ctx, 446, 366, 424, 348, can, 7);
  circle(ctx, 422, 346, 7, can);
  ctx.strokeStyle = can;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(468, 356, 15, Math.PI, 0);
  ctx.stroke();

  // Flower bed along the front; one patch changes colour.
  const bed = ['#e88ca0', '#f2c14e', '#c96f8a', '#f2994a', '#e88ca0', '#f2c14e'];
  for (let i = 0; i < 12; i++) {
    const x = 36 + i * 44;
    const patch = i >= 1 && i <= 3;
    const colour = patch && has(v, 'flowers') ? '#6aa8d8' : bed[i % bed.length];
    flower(ctx, x, 408, colour, '#fff3cf', 1.15);
  }
  pottedPlant(ctx, 96, 372, 1, '#b5651d', '#3f7d44', '#e88ca0');
  pottedPlant(ctx, 150, 378, 0.85);
}

// ---------------------------------------------------------------------
// 4. The Night Market — lanterns, jars and one flipped arrow.
// ---------------------------------------------------------------------
function paintNightMarket(ctx, v) {
  sky(ctx, '#1d2340', '#453a6b');
  starField(ctx, 777, 70);
  moonOn(ctx, 70, 62, 24, '#232a4a', has(v, 'moon'));
  if (has(v, 'star')) star(ctx, 472, 56, 13);
  star(ctx, 180, 44, 7, 'rgba(255,246,207,0.8)');
  star(ctx, 392, 128, 6, 'rgba(255,246,207,0.7)');

  // Cobblestone ground.
  rect(ctx, 0, 356, 560, 64, '#3a3358');
  let s = 99;
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = 0; i < 40; i++) {
    ellipse(ctx, rand() * 560, 364 + rand() * 48, 14, 5, 'rgba(255,255,255,0.07)');
  }

  // Lantern strings overhead; one bulb changes colour.
  lanternString(ctx, 16, 108, 544, 96,
    ['#e4572e', '#f2c14e', '#e88ca0', '#2a9d8f'],
    has(v, 'lantern') ? 4 : -1, '#6aa8d8');
  lanternString(ctx, 60, 158, 500, 148,
    ['#f2c14e', '#e88ca0', '#2a9d8f', '#e4572e']);

  // Left stall: spice jars under a striped canopy.
  rect(ctx, 36, 252, 158, 104, '#5d4a7a');
  rect(ctx, 36, 252, 158, 14, '#4a3a63');
  rect(ctx, 52, 196, 10, 60, '#54402c');
  rect(ctx, 168, 196, 10, 60, '#54402c');
  awning(ctx, 30, 176, 170,
    has(v, 'awning') ? '#2a9d8f' : '#7a4a9e', '#f2c14e');
  signBoard(ctx, 72, 218, 86, 'SPICES', '#4a3a63', '#ffd98a');
  const jarColours = ['#e4572e', '#f2c14e', '#a8c256', '#c96f8a', '#6aa8d8'];
  const jarCount = has(v, 'jars') ? 4 : 5;
  for (let i = 0; i < jarCount; i++) {
    const x = 56 + i * 30;
    rr(ctx, x, 296, 22, 34, 5);
    ctx.fillStyle = jarColours[i];
    ctx.fill();
    rect(ctx, x + 3, 290, 16, 7, '#8a6a42');
    ellipse(ctx, x + 11, 306, 6, 9, 'rgba(255,255,255,0.35)');
  }
  rect(ctx, 44, 330, 142, 8, '#7a5a3d');
  crate(ctx, 52, 356, 0.85);
  circle(ctx, 66, 352, 8, '#e4572e');
  circle(ctx, 82, 350, 8, '#f2994a');

  // Right stall: dumplings, bunting and steam.
  rect(ctx, 366, 252, 158, 104, '#6b4a5d');
  rect(ctx, 366, 252, 158, 14, '#573b4c');
  rect(ctx, 382, 196, 10, 60, '#54402c');
  rect(ctx, 498, 196, 10, 60, '#54402c');
  awning(ctx, 360, 176, 170, '#d1495b', '#fdf6e9');
  // Bunting under the canopy; the middle pennant changes colour.
  for (let i = 0; i < 7; i++) {
    const x = 378 + i * 20;
    const colour = i === 3 && has(v, 'bunting')
      ? '#2a9d8f'
      : ['#f2c14e', '#e88ca0', '#6aa8d8'][i % 3];
    tri(ctx, x, 208, x + 18, 208, x + 9, 226, colour);
  }
  signBoard(ctx, 402, 232, 86, 'DUMPLINGS', '#573b4c', '#ffd98a');
  // Steamer baskets.
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 410, 330 - i * 15, 30, 9, '#d9b878');
    rect(ctx, 380, 322 - i * 15, 60, 10, '#c9a45e');
  }
  if (!has(v, 'steam')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (const dx of [-14, 2, 16]) {
      ctx.beginPath();
      ctx.moveTo(410 + dx, 282);
      ctx.quadraticCurveTo(404 + dx, 268, 412 + dx, 256);
      ctx.stroke();
    }
  }
  // Paper umbrella leaning on the stall.
  const umbrella = has(v, 'umbrella') ? '#2a9d8f' : '#e88ca0';
  ctx.beginPath();
  ctx.arc(508, 168, 34, Math.PI, 0);
  ctx.fillStyle = umbrella;
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const a = Math.PI + (i / 3) * Math.PI;
    line(ctx, 508, 168, 508 + Math.cos(a) * 34, 168 + Math.sin(a) * 34,
      'rgba(255,255,255,0.55)', 2);
  }
  line(ctx, 508, 168, 508, 216, '#54402c', 3);
  // Bowls on the counter.
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(462 + i * 26, 330, 11, 0, Math.PI);
    ctx.fillStyle = '#fdf6e9';
    ctx.fill();
    ellipse(ctx, 462 + i * 26, 330, 11, 3.5, '#e8b84b');
  }

  // Centre signpost; the arrow flips direction.
  rect(ctx, 275, 268, 9, 96, '#54402c');
  const dir = has(v, 'arrow') ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(280 - 34 * dir, 282);
  ctx.lineTo(280 + 22 * dir, 282);
  ctx.lineTo(280 + 40 * dir, 294);
  ctx.lineTo(280 + 22 * dir, 306);
  ctx.lineTo(280 - 34 * dir, 306);
  ctx.closePath();
  ctx.fillStyle = '#f2c14e';
  ctx.fill();
  ctx.fillStyle = '#54402c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EATS', 280 - 2 * dir, 295);
  lanternString(ctx, 238, 330, 322, 330, ['#e4572e', '#f2c14e'], -1);

  // The market cat, awake or asleep.
  shadow(ctx, 332, 392, 22);
  cat(ctx, 332, 390, 1, has(v, 'cat') ? '#c9a87c' : '#e8e3d8', false, !has(v, 'cat'));
  pottedPlant(ctx, 226, 392, 0.9, '#7a4a9e', '#4e9a51', '#f2c14e');
}

// ---------------------------------------------------------------------
// 5. Snowy Station — a train, a clock and a snowman's scarf.
// ---------------------------------------------------------------------
function paintSnowyStation(ctx, v) {
  sky(ctx, '#a8c6dd', '#eef4fa');
  // Falling snow, seeded identically for both panels.
  let s = 31337;
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = 0; i < 90; i++) {
    circle(ctx, rand() * 560, rand() * 330, 1 + rand() * 2.2,
      'rgba(255,255,255,0.9)');
  }
  // Distant pines.
  pine(ctx, 536, 252, 1.15, '#3d7a6b', true);
  if (!has(v, 'pinestar')) star(ctx, 536, 128, 11, '#f2c14e');
  pine(ctx, 486, 258, 0.8, '#4a8a7a', true);

  // Station building with clock tower.
  rect(ctx, 30, 190, 196, 150, '#e8d9c0');
  tri(ctx, 20, 192, 236, 192, 128, 140, '#7a4a63');
  rect(ctx, 20, 186, 216, 9, '#ffffff');
  rect(ctx, 92, 84, 72, 76, '#e8d9c0');
  tri(ctx, 84, 86, 172, 86, 128, 44, '#7a4a63');
  rect(ctx, 84, 80, 88, 8, '#ffffff');
  // Clock: four o'clock, or half past five.
  circle(ctx, 128, 122, 27, '#fdf6e9');
  ctx.strokeStyle = '#54402c';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(128, 122, 27, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 128 + Math.cos(a) * 21, 122 + Math.sin(a) * 21, 1.8, '#54402c');
  }
  const hourAngle = has(v, 'clock') ? (5.5 / 12) * Math.PI * 2 : (4 / 12) * Math.PI * 2;
  const minAngle = has(v, 'clock') ? Math.PI : 0;
  line(ctx, 128, 122,
    128 + Math.sin(hourAngle) * 13, 122 - Math.cos(hourAngle) * 13,
    '#33313f', 4);
  line(ctx, 128, 122,
    128 + Math.sin(minAngle) * 19, 122 - Math.cos(minAngle) * 19,
    '#33313f', 3);
  circle(ctx, 128, 122, 3, '#d1495b');

  signBoard(ctx, 58, 202, 140, has(v, 'sign') ? 'OAKWOOD' : 'ELMWOOD',
    '#33415c', '#fdf6e9');
  if (has(v, 'bird')) bird(ctx, 188, 196, 0.95, '#33415c');
  windowPane(ctx, 48, 248, 34, 44, true);
  windowPane(ctx, 176, 248, 34, 44, true, '#c96f8a');
  rr(ctx, 108, 262, 40, 78, 16);
  ctx.fillStyle = '#5b7fa6';
  ctx.fill();
  if (!has(v, 'wreath')) {
    ctx.strokeStyle = '#2e6b5e';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(128, 292, 13, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, 118, 282, 3.5, '#d1495b');
    circle(ctx, 138, 282, 3.5, '#d1495b');
    circle(ctx, 128, 306, 3.5, '#f2c14e');
  }

  // The train, breathing steam.
  const puffs = has(v, 'steam') ? 1 : 3;
  for (let i = 0; i < puffs; i++) {
    circle(ctx, 292 + i * 22, 196 - i * 20, 11 + i * 5,
      'rgba(255,255,255,0.92)');
  }
  rect(ctx, 252, 238, 296, 78, '#3a6ea5');
  rect(ctx, 252, 238, 296, 14, '#2c5685');
  rect(ctx, 252, 226, 296, 12, '#ffffff');
  rect(ctx, 268, 204, 26, 26, '#33415c');
  rect(ctx, 262, 198, 38, 9, '#33415c');
  for (let i = 0; i < 5; i++) {
    const x = 330 + i * 44;
    const dark = i === 2 && has(v, 'trainwindow');
    rr(ctx, x, 258, 32, 30, 5);
    ctx.fillStyle = dark ? '#5a6b80' : '#ffd98a';
    ctx.fill();
    if (!dark) circle(ctx, x + 16, 276, 6, 'rgba(122,74,38,0.55)');
  }
  rect(ctx, 252, 300, 296, 10,
    has(v, 'trainstripe') ? '#f2c14e' : '#d1495b');
  for (const x of [292, 352, 452, 512]) {
    circle(ctx, x, 330, 17, '#33415c');
    circle(ctx, x, 330, 7, '#8d99ae');
  }
  circle(ctx, 262, 272, 9, '#ffe79a');
  circle(ctx, 262, 272, 15, 'rgba(255,231,154,0.35)');

  // Platform and tracks.
  rect(ctx, 0, 340, 560, 80, '#f4f8fc');
  rect(ctx, 0, 340, 560, 8, '#ffffff');
  for (let x = 240; x < 560; x += 34) rect(ctx, x, 352, 20, 6, '#8a6a52');
  line(ctx, 236, 350, 560, 350, '#6b7a8d', 3);
  line(ctx, 236, 362, 560, 362, '#6b7a8d', 3);
  ellipse(ctx, 90, 404, 70, 12, 'rgba(168,198,221,0.4)');
  ellipse(ctx, 430, 400, 90, 12, 'rgba(168,198,221,0.35)');

  // Snowman with a scarf.
  shadow(ctx, 70, 398, 34);
  circle(ctx, 70, 376, 24, '#ffffff');
  circle(ctx, 70, 338, 17, '#ffffff');
  circle(ctx, 64, 334, 2.4, '#33313f');
  circle(ctx, 76, 334, 2.4, '#33313f');
  tri(ctx, 70, 340, 70, 346, 92, 343, '#e4572e');
  rect(ctx, 54, 350, 32, 9, has(v, 'scarf') ? '#2a9d8f' : '#d1495b');
  rect(ctx, 78, 356, 9, 22, has(v, 'scarf') ? '#2a9d8f' : '#d1495b');
  if (has(v, 'scarf')) {
    // Stripes too, so the swap reads without colour vision.
    rect(ctx, 60, 350, 4, 9, '#fdf6e9');
    rect(ctx, 70, 350, 4, 9, '#fdf6e9');
    rect(ctx, 78, 364, 9, 4, '#fdf6e9');
  }
  line(ctx, 50, 368, 28, 350, '#7a5230', 4);
  line(ctx, 90, 368, 112, 348, '#7a5230', 4);
  circle(ctx, 70, 372, 3, '#33313f');
  circle(ctx, 70, 384, 3, '#33313f');

  // Suitcases waiting on the platform.
  shadow(ctx, 196, 402, 44);
  rr(ctx, 160, 366, 52, 34, 6);
  ctx.fillStyle = '#b5533c';
  ctx.fill();
  line(ctx, 160, 383, 212, 383, '#8a3f2c', 3);
  rr(ctx, 176, 338, 44, 30, 6);
  ctx.fillStyle = has(v, 'suitcase') ? '#2a9d8f' : '#7a4a9e';
  ctx.fill();
  line(ctx, 190, 338, 190, 330, '#54402c', 3.5);
  line(ctx, 206, 338, 206, 330, '#54402c', 3.5);
  line(ctx, 190, 330, 206, 330, '#54402c', 3.5);
  cat(ctx, 238, 398, 0.9, '#e08a3c', true);
}

// ---------------------------------------------------------------------
// 6. Rooftop Garden — sunset, string lights, subtle swaps.
// ---------------------------------------------------------------------
function paintRooftop(ctx, v) {
  sky(ctx, '#5c6bb0', '#f2a65a');
  sun(ctx, 452, 238, 34, false);
  cloud(ctx, 120, 64, 0.9, 'rgba(255,214,190,0.85)');
  cloud(ctx, 330, 44, 0.7, 'rgba(255,214,190,0.7)');
  if (has(v, 'kite')) {
    tri(ctx, 352, 64, 374, 88, 352, 116, '#d1495b');
    tri(ctx, 352, 64, 330, 88, 352, 116, '#f2c14e');
    ctx.strokeStyle = 'rgba(60,50,80,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(352, 116);
    ctx.quadraticCurveTo(338, 150, 352, 184);
    ctx.stroke();
    tri(ctx, 344, 140, 354, 136, 350, 148, '#2a9d8f');
    tri(ctx, 346, 166, 356, 162, 352, 174, '#e88ca0');
  }
  bird(ctx, 210, 96, 0.85, '#3a3560');
  bird(ctx, 252, 78, 0.7, '#3a3560');

  // Skyline silhouettes with lit windows.
  const buildings = [
    [0, 190, 74, 150], [84, 160, 62, 180], [156, 206, 84, 134],
    [300, 176, 70, 164], [380, 214, 66, 126], [500, 196, 60, 144],
  ];
  let s = 2024;
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (const [x, y, w, h] of buildings) {
    rect(ctx, x, y, w, h, '#4a4470');
    for (let wy = y + 14; wy < y + h - 12; wy += 24) {
      for (let wx = x + 10; wx < x + w - 10; wx += 20) {
        if (rand() > 0.45) rect(ctx, wx, wy, 9, 12, 'rgba(255,217,138,0.9)');
      }
    }
  }
  // One particular window goes dark.
  rect(ctx, 330, 214, 11, 14, has(v, 'window') ? '#4a4470' : '#ffd98a');

  // Water tower on the left roof.
  line(ctx, 52, 300, 66, 214, '#54402c', 5);
  line(ctx, 104, 300, 90, 214, '#54402c', 5);
  line(ctx, 56, 262, 100, 262, '#54402c', 4);
  rr(ctx, 44, 158, 68, 58, 8);
  ctx.fillStyle = '#9a6a42';
  ctx.fill();
  for (const dx of [58, 78, 98]) line(ctx, dx, 160, dx, 214, 'rgba(90,58,32,0.6)', 2.5);
  tri(ctx, 38, 160, 118, 160, 78, 122,
    has(v, 'tower') ? '#2a9d8f' : '#b5533c');

  // Rooftop floor and railing.
  rect(ctx, 0, 336, 560, 84, '#8a6a58');
  for (let x = 0; x <= 560; x += 70) line(ctx, x, 336, x - 14, 420, 'rgba(90,64,44,0.5)', 2);
  rect(ctx, 0, 322, 560, 8, '#54402c');
  for (let x = 12; x < 560; x += 36) rect(ctx, x, 322, 5, 26, '#6b4f36');

  // String lights sagging over the garden; one bulb swaps colour.
  lanternString(ctx, 24, 120, 536, 108,
    ['#f2c14e', '#f2994a', '#e88ca0', '#f2c14e'],
    has(v, 'bulb') ? 6 : -1, '#6aa8d8');

  // Hanging herb pots from a pergola beam.
  rect(ctx, 176, 128, 150, 8, '#6b4f36');
  rect(ctx, 182, 128, 8, 208, '#6b4f36');
  rect(ctx, 312, 128, 8, 208, '#6b4f36');
  const herb = (x) => {
    line(ctx, x, 136, x, 158, '#54402c', 2);
    pottedPlant(ctx, x, 186, 0.8, '#c96f4a', '#5da85f');
  };
  herb(212);
  if (!has(v, 'herbs')) herb(251);
  herb(290);

  // Pigeons on the railing; one flies off.
  const pigeon = (x) => {
    ellipse(ctx, x, 312, 13, 9, '#8d99ae');
    circle(ctx, x + 11, 304, 6, '#6b7a8d');
    tri(ctx, x + 16, 304, x + 22, 306, x + 16, 308, '#f2994a');
    tri(ctx, x - 12, 310, x - 24, 304, x - 12, 318, '#6b7a8d');
    circle(ctx, x + 12, 303, 1.6, '#26303f');
  };
  pigeon(128);
  pigeon(162);
  if (!has(v, 'pigeons')) pigeon(196);

  // The cat on the railing, a shade darker in the twin.
  cat(ctx, 356, 324, 1.05, has(v, 'cat') ? '#4e3d33' : '#c9a87c');

  // Telescope aimed at the first stars.
  const tilt = has(v, 'telescope') ? -0.18 : -0.62;
  shadow(ctx, 472, 392, 40);
  line(ctx, 472, 348, 448, 392, '#54402c', 4);
  line(ctx, 472, 348, 496, 392, '#54402c', 4);
  line(ctx, 472, 348, 472, 394, '#54402c', 4);
  ctx.save();
  ctx.translate(472, 344);
  ctx.rotate(tilt);
  rr(ctx, -8, -14, 78, 24, 10);
  ctx.fillStyle = '#b5533c';
  ctx.fill();
  rect(ctx, 52, -14, 10, 24, '#f2c14e');
  rect(ctx, -22, -8, 16, 12, '#33415c');
  ctx.restore();

  // Planters along the front.
  const planter = (x, blooms) => {
    rect(ctx, x - 40, 384, 80, 26, '#7a5230');
    rect(ctx, x - 44, 378, 88, 10, '#8a5f3a');
    for (let i = -2; i <= 2; i++) {
      ellipse(ctx, x + i * 15, 368 - (2 - Math.abs(i)) * 4, 10, 13, '#4e9a51');
    }
    if (blooms) {
      circle(ctx, x - 22, 362, 5, blooms);
      circle(ctx, x + 4, 354, 5, blooms);
      circle(ctx, x + 26, 364, 5, blooms);
    }
  };
  planter(96, has(v, 'blooms') ? '#6aa8d8' : '#e88ca0');
  planter(252, '#f2c14e');
  // Bucket of water by the planters.
  shadow(ctx, 356, 404, 26);
  tri(ctx, 338, 372, 374, 372, 368, 402, has(v, 'bucket') ? '#d1495b' : '#2a7f9e');
  tri(ctx, 338, 372, 344, 402, 368, 402, has(v, 'bucket') ? '#d1495b' : '#2a7f9e');
  ellipse(ctx, 356, 372, 18, 5, '#a8d8ea');
  pottedPlant(ctx, 520, 402, 0.95, '#c96f4a', '#4e9a51', '#f2994a');
}

export const PANEL_W = 560;
export const PANEL_H = 420;

export const LEVELS = [
  {
    id: 'bakers-row',
    name: "Dawn on Baker's Row",
    subtitle: 'The bakery is opening. Something is off.',
    timeLimit: 150,
    paint: paintBakersRow,
    diffs: [
      { id: 'sun', x: 78, y: 72, r: 46, label: 'The sun lost its rays' },
      { id: 'cloud', x: 498, y: 112, r: 36, label: 'A cloud drifted away' },
      { id: 'sign', x: 280, y: 209, r: 40, label: 'The shop sign changed its word' },
      { id: 'awning', x: 280, y: 250, r: 44, w: 168, h: 44, label: 'The awning changed colour' },
      { id: 'door', x: 71, y: 310, r: 34, label: 'The blue door turned green' },
      { id: 'cat', x: 150, y: 322, r: 34, label: 'The cat changed its coat' },
      { id: 'lamp', x: 512, y: 296, r: 34, label: 'The lamp went out' },
      { id: 'balloon', x: 452, y: 148, r: 34, label: 'A balloon appeared' },
    ],
  },
  {
    id: 'harbor-dusk',
    name: 'Harbor at Dusk',
    subtitle: 'Boats coming home, details slipping away.',
    timeLimit: 165,
    paint: paintHarbor,
    diffs: [
      { id: 'moon', x: 478, y: 62, r: 36, label: 'The moon flipped sides' },
      { id: 'gull', x: 362, y: 92, r: 28, label: 'An extra gull joined' },
      { id: 'lighthouse', x: 70, y: 186, r: 46, label: 'The lighthouse stripes changed' },
      { id: 'flag', x: 296, y: 160, r: 30, label: 'The flag changed colour' },
      { id: 'sail', x: 318, y: 226, r: 44, label: 'The sail band changed colour' },
      { id: 'smallboat', x: 454, y: 350, r: 40, label: 'The little boat was repainted' },
      { id: 'buoy', x: 150, y: 334, r: 32, label: 'The buoy vanished' },
      { id: 'crates', x: 61, y: 342, r: 38, label: 'A crate was carried off' },
      { id: 'rope', x: 520, y: 392, r: 30, label: 'The rope coil changed colour' },
    ],
  },
  {
    id: 'glasshouse',
    name: 'The Glasshouse',
    subtitle: 'Warm air, green leaves, quiet tricks.',
    timeLimit: 180,
    paint: paintGlasshouse,
    diffs: [
      { id: 'rosewindow', x: 280, y: 92, r: 40, label: 'One rose-window petal changed' },
      { id: 'basket', x: 140, y: 82, r: 38, label: 'A hanging basket is gone' },
      { id: 'vine', x: 56, y: 220, r: 44, w: 64, h: 190, label: 'The vine lost its blooms' },
      { id: 'butterfly', x: 424, y: 152, r: 30, label: 'A second butterfly arrived' },
      { id: 'sunflower', x: 505, y: 208, r: 40, label: 'The sunflower changed colour' },
      { id: 'snail', x: 205, y: 296, r: 28, label: 'A snail is touring the leaf' },
      { id: 'cat', x: 280, y: 306, r: 38, label: 'The napping cat changed colour' },
      { id: 'can', x: 462, y: 368, r: 38, label: 'The watering can was repainted' },
      { id: 'flowers', x: 124, y: 392, r: 52, label: 'A flower patch changed colour' },
    ],
  },
  {
    id: 'night-market',
    name: 'The Night Market',
    subtitle: 'Lantern light hides as much as it shows.',
    timeLimit: 195,
    paint: paintNightMarket,
    diffs: [
      { id: 'moon', x: 70, y: 62, r: 38, label: 'The moon flipped sides' },
      { id: 'star', x: 472, y: 56, r: 28, label: 'A bright star appeared' },
      { id: 'lantern', x: 280, y: 127, r: 32, label: 'One lantern changed colour' },
      { id: 'awning', x: 115, y: 188, r: 46, label: 'The spice canopy changed colour' },
      { id: 'umbrella', x: 508, y: 156, r: 40, label: 'The paper umbrella changed colour' },
      { id: 'bunting', x: 447, y: 216, r: 34, label: 'A pennant changed colour' },
      { id: 'steam', x: 410, y: 268, r: 34, label: 'The dumpling steam stopped' },
      { id: 'jars', x: 180, y: 312, r: 40, label: 'A spice jar is missing' },
      { id: 'arrow', x: 280, y: 294, r: 42, label: 'The arrow points the other way' },
      { id: 'cat', x: 332, y: 362, r: 32, label: 'The market cat fell asleep' },
    ],
  },
  {
    id: 'snowy-station',
    name: 'Snowy Station',
    subtitle: 'The evening train, and ten small lies.',
    timeLimit: 210,
    paint: paintSnowyStation,
    diffs: [
      { id: 'clock', x: 128, y: 122, r: 36, label: 'The station clock jumped' },
      { id: 'pinestar', x: 536, y: 128, r: 28, label: 'The pine lost its star' },
      { id: 'sign', x: 128, y: 215, r: 46, w: 148, h: 40, label: 'The station name changed' },
      { id: 'bird', x: 188, y: 196, r: 26, label: 'A bird landed on the sign' },
      { id: 'steam', x: 306, y: 182, r: 42, label: 'The steam thinned out' },
      { id: 'trainwindow', x: 434, y: 273, r: 32, label: 'One train window went dark' },
      { id: 'trainstripe', x: 400, y: 305, r: 40, w: 296, h: 34, label: 'The train stripe changed colour' },
      { id: 'wreath', x: 128, y: 292, r: 30, label: 'The door wreath is gone' },
      { id: 'scarf', x: 70, y: 350, r: 34, label: "The snowman's scarf changed" },
      { id: 'suitcase', x: 198, y: 352, r: 36, label: 'A suitcase changed colour' },
    ],
  },
  {
    id: 'rooftop-garden',
    name: 'Rooftop Garden',
    subtitle: 'Last light over the city. Look closely.',
    timeLimit: 225,
    paint: paintRooftop,
    diffs: [
      { id: 'kite', x: 352, y: 90, r: 38, label: 'A kite appeared' },
      { id: 'bulb', x: 399, y: 140, r: 32, label: 'One string-light bulb changed' },
      { id: 'tower', x: 78, y: 142, r: 44, label: 'The water-tower roof changed' },
      { id: 'herbs', x: 251, y: 168, r: 36, label: 'A hanging herb pot is gone' },
      { id: 'window', x: 335, y: 221, r: 28, label: 'A skyline window went dark' },
      { id: 'pigeons', x: 196, y: 308, r: 34, label: 'One pigeon flew off' },
      { id: 'cat', x: 356, y: 296, r: 36, label: "The cat's coat darkened" },
      { id: 'telescope', x: 490, y: 326, r: 46, w: 120, h: 80, label: 'The telescope tilted down' },
      { id: 'blooms', x: 96, y: 366, r: 44, label: 'The planter blooms changed' },
      { id: 'bucket', x: 356, y: 386, r: 32, label: 'The bucket changed colour' },
    ],
  },
];
