// Input: mouse and keyboard, translated into game calls. Mouse position is kept
// in canvas coords so the renderer can draw hover states; clicks go to the top
// bar buttons, the inventory strip, or the world, in that order.
import { HUD, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { topButtonAt } from './render.js';

export function createInput(canvas, G) {
  const mouse = { x: -1, y: -1, inside: false };
  const state = G.state;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
    };
  }

  function inventorySlotAt(x, y) {
    const top = HUD.inventoryY + 10;
    if (y < top || y > top + HUD.slotSize) return -1;
    const rel = x - 110;
    if (rel < 0) return -1;
    const slot = Math.floor(rel / (HUD.slotSize + HUD.slotGap));
    if (slot >= state.inventory.length) return -1;
    const sx = 110 + slot * (HUD.slotSize + HUD.slotGap);
    if (x > sx + HUD.slotSize) return -1;
    return slot;
  }

  function updateHover() {
    const { x, y } = mouse;
    if (!mouse.inside) { state.hover = null; return; }
    const button = topButtonAt(x, y);
    if (button) { state.hover = { kind: 'button', button }; return; }
    if (y >= HUD.inventoryY) {
      const slot = inventorySlotAt(x, y);
      if (slot >= 0) { state.hover = { kind: 'item', item: state.inventory[slot] }; return; }
      state.hover = null;
      return;
    }
    const hotspot = G.hotspotAt(x, y);
    if (hotspot) { state.hover = { kind: 'hotspot', hotspot }; return; }
    state.hover = null;
  }

  function onMove(event) {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    updateHover();
  }

  function onLeave() {
    mouse.inside = false;
    mouse.x = -1;
    mouse.y = -1;
    state.hover = null;
  }

  function onClick(event) {
    const p = toCanvas(event);
    if (state.showHelp) {
      state.showHelp = false;
      return;
    }
    const button = topButtonAt(p.x, p.y);
    if (button) {
      G.sound.ensure();
      if (button === 'hint') G.narrate(G.hint(), 'Hint');
      else if (button === 'help') state.showHelp = true;
      else if (button === 'sound') G.sound.setMuted(!G.sound.muted);
      return;
    }
    if (p.y >= HUD.inventoryY) {
      const slot = inventorySlotAt(p.x, p.y);
      if (slot >= 0) {
        G.sound.ensure();
        G.selectItem(state.inventory[slot]);
      }
      return;
    }
    G.clickAt(p.x, p.y);
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      if (state.showHelp) state.showHelp = false;
      else if (state.selected) state.selected = null;
      else if (state.dialogue.open) state.dialogue.advance();
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      if (state.dialogue.open) { event.preventDefault(); state.dialogue.advance(); }
      return;
    }
    if (event.key === 'h' || event.key === 'H') { G.narrate(G.hint(), 'Hint'); return; }
    if (event.key === 'm' || event.key === 'M') { G.sound.setMuted(!G.sound.muted); return; }
    const num = Number.parseInt(event.key, 10);
    if (num >= 1 && num <= state.inventory.length) G.selectItem(state.inventory[num - 1]);
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseleave', onLeave);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);
  return { mouse };
}
