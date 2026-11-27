// Everything drawn that is not a character or a hazard: the autumn
// backgrounds for each stage, the HUD, and the title and end screens.
// The screens are drawn with the same canvas calls as the game, so a
// screenshot of any state is a real render of the game's own code.

import { VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE_M } from './config.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx, stage, distanceM, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);

  // Low autumn sun and drifting clouds.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1060, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 430 + time * 12) % (VIEW_W + 240)) - 120;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 40, cy + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const offset = (distanceM * 50) % 260;
  if (stage.id === 'kitchen') {
    drawKitchenWall(ctx);
  } else {
    drawFarmHorizon(ctx, stage, offset, time);
  }

  // Ground: dirt road with a grassy edge and scrolling tufts.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const gx = ((i * 97 - offset * 2) % (VIEW_W + 100) + VIEW_W + 100) % (VIEW_W + 100) - 50;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 46);
    ctx.lineTo(gx + 8, GROUND_Y + 30);
    ctx.lineTo(gx + 16, GROUND_Y + 46);
    ctx.stroke();
  }
  if (stage.id === 'farmyard') drawPumpkins(ctx, offset);
}

function drawFarmHorizon(ctx, stage, offset, time) {
  // Rolling hills, a red barn, and orange-leafed trees scrolling past.
  ctx.fillStyle = '#8fae4e';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.quadraticCurveTo(320, GROUND_Y - 90, 640, GROUND_Y);
  ctx.quadraticCurveTo(960, GROUND_Y - 110, VIEW_W, GROUND_Y - 20);
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  const barnX = 880 - offset;
  ctx.fillStyle = '#a83a2a';
  ctx.fillRect(barnX, GROUND_Y - 150, 150, 150);
  ctx.fillStyle = '#7d2a1e';
  ctx.beginPath();
  ctx.moveTo(barnX - 12, GROUND_Y - 150);
  ctx.lineTo(barnX + 75, GROUND_Y - 205);
  ctx.lineTo(barnX + 162, GROUND_Y - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e3c6';
  ctx.fillRect(barnX + 55, GROUND_Y - 88, 40, 88);
  ctx.strokeStyle = '#7d2a1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(barnX + 55, GROUND_Y - 88);
  ctx.lineTo(barnX + 95, GROUND_Y);
  ctx.moveTo(barnX + 95, GROUND_Y - 88);
  ctx.lineTo(barnX + 55, GROUND_Y);
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    const tx = ((i * 360 - offset * 1.4) % (VIEW_W + 200) + VIEW_W + 200) % (VIEW_W + 200) - 100;
    drawTree(ctx, tx, GROUND_Y, time + i);
  }

  // Fence posts marching along the back of the road.
  ctx.fillStyle = '#7a5230';
  for (let x = -offset; x < VIEW_W; x += 130) {
    ctx.fillRect(x, GROUND_Y - 42, 8, 42);
  }
  ctx.fillRect(0, GROUND_Y - 34, VIEW_W, 5);
}

