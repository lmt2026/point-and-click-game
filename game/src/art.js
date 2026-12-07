// Every picture in the game is painted here in code: dusk skies, the sea, the
// lighthouse, the cottage, the workshop and the lamp room, plus Wren, Old Finn and
// the inventory icons. No image files anywhere. Painting is deterministic: the
// same seed always gives the same frame, so screenshots are reproducible.
import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

/** mulberry32: a small seeded random generator for stable grain and waves. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function sky(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT * 0.62);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT * 0.62);
}

function stars(ctx, seed, count, ymax) {
  const r = rng(seed);
  ctx.fillStyle = 'rgba(255,244,214,0.85)';
  for (let i = 0; i < count; i += 1) {
    const s = r() * 1.8 + 0.6;
    ctx.globalAlpha = 0.35 + r() * 0.6;
    ctx.fillRect(r() * VIEW_WIDTH, r() * ymax, s, s);
  }
  ctx.globalAlpha = 1;
}

function sun(ctx, x, y, radius, color) {
  const g = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius * 2.4);
  g.addColorStop(0, color);
  g.addColorStop(0.35, 'rgba(255,150,80,0.45)');
  g.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - radius * 2.5, y - radius * 2.5, radius * 5, radius * 5);
  ctx.fillStyle = color;
  ellipse(ctx, x, y, radius, radius);
}

function gulls(ctx, seed, t) {
  const r = rng(seed);
  ctx.strokeStyle = 'rgba(30,20,30,0.85)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i += 1) {
    const x = 120 + r() * 900 + Math.sin(t * 0.25 + i * 2.1) * 26;
    const y = 70 + r() * 130;
    const w = 9 + r() * 7;
    const flap = Math.sin(t * 5 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(x - w, y - flap);
    ctx.quadraticCurveTo(x - w * 0.4, y + 3, x, y);
    ctx.quadraticCurveTo(x + w * 0.4, y + 3, x + w, y - flap);
    ctx.stroke();
  }
}

/** The sea with slow animated wave bands; `t` is seconds. */
function sea(ctx, y, t, seed) {
  const g = ctx.createLinearGradient(0, y, 0, VIEW_HEIGHT);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, y, VIEW_WIDTH, VIEW_HEIGHT - y);
  const r = rng(seed);
  for (let band = 0; band < 7; band += 1) {
    const by = y + 14 + band * 16;
    ctx.strokeStyle = `rgba(255,220,170,${0.10 + band * 0.012})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_WIDTH; x += 16) {
      const yy = by + Math.sin(x * 0.02 + t * 0.9 + band * 1.3) * 3 + Math.sin(x * 0.006 - t * 0.4) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // A distant ship, small on the horizon.
  const sx = 980 + Math.sin(t * 0.08) * 6;
  ctx.fillStyle = '#1c2436';
  ctx.fillRect(sx - 34, y + 2, 68, 10);
  ctx.fillRect(sx - 6, y - 26, 4, 28);
  ctx.fillStyle = '#f7e8c8';
  ctx.fillRect(sx - 22, y + 4, 8, 5);
  ctx.fillRect(sx + 8, y + 4, 8, 5);
}

/** The lighthouse on its rock, drawn once and reused by the cliff scene. */
function lighthouse(ctx, x, baseY, lit) {
  // Rock.
  ctx.fillStyle = PALETTE.cliffDark;
  ctx.beginPath();
  ctx.moveTo(x - 120, baseY);
  ctx.lineTo(x - 78, baseY - 96);
  ctx.lineTo(x + 78, baseY - 96);
  ctx.lineTo(x + 122, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cliffLight;
  ctx.beginPath();
  ctx.moveTo(x - 78, baseY - 96);
  ctx.lineTo(x - 40, baseY - 96);
  ctx.lineTo(x - 60, baseY - 30);
  ctx.lineTo(x - 88, baseY);
  ctx.closePath();
  ctx.fill();
  // Tower: white with two red bands.
  const w = 74;
  const top = baseY - 330;
  ctx.fillStyle = '#f3ead6';
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY - 96);
  ctx.lineTo(x - w / 2 + 10, top);
  ctx.lineTo(x + w / 2 - 10, top);
  ctx.lineTo(x + w / 2, baseY - 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b3372e';
  ctx.fillRect(x - w / 2 + 4, baseY - 210, w - 8, 34);
  ctx.fillRect(x - w / 2 + 7, baseY - 300, w - 14, 26);
  // Gallery + lamp room.
  ctx.fillStyle = '#2b2b33';
  ctx.fillRect(x - 46, top - 14, 92, 16);
  ctx.fillRect(x - 34, top - 62, 68, 50);
  if (lit) {
    const g = ctx.createRadialGradient(x, top - 38, 4, x, top - 38, 130);
    g.addColorStop(0, 'rgba(255,215,106,0.95)');
    g.addColorStop(0.4, 'rgba(255,190,80,0.35)');
    g.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 140, top - 170, 280, 260);
  }
  ctx.fillStyle = lit ? '#ffe9a3' : '#3a3f4a';
  ctx.fillRect(x - 26, top - 56, 52, 38);
  ctx.strokeStyle = '#2b2b33';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 26, top - 56, 52, 38);
  ctx.beginPath();
  ctx.moveTo(x - 34, top - 62);
  ctx.lineTo(x, top - 84);
  ctx.lineTo(x + 34, top - 62);
  ctx.closePath();
  ctx.fillStyle = '#2b2b33';
  ctx.fill();
  // Door + tiny windows.
  ctx.fillStyle = '#3a2b3f';
  ctx.fillRect(x - 11, baseY - 140, 22, 44);
  ctx.fillStyle = lit ? '#ffd76a' : '#20242e';
  ctx.fillRect(x - 8, baseY - 262, 16, 20);
  ctx.fillRect(x - 8, baseY - 178, 16, 20);
}

/** Wren, the keeper's apprentice: dark blue cloak, red scarf, hair bun. */
export function drawWren(ctx, x, y, facing, walkPhase, t) {
  const bob = walkPhase === null ? Math.sin(t * 2) * 1.2 : Math.abs(Math.sin(walkPhase)) * 3;
  const legSwing = walkPhase === null ? 0 : Math.sin(walkPhase) * 7;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Legs.
  ctx.strokeStyle = '#2c2430';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(-4 + legSwing * 0.4, 0);
  ctx.moveTo(0, -26);
  ctx.lineTo(4 - legSwing * 0.4, 0);
  ctx.stroke();
  // Cloak.
  ctx.fillStyle = '#2e4a7a';
  ctx.beginPath();
  ctx.moveTo(-11, -58);
  ctx.quadraticCurveTo(-14, -30, -9, -22);
  ctx.lineTo(9, -22);
  ctx.quadraticCurveTo(14, -30, 11, -58);
  ctx.closePath();
  ctx.fill();
  // Scarf, fluttering.
  ctx.strokeStyle = '#c93b2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-2, -54);
  ctx.quadraticCurveTo(-14 - Math.sin(t * 3) * 3, -50, -20 - Math.sin(t * 3) * 4, -46 + Math.cos(t * 2.4) * 2);
  ctx.stroke();
  // Head + bun.
  ctx.fillStyle = '#e8b98d';
  ellipse(ctx, 3, -66, 8.5, 9);
  ctx.fillStyle = '#3a2a1e';
  ellipse(ctx, 1, -70, 9, 6.5);
  ellipse(ctx, -5, -76, 4, 4);
  // Lantern in hand (unlit until the end).
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(8, -44);
  ctx.lineTo(16, -38);
  ctx.stroke();
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(13, -38, 7, 10);
  ctx.fillStyle = '#ffd76a';
  ctx.globalAlpha = 0.25;
  ctx.fillRect(14, -37, 5, 8);
  ctx.globalAlpha = 1;
  ctx.restore();
}

/** Old Finn: yellow oilskin, grey beard, flat cap. */
export function drawFinn(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.4) * 0.8);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(-14, -62);
  ctx.quadraticCurveTo(-17, -28, -11, -24);
  ctx.lineTo(11, -24);
  ctx.quadraticCurveTo(17, -28, 14, -62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6d1a';
  ctx.fillRect(-14, -30, 28, 4);
  ctx.fillStyle = '#e8b98d';
  ellipse(ctx, 0, -70, 9, 9.5);
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.ellipse(1, -63, 7, 5, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#4a4a4a';
  ctx.beginPath();
  ctx.ellipse(0, -77, 11, 4.5, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-11, -79, 22, 3);
  // Fishing rod leaning on his shoulder.
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(14, -20);
  ctx.lineTo(30, -92);
  ctx.stroke();
  ctx.restore();
}

// ---- scene painters: paintScene(ctx, sceneId, game, t) ----

export function paintCliff(ctx, game, t) {
  const lit = game.flags.lampLit;
  sky(ctx, PALETTE.skyTop, PALETTE.skyMid, PALETTE.skyLow);
  stars(ctx, 7, 90, 150);
  sun(ctx, 300, 300, 34, '#ffb36b');
  sea(ctx, 330, t, 11);
  gulls(ctx, 21, t);
  // Headland on the right with the lighthouse.
  ctx.fillStyle = PALETTE.cliffDark;
  ctx.beginPath();
  ctx.moveTo(880, 612);
  ctx.lineTo(940, 470);
  ctx.lineTo(1080, 400);
  ctx.lineTo(1280, 420);
  ctx.lineTo(1280, 612);
  ctx.closePath();
  ctx.fill();
  lighthouse(ctx, 1120, 470, lit);
  // Grassy cliff top on the left.
  ctx.fillStyle = PALETTE.grass;
  ctx.beginPath();
  ctx.moveTo(0, 612);
  ctx.lineTo(0, 520);
  ctx.quadraticCurveTo(240, 470, 480, 520);
  ctx.quadraticCurveTo(700, 560, 900, 560);
  ctx.lineTo(900, 612);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d5a2e';
  ctx.beginPath();
  ctx.moveTo(0, 612);
  ctx.lineTo(0, 560);
  ctx.quadraticCurveTo(300, 520, 620, 566);
  ctx.lineTo(900, 566);
  ctx.lineTo(900, 612);
  ctx.closePath();
  ctx.fill();
  // Cottage with a warm window.
  ctx.fillStyle = '#e8d9b0';
  ctx.fillRect(120, 470, 190, 110);
  ctx.fillStyle = '#8a4a2e';
  ctx.beginPath();
  ctx.moveTo(104, 472);
  ctx.lineTo(215, 420);
  ctx.lineTo(326, 472);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(150, 500, 34, 30);
  ctx.fillRect(240, 500, 34, 30);
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 3;
  ctx.strokeRect(150, 500, 34, 30);
  ctx.strokeRect(240, 500, 34, 30);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(196, 520, 26, 60);
  // Shed.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(360, 520, 90, 66);
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(352, 522);
  ctx.lineTo(405, 492);
  ctx.lineTo(458, 522);
  ctx.closePath();
  ctx.fill();
  // Path stones.
  ctx.fillStyle = 'rgba(247,232,200,0.5)';
  const r = rng(31);
  for (let i = 0; i < 14; i += 1) {
    ellipse(ctx, 250 + i * 46 + r() * 10, 600 + r() * 10, 16, 6);
  }
  // Doormat.
  ctx.fillStyle = '#7a4a3a';
  rr(ctx, 176, 584, 66, 14, 4);
  // Oil can by the shed.
  ctx.fillStyle = '#3f6b4a';
  rr(ctx, 448, 556, 26, 30, 4);
  ctx.fillRect(448, 546, 18, 8);
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(468, 560, 12, 6);
}

export function paintWorkshop(ctx, game, t) {
  // Warm interior.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  g.addColorStop(0, '#3a2a1a');
  g.addColorStop(1, '#241a10');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Plank walls.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_WIDTH; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 46);
    ctx.lineTo(x, 620);
    ctx.stroke();
  }
  // Window with the storm sea.
  ctx.fillStyle = '#0e2438';
  ctx.fillRect(980, 120, 190, 170);
  ctx.fillStyle = '#2f6f8f';
  ctx.fillRect(980, 230, 190, 60);
  ctx.fillStyle = '#f7e8c8';
  ctx.globalAlpha = 0.8;
  ctx.fillRect(1040, 150, 10, 10);
  ctx.fillRect(1100, 180, 8, 8);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 8;
  ctx.strokeRect(980, 120, 190, 170);
  ctx.beginPath();
  ctx.moveTo(1075, 120);
  ctx.lineTo(1075, 290);
  ctx.moveTo(980, 205);
  ctx.lineTo(1170, 205);
  ctx.stroke();
  // Hanging lamp glow.
  const glow = ctx.createRadialGradient(640, 150, 10, 640, 150, 320);
  glow.addColorStop(0, 'rgba(255,205,110,0.30)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(300, 0, 680, 420);
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 46);
  ctx.lineTo(640, 110);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ellipse(ctx, 640, 132, 16, 20);
  ctx.fillStyle = '#2b2b33';
  ctx.fillRect(624, 106, 32, 10);
  // Workbench.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(120, 470, 330, 26);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(140, 496, 18, 120);
  ctx.fillRect(410, 496, 18, 120);
  ctx.fillStyle = '#c9c9c9';
  ctx.fillRect(170, 440, 90, 12);
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(300, 446, 60, 24);
  // Flint on the bench.
  ctx.fillStyle = '#5a5a5a';
  ctx.beginPath();
  ctx.moveTo(380, 470);
  ctx.lineTo(402, 452);
  ctx.lineTo(418, 470);
  ctx.closePath();
  ctx.fill();
  // Drawer cabinet.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(560, 420, 170, 200);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(560, 420, 170, 200);
  ctx.beginPath();
  ctx.moveTo(560, 486);
  ctx.lineTo(730, 486);
  ctx.moveTo(560, 553);
  ctx.lineTo(730, 553);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ellipse(ctx, 645, 453, 10, 5);
  ellipse(ctx, 645, 519, 10, 5);
  ellipse(ctx, 645, 586, 10, 5);
  // Shelf with jars.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(820, 300, 130, 14);
  ctx.fillStyle = '#7a9a6a';
  ctx.fillRect(830, 268, 24, 32);
  ctx.fillStyle = '#9a7a5a';
  ctx.fillRect(866, 262, 24, 38);
  ctx.fillStyle = '#6a8a9a';
  ctx.fillRect(902, 272, 24, 28);
  // Ceiling hatch + ladder.
  ctx.fillStyle = '#1a120a';
  ctx.fillRect(880, 46, 130, 46);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.strokeRect(880, 46, 130, 46);
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(900, 92);
  ctx.lineTo(900, 620);
  ctx.moveTo(940, 92);
  ctx.lineTo(940, 620);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let y = 130; y < 620; y += 56) {
    ctx.beginPath();
    ctx.moveTo(900, y);
    ctx.lineTo(940, y);
    ctx.stroke();
  }
  // Note pinned on the wall.
  ctx.fillStyle = PALETTE.cream;
  ctx.save();
  ctx.translate(790, 380);
  ctx.rotate(-0.06);
  ctx.fillRect(0, 0, 54, 66);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(8, 14 + i * 12);
    ctx.lineTo(46, 14 + i * 12);
    ctx.stroke();
  }
  ctx.restore();
  // Rug.
  ctx.fillStyle = '#7e2553';
  rr(ctx, 420, 640, 300, 26, 12);
  ctx.fillStyle = '#c93b2e';
  rr(ctx, 450, 646, 240, 14, 7);
  // Floor.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(0, 620, VIEW_WIDTH, 100);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let x = 0; x < VIEW_WIDTH; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 620);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }
}

export function paintLamp(ctx, game, t) {
  const lit = game.flags.lampLit;
  // Round room: dark brass walls, ring of windows on the storm.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  g.addColorStop(0, lit ? '#5a4a2a' : '#241d1a');
  g.addColorStop(1, '#120e0c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Windows.
  const winXs = [90, 330, 570, 810, 1050];
  for (const wx of winXs) {
    ctx.fillStyle = '#0e2438';
    rr(ctx, wx, 120, 130, 210, 60);
    ctx.fillStyle = '#2f6f8f';
    ctx.fillRect(wx + 8, 260, 114, 62);
    ctx.fillStyle = 'rgba(255,220,170,0.5)';
    ctx.fillRect(wx + 20, 150, 6, 6);
    ctx.fillRect(wx + 90, 190, 6, 6);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx + 65, 120);
    ctx.lineTo(wx + 65, 330);
    ctx.stroke();
    ctx.strokeRect(wx, 120, 130, 210);
  }
  // Ship out at sea through the middle window.
  ctx.fillStyle = '#1c2436';
  ctx.fillRect(592, 286, 60, 9);
  ctx.fillRect(618, 262, 3, 24);
  // Floor.
  ctx.fillStyle = '#2e2620';
  ctx.beginPath();
  ctx.ellipse(640, 660, 560, 60, 0, 0, Math.PI * 2);
  ctx.fill();
  // The great lamp: brass pedestal + Fresnel lens.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(590, 520, 100, 110);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(576, 500, 128, 22);
  ctx.fillRect(600, 470, 80, 32);
  if (lit) {
    const beam = ctx.createLinearGradient(640, 360, 1280, 300);
    beam.addColorStop(0, 'rgba(255,225,140,0.55)');
    beam.addColorStop(1, 'rgba(255,225,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(640, 330);
    ctx.lineTo(1280, 180);
    ctx.lineTo(1280, 420);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(640, 380, 10, 640, 380, 260);
    glow.addColorStop(0, 'rgba(255,225,140,0.9)');
    glow.addColorStop(1, 'rgba(255,225,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(380, 120, 520, 520);
  }
  // Lens rings.
  ctx.fillStyle = lit ? '#ffe9a3' : '#3a4a55';
  ellipse(ctx, 640, 380, 62, 92);
  ctx.strokeStyle = lit ? '#d9a441' : '#20242e';
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(640, 380, 62, 30 + i * 22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(640, 288);
  ctx.lineTo(640, 472);
  ctx.stroke();
  // Oil reservoir + wick holder at the base.
  ctx.fillStyle = '#4a4a4a';
  rr(ctx, 700, 540, 60, 40, 6);
  if (game.flags.oilIn) {
    ctx.fillStyle = '#8a6a2a';
    rr(ctx, 706, 548, 48, 24, 4);
  }
  ctx.fillStyle = '#c9c9c9';
  ctx.fillRect(636, 452, 8, 20);
  if (game.flags.wickIn) {
    ctx.fillStyle = PALETTE.cream;
    ctx.fillRect(632, 436, 16, 20);
  }
  // Hatch down (bottom left).
  ctx.fillStyle = '#1a120a';
  rr(ctx, 90, 600, 120, 26, 6);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(90, 600, 120, 26);
  // Rope + tools.
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1060, 420);
  ctx.quadraticCurveTo(1090, 520, 1050, 620);
  ctx.stroke();
}

/** Small vector icons for the inventory strip, drawn per item id. */
export function drawItemIcon(ctx, itemId, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(22, 24, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(30, 32);
    ctx.lineTo(50, 52);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(42, 44);
    ctx.lineTo(48, 38);
    ctx.moveTo(47, 49);
    ctx.lineTo(53, 43);
    ctx.stroke();
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#3f6b4a';
    rr(ctx, 14, 20, 30, 30, 6);
    ctx.fillRect(20, 10, 16, 12);
    ctx.strokeStyle = '#2c4a34';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(44, 24);
    ctx.quadraticCurveTo(56, 24, 54, 38);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(46, 34, 10, 5);
  } else if (itemId === 'wick') {
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(16, 46);
    ctx.quadraticCurveTo(32, 14, 48, 40);
    ctx.stroke();
    ctx.strokeStyle = '#c9a441';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(16, 52);
    ctx.lineTo(48, 52);
    ctx.stroke();
  } else if (itemId === 'flint') {
    ctx.fillStyle = '#5a5a5a';
    ctx.beginPath();
    ctx.moveTo(14, 50);
    ctx.lineTo(28, 16);
    ctx.lineTo(46, 22);
    ctx.lineTo(52, 48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a8a8a';
    ctx.beginPath();
    ctx.moveTo(28, 16);
    ctx.lineTo(38, 30);
    ctx.lineTo(30, 40);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
