// The player: a plump brown turkey with a fan of autumn tail feathers.
// It runs in place while the world scrolls, jumps, slides low under blades,
// and can dive into a haystack to hide from the farmer.

import { GROUND_Y, GRAVITY, JUMP_VELOCITY, SLIDE_TIME, HIDE_TIME, TURKEY_X } from './config.js';

export class Turkey {
  constructor() {
    this.x = TURKEY_X;
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.slideTimer = 0;
    this.hidden = false;
    this.hideTimer = 0;
    this.invulnTimer = 0;
    this.runPhase = 0;
    this.squash = 0;
  }

  get width() {
    return this.ducking ? 86 : 64;
  }

  get height() {
    if (this.hidden) return 10;
    return this.ducking ? 44 : 78;
  }

  get top() {
    return this.y - this.height;
  }

  jump(sound) {
    if (!this.onGround || this.hidden) return;
    this.vy = JUMP_VELOCITY;
    this.onGround = false;
    this.ducking = false;
    if (sound) sound.jump();
  }

  slide() {
    if (!this.onGround || this.hidden) return;
    this.ducking = true;
    this.slideTimer = SLIDE_TIME;
  }

  hide(sound) {
    if (!this.onGround || this.hidden) return;
    this.hidden = true;
    this.hideTimer = HIDE_TIME;
    this.ducking = false;
    if (sound) sound.hide();
  }

  stumble() {
    this.invulnTimer = 1.2;
    this.vy = -320;
    this.onGround = false;
  }

  update(dt, input, sound) {
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.slideTimer > 0) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.ducking = false;
    }
    if (this.hidden) {
      this.hideTimer -= dt;
      if (this.hideTimer <= 0) this.hidden = false;
      return;
    }

    this.runPhase += dt * 11;
    if (this.squash > 0) this.squash -= dt * 4;

    if (input.jumpPressed()) this.jump(sound);
    if (input.duckHeld()) this.slide();

    this.vy += GRAVITY * dt;
    this.y += this.vy * dt;
    if (this.y >= GROUND_Y) {
      if (!this.onGround && this.vy > 500) this.squash = 1;
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
    }
  }

  // Axis-aligned box used for hazard collision. Hidden turkeys cannot be hit.
  get hitbox() {
    if (this.hidden) return null;
    return { x: this.x - 26, y: this.top + 6, w: 56, h: this.height - 8 };
  }

  draw(ctx, time) {
    if (this.hidden) return; // tucked inside the haystack
    if (this.invulnTimer > 0 && Math.floor(time * 14) % 2 === 0) return; // blink

    ctx.save();
    ctx.translate(this.x, this.y);
    // Soft ground shadow, shrinking as the turkey climbs.
    const airHeight = Math.max(0, GROUND_Y - this.y);
    const shadowScale = Math.max(0.35, 1 - airHeight / 500);
    ctx.fillStyle = `rgba(0,0,0,${0.22 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(0, GROUND_Y - this.y, 34 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    const bob = this.onGround ? Math.sin(this.runPhase) * 3 : 0;
    const squashY = 1 - this.squash * 0.18;
    const squashX = 1 + this.squash * 0.18;
    ctx.scale(squashX, squashY);
    ctx.translate(0, bob);

    if (this.ducking) {
      this.drawSliding(ctx);
    } else {
      this.drawRunning(ctx, time);
    }
    ctx.restore();
  }

  drawRunning(ctx, time) {
    const legSwing = this.onGround ? Math.sin(this.runPhase) * 14 : 8;
    // Tail fan: five autumn feathers fanning behind.
    const featherColors = ['#c96a1e', '#e09b2d', '#8a4b1f', '#d9822b', '#b3541e'];
    ctx.save();
    ctx.translate(-26, -46);
    for (let i = 0; i < 5; i++) {
      const angle = -0.9 + i * 0.45;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = featherColors[i];
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2d492';
      ctx.beginPath();
      ctx.ellipse(0, -40, 4, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // Legs: two orange sticks, swinging while running, tucked while airborne.
    ctx.strokeStyle = '#e07b28';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -12);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -12);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Body: a plump brown oval.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, -40, 34, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8d5a2b';
    ctx.beginPath();
    ctx.ellipse(4, -34, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing, flapping a little with the run.
    const flap = this.onGround ? Math.sin(this.runPhase) * 0.25 : -0.5;
    ctx.save();
    ctx.translate(-6, -44);
    ctx.rotate(flap);
    ctx.fillStyle = '#5d3a17';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 12, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Neck and head.
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(20, -78, 12, 34);
    ctx.fillStyle = '#8d5a2b';
    ctx.beginPath();
    ctx.arc(28, -80, 15, 0, Math.PI * 2);
    ctx.fill();
    // Beak, wattle and bright eye.
    ctx.fillStyle = '#f2a007';
    ctx.beginPath();
    ctx.moveTo(40, -84);
    ctx.lineTo(54, -78);
    ctx.lineTo(40, -74);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.ellipse(38, -70, 4, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(32, -84, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(33, -84, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Little red snood over the beak.
    ctx.fillStyle = '#d9382b';
    ctx.beginPath();
    ctx.arc(42, -86, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSliding(ctx) {
    // Low and long: body stretched forward, tail up, legs tucked.
    ctx.fillStyle = '#c96a1e';
    ctx.save();
    ctx.translate(-38, -26);
    ctx.rotate(-0.5);
    ctx.beginPath();
    ctx.ellipse(0, -14, 8, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, -22, 44, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8d5a2b';
    ctx.beginPath();
    ctx.ellipse(26, -30, 13, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2a007';
    ctx.beginPath();
    ctx.moveTo(36, -34);
    ctx.lineTo(50, -29);
    ctx.lineTo(36, -25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(28, -34, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(29, -34, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}
