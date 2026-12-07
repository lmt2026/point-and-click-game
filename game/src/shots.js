// Screenshot staging: set the real game to a named moment through the same
// actions a player takes, so each screenshot is a true frame of the game and
// the same seed always gives the same frame. ?shot=start|workshop|lamp|end.
import { finnLines } from './data.js';
import { OBJECTIVES } from './data.js';

function giveItems(G, ids) {
  for (const id of ids) G.addItem(id);
}

export function stageShot(name, G) {
  const S = G.state;
  G.restart();
  if (name === 'workshop') {
    S.flags.keyFound = true;
    S.flags.oilTaken = true;
    S.flags.doorUnlocked = true;
    S.flags.wickFound = true;
    S.flags.flintTaken = true;
    giveItems(G, ['oil', 'wick', 'flint']);
    G.setObjective(OBJECTIVES.hatch);
    G.goScene('workshop');
    S.wren.x = 470;
    S.wren.tx = 470;
    S.wren.facing = 1;
    G.narrate('Top drawer: a fresh linen wick. And the flint from the bench. Now — the hatch.');
    const hatch = G.hotspotAt(945, 70);
    S.hover = { kind: 'hotspot', hotspot: hatch };
    return;
  }
  if (name === 'lamp') {
    S.flags.keyFound = true;
    S.flags.oilTaken = true;
    S.flags.doorUnlocked = true;
    S.flags.wickFound = true;
    S.flags.flintTaken = true;
    S.flags.hatchOiled = true;
    S.flags.wickIn = true;
    S.flags.oilIn = true;
    giveItems(G, ['key', 'flint']);
    G.setObjective(OBJECTIVES.lamp);
    G.goScene('lamp');
    S.wren.x = 470;
    S.wren.tx = 470;
    S.wren.facing = 1;
    S.selected = 'flint';
    G.narrate('Wick in, oil in. All it needs now is a spark.');
    const lamp = G.hotspotAt(640, 380);
    S.hover = { kind: 'hotspot', hotspot: lamp };
    return;
  }
  if (name === 'end') {
    S.flags.keyFound = true;
    S.flags.oilTaken = true;
    S.flags.doorUnlocked = true;
    S.flags.wickFound = true;
    S.flags.flintTaken = true;
    S.flags.hatchOiled = true;
    S.flags.wickIn = true;
    S.flags.oilIn = true;
    S.flags.lampLit = true;
    giveItems(G, ['key', 'flint']);
    G.goScene('lamp');
    S.wren.x = 520;
    S.wren.tx = 520;
    S.wren.facing = 1;
    S.startedAt = Date.now() - 452000;
    S.clicks = 41;
    S.won = true;
    S.wonAt = Date.now();
    G.setObjective(OBJECTIVES.won);
    return;
  }
  // start (default): the cover. Wren by Finn, intro dialogue open, key and oil
  // already in the satchel so the inventory strip shows two objects.
  S.flags.keyFound = true;
  S.flags.oilTaken = true;
  giveItems(G, ['key', 'oil']);
  G.setObjective(OBJECTIVES.key);
  S.wren.x = 540;
  S.wren.tx = 540;
  S.wren.facing = 1;
  G.talk(finnLines(G));
  S.flags.metFinn = true;
  const light = G.hotspotAt(1120, 360);
  S.hover = { kind: 'hotspot', hotspot: light };
}
