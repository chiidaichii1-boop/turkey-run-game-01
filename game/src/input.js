// Keyboard and mouse input, with edge detection: the game asks "was jump
// just pressed?" instead of polling raw keys, so a held key jumps once.
// Clicks and taps also jump, and click positions are reported so the title
// and end screens can offer clickable buttons.

export class Input {
  constructor(canvas) {
    this.down = new Set();
    this.pressed = new Set();
    this.clicks = [];
    this.canvas = canvas;

    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.down.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
      this.clicks.push({ x, y });
      this.pressed.add('Pointer');
    });
    window.addEventListener('blur', () => {
      this.down.clear();
    });
  }

  jumpPressed() {
    return (
      this.pressed.has('Space') ||
      this.pressed.has('KeyW') ||
      this.pressed.has('ArrowUp') ||
      this.pressed.has('Pointer')
    );
  }

  duckHeld() {
    return this.down.has('KeyS') || this.down.has('ArrowDown');
  }

  hidePressed() {
    return this.pressed.has('KeyS') || this.pressed.has('ArrowDown');
  }

  anyPressed() {
    return this.pressed.size > 0;
  }

  keyPressed(code) {
    return this.pressed.has(code);
  }

  // Drain the click queue; callers check whether a click landed in a rect.
  takeClicks() {
    const out = this.clicks;
    this.clicks = [];
    return out;
  }

  // Call once per frame, after the game has read the edges.
  endFrame() {
    this.pressed.clear();
  }
}
