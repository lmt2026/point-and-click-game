// The game's state: where Wren is, what she carries, what she has done, and the
// clock. Plain data only; the engine moves it, the renderer reads it.
import { GROUND } from './config.js';
import { OBJECTIVES } from './data.js';

export function createState() {
  return {
    scene: 'cliff',
    wren: { x: 300, y: GROUND.cliff, tx: 300, walking: false, facing: 1, phase: 0 },
    inventory: [],
    selected: null, // id of the selected inventory item, or null
    flags: {
      metFinn: false,
      keyFound: false,
      oilTaken: false,
      doorUnlocked: false,
      wickFound: false,
      flintTaken: false,
      hatchOiled: false,
      wickIn: false,
      oilIn: false,
      lampLit: false,
    },
    objective: OBJECTIVES.start,
    // Dialogue queue: { lines: [{who, text}], index, shown } or null.
    dialogue: null,
    // One-line narration shown in the dialogue box when no dialogue is open.
    narration: 'Evening on Gull Rock. The lamp is dark — and a ship is due tonight.',
    narrationWho: 'Narrator',
    startedAt: null, // ms, set on first click
    clicks: 0,
    won: false,
    wonAt: null,
    showHelp: false,
    hover: null, // { kind: 'hotspot'|'item'|'button', ... } under the cursor
    hoverLabel: '',
  };
}

export function resetState(state) {
  const fresh = createState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}
