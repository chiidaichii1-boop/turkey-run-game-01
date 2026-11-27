// All sound is synthesized with WebAudio — no audio files, no network.
// Every effect is a short oscillator/envelope gesture, so the game stays
// silent until the player first presses a key or clicks (the browser's
// autoplay rule), and a mute toggle (M) silences it all.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  // Lazily create the context on the first user gesture.
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freqFrom, freqTo, seconds, type, gain) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), t0 + seconds);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  // The turkey's jump: a quick rising chirp.
  jump() {
    this.tone(300, 720, 0.16, 'sine', 0.16);
  }

  // Corn pickup: two bright plucks.
  corn() {
    this.tone(880, 880, 0.07, 'triangle', 0.14);
    setTimeout(() => this.tone(1320, 1320, 0.09, 'triangle', 0.12), 60);
  }

  // Stumbling into something: a low thud plus a startled gobble.
  stumble() {
    this.tone(160, 60, 0.22, 'square', 0.2);
    this.tone(500, 240, 0.18, 'sawtooth', 0.1);
  }

  // Hiding in the hay: a soft rustle (filtered noise-ish low sweep).
  hide() {
    this.tone(900, 300, 0.25, 'sine', 0.07);
  }

  // Caught: a short descending "sad trombone".
  caught() {
    const notes = [392, 370, 349, 311];
    notes.forEach((f, i) => setTimeout(() => this.tone(f, f * 0.94, 0.28, 'sawtooth', 0.12), i * 170));
  }

  // Escaped: a little rising fanfare.
  escaped() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => setTimeout(() => this.tone(f, f, 0.22, 'triangle', 0.14), i * 120));
  }

  // Stage change: a warm two-note chime.
  stageUp() {
    this.tone(660, 660, 0.12, 'triangle', 0.12);
    setTimeout(() => this.tone(990, 990, 0.18, 'triangle', 0.12), 110);
  }
}
