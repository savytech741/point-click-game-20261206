// The Clockmaker's Last Key — boot and the one loop. The world advances in fixed
// 1/60 s steps; clicks are read every frame; the renderer paints what is there.
// The game moves between three screens: title, play and win.
//
// ?seed=N fixes the room dressing. ?shot=title|play|safe|win (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, CANVAS_HEIGHT, CANVAS_WIDTH, INVENTORY_Y, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function playSound(name) {
  if (name === 'pickup') audio.pickup();
  else if (name === 'unlock') audio.unlock_puzzle();
  else if (name === 'win') audio.win();
  else if (name === 'error') audio.error();
  else audio.click();
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, performance.now());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    world.state.startedAt = Date.now();
    screen = SCREEN_PLAY;
    announce('Playing. Wind the Grand Clock before midnight.');
  }

  function checkWin() {
    if (world.state.won && screen !== SCREEN_WIN) {
      screen = SCREEN_WIN;
      if (world.state.moves < best || best === 0) {
        best = world.state.moves;
        saveBest(best);
      }
      announce(`Won in ${world.state.moves} moves. Best ${best}.`);
    }
  }

  function handleClick(x, y) {
    audio.unlock();
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_WIN) {
      startGame();
      return;
    }
    // A click on the inventory strip selects (or deselects) an item.
    if (y >= INVENTORY_Y) {
      const index = Math.floor((x - 170) / 64);
      if (index >= 0 && index < world.state.inventory.length) {
        const itemId = world.state.inventory[index];
        world.state.selected = world.state.selected === itemId ? null : itemId;
        playSound('click');
      }
      return;
    }
    const sound = world.handleClick(x, y);
    playSound(sound);
    checkWin();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, 0.25);
    last = now;
    for (const click of input.takeClicks()) handleClick(click.x, click.y);
    const mouse = input.mouse();
    world.handleHover(mouse.x, mouse.y);
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP) {
        const pending = world.step(STEP);
        if (pending !== null) {
          playSound(world.resolvePending(pending));
          checkWin();
        }
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world, screen, now);
  }

  // A read-only hook for the play-test script: it reads the state back to prove
  // the game is winnable by clicking, and never changes it.
  window.__clockmaker = {
    world,
    screen() {
      return screen;
    },
  };

  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
