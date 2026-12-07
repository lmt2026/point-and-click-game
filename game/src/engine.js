// The engine: the game object G. It owns the state, walks Wren to a clicked
// point and then runs the hotspot's action, selects and uses inventory items,
// talks, changes scenes and lights the lamp. Hotspot data lives in data.js;
// this file is the verbs that make it move.
import { GROUND, HUD, VIEW_WIDTH, WALK_SPEED, ARRIVE_EPSILON } from './config.js';
import { ITEMS, OBJECTIVES, SCENES, ENDING_LINES } from './data.js';
import { DialogueBox } from './dialogue.js';
import { createState, resetState } from './state.js';

export function createGame(sound) {
  const state = createState();
  const dialogue = new DialogueBox();
  state.dialogue = dialogue;

  const G = {
    state,
    sound,
    get flags() { return state.flags; },
    get scene() { return state.scene; },

    // ---- inventory ----
    hasItem(id) { return state.inventory.includes(id); },
    addItem(id) {
      if (!state.inventory.includes(id)) state.inventory.push(id);
    },
    removeItem(id) {
      state.inventory = state.inventory.filter((i) => i !== id);
      if (state.selected === id) state.selected = null;
    },
    selectItem(id) {
      state.selected = state.selected === id ? null : id;
      sound.click();
    },

    // ---- text ----
    narrate(text, who = 'Wren') {
      state.narration = text;
      state.narrationWho = who;
    },
    talk(lines, onClose = null) {
      dialogue.openLines(lines, onClose);
    },
    setObjective(text) { state.objective = text; },

    // ---- scenes ----
    goScene(id) {
      state.scene = id;
      const ground = GROUND[id];
      state.wren.y = ground;
      state.wren.tx = state.wren.x;
      state.wren.walking = false;
      state.selected = null;
      state.hover = null;
    },

    tryUnlockDoor() {
      if (state.flags.doorUnlocked) {
        sound.creak();
        G.goScene('workshop');
        G.narrate('Inside: the smell of oil and old wood. Grandad’s workshop.');
        return;
      }
      if (G.hasItem('key')) {
        state.flags.doorUnlocked = true;
        sound.unlock();
        G.narrate('The key turns with a clunk. The cottage door swings open.');
        G.setObjective(OBJECTIVES.workshop);
        G.goScene('workshop');
      } else {
        sound.wrong();
        G.narrate('Locked. The key must be somewhere close by.');
      }
    },

    lightLamp() {
      state.flags.lampLit = true;
      state.won = true;
      state.wonAt = Date.now();
      sound.spark();
      sound.success();
      G.setObjective(OBJECTIVES.won);
      G.talk(ENDING_LINES);
    },

    hint() {
      const f = state.flags;
      if (f.lampLit) return 'The lamp is lit. Enjoy the light — or play again.';
      if (!f.keyFound) return 'Finn might know where the spare key is. Try talking to him — or look under the doormat.';
      if (!f.doorUnlocked) return 'The brass key should open the cottage door.';
      if (!f.wickFound || !f.flintTaken) return 'Search the workshop: the drawer holds a wick, the workbench a flint.';
      if (!f.hatchOiled) return 'Oil the rusted hatch hinges with the oil can, then climb up.';
      return 'In the lamp room: fit the wick, pour the oil, then strike the flint.';
    },

    restart() {
      resetState(state);
      state.dialogue = dialogue;
      dialogue.close();
    },

    // ---- input ----
    hotspotAt(x, y) {
      const scene = SCENES[state.scene];
      for (const h of scene.hotspots) {
        if (h.visible && !h.visible(G)) continue;
        const dx = (x - h.x) / h.rx;
        const dy = (y - h.y) / h.ry;
        if (dx * dx + dy * dy <= 1) return h;
      }
      return null;
    },

    hoverLabelFor(hotspot) {
      if (!hotspot) return '';
      if (state.selected) {
        const item = ITEMS[state.selected];
        return `Use ${item.name} on ${hotspot.label}`;
      }
      return hotspot.label;
    },

    /** Click at canvas coords: walk to a hotspot, then act; or walk to the ground. */
    clickAt(x, y) {
      if (state.startedAt === null) state.startedAt = Date.now();
      state.clicks += 1;
      sound.ensure();
      if (dialogue.open) {
        dialogue.advance();
        return;
      }
      if (state.won && y > 430 && y < 500 && x > 490 && x < 790) {
        G.restart();
        return;
      }
      const hotspot = G.hotspotAt(x, y);
      if (hotspot) {
        G.walkTo(hotspot.x, () => G.useHotspot(hotspot));
        return;
      }
      if (y > GROUND[state.scene] - 90 && y < VIEW_HEIGHT - HUD.inventoryHeight) {
        G.walkTo(Math.max(60, Math.min(VIEW_WIDTH - 60, x)), null);
      }
    },

    /** Walk to x, then run `after` on arrival. */
    walkTo(x, after) {
      state.wren.tx = x;
      state.wren.walking = true;
      state.pendingAction = after;
    },

    useHotspot(hotspot) {
      if (state.selected) {
        const itemId = state.selected;
        state.selected = null;
        const use = hotspot.onUse && hotspot.onUse[itemId];
        if (use) {
          use(G);
        } else {
          sound.wrong();
          G.narrate(`That doesn’t work on the ${hotspot.label.toLowerCase()}.`);
        }
        return;
      }
      if (hotspot.onClick) hotspot.onClick(G);
    },

    // ---- frame ----
    update(dt) {
      const w = state.wren;
      if (w.walking) {
        const dx = w.tx - w.x;
        const step = WALK_SPEED * dt;
        if (Math.abs(dx) <= Math.max(step, ARRIVE_EPSILON)) {
          w.x = w.tx;
          w.walking = false;
          w.phase = 0;
          const after = state.pendingAction;
          state.pendingAction = null;
          if (after) after();
        } else {
          w.x += Math.sign(dx) * step;
          w.facing = dx > 0 ? 1 : -1;
          w.phase += dt * 9;
          if (Math.floor(w.phase / Math.PI) !== Math.floor((w.phase - dt * 9) / Math.PI)) sound.step();
        }
      }
      if (dialogue.open) dialogue.tick();
    },
  };
  return G;
}
