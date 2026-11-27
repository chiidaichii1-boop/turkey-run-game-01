// Turkey Run: Great Thanksgiving Escape — tuning and stage table.
// Every number that shapes how the game feels lives here, so the rest of
// the code reads as rules instead of magic constants.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 300;
export const GRAVITY = 2600;
export const JUMP_VELOCITY = -980;
export const SLIDE_TIME = 0.55;
export const HIDE_TIME = 2.2;
export const ESCAPE_DISTANCE_M = 1000;
export const METERS_PER_PIXEL = 0.02;

// The run crosses three places, each harder than the last. A stage names
// its look, its base speed, and which hazards may appear in it.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'FARMYARD',
    fromM: 0,
    baseSpeed: 330,
    skyTop: '#f7b733',
    skyBottom: '#fceabb',
    ground: '#b97a3c',
    grass: '#7da23c',
    hazards: ['fence', 'corn', 'haystack'],
  },
  {
    id: 'barn',
    name: 'THE BARN',
    fromM: 300,
    baseSpeed: 400,
    skyTop: '#c96f2e',
    skyBottom: '#f2c879',
    ground: '#8a5a28',
    grass: '#a8873a',
    hazards: ['fence', 'knife', 'corn', 'haystack'],
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    fromM: 700,
    baseSpeed: 470,
    skyTop: '#7d2d1e',
    skyBottom: '#e08a4c',
    ground: '#5d3a24',
    grass: '#8a6d3b',
    hazards: ['fence', 'knife', 'oven', 'corn'],
  },
];

// How far apart hazards spawn, in pixels, tightened as speed rises.
export const SPAWN_GAP_MIN = 430;
export const SPAWN_GAP_MAX = 760;

// Points: distance trickles in, corn pays, clearing a stage pays more.
export const SCORE_PER_METER = 10;
export const SCORE_PER_CORN = 50;
export const SCORE_STAGE_BONUS = 250;

// The farmer closes in a step every time the turkey stumbles.
export const FARMER_STEP = 0.34;
export const FARMER_MAX = 1.0;
