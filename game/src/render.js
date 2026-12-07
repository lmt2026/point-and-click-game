// The renderer: one frame of the game. It paints the scene, the hotspot markers
// that make the game readable at a glance, Wren and Finn, the top bar, the
// inventory strip and the dialogue box. Nothing here changes state.
import { HUD, PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { ITEMS, SCENES } from './data.js';
import { drawFinn, drawItemIcon, drawWren, paintCliff, paintLamp, paintWorkshop } from './art.js';

const PAINTERS = { cliff: paintCliff, workshop: paintWorkshop, lamp: paintLamp };

function text(ctx, str, x, y, size, color, align = 'left', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function render(ctx, G, t, mouse) {
  const state = G.state;
  const scene = SCENES[state.scene];

  // Scene.
  PAINTERS[state.scene](ctx, G, t);
  // Vignette: a painted frame around every scene.
  const vg = ctx.createRadialGradient(640, 360, 320, 640, 360, 780);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10,6,12,0.38)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // Finn stands on the cliff path.
  if (state.scene === 'cliff') drawFinn(ctx, 640, 580, t);

  // The dialogue box sits low; characters are drawn over it so Wren and Finn
  // stay visible while they talk, then the hotspot markers on top of all.
  drawDialogue(ctx, G);

  // Wren.
  const w = state.wren;
  drawWren(ctx, w.x, w.y, w.facing, w.walking ? w.phase : null, t);

  drawHotspotMarkers(ctx, G, t, mouse);

  drawTopBar(ctx, G);
  drawInventory(ctx, G, mouse);
  if (state.showHelp) drawHelp(ctx, G);
  if (state.won && !state.dialogue.open) drawEnding(ctx, G);
  drawHoverLabel(ctx, G, mouse);
}

function drawHotspotMarkers(ctx, G, t, mouse) {
  const state = G.state;
  const scene = SCENES[state.scene];
  const hovered = state.hover && state.hover.kind === 'hotspot' ? state.hover.hotspot : null;
  for (const h of scene.hotspots) {
    if (h.visible && !h.visible(G)) continue;
    const isHover = hovered === h;
    const pulse = 0.55 + Math.sin(t * 2.4 + h.x) * 0.25;
    const r = 13 + (isHover ? 5 : 0) + Math.sin(t * 2.4 + h.x) * 1.5;
    ctx.save();
    ctx.globalAlpha = isHover ? 0.95 : 0.5 + pulse * 0.3;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(h.x, h.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (isHover) {
      const label = G.hoverLabelFor(h);
      ctx.font = '15px Georgia, serif';
      const w = ctx.measureText(label).width + 18;
      const lx = Math.max(8, Math.min(VIEW_WIDTH - w - 8, h.x - w / 2));
      const ly = Math.max(54, h.y - r - 30);
      ctx.fillStyle = 'rgba(20,14,10,0.88)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 26, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd76a';
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx + 9, ly + 14);
    }
  }
}

function drawTopBar(ctx, G) {
  const state = G.state;
  ctx.fillStyle = 'rgba(16,10,14,0.82)';
  ctx.fillRect(0, 0, VIEW_WIDTH, HUD.topBarHeight);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, HUD.topBarHeight, VIEW_WIDTH, 2);
  text(ctx, 'The Last Light of Gull Rock', 16, 29, 20, '#f7e8c8');
  text(ctx, SCENES[state.scene].name, 430, 29, 15, '#c9b48a');
  // Objective, right side.
  ctx.font = '14px Georgia, serif';
  const ow = ctx.measureText(state.objective).width;
  text(ctx, state.objective, VIEW_WIDTH - 190 - ow, 29, 14, '#e8d9b0');
  // Buttons: hint, help, sound.
  drawTopButton(ctx, 'Hint', VIEW_WIDTH - 178, 8, 52, state.hover && state.hover.kind === 'button' && state.hover.button === 'hint');
  drawTopButton(ctx, '?', VIEW_WIDTH - 118, 8, 30, state.hover && state.hover.kind === 'button' && state.hover.button === 'help');
  drawTopButton(ctx, G.sound.muted ? 'Muted' : 'Sound', VIEW_WIDTH - 80, 8, 64, state.hover && state.hover.kind === 'button' && state.hover.button === 'sound');
}

function drawTopButton(ctx, label, x, y, w, hover) {
  ctx.fillStyle = hover ? '#8a6a45' : '#4a3220';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 30, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + 20, 14, '#f7e8c8', 'center');
}

export function topButtonAt(x, y) {
  if (y < 8 || y > 38) return null;
  if (x >= VIEW_WIDTH - 178 && x <= VIEW_WIDTH - 126) return 'hint';
  if (x >= VIEW_WIDTH - 118 && x <= VIEW_WIDTH - 88) return 'help';
  if (x >= VIEW_WIDTH - 80 && x <= VIEW_WIDTH - 16) return 'sound';
  return null;
}

