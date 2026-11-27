// Turkey Run: the game itself. A state machine (title → play → caught /
// escaped) around one requestAnimationFrame loop, plus a screenshot mode:
// ?scene=title|play|barn|kitchen|caught|escaped renders one fixed,
// seeded frame and stops, so the screenshots are real renders of this code.

import { VIEW_W, VIEW_H, GROUND_Y, ESCAPE_DISTANCE_M } from './config.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World } from './world.js';
import { Fence, HangingKnife, Oven, Corn, Haystack } from './hazards.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import {
  drawBackground,
  drawHUD,
  drawTitle,
  drawCaught,
  drawEscaped,
} from './render.js';

const BEST_KEY = 'turkeyRunBest';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.sound = new SoundBank();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World((Math.random() * 1e9) | 0);
    this.state = 'title';
    this.hearts = 3;
    this.seenStumbles = 0;
    this.time = 0;
    this.best = this.loadBest();
    this.paused = false;
  }

  loadBest() {
    try {
      return Number(window.localStorage.getItem(BEST_KEY)) || 0;
    } catch {
      return 0;
    }
  }

  saveBest() {
    const score = Math.floor(this.world.score);
    if (score > this.best) {
      this.best = score;
      try {
        window.localStorage.setItem(BEST_KEY, String(score));
      } catch {
        // Private mode or blocked storage: the run still counts.
      }
    }
  }

  startRun() {
    this.world.reset((Math.random() * 1e9) | 0);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.hearts = 3;
    this.seenStumbles = 0;
    this.input.takeClicks(); // drop the click that started the run
    this.state = 'play';
    this.paused = false;
  }

  endRun(escaped) {
    this.state = escaped ? 'escaped' : 'caught';
    this.saveBest();
    if (escaped) this.sound.escaped();
    else this.sound.caught();
  }

  update(dt) {
    if (this.state === 'title') {
      this.time += dt;
      if (this.input.anyPressed()) {
        this.sound.ensure();
        this.startRun();
      }
      return;
    }
    if (this.state === 'caught' || this.state === 'escaped') {
      this.time += dt;
      if (this.input.keyPressed('KeyR') || this.input.takeClicks().length > 0) {
        this.sound.ensure();
        this.startRun();
      }
      return;
    }

    // Playing.
    if (this.input.keyPressed('KeyP')) this.paused = !this.paused;
    if (this.input.keyPressed('KeyM')) this.sound.muted = !this.sound.muted;
    if (this.paused) return;
    this.time += dt;

    this.turkey.update(dt, this.input, this.sound);
    const escaped = this.world.update(dt, this.turkey, this.farmer, this.sound);
    this.input.takeClicks(); // jumps use key edges; clicks must not linger into the end screen

    // Each fresh stumble costs exactly one heart.
    if (this.world.stumbles > this.seenStumbles) {
      this.hearts -= this.world.stumbles - this.seenStumbles;
      this.seenStumbles = this.world.stumbles;
    }
    if (this.hearts <= 0 || this.farmer.isGrabbing) {
      this.endRun(false);
      return;
    }
    if (escaped) {
      this.endRun(true);
    }
  }

  draw() {
    const ctx = this.ctx;
    const stage = this.world.stage;
    drawBackground(ctx, stage, this.world.distanceM, this.time);
    this.world.draw(ctx, this.time);
    this.turkey.draw(ctx, this.time);
    this.farmer.draw(ctx);

    if (this.state === 'play') {
      drawHUD(ctx, this);
      if (this.paused) {
        ctx.fillStyle = 'rgba(20,12,6,0.6)';
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 48px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED — press P to run on', VIEW_W / 2, VIEW_H / 2);
      }
    } else if (this.state === 'title') {
      // A turkey waits on the road behind the title panel.
      this.turkey.draw(ctx, this.time);
      drawTitle(ctx, this.best);
    } else if (this.state === 'caught') {
      drawCaught(ctx, this.world.score, this.world.distanceM, this.world.cornEaten);
    } else if (this.state === 'escaped') {
      drawEscaped(ctx, this.world.score, this.world.distanceM, this.world.cornEaten);
    }

    // Red hurt flash after a stumble.
    if (this.world.flash > 0) {
      ctx.fillStyle = `rgba(200,30,20,${this.world.flash * 0.22})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  frame(now) {
    const dt = Math.min(0.033, (now - this.lastNow) / 1000 || 0.016);
    this.lastNow = now;
    this.update(dt);
    this.draw();
    this.input.endFrame();
    requestAnimationFrame((t) => this.frame(t));
  }

  start() {
    this.lastNow = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  }

  // ---- Screenshot scenes: one fixed frame each, no loop. ----
  renderShot(scene) {
    const t = 1.234; // fixed clock so every render matches
    this.time = t;
    const ctx = this.ctx;

    if (scene === 'title') {
      this.world = new World(7);
      drawBackground(ctx, this.world.stage, 0, t);
      this.turkey.draw(ctx, t);
      drawTitle(ctx, 2450);
      return;
    }

    if (scene === 'caught') {
      this.world = new World(7);
      this.world.distanceM = 612;
      this.world.score = 6840;
      this.world.cornEaten = 9;
      drawBackground(ctx, this.world.stage, 612, t);
      this.farmer.closeness = 1;
      this.farmer.draw(ctx);
      drawCaught(ctx, 6840, 612, 9);
      return;
    }

    if (scene === 'escaped') {
      this.world = new World(7);
      this.world.distanceM = ESCAPE_DISTANCE_M;
      this.world.score = 12480;
      this.world.cornEaten = 21;
      drawBackground(ctx, this.world.stage, ESCAPE_DISTANCE_M, t);
      drawEscaped(ctx, 12480, ESCAPE_DISTANCE_M, 21);
      return;
    }

    // Play scenes: a frozen mid-run moment, seeded and staged by hand.
    const setups = {
      play: { seed: 11, stageAt: 120, score: 1450, corn: 4, hearts: 3, farmer: 0.35 },
      barn: { seed: 23, stageAt: 420, score: 5310, corn: 11, hearts: 3, farmer: 0.45 },
      kitchen: { seed: 37, stageAt: 780, score: 8920, corn: 16, hearts: 2, farmer: 0.62 },
    };
    const setup = setups[scene] || setups.play;
    this.world = new World(setup.seed);
    this.world.distanceM = setup.stageAt;
    this.world.score = setup.score;
    this.world.cornEaten = setup.corn;
    this.world.stageIndex = this.world.stageFor(setup.stageAt);
    this.hearts = setup.hearts;
    this.farmer.closeness = setup.farmer;
    this.state = 'play';

    // Hand-place the moment: turkey mid-jump over a fence, corn ahead,
    // the farmer closing in behind, the next danger already in view.
    this.turkey.y = GROUND_Y - 120;
    this.turkey.vy = -260;
    this.turkey.onGround = false;
    this.turkey.runPhase = 2.1;
    const fence = new Fence(540);
    const corn1 = new Corn(730, GROUND_Y - 190);
    const corn2 = new Corn(790, GROUND_Y - 190);
    const hay = new Haystack(980);
    const extra = [];
    if (scene === 'barn' || scene === 'kitchen') {
      const knife = new HangingKnife(830);
      knife.swing = 0.6;
      extra.push(knife);
    }
    if (scene === 'kitchen') {
      const oven = new Oven(1050);
      oven.fireOn = true;
      oven.fireTimer = 2.4;
      extra.push(oven);
    }
    this.world.entities = [fence, corn1, corn2, hay, ...extra];

    drawBackground(ctx, this.world.stage, setup.stageAt, t);
    this.world.draw(ctx, t);
    this.turkey.draw(ctx, t);
    this.farmer.draw(ctx);
    drawHUD(ctx, this);
  }
}

function boot() {
  const canvas = document.getElementById('game');
  const game = new Game(canvas);
  const params = new URLSearchParams(window.location.search);
  const scene = params.get('scene');
  if (scene) {
    game.renderShot(scene);
    document.title = `Turkey Run — ${scene}`;
  } else {
    game.start();
  }
}

document.addEventListener('DOMContentLoaded', boot);
