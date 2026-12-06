// The Clockmaker's Last Key — the renderer: every scene is painted on one canvas
// with plain shapes and gradients, no image files. It draws the room, its hotspots
// (a soft glow on the one under the mouse, a pulsing glint on ones that matter),
// Tomas the clockmaker, the dialogue line, the inventory strip, and the title
// and win screens over the top.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, SCENE_HEIGHT, DIALOGUE_Y, DIALOGUE_HEIGHT,
  INVENTORY_Y, INVENTORY_HEIGHT, FLOOR_Y, ROOM_NAMES, GOAL_TEXT,
} from './config.js';
import { ITEMS } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function paintWall(ctx, top, bottom) {
  const gradient = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
}

function paintFloor(ctx, color, dark) {
  ctx.fillStyle = color;
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, SCENE_HEIGHT - FLOOR_Y);
  ctx.fillStyle = dark;
  for (let x = 0; x < CANVAS_WIDTH; x += 64) {
    ctx.fillRect(x, FLOOR_Y, 2, SCENE_HEIGHT - FLOOR_Y);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, 3);
}

// ---- the rooms ----

function paintWorkshop(ctx, state, time) {
  paintWall(ctx, '#5a4632', '#3e2f21');
  paintFloor(ctx, '#7a5a38', '#6b4d2f');
  // Window with the moon.
  ctx.fillStyle = '#1d2b4a';
  ctx.fillRect(640, 70, 60, 110);
  ctx.fillStyle = '#f4e9c8';
  ctx.beginPath();
  ctx.arc(670, 105, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6b45';
  ctx.lineWidth = 4;
  ctx.strokeRect(640, 70, 60, 110);
  ctx.beginPath();
  ctx.moveTo(670, 70);
  ctx.lineTo(670, 180);
  ctx.moveTo(640, 125);
  ctx.lineTo(700, 125);
  ctx.stroke();
  // Tool shelf with jars.
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(700, 110, 205, 150);
  ctx.fillStyle = '#6b4d2f';
  ctx.fillRect(700, 160, 205, 8);
  ctx.fillRect(700, 215, 205, 8);
  const jarColors = ['#7a9b4d', '#b5543c', '#3c6e8f', '#c9a227'];
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = jarColors[i % jarColors.length];
    ctx.fillRect(712 + i * 23, 128 + (i % 2) * 55, 16, 32);
  }
  // The Grand Clock.
  const ticking = state.flags.wound;
  ctx.fillStyle = '#2c1e10';
  ctx.fillRect(425, 55, 110, 240);
  ctx.fillStyle = '#d9b96a';
  ctx.beginPath();
  ctx.arc(480, 140, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fbf3d9';
  ctx.beginPath();
  ctx.arc(480, 140, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c1e10';
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(480 + Math.sin(angle) * 36, 140 - Math.cos(angle) * 36, i % 3 === 0 ? 3 : 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const minuteAngle = ticking ? ((time / 1000) % 60) / 60 * Math.PI * 2 : -0.52;
  const hourAngle = ticking ? ((time / 12000) % 12) / 12 * Math.PI * 2 : -0.26;
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(480, 140);
  ctx.lineTo(480 + Math.sin(hourAngle) * 24, 140 - Math.cos(hourAngle) * 24);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(480, 140);
  ctx.lineTo(480 + Math.sin(minuteAngle) * 36, 140 - Math.cos(minuteAngle) * 36);
  ctx.stroke();
  // Pendulum and works, with the missing cog's hole.
  ctx.strokeStyle = '#d9b96a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(480, 185);
  ctx.lineTo(480 + (ticking ? Math.sin(time / 350) * 14 : 0), 245);
  ctx.stroke();
  ctx.fillStyle = '#d9b96a';
  ctx.beginPath();
  ctx.arc(480 + (ticking ? Math.sin(time / 350) * 14 : 0), 250, 9, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.cogFitted) {
    ctx.fillStyle = '#1a1208';
    ctx.beginPath();
    ctx.arc(480, 215, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9b96a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (state.flags.crankFitted) {
    ctx.strokeStyle = '#8a6b45';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(535, 215);
    ctx.lineTo(560, 215);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(560, 215, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Workbench with the drawer.
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(55, 295, 185, 105);
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(55, 295, 185, 14);
  if (state.flags.drawerOpen) {
    // Open: a dark opening, and the drawer pulled out toward the player.
    ctx.fillStyle = '#1a1208';
    ctx.fillRect(75, 325, 145, 28);
    ctx.strokeStyle = '#d9b96a';
    ctx.lineWidth = 2;
    ctx.strokeRect(75, 325, 145, 28);
    ctx.fillStyle = '#6b4d2f';
    ctx.fillRect(68, 353, 159, 27);
    ctx.strokeStyle = '#4a3520';
    ctx.strokeRect(68, 353, 159, 27);
    ctx.fillStyle = '#d9b96a';
    ctx.beginPath();
    ctx.arc(147, 366, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#4a3520';
    ctx.fillRect(75, 325, 145, 55);
    ctx.strokeStyle = '#d9b96a';
    ctx.lineWidth = 2;
    ctx.strokeRect(75, 325, 145, 55);
    ctx.fillStyle = '#d9b96a';
    ctx.beginPath();
    ctx.arc(147, 352, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // The worn rug.
  ctx.fillStyle = state.flags.hasBrassKey ? '#8a4a3c' : '#a85f4a';
  ctx.beginPath();
  ctx.ellipse(365, 437, 66, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9b96a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(365, 437, 52, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (!state.flags.hasBrassKey) {
    const glint = 0.5 + 0.5 * Math.sin(time / 300);
    ctx.fillStyle = `rgba(255, 230, 150, ${0.35 + glint * 0.55})`;
    ctx.beginPath();
    ctx.arc(398, 428, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintStudy(ctx, state) {
  paintWall(ctx, '#2f4a34', '#223626');
  paintFloor(ctx, '#6b4a2f', '#5a3d26');
  // Bookshelf with the seeded book spines, on both shelves.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(60, 95, 205, 250);
  for (const book of state.dressing.books) {
    ctx.fillStyle = book.color;
    ctx.fillRect(book.x, 320 - book.h, 3.4, book.h);
    ctx.fillRect(book.x, 195 - book.h * 0.8, 3.4, book.h * 0.8);
  }
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(60, 195, 205, 8);
  ctx.fillRect(60, 320, 205, 8);
  // Portrait of Grandfather Horatio.
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(850, 75, 70, 145);
  ctx.fillStyle = '#2c3a4a';
  ctx.fillRect(856, 81, 58, 133);
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(885, 125, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.arc(885, 108, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(868, 148, 34, 40);
  // Writing desk.
  ctx.fillStyle = '#5d4126';
  ctx.fillRect(300, 295, 260, 105);
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(300, 295, 260, 14);
  ctx.fillStyle = '#f4e9c8';
  ctx.fillRect(340, 302, 60, 40);
  ctx.fillRect(420, 302, 60, 40);
  ctx.strokeStyle = '#8a6b45';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(348, 314);
  ctx.lineTo(392, 314);
  ctx.moveTo(348, 324);
  ctx.lineTo(392, 324);
  ctx.moveTo(428, 314);
  ctx.lineTo(472, 314);
  ctx.stroke();
  // Desk lamp: a brass shade on a stem, glowing over the papers.
  ctx.strokeStyle = '#8a6b45';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(519, 310);
  ctx.lineTo(519, 288);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(505, 288);
  ctx.lineTo(533, 288);
  ctx.lineTo(528, 272);
  ctx.lineTo(510, 272);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(244, 233, 200, 0.25)';
  ctx.beginPath();
  ctx.moveTo(505, 288);
  ctx.lineTo(533, 288);
  ctx.lineTo(548, 310);
  ctx.lineTo(490, 310);
  ctx.closePath();
  ctx.fill();
  // The iron safe.
  ctx.fillStyle = state.flags.safeOpen ? '#3a3f45' : '#565d66';
  ctx.fillRect(640, 195, 165, 185);
  ctx.strokeStyle = '#2c2f33';
  ctx.lineWidth = 4;
  ctx.strokeRect(640, 195, 165, 185);
  ctx.fillStyle = '#2c2f33';
  ctx.beginPath();
  ctx.arc(722, 262, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b96a';
  ctx.beginPath();
  ctx.arc(722, 262, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2f33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(722, 262);
  ctx.lineTo(722, 246);
  ctx.stroke();
  if (state.flags.safeOpen) {
    ctx.fillStyle = '#1a1d20';
    ctx.fillRect(655, 300, 135, 65);
    ctx.fillStyle = '#c9a227';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('3 - 1 - 4', 700, 335);
  } else {
    ctx.fillStyle = '#d9d9d9';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('· · ·', 700, 330);
  }
}

function paintGarden(ctx, state) {
  paintWall(ctx, '#101c33', '#1d2b4a');
  ctx.fillStyle = '#f4e9c8';
  for (const star of state.dressing.stars) {
    ctx.globalAlpha = 0.4 + (star.r / 2) * 0.6;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4e9c8';
  ctx.beginPath();
  ctx.arc(830, 80, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d2b0';
  ctx.beginPath();
  ctx.arc(820, 72, 6, 0, Math.PI * 2);
  ctx.arc(840, 88, 4, 0, Math.PI * 2);
  ctx.fill();
  paintFloor(ctx, '#2f5233', '#26422a');
  // Fountain.
  ctx.fillStyle = '#8a8f96';
  ctx.beginPath();
  ctx.ellipse(180, 380, 105, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a7a9b';
  ctx.beginPath();
  ctx.ellipse(180, 376, 88, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(168, 250, 24, 130);
  ctx.fillStyle = '#9fc4e0';
  ctx.beginPath();
  ctx.arc(180, 240, 10, 0, Math.PI * 2);
  ctx.fill();
  // Sundial.
  ctx.fillStyle = '#c9c2a8';
  ctx.fillRect(430, 380, 100, 16);
  ctx.beginPath();
  ctx.moveTo(480, 380);
  ctx.lineTo(480, 320);
  ctx.lineTo(500, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a8570';
  ctx.fillRect(470, 396, 20, 8);
  // Rose bush.
  ctx.fillStyle = '#2f5233';
  ctx.beginPath();
  ctx.arc(860, 350, 55, 0, Math.PI * 2);
  ctx.fill();
  for (const rose of state.dressing.roses) {
    ctx.fillStyle = '#c93c4a';
    ctx.beginPath();
    ctx.arc(rose.x, rose.y, rose.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Miso the cat, tail curled, washing a paw.
  ctx.fillStyle = '#e8a34a';
  ctx.beginPath();
  ctx.ellipse(700, 415, 42, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(738, 392, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(728, 380);
  ctx.lineTo(724, 366);
  ctx.lineTo(734, 378);
  ctx.closePath();
  ctx.moveTo(744, 378);
  ctx.lineTo(750, 364);
  ctx.lineTo(752, 380);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8a34a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(662, 420);
  ctx.quadraticCurveTo(640, 405, 648, 388);
  ctx.stroke();
}

// ---- Tomas, the clockmaker ----

function paintPlayer(ctx, player, time) {
  const bob = player.moving ? Math.abs(Math.sin(player.bob)) * 3 : Math.sin(time / 600) * 1;
  const x = player.x;
  const y = player.y - bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 4, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 5;
  const stride = player.moving ? Math.sin(player.bob) * 6 : 0;
  ctx.beginPath();
  ctx.moveTo(x - 4, y - 18);
  ctx.lineTo(x - 4 + stride, y);
  ctx.moveTo(x + 4, y - 18);
  ctx.lineTo(x + 4 - stride, y);
  ctx.stroke();
  // Body: waistcoat and shirt.
  ctx.fillStyle = '#6b4f8a';
  roundRect(ctx, x - 11, y - 44, 22, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#f4e9c8';
  ctx.fillRect(x - 3, y - 44, 6, 26);
  // Arms.
  ctx.strokeStyle = '#6b4f8a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 40);
  ctx.lineTo(x - 16, y - 26 + stride * 0.5);
  ctx.moveTo(x + 10, y - 40);
  ctx.lineTo(x + 16, y - 26 - stride * 0.5);
  ctx.stroke();
  // Head, beard and flat cap.
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 52, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.arc(x + player.facing * 2, y - 45, 7, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.arc(x, y - 56, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 12, y - 58, 24, 4);
}

// ---- inventory icons, drawn with shapes ----

export function drawItemIcon(ctx, itemId, x, y, size) {
  const s = size / 40;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (itemId === 'brassKey') {
    ctx.strokeStyle = '#d9b96a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, -6, 7, 0, Math.PI * 2);
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 14);
    ctx.moveTo(9, 9);
    ctx.lineTo(14, 4);
    ctx.moveTo(13, 13);
    ctx.lineTo(17, 9);
    ctx.stroke();
  } else if (itemId === 'cog') {
    ctx.fillStyle = '#d9b96a';
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const angle = (i / 8) * Math.PI * 2;
      ctx.rect(Math.cos(angle) * 12 - 3, Math.sin(angle) * 12 - 3, 6, 6);
    }
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c1e10';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'note') {
    ctx.fillStyle = '#f4e9c8';
    ctx.fillRect(-12, -15, 24, 30);
    ctx.strokeStyle = '#8a6b45';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-7, -6);
    ctx.lineTo(7, -6);
    ctx.moveTo(-7, 0);
    ctx.lineTo(7, 0);
    ctx.moveTo(-7, 6);
    ctx.lineTo(2, 6);
    ctx.stroke();
  } else if (itemId === 'oilCan') {
    ctx.fillStyle = '#7a9b4d';
    ctx.beginPath();
    ctx.ellipse(0, 6, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-4, -12, 8, 10);
    ctx.strokeStyle = '#7a9b4d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, -4);
    ctx.lineTo(16, -12);
    ctx.stroke();
  } else if (itemId === 'crank') {
    ctx.strokeStyle = '#c9c2a8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.lineTo(-12, -8);
    ctx.lineTo(8, -8);
    ctx.lineTo(8, 6);
    ctx.stroke();
    ctx.fillStyle = '#c9c2a8';
    ctx.beginPath();
    ctx.arc(8, 10, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'spring') {
    ctx.strokeStyle = '#d9b96a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 4; i += 1) {
      ctx.arc(-8 + i * 6, 0, 5, 0, Math.PI);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ---- the frame: HUD, dialogue, inventory ----

function paintChrome(ctx, world, screen, time) {
  const state = world.state;
  // Dialogue bar.
  ctx.fillStyle = '#1d1710';
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_WIDTH, DIALOGUE_HEIGHT);
  ctx.fillStyle = '#d9b96a';
  ctx.fillRect(0, DIALOGUE_Y, CANVAS_WIDTH, 2);
  ctx.fillStyle = '#f4e9c8';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  wrapText(ctx, state.dialogue, 24, DIALOGUE_Y + DIALOGUE_HEIGHT / 2, CANVAS_WIDTH - 48, 20);
  // Inventory strip.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = '#d9b96a';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, 2);
  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('INVENTORY', 24, INVENTORY_Y + 22);
  // The hint (or the selected item's name) sits to the right of the slots,
  // clear of them, instead of underneath the first slot.
  ctx.fillStyle = '#8a8570';
  ctx.font = '12px Georgia, serif';
  const selectedName = state.selected !== null
    ? `${ITEMS[state.selected].name} — click where to use it.`
    : 'Click an item, then click where to use it.';
  ctx.fillText(selectedName, 574, INVENTORY_Y + 40);
  state.inventory.forEach((itemId, index) => {
    const slotX = 170 + index * 64;
    const slotY = INVENTORY_Y + 12;
    ctx.fillStyle = state.selected === itemId ? '#4a3a1a' : '#33291a';
    roundRect(ctx, slotX, slotY, 54, 54, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === itemId ? '#f4e9c8' : '#6b5a38';
    ctx.lineWidth = state.selected === itemId ? 2.5 : 1.5;
    roundRect(ctx, slotX, slotY, 54, 54, 8);
    ctx.stroke();
    drawItemIcon(ctx, itemId, slotX + 27, slotY + 27, 40);
  });
  // HUD: room, goal, moves.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, 12, 10, 300, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#f4e9c8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(ROOM_NAMES[state.room], 24, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  const goalWidth = ctx.measureText(GOAL_TEXT).width + 24;
  roundRect(ctx, CANVAS_WIDTH - goalWidth - 12, 10, goalWidth, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#f4e9c8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(GOAL_TEXT, CANVAS_WIDTH - goalWidth, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, CANVAS_WIDTH - 120, 48, 108, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#f4e9c8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`Moves: ${state.moves}`, CANVAS_WIDTH - 108, 62);
  if (screen === SCREEN_TITLE) paintTitle(ctx, time);
  if (screen === SCREEN_WIN) paintWin(ctx, world);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [''];
  for (const word of words) {
    const trial = lines[lines.length - 1] === '' ? word : `${lines[lines.length - 1]} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && lines[lines.length - 1] !== '') lines.push(word);
    else lines[lines.length - 1] = trial;
  }
  const startY = y - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, index) => ctx.fillText(line, x, startY + index * lineHeight));
}

function paintTitle(ctx, time) {
  ctx.fillStyle = 'rgba(10, 8, 5, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  ctx.fillStyle = '#f4e9c8';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("The Clockmaker's", CANVAS_WIDTH / 2, 150);
  ctx.fillText('Last Key', CANVAS_WIDTH / 2, 205);
  ctx.fillStyle = '#d9b96a';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('A point-and-click adventure in three rooms', CANVAS_WIDTH / 2, 260);
  ctx.fillStyle = '#f4e9c8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('The Grand Clock has stopped. Find the key, open the drawer,', CANVAS_WIDTH / 2, 310);
  ctx.fillText('crack the safe, and wind the clock before midnight.', CANVAS_WIDTH / 2, 334);
  const pulse = 0.6 + 0.4 * Math.sin(time / 350);
  ctx.fillStyle = `rgba(217, 185, 106, ${pulse})`;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', CANVAS_WIDTH / 2, 400);
  ctx.textAlign = 'left';
}

function paintWin(ctx, world) {
  const summary = world.winSummary();
  ctx.fillStyle = 'rgba(10, 8, 5, 0.78)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  ctx.fillStyle = '#f4e9c8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Grand Clock lives again!', CANVAS_WIDTH / 2, 150);
  ctx.fillStyle = '#d9b96a';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('Midnight strikes — twelve clear chimes over the town.', CANVAS_WIDTH / 2, 205);
  ctx.fillStyle = '#f4e9c8';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(`You wound the clock in ${summary.moves} moves and ${summary.time}.`, CANVAS_WIDTH / 2, 260);
  if (summary.spring) ctx.fillText('...and the lucky spring you found is still in your pocket.', CANVAS_WIDTH / 2, 290);
  ctx.fillStyle = '#d9b96a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('— Click to play again —', CANVAS_WIDTH / 2, 360);
  ctx.textAlign = 'left';
}

// ---- the one entry point ----

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(world, screen, time) {
      const state = world.state;
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      if (state.room === 0) paintWorkshop(ctx, state, time);
      else if (state.room === 1) paintStudy(ctx, state);
      else paintGarden(ctx, state);
      // Door arrows, and a glow on the hovered hotspot.
      ctx.fillStyle = 'rgba(244, 233, 200, 0.85)';
      ctx.font = 'bold 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('‹', 30, 240);
      ctx.fillText('›', CANVAS_WIDTH - 30, 240);
      ctx.textAlign = 'left';
      if (state.hover !== null && screen === SCREEN_PLAY) {
        const hotspot = state.hover;
        const pulse = 0.5 + 0.3 * Math.sin(time / 250);
        ctx.strokeStyle = `rgba(244, 233, 200, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        roundRect(ctx, hotspot.x - 4, hotspot.y - 4, hotspot.w + 8, hotspot.h + 8, 10);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        const labelWidth = ctx.measureText(hotspot.label).width + 20;
        roundRect(ctx, hotspot.x + hotspot.w / 2 - labelWidth / 2, hotspot.y - 30, labelWidth, 22, 6);
        ctx.fill();
        ctx.fillStyle = '#f4e9c8';
        ctx.font = '13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(hotspot.label, hotspot.x + hotspot.w / 2, hotspot.y - 19);
        ctx.textAlign = 'left';
      }
      paintPlayer(ctx, state.player, time);
      paintChrome(ctx, world, screen, time);
    },
  };
}
