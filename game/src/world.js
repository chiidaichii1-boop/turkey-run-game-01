// The world: it scrolls the road under the turkey, spawns hazards from the
// stage table, moves the farmer, and settles every collision — corn eaten,
// stumbles, hiding, stage changes, and the escape at 1000 metres.

import {
  STAGES,
  SPAWN_GAP_MIN,
  SPAWN_GAP_MAX,
  SCORE_PER_METER,
  SCORE_PER_CORN,
  SCORE_STAGE_BONUS,
  ESCAPE_DISTANCE_M,
  METERS_PER_PIXEL,
  VIEW_W,
} from './config.js';
import { mulberry32, range, pick } from './random.js';
import { spawnHazard } from './hazards.js';

export class World {
  constructor(seed) {
    this.rng = mulberry32(seed);
    this.entities = [];
    this.distanceM = 0;
    this.score = 0;
    this.cornEaten = 0;
    this.stageIndex = 0;
    this.speed = STAGES[0].baseSpeed;
    this.spawnIn = 500;
    this.flash = 0; // red hurt flash, decays
    this.stumbles = 0; // how many times the turkey has been hit
    this.lastEvent = '';
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  reset(seed) {
    const fresh = new World(seed);
    Object.assign(this, fresh);
  }

  stageFor(distanceM) {
    let idx = 0;
    STAGES.forEach((s, i) => {
      if (distanceM >= s.fromM) idx = i;
    });
    return idx;
  }

  update(dt, turkey, farmer, sound) {
    const stage = this.stage;
    this.speed = stage.baseSpeed + this.distanceM * 0.12;
    this.distanceM += (this.speed * dt) * METERS_PER_PIXEL;
    this.score += this.speed * dt * METERS_PER_PIXEL * SCORE_PER_METER;
    if (this.flash > 0) this.flash -= dt * 2.4;

    // Stage change: fanfare, bonus points, new hazards on the road.
    const nextStage = this.stageFor(this.distanceM);
    if (nextStage !== this.stageIndex) {
      this.stageIndex = nextStage;
      this.score += SCORE_STAGE_BONUS;
      this.lastEvent = `Reached ${this.stage.name}! +${SCORE_STAGE_BONUS}`;
      if (sound) sound.stageUp();
    }

    // Spawn the next hazard or snack off the right edge.
    this.spawnIn -= this.speed * dt;
    if (this.spawnIn <= 0) {
      const kind = pick(this.rng, this.stage.hazards);
      this.entities.push(spawnHazard(kind, VIEW_W + 60, this.rng));
      this.spawnIn = range(this.rng, SPAWN_GAP_MIN, SPAWN_GAP_MAX);
    }

    // Move everything, resolve collisions, drop what left the screen.
    const box = turkey.hitbox;
    for (const e of this.entities) {
      e.update(dt, this.speed);
      if (e.kind === 'corn' && e.hits(box)) {
        e.taken = true;
        this.cornEaten += 1;
        this.score += SCORE_PER_CORN;
        if (sound) sound.corn();
      }
      if ((e.kind === 'fence' || e.kind === 'knife' || e.kind === 'oven') && e.hits(box)) {
        if (turkey.invulnTimer <= 0) this.stumble(turkey, farmer, sound);
      }
    }
    this.entities = this.entities.filter((e) => !e.offscreen && !(e.kind === 'corn' && e.taken));

    // Hiding: ducking beside a haystack tucks the turkey away and the
    // farmer, losing the scent, falls back a step.
    if (turkey.ducking || turkey.hidden) {
      const hay = this.entities.find((e) => e.kind === 'haystack');
      if (hay) {
        const hb = hay.nearBox();
        if (turkey.x > hb.x && turkey.x < hb.x + hb.w && !turkey.hidden) {
          turkey.hide(sound);
          farmer.closeness = Math.max(0, farmer.closeness - 0.34);
          this.lastEvent = 'Hidden in the hay — the farmer lost the trail!';
        }
      }
    }

    farmer.slipAway(dt);
    farmer.update(dt);
    return this.distanceM >= ESCAPE_DISTANCE_M;
  }

  stumble(turkey, farmer, sound) {
    turkey.stumble();
    farmer.stumbleCloser();
    this.flash = 1;
    this.stumbles += 1;
    this.lastEvent = 'Ouch! The farmer is closing in!';
    if (sound) sound.stumble();
  }

  draw(ctx, time) {
    // Draw far to near so the turkey and farmer stay on top.
    for (const e of this.entities) {
      if (e.kind === 'haystack' || e.kind === 'corn') e.draw(ctx, time);
    }
    for (const e of this.entities) {
      if (e.kind !== 'haystack' && e.kind !== 'corn') e.draw(ctx, time);
    }
  }
}
