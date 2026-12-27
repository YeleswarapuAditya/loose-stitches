// Loose Stitches: replays. A run is kept as the keys held on each physics step. The physics always plays out the same way
// from the same keys, so running the level again shows exactly what happened, crash and all.
const Replay = (() => {
  const KEYS = ['go', 'back', 'jump', 'duck', 'dodge'], SEC = Math.round(1 / Sim.DT), LONGEST = 300 * SEC; // runs over five minutes aren't replayed

  class Tape {
    constructor(level, rider, seed = 0, sore = 0) { this.level = level; this.rider = rider; this.seed = seed; this.sore = sore; this.keys = []; this.bails = []; this.end = 0; }
    // Call just before each step of the real run, and bail() when the rider jumps off between steps.
    note(g) { if (g.state === 'play' && this.keys.length <= LONGEST) this.keys.push(KEYS.reduce((n, k, i) => n | (g.input[k] ? 1 << i : 0), 0)); }
    bail() { this.bails.push(this.keys.length); }
    // Call just after each step, so the tape knows where the run ended.
    check(g) { if (!this.end && g.state !== 'play') this.end = this.keys.length; }
    get ok() { return this.end > 0 && this.end <= LONGEST; }
    get start() { return Math.max(0, this.keys.findIndex(n => n) - SEC / 2); } // skips any waiting around before the first press
  }

  // One showing of a tape: the whole run, or only its last few seconds.
  class Reel {
    constructor(tape, secs) { this.tape = tape; this.g = new Sim.Game(tape.level, tape.rider, tape.seed, tape.sore); this.i = 0; this.from = secs ? Math.max(tape.start, tape.end - secs * SEC) : tape.start; }
    // Plays unseen up to the starting point, a few milliseconds at a time so the screen never stutters. True once it's there.
    wind(ms) { const stop = performance.now() + ms; while (this.i < this.from && performance.now() < stop) { this.feed(); this.g.step(); this.g.events.length = 0; } return this.i >= this.from; }
    feed() { const n = this.tape.keys[this.i] || 0; if (this.tape.bails.includes(this.i)) this.g.eject(); KEYS.forEach((k, j) => { this.g.input[k] = n >> j & 1; }); this.i++; }
    get near() { return this.i === this.tape.end - (SEC * .4 | 0); } // just before the end, which is worth seeing slowly
    get over() { return this.i > this.tape.end + SEC * (this.g.nabbed >= 0 ? Sim.GONE : 2.2); }
  }
  return { Tape, Reel };
})();
