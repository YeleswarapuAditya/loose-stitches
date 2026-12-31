// Loose Stitches: soft light for a room. Blurred shadows, dust in the guards' torches and lint in the air. draw.js decides which rooms get it.
// It is only ever paint. Nothing here may hide a danger, change where a guard's light ends, or give a false floor away.
window.Soft = pen => {
  const { seed, solid, ground, now, TAU } = pen, size = 64, step = x => x * x * (3 - 2 * x), slow = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;
  // The blur is worked out once and stretched to fit, because blurring on every frame is too slow for phones
  const paint = f => { let pic; return () => { if (pic) return pic; pic = document.createElement('canvas'); pic.width = pic.height = size; const c = pic.getContext('2d'), d = c.createImageData(size, size); for (let i = 0; i < size * size; i++) { const [r, a] = f((i % size + .5) / size * 2 - 1, (Math.floor(i / size) + .5) / size * 2 - 1); d.data.set([r[0], r[1], r[2], a * 255], i * 4); } c.putImageData(d, 0, 0); return pic; }; };
  const NIGHT = [6, 10, 24], side = x => step(Math.min(1, (1 - Math.abs(x)) / .5));
  const blob = paint((x, y) => [NIGHT, step(Math.max(0, 1 - Math.hypot(x, y)))]), slab = paint((x, y) => [NIGHT, side(x) * side(y)]);
  const lattice = (x, y, n) => { const i = Math.floor(x), j = Math.floor(y), u = step(x - i), v = step(y - j), q = (a, b) => seed((a % n + n) % n * 17 + (b % n + n) % n * 91 + n); return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; // wraps round, so it can drift for ever
  const haze = paint((x, y) => { const p = x + 1, q = y + 1, k = .65 * lattice(p * 2, q * 2, 4) + .35 * lattice(p * 4, q * 4, 8); return [[255, 246, 205], step(Math.max(0, Math.min(1, (k - .35) / .4)))]; });

  // The top of whatever is underneath a spot. False floors count like any other ground, or a missing shadow would show where they are.
  function under(g, x, below) {
    let y = solid(g.L, x, 0) ? ground(g.L, x) : -1e9; if (y > below) y = -1e9;
    for (const b of g.shelves) { const p = now(b); if (Math.abs(p.x - x) <= b.u.w / 2 && p.y + .2 < below) y = Math.max(y, p.y + .2); }
    for (const b of g.props) if (b.u.k === 'plank') { const p = now(b); if (Math.abs(p.x - x) <= b.u.w / 2 + .02 && p.y < below) y = Math.max(y, p.y + .1); }
    return y > -1e8 ? y : null;
  }
  // A shadow is laid down in narrow strips, so it follows slopes and steps and stops at the edge of a gap
  function lay(c, g, x, w, k, below, deep, pic = blob()) {
    if (k <= .01) return; const m = c.getTransform(), snap = q => (Math.round(m.a * q + m.e) - m.e) / m.a, n = Math.ceil(w * 2 / .3); c.save(); c.globalAlpha = k;
    let from = null, to, flat; const put = (a, b, y, z) => { c.save(); c.translate(a, y); if (y !== z && Math.abs(z - y) < .5) c.transform(1, (z - y) / (b - a), 0, 1, 0, 0); c.scale(1, -1); c.drawImage(pic, (a - x + w) / (w * 2) * size, size / 2, (b - a) / (w * 2) * size, size / 2, 0, 0, b - a, deep); c.restore(); };
    for (let i = 0; i <= n; i++) { // level strips side by side are laid down as one
      const a = snap(x - w + i * w * 2 / n), b = snap(x - w + (i + 1) * w * 2 / n), some = i < n && b > a, y = some ? under(g, a + .01, below) : null, z = some ? under(g, b - .01, below) : null; if (i < n && !some) continue;
      if (from !== null && !(y === flat && z === flat)) { put(from, to, flat, flat); from = null; } if (y === null || z === null) continue;
      if (y !== z) put(a, b, y, z); else { if (from === null) { from = a; flat = y; } to = b; }
    }
    c.restore();
  }
  return {
    // Under a toy: small and dark on the ground, wide and faint high up, so jumps can still be judged
    toy(c, o, g) {
      const q = now(o.attached ? o.ch : o.parts.torso), y = under(g, q.x, q.y + .5); if (y === null) return; const h = Math.max(0, q.y - y - .6), k = 1 - h / 7; if (k <= 0) return;
      lay(c, g, q.x, .95 + h * .12, .62 * k, q.y + .5, .34); lay(c, g, q.x, .5, .5 * k * k, q.y + .5, .2);
    },
    // Under things that hang or stand in plain sight. Traps that drop out of nowhere get none, since a shadow would warn of them.
    things(c, g, x0, x1) {
      for (const b of g.shelves) { const p = now(b), w = b.u.w / 2; if (b.u.k === 'lid' || b.u.k === 'slip' || p.x + w < x0 - 2 || p.x - w > x1 + 2) continue; const y = under(g, p.x, p.y - .3), h = y === null ? 3 : p.y - y; lay(c, g, p.x, w + .3 + h * .12, .6 * Math.max(.35, 1 - h / 9), p.y - .3, .75, slab()); }
      for (const u of g.watches) if (u.x > x0 - 2 && u.x < x1 + 2 && !u.hatch && !u.tossed) { lay(c, g, u.x, 1.25, .62, u.y + .3, .42); lay(c, g, u.x, .7, .4, u.y + .3, .2); }
      for (const s of g.springs) if (s.x > x0 - 2 && s.x < x1 + 2) lay(c, g, s.x, 1.2, .6, s.y + .3, .36);
    },
    // Things on the shelves: a blurred shape on the wall behind, away from the window, and a dark patch where they stand
    behind(c, x, y, h, a) { c.globalAlpha = a; c.drawImage(slab(), size * .42, 0, size * .58, size * .8, x + h * .05, y - h * .98, h * .78, h); c.globalAlpha = 1; }, // the left half would be hidden anyway
    foot(c, x, y, h, z) { c.globalAlpha = .6; c.drawImage(blob(), 0, size / 2, size, size / 2, x - h * .75, y, h * 1.5, 20 * z); c.globalAlpha = 1; },
// The front of a shelf, darkest just under its lip
    board(c, y, z, col, foot, mix) { const f = c.createLinearGradient(0, y, 0, y + 170 * z), at = (k, d) => f.addColorStop(k, mix(mix(col, foot, k), '#060a18', d)); at(0, .5); at(.04, .5); at(.13, .2); at(.31, 0); at(1, 0); return f; },
    // Dust in a torch beam. The caller has already clipped to the exact shape that catches a toy, so none of this can spill past its edge.
    // It only ever lightens the beam, never so much that its colour is lost: yellow is searching, red has seen you.
    beam(c, u, t, hot) {
      const q = u.cone, dir = Math.sign(u.f) * Math.abs(u.f), wide = q.up - q.down; t *= slow; c.save();
      for (let i = 0; i < 5; i++) { // shafts, fanning out from the glass
        const a = q.down + wide * (.1 + .2 * i + .05 * Math.sin(t * .5 + i * 2.3)), w = wide * (.045 + .03 * seed(i + 4)), f = c.createRadialGradient(q.x, q.y, q.mouth - q.x, q.x, q.y, q.len), k = .3 + .12 * Math.sin(t * .8 + i * 1.7);
        f.addColorStop(0, `rgba(255,${hot ? '190,170' : '240,190'},${k})`); f.addColorStop(1, 'rgba(255,230,170,0)'); c.beginPath(); c.moveTo(q.x, q.y); c.arc(q.x, q.y, q.len, a - w, a + w); c.closePath(); c.fillStyle = f; c.fill();
      }
      c.globalAlpha = hot ? .1 : .17; for (const [v, s] of [[.16, 3.4], [-.1, 5]]) { const o = ((t * v) % s + s) % s; for (let x = -s + o; x < q.len + 1; x += s) for (let y = -s; y < 5; y += s) c.drawImage(haze(), x, y, s, s); }
      for (let i = 0; i < 72; i++) { // specks stay where they are in the room, and light up as the beam swings over them
        const X = (seed(i + 300) * 12 + t * (.1 + .16 * seed(i + 9))) % 12 - 6, y = ((seed(i + 500) * 4.6 - t * (.05 + .1 * seed(i + 77))) % 4.6 + 4.6) % 4.6 + .1 * Math.sin(t * 1.1 + i), x = X / dir; if (x < q.mouth || x > q.len + 1) continue;
        c.globalAlpha = (.55 + .4 * Math.sin(t * (1 + seed(i)) + i * 2)) * (1 - .45 * x / q.len); c.beginPath(); c.ellipse(x, y, (.02 + .035 * seed(i + 40) ** 2) / Math.max(.3, Math.abs(dir)), .02 + .035 * seed(i + 40) ** 2, 0, 0, TAU); c.fillStyle = '#fffbe8'; c.fill();
      }
      c.restore();
    },
    // The same for the big torches that shine down on a patch of floor. The caller has clipped to the light here too.
    shaft(c, hx, hy, x, y, r, t, hot) {
      t *= slow; c.save(); const f = c.createLinearGradient(hx, hy, x, y), a0 = c.globalAlpha; f.addColorStop(0, `rgba(255,${hot ? '190,170' : '240,190'},.34)`); f.addColorStop(1, 'rgba(255,236,185,.06)'); c.fillStyle = f;
      for (let i = 0; i < 5; i++) { const m = x + r * (-.8 + .4 * i + .12 * Math.sin(t * .5 + i * 2.3)), w = r * (.08 + .06 * seed(i + 4)); c.beginPath(); c.moveTo(hx, hy); c.lineTo(m - w, y); c.lineTo(m + w, y); c.closePath(); c.fill(); }
      const w = Math.abs(hx - x) + r * 2, h = hy - y, left = Math.min(hx, x) - r; c.fillStyle = '#fffbe8'; // specks belong to the room, not the beam, so they are counted from the start of the level
      const cell = 1.3, i0 = Math.floor(left / cell), i1 = Math.ceil((left + w) / cell), j1 = Math.ceil(Math.min(h, 9) / cell);
      for (let i = i0; i < i1; i++) for (let j = 0; j < j1; j++) { const n = i * 13.7 + j * 71.3, X = (i + seed(n) + .4 * Math.sin(t * .3 + n)) * cell, Y = y + (j + seed(n + 5) + .4 * Math.sin(t * .23 + n * 2)) * cell; c.globalAlpha = a0 * (.45 + .35 * Math.sin(t * (1 + seed(n + 2)) + n)); c.beginPath(); c.arc(X, Y, .025 + .04 * seed(n + 8) ** 2, 0, TAU); c.fill(); }
      c.restore();
    },
    // Lint and loose ends in the air of the room. It hangs behind the track and everything on it, and stays pale and small, so it is never taken for a coin or a pin.
    lint(c, W, H, z, cam, t, col, panes) {
      t *= slow; const wrap = (v, n) => (v % n + n) % n, w = W + 80; c.lineCap = 'round';
      for (let i = 0; i < 52; i++) {
        const near = .3 + .7 * seed(i + 610), par = 5 + 14 * near, x = wrap(seed(i + 620) * w + t * (5 + 9 * seed(i + 630)) * z - cam.x * par * z, w) - 40 + Math.sin(t * .5 + i) * 7 * z, y = wrap(seed(i + 640) * H + t * (3 + 7 * near) * z + cam.y * par * .55 * z, H + 40) - 20, s = z * near, turn = t * (.2 + .3 * seed(i + 650)) + i;
        c.globalAlpha = (.32 + .36 * near) * (.75 + .25 * Math.sin(t * .9 + i * 1.9));
        if (i % 4) { const r = s * (1.1 + 1.6 * seed(i + 660)); c.fillStyle = '#e6ecff'; c.beginPath(); c.arc(x, y, r, 0, TAU); if (i % 4 === 1) c.arc(x + r, y + r * .5, r * .7, 0, TAU); c.fill(); }
        else if (!panes.some(p => x > p[0] - 20 * z && x < p[0] + p[2] + 20 * z && y < p[1] + p[3])) { const l = s * (8 + 7 * seed(i + 670)); c.save(); c.translate(x, y); c.rotate(turn); c.beginPath(); c.moveTo(-l, 0); c.bezierCurveTo(-l * .3, -l * .9, l * .2, l * .8, l, -l * .1); c.strokeStyle = col; c.lineWidth = 1.7 * s; c.stroke(); c.restore(); }
      }
      c.globalAlpha = 1; c.lineCap = 'butt';
    },
  };
};
