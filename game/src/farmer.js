// The farmer: he never stops coming. His distance behind the turkey is a
// picture of the turkey's mistakes — every stumble lets him lunge closer,
// every clean stretch lets the turkey pull away again. At full closeness
// he grabs the turkey and the run ends.

import { GROUND_Y, FARMER_STEP, FARMER_MAX } from './config.js';

export class Farmer {
  constructor() {
    this.closeness = 0; // 0 = far behind, 1 = grabbing the turkey
    this.runPhase = 0;
    this.lunge = 0; // brief extra surge right after a stumble
    this.shoutTimer = 0;
  }

  // Screen x of the farmer: he trails the turkey from the left edge.
  get x() {
    const base = -70 + this.closeness * 300;
    return base + this.lunge * 46;
  }

  stumbleCloser() {
    this.closeness = Math.min(FARMER_MAX, this.closeness + FARMER_STEP);
    this.lunge = 1;
    this.shoutTimer = 0.9;
  }

  slipAway(dt) {
    // Clean running slowly rebuilds the gap.
    this.closeness = Math.max(0, this.closeness - dt * 0.03);
  }

  update(dt) {
    this.runPhase += dt * 12;
    if (this.lunge > 0) this.lunge = Math.max(0, this.lunge - dt * 2.2);
    if (this.shoutTimer > 0) this.shoutTimer -= dt;
  }

  get isGrabbing() {
    return this.closeness >= FARMER_MAX;
  }

  draw(ctx) {
    const x = this.x;
    if (x < -140) return; // still off-screen, only his shadow of dread
    ctx.save();
    ctx.translate(x, GROUND_Y);
    const swing = Math.sin(this.runPhase) * 12;

    // Pitchfork, jabbing forward as he runs.
    ctx.strokeStyle = '#6b4a26';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(28, -96);
    ctx.lineTo(52, -128);
    ctx.stroke();
    ctx.strokeStyle = '#c8ccd4';
    ctx.lineWidth = 3;
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.moveTo(52 + dx, -128);
      ctx.lineTo(52 + dx, -142);
      ctx.stroke();
    }

    // Legs in blue overalls, pumping.
    ctx.strokeStyle = '#2f4d7a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-4, -52);
    ctx.lineTo(-4 + swing, 0);
    ctx.moveTo(6, -52);
    ctx.lineTo(6 - swing, 0);
    ctx.stroke();

    // Red shirt and overall straps.
    ctx.fillStyle = '#b3372a';
    ctx.fillRect(-18, -104, 38, 54);
    ctx.fillStyle = '#2f4d7a';
    ctx.fillRect(-14, -104, 8, 34);
    ctx.fillRect(8, -104, 8, 34);
    ctx.fillRect(-18, -76, 38, 12);

    // Arms reaching forward for the turkey.
    ctx.strokeStyle = '#b3372a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(14, -96);
    ctx.lineTo(34, -78 + Math.sin(this.runPhase * 0.5) * 4);
    ctx.stroke();

    // Head: angry brows, big mustache, straw hat.
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(4, -120, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a1a';
    ctx.beginPath();
    ctx.ellipse(4, -112, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, -126);
    ctx.lineTo(2, -122);
    ctx.moveTo(14, -126);
    ctx.lineTo(6, -122);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-1, -121, 2.4, 0, Math.PI * 2);
    ctx.arc(9, -121, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(-1, -121, 1.2, 0, Math.PI * 2);
    ctx.arc(9, -121, 1.2, 0, Math.PI * 2);
    ctx.fill();

    // Straw hat with a red band.
    ctx.fillStyle = '#e8c85a';
    ctx.beginPath();
    ctx.ellipse(4, -132, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9b23c';
    ctx.beginPath();
    ctx.ellipse(4, -138, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b3372a';
    ctx.fillRect(-9, -136, 26, 4);

    // Shout when he lunges: the turkey is nearly his.
    if (this.shoutTimer > 0) {
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#7a1f16';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(52, -168, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b3372a';
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 52, -168);
    }
    ctx.restore();
  }
}
