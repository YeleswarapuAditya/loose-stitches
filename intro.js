// Loose Stitches: the opening scene. A toy sees another one finished, waits until nobody is looking, and jumps off the bench onto its ride.
// It is drawn in the first level's own world and ends in the exact spot where a run begins, so play starts without a cut.
const Intro = pen => {
  const { foes, INK, STEEL2, fill, line, circ, rr, seg } = pen, { LEN } = Sim;
  // When things happen, in seconds
  const AT = { stab: 1.1, boxed: 2.3, move: 2.9, moved: 4.1, nod: 5, leap: 6.1, land: 6.75, mount: 7.8, end: 8.3 };
  const TOP = 1.05, HEAD = -8.6, GAP = 2.7, GUARD = -3.7, EDGE = -5; // the bench: how high, where the needles are, how far apart the toys sit, where the guard stands, where it stops
  const clamp = k => Math.max(0, Math.min(1, k)), span = (t, a, b) => clamp((t - a) / (b - a)), ease = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const shift = t => GAP * ease(span(t, AT.move, AT.moved));

  // Where every part goes for a body with its hips at x, y. Angles are how far each limb swings forward from hanging straight down.
  function body(x, y, lean, armF, armB, legF, legB) {
    const la = -lean, up = d => { const [a, b] = rot(0, d, la); return [x + a, y + b]; }, out = { torso: [...up(.28), la], head: [...up(.84), la * .3] };
    const limb = (side, u, l, from, [a, bend]) => { const [kx, ky] = rot(0, -LEN[u], a), k = [from[0] + kx, from[1] + ky], [ex, ey] = rot(0, -LEN[l], a + bend); out[u + side] = [from[0] + kx / 2, from[1] + ky / 2, a]; out[l + side] = [k[0] + ex / 2, k[1] + ey / 2, a + bend]; };
    limb('F', 'ua', 'la', up(.5), armF); limb('B', 'ua', 'la', up(.5), armB); limb('F', 'ul', 'll', up(.02), legF); limb('B', 'ul', 'll', up(.02), legB); return out;
  }
  const put = (b, [x, y, a]) => { b.setPosition(new planck.Vec2(x, y)); b.setAngle(a); b.px = x; b.py = y; b.pa = a; };
  const stand = .87;
  function posed(t) {
    const from = HEAD - GAP + shift(t), fear = span(t, AT.moved, AT.moved + .4) * (t < AT.leap ? 1 : 0), shake = Math.sin(t * 55) * .025 * fear;
    if (t < AT.leap) { const dip = .16 * ease(span(t, AT.leap - .25, AT.leap)); return body(from + shake, TOP + stand - .42 - dip, .05 + dip, [.35 + .9 * fear, .5 + fear], [.1 + .7 * fear, .5 + fear], [1.45, -1.35], [1.25, -1.2]); } // sitting still, as a toy should
    const land = -2.5, x1 = -.75;
    if (t < AT.land) { const k = span(t, AT.leap, AT.land), x = mix(HEAD, land, k); return body(x, mix(TOP + .45, stand, k) + 1.7 * 4 * k * (1 - k) * .75, .35 - .3 * k, [2.4, .5], [-1.6, .4], [1.1 - .7 * k, -.7 + .5 * k], [-.9 + .8 * k, -.5]); }
    const k = span(t, AT.land, AT.mount), a = (t - AT.land) * 15; return body(mix(land, x1, k), stand - .06 + Math.abs(Math.sin(a)) * .09, .22, [Math.sin(a + Math.PI) * 1.1, 1.3], [Math.sin(a) * 1.1, 1.3], [Math.sin(a) * .95, -.5 - .6 * Math.max(0, Math.cos(a))], [Math.sin(a + Math.PI) * .95, -.5 - .6 * Math.max(0, -Math.cos(a))]);
  }

  // The film itself. g is a game that never runs: its rider is an actor, moved by hand.
  class Film {
    constructor(g) { this.t = 0; this.did = 0; this.g = g; g.scene = this; g.film = true; g.attached = false; this.seat = Object.fromEntries(Object.entries(g.parts).map(([k, b]) => { const p = b.getPosition(); return [k, [p.x, p.y, b.getAngle()]]; })); this.act(); }
    get over() { return this.t >= AT.end; }
    act() {
      const t = this.t, k = span(t, AT.mount, AT.end), to = posed(Math.min(t, AT.mount)); this.g.t = t;
      for (const n in to) put(this.g.parts[n], k ? [mix(to[n][0], this.seat[n][0], ease(k)), mix(to[n][1], this.seat[n][1], ease(k)) + Math.sin(k * Math.PI) * .75, to[n][2] + Math.atan2(Math.sin(this.seat[n][2] - to[n][2]), Math.cos(this.seat[n][2] - to[n][2])) * ease(k)] : to[n]);
      this.g.mood = t < AT.stab || t > AT.land + .3 ? 'happy' : 'scared';
    }
    // Plays on by dt and reports what just happened
    step(dt) {
      const was = this.t, on = []; this.t += dt; const now = (s, type, x, y) => { if (was < s && this.t >= s) on.push({ type, x, y }); }; if (this.t < AT.end + 1) { for (let i = 0; i < 3; i++) now(AT.stab + i * .34 + .1, 'stitch', HEAD, TOP + .1);
        now(AT.boxed - .15, 'done', HEAD, TOP + 2.7); now(AT.move, 'belt', HEAD, TOP); now(AT.moved + .15, 'hold', HEAD + 2.6, TOP + 3.1); now(AT.nod, 'nod', GUARD, 3); now(AT.leap, 'leap', HEAD, TOP); now(AT.leap + .16, 'miss', HEAD, TOP + .1); now(AT.leap + .42, 'snap', HEAD + 2.6, TOP + 1.9); now(AT.land, 'land', -2.5, 0); now(AT.land + .35, 'angry', HEAD + 1.6, TOP + 3.1); now(AT.mount, 'hop', -.7, 0); now(AT.end, 'go', 0, 1); }
      if (this.g.film) this.act(); return on;
    }
    // Where the camera looks: close on the bench, then across to where the run begins. z is a share of the usual zoom.
    get view() { const k = ease(span(this.t, AT.leap, AT.end)), n = ease(span(this.t, .2, AT.boxed)) * (1 - ease(span(this.t, AT.move, AT.moved + .4))); return { x: mix(-7.2 - .8 * n, 0, k), y: mix(3.1, 0, k), z: mix(1.06 + .16 * n, 1, k), k }; }
  }

  // How far up the needles are, over the bench: three quick stitches into the first toy, then one long, slow aim at you
  function needles(t) {
    const hop = s => { const k = (t - s) / .3; return k < 0 || k > 1 ? 9 : k < .33 ? 1.9 * (1 - k * 3) : 1.9 * (k * 3 - 1) / 2; }; let d = Math.min(...[0, 1, 2].map(i => hop(AT.stab + i * .34))); if (d > 2) d = 2.3;
    if (t > AT.moved && t < AT.leap + .1) d = 2.3 + .5 * ease(span(t, AT.moved, AT.leap - .2)) + Math.sin(t * 60) * .02; if (t >= AT.leap) d = t < AT.leap + .16 ? 2.8 * (1 - span(t, AT.leap, AT.leap + .16)) : t < AT.leap + 1 ? .05 : .05 + 2.4 * ease(span(t, AT.leap + 1, AT.leap + 2)); return d;
  }
  const near = (x0, s) => x0 < EDGE + 4 || s.g.film;
  return {
    Film,
    back(ctx, g, x0, x1) {
      const s = g.scene; if (!near(x0, s)) return; const t = s.t, art = foes.cast(ctx), slide = shift(t);
      for (let x = -13.2; x < EDGE; x += 2.6) { seg(x, 0, x, TOP - .4, INK, .34); seg(x, .06, x, TOP - .4, '#a8673a', .2); } rr(-14.2, TOP - .84, EDGE + 14.2, .26, .06); fill(INK); rr(-14.1, TOP - .78, EDGE + 14, .15, .04); fill('#c98a50');
      art.belt({ x0: -14.4, w: EDGE + 14.4, y0: TOP }, slide, x0, x1, -1);
      const x = HEAD + slide, shut = span(t, AT.boxed, AT.boxed + .22);
      if (!shut) art.misfit(x + Math.sin(t * 50) * .02 * (t < AT.stab + .8), TOP + .02, 1, 0, 0, 1.05); else { ctx.save(); ctx.translate(x, TOP + .05); const pop = shut < 1 ? shut * (1.6 - .6 * shut) : 1; ctx.scale(pop, pop); art.boxed(0, 0, 1, 0); ctx.restore(); }
      const f = t < AT.nod ? -1 : -Math.max(0, 1 - (t - AT.nod) * 3), u = { x: GUARD, y: 0, f, low: false, cone: Sim.TALL, seen: 0 }; art.watchman(u, { t, gaze: () => f || -.001 }, t); art.cone(u);
      if (g.film) { ctx.globalAlpha = .3; ctx.beginPath(); ctx.ellipse(0, -.02, 1.05, .1, 0, 0, 7); fill('#0b1020'); if (t > AT.land - .3) { const p = g.parts.torso.getPosition(); ctx.beginPath(); ctx.ellipse(p.x, -.02, .5, .08, 0, 0, 7); fill('#0b1020'); } ctx.globalAlpha = 1; }
    },
    front(ctx, g) {
      const s = g.scene; if (!near(-99, s)) return; const t = s.t, art = foes.cast(ctx), d = needles(t), at = { x: HEAD, y: TOP + d }, b = { px: at.x, py: at.y, getPosition: () => at };
      art.stitcher(b, { x0: -14.4, w: EDGE + 14.9, y0: TOP, x: HEAD, hit: HEAD, t0: t > AT.moved + .2 && t < AT.leap ? g.t - .8 * span(t, AT.moved + .2, AT.leap) : -99 }, g, t);
      // The one stitch it already has in you. It holds, then it doesn't.
      if (t > AT.moved + .1 && t < AT.leap + .42 && g.film) { const q = g.parts.torso.getWorldPoint(new planck.Vec2(-.18, .1)), k = span(t, AT.leap, AT.leap + .42), y = TOP + d + .6; for (const [w, col] of [[.12, INK], [.06, '#fff']]) { ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(HEAD, y); ctx.quadraticCurveTo((HEAD + q.x) / 2 - .5 * (1 - k), (y + q.y) / 2 - .35 * (1 - k), q.x, q.y); line(col, w * (1 - .4 * k)); ctx.lineCap = 'butt'; } }
    },
  };
};
