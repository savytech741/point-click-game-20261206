// The screenshot scenes behind ?shot=title|play|safe|win. Each one sets the world
// to a real, reachable state — the same states a player reaches by playing — so
// every frame is what the game really looks like, and the same seed always gives
// the same frame.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * title: the title card over the workshop. play: mid-game in the workshop, the
 * brass key spent, the cog and the note in hand. safe: the study with the safe
 * open and the oil can and crank in hand. win: the clock wound, the win card up.
 */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'play') {
    state.flags.hasBrassKey = true;
    state.flags.drawerOpen = true;
    state.inventory = ['cog', 'note'];
    state.dialogue = 'The drawer is open. A cog and a torn note — "The safe remembers 3 - 1 - 4."';
    state.moves = 4;
    state.player.x = 300;
    state.player.y = 430;
    state.player.targetX = 300;
    state.player.targetY = 430;
    state.startedAt = Date.now();
    return { screen: SCREEN_PLAY };
  }
  if (name === 'safe') {
    state.room = 1;
    state.flags.hasBrassKey = true;
    state.flags.drawerOpen = true;
    state.flags.safeOpen = true;
    state.inventory = ['note', 'oilCan', 'crank'];
    state.dialogue = '3 - 1 - 4... the dials click, the safe swings open! Inside: an oil can and a crank handle.';
    state.moves = 9;
    state.player.x = 640;
    state.player.y = 430;
    state.player.targetX = 640;
    state.player.targetY = 430;
    state.startedAt = Date.now();
    return { screen: SCREEN_PLAY };
  }
  if (name === 'win') {
    state.flags.hasBrassKey = true;
    state.flags.drawerOpen = true;
    state.flags.safeOpen = true;
    state.flags.oiled = true;
    state.flags.cogFitted = true;
    state.flags.crankFitted = true;
    state.flags.wound = true;
    state.flags.hasSpring = true;
    state.inventory = ['spring'];
    state.won = true;
    state.startedAt = Date.now() - 1000 * 60 * 4 - 32000;
    state.wonAt = Date.now();
    state.moves = 17;
    state.dialogue = 'I wind... and wind... and the Grand Clock BURSTS into life — midnight strikes!';
    return { screen: SCREEN_WIN };
  }
  state.startedAt = Date.now();
  return { screen: SCREEN_TITLE };
}
