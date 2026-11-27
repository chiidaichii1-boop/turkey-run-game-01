// Everything the turkey meets on the road: fences to jump, carving knives
// swinging overhead, ovens breathing fire, corn to snatch, and haystacks
// to hide in. Each hazard knows its own shape, motion and collision box.

import { GROUND_Y, VIEW_W } from './config.js';

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export class Fence {
  constructor(x) {
    this.kind = 'fence';
    this.x = x;
    this.w = 46;
    this.h = 74;
  }

  update(dt, speed) {
    this.x -= speed * dt;
  }

  get offscreen() {
    return this.x + this.w < -40;
  }

  hitbox() {
    return { x: this.x + 4, y: GROUND_Y - this.h + 8, w: this.w - 8, h: this.h - 8 };
  }

  hits(turkeyBox) {
    return turkeyBox ? boxesOverlap(this.hitbox(), turkeyBox) : false;
  }

  draw(ctx) {
    const x = this.x;
    const top = GROUND_Y - this.h;
    ctx.fillStyle = '#8a5a28';
    ctx.fillRect(x, top, 7, this.h);
    ctx.fillRect(x + this.w - 7, top, 7, this.h);
    ctx.fillStyle = '#a8763e';
    ctx.fillRect(x - 4, top + 10, this.w + 8, 9);
    ctx.fillRect(x - 4, top + 34, this.w + 8, 9);
    ctx.fillStyle = '#6b4420';
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + 3.5, top - 8);
    ctx.lineTo(x + 7, top);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + this.w - 7, top);
    ctx.lineTo(x + this.w - 3.5, top - 8);
    ctx.lineTo(x + this.w, top);
    ctx.closePath();
    ctx.fill();
  }
}

export class HangingKnife {
  constructor(x) {
    this.kind = 'knife';
    this.x = x;
    this.w = 30;
    this.swing = Math.random() * Math.PI * 2;
    this.length = 190;
  }

  update(dt, speed) {
    this.x -= speed * dt;
    this.swing += dt * 2.4;
  }

  get offscreen() {
    return this.x + 60 < -40;
  }

  // The blade hangs from a rope and swings; its tip is the danger.
  bladeTip() {
    const angle = Math.sin(this.swing) * 0.55;
    return {
      x: this.x + Math.sin(angle) * this.length,
      y: 150 + Math.cos(angle) * this.length,
      angle,
    };
  }

  hitbox() {
    const tip = this.bladeTip();
    return { x: tip.x - 12, y: tip.y - 66, w: 24, h: 76 };
  }

  hits(turkeyBox) {
    return turkeyBox ? boxesOverlap(this.hitbox(), turkeyBox) : false;
  }

  draw(ctx) {
    const tip = this.bladeTip();
    // Rope from the top of the screen.
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(this.x, 0);
    ctx.lineTo(tip.x, tip.y - 66);
    ctx.stroke();
    // The carving knife: silver blade, dark handle, glinting edge.
    ctx.save();
    ctx.translate(tip.x, tip.y - 34);
    ctx.rotate(tip.angle);
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(-7, -34, 14, 26);
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.moveTo(-9, -8);
    ctx.lineTo(9, -8);
    ctx.lineTo(6, 34);
    ctx.lineTo(0, 42);
    ctx.lineTo(-6, 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#f4f6f8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, -4);
    ctx.lineTo(-2, 34);
    ctx.stroke();
    ctx.restore();
  }
}

export class Oven {
  constructor(x) {
    this.kind = 'oven';
    this.x = x;
    this.w = 120;
    this.h = 150;
    this.fireTimer = 0;
    this.fireOn = false;
  }

  update(dt, speed) {
    this.x -= speed * dt;
    this.fireTimer += dt;
    // The oven breathes: two seconds of calm, then a one-second jet.
    const cycle = this.fireTimer % 3;
    this.fireOn = cycle > 2;
  }

  get offscreen() {
    return this.x + this.w < -40;
  }

  hitbox() {
    const box = { x: this.x + 6, y: GROUND_Y - this.h, w: this.w - 12, h: this.h };
    if (this.fireOn) {
      // The jet reaches above the oven — jumping over it mid-burst burns.
      box.y = GROUND_Y - this.h - 96;
      box.h = this.h + 96;
    }
    return box;
  }

  hits(turkeyBox) {
    return turkeyBox ? boxesOverlap(this.hitbox(), turkeyBox) : false;
  }