function drawInventory(ctx, G, mouse) {
  const state = G.state;
  const y = HUD.inventoryY;
  ctx.fillStyle = 'rgba(16,10,14,0.88)';
  ctx.fillRect(0, y, VIEW_WIDTH, HUD.inventoryHeight);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(0, y, VIEW_WIDTH, 2);
  text(ctx, 'Satchel', 16, y + 34, 16, '#c9b48a');
  const startX = 110;
  state.inventory.forEach((id, i) => {
    const x = startX + i * (HUD.slotSize + HUD.slotGap);
    const isSelected = state.selected === id;
    const isHover = mouse && mouse.x >= x && mouse.x <= x + HUD.slotSize && mouse.y >= y + 10 && mouse.y <= y + 10 + HUD.slotSize;
    ctx.fillStyle = isSelected ? '#6b4a2f' : isHover ? '#3a2a1a' : '#241a10';
    ctx.beginPath();
    ctx.roundRect(x, y + 10, HUD.slotSize, HUD.slotSize, 8);
    ctx.fill();
    ctx.strokeStyle = isSelected ? '#ffd76a' : '#8a6a45';
    ctx.lineWidth = isSelected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, id, x, y + 10, HUD.slotSize);
    text(ctx, ITEMS[id].name, x + HUD.slotSize / 2, y + 78, 12, isSelected ? '#ffd76a' : '#e8d9b0', 'center');
  });
  if (state.inventory.length === 0) {
    text(ctx, 'Nothing yet — click things in the world to pick them up.', 110, y + 44, 15, '#8a7a5a');
  }
  if (state.selected) {
    text(ctx, `${ITEMS[state.selected].name} selected — click something to use it, or click it again to put it away.`, 560, y + 44, 14, '#ffd76a');
  }
}

function drawDialogue(ctx, G) {
  const state = G.state;
  // Once the game is won the ending panel speaks; the old narration would lie.
  if (state.won && !state.dialogue.open) return;
  const boxY = VIEW_HEIGHT - HUD.inventoryHeight - 148;
  let who = '';
  let body = '';
  if (state.dialogue.open) {
    const line = state.dialogue.current;
    who = line.who;
    body = line.text.slice(0, state.dialogue.shown);
  } else if (state.narration) {
    who = state.narrationWho;
    body = state.narration;
  } else return;
  ctx.fillStyle = 'rgba(16,10,14,0.88)';
  ctx.beginPath();
  ctx.roundRect(90, boxY, VIEW_WIDTH - 180, 132, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, who, 116, boxY + 30, 16, '#ffd76a');
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f7e8c8';
  const lines = wrapText(ctx, body, VIEW_WIDTH - 240);
  lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, 116, boxY + 62 + i * 26));
  if (state.dialogue.open) {
    text(ctx, state.dialogue.lineDone ? '▼ click to continue' : '…', VIEW_WIDTH - 300, boxY + 116, 13, '#c9b48a', 'right');
  }
}

function drawHelp(ctx, G) {
  ctx.fillStyle = 'rgba(10,6,12,0.78)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.roundRect(340, 150, 600, 380, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'How to play', 640, 200, 26, '#ffd76a', 'center');
  const lines = [
    'Click a glowing spot to walk over and look, take, talk or use it.',
    'Click an item in your satchel to pick it up, then click',
    'something in the world to use it there.',
    'Click again, or press Esc, to put an item away.',
    'Keys 1–4 pick satchel items. H asks for a hint.',
    'Light the lamp before the ship reaches the rocks.',
  ];
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#f7e8c8';
  lines.forEach((ln, i) => ctx.fillText(ln, 640, 250 + i * 30));
  text(ctx, 'Click anywhere to close', 640, 500, 14, '#c9b48a', 'center');
}

function drawEnding(ctx, G) {
  const state = G.state;
  const secs = state.wonAt && state.startedAt ? Math.round((state.wonAt - state.startedAt) / 1000) : 0;
  const mins = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, '0');
  ctx.fillStyle = 'rgba(10,6,12,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.roundRect(390, 130, 500, 370, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'The light is back', 640, 190, 30, '#ffd76a', 'center');
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#f7e8c8';
  const lines = [
    'The lamp sweeps the sea, and the supply ship',
    'turns safe toward the harbour.',
    'Gull Rock is safe tonight — and Wren is',
    'a keeper of the light, at last.',
  ];
  lines.forEach((ln, i) => ctx.fillText(ln, 640, 240 + i * 28));
  text(ctx, `Finished in ${mins}:${ss}  ·  ${state.clicks} clicks`, 640, 380, 16, '#c9b48a', 'center');
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.roundRect(490, 430, 300, 52, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'Play again', 640, 464, 20, '#ffd76a', 'center');
}

function drawHoverLabel(ctx, G, mouse) {
  // The cursor label near the pointer, for inventory slots.
  const state = G.state;
  if (!mouse || !state.hover || state.hover.kind !== 'item') return;
  const item = ITEMS[state.hover.item];
  const label = state.selected === item.id ? `${item.name} — click to put away` : `Take ${item.name} — ${item.desc}`;
  ctx.font = '14px Georgia, serif';
  const w = ctx.measureText(label).width + 16;
  const lx = Math.max(8, Math.min(VIEW_WIDTH - w - 8, mouse.x + 14));
  const ly = Math.max(8, mouse.y - 34);
  ctx.fillStyle = 'rgba(20,14,10,0.9)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#f7e8c8';
  ctx.fillText(label, lx + 8, ly + 17);
}
