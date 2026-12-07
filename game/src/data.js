// The game's data: items, scenes, hotspots and dialogue. Hotspot handlers get the
// game object G and drive the story through it, so the puzzle chain lives here in
// plain words while the engine stays generic. Original story: Wren, a keeper's
// apprentice on Gull Rock, must relight the dark lamp before the supply ship arrives.
export const ITEMS = {
  key: {
    id: 'key',
    name: 'Brass key',
    desc: 'Heavy, green at the edges. The cottage key, by the look of it.',
  },
  oil: {
    id: 'oil',
    name: 'Oil can',
    desc: 'Half full of lamp oil. It sloshes when you shake it.',
  },
  wick: {
    id: 'wick',
    name: 'Linen wick',
    desc: 'A fresh linen wick, still stiff with newness.',
  },
  flint: {
    id: 'flint',
    name: 'Flint',
    desc: 'Cold, sharp-edged. One good strike and it throws sparks.',
  },
};

export const OBJECTIVES = {
  start: 'The lamp is dark. Find a way into the cottage.',
  key: 'You have the key. Unlock the cottage door.',
  workshop: 'Search the workshop for a wick and a flint.',
  hatch: 'The hatch is stuck. Oil its hinges.',
  lamp: 'Light the lamp: wick first, then oil, then a spark.',
  won: 'The light is back. Gull Rock is safe tonight.',
};

export function finnLines(G) {
  const f = G.flags;
  if (f.lampLit) return [{ who: 'Old Finn', text: 'There she burns! Prettiest sight on this coast, Wren.' }];
  if (f.hatchOiled) return [{ who: 'Old Finn', text: 'Up you go. Mind your head on the last rung — and mind the lamp. She bites.' }];
  if (f.doorUnlocked) return [{ who: 'Old Finn', text: 'Mind the hatch, it sticks something awful in the damp. A drop of oil on the hinges works wonders.' }];
  if (f.keyFound) return [{ who: 'Old Finn', text: 'Key in hand, good. The workshop’s through the cottage door. Your grandad’s wicks are in the drawer, I reckon.' }];
  if (f.metFinn) return [{ who: 'Old Finn', text: 'The spare key? Your grandad always hid it under the doormat. Said thieves never look down.' }];
  return [
    { who: 'Old Finn', text: 'Evening, Wren. Lamp’s gone dark, and the supply ship’s due before midnight.' },
    { who: 'Wren', text: 'Grandad’s lamp never goes dark. Something must have broken.' },
    { who: 'Old Finn', text: 'Then you’d best get inside and see. The spare key? Your grandad always hid it under the doormat. Said thieves never look down.' },
  ];
}

const NOTE_LINES = [
  { who: 'Keeper’s note', text: '“Wren — if the lamp ever dies, don’t panic. Fresh wick from the drawer, oil from the can, one spark from the flint. In that order. — Grandad.”' },
  { who: 'Wren', text: 'In that order. Wick, oil, spark. And the hatch sticks — I’d better oil it first.' },
];