  draw(ctx, time) {
    const x = this.x;
    const top = GROUND_Y - this.h;
    // Chimney with a lazy puff of smoke.
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(x + this.w - 34, top - 46, 24, 46);
    const puff = (time * 0.6 + x * 0.01) % 1;
    ctx.fillStyle = `rgba(230,230,230,${0.55 * (1 - puff)})`;
    ctx.beginPath();
    ctx.arc(x + this.w - 22, top - 52 - puff * 44, 8 + puff * 10, 0, Math.PI * 2);
    ctx.fill();
    // Body and door window glowing with heat.
    ctx.fillStyle = '#3c3c46';
    ctx.fillRect(x, top, this.w, this.h);
    ctx.fillStyle = '#23232b';
    ctx.fillRect(x + 14, top + 52, this.w - 28, 62);
    ctx.fillStyle = this.fireOn ? '#ff9d00' : '#7a3b12';
    ctx.fillRect(x + 20, top + 58, this.w - 40, 50);
    ctx.fillStyle = '#ffd23e';
    ctx.fillRect(x + 20, top + 58, this.w - 40, 12);
    // Dials and a warning: the oven wants its turkey.
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.arc(x + 26, top + 26, 7, 0, Math.PI * 2);
    ctx.arc(x + 52, top + 26, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', x + this.w / 2, top + 132);

    if (this.fireOn) {
      // Roaring jet of flame above the door.
      const flick = Math.sin(time * 22 + x) * 8;
      ctx.fillStyle = '#ff7b00';
      ctx.beginPath();
      ctx.moveTo(x + 18, top + 58);
      ctx.quadraticCurveTo(x + this.w / 2 + flick, top - 96, x + this.w - 18, top + 58);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.moveTo(x + 34, top + 58);
      ctx.quadraticCurveTo(x + this.w / 2 - flick, top - 58, x + this.w - 34, top + 58);
      ctx.closePath();
      ctx.fill();
    }
  }
}

export class Corn {
  constructor(x, y) {
    this.kind = 'corn';
    this.x = x;
    this.y = y;
    this.taken = false;
    this.bobPhase = Math.random() * Math.PI * 2;
  }

  update(dt, speed) {
    this.x -= speed * dt;
  }

  get offscreen() {
    return this.x + 30 < -40;
  }

  hitbox() {
    return { x: this.x - 18, y: this.y - 20, w: 36, h: 40 };
  }

  hits(turkeyBox) {
    return !this.taken && turkeyBox ? boxesOverlap(this.hitbox(), turkeyBox) : false;
  }

  draw(ctx, time) {
    if (this.taken) return;
    const bob = Math.sin(time * 3 + this.bobPhase) * 4;
    ctx.save();
    ctx.translate(this.x, this.y + bob);
    // Green husk leaves.
    ctx.fillStyle = '#4e8a2f';
    ctx.beginPath();
    ctx.moveTo(-14, 14);
    ctx.lineTo(-4, -16);
    ctx.lineTo(2, 14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, 14);
    ctx.lineTo(4, -16);
    ctx.lineTo(-2, 14);
    ctx.closePath();
    ctx.fill();
    // The golden cob with kernel rows.
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.ellipse(0, -2, 11, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a520';
    ctx.lineWidth = 1.5;
    for (let r = -10; r <= 10; r += 6) {
      ctx.beginPath();
      ctx.moveTo(-9, r);
      ctx.lineTo(9, r);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export class Haystack {
  constructor(x) {
    this.kind = 'haystack';
    this.x = x;
    this.w = 110;
    this.h = 84;
  }

  update(dt, speed) {
    this.x -= speed * dt;
  }

  get offscreen() {
    return this.x + this.w < -40;
  }

  // Standing in a haystack's shadow is where hiding works.
  nearBox() {
    return { x: this.x - 10, y: GROUND_Y - 90, w: this.w + 20, h: 90 };
  }

  hits() {
    return false; // hay never hurts
  }

  draw(ctx) {
    const x = this.x;
    // Golden mound with straw strokes.
    ctx.fillStyle = '#e0a83c';
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.quadraticCurveTo(x + this.w / 2, GROUND_Y - this.h * 1.5, x + this.w, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b57f22';
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const sx = x + 12 + i * 14;
      ctx.beginPath();
      ctx.moveTo(sx, GROUND_Y - 8);
      ctx.quadraticCurveTo(sx + 6, GROUND_Y - 44, sx - 4, GROUND_Y - 62);
      ctx.stroke();
    }
    ctx.fillStyle = '#f2d492';
    ctx.beginPath();
    ctx.ellipse(x + this.w / 2, GROUND_Y - this.h + 6, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function spawnHazard(kind, x, rng) {
  switch (kind) {
    case 'fence':
      return new Fence(x);
    case 'knife':
      return new HangingKnife(x);
    case 'oven':
      return new Oven(x);
    case 'corn':
      return new Corn(x, GROUND_Y - 130 - rng() * 90);
    case 'haystack':
      return new Haystack(x);
    default:
      return new Fence(x);
  }
}
