// The Clockmaker's Last Key — the world: three rooms, their hotspots, the inventory
// and the puzzle chain. Tomas the clockmaker must wind the Grand Clock before
// midnight: find the brass key, open the workbench drawer, read the note, open the
// study safe, oil the clock, fit the missing cog, crank it and wind it.
// Clicking a hotspot walks Tomas to it first, then the hotspot acts; clicking an
// inventory item selects it, and clicking a hotspot with an item selected tries to
// use that item there.
import { CANVAS_WIDTH, FLOOR_Y, PLAYER_SPEED, ROOM_NAMES } from './config.js';

export const ITEMS = {
  brassKey: { name: 'Brass Key', hint: 'A small brass key, warm from the rug.' },
  cog: { name: 'Brass Cog', hint: 'A cog the exact size of the hole in the Grand Clock.' },
  note: { name: 'Torn Note', hint: 'In a shaky hand: "The safe remembers 3 - 1 - 4."' },
  oilCan: { name: 'Oil Can', hint: 'Clock oil. One drop is worth a thousand turns.' },
  crank: { name: 'Crank Handle', hint: 'The winding crank for the Grand Clock.' },
  spring: { name: 'Spare Spring', hint: 'A shiny spare spring. Not needed, but lucky.' },
};

export function createWorld(random) {
  const state = {
    room: 0,
    player: { x: 480, y: 430, targetX: 480, targetY: 430, moving: false, facing: 1, bob: 0 },
    inventory: [],
    selected: null,
    flags: {},
    dialogue: 'Midnight is coming. The Grand Clock has stopped — and only I can wind it.',
    moves: 0,
    startedAt: null,
    wonAt: null,
    won: false,
    hover: null,
    pending: null,
    dressing: {
      stars: Array.from({ length: 60 }, () => ({ x: random() * CANVAS_WIDTH, y: random() * 200, r: 0.6 + random() * 1.4 })),
      books: Array.from({ length: 42 }, (_, i) => ({ x: 78 + i * 4.4, h: 26 + random() * 22, color: ['#b5543c', '#3c6e8f', '#7a9b4d', '#c9a227', '#6b4f8a'][i % 5] })),
      roses: Array.from({ length: 26 }, () => ({ x: 812 + random() * 96, y: 316 + random() * 86, r: 3 + random() * 3 })),
    },
  };

  function give(item) {
    if (!state.inventory.includes(item)) state.inventory.push(item);
  }

  function say(text) {
    state.dialogue = text;
  }

  // Every hotspot: a rectangle in its room, a label, where Tomas stands to use it,
  // what happens on a plain click, and what happens when an inventory item is used on it.
  const hotspots = [
    // ---- The Workshop (room 0) ----
    {
      id: 'grandClock', room: 0, x: 425, y: 55, w: 110, h: 240, label: 'Grand Clock',
      approach: { x: 480, y: 430 },
      look() {
        if (state.flags.wound) return 'The Grand Clock ticks happily. Midnight will come and go in style.';
        if (!state.flags.oiled) return 'The Grand Clock. Its hands stopped at five to twelve, its gears rusted stiff. It needs oil.';
        if (!state.flags.cogFitted) return 'The clock is oiled, but a cog is missing from its works — a round hole where one should sit.';
        if (!state.flags.crankFitted) return 'The clock is oiled and whole, but there is no crank handle to wind it with.';
        return 'The crank is fitted. One good wind and the Grand Clock will strike midnight!';
      },
      use(item) {
        if (item === 'oilCan' && !state.flags.oiled) {
          state.flags.oiled = true;
          state.inventory.splice(state.inventory.indexOf('oilCan'), 1);
          state.selected = null;
          return { text: 'A drop of oil here, a drop there... the gears loosen with a grateful sigh.', sound: 'unlock' };
        }
        if (item === 'cog' && state.flags.oiled && !state.flags.cogFitted) {
          state.flags.cogFitted = true;
          state.inventory.splice(state.inventory.indexOf('cog'), 1);
          state.selected = null;
          return { text: 'The cog slides into place with a satisfying click. The works are whole again.', sound: 'unlock' };
        }
        if (item === 'crank' && state.flags.oiled && state.flags.cogFitted && !state.flags.crankFitted) {
          state.flags.crankFitted = true;
          state.inventory.splice(state.inventory.indexOf('crank'), 1);
          state.selected = null;
          return { text: 'The crank handle fits the winding square. Now — wind it!', sound: 'unlock' };
        }
        return null;
      },
      act() {
        if (state.flags.crankFitted && !state.flags.wound) {
          state.flags.wound = true;
          state.won = true;
          state.wonAt = Date.now();
          return { text: 'I wind... and wind... and the Grand Clock BURSTS into life — midnight strikes!', sound: 'win' };
        }
        return { text: this.look() };
      },
    },
    {
      id: 'drawer', room: 0, x: 55, y: 295, w: 185, h: 105, label: 'Workbench Drawer',
      approach: { x: 150, y: 425 },
      look() {
        return state.flags.drawerOpen
          ? 'The drawer hangs open. I already took the cog and the note from it.'
          : 'The workbench drawer. Locked tight — and the keyhole is small and brass.';
      },
      use(item) {
        if (item === 'brassKey' && !state.flags.drawerOpen) {
          state.flags.drawerOpen = true;
          state.inventory.splice(state.inventory.indexOf('brassKey'), 1);
          state.selected = null;
          give('cog');
          give('note');
          return { text: 'The brass key turns! Inside: a brass cog — and a torn note.', sound: 'unlock' };
        }
        return null;
      },
      act() {
        if (!state.flags.drawerOpen) return { text: 'Locked. It needs a small key — a brass one, by the look of the keyhole.', sound: 'error' };
        return { text: this.look() };
      },
    },
    {
      id: 'rug', room: 0, x: 300, y: 415, w: 130, h: 45, label: 'Worn Rug',
      approach: { x: 365, y: 435 },
      look() {
        return state.flags.hasBrassKey
          ? 'Just a worn rug. Something small and brass-shaped used to hide under it.'
          : 'A worn rug, curled at one corner. Something glints underneath...';
      },
      use() { return null; },
      act() {
        if (!state.flags.hasBrassKey) {
          state.flags.hasBrassKey = true;
          give('brassKey');
          return { text: 'Under the rug: a small brass key! It must fit the workbench drawer.', sound: 'pickup' };
        }
        return { text: this.look() };
      },
    },
    {
      id: 'shelf', room: 0, x: 700, y: 110, w: 205, h: 150, label: 'Tool Shelf',
      approach: { x: 800, y: 425 },
      look() {
        return 'Jars of springs, gears and screws, all labelled in my own hand. Everything except what I actually need.';
      },
      use() { return null; },
      act() { return { text: this.look() }; },
    },
    {
      id: 'window', room: 0, x: 640, y: 70, w: 60, h: 110, label: 'Window',
      approach: { x: 670, y: 425 },
      look() {
        return 'Through the window: the moon, high and patient. Midnight is not far off now.';
      },
      use() { return null; },
      act() { return { text: this.look() }; },
    },
    // ---- The Study (room 1) ----
    {
      id: 'safe', room: 1, x: 640, y: 195, w: 165, h: 185, label: 'Iron Safe',
      approach: { x: 720, y: 430 },
      look() {
        return state.flags.safeOpen
          ? 'The safe stands open. I already took the oil can and the crank handle.'
          : 'An iron safe with three little dials. It will only open for someone who knows the code.';
      },
      use(item) {
        if (item === 'note' && !state.flags.safeOpen) {
          state.flags.safeOpen = true;
          give('oilCan');
          give('crank');
          return { text: '3 - 1 - 4... the dials click, the safe swings open! Inside: an oil can and a crank handle.', sound: 'unlock' };
        }
        return null;
      },
      act() {
        if (!state.flags.safeOpen) {
          return state.inventory.includes('note')
            ? { text: 'The safe needs its code. The torn note says 3 - 1 - 4 — use the note on the safe.' }
            : { text: 'Locked. Three dials, and I have no idea what the code is. The answer must be somewhere in the house.', sound: 'error' };
        }
        return { text: this.look() };
      },
    },
    {
      id: 'bookshelf', room: 1, x: 60, y: 95, w: 205, h: 250, label: 'Bookshelf',
      approach: { x: 165, y: 425 },
      look() {
        return 'Clockmaking manuals, row on row. One spine reads: "Oil before cog, cog before crank." Good advice.';
      },
      use() { return null; },
      act() { return { text: this.look() }; },
    },
    {
      id: 'desk', room: 1, x: 300, y: 295, w: 260, h: 105, label: 'Writing Desk',
      approach: { x: 430, y: 425 },
      look() {
        return 'My desk. A letter in my own hand: "The Grand Clock must strike midnight, or the town sleeps in."';
      },
      use() { return null; },
      act() { return { text: this.look() }; },
    },
    {
      id: 'portrait', room: 1, x: 850, y: 75, w: 70, h: 145, label: 'Portrait',
      approach: { x: 885, y: 425 },
      look() {
        return 'Grandfather Horatio, the clockmaker before me. His painted eyes seem to say: hurry up.';
      },
      use() { return null; },
      act() { return { text: this.look() }; },
    },
    // ---- The Garden (room 2) ----
    {
      id: 'sundial', room: 2, x: 395, y: 295, w: 170, h: 110, label: 'Sundial',
      approach: { x: 480, y: 435 },
      look() {
        return 'The sundial is useless at night — but its shadow points straight at the workshop door. As if to say: get on with it.';
      },
      use() { return null; },
      act() { return { text: this.look() }; },
    },
    {
      id: 'cat', room: 2, x: 640, y: 375, w: 120, h: 65, label: 'Miso the Cat',
      approach: { x: 700, y: 440 },
      look() {
        return 'Miso, my cat, washing her paws as if midnight were not approaching at all. She purrs: "You know what to do."';
      },
      use() { return null; },
      act() { return { text: this.look() }; },
    },
    {
      id: 'fountain', room: 2, x: 75, y: 195, w: 210, h: 205, label: 'Fountain',
      approach: { x: 180, y: 435 },
      look() {
        return 'The fountain chuckles away, moonlight on the water. Lovely — and no help at all with clocks.';
      },
      use() { return null; },
      act() { return { text: this.look() }; },
    },
    {
      id: 'rosebush', room: 2, x: 800, y: 300, w: 120, h: 120, label: 'Rose Bush',
      approach: { x: 860, y: 435 },
      look() {
        return state.flags.hasSpring
          ? 'The rose bush, thorns and all. I already found the shiny spring hiding in it.'
          : 'A rose bush, thick with thorns. Something shiny is tangled deep inside...';
      },
      use() { return null; },
      act() {
        if (!state.flags.hasSpring) {
          state.flags.hasSpring = true;
          give('spring');
          return { text: 'Among the thorns: a shiny spare spring! Not needed for the clock — but lucky.', sound: 'pickup' };
        }
        return { text: this.look() };
      },
    },
  ];

  function hotspotsInRoom(room) {
    return hotspots.filter((hotspot) => hotspot.room === room);
  }

  function hotspotAt(x, y) {
    for (const hotspot of hotspotsInRoom(state.room)) {
      if (x >= hotspot.x && x <= hotspot.x + hotspot.w && y >= hotspot.y && y <= hotspot.y + hotspot.h) return hotspot;
    }
    return null;
  }

  // The walkable floor band, and the two door arrows at its edges.
  function doorAt(x, y) {
    if (y < 150 || y > 330) return null;
    if (x >= 8 && x <= 52) return state.room === 0 ? 2 : state.room - 1;
    if (x >= CANVAS_WIDTH - 52 && x <= CANVAS_WIDTH - 8) return state.room === 2 ? 0 : state.room + 1;
    return null;
  }

  function reset() {
    state.room = 0;
    state.player.x = 480;
    state.player.y = 430;
    state.player.targetX = 480;
    state.player.targetY = 430;
    state.player.moving = false;
    state.inventory = [];
    state.selected = null;
    state.flags = {};
    state.dialogue = 'Midnight is coming. The Grand Clock has stopped — and only I can wind it.';
    state.moves = 0;
    state.startedAt = Date.now();
    state.wonAt = null;
    state.won = false;
    state.pending = null;
  }

  function walkTo(x, y) {
    const clampedX = Math.max(40, Math.min(CANVAS_WIDTH - 40, x));
    const clampedY = Math.max(FLOOR_Y + 10, Math.min(465, y));
    state.player.targetX = clampedX;
    state.player.targetY = clampedY;
    state.player.moving = true;
  }

  // Advance the walk one fixed step; on arrival, run whatever the click queued.
  function step(seconds) {
    const player = state.player;
    if (!player.moving) return null;
    const dx = player.targetX - player.x;
    const dy = player.targetY - player.y;
    const distance = Math.hypot(dx, dy);
    const stride = PLAYER_SPEED * seconds;
    if (distance <= stride) {
      player.x = player.targetX;
      player.y = player.targetY;
      player.moving = false;
      player.bob = 0;
      if (state.pending !== null) {
        const pending = state.pending;
        state.pending = null;
        return pending;
      }
      return null;
    }
    player.x += (dx / distance) * stride;
    player.y += (dy / distance) * stride;
    player.facing = dx >= 0 ? 1 : -1;
    player.bob += seconds * 10;
    return null;
  }

  // Resolve a queued interaction once Tomas has walked up to the hotspot.
  function resolvePending(pending) {
    if (pending.kind === 'hotspot') {
      const hotspot = pending.hotspot;
      if (state.selected !== null) {
        const used = hotspot.use(state.selected);
        if (used !== null) {
          state.moves += 1;
          say(used.text);
          return used.sound ?? 'click';
        }
        state.moves += 1;
        say(`The ${ITEMS[state.selected].name} does nothing there.`);
        state.selected = null;
        return 'error';
      }
      const result = hotspot.act();
      state.moves += 1;
      say(result.text);
      return result.sound ?? 'click';
    }
    return 'click';
  }

  function handleClick(x, y) {
    if (state.won) return 'click';
    if (state.startedAt === null) state.startedAt = Date.now();
    const door = doorAt(x, y);
    if (door !== null) {
      state.room = door;
      state.pending = null;
      // Entering from the left arrow, appear on the right side, and the reverse.
      state.player.x = x < 60 ? CANVAS_WIDTH - 90 : 90;
      state.player.y = 430;
      state.player.targetX = state.player.x;
      state.player.targetY = 430;
      state.player.moving = false;
      state.selected = null;
      state.moves += 1;
      say(`The ${ROOM_NAMES[state.room]}. ${state.room === 0 ? 'The Grand Clock waits.' : state.room === 1 ? 'Somewhere here is the safe code.' : 'Moonlight, roses, and Miso.'}`);
      return 'click';
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot !== null) {
      state.pending = { kind: 'hotspot', hotspot };
      walkTo(hotspot.approach.x, hotspot.approach.y);
      return 'click';
    }
    if (y >= FLOOR_Y) {
      state.pending = null;
      state.selected = null;
      walkTo(x, y);
      return 'click';
    }
    return 'click';
  }

  function handleHover(x, y) {
    const hotspot = hotspotAt(x, y);
    state.hover = hotspot === null ? null : hotspot;
    return state.hover;
  }

  function winSummary() {
    const seconds = state.wonAt !== null && state.startedAt !== null
      ? Math.max(1, Math.round((state.wonAt - state.startedAt) / 1000))
      : 0;
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    return {
      moves: state.moves,
      time: minutes > 0 ? `${minutes}m ${rest}s` : `${rest}s`,
      spring: Boolean(state.flags.hasSpring),
    };
  }

  return {
    state,
    hotspots,
    hotspotsInRoom,
    hotspotAt,
    doorAt,
    give,
    say,
    reset,
    walkTo,
    step,
    resolvePending,
    handleClick,
    handleHover,
    winSummary,
  };
}