// One hotspot: where it is, what it is called, what looking does, what clicking
// does, and what each inventory item does when used on it.
export const SCENES = {
  cliff: {
    name: 'Gull Rock — the cliff path',
    ground: 612,
    hotspots: [
      {
        id: 'mat', x: 209, y: 592, rx: 52, ry: 16, label: 'Doormat',
        look: 'A woven doormat, salt-stiff and faded. Something glints beneath one corner.',
        onClick(G) {
          if (!G.flags.keyFound) {
            G.flags.keyFound = true;
            G.addItem('key');
            G.sound.pickup();
            G.narrate('Under the mat: a heavy brass key, just as Finn said.');
            G.setObjective(OBJECTIVES.key);
          } else G.narrate('Nothing else under the mat but dust and grit.');
        },
      },
      {
        id: 'door', x: 209, y: 548, rx: 40, ry: 60, label: 'Cottage door',
        look: 'The cottage door, salt-worn and shut. Grandad’s workshop is inside.',
        onClick(G) { G.tryUnlockDoor(); },
        onUse: {
          key(G) { G.tryUnlockDoor(); },
        },
      },
      {
        id: 'oilcan', x: 461, y: 574, rx: 40, ry: 30, label: 'Oil can',
        look: 'An oil can by the shed, half full. Lamp oil, by the smell of it.',
        visible: (G) => !G.flags.oilTaken,
        onClick(G) {
          G.flags.oilTaken = true;
          G.addItem('oil');
          G.sound.pickup();
          G.narrate('You take the oil can. It sloshes, half full.');
        },
      },
      {
        id: 'finn', x: 640, y: 580, rx: 46, ry: 70, label: 'Old Finn',
        look: 'Old Finn, mending his nets. He has fished these waters for fifty years.',
        onClick(G) {
          G.flags.metFinn = true;
          G.talk(finnLines(G));
        },
      },
      {
        id: 'gulls', x: 420, y: 130, rx: 90, ry: 40, label: 'Gulls',
        look: 'Gulls wheeling over the point, crying at the coming dark.',
        onClick(G) {
          G.sound.gull();
          G.narrate('The gulls scatter, crying, then settle again.');
        },
      },
      {
        id: 'sea', x: 300, y: 360, rx: 160, ry: 40, label: 'The sea',
        look: 'Grey water, getting rougher. Somewhere out there the supply ship is coming in.',
        onClick(G) { G.narrate('The sea is rising. The ship will need the light tonight.'); },
      },
      {
        id: 'lighthouse', x: 1120, y: 360, rx: 80, ry: 180, label: 'The lighthouse',
        look: 'Gull Rock light, tall and dark. Its lamp should be burning by now.',
        onClick(G) { G.narrate('The lamp room is dark. No light, no warning for the ship.'); },
      },
    ],
  },
  workshop: {
    name: 'The keeper’s workshop',
    ground: 620,
    hotspots: [
      {
        id: 'drawer', x: 645, y: 500, rx: 90, ry: 70, label: 'Drawer cabinet',
        look: 'A cabinet of little drawers, each labelled in Grandad’s hand.',
        onClick(G) {
          if (!G.flags.wickFound) {
            G.flags.wickFound = true;
            G.addItem('wick');
            G.sound.pickup();
            G.narrate('Top drawer: a fresh linen wick, folded neat. Grandad always kept spares.');
            if (G.hasItem('flint')) G.setObjective(OBJECTIVES.hatch);
          } else G.narrate('The drawers hold only dust, string and old wick stubs now.');
        },
      },
      {
        id: 'bench', x: 285, y: 480, rx: 120, ry: 50, label: 'Workbench',
        look: 'The workbench: tools, a hammer, a coil of wire — and a sharp piece of flint.',
        onClick(G) {
          if (!G.flags.flintTaken) {
            G.flags.flintTaken = true;
            G.addItem('flint');
            G.sound.clink();
            G.narrate('You pocket the flint. One good strike throws sparks.');
            if (G.hasItem('wick')) G.setObjective(OBJECTIVES.hatch);
          } else G.narrate('Nothing on the bench you need now.');
        },
      },
      {
        id: 'note', x: 817, y: 412, rx: 40, ry: 50, label: 'Keeper’s note',
        look: 'A note pinned to the wall, in Grandad’s handwriting.',
        onClick(G) { G.talk(NOTE_LINES); },
      },
      {
        id: 'hatch', x: 945, y: 70, rx: 80, ry: 40, label: 'Ceiling hatch',
        look: 'The hatch to the lamp room, up the ladder. Its hinges are rusted solid.',
        onClick(G) {
          if (!G.flags.hatchOiled) {
            G.sound.wrong();
            G.narrate('Stuck fast. The hinges are rusted solid — they need oil before this hatch moves.');
          } else {
            G.sound.creak();
            G.goScene('lamp');
            G.narrate('Up the ladder, into the lamp room. The great lens waits, dark and cold.');
          }
        },
        onUse: {
          oil(G) {
            if (G.flags.hatchOiled) { G.narrate('The hinges are already oiled and free.'); return; }
            G.flags.hatchOiled = true;
            G.sound.creak();
            G.narrate('You work oil into the hinges. They groan — and give. The hatch will open now.');
            G.setObjective(OBJECTIVES.lamp);
          },
        },
      },
      {
        id: 'window', x: 1075, y: 205, rx: 100, ry: 95, label: 'Window',
        look: 'Through the window: the sea, grey and rising, and no light on the point.',
        onClick(G) { G.narrate('The storm is coming in. There is no time to waste.'); },
      },
      {
        id: 'exit', x: 60, y: 560, rx: 55, ry: 90, label: 'Back outside',
        look: 'The door back out to the cliff path.',
        onClick(G) { G.goScene('cliff'); },
      },
    ],
  },
  lamp: {
    name: 'The lamp room',
    ground: 628,
    hotspots: [
      {
        id: 'lamp', x: 640, y: 380, rx: 110, ry: 160, label: 'The great lamp',
        look: 'The great Fresnel lens, dark and cold. It needs a wick, oil — and a spark.',
        onClick(G) {
          const f = G.flags;
          if (f.lampLit) { G.narrate('The lamp burns bright. The light sweeps the sea.'); return; }
          if (!f.wickIn) G.narrate('The wick holder is empty. The lamp needs a fresh wick first.');
          else if (!f.oilIn) G.narrate('The wick is in, but the reservoir is dry. It needs oil.');
          else G.narrate('Wick in, oil in. All it needs now is a spark.');
        },
        onUse: {
          wick(G) {
            if (G.flags.wickIn) { G.narrate('The wick is already fitted.'); return; }
            G.flags.wickIn = true;
            G.removeItem('wick');
            G.sound.clink();
            G.narrate('You fit the fresh wick into its holder. Now it needs oil.');
          },
          oil(G) {
            if (!G.flags.wickIn) {
              G.sound.wrong();
              G.narrate('The wick holder is empty — oil would only spill. Fit the wick first.');
              return;
            }
            if (G.flags.oilIn) { G.narrate('The reservoir is already full.'); return; }
            G.flags.oilIn = true;
            G.sound.clink();
            G.narrate('You pour oil into the reservoir until it brims. One spark, and she’ll burn.');
          },
          flint(G) {
            if (G.flags.lampLit) { G.narrate('She’s already burning.'); return; }
            if (!G.flags.wickIn || !G.flags.oilIn) {
              G.sound.wrong();
              G.narrate('Nothing to light yet — wick first, then oil, then the spark.');
              return;
            }
            G.lightLamp();
          },
        },
      },
      {
        id: 'reservoir', x: 730, y: 560, rx: 50, ry: 30, label: 'Oil reservoir',
        look: 'The brass oil reservoir at the lamp’s foot.',
        onClick(G) { G.narrate(G.flags.oilIn ? 'The reservoir is full of oil.' : 'The reservoir is dry as bone.'); },
        onUse: {
          oil(G) {
            const lamp = SCENES.lamp.hotspots.find((h) => h.id === 'lamp');
            lamp.onUse.oil(G);
          },
        },
      },
      {
        id: 'ship', x: 640, y: 280, rx: 90, ry: 90, label: 'Ship at sea',
        look: 'Out at sea, the supply ship, feeling its way toward the rocks.',
        onClick(G) { G.narrate('The ship is closer now. She is counting on the light.'); },
      },
      {
        id: 'hatchdown', x: 150, y: 612, rx: 70, ry: 30, label: 'Hatch down',
        look: 'The hatch back down to the workshop.',
        onClick(G) { G.goScene('workshop'); },
      },
    ],
  },
};

export const ENDING_LINES = [
  { who: 'Wren', text: 'There — catch, will you? Wick, oil, spark… just like Grandad taught me.' },
  { who: 'Narrator', text: 'The lens catches. Light pours out over the water, and far below, the supply ship turns safe toward the harbour.' },
  { who: 'Old Finn', text: 'Ha! There she burns! You’re a keeper now, Wren — a proper keeper of the light.' },
];