function drawTree(ctx, x, groundY, time) {
  ctx.fillStyle = '#6b4420';
  ctx.fillRect(x - 6, groundY - 70, 12, 70);
  const sway = Math.sin(time * 0.8) * 4;
  const blobs = [
    ['#d96a1e', 0, -96, 44],
    ['#e08a2e', -28 + sway, -76, 30],
    ['#c9561a', 28 - sway, -78, 30],
    ['#f2a93b', 0, -118, 28],
  ];
  for (const [color, dx, dy, r] of blobs) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + dx, groundY + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPumpkins(ctx, offset) {
  for (let i = 0; i < 3; i++) {
    const px = ((i * 520 + 180 - offset * 2) % (VIEW_W + 160) + VIEW_W + 160) % (VIEW_W + 160) - 80;
    ctx.fillStyle = '#e07b1f';
    ctx.beginPath();
    ctx.ellipse(px, GROUND_Y + 92, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c96a1e';
    ctx.beginPath();
    ctx.ellipse(px - 10, GROUND_Y + 92, 12, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(px + 10, GROUND_Y + 92, 12, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e8a2f';
    ctx.fillRect(px - 3, GROUND_Y + 68, 6, 10);
  }
}

function drawKitchenWall(ctx) {
  // Warm tiled wall, a window on the farm outside, hanging pans.
  ctx.fillStyle = '#e8c9a0';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.strokeStyle = 'rgba(120,70,30,0.25)';
  ctx.lineWidth = 2;
  for (let y = 0; y < GROUND_Y; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  for (let x = 0; x < VIEW_W; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // Window: the free fields, just out of reach.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(520, 90, 240, 180);
  ctx.fillStyle = '#aee2ff';
  ctx.fillRect(532, 102, 216, 156);
  ctx.fillStyle = '#7da23c';
  ctx.fillRect(532, 200, 216, 58);
  ctx.fillStyle = '#f7b733';
  ctx.beginPath();
  ctx.arc(700, 140, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(634, 102, 8, 156);
  ctx.fillRect(532, 176, 216, 8);
  // Hanging copper pans and a shelf of jars.
  for (let i = 0; i < 3; i++) {
    const px = 120 + i * 90;
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 60);
    ctx.lineTo(px, 96);
    ctx.stroke();
    ctx.fillStyle = '#b87333';
    ctx.beginPath();
    ctx.arc(px, 122, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a28';
    ctx.beginPath();
    ctx.arc(px, 122, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8a5a28';
  ctx.fillRect(920, 250, 260, 12);
  ctx.fillStyle = '#d96a1e';
  ctx.fillRect(940, 210, 34, 40);
  ctx.fillStyle = '#e8c85a';
  ctx.fillRect(990, 214, 30, 36);
  ctx.fillStyle = '#a83a2a';
  ctx.fillRect(1036, 208, 32, 42);
}

// ---- HUD ----

export function drawHUD(ctx, game) {
  const { world, hearts } = game;
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  roundRect(ctx, 16, 14, VIEW_W - 32, 64, 14);
  ctx.fill();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 36, 46);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(world.distanceM)} m / ${ESCAPE_DISTANCE_M} m`, 330, 46);

  // Distance bar to freedom.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 560, 32, 300, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#7ddc5a';
  const frac = Math.min(1, world.distanceM / ESCAPE_DISTANCE_M);
  roundRect(ctx, 560, 32, 300 * frac, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(world.stage.name, 880, 46);

  // Hearts: three chances before the farmer grabs the turkey.
  for (let i = 0; i < 3; i++) {
    const hx = 1060 + i * 44;
    drawHeart(ctx, hx, 46, i < hearts ? '#ff4d6d' : 'rgba(255,255,255,0.25)');
  }

  // The farmer's closeness, as a warning strip under the bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 16, 86, 260, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ff5a3c';
  roundRect(ctx, 16, 86, 260 * game.farmer.closeness, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('FARMER', 284, 91);

  // Last event ticker.
  if (world.lastEvent) {
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '16px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(world.lastEvent, VIEW_W - 36, 96);
  }
  ctx.restore();
}

function drawHeart(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.bezierCurveTo(-16, -4, -8, -16, 0, -7);
  ctx.bezierCurveTo(8, -16, 16, -4, 0, 10);
  ctx.fill();
  ctx.restore();
}

// ---- Screens ----

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(24,12,4,0.72)';
  roundRect(ctx, x, y, w, h, 20);
  ctx.fill();
  ctx.strokeStyle = '#f2a93b';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 20);
  ctx.stroke();
}

export function drawTitle(ctx, best) {
  panel(ctx, 240, 96, 800, 470);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf5c';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('TURKEY RUN', 640, 176);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('The Great Thanksgiving Escape', 640, 224);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Thanksgiving is coming — and you are the dinner.', 640, 268);
  ctx.fillText('Outrun the farmer, dodge the oven and the carving knife,', 640, 298);
  ctx.fillText('and reach the forest 1000 m away to escape.', 640, 328);
  ctx.fillStyle = '#7ddc5a';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('SPACE / CLICK — jump      S / ↓ — slide & hide in hay', 640, 380);
  ctx.fillText('Grab corn for points. Three stumbles and you are caught!', 640, 412);
  ctx.fillStyle = '#ff9d5c';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN', 640, 470);
  if (best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`Best escape so far: ${Math.floor(best)} points`, 640, 516);
  }
}

export function drawCaught(ctx, score, distanceM, corn) {
  panel(ctx, 240, 110, 800, 440);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5a3c';
  ctx.font = 'bold 60px system-ui, sans-serif';
  ctx.fillText('CAUGHT!', 640, 196);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('The farmer got you. Thanksgiving dinner is served...', 640, 248);
  drawRunStats(ctx, score, distanceM, corn, 300);
  ctx.fillStyle = '#ffcf5c';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('↻  PRESS R OR CLICK TO RUN AGAIN', 640, 486);
}

export function drawEscaped(ctx, score, distanceM, corn) {
  panel(ctx, 240, 110, 800, 440);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7ddc5a';
  ctx.font = 'bold 60px system-ui, sans-serif';
  ctx.fillText('ESCAPED!', 640, 196);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('You made it to the forest. No dinner today, farmer!', 640, 248);
  drawRunStats(ctx, score, distanceM, corn, 300);
  ctx.fillStyle = '#ffcf5c';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('↻  PRESS R OR CLICK TO RUN AGAIN', 640, 486);
}

function drawRunStats(ctx, score, distanceM, corn, y) {
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(`Score: ${Math.floor(score)}      Distance: ${Math.floor(distanceM)} m`, 640, y);
  ctx.fillText(`Corn collected: ${corn}`, 640, y + 34);
}
