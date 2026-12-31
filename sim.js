// Loose Stitches: physics, toys, their powers and levels. No drawing in here, so it can also run without a browser.
(function (root) {
const pl = root.planck, V = (x, y) => new pl.Vec2(x, y), DT = 1 / 60, G = 12;

/* ---------- The toys ---------- */
// Everyone is on foot and shares one body. What sets them apart is one power each, and it always works the same way: jump, then press jump again in the air.
// 'last' is how many seconds a full charge holds (0 is used up in one go), 'back' how many it takes to recharge.
const RIDERS = [
  { id: 'pip', name: 'Pip', special: 'Double jump', tip: 'Press jump again in the air for a second one.', power: 'hop', last: 0, back: 1.5, mass: 2.6, speed: 6.7, torque: 9 },
  { id: 'baron', name: 'Baron Suds', special: 'Soap slide', tip: 'Hold duck while running to shoot along the floor on suds. Pins can\'t touch him, and a jump out of it goes far.', power: 'soap', last: .9, back: 1.6, mass: 4.4, speed: 6.2, torque: 11 },
  { id: 'nan', name: 'Nan Tuck', special: 'Steam lift', tip: 'Hold jump in the air and her iron shoots her straight up.', power: 'steam', last: .55, back: 1.6, mass: 3.4, speed: 6.4, torque: 10 },
  // Toys below are bought with coins.
  { id: 'monty', name: 'Monty', special: 'Tail swing', tip: 'Press jump in the air to grab the rail overhead and swing. Press it again to let go.', cost: 300, power: 'tail', last: 0, back: 3, hop: 7, mass: 2.6, speed: 6.7, torque: 9 },
  { id: 'dot', name: 'Dot', special: 'Parasol', tip: 'Hold jump to float under it. Drips, needles and falling blocks land on it, not on her, and wind carries her along.', cost: 600, power: 'float', last: 3, back: 1.6, mass: 3, speed: 6.5, torque: 10 },
  { id: 'fluff', name: 'Sir Fluff', special: 'Armour', tip: 'Takes one hit by itself, then mends in 12 seconds. Dye, shredder teeth and falls still get him.', cost: 1000, power: 'armour', last: 0, back: 12, hop: 7, mass: 3.4, speed: 6.5, torque: 10.5 },
];
// The body, measured from a point between the soles. The soles are two small rollers nobody sees: they carry the weight and do the running. The legs are only along for the ride, and draw.js moves them in step.
const SOLES = [[-.2, 0, .2], [.2, 0, .2]], HIP = [0, .64], FOOT = -.08, COM = [0, .16], LEAN = .1, SPIN = 4.8, SQUAT = .36, FOLD = .95; // SQUAT, FOLD: how far a duck lowers the hips and folds the back
const HOBBLE = .55; // how fast one leg is, next to two
const HALT = .8; // how hard the feet dig in once forward and back are let go, next to braking with back
// How far round the stride goes for each metre at speed v: short, quick steps to set off, long bounding ones at a run. One full turn is a step with each foot.
const stride = v => 1.7 + 1.5 * Math.max(0, 1 - Math.abs(v) / 4.5);

/* ---------- Level building ---------- */
class Track {
  constructor() { this.x = -14; this.y = 0; this.pts = [[-14, 7], [-14, 0]]; this.chains = [this.pts]; this.items = []; this.go(0, 0); }
  go(x, y) { this.x = x; this.y = y; const l = this.pts[this.pts.length - 1]; if (Math.hypot(l[0] - x, l[1] - y) > .02) this.pts.push([x, y]); return this; }
  flat(d) { return this.go(this.x + d, this.y); }
  line(dx, dy) { return this.go(this.x + dx, this.y + dy); }
  curve(dx, dy) { const { x, y } = this, n = Math.max(4, Math.ceil(dx / .8)); for (let i = 1; i <= n; i++) { const t = i / n; this.go(x + dx * t, y + dy * t * t * (3 - 2 * t)); } return this; }
  ramp(dx, dy) { const { x, y } = this, n = Math.ceil(dx / .6); for (let i = 1; i <= n; i++) { const t = i / n; this.go(x + dx * t, y + dy * t * t); } return this; }
  bump(w, h) { const { x, y } = this, n = Math.ceil(w / .7); for (let i = 1; i <= n; i++) this.go(x + w * i / n, y + h * (1 - Math.cos(i / n * 6.28318)) / 2); return this; }
  gap(dx, dy = 0) { this.pts.push([this.x, this.y - 40]); this.x += dx; this.y += dy; this.pts = [[this.x, this.y - 40], [this.x, this.y]]; this.chains.push(this.pts); return this; }
  put(type, dx, h, o = {}) { this.items.push({ type, x: this.x + dx, h, ...o }); return this; }
  buttons(dx, h, n = 1, step = 1.6, arc = 0) { for (let i = 0; i < n; i++) this.put('button', dx + i * step, h + (n > 1 ? arc * Math.sin(i / (n - 1) * Math.PI) : 0)); return this; }
  // Ground that looks solid until the rider is 'at' metres away
  lid(w, at = 3.5) { return this.put('lid', 0, 0, { w, at }).gap(w, 0); }
  // A gap full of hot dye. h is how far below the edge it sits. It can rise and fall (amp, sp), or leap when someone comes close (leap, reach).
  pool(w, dy = 0, o = {}) { return this.put('dye', 0, o.h ?? -.9, { ...o, w }).gap(w, dy); }
  // False ground with dye waiting underneath
  vat(w, at) { return this.put('dye', 0, -1.6, { w, hid: true }).lid(w, at); }
  // A hole that moves. Come close and the floor beyond it slides over to fill it in, which leaves a new hole where a jump would land.
  slip(w = 4.5, run = 7) { return this.put('slip', 0, 0, { w, run }).gap(w + run, 0); }
  // Ground that holds anyone who runs over it, but not anyone who stops to wait
  rest(w = 3.5, wait = .7) { return this.put('lid', 0, 0, { w, wait }).gap(w, 0); }
  // A coin on a string. Whoever jumps for it gets the arm that is holding it.
  bait(dx, h = 3.4) { return this.put('bait', dx, 0, { h }).put('button', dx, h, { string: true }); }
  // The factory's own notices. Some of them are even true.
  notice(dx, ...text) { return this.put('notice', dx, 0, { text }); }
  // A cardboard exit, with a hole behind it. The real one is further on.
  fake() { return this.flat(9).put('decoy', 0, 0).flat(5).lid(4, 2).flat(8); }
  // The flag runs from spot to spot, with one trick on each stretch, before it stops at the real finish
  end(...tricks) {
    for (const trick of tricks) { this.flat(7).put('flag', 0, 0); if (trick === 'lid') this.flat(8).lid(4).flat(7); if (trick === 'slam') this.flat(9).put('slam', 0, 0, { w: 2 }).flat(8); if (trick === 'creep') this.flat(8).put('creep', 0, 0, { w: 1.6, dx: 4 }).flat(11); }
    return this.stop();
  }
  // The flag runs on, then jumps back over your head, and the floor between you and it gives way
  back() { return this.flat(7).put('flag', 0, 0).flat(10).put('home', 0, 0).flat(5).put('lid', 0, 0, { w: 2.8, turn: 1.4 }).gap(2.8, 0).flat(2).stop(); }
  stop() { this.put('finish', 6, 0); this.flat(26); this.pts.push([this.x, this.y + 7]); return this; }
}
function groundAt(chains, x) {
  let prev = null;
  for (const c of chains) for (const p of c) {
    if (p[1] < -39 + Math.min(...c.map(q => q[1])) - 0 && c.length < 2) continue;
    if (prev && x >= prev[0] && x <= p[0] && p[0] > prev[0]) return prev[1] + (p[1] - prev[1]) * (x - prev[0]) / (p[0] - prev[0]);
    prev = p;
  }
  return 0;
}
// The steel rail Monty's tail reaches for. It runs overhead along the whole level in straight lengths, RAIL metres above the highest ground nearby.
const RAIL = 6.9, SPAN = 6;
function railAt(L, x) {
  const at = L.rail ||= new Map(), n = Math.floor(x / SPAN), k = x / SPAN - n;
  const y = i => { let h = at.get(i); if (h === undefined) { h = -Infinity; for (let q = -SPAN; q <= SPAN; q += 1) h = Math.max(h, groundAt(L.top, i * SPAN + q)); at.set(i, h += RAIL); } return h; };
  return y(n) + (y(n + 1) - y(n)) * k;
}
const surface = chains => chains.map(c => c.filter((p, i) => !((i === 0 || i === c.length - 1) && Math.abs(p[1] - (i ? c[i - 1] : c[1])[1]) > 6)));

const LEVELS = [
  { id: 'hem-6', name: 'Hem Lane', blurb: 'Learn fast', make(t) {
    t.put('sign', 3, 0, { key: 'go' }).put('sign', 13, 0, { key: 'jump' }).flat(21).line(.02, .9).flat(7).put('sign', -3, 0, { key: 'duck' }).flat(5).put('press', 0, 0, { w: 1.6 }).buttons(0, .8).flat(5).lid(4).flat(14);
    t.put('sign', -8, 0, { key: 'watch' }).put('watch', 0, 0, { as: 'doze' }).flat(12).put('press', 0, 0, { w: 1.4 }).flat(6).put('sign', 0, 0, { key: 'dodge' }).flat(10).put('curtain', 0, 0).flat(8).buttons(-2, 1);
    t.put('lift', 5, -.15, { w: 3.4, ay: 1.1, sp: 1.6 }).buttons(5, 3).gap(10, .5).flat(16).put('gun', 6, 0, { per: 1.35, pat: 'lh' }).bait(-9).flat(9);
    t.put('sign', -4, 0, { key: 'spring' }).put('spring', 0, 0, { vy: 11.5 }).put('shelf', 7.5, 4, { w: 23 }).buttons(12, 5, 3, 3).flat(14).put('watch', 0, 0, { as: 'nap' }).flat(12).put('press', 0, 0, { w: 1.6, top: 1.6 }).buttons(0, .8).flat(13).put('watch', 0, 0, { as: 'turn' }).flat(12).put('slam', 0, 0, { w: 2 }).flat(11).slip().flat(9);
    t.put('bridge', 0, 0, { w: 9, crumble: true }).put('press', 4.5, 0, { w: 1.2 }).gap(9, 0).flat(9).put('creep', 0, 0, { w: 1.6, dx: 4 }).flat(14).put('drop', 0, 0).end('lid', 'creep');
  } },
  { id: 'pins-6', name: 'Pincushion Pass', blurb: 'Something is following you', make(t) {
    t.put('chaser', -13, 0, { v: 4.8, who: 'elder' }).flat(22).put('pins', 0, 0, { w: 2.4 }).flat(9).put('press', 0, 0, { w: 1.6 }).flat(5).put('pins', 0, 0, { w: 2 }).buttons(1, 2.3).flat(9).put('press', 0, 0, { w: 1.6 }).flat(5).flat(3).slip().flat(9);
    t.curve(14, -5).flat(12).put('watch', 0, 0, { as: 'nap' }).flat(13).put('curtain', 0, 0).flat(9).line(.02, 1).flat(8).put('lift', 4.5, .2, { w: 3.2, ay: 1.4, sp: 1.8 }).buttons(4.5, 3).gap(9, .8).flat(9).put('slam', 0, 0, { w: 2 }).flat(9);
    t.put('pins', 0, 0, { w: 2.4 }).flat(7.5).lid(4, .5).flat(11).put('gun', 5, 0, { per: 1.4, pat: 'lhh' }).buttons(-6, .8).flat(10).put('bridge', 0, 0, { w: 12, crumble: true }).put('press', 4, 0, { w: 1.2 }).buttons(8, 1).gap(12, 0).flat(8).lid(4, 2.6).flat(11);
    t.put('spring', 0, 0, { vy: 11.5 }).put('shelf', 7.5, 4, { w: 14 }).put('pins', 14, 4, { w: 1.6 }).buttons(11, 5).buttons(18, 5).flat(8).put('pins', 0, 0, { w: 2.2 }).flat(7).put('press', 0, 0, { w: 1.4, top: 1.5 }).flat(12).put('curtain', 0, 0).flat(9);
    t.curve(14, -5).flat(7).put('pins', 0, 0, { w: 2.2 }).flat(8.5).put('press', 0, 0, { w: 1.6 }).flat(11).put('drop', 0, 0).flat(13).put('watch', 0, 0, { as: 'turn' }).buttons(-3, 1).end('lid', 'creep');
  } },
  { id: 'rotary-8', name: 'Rotary Club', blurb: 'The Chief Toy wants a word', make(t) {
    t.flat(22).put('cutter', 0, 3.3, { r: 1, ay: 2.8, sp: 2.2 }).flat(6).put('press', 0, 0, { w: 1.4 }).flat(6).put('cutter', 0, .5, { r: .9, ay: 0 }).buttons(0, 2.6).flat(9).vat(4.5).flat(9).put('cutter', 0, 3.3, { r: 1, ay: 2.8, sp: 2.2, ph: 2 }).flat(9);
    t.put('sign', -4, 0, { key: 'key' }).put('spring', 0, 0, { vy: 11.5 }).put('shelf', 7.5, 4, { w: 17 }).put('cutter', 16, 6.7, { r: .9, ay: 2.2, sp: 2.2 }).put('key', 22, 5).buttons(11, 5).flat(9).put('cutter', 0, .5, { r: .8, ay: 0 }).flat(5).put('press', 0, 0, { w: 1.4, top: 1.5 }).buttons(0, .8).flat(14);
    t.put('gate', 0, 0).flat(8).put('slam', 0, 0, { w: 2 }).flat(13).put('curtain', 0, 0).flat(13).put('sign', -6, 0, { key: 'rope' }).put('rope', 6, 8.2, { len: 5.2 }).put('rope', 19, 8.6, { len: 5.2, ph: 2 }).buttons(12.5, 5).pool(33, 0, { h: -1.2, amp: .5, sp: 1.6 }).flat(13).put('drip', 0, 0, { per: 1.3 }).flat(3.4).put('drip', 0, 0, { per: 1.3, ph: .65 }).buttons(0, .8).flat(9);
    t.put('cutter', 0, .5, { r: .9, ay: 0 }).flat(5.5).put('press', 0, 0, { w: 1.4 }).flat(6).put('cutter', 0, .5, { r: .9, ay: 0 }).flat(9).slip().flat(10).curve(14, -5).put('spool', -10, 4, { r: 1.1, at: 4, vx: 5 }).flat(7).put('curtain', 0, 0).buttons(4, 1).flat(18);
    t.put('sign', -8, 0, { key: 'chief' }).put('chief', 0, 0, { w: 80 }).put('pins', 15, 0, { w: 2 }).put('crate', 23, 0).put('press', 30, 0, { w: 1.4 }).put('watch', 42, 0, { as: 'start' }).buttons(42, 3.4).put('crate', 51, 0).put('press', 59, 0, { w: 1.4 }).put('pins', 66, 0, { w: 2.2 }).put('crate', 74, 0).flat(90);
    t.put('bridge', 0, 0, { w: 10, crumble: true }).put('cutter', 5, 3.7, { r: 1, ay: 2.4, sp: 2.3 }).gap(10, 0).flat(9).put('cutter', 0, .5, { r: 1, ay: 0 }).buttons(0, 2.8).flat(6).put('press', 0, 0, { w: 1.4 }).flat(6).put('cutter', 0, 3.3, { r: 1.1, ay: 2.9, sp: 2.6 }).back();
  } },
  { id: 'bobbin-7', name: 'Bobbin Works', blurb: 'The Stitcher is on shift', make(t) {
    t.flat(22).put('needle', 0, 0, { per: 2 }).flat(6).put('press', 0, 0, { w: 1.4 }).flat(12).put('gun', 5, 0, { per: 1.15, pat: 'lhlh' }).buttons(-6, 2.6).flat(9).line(.02, 1).flat(6).put('drop', 0, 0).flat(6).lid(4).flat(9).bait(-4);
    t.put('lift', 4, .1, { w: 3.8, ay: .9, sp: 1.8 }).put('lift', 10.5, .9, { w: 3.8, ay: .9, sp: 1.8, ph: 1.2 }).buttons(4, 3.4).buttons(10.5, 4).gap(14.5, 1.4).flat(9).put('shears', 0, 6.2, { len: 5, amp: 1.15, sp: 2.4 }).flat(13).put('watch', 0, 0, { as: 'turn' }).flat(12).put('press', 0, 0, { w: 1.4 }).flat(9).put('slam', 0, 0, { w: 2 }).flat(9);
    t.put('sign', -4, 0, { key: 'key' }).put('spring', 0, 0, { vy: 11.5 }).put('shelf', 7.5, 4, { w: 18 }).put('needle', 17, 4, { per: 2.1 }).put('key', 23, 5).buttons(12, 5).flat(6).notice(-1.6, 'STAFF NOTICE', 'Please wait here').rest().flat(5.2).put('watch', 0, 0, { as: 'nap' }).flat(11).put('press', 0, 0, { w: 1.4, top: 1.5 }).buttons(0, .8).flat(14).put('gate', 0, 0).flat(9);
    t.put('curtain', 0, 0).flat(8).put('bridge', 0, 0, { w: 11, crumble: true }).put('press', 3.5, 0, { w: 1.2 }).buttons(7, 1).gap(11, 0).flat(8).slip().flat(15).put('gun', 5, 0, { per: 1.25, pat: 'hhl' }).put('pins', 0, 0, { w: 1.8 }).flat(12);
    t.curve(14, -5).flat(7).put('needle', 0, 0, { per: 1.9 }).flat(6).put('curtain', 0, 0).flat(14).put('sign', -5, 0, { key: 'stitcher' }).put('stitcher', 0, 0, { w: 40, belt: -1.6 }).buttons(12, .8).put('press', 24, 0, { w: 1.2 }).flat(47).put('drop', 0, 0).fake().end('slam');
  } },
  { id: 'unravel-7', name: 'The Long Unravel', blurb: 'You will not finish this', make(t) {
    t.put('chaser', -14, 0, { v: 4.7 }).flat(20).put('watch', 0, 0, { as: 'nap' }).flat(12).put('press', 0, 0, { w: 1.4 }).flat(7).curve(20, -8).flat(7).put('curtain', 0, 0).flat(8).put('pins', 0, 0, { w: 2.4 }).buttons(1.2, 2.4).flat(9).put('press', 0, 0, { w: 1.6 }).flat(5).vat(4).flat(13);
    t.put('rope', 6, 8.2, { len: 5.2 }).put('rope', 19, 9.4, { len: 5.6, fray: .7 }).buttons(12, 5).buttons(25, 5).pool(33, 0, { h: -1, amp: .5, sp: 1.7 }).flat(20).put('gun', 5, 0, { per: 1.1, pat: 'lhlhh' }).put('cutter', 0, .5, { r: .8, ay: 0 }).flat(12);
    t.put('spring', 0, 0, { vy: 11.5 }).put('shelf', 7.5, 4, { w: 16 }).put('cutter', 17, 4.5, { r: .8, ay: 0 }).buttons(11, 5).buttons(21, 5).flat(8).put('press', 0, 0, { w: 1.4, top: 1.5 }).flat(7).put('pins', 0, 0, { w: 2 }).flat(7).lid(4, .5).flat(9).put('slam', 0, 0, { w: 2 }).flat(13);
    t.put('curtain', 0, 0).flat(8).put('bridge', 0, 0, { w: 14, crumble: true }).put('press', 4, 0, { w: 1.2 }).put('cutter', 10, 3.7, { r: .9, ay: 2.4, sp: 2 }).buttons(7, 1).gap(14, 0).flat(9).put('creep', 0, 0, { w: 1.6, dx: -3, reach: 7 }).flat(13).put('needle', 0, 0, { per: 1.9 }).flat(7).put('drip', 0, 0, { reach: 3.2 }).flat(6).put('press', 0, 0, { w: 1.4 }).flat(6).put('drop', 0, 0).flat(8);
    t.curve(16, -6).put('boost', 0, 0, { w: 4 }).flat(4).ramp(6, 2.2).buttons(3, 3, 2, 3).gap(11, -1.4).curve(11, -3).flat(9).put('curtain', 0, 0).flat(14).put('watch', 0, 0, { as: 'feint' }).flat(13).put('press', 0, 0, { w: 1.6 }).flat(8).put('cutter', 0, .5, { r: 1, ay: 0 }).buttons(0, 2.8).flat(8).put('drop', 0, 0).end('slam', 'lid');
  } },
  { id: 'laundry-5', name: 'Laundry Day', blurb: 'Quality control is watching', make(t) {
    t.put('sign', 7, 0, { key: 'wind' }).flat(17).put('fan', 0, 0, { w: 13, ax: -3.9 }).flat(6.5).put('pins', 0, 0, { w: 1.6 }).buttons(.8, 2.4).flat(11).put('press', 0, 0, { w: 1.6 }).flat(9).put('swing', 0, 6.6, { len: 5.4, amp: .95, sp: 2.1, r: .75 }).flat(5.5).notice(1.7, 'SAFE WAITING AREA').rest().flat(5.2).put('watch', 0, 0, { as: 'sly' }).buttons(2.5, .8).flat(11).slip().flat(10);
    t.put('fan', 1, -9, { w: 16, ay: 15, tall: 17 }).put('cutter', 8.5, 5.4, { r: .9, ay: 0 }).buttons(5, 2.4).buttons(13, 3).gap(17, .5).flat(8).put('curtain', 0, 0).flat(9).put('fan', 0, 0, { w: 15, ax: 7.8 }).flat(7).put('press', 0, 0, { w: 1.4 }).flat(6).put('pins', 0, 0, { w: 2.2 }).buttons(1.1, 2.4).flat(17);
    t.flat(14).put('sign', -14, 0, { key: 'inspector' }).put('inspector', 0, 0, { w: 46, beats: [[1.3, 1], [1.1, 1], [.7, 0], [.35, 1], [1.4, 1]] }).put('press', 14, 0, { w: 1.4 }).buttons(20, .8).put('press', 31, 0, { w: 1.4 }).flat(54).put('swing', 0, 6.4, { len: 5.2, amp: 1, sp: 2.3, r: .75 }).flat(9).put('gun', 6, 0, { per: 1.2, pat: 'lhl' }).put('fan', -8, 0, { w: 9, ax: -4.2 }).flat(16).put('slam', 0, 0, { w: 2 }).flat(9).line(.02, 1).flat(7);
    t.put('sign', -3, 0, { key: 'key' }).put('fan', 0, 0, { w: 4, ay: 30, tall: 6 }).put('shelf', 5.5, 4.2, { w: 22 }).put('watch', 15, 4.2, { as: 'nap' }).put('key', 25, 5.2).buttons(9, 5.2).flat(9).put('pins', 0, 0, { w: 1.6 }).flat(6).put('press', 0, 0, { w: 1.4, top: 1.5 }).flat(20).put('gate', 0, 0).flat(8);
    t.put('fan', 0, -8, { w: 9, ax: -1.8, tall: 16 }).put('lift', 4.5, 0, { w: 3.8, ay: .9, sp: 1.8 }).put('lift', 11.5, .6, { w: 3.8, ay: .9, sp: 1.8, ph: 1.2 }).buttons(11.5, 3.4).gap(16, 1).flat(14).put('curtain', 0, 0).flat(8).curve(14, -5).flat(6).put('swing', 0, 6.4, { len: 5.2, amp: .95, sp: 2.4, r: .8 }).flat(7).put('drop', 0, 0).flat(6).put('press', 0, 0, { w: 1.6 }).buttons(0, .8).back();
  } },
  { id: 'satin-5', name: 'Satin Slide', blurb: 'Stopping is a suggestion', slick: .1, make(t) {
    t.put('sign', 5, 0, { key: 'slick' }).flat(16).curve(18, -6).put('press', 0, 0, { w: 1.6 }).flat(8).put('pins', 0, 0, { w: 1.8 }).buttons(.9, 2.4).flat(12).put('sign', -6, 0, { key: 'loom' }).put('loom', 0, 0, { per: 2, on: .5 }).flat(9).put('loom', 0, 0, { per: 2, on: .5, ph: 1 }).flat(8).lid(4, 5).flat(10);
    t.curve(16, -6).ramp(6, 1.8).buttons(3, 3.2, 3, 3, .6).gap(12, -2).curve(12, -2).flat(12).put('watch', 0, 0, { as: 'doze' }).flat(14).put('press', 0, 0, { w: 1.6 }).flat(9).put('cutter', 0, .5, { r: .8, ay: 0 }).buttons(0, 2.6).flat(10);
    t.curve(10, 2.4).put('loom', 0, 0, { per: 1.8, on: .5 }).curve(10, -2.4).flat(24).put('curtain', 0, 0).flat(9).put('bridge', 0, 0, { w: 11, crumble: true }).put('press', 5, 0, { w: 1.2 }).buttons(8, 1).gap(11, 0).flat(9).put('pins', 0, 0, { w: 2.2 }).flat(13).slip().flat(14);
    t.curve(20, -9).put('press', 2, 0, { w: 1.4 }).flat(12).pool(5.5, 0, { leap: 2, reach: 3.5, h: -1.1 }).buttons(-2.7, 2.6).flat(14).put('loom', 0, 0, { per: 2.2, on: .45 }).flat(6).put('loom', 0, 0, { per: 2.2, on: .45, ph: 1.75 }).flat(11);
    t.put('rope', 6, 8.2, { len: 5.2, amp: .3, sp: 1.5 }).put('cutter', 12.5, 1.6, { r: .8, ay: 1, sp: 2 }).put('rope', 19, 8.8, { len: 5.4, amp: .3, sp: 1.5, ph: 2 }).buttons(12.5, 5.4).pool(33, 0, { h: -1.2 }).flat(6).rest().flat(5.2).put('watch', 0, 0, { as: 'sly' }).flat(14).put('cutter', 0, 3.3, { r: 1, ay: 2.8, sp: 2.3 }).flat(9).put('drip', 0, 0, { per: 1.1 }).flat(3).put('drip', 0, 0, { per: 1.1, ph: .55 }).flat(9).curve(14, -5).put('boost', 0, 0, { w: 4 }).flat(9).put('press', 0, 0, { w: 1.6 }).flat(8).put('pins', 0, 0, { w: 2 }).buttons(1, 2.4).flat(10).put('curtain', 0, 0).end('lid', 'creep');
  } },
  { id: 'blackout-5', name: 'Blackout', blurb: 'The Night Guard has a torch', dark: true, make(t) {
    t.put('sign', 5, 0, { key: 'dark' }).flat(22).put('watch', 0, 0, { as: 'sly' }).flat(12).put('press', 0, 0, { w: 1.6 }).buttons(0, .8).flat(8).line(.02, .9).flat(7).put('curtain', 0, 0).flat(9).put('cutter', 0, .5, { r: .8, ay: 0 }).buttons(0, 2.6).flat(7).put('press', 0, 0, { w: 1.4 }).flat(6).lid(4).flat(9);
    t.put('tile', 4, .1, { w: 3 }).put('tile', 9.5, .5, { w: 3 }).buttons(9.5, 2.6).gap(13.5, .8).flat(9).put('needle', 0, 0, { per: 2 }).flat(8).put('pins', 0, 0, { w: 2 }).flat(7).lid(4, .5).flat(9).put('press', 0, 0, { w: 1.4 }).flat(9).put('loom', 0, 0, { per: 1.9, on: .5 }).flat(8);
    t.curve(12, -4).flat(5).put('gun', 6, 0, { per: 1.2, pat: 'hl' }).buttons(-4, .8).flat(12).put('sign', -4, 0, { key: 'key' }).put('spring', 0, 0, { vy: 11.5 }).put('shelf', 7.5, 4, { w: 19 }).put('pins', 15.5, 4, { w: 1.4 }).put('key', 22, 5).buttons(11, 5).flat(6).notice(-1.6, 'QUIET PLEASE', 'Wait here').rest().flat(5.2).put('watch', 0, 0, { as: 'nap' }).flat(11).put('press', 0, 0, { w: 1.4, top: 1.5 }).flat(14).put('gate', 0, 0).flat(8);
    t.put('bridge', 0, 0, { w: 9, crumble: true }).put('press', 4.5, 0, { w: 1.2 }).gap(9, 0).flat(9).put('swing', 0, 6.4, { len: 5.2, amp: 1, sp: 2.2, r: .8 }).flat(8).put('curtain', 0, 0).buttons(4, 1).flat(14).put('slam', 0, 0, { w: 2 }).flat(9).line(.02, 1).flat(8).put('drop', 0, 0).flat(7);
    t.put('tile', 4, 0, { w: 2.8 }).put('tile', 9, .6, { w: 2.8 }).put('tile', 14, .2, { w: 2.8 }).buttons(14, 2.4).gap(18, 0).flat(8).slip().flat(15).put('sign', -7, 0, { key: 'guard' }).put('guard', 0, 0, { w: 49, sp: .95 }).put('crate', 9, 0).put('crate', 21, 0).put('crate', 36, 0).buttons(15, 1).put('watch', 28.5, 0, { as: 'doze' }).flat(57).put('curtain', 0, 0).flat(14).put('watch', 0, 0, { as: 'feint' }).fake().back();
  } },
  // Normal weight here, except where the blowers blow. The id keeps its old start so that nobody loses their progress.
  { id: 'moon-6', name: 'Stuffing Room', blurb: 'Light as a feather, now and then', make(t) {
    t.put('sign', 6, 0, { key: 'blower' }).flat(16).put('fan', 0, 0, { w: 21, ay: 6, tall: 13, vent: true }).flat(7).put('pins', 0, 0, { w: 7 }).buttons(3.5, 4).flat(24).put('press', 0, 0, { w: 1.6 }).flat(9).put('cutter', 0, 3.3, { r: 1, ay: 2.8, sp: 2 }).flat(9).vat(5, 3.5).flat(11).line(.02, 1).flat(9);
    t.put('sign', -6, 0, { key: 'pulse' }).put('fan', 1, -9, { w: 30, ay: 16, tall: 17, per: 3, on: .72 }).put('cutter', 11, 5.2, { r: .9, ay: 0 }).put('tile', 16, .2, { w: 3.4 }).buttons(8, 2.4).buttons(24, 3).gap(32, 0).flat(13).put('curtain', 0, 0).flat(10).put('gun', 7, 0, { per: 1.3, pat: 'hhl' }).flat(14);
    t.put('fan', -4, 0, { w: 13, ay: -7, tall: 9 }).put('pins', 0, 0, { w: 1.8 }).flat(6).notice(1.7, 'BREAK AREA', 'Take your time').rest().flat(5.2).put('watch', 0, 0, { as: 'feint' }).flat(13).put('swing', 0, 6.4, { len: 5.2, amp: 1, sp: 2.1, r: .8 }).flat(9).put('press', 0, 0, { w: 1.6 }).flat(13);
    t.put('sign', -4, 0, { key: 'key' }).put('fan', 0, 0, { w: 4, ay: 30, tall: 6 }).put('shelf', 5.5, 4.2, { w: 21 }).put('pins', 13, 4.2, { w: 1.6 }).put('key', 20, 5.2).buttons(9, 5.2).flat(14).put('watch', 0, 0, { as: 'sly' }).flat(11).put('press', 0, 0, { w: 1.4, top: 1.5 }).flat(15).put('gate', 0, 0).flat(8).put('slam', 0, 0, { w: 2 }).flat(13);
    t.put('fan', 1, -4, { w: 13, ay: 17, tall: 13, per: 2.8, on: .7 }).put('rope', 19.5, 8.6, { len: 5.2, fray: 1 }).put('fan', 25, -4, { w: 13, ay: 17, tall: 13, per: 2.8, on: .7, ph: 1.4 }).buttons(8, 3).buttons(19.5, 5).buttons(31, 3).pool(40, 0, { h: -1.2, amp: .5, sp: 1.4 }).flat(18).put('loom', 0, 0, { per: 2, on: .5 }).flat(9);
    t.put('fan', -1, 0, { w: 17, ay: 6, tall: 13, vent: true }).flat(5).put('creep', 0, 0, { w: 2.8, dx: 6 }).buttons(5, 4).flat(23).put('press', 0, 0, { w: 1.4 }).flat(10).curve(16, -6).flat(8).put('cutter', 0, .5, { r: .9, ay: 0 }).flat(10).put('curtain', 0, 0).flat(9);
    t.put('fan', 0, 0, { w: 20, ay: -5, tall: 9 }).put('tile', 5, 0, { w: 3 }).put('tile', 11, .3, { w: 3 }).buttons(11, 1.6).pool(15.5, 0, { h: -2.2, amp: .9, sp: 1.3 }).flat(12).put('drop', 0, 0).end('slam', 'creep', 'lid');
  } },
  { id: 'thread-5', name: 'The Last Thread', blurb: 'Nobody leaves unsealed', cheer: 'You\'re out!', make(t) {
    t.put('chaser', -15, 0, { v: 4.7 }).flat(20).put('watch', 0, 0, { as: 'nap' }).flat(12).put('press', 0, 0, { w: 1.4 }).flat(8).put('fan', 0, 0, { w: 10, ax: -4.2 }).flat(5).put('pins', 0, 0, { w: 1.6 }).buttons(.8, 2.4).flat(11).put('curtain', 0, 0).flat(8).slip().flat(9);
    t.put('tile', 4, .2, { w: 3 }).put('tile', 9.5, .6, { w: 3 }).put('tile', 15, 1, { w: 3 }).buttons(9.5, 2.8).gap(19, 1).flat(9).put('swing', 0, 6.4, { len: 5.2, amp: 1, sp: 2.2, r: .75 }).flat(8).put('press', 0, 0, { w: 1.6 }).flat(9).curve(16, -6).flat(7).put('loom', 0, 0, { per: 1.9, on: .5 }).flat(9);
    t.put('spring', 0, 0, { vy: 11.5 }).put('shelf', 7.5, 4, { w: 15 }).put('pins', 14, 4, { w: 1.4 }).buttons(11, 5).buttons(19, 5).flat(8).put('cutter', 0, .5, { r: .8, ay: 0 }).flat(6).put('press', 0, 0, { w: 1.4, top: 1.5 }).flat(16).put('gun', 5, 0, { per: 1.15, pat: 'lhh' }).flat(12).put('slam', 0, 0, { w: 2 }).flat(10);
    t.put('fan', 1, -9, { w: 16, ay: 15, tall: 17 }).put('cutter', 8.5, 5.4, { r: .9, ay: 0 }).buttons(13, 3).gap(17, 0).flat(12).put('curtain', 0, 0).flat(9).put('bridge', 0, 0, { w: 12, crumble: true }).put('press', 4, 0, { w: 1.2 }).buttons(8, 1).gap(12, 0).flat(13).put('watch', 0, 0, { as: 'feint' }).flat(12).lid(4, 2.6).flat(9);
    t.curve(16, -6).put('boost', 0, 0, { w: 4 }).flat(4).ramp(6, 2.2).buttons(3, 3, 3, 3).gap(12, -1.4).curve(11, -3).flat(9).put('loom', 0, 0, { per: 2, on: .5 }).flat(8).put('pins', 0, 0, { w: 2.2 }).flat(7).lid(4, .5).flat(12);
    t.put('sign', -6, 0, { key: 'sealer' }).put('sealer', 0, 0, { w: 56 }).put('plug', 17, .5).put('pins', 23, 0, { w: .8 }).put('plug', 46, .5).put('plug', 30, 3).buttons(27, .8).flat(64).fake().end('slam');
  } },
  // The return. Level 10 was the way out; from here on the way goes back in.
  { id: 'vents-3', name: 'The Vents', blurb: 'Going back in, the way nobody cleans', dark: true, make(t) {
    t.put('sign', 6, 0, { key: 'return' }).flat(20).line(.02, 1).flat(8).put('press', 0, 0, { w: 1.4 }).flat(14).put('watch', 0, 0, { as: 'sly', hatch: true }).buttons(2.5, .8).flat(12).slip().flat(12);
    t.put('sign', -7, 0, { key: 'castoff' }).put('castoff', 0, 0, { w: 84, lamps: [3, 21, 41, 58] }).put('pins', 12, 0, { w: 2 }).put('press', 28, 0, { w: 1.4 }).buttons(28, .8).put('cutter', 44, .5, { r: .8, ay: 0 }).put('watch', 65, 0, { as: 'doze', hatch: true }).buttons(67.5, .8).put('press', 81, 0, { w: 1.4 }).flat(97);
    t.put('drop', 0, 0).flat(8).put('curtain', 0, 0).flat(9).put('tile', 4, .1, { w: 3 }).put('tile', 9.5, .5, { w: 3 }).buttons(9.5, 2.6).gap(13.5, .8).flat(10).put('needle', 0, 0, { per: 1.9 }).flat(8).put('loom', 0, 0, { per: 2, on: .5 }).flat(16);
    t.put('sign', -7, 0, { key: 'bait' }).put('chief', 0, 0, { w: 71, v: 5.2, grab: true }).put('pins', 13, 0, { w: 2 }).put('press', 23, 0, { w: 1.4 }).put('watch', 36, 0, { as: 'start', hatch: true }).buttons(36, 3.4).put('curtain', 49, 0).put('pins', 59, 0, { w: 2.2 }).flat(85);
    t.put('rope', 6, 8.2, { len: 5.2, pal: true }).put('rope', 19, 8.8, { len: 5.4, ph: 2, pal: true }).buttons(12.5, 5).gap(33, 0).flat(14).put('swing', 0, 6.4, { len: 5.2, amp: 1, sp: 2.2, r: .8 }).flat(8).put('press', 0, 0, { w: 1.6 }).flat(17).put('slam', 0, 0, { w: 2 }).back();
  } },
  { id: 'rejects-3', name: 'The Reject Wing', blurb: 'Nobody here passed', make(t) {
    t.put('sign', 6, 0, { key: 'belt' }).flat(18).put('belt', 0, 0, { w: 26, ax: 3.2 }).put('pins', 9, 0, { w: 2 }).put('press', 18, 0, { w: 1.4 }).buttons(18, .8).flat(26).put('jaws', 0, 0, { w: 6 }).gap(6, 0).flat(12);
    t.put('belt', 0, 0, { w: 27, ax: -3 }).put('cutter', 7, .5, { r: .8, ay: 0 }).buttons(7, 2.6).put('drop', 16, 0).put('curtain', 34, 0).flat(44).put('jaws', 0, 0, { w: 19 }).put('tile', 4, .1, { w: 3 }).put('tile', 9.7, .4, { w: 3 }).put('tile', 15.2, .6, { w: 2.8 }).buttons(9.7, 2.6).gap(19, .5).flat(11);
    t.put('gun', 6, 0, { per: 1.2, pat: 'lhl' }).flat(14).put('slam', 0, 0, { w: 2 }).flat(16);
    t.put('sign', -7, 0, { key: 'bins' }).put('shredder', 0, 0, { w: 69 }).put('bin', 17, 0).put('pins', 24, 0, { w: 2 }).put('bin', 35, 0).put('press', 42, 0, { w: 1.4 }).buttons(42, .8).put('bin', 53, 0).put('watch', 61, 0, { as: 'nap' }).flat(81);
    t.curve(14, -5).flat(7).put('belt', 0, 0, { w: 22, ax: 3.6 }).put('loom', 8, 0, { per: 2, on: .5 }).put('pins', 15, 0, { w: 1.8 }).buttons(15.9, 2.4).flat(22).put('jaws', 0, 0, { w: 7 }).gap(7, 0).flat(10);
    t.put('jaws', 0, 0, { w: 11 }).put('bridge', 0, 0, { w: 11, crumble: true }).put('press', 5, 0, { w: 1.2 }).gap(11, 0).flat(9).put('creep', 0, 0, { w: 1.6, dx: -3, reach: 7 }).flat(14).put('drop', 0, 0).fake().end('lid');
  } },
  { id: 'uprising-3', name: 'The Uprising', blurb: 'The Head Chief will see you now', cheer: 'Everybody out', make(t) {
    t.flat(20).put('needle', 0, 0, { per: 1.9 }).flat(7).put('press', 0, 0, { w: 1.4 }).flat(9).slip().flat(12).put('curtain', 0, 0).flat(14).put('watch', 0, 0, { as: 'sly' }).buttons(2.5, .8).flat(13).put('gun', 5, 0, { per: 1.2, pat: 'hlh' }).flat(14).put('slam', 0, 0, { w: 2 }).flat(18);
    t.put('sign', -8, 0, { key: 'head' }).put('head', 0, 0, { w: 130, gates: [36, 80, 124] }).put('pins', 13, 0, { w: 2 }).put('press', 22, 0, { w: 1.4 }).put('crate', 31.5, 0);
    t.put('watch', 47, 0, { as: 'start' }).buttons(47, 3.4).put('press', 58, 0, { w: 1.4 }).put('pins', 66, 0, { w: 2 }).put('crate', 75.5, 0).put('press', 90, 0, { w: 1.4 }).buttons(90, .8).put('watch', 101, 0, { as: 'start' }).put('pins', 110, 0, { w: 2.2 }).put('crate', 119.5, 0).flat(138);
    t.put('belt', 0, 0, { w: 14, ax: 3.5 }).flat(14).put('bridge', 0, 0, { w: 12, crumble: true }).put('press', 5, 0, { w: 1.2 }).buttons(8, 1).gap(12, 0).flat(9).lid(4, 2.6).flat(9).put('drop', 0, 0).flat(8).put('jaws', 0, 0, { w: 14 }).put('bridge', 0, 0, { w: 14, crumble: true }).put('cutter', 9, 3.7, { r: .9, ay: 2.4, sp: 2 }).gap(14, 0).flat(9);
    t.curve(16, -6).put('boost', 0, 0, { w: 4 }).flat(4).ramp(6, 2.2).buttons(3, 3, 3, 3).put('jaws', 0, 0, { w: 12 }).gap(12, -1.4).curve(11, -3).flat(10).put('pins', 0, 0, { w: 2 }).flat(9).put('curtain', 0, 0).end('lid', 'slam', 'creep');
  } },
];
// The way behind the wall. Every level has one seam that has come loose: dodge right on it and you slip through, onto the parcel belt that runs behind the scenery.
// The belt is much faster than any toy, and its traps come at that speed. 'at' is where the seam is, 'h' how far off the ground (0 is a toy standing there), 'to' where you come out again.
// The main course never changes because of these. Nothing behind the wall exists until somebody gets there.
const SEAMS = {
  hem: { at: 43.6, to: 75, h: 0, make: t => t.put('pins', 13.5, 0, { w: 1.6 }).put('press', 20, 0, { w: 1.4 }).put('pins', 25.5, 0, { w: 1.6 }) },
  pins: { at: 69, to: 118, h: 0, make: t => t.put('pins', 14, 0, { w: 2 }).put('pins', 22, 0, { w: 2.4 }).put('press', 32, 0, { w: 1.4 }).put('pins', 38.5, 0, { w: 2 }) },
  rotary: { at: 60, to: 108, h: 0, make: t => t.put('cutter', 14, .5, { r: .8, ay: 0 }).put('press', 20.5, 0, { w: 1.4 }).put('cutter', 30, 3.3, { r: 1, ay: 2.8, sp: 2.4 }).flat(36).gap(5) },
  bobbin: { at: 66.5, to: 115, h: 0, make: t => t.flat(13).gap(7).put('needle', 8, 0, { per: 1.5 }).put('needle', 12, 0, { per: 1.5, ph: .5 }).put('press', 18, 0, { w: 1.4 }).put('pins', 23, 0, { w: 1.6 }) },
  unravel: { at: 96, to: 142, h: 1.5, make: t => t.put('pins', 14, 0, { w: 2.4 }).put('press', 21, 0, { w: 1.2 }).put('curtain', 29, 0).put('pins', 32.5, 0, { w: 2 }).put('press', 38, 0, { w: 1.4 }) },
  laundry: { at: 265, to: 325, h: 4, make: t => t.flat(18).gap(6).put('swing', 9, 6.4, { len: 5.2, amp: 1, sp: 2.6, r: .8 }).put('pins', 14.5, 0, { w: 2 }).put('press', 20, 0, { w: 1.4 }).flat(23).gap(6).put('pins', 4.5, 0, { w: 1.6 }) },
  satin: { at: 352, to: 409, h: 0, make: t => t.flat(13).gap(8).put('pins', 5, 0, { w: 2.4 }).put('cutter', 14, 3.3, { r: 1, ay: 2.8, sp: 2.6 }).put('press', 20, 0, { w: 1.4 }).flat(25).gap(7) },
  blackout: { at: 148.5, to: 223.5, h: 1.5, make: t => t.put('pins', 14, 0, { w: 2 }).put('press', 21, 0, { w: 1.4 }).flat(27).gap(6).put('curtain', 10, 0).put('pins', 15, 0, { w: 2 }).put('cutter', 25, .5, { r: .8, ay: 0 }).put('press', 32, 0, { w: 1.4 }) },
  moon: { at: 128, to: 179.5, h: 0, make: t => t.put('pins', 14, 0, { w: 7 }).put('press', 26, 0, { w: 1.4 }).put('pins', 30.5, 0, { w: 1.6 }).flat(37).gap(9) },
  thread: { at: 236, to: 296, h: 1.5, make: t => t.flat(14).gap(5).put('pins', 5, 0, { w: 2 }).put('press', 10.5, 0, { w: 1.4 }).put('curtain', 16, 0).put('pins', 20, 0, { w: 2 }).flat(26).gap(6) },
  vents: { at: 229, to: 313, h: 0, make: t => t.flat(14).gap(6).put('press', 5, 0, { w: 1.4 }).put('pins', 10, 0, { w: 2 }).put('swing', 22, 6.4, { len: 5.2, amp: 1, sp: 2.6, r: .8 }).put('curtain', 29, 0).flat(35).gap(8).put('cutter', 8, .5, { r: .8, ay: 0 }).put('press', 14, 0, { w: 1.4 }) },
  rejects: { at: 57, to: 130.5, h: 1.5, make: t => t.flat(14).put('jaws', 0, 0, { w: 5 }).gap(5).flat(4).put('jaws', 0, 0, { w: 6 }).gap(6).put('press', 5, 0, { w: 1.4 }).put('pins', 10, 0, { w: 2 }).put('press', 15.5, 0, { w: 1.4 }).put('curtain', 20, 0).flat(26).put('jaws', 0, 0, { w: 9 }).gap(9) },
  uprising: { at: 54, to: 107, h: 0, make: t => t.put('pins', 13, 0, { w: 1.6 }).put('press', 19, 0, { w: 1.4 }).put('pins', 24, 0, { w: 1.6 }).put('press', 30, 0, { w: 1.4 }).flat(35).gap(6).put('pins', 5, 0, { w: 1.6 }) },
};
const BELT = 4.4, SLIT = .75; // how fast the belt runs, and how close to the seam a dodge has to start
for (const L of LEVELS) {
  L.key = L.id.replace(/-\d+$/, ''); // the part that never changes: progress, looks and tunes hang on this, not on the level's place in the list
  const t = new Track(); L.make(t);
  L.chains = t.chains; L.top = surface(t.chains); L.items = t.items;
  for (const i of L.items) i.y = groundAt(L.top, i.x) + i.h;
  L.finish = L.items.find(i => i.type === 'finish').x;
  L.spots = L.items.filter(i => i.type === 'flag').map(i => i.x).concat(L.finish); L.flag = L.spots[0]; // where the flag stops on its way
  L.home = L.items.find(i => i.type === 'home')?.x; if (L.home) L.spots.push(L.home); // the last stop can be behind you
  L.nButtons = L.items.filter(i => i.type === 'button').length;
  L.minY = Math.min(...L.top.flat().map(p => p[1]));
  { const q = SEAMS[L.key], y = L.minY - 120, b = new Track(), x = q.at - 5; // far below everything else, at the same distance along the level
    b.x = x; b.y = y; b.pts = [[x, y + 9], [x, y]]; b.chains = [b.pts]; b.flat(5); q.make(b); b.flat(q.to + 5 - b.x); b.pts.push([b.x, y + 9]);
    const top = surface(b.chains); for (const i of b.items) i.y = groundAt(top, i.x) + i.h;
    L.seam = { x: q.at, to: q.to, y: groundAt(L.top, q.at) + q.h, chains: b.chains, top, items: b.items }; }
}

// Every try is dealt a fresh hand of tricks. The course keeps its shape, but which tricks are armed, when they spring and where the extra
// false floors are all come from the seed, so the same seed always gives the same level. Seed 0 is the level as written above.
// 'sore' is where the last try ended. The trick that did it often goes quiet, and something new waits just beyond it.
const hands = {};
const DECK = { floor: 3.4, exit: 8, slip: 11, hole: 4, coin: 2, slam: 0, drop: 0, pins: 5.6, loom: 0, wind: 8, again: 8.4, twice: 0, leap: 1.6, cross: 1, purse: 5 }; // what can turn up on a bare stretch, and the room it takes
const MEAN = ['again', 'twice', 'leap', 'cross', 'purse', 'exit', 'slip', 'coin']; // these use what the player has learned against them, so they come up twice as often
const SAYS = ['SOLID FLOOR', 'ALL CLEAR', 'NO JUMPING', 'PLEASE JUMP', 'SLOW DOWN', 'HURRY UP', 'NOTHING TO SEE HERE'];
function deal(level, seed, sore = 0) {
  const L = LEVELS[level]; if (!seed) return L; const id = level + ':' + seed + ':' + sore; if (hands.id === id) return hands.L;
  let z = (seed % 2147483646 + 1) * 48271 % 2147483647; const rnd = () => (z = z * 48271 % 2147483647) / 2147483647; for (let i = 0; i < 5 + level; i++) rnd();
  const odds = p => rnd() < p, from = (a, b) => a + (b - a) * rnd(), D = Object.create(L); D.seed = seed; D.items = L.items.map(i => ({ ...i }));
  const stays = L.home && !odds(.6), flags = D.items.filter(i => i.type === 'flag');
  if (stays) { D.home = 0; D.items = D.items.filter(i => i.type !== 'home'); }
  for (const i of flags.slice(1)) if (odds(.35)) D.items.splice(D.items.indexOf(i), 1); // the flag may skip a stop
  const cards = D.items.filter(i => i.type === 'decoy' && !odds(.7)); D.items = D.items.filter(i => !cards.includes(i));
  for (const i of D.items) {
    if (i.type === 'lid') { if (i.turn) i.off = !!stays; else if (i.wait) { i.off = !odds(.65); i.wait = from(.4, 1.3); } else { i.off = !odds(.65); if (i.at > 2.2) i.at = from(2.6, 4.6); } }
    if (i.type === 'slip') i.off = !odds(.65);
    if (i.type === 'bait') i.off = !odds(.6); // now and then a coin on a string is only a coin
    if (i.type === 'slam' || i.type === 'drop') i.late = !odds(.75); // never switched off: one that hangs there and does nothing looks broken
    if (i.type === 'creep' && i.w < 2) [i.dx, i.reach] = [[4, 4], [4, 4], [-3, 7], [0, 4]][rnd() * 4 | 0]; // on, back at you, or not at all
    if (i.type === 'watch') i.ph = from(0, 6);
    if (i.type === 'gun') { const k = rnd() * i.pat.length | 0; i.pat = i.pat.slice(k) + i.pat.slice(0, k); }
  }
  // Ordinary traps change places with others you get past in the same way
  const near = (i, d) => L.items.some(k => ['stitcher', 'inspector', 'guard', 'sealer', 'castoff', 'chief', 'shredder', 'head', 'fan', 'belt', 'shelf'].includes(k.type) && i.x > k.x - d && i.x < k.x + k.w + d);
  for (const i of D.items) {
    if (i.h > .6 && i.type !== 'cutter' || near(i, 4) || !odds(.55)) continue; const y = i.y - i.h, at = (type, h, o) => { const x = i.x + (type === 'cutter' ? (i.w || 0) / 2 : type === 'pins' || type === 'creep' ? -.8 : 0); for (const k in i) delete i[k]; Object.assign(i, { type, x, h, y: y + h, ...o }); };
    if (i.type === 'pins' && i.w < 2.5) at('cutter', .5, { r: .85, ay: 0 });
    else if (i.type === 'cutter' && !i.ay) at('pins', 0, { w: 1.6 });
    else if (i.type === 'slam') odds(.5) ? at('drop', 0) : at('loom', 0, { per: 2, on: .5, ph: from(0, 2) });
    else if (i.type === 'drop') odds(.5) ? at('slam', 0, { w: 2 }) : at('needle', 0, { per: 2, ph: from(0, 2) });
    else if (i.type === 'needle') odds(.5) ? at('drop', 0) : at('slam', 0, { w: 2 });
    else if (i.type === 'curtain') at('loom', 0, { per: 2, on: .55, ph: from(0, 2) });
  }
  // Presses that come down a second time, and pins that jump when you do
  const shot = i => L.items.some(k => k.type === 'gun' && i.x > k.x - 14 && i.x < k.x + 1);
  for (const i of D.items) {
    if (i.type === 'slam' && !i.late && !near(i, 4)) i.twice = odds(.5);
    if (i.type === 'pins' && i.w < 1.9 && !(i.h > 0) && !near(i, 4) && !shot(i) && odds(.4)) i.type = 'leap';
  }
  // One of the stops the flag makes looks exactly like winning
  { const n = D.items.filter(i => i.type === 'flag').length; D.gloat = n && odds(.45) ? rnd() * n | 0 : -1; }
  if (sore) for (const i of D.items) if (['lid', 'slip', 'bait', 'slam', 'drop'].includes(i.type) && !i.turn && !i.wait && i.x > sore - 9 && i.x < sore + 2 && odds(.7)) { i[i.type === 'slam' || i.type === 'drop' ? 'late' : 'off'] = true; i.twice = false; }
  // Then three to five strays from the deck on bare stretches, no two alike
  D.chains = L.chains.map(c => c.slice()); const bare = spare(L), deck = Object.keys(DECK);
  const hole = (x, w) => { const y = groundAt(L.top, x), c = D.chains.findIndex(c => c[1][0] < x && c[c.length - 2][0] > x + w), pts = D.chains[c]; D.chains.splice(c, 1, [...pts.filter(p => p[0] < x), [x, y], [x, y - 40]], [[x + w, y - 40], [x + w, y], ...pts.filter(p => p[0] > x + w)]); };
  if (!L.home && odds(.4) && !L.items.some(i => !['button', 'notice', 'finish', 'sign', 'chaser'].includes(i.type) && i.x + (i.w || 0) > L.finish - 10 && i.x < L.finish + 1)) { hole(L.finish - 4.8, 3.4); D.items.push({ type: 'lid', x: L.finish - 4.8, h: 0, y: groundAt(L.top, L.finish - 4.8), w: 3.4, at: from(2, 3.2), as: 'rug' }); } // the very last step
  let grudge = sore && bare.filter(([a]) => a > sore - 2 && a < sore + 30)[0];
  for (let n = 3 + (rnd() * 3 | 0); n > 0 && bare.length; n--) {
    const open = grudge ? [grudge] : bare; let fits = deck.filter(k => open.some(([a, b]) => DECK[k] <= b - a)); if (!fits.length) break; fits = fits.concat(fits.filter(k => MEAN.includes(k)));
    const kind = fits[rnd() * fits.length | 0], room = open.filter(([a, b]) => DECK[kind] <= b - a), spot = room[rnd() * room.length | 0], [a, b] = bare.splice(bare.indexOf(spot), 1)[0], x = from(a, b - DECK[kind]), y = groundAt(L.top, x), put = (type, dx, h, o) => D.items.push({ type, x: x + dx, h, y: y + h, stray: kind, ...o }); deck.splice(deck.indexOf(kind), 1); grudge = 0;
    if (kind === 'floor') { hole(x, 3.4); put('lid', 0, 0, { w: 3.4, at: from(3, 4.8) }); }
    if (kind === 'exit') { hole(x + 4.5, 3.4); put('decoy', 0, 0); put('lid', 4.5, 0, { w: 3.4, at: from(2.4, 3.5), off: !odds(.7) }); }
    if (kind === 'slip') { hole(x, 11); put('slip', 0, 0, { w: 4, run: 7, off: !odds(.7) }); }
    if (kind === 'hole') hole(x, 4);
    if (kind === 'coin') { put('bait', 1, 3.4, { off: !odds(.6) }); put('button', 1, 3.4, { string: true, extra: true }); }
    if (kind === 'again') { hole(x, 8.4); put('lid', 0, 0, { w: 3.4, at: from(3, 4.6) }); put('lid', 3.4, 0, { w: 5, land: .26, as: 'again' }); }
    if (kind === 'purse') { hole(x, 5); put('lid', 0, 0, { w: 5, at: -.4, lag: .18, as: 'purse' }); put('button', 2.2, .8, { extra: true }); }
    if (kind === 'leap') put('leap', 0, 0, { w: 1.6 });
    if (kind === 'cross') put('cross', .5, 0);
    if (kind === 'twice') put('slam', 0, 0, { w: 2, twice: true });
    if (kind === 'slam') put('slam', 0, 0, { w: 2 });
    if (kind === 'drop') put('drop', 0, 0);
    if (kind === 'pins') odds(.5) ? put('creep', 0, 0, { w: 1.6, dx: 4 }) : put('creep', 4, 0, { w: 1.6, dx: -3, reach: 7 });
    if (kind === 'loom') put('loom', 0, 0, { per: 2, on: .5, ph: from(0, 2) });
    if (kind === 'wind') put('fan', 0, 0, { w: 8, ax: odds(.5) ? -3.9 : 5.4 });
    if (kind !== 'exit' && odds(.35) && !D.items.some(i => (i.type === 'flag' || i.type === 'decoy') && Math.abs(i.x - x + 2) < 5)) put('notice', -2, 0, { text: [SAYS[rnd() * SAYS.length | 0]] });
  }
  D.top = surface(D.chains); D.spots = D.items.filter(i => i.type === 'flag').map(i => i.x).concat(D.finish, D.home || []); D.nButtons = D.items.filter(i => i.type === 'button' && !i.extra).length; // coins that belong to a trick aren't counted, or the total would give the trick away
 
  hands.id = id; return hands.L = D;
}
// Stretches of flat, empty ground with room to see something coming, to land after it and to run up to a wide gap or into a headwind, as [start, end]
function spare(L) {
  const busy = [[-99, 5], [L.finish - 5, 1e9], [L.seam.x - 1, L.seam.x + 1], [L.seam.to - 1, L.seam.to + 5]], out = []; // the seam, and where it lets you out
  for (const i of L.items) if (!['button', 'sign', 'notice', 'flag', 'home', 'finish', 'chaser', 'boost'].includes(i.type)) { const e = { watch: 4.6, press: 1, cutter: 1, swing: 3, drip: .4, loom: .3, slam: 1, gun: .8, decoy: 9 }[i.type] || 0; if (i.type === 'gun') busy.push([i.x - 12, i.x]); if (i.type === 'fan' && i.ax < 0) busy.push([i.x - 12, i.x]); busy.push([i.x - e, i.x + (['press', 'slam', 'tile', 'lift'].includes(i.type) ? 0 : (i.w || 0) + (i.run || 0)) + e + (i.type === 'creep' ? 4 : 0)]); }
  for (const i of L.items) if (i.type === 'boost') busy.push([i.x, i.x + 45]);
  for (const [n, c] of L.top.entries()) { const e = c[c.length - 1][0], to = L.top[n + 1]?.[0][0] ?? 1e9; busy.push([e - (to - e > 20 ? 12 : to - e > 8 ? 5 : 0), to]); for (let k = 0; k < c.length - 1; k++) if (c[k][1] !== c[k + 1][1]) busy.push([c[k][0], c[k + 1][0]]); }
  busy.sort((a, b) => a[0] - b[0]); let end = -99;
  for (const [a, b] of busy) { const lo = end + 5, hi = a - 4.5; if (end > 0 && hi > lo) out.push([lo, hi]); end = Math.max(end, b); }
  return out;
}

// Two places in each level to bank the coins picked up so far, about a third and two thirds of the way along, on clear ground and with a coin or two before the first.
// They are found after the tricks are dealt, so they never stand in the way of one, and nothing about them touches the physics.
function stops(D) {
  if (Object.hasOwn(D, 'stops')) return D.stops; const busy = [[D.seam.x - 5, D.seam.x + 4], [D.seam.to - 3, D.seam.to + 7]]; // a tin would give the loose seam away, and nobody could duck in time where it lets you out
  for (const i of D.items) {
    if (['chaser', 'fan', 'belt'].includes(i.type) && !(i.type === 'fan' && (i.ay < 0 || i.vent || i.ax < 0))) { if (i.type !== 'chaser') busy.push([i.x - 1, i.x + i.w + 1]); continue; }
    if (i.type === 'spring' || i.type === 'boost') busy.push([i.x - 2, i.x + (i.type === 'boost' ? 30 : 10)]); // they carry you past before you could duck
    const soft = ['sign', 'notice', 'button', 'finish'].includes(i.type), m = soft ? 1.6 : { watch: 5, bait: 3.4, swing: 4, shears: 5, gun: 2, decoy: 9, creep: 5 }[i.type] || 2.6;
    busy.push([i.x - (i.type === 'gun' ? 13 : m), i.x + (['press', 'slam', 'tile', 'lift'].includes(i.type) ? 0 : (i.w || 0) + (i.run || 0)) + m]);
  }
  for (const c of D.top) { busy.push([c[0][0] - 9, c[0][0] + 2.5], [c[c.length - 1][0] - 3.5, c[c.length - 1][0] + 1]); for (let k = 0; k < c.length - 1; k++) if (Math.abs(c[k][1] - c[k + 1][1]) > .02) busy.push([c[k][0] - 1, c[k + 1][0] + 1]); }
  const free = x => x > 20 && x < D.finish - 12 && D.top.some(c => x > c[0][0] && x < c[c.length - 1][0]) && !busy.some(([a, b]) => x > a && x < b);
  const coins = D.items.filter(i => i.type === 'button' && !i.extra).map(i => i.x).sort((a, b) => a - b), out = [];
  for (const [n, k] of [.36, .7].entries()) {
    const lo = n ? Math.max(out[0]?.x + 30 || 0, D.finish * .52) : coins[1] || 0, hi = D.finish * (n ? .88 : .52); let best = null;
    for (let x = lo + .5; x < hi; x += .5) if (free(x) && (best === null || Math.abs(x - D.finish * k) < Math.abs(best - D.finish * k))) best = x;
    if (best !== null) out.push({ x: best, y: groundAt(D.top, best) });
  }
  return D.stops = out;
}

/* ---------- World ---------- */
const LEN = { ua: .34, la: .34, ul: .4, ll: .42 };
const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

const BROLLY = 2.65; // how high the open parasol is over the soles
const SLIP = 2.4, CLEAR = 1.7, HEAD = 1.5, DIP = .13, QUICK = .19, HAZ = 2, SPIKES = 4, HAZARDS = { pins: 1, cutter: 1, needle: 1, shears: 1, press: 1, curtain: 1, bolt: 1, swing: 1, slam: 1, stitcher: 1, stamp: 1, sealer: 1, drip: 1, swat: 1 };
// What a guard on duty does, over and over: [where the torch points, for how long]. -1 is back the way you came, 1 is ahead, 0 is asleep.
const REACH = 3.9; // a chaser starts to dodge this far ahead, so its face and scissors have faded by the time they get there
const TRAIL = 8.5, CLOSE = 2; // how far ahead of a chaser you can get before it follows at your pace, in metres, and how much faster than you it then runs at most
const SHIFTS = {
  doze: [[0, 1.9], [-1, 1.2], [1, 1]],
  nap: [[0, 1.5], [-1, 1.1], [1, 1]],
  sly: [[0, 1.6], [-1, 1], [1, .9], [0, .7], [-1, 1.2]], // the second nap is too short to use
  turn: [[-1, 1.5], [1, 1.4]],
  feint: [[-1, 1.2], [-.2, .35], [-1, .8], [1, 1.4]], // starts to turn, then thinks better of it
  start: [[0, .3], [-1, 1.1], [1, .5], [0, .3]], // a light sleeper: wakes once when somebody comes near, with the torch down low
};
// The torch, a big one held low so the light starts close to the guard's feet. The cone's point is inside it at x, y. Light leaves the glass at mouth, reaches len from the point, and spreads between the angles down and up.
const TALL = { x: .45, y: .7, mouth: .8, len: 3.9, down: -.5, up: .48 }, LOW = { x: .45, y: .7, mouth: .8, len: 3.8, down: -.5, up: .13 };
const AGAIN = 1.15, CROSSED = 1.6; // seconds until a press slams again, and how long threads stay crossed
const GRAB = .3, HANG = 2, GONE = 3.4; // the claw, in seconds after the light has you: closes on the toy, stops dangling it and pulls away, is out of sight
const FLATTENS = { press: 1, slam: 1, swat: 1, stitcher: 1, stamp: 1, sealer: 1 }; // these squash the rider rather than cut
const SOLID = { ground: 1, shelf: 1, lift: 1, tile: 1, lid: 1, slip: 1, plank: 1 }; // things to stand on
const PLACES = ['movers', 'props', 'shelves', 'traps', 'springs', 'boosts', 'latent', 'bridges', 'lids', 'slips', 'arms', 'decoys', 'knots', 'looms', 'fans', 'villains', 'watches', 'crates', 'bins', 'belts', 'jaws', 'plugs', 'dyes', 'pipes', 'drops', 'ropes', 'guns', 'bolts']; // everything that belongs to a place, not to the toy
class Game {
  constructor(level, rider, seed = 0, sore = 0, R = RIDERS[rider]) { // R: the toy with a power that has been worked on, if it has
    this.L = deal(level, seed, sore); this.R = R;
    this.t = 0; this.time = 0; this.state = 'play'; this.started = false;
    this.attached = true; this.dir = 1; this.got = 0; this.fuel = 1; this.cool = 0; this.springCool = 0; this.wriggle = 0;
    this.input = { go: 0, back: 0, left: 0, right: 0, jump: 0, duck: 0, dodge: 0 };
    this.events = []; this.q = []; this.movers = []; this.props = []; this.dodge = 0; this.dodgeCool = 0; this.dip = 0; this.since = 9; this.low = this.brisker = false; this.air = 9; this.bolts = []; this.guns = []; this.shelves = []; this.buttons = []; this.traps = []; this.springs = []; this.boosts = []; this.latent = []; this.threads = []; this.offT = -9; this.rush = V(0, 0);
    this.bridges = []; this.lids = []; this.slips = []; this.arms = []; this.decoys = []; this.knots = []; this.crossed = this.glee = 0; this.flag = this.L.flag; this.fled = 0; this.spot = 0; this.trick = null; this.looms = []; this.fans = []; this.villains = []; this.watches = []; this.crates = []; this.bins = []; this.belts = []; this.jaws = []; this.plugs = []; this.dyes = []; this.pipes = []; this.drops = []; this.ropes = []; this.hang = null; this.hangCool = 0; this.armour = this.R.power === 'armour';
    this.regrow = 0; // seconds before a crumbled bridge or fallen patch comes back. 0 is never. Races turn it on.
    this.w = new pl.World({ gravity: V(0, -(this.L.g || G)) });
    this.buildLevel(); this.buildToy();
    for (const b of this.traps) if (HAZARDS[b.u.k]) this.filter(b, 0, b.u.k === 'pins' ? SPIKES : HAZ, 0xffff);
    this.w.on('begin-contact', c => this.q.push([c.getFixtureA().getBody(), c.getFixtureB().getBody(), 0]));
    this.w.on('post-solve', (c, i) => {
      const n = Math.max(i.normalImpulses[0] || 0, i.normalImpulses[1] || 0);
      if (n > .3) this.q.push([c.getFixtureA().getBody(), c.getFixtureB().getBody(), n]);
    });
    this.stops = stops(this.L).map(s => ({ ...s, hold: 0, done: '' })); this.bag = this.grown = 0; // bag: coins picked up since the last banking. grown: how many stops they have been carried past
    this.save();
  }
  emit(type, x, y, o) { this.events.push({ type, x, y, ...o }); }
  body(type, x, y, a, u, o) { const b = this.w.createBody({ type, position: V(x, y), angle: a || 0, ...o }); b.u = u; return b; }

  filter(b, groupIndex, categoryBits, maskBits) { for (let f = b.getFixtureList(); f; f = f.getNext()) f.setFilterData({ groupIndex, categoryBits, maskBits }); }
  buildLevel() {
    const g = this.ground = this.body('static', 0, 0, 0, { k: 'ground' });
    for (const c of this.L.chains) g.createFixture({ shape: new pl.Chain(c.map(p => V(p[0], p[1]))), friction: this.L.slick || .95 });
    for (const i of this.L.items) this['add_' + i.type]?.(i);
  }
  add_button(i) { this.buttons.push({ x: i.x, y: i.y, got: false, string: i.string, extra: i.extra }); }
  add_pins(i) {
    const b = this.body('static', i.x, i.y, 0, { k: 'pins', w: i.w }), n = Math.round(i.w / .4);
    b.u.n = n;
    for (let j = 0; j < n; j++) { const x = (j + .5) * i.w / n; b.createFixture({ shape: new pl.Polygon([V(x - .12, 0), V(x + .12, 0), V(x, .62)]), friction: .4 }); }
    this.traps.push(b);
  }
  mover(i, u, f) { const [x, y, a] = f(0); const b = this.body('kinematic', x, y, a || 0, u); b.f = f; this.movers.push(b); this.traps.push(b); return b; }
  add_cutter(i) {
    const b = this.mover(i, { k: 'cutter', r: i.r, x0: i.x, y0: i.y, ay: i.ay }, t => [i.x, i.y + i.ay * Math.sin(t * (i.sp || 1) + (i.ph || 0)), -t * 7]);
    b.createFixture({ shape: new pl.Circle(V(0, 0), i.r), friction: .3 });
  }
  // Low overhead: hot press. Duck. A head on a rod, and both burn. 'top' limits its height so it can sit under a shelf, with no rod.
  add_press(i) {
    const h = i.top || HEAD, b = this.body('static', i.x, i.y, 0, { k: 'press', w: i.w, top: i.top }); b.createFixture({ shape: new pl.Box(i.w / 2, h / 2, V(0, CLEAR + h / 2), 0) });
    if (!i.top) b.createFixture({ shape: new pl.Box(.15, (9 - h) / 2, V(0, CLEAR + (9 + h) / 2), 0) }); this.traps.push(b);
  }
  // Full-height curtain of pins. Only a dodge gets through.
  add_curtain(i) { const b = this.body('static', i.x, i.y, 0, { k: 'curtain' }); b.createFixture({ shape: new pl.Box(.12, 9, V(0, 9), 0) }); this.traps.push(b); }
  add_shelf(i) { const b = this.body('static', i.x + i.w / 2, i.y - .2, 0, { k: 'shelf', w: i.w }); b.createFixture({ shape: new pl.Box(i.w / 2, .2), friction: .95 }); this.shelves.push(b); }
  add_lift(i) { const b = this.mover(i, { k: 'lift', w: i.w }, t => [i.x + (i.ax || 0) * Math.sin(t * i.sp + (i.ph || 0)), i.y - .2 + (i.ay || 0) * Math.sin(t * i.sp + (i.ph || 0)), 0]); this.traps.pop(); b.createFixture({ shape: new pl.Box(i.w / 2, .2), friction: 1.2 }); this.shelves.push(b); }
  // A patch that drops away shortly after something lands on it.
  add_tile(i) {
    let b; b = this.mover(i, { k: 'tile', w: i.w, x0: i.x, y0: i.y - .2 }, t => { const s = b?.u.hit ? t - b.u.hit - .45 : 0; return [i.x, i.y - .2 - (s > 0 ? Math.min(60, 9 * s * s) : 0), 0]; });
    this.traps.pop(); b.createFixture({ shape: new pl.Box(i.w / 2, .2), friction: .95 }); this.shelves.push(b);
  }
  // Looks like ground, drops like a stone.
  add_lid(i) {
    let b; b = this.mover(i, { k: 'lid', w: i.w, x0: i.x + i.w / 2, y0: i.y - .2, from: i.wait || i.turn ? 1e9 : i.x - i.at, wait: i.wait, stood: 0, turn: i.turn, off: i.off, land: i.land, lag: i.lag || 0, as: i.as }, t => { const s = b?.u.hit ? Math.max(0, t - b.u.hit) : 0; return [i.x + i.w / 2, i.y - .2 - Math.min(60, 34 * s * s), 0]; });
    this.traps.pop(); b.createFixture({ shape: new pl.Box(i.w / 2, .2), friction: this.L.slick || .95 }); this.shelves.push(b); this.lids.push(b);
  }
  // The floor past a hole. It slides back over the hole as someone gets to it, so the hole is now where they were going to land.
  add_slip(i) {
    const x0 = i.x + i.w + i.run / 2, y = i.y - .2, u = { k: 'slip', w: i.run, x0, y0: y, gx: i.x, hole: i.w, from: i.x - 3.6, off: i.off };
    const b = this.mover(i, u, t => { const k = u.hit ? Math.min(1, (t - u.hit) / .3) : 0; return [x0 - i.w * k * k * (3 - 2 * k), y, 0]; });
    this.traps.pop(); b.createFixture({ shape: new pl.Box(i.run / 2, .2), friction: this.L.slick || .95 }); this.shelves.push(b); this.slips.push(b);
  }
  // The arm above a coin on a string. It comes down on anyone in the air, and stops above anyone who stays on the ground.
  add_bait(i) {
    const y = i.y - i.h, u = { k: 'swat', w: 2.6, x0: i.x, y0: y, t0: -9, off: i.off }; // i.y is where the coin hangs
    const b = this.mover(i, u, t => { const s = t - u.t0, h = s < .13 ? 1 - (s / .13) ** 2 : s < .55 ? 0 : s < 1.7 ? (s - .55) / 1.15 : 1; return [i.x, y + 2.4 + 4.6 * h, 0]; });
    b.createFixture({ shape: new pl.Box(1.3, .3, V(0, .3), 0) }); this.arms.push(b);
  }
  add_decoy(i) { this.decoys.push({ x: i.x, y: i.y, t0: 0 }); }
  // The tricks that look safe. Each remembers itself as the last one to catch you out, so the game can own up afterwards.
  prank(front) {
    const fool = k => { this.trick = { k, t: this.t }; }, a = this.attached, v = a ? this.ch.getLinearVelocity().x : 9;
    for (const { u } of this.lids) if (!u.hit && !u.off) {
      if (u.wait) { u.stood = Math.abs(front - u.x0) < u.w / 2 + .4 && Math.abs(v) < 2.2 ? u.stood + DT : 0; if (u.stood < u.wait) continue; fool('rest'); }
      else if (u.turn) { if (this.spot < this.L.spots.length - 1 || front > u.x0 + u.w / 2 + u.turn || front < u.x0 - u.w / 2 - 1) continue; fool('home'); }
      else if (u.land) { if (!a || !this.grounded || Math.abs(front - u.x0) > u.w / 2) continue; fool(u.as); }
      else { if (front <= u.from || front >= u.x0 + u.w / 2 + 1) continue; fool(this.decoys.some(d => d.t0 && u.x0 - d.x < 9 && u.x0 > d.x) ? 'decoy' : u.as || 'lid'); }
      u.hit = this.t + (u.land || u.lag); this.emit('lid', u.x0, u.y0);
    }
    for (const { u } of this.slips) if (!u.hit && !u.off && front > u.from && front < u.gx + u.hole + u.w) { u.hit = this.t; fool('slip'); this.emit('slip', u.gx + u.hole, u.y0); }
    if (a && this.air > .1 && !this.hang) for (const { u } of this.arms) if (!u.off && Math.abs(front + v * .12 - u.x0) < 1.2 && this.t - u.t0 > 2.4) { u.t0 = this.t; fool('bait'); this.emit('ambush', u.x0, u.y0); }
    for (const d of this.decoys) if (!d.t0 && front > d.x - .3) { d.t0 = this.t; this.emit('flop', d.x, d.y); }
    for (const { u } of this.traps) {
      if (u.leap && a && this.air > .06 && Math.abs(front + v * .2 - u.x0 - u.w / 2) < 1.8 && this.t - u.t1 > 2.2) { u.t1 = this.t; fool('leap'); this.emit('ambush', u.x0 + u.w / 2, u.y0); }
      if (u.twice && u.t0 > 0 && this.t - u.t0 >= AGAIN && this.t - u.t0 < AGAIN + DT * 1.01) { fool('twice'); this.emit('ambush', u.x0, u.y0); }
    }
    for (const d of this.knots) if (!d.t0 && front > d.x) { d.t0 = this.t; this.crossed = this.t + CROSSED; this.emit('cross', d.x, d.y); }
    const S = this.L.spots, n = this.spot, sham = n === this.L.gloat;
    if (sham && !this.glee && front > S[n]) { this.glee = this.t; this.emit('gloat', front, this.parts.torso.getPosition().y); }
    if (n < S.length - 1 && (sham ? this.glee && this.t - this.glee > 1.3 : front > S[n] - 4.5)) { this.spot++; this.fled = this.t; this.emit('flee', S[n], groundAt(this.L.top, S[n])); }
  }
  // Has the flag jumped back behind the rider?
  get turned() { return !!this.L.home && this.spot === this.L.spots.length - 1; }
  // A press that hangs out of reach, then slams to the floor. Ducking won't help.
  add_slam(i) {
    let b; b = this.mover(i, { k: 'slam', w: i.w, x0: i.x, y0: i.y, reach: 2.6, late: i.late, reset: i.twice ? 4.4 : 2.6, twice: i.twice }, t => { const s = t - (b?.u.t0 ?? -9), h = i.twice && s >= AGAIN ? (s < AGAIN + .1 ? (AGAIN - .5) * (1 - ((s - AGAIN) / .1) ** 2) : s < AGAIN + .5 ? 0 : s < AGAIN + 1.5 ? s - AGAIN - .5 : 1) : s < .14 ? 1 - (s / .14) ** 2 : s < .5 ? 0 : s < 1.5 ? s - .5 : 1; return [i.x, i.y + .15 + 4.6 * h, 0]; });
    b.createFixture({ shape: new pl.Box(i.w / 2, .5, V(0, .5), 0) });
  }
  // Pins that lie still until someone jumps, then jump too. A hop on the near side sets them off early.
  add_leap(i) {
    let b; b = this.mover(i, { k: 'pins', leap: true, w: i.w, x0: i.x, y0: i.y, t1: -9 }, t => { const s = t - (b?.u.t1 ?? -9), h = s < .14 ? 1 - (1 - s / .14) ** 2 : s < .4 ? 1 : s < .8 ? 1 - ((s - .4) / .4) ** 2 : 0; return [i.x, i.y + 1.9 * h, 0]; });
    const n = b.u.n = Math.round(i.w / .4); for (let j = 0; j < n; j++) { const x = (j + .5) * i.w / n; b.createFixture({ shape: new pl.Polygon([V(x - .12, 0), V(x + .12, 0), V(x, .62)]), friction: .4 }); }
  }
  // A tangle over the track. Run through it and your threads are crossed for a moment: forward is back and back is forward.
  add_cross(i) { this.knots.push({ x: i.x, y: i.y, t0: 0 }); }
  // Pins that shuffle along to where you were going to land.
  add_creep(i) {
    let b; b = this.mover(i, { k: 'pins', creep: true, w: i.w, x0: i.x, y0: i.y, reach: i.reach || 4, reset: 4.5 }, t => { const s = t - (b?.u.t0 ?? -9), k = s < .4 ? s / .4 : s < 2 ? 1 : s < 4 ? 1 - (s - 2) / 2 : 0; return [i.x + i.dx * k * k * (3 - 2 * k), i.y, 0]; });
    const n = b.u.n = Math.round(i.w / .4); for (let j = 0; j < n; j++) { const x = (j + .5) * i.w / n; b.createFixture({ shape: new pl.Polygon([V(x - .12, 0), V(x + .12, 0), V(x, .62)]), friction: .4 }); }
  }
  // A curtain that comes and goes on a beat. Wait for it, or dodge.
  add_loom(i) { this.add_curtain(i); const b = this.traps[this.traps.length - 1]; Object.assign(b.u, { per: i.per, on: i.on, ph: i.ph || 0 }); b.setActive(false); this.looms.push(b); }
  // A heavy pincushion on a string.
  add_swing(i) {
    const b = this.mover(i, { k: 'swing', r: i.r, x0: i.x, y0: i.y }, t => { const a = i.amp * Math.sin(t * i.sp + (i.ph || 0)); return [i.x + i.len * Math.sin(a), i.y - i.len * Math.cos(a), a]; });
    b.createFixture({ shape: new pl.Circle(V(0, 0), i.r), friction: .3 });
  }
  add_dye(i) { this.dyes.push({ x: i.x, y: i.y, w: i.w, amp: i.amp || 0, sp: i.sp || 0, ph: i.ph || 0, leap: i.leap || 0, reach: i.reach || 0, hid: i.hid, t0: -9 }); }
  // How high the dye stands right now
  dyeTop(d) { const s = this.t - d.t0, k = s < .3 ? s / .3 : s < .65 ? 1 : s < 1.5 ? 1 - (s - .65) / .85 : 0; return d.y + d.amp * Math.sin(this.t * d.sp + d.ph) + d.leap * k * k * (3 - 2 * k); }
  // A leaking pipe. It drips on a beat, or, with 'reach', holds its drops back until somebody is underneath.
  add_drip(i) { this.pipes.push({ x: i.x, y: i.y, top: i.top || 5.4, per: i.per || 0, ph: i.ph || 0, reach: i.reach || 0, left: 0, t0: -9 }); }
  // A loose thread to swing on. a and w are its angle and turning speed. With 'fray' it only holds for that many seconds.
  add_rope(i) { this.ropes.push({ x: i.x, y: i.y, len: i.len, amp: i.amp || .12, sp: i.sp || 1.3, ph: i.ph || 0, fray: i.fray || 0, a: 0, w: 0, gone: 0, pal: i.pal }); }
  add_fan(i) { this.fans.push({ x: i.x, y: i.y, w: i.w, h: i.tall || 7, ax: i.ax || 0, ay: i.ay || 0, per: i.per || 0, on: i.on || 1, ph: i.ph || 0, vent: i.vent }); }
  // Some blowers stop and start on a beat
  blowing(f) { return !f.per || (this.t + f.ph) % f.per < f.per * f.on; }
  add_gun(i) { this.guns.push({ x: i.x, y: i.y, per: i.per, pat: i.pat, n: 0, next: 0 }); }
  add_gate(i) { const b = this.gate = this.body('static', i.x, i.y, 0, { k: 'gate' }); b.createFixture({ shape: new pl.Box(.25, 9, V(0, 9), 0) }); }
  add_key(i) { this.key = { x: i.x, y: i.y, got: false }; }
  add_chaser(i) {
    let x = i.x; const stop = (this.L.items.find(k => k.type === 'sealer')?.x ?? 1e9) - 9; // even the chaser stays out of the Vacuum Sealer's room
    const gy = q => groundAt(this.L.top, Math.max(q, .1)) + 2.2; let y = gy(x);
    let b; b = this.chaser = this.mover(i, { k: 'chaser', r: 2.6, who: i.who }, t => { if (b && this.started && this.state === 'play') x = this.stalk(b.u, x, i.v, stop, this.parts.torso.getPosition().x); y += (gy(x) - y) * .06; return [x, y + (b ? this.soar(b.u, x, y - 2.2) : 0), -x / 1.2]; });
    b.createFixture({ shape: new pl.Circle(V(0, 0), 2.6), isSensor: true });
  }
  // Where a chaser at x goes next, when the rider is at px. It runs at its own speed v and never eases off: stopping for a press or a guard costs you those metres.
  // Only a gap makes it wait. A rider who gets more than TRAIL metres ahead is followed at a little over their own pace, so the chaser is never far off screen.
  stalk(u, x, v, stop, px) {
    u.pace = (u.pace || 0) + ((px - (u.px ?? px)) / DT - (u.pace || 0)) * .05; u.px = px;
    const was = u.hold; u.hold = 0; if (this.t - (u.back ?? -9) < .7) return x + Math.max(-30 * DT, Math.min(30 * DT, px - 9 - x)); // thrown off by armour
    if (u.wait) return Math.max(px, x - 10 * DT);
    if (u.hop < -.6) return x; // coming back up after a swoop
    // At a gap it waits on the edge to see whether the rider makes it, then flies over, no faster than it runs, and needs a moment to find its feet when it lands. Anyone who lingers in the gap gets fetched.
    const T = this.L.top, n = T.findIndex((c, k) => T[k + 1] && x < T[k + 1][0][0] && px > c[c.length - 1][0] - .3 && px < T[k + 1][0][0] + .3), a = n < 0 ? 0 : T[n][T[n].length - 1][0], b = n < 0 ? 0 : T[n + 1][0][0], edge = a - 1.7;
    if (n >= 0 && u.gap !== n) { u.gap = n; u.watched = 0; }
    const far = px - TRAIL - x, run = (u.fly ? v : Math.max(v, Math.min(v + far / DT, u.pace + Math.min(CLOSE, far * .5)))) * Math.min(1, .35 + .65 * (this.t - (u.landed ?? -9)) / .9);
    if (n >= 0 && x <= edge + .3 && x + run * DT >= edge && !this.footing((a + b) / 2) && u.watched < 2.5 + (b - a) * .12) { u.watched += DT; u.hold = was + DT; return x; }
    u.quick = Math.max(1, run / v); return Math.min(Math.max(x, stop), Math.max(x + run * DT, px - 32)); // never further behind than this, which is well off the screen
  }
  // How far off the ground a chaser at x is, with y the height it would walk at. It takes off at the edge of a gap, clears every platform in it and lands on the far side.
  soar(u, x, y) {
    const up = u.fly || 0, k = u.quick || 1; let to = 0; // the faster it goes, the sooner it has to take off
    if (!u.hold && !(this.footing(x) && this.footing(x + 1.7 * k))) {
      to = 1.6; for (const b of this.shelves) if (b.u.k === 'lift' || b.u.k === 'tile') { const p = b.getPosition(), w = b.u.w / 2; if (p.x + w > x - 2 && p.x - w < x + 5 * k) to = Math.max(to, p.y + .2 - y + .9); }
    }
    u.fly = up + Math.max(-7 * DT, Math.min(11 * DT, (to - up) * .1)); if (u.fly < .02) u.fly = 0; if (up && !u.fly) { u.landed = this.t; this.emit('touchdown', x, y); } return u.fly;
  }
  // Is there anything to stand on at x? Gaps, fallen bridges and floors that gave way are open air.
  footing(x) {
    return this.L.top.some(c => x >= c[0][0] && x <= c[c.length - 1][0]) || [...this.lids, ...this.slips].some(b => { const p = b.getPosition(); return Math.abs(x - p.x) < b.u.w / 2 && p.y > b.u.y0 - .5; })
      || this.bridges.some(({ i, planks }) => x > i.x && x < i.x + i.w && planks.every(b => b.u.js.length && !b.u.hit));
  }
  // Is a villain standing at x, y in the middle of something that would hurt it? Chasers never run out of dodges.
  amid(x, y) {
    return this.traps.some(b => { const u = b.u; if (!HAZARDS[u.k] || !b.isActive()) return false; const p = b.getPosition(), w = u.k === 'pins' ? u.w / 2 : (u.w || 0) / 2, mid = u.k === 'pins' ? p.x + w : p.x; return x > mid - w - REACH && x < mid + w + 1.8 && p.y > y - 1.5 && p.y < y + 5.5; })
      || this.shelves.some(b => { const p = b.getPosition(); return b.u.k === 'shelf' && x > p.x - b.u.w / 2 - REACH && x < p.x + b.u.w / 2 + 1.8 && p.y > y + 1 && p.y < y + 5.5; });
  }
  // Wings and dodges, for anyone who chases. u.air and u.slip run from 0 to 1, and only change how the villain looks.
  // Close enough to catch someone, it is always solid: see-through has to mean that it can't hurt you. Between two hazards it stays faded, so it doesn't flicker.
  dodgy(u, x, y, close) {
    if (this.amid(x, y)) u.amid = this.t; const slip = !close && this.t - (u.amid ?? -9) < .45; if (slip && !u.slipping) this.emit('sidestep', x, y + 2.4); u.slipping = slip;
    u.peer = (u.peer || 0) + ((u.hold ? 1 : 0) - (u.peer || 0)) * .12; u.lean = (u.lean || 0) + ((u.eyed ? 1 : u.hold ? .35 : 0) - (u.lean || 0)) * .15; u.air = Math.max(0, Math.min(1, (u.air || 0) + (!(u.fly > .4) && this.footing(x) && this.footing(x + 1.4) ? -5 : 7) * DT)); u.slip = Math.max(0, Math.min(1, (u.slip || 0) + (slip ? 9 : -7) * DT));
  }
  // Ambush traps: they wait until the rider is close, strike, then reset. Bait them, back off, go.
  // A late one lets you by and strikes just behind you, unless you hang about underneath.
  lag(u, front) {
    const past = front - u.x0 - (u.w || .7) / 2; u.under = Math.abs(front - u.x0) < 1.6 ? (u.under || 0) + DT : 0;
    return u.under > .95 || past > 2 && past < 3.5;
  }
  add_drop(i) {
    let b; b = this.mover(i, { k: 'needle', x0: i.x, y0: i.y, reach: 3.6, late: i.late, reset: 2.8, warn: t => t - (b.u.t0 ?? -9) < 1.6 }, t => { const s = t - (b?.u.t0 ?? -9), h = s < .16 ? 1 - (s / .16) ** 2 : s < .5 ? 0 : s < 1.6 ? (s - .5) / 1.1 : 1; return [i.x, i.y + .2 + 4.1 * h, 0]; });
    b.createFixture({ shape: new pl.Polygon([V(-.34, .5), V(-.1, 0), V(.1, 0), V(.34, .5)]) });
    b.createFixture({ shape: new pl.Box(.34, 2.4, V(0, 2.9), 0) });
  }
  add_needle(i) {
    const per = i.per, low = i.low || .15, hi = 4.2;
    const f = t => { const p = ((t + (i.ph || 0)) % per) / per; let h; if (p < .58) h = 1; else if (p < .64) h = 1 - ((p - .58) / .06) ** 2; else if (p < .72) h = 0; else h = (p - .72) / .28; return [i.x, i.y + low + (hi - low) * h, 0]; };
    const b = this.mover(i, { k: 'needle', x0: i.x, y0: i.y, warn: t => ((t + (i.ph || 0)) % per) / per > .46 && ((t + (i.ph || 0)) % per) / per < .64 }, f);
    b.createFixture({ shape: new pl.Polygon([V(-.34, .5), V(-.1, 0), V(.1, 0), V(.34, .5)]) });
    b.createFixture({ shape: new pl.Box(.34, 2.4, V(0, 2.9), 0) });
  }
  add_shears(i) {
    const b = this.mover(i, { k: 'shears', len: i.len }, t => [i.x, i.y, i.amp * Math.sin(t * i.sp + (i.ph || 0))]);
    b.createFixture({ shape: new pl.Polygon([V(-.42, -i.len + 1.7), V(0, -i.len), V(.42, -i.len + 1.7)]) });
    b.createFixture({ shape: new pl.Box(.07, i.len / 2 - .9, V(0, -i.len / 2 + .9), 0), isSensor: true });
  }
  // The villains. Each owns a stretch of the level and does nothing until the rider is in it. haunt() runs them.
  // The Stitcher runs along a rail over a conveyor belt that drags you back. It marks a spot, then stitches it.
  add_stitcher(i) {
    const u = { k: 'stitcher', x0: i.x, y0: i.y, w: i.w, belt: i.belt, x: i.x + i.w * .7, t0: -9, next: 0, n: 0 };
    const b = this.mover(i, u, t => { const s = t - u.t0, h = s < .72 ? 1 : s < .8 ? 1 - ((s - .72) / .08) ** 2 : s < .95 ? 0 : s < 1.25 ? (s - .95) / .3 : 1; return [u.x, i.y + .1 + 3.6 * h, 0]; });
    b.createFixture({ shape: new pl.Box(.5, 1.6, V(0, 1.6), 0) }); this.villains.push(u);
  }
  // The Night Guard sweeps a torch along the floor, and doubles back. Duck behind a crate, or dodge through the light.
  add_guard(i) { this.villains.push({ k: 'guard', x0: i.x, y0: i.y, w: i.w, sp: i.sp, r: 2.2, spot: i.x + i.w, seen: 0 }); }
  // Security guards nod off, or turn this way and that. Go past while it's dark, or dodge through the light. A light sleeper's torch lies low enough to jump.
  add_watch(i) { const beats = SHIFTS[i.as], low = i.as === 'start'; this.watches.push({ x: i.x, y: i.y, beats, len: beats.reduce((n, b) => n + b[1], 0), near: low ? 10 : 0, reach: low ? 4 : 4.1, low, cone: low ? LOW : TALL, hatch: i.hatch, ph: i.ph || 0, t0: -99, f: 0, seen: 0 }); }
  // Where a guard's torch points at time t, from -1 to 1. Turning takes a moment, and the light is shortest halfway round.
  gaze(u, t = this.t) {
    let s = u.near ? t - u.t0 : (t + u.ph) % u.len, was = u.near ? 0 : u.beats[u.beats.length - 1][0]; if (s >= u.len) return 0;
    for (const [f, d] of u.beats) { if (s < d) { const k = Math.min(1, s / .3); return was + (f - was) * k * k * (3 - 2 * k); } s -= d; was = f; } return was;
  }
  // The cone of light: narrow at the torch, wide and round at the far end, cut off by the floor.
  // f is where the torch points. While it swings round, the cone is seen end-on and looks shorter. villains.js draws exactly this shape.
  inBeam(u, x, y, f = u.f) {
    const k = Math.abs(f), d = (x - u.x) * Math.sign(f) / k, h = y - u.y, q = u.cone, a = Math.atan2(h - q.y, d - q.x); if (k <= .12 || h < -1) return false;
    return d > q.mouth && Math.hypot(d - q.x, h - q.y) < q.len && a > q.down && a < q.up;
  }
  // The Chief Toy runs you down, and it is always a little quicker than you. But no toy may be seen moving, so when the guard's torch passes it has to stand still and look for sale. The torch is no friend of yours either.
  add_chief(i) { this.villains.push({ k: 'chief', pace: i.v, grab: i.grab, x0: i.x, y0: i.y, w: i.w, r: 2, x: i.x - 10, px: i.x - 10, v: 0, spot: null, wait: 0, n: 0, next: 0, froze: -9, seen: 0, done: 0 }); }
  // The Head Chief herds you along a hall with three locked gates. A gate only gives while the torch holds the Head Chief still.
  add_head(i) {
    const gates = i.gates.map(d => { const b = this.body('static', i.x + d, i.y, 0, { k: 'wall' }); b.createFixture({ shape: new pl.Box(.25, 9, V(0, 9), 0) }); return { x: i.x + d, b, open: 0 }; });
    this.villains.push({ k: 'head', x0: i.x, y0: i.y, w: i.w, r: 2, x: i.x - 10, px: i.x - 10, v: 0, spot: null, wait: 0, n: 0, next: 0, froze: -9, seen: 0, done: 0, gates });
  }
  // The Older Toys keep to the dark. Linger there and one of them reaches down. Lamps keep them off, but no lamp lasts long.
  add_castoff(i) { this.villains.push({ k: 'castoff', x0: i.x, y0: i.y, w: i.w, dread: 0, at: -9, x: i.x, lamps: i.lamps.map(d => ({ x: i.x + d, burn: 0, out: 0 })) }); }
  // The shredder: a door shuts behind you, the belt runs back into the teeth and surges on a beat. Free all three bins to open the way out.
  add_shredder(i) {
    const u = { k: 'shredder', x0: i.x, y0: i.y, w: i.w, shut: 0, off: 0, fast: 0 }; this.villains.push(u);
    u.wall = this.body('static', i.x + i.w, i.y, 0, { k: 'wall' }); u.wall.createFixture({ shape: new pl.Box(.25, 9, V(0, 9), 0) });
  }
  add_bin(i) { this.bins.push({ x: i.x, y: i.y, cut: 0, free: 0 }); }
  add_belt(i) { this.belts.push({ x: i.x, y: i.y, w: i.w, ax: i.ax }); }
  // Shredder teeth waiting at the bottom of a gap
  add_jaws(i) { this.jaws.push({ x: i.x, y: i.y, w: i.w }); }
  drag(ax) { this.shoved = this.t; if (this.grounded || !this.attached) for (const q of this.connected) q.applyForce(V(ax * q.getMass(), 0), q.getWorldCenter(), true); }
  add_crate(i) { this.crates.push({ x: i.x, y: i.y }); }
  // The Inspector looks up from the clipboard now and then. Anything still moving gets the stamp.
  add_inspector(i) {
    const u = { k: 'stamp', x0: i.x, y0: i.y, w: i.w, beats: i.beats, x: i.x + i.w / 2, t0: -9, from: 0, look: 0, n: 0 };
    const b = this.mover(i, u, t => { const s = t - u.t0, h = s < .24 ? 1 - (s / .24) ** 2 : s < .7 ? 0 : s < 1.3 ? (s - .7) / .6 : 1; return [u.x, i.y + .15 + 9 * h, 0]; });
    b.createFixture({ shape: new pl.Box(2.1, .6, V(0, .6), 0) }); this.villains.push(u);
  }
  // The Vacuum Sealer, last of all. It follows, sucks you in, then slams its sealing plate. Pull its three plugs, one after another, to open the way out. The last one is behind you.
  add_sealer(i) {
    const u = { k: 'sealer', x0: i.x, y0: i.y, w: i.w, x: i.x + 12, t0: -9, at: 0, mode: 'hunt', off: 0 };
    const b = this.mover(i, u, t => { const s = t - u.t0, h = u.off ? 1 + Math.min(1, t - u.off) : s < .6 ? 1 : s < .74 ? 1 - ((s - .6) / .14) ** 2 : s < .9 ? 0 : s < 1.3 ? (s - .9) / .4 : 1; return [u.x, i.y + .15 + 3.5 * h, 0]; });
    b.createFixture({ shape: new pl.Box(1.8, .5, V(0, .5), 0) }); this.villains.push(u);
    u.wall = this.body('static', i.x + i.w, i.y, 0, { k: 'wall' }); u.wall.createFixture({ shape: new pl.Box(.25, 9, V(0, 9), 0) });
  }
  add_plug(i) { this.plugs.push({ x: i.x, y: i.y, got: 0 }); }
  haunt() {
    const b = this.attached ? this.ch : this.parts.torso, { x, y } = b.getPosition(), v = b.getLinearVelocity(), t = this.t;
    const grab = who => { if (this.attached && this.shield()) return; this.hurt(this.parts.torso, 999); this.killer = who; };
    // Whoever runs after you catches you at arm's length on the ground, and leaps for you if you try to go over. Nobody gets behind them.
    const pounce = (u, still, arm, tall) => {
      const gap = x - u.x, h = y - groundAt(this.L.top, u.x); u.hop = (u.hop || 0) + ((!still && gap < 3 && h > tall ? Math.min(6, h - tall + 1) : 0) - (u.hop || 0)) * .25;
      if (this.attached && t - (u.back ?? -9) < .7) { u.v = 0; u.x += Math.max(-30 * DT, Math.min(30 * DT, x - 7 - u.x)); return; } // thrown off by the armour
      if (still || gap >= (h < tall ? arm : .4)) return;
      if (this.attached && this.shield()) u.back = t; else { this.hurt(this.parts.torso, 999); this.killer = 'chief'; }
    };
    for (const q of this.belts) if (x > q.x && x < q.x + q.w && Math.abs(y - q.y) < 2) this.drag(q.ax);
    for (const q of this.jaws) if (x > q.x && x < q.x + q.w && y < q.y - 1.2 && this.state === 'play') { this.hurt(this.parts.torso, 999); this.killer = 'shredder'; }
    const lit = (u, on, who = 'guard') => { // caught in a torch, unless ducking behind a crate or dodging
      u.hid = this.dodge > 0 || this.attached && this.fold > .5 && this.crates.some(q => Math.abs(q.x - x) < 1.1 && Math.abs(q.y - y) < 1.6);
      if (on && !u.hid) { if (!u.seen) this.emit('spotted', x, y, { who, n: this.watches.indexOf(u) }); u.seen += DT; } else u.seen = Math.max(0, u.seen - DT);
      if (u.seen > .12 && !(this.attached && this.shield())) { this.killer = who; this.die('caught'); }
    };
    const under = u => Math.abs(x - u.spot) < u.r;
    const foe = this.chaser?.u, fx = foe ? this.chaser.getPosition().x : -1e9;
    for (const u of this.watches) {
      if (u.tossed) { u.f = 0; u.seen = Math.max(0, u.seen - DT); continue; }
      // Whoever chases you throws a guard out of the way, but only a guard you have already passed, so it never clears the road for you. The guard doesn't see it coming: he nods off just before, and a light behind you can't catch you anyway.
      const off = fx - u.x, past = x > u.x; if (past && off > -1.4 && off < 2 && !(foe.fly > .4)) { u.tossed = foe.heave = t; this.emit('tossed', u.x, u.y, { n: this.watches.indexOf(u) }); continue; }
      u.shy = Math.max(0, Math.min(1, (u.shy || 0) + (past && off > -7 && off < 0 ? DT : -DT) / .3));
      const d = x - u.x; if (u.near && Math.abs(d) < u.near && t - u.t0 > u.len + 1.5) u.t0 = t;
      let f = this.gaze(u); if (!u.shy && Math.abs(d) < 14 && Math.abs(f) < .01 && Math.abs(this.gaze(u, t + .45)) > .01 && t - (u.stir ?? -9) > .6) { u.stir = t; this.emit('stir', u.x, u.y); }
      if (f < 0) f *= 1 - u.shy; u.f = f; lit(u, this.inBeam(u, x, y), 'watch');
    }
    const caught = u => this.watches.some(q => this.inBeam(q, u.x, groundAt(this.L.top, u.x) + .5)); // no toy may be seen moving, and Chief Toys least of all
    const pose = u => { if (t - u.froze > .5) this.emit('pose', u.x, u.y0, { who: u.k }); u.froze = t; }; // so in the light they stand like something on a shop shelf
    for (const u of this.villains) {
      const inside = x > u.x0 && x < u.x0 + u.w, keep = q => Math.max(u.x0 + 1, Math.min(u.x0 + u.w - 1, q)); if (inside && !u.met) { u.met = t; this.emit('meet', x, u.y0, { who: u.k }); }
      if (u.k === 'stitcher') {
        const s = t - u.t0; if (!inside) continue;
        this.drag(u.belt);
        if (s > 1.25 && t > u.next) { u.n++; u.x = keep(x + v.x * (u.n % 3 ? .8 : .3)); u.t0 = t; u.next = t + (u.n % 3 ? 1.3 : 1.8); this.emit('aim', u.x, u.y0); } // two where you're going, then one where you are
        else if (s > 1.25) u.x += Math.max(-14 * DT, Math.min(14 * DT, keep(x + v.x * .5) - u.x));
        if (s >= .8 && s < .8 + DT) this.emit('stitch', u.x, u.y0);
      } else if (u.k === 'guard') {
        const a = t * u.sp; u.spot = u.x0 + u.w * (.5 + .4 * Math.sin(a) + .16 * Math.sin(a * 3 + .6)); if (!u.met) continue;
        lit(u, inside && under(u));
      } else if (u.k === 'castoff') {
        for (const l of u.lamps) if (l.out && t - l.out > 6) { l.out = 0; l.burn = 0; }
        if (!inside) { u.dread = Math.max(0, u.dread - DT); continue; }
        const l = u.lamps.find(l => !l.out && Math.abs(l.x - x) < 2.2), s = t - u.at; u.lit = l;
        if (l) { u.dread = Math.max(0, u.dread - 4 * DT); l.burn += DT; if (l.burn > 1.5) { l.out = t; this.emit('bulb', l.x, u.y0 + 5); } } else if (s > .9) { const was = u.dread; u.dread += DT; if (was < .7 && u.dread >= .7) this.emit('skitter', x, y); }
        if (u.dread > 1.35) { u.dread = .5; u.at = t; u.x = x + v.x * .45; this.emit('reach', u.x, u.y0); }
        if (s >= .45 && s < .62 && Math.abs(x - u.x) < 1.5 && this.dodge <= 0) grab('castoff');
      } else if (u.k === 'shredder') {
        if (u.off || !u.met) continue; if (!u.shut && x > u.x0 + 9) { u.shut = u.from = t; this.emit('shut', u.x0 + 3, u.y0); } if (!u.shut) continue;
        const s = (t - u.from) % 3.6, fast = s > 2.3 ? 1 : 0; if (s > 1.7 && s - DT <= 1.7) this.emit('siren', x, u.y0); if (fast && !u.fast) this.emit('surge', x, u.y0); u.fast = fast; u.warn = s > 1.7;
        if (x < u.x0 + u.w) this.drag(fast ? -4.8 : -1.4); if (x < u.x0 + 4.6) grab('shredder');
        for (const q of this.bins) if (!q.free) { if (Math.abs(x - q.x) < 1.6 && Math.abs(y - q.y) < 2.4) q.cut += DT; else q.cut = Math.max(0, q.cut - DT * .5); if (q.cut > .5) { q.free = t; this.emit('freed', q.x, q.y, { left: this.bins.filter(b => !b.free).length }); } }
        if (this.bins.every(b => b.free)) { u.off = t; u.fast = u.warn = 0; u.wall.setActive(false); this.emit('jam', u.x0 + 3, u.y0 + 2); }
      } else if (u.k === 'head') {
        if (!u.met) continue; if (u.met === t) u.x = u.px = x - 8; u.px = u.x; if (caught(u)) pose(u);
        const n = u.gates.filter(q => q.open).length, G = u.gates[n], near = G && G.x - x < 9.5; let still = t - u.froze < 1.7;
        if (u.done) { u.spot += Math.max(-22 * DT, Math.min(22 * DT, u.x - u.spot)); u.seen = 0; if (Math.abs(u.spot - u.x) < u.r) u.froze = t; still = true; }
        else {
          if (u.spot === null) { if (near && t > u.next) { u.spot = G.x + 9; u.wait = n === 1 ? .7 : 0; this.emit('sweep', u.spot, u.y0); } }
          else {
            if (u.wait > 0 && u.spot - x < 5) u.wait -= DT; else u.spot -= [7, 7, 11][n % 3] * DT;
            if (Math.abs(u.spot - u.x) < u.r + .4) { pose(u); still = true; } lit(u, under(u)); if (u.spot < u.x - 4) { u.spot = null; u.next = t + 1.9; }
          }
          const gap = x - u.x; u.v = still ? 0 : Math.min(u.v + 60 * DT, near ? (gap > 7 ? 7 : 1.6) : Math.max(5.2, v.x + Math.max(.5, Math.min(24, 2.4 * (gap - 4.4))))); u.x += u.v * DT;
          if (still && G && x > G.x - 2.2) { G.open = t; G.b.setActive(false); u.next = t + 1; if (n === u.gates.length - 1) { u.done = t; u.spot ??= u.x + 12; this.emit('rise', G.x, u.y0); } else this.emit('freed', G.x, u.y0, { left: u.gates.length - n - 1 }); }
          pounce(u, still, 1.5, 5);
        }
      } else if (u.k === 'chief') {
        if (!u.met) continue; if (caught(u)) pose(u);
        if (u.grab) { // down in the vents only a guard at a hatch slows it. Something else is waiting for it at the end.
          if (u.met === t) u.x = u.px = x - 8; u.px = u.x; if (u.done) continue;
          if (x > u.x0 + u.w - 2 && u.x > u.x0 + u.w - 9 || x > u.x0 + u.w + 6) { u.x = Math.max(u.x, u.x0 + u.w - 9); u.px = u.x; u.done = t; this.emit('ambushed', u.x, u.y0); continue; }
          const still = t - u.froze < .6; u.v = still || t - u.met < .4 ? 0 : Math.max(u.pace, x - u.x > 9 ? v.x : 0); u.x += u.v * DT; pounce(u, still, 1.3, 3.4); continue;
        } if (u.met === t) { u.x = u.px = x - 7; u.next = t + 1.1; } u.px = u.x;
        if (!u.done && x > u.x0 + u.w) { u.done = t; if (u.spot === null) u.spot = u.x + 16; this.emit('sold', u.x, u.y0); }
        if (u.done) { u.spot += Math.max(-22 * DT, Math.min(22 * DT, u.x - u.spot)); u.seen = 0; if (Math.abs(u.spot - u.x) < u.r) u.froze = t; } // the light finds it at last, and stays
        else if (u.spot === null) { if (t > u.next) { u.spot = x + 17; u.n++; u.wait = u.n % 2 ? 0 : .5; this.emit('sweep', u.spot, u.y0); } }
        else {
          if (u.wait > 0 && u.spot - x < 6) { u.wait -= DT; u.spot += v.x * DT; } else u.spot -= (u.n % 2 ? 6 : 9) * DT; // every other sweep hangs back a moment first
          if (Math.abs(u.spot - u.x) < u.r + .3) pose(u);
          lit(u, under(u)); if (u.spot < u.x - 4) { u.spot = null; u.next = t + 1.5; }
        }
        const still = t - u.froze < 1, want = still || t - u.met < .3 ? 0 : Math.max(6, v.x + Math.max(.8, Math.min(24, 2.6 * (x - u.x - 3.4)))); u.v = still ? 0 : Math.min(want, u.v + 70 * DT); if (!u.done || Math.abs(u.spot - u.x) > 2) u.x = Math.min(u.x + u.v * DT, u.x0 + u.w + 2);
        if (!u.done) pounce(u, still, 1.3, 3.4);
      } else if (u.k === 'stamp') {
        if (!inside) { u.look = 0; continue; } if (!u.from) u.from = t;
        const [wait, real] = u.beats[u.n % u.beats.length], s = t - u.from - wait; // eyes: 0 down, 1 about to look, 2 looking
        const was = u.look; u.look = s < 0 ? 0 : s < 1.1 ? 1 : real && s < 1.9 ? 2 : 0; if (u.look !== was && u.look) this.emit(u.look > 1 ? 'look' : 'glance', x, u.y0);
        if (u.look === 2 && s > 1.18 && t - u.t0 > 1.4 && Math.abs(v.x) > 2.4 && this.dodge <= 0) { u.t0 = t; u.x = x + v.x * .22; this.emit('reject', u.x, u.y0); }
        if (s > (real ? 1.9 : 1.1)) { u.n++; u.from = t; }
      } else if (u.k === 'sealer') {
        if (u.off || !u.met) continue; const n = this.plugs.filter(p => p.got).length, quick = 1 - .15 * n, s = t - u.at, go = m => { u.mode = m; u.at = t; };
        const to = (sp, q) => { u.x += Math.max(-sp * DT, Math.min(sp * DT, keep(q) - u.x)); };
        if (u.mode === 'hunt') { to(6.3, x + v.x * .35); if (s > 1.3 * quick) { go('suck'); this.emit('suck', u.x, u.y0); } }
        else if (u.mode === 'suck') {
          to(3 + n, x); const d = u.x - x, near = Math.max(0, 1 - Math.abs(d) / 9); if (inside) this.shoved = t; if (inside) for (const q of this.connected) q.applyForce(V(Math.max(-1, Math.min(1, d)) * (near && 3 + 6 * near) * q.getMass(), (Math.abs(d) < 1.6 ? 9 : 0) * q.getMass()), q.getWorldCenter(), true);
          if (s > 1.1 * quick) { go('slam'); u.t0 = t; this.emit('aim', u.x, u.y0); }
        } else { if (s >= .74 && s < .74 + DT) this.emit('seal', u.x, u.y0); if (s > 1.6) go('hunt'); }
        const p = this.plugs[n]; // one at a time, in order
        if (p && Math.hypot(x - p.x, y - p.y) < 1.25) { p.got = t; this.emit('plug', p.x, p.y, { left: 2 - n }); }
        if (this.plugs.every(p => p.got)) { u.off = t; u.wall.setActive(false); this.emit('beaten', u.x, u.y0 + 5); }
      }
    }
  }
  add_spool(i) { this.latent.push(i); }
  add_spring(i) { this.springs.push({ x: i.x, y: i.y, vy: i.vy, hit: 9 }); }
  add_boost(i) { this.boosts.push({ x: i.x, y: i.y, w: i.w }); }
  add_blocks(i) {
    for (let r = 0; r < i.n; r++) { const b = this.body('dynamic', i.x + (r % 2 ? .06 : -.04), i.y + .36 + r * .72, 0, { k: 'block', c: r }); b.createFixture({ shape: new pl.Box(.35, .35), density: .35, friction: .5 }); this.props.push(b); }
  }
  add_bridge(i) {
    const n = Math.round(i.w / 1), w = i.w / n, planks = [];
    for (let j = 0; j < n; j++) {
      const b = this.body('dynamic', i.x + (j + .5) * w, i.y - .1, 0, { k: 'plank', w, j, cr: i.crumble, js: [] }); b.createFixture({ shape: new pl.Box(w / 2 + .02, .1), density: 7, friction: .9 }); this.props.push(b); planks.push(b);
    }
    this.bridges.push({ i, planks }); this.lace(i, planks);
  }
  lace(i, planks) {
    const w = i.w / planks.length; let prev = this.ground;
    planks.forEach((b, j) => {
      const jt = this.w.createJoint(new pl.RevoluteJoint({ enableLimit: true, lowerAngle: -.16, upperAngle: .16 }, prev, b, V(i.x + j * w, i.y - .1))); b.u.js.push(jt); prev.u.js?.push(jt); prev = b;
    });
    prev.u.js.push(this.w.createJoint(new pl.RevoluteJoint({}, prev, this.ground, V(i.x + i.w, i.y - .1))));
  }
  // Put crumbled bridges back once nobody has touched them for a while, unless the rider is in the way.
  mend() {
    for (const u of this.watches) if (u.tossed && this.t - u.tossed > this.regrow && Math.abs(this.ch.getPosition().x - u.x) > 9) u.tossed = 0; // back on his feet
    for (const { i, planks } of this.bridges) {
      const last = Math.max(...planks.map(b => b.u.hit || 0)); if (!i.crumble || !last || this.t - last < this.regrow) continue;
      if (this.connected.some(b => { const p = b.getPosition(); return p.x > i.x - .1 && p.x < i.x + i.w + .1 && Math.abs(p.y - i.y) < .36; })) continue;
      for (const b of planks) { for (const j of b.u.js) if (!j.gone) { j.gone = true; this.w.destroyJoint(j); } b.u.js = []; }
      planks.forEach((b, j) => { b.px = i.x + (j + .5) * i.w / planks.length; b.py = i.y - .1; b.pa = 0; b.setTransform(V(b.px, b.py), 0); b.setLinearVelocity(V(0, 0)); b.setAngularVelocity(0); b.setAwake(true); b.u.hit = 0; b.u.grown = this.t; });
      this.lace(i, planks); this.emit('regrow', i.x + i.w / 2, i.y);
    }
    for (const b of this.shelves) {
      const u = b.u; if (u.k !== 'tile' && u.k !== 'lid' && u.k !== 'slip' || !u.hit || this.t - u.hit < this.regrow) continue;
      if (this.connected.some(q => { const p = q.getPosition(); return Math.abs(p.x - u.x0) < u.w / 2 + .5 + (u.hole || 0) && Math.abs(p.y - u.y0) < .8; })) continue;
      u.hit = 0; u.stood = 0; u.grown = this.t; b.setTransform(V(u.x0, u.y0), 0); b.setLinearVelocity(V(0, 0)); b.px = u.x0; b.py = u.y0; b.pa = 0; this.emit('regrow', u.x0, u.y0);
    }
  }

  /* ---------- Behind the wall ---------- */
  // Through the loose seam. The level is put aside just as it is, and the belt takes its place until the toy comes out.
  slipIn() {
    const q = this.L.seam, L = this.L; this.unhook(); this.front = { L, chaser: this.chaser }; this.found = this.t; this.chaser = null;
    for (const k of PLACES) { this.front[k] = this[k]; this[k] = []; }
    for (const b of [...this.front.movers, ...this.front.bolts, ...this.front.drops]) { b.setLinearVelocity(V(0, 0)); b.setAngularVelocity(0); }
    this.L = Object.assign(Object.create(L), { chains: q.chains, top: q.top, items: q.items, rail: undefined, look: 'lining', dark: false, slick: 0, home: undefined });
    const g = this.body('static', 0, 0, 0, { k: 'ground' }); for (const c of q.chains) g.createFixture({ shape: new pl.Chain(c.map(p => V(p[0], p[1]))), friction: .95 });
    const was = this.ground; this.ground = g; this.front.ground = was; for (const i of q.items) this['add_' + i.type](i);
    for (const b of this.traps) if (HAZARDS[b.u.k]) this.filter(b, 0, b.u.k === 'pins' ? SPIKES : HAZ, 0xffff);
    this.shift(L, 'seam');
  }
  slipOut() {
    const f = this.front, L = this.L; this.unhook(); for (const b of this.movers) b.setLinearVelocity(V(0, 0)); this.front = null; this.out = this.t; this.zip = -9; // solid floor again: the feet grip at once
   
    for (const k of PLACES) this[k] = f[k]; this.L = f.L; this.ground = f.ground; this.chaser = f.chaser; this.shift(L, 'unseam');
    if (this.chaser) Object.assign(this.chaser.u, { px: undefined, pace: 0 });
    for (const b of this.movers) { const [x, y, a] = b.f(this.t); b.setTransform(V(x, y), a || 0); b.px = x; b.py = y; b.pa = a || 0; }
  }
  // From one floor to the other, as high above it as before
  shift(from, type) {
    const { x, y } = (this.attached ? this.ch : this.parts.torso).getPosition(), dy = groundAt(this.L.top, x) - groundAt(from.top, x);
    for (const b of this.connected) { const p = b.getPosition(); b.setTransform(V(p.x, p.y + dy), b.getAngle()); b.py += dy; }
    this.emit(type, x, y + dy, { dy });
  }
  // The belt carries whatever stands on it, on top of its own running. It ends just before the way out, where the toy drops back to its own pace, so there is time to see what comes next.
  haul(drive, pace, ground) {
    const v = this.ch.getLinearVelocity().x; this.zip = this.shoved = this.t; if (!ground) return;
    const off = this.ch.getPosition().x > this.L.seam.to - 4.5; if (off && v < pace) return;
    const a = off ? Math.max(-14, (pace - v) * 9) : Math.max(-20, Math.min(20, (BELT + drive * pace - v) * 9)); for (const b of this.connected) b.applyForce(V(a * b.getMass(), 0), b.getWorldCenter(), true);
  }

  /* ---------- Hot dye and loose threads ---------- */
  soak(front) {
    for (const d of this.dyes) {
      if (d.leap && this.state === 'play' && front > d.x - d.reach && front < d.x + d.w && this.t - d.t0 > 2.6) { d.t0 = this.t; this.emit('surge', d.x + d.w / 2, d.y); }
      const top = this.dyeTop(d), wet = b => { const p = b.getPosition(); return p.x > d.x && p.x < d.x + d.w && p.y < top - .05 && p.y > d.y - 12; };
      if (this.state === 'play') { const b = this.connected.find(b => this.own(b) && wet(b)); if (b) { const p = b.getPosition(); this.killer = 'dye'; this.emit('dyed', p.x, top); this.die('dye'); } }
      if (this.state === 'dead') for (const b of [...this.all]) if (wet(b)) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(v.x * .9, this.melted >= 0 ? v.y + (-.55 - v.y) * .25 : v.y * .86)); } // dye is thick, so things sink slowly
    }
    for (const q of this.pipes) {
      if (Math.abs(front - q.x) > 26) continue;
      if (q.per) { const n = Math.floor((this.t + q.ph) / q.per); if (q.n !== undefined && n !== q.n) this.drip(q); q.n = n; }
      if (q.reach && this.state === 'play' && Math.abs(front - q.x + 1) < q.reach && this.t - q.t0 > 2.4) { q.t0 = q.next = this.t; q.left = 3; this.emit('ambush', q.x, q.y); }
      if (q.left && this.t >= q.next) { q.left--; q.next += .16; this.drip(q); }
    }
    this.drops = this.drops.filter(b => {
      const s = this.t - b.u.t0, y = b.u.from - 7 * s * s, p = b.getPosition(), q = this.open && this.ch.getPosition(), top = q && q.y + BROLLY - .1; if (q && Math.abs(q.x - p.x) < 1.15 && p.y > top - .4 && y <= top) { this.emit('plip', p.x, top); this.w.destroyBody(b); return false; } // runs off the parasol
      if (y > b.u.floor && !b.u.spent) { b.setLinearVelocity(V(0, (y - p.y) / DT)); return true; }
      this.emit('plip', b.u.x, b.u.floor); this.w.destroyBody(b); return false;
    });
  }
  drip(q) {
    const y = q.y + q.top - .3, b = this.body('kinematic', q.x, y, 0, { k: 'drip', x: q.x, from: y, floor: q.y, t0: this.t });
    b.createFixture({ shape: new pl.Circle(V(0, -.05), .24), isSensor: true }); this.filter(b, 0, HAZ, 0xffff); b.px = q.x; b.py = y; b.pa = 0; this.drops.push(b);
  }
  sway() {
    this.hangCool -= DT; const ch = this.ch, p = ch.getPosition();
    for (const r of this.ropes) {
      if (r.gone) { if (this.regrow && this.t - r.gone > this.regrow) { r.gone = 0; r.a = r.w = 0; r.grown = this.t; this.emit('regrow', r.x, r.y - r.len); } continue; }
      if (this.hang?.r === r) { if (r.tail) this.hang.j.setMaxLength(Math.max(r.len * .78, this.hang.len -= 2.4 * DT)); const a = Math.atan2(p.x - r.x, r.y - p.y); r.w = (a - r.a) / DT; r.a = a; if (r.fray && this.t - this.hang.t > r.fray) { r.gone = this.t; this.unhook(); if (!r.tail) this.emit('fray', p.x, p.y + 1.6); } continue; }
      const s = this.t * r.sp + r.ph; r.w += ((r.amp * Math.sin(s) - r.a) * 6 - (r.w - r.amp * r.sp * Math.cos(s)) * 2.2) * DT; r.a += r.w * DT;
    }
    if (this.hang || !this.attached || this.state !== 'play' || this.grounded || this.air < .08 || this.hangCool > 0 || this.input.duck) return;
    for (const r of this.ropes) {
      if (r.gone || Math.abs(r.x - p.x) > r.len + 2) continue;
      const dx = Math.sin(r.a), dy = -Math.cos(r.a), hx = p.x - r.x, hy = p.y + .75 - r.y, s = Math.max(r.len * .5, Math.min(r.len, hx * dx + hy * dy));
      const far = Math.hypot(hx - dx * s, hy - dy * s), missing = r.closing && far > r.near && far < 1.6 && ch.getLinearVelocity().y < 0; r.closing = far < r.near; r.near = far;
      if (far > .85 && !missing) continue; // about to fall past it: the toy stretches out and just gets hold of it
      this.hook(r); this.emit('catch', p.x, p.y + 1.6); return;
    }
  }
  // Take hold of a thread, or of the rail by the tail. The catch turns a fall into a swing, without a jerk.
  hook(r) {
    const ch = this.ch, c = ch.getWorldCenter(), l = Math.hypot(c.x - r.x, c.y - r.y), ux = (r.y - c.y) / l, uy = (c.x - r.x) / l, v = ch.getLinearVelocity(), along = v.x * ux + v.y * uy, k = Math.sign(along) * Math.min(this.brisk(r), Math.abs(along) + .5 * (v.length() - Math.abs(along)));
    for (const b of this.connected) b.setLinearVelocity(V(ux * k, uy * k));
    this.hang = { r, t: this.t, len: l, j: this.w.createJoint(new pl.RopeJoint({ maxLength: l, localAnchorA: V(r.x, r.y), localAnchorB: V(...COM), collideConnected: true }, this.ground, ch)) };
    this.rise = false; this.want = 0;
  }
  brisk(r) { return Math.sqrt((this.L.g || G) * r.len * 1.6); } // as fast as a thread will swing
  unhook() { if (!this.hang) return; const { r, j } = this.hang; this.w.destroyJoint(j); this.hang = null; if (r.tail) this.ropes = this.ropes.filter(q => q !== r); this.hangCool = .4; for (const r of this.ropes) { r.near = undefined; r.closing = false; } }

  /* ---------- The toy ---------- */
  buildToy() {
    const R = this.R, oy = SOLES[0][2] + .03, filterGroupIndex = -1, ch = this.ch = this.body('dynamic', 0, oy, 0, { k: 'core' }, { angularDamping: 1.2 });
    ch.createFixture({ shape: new pl.Polygon([V(-.15, .02), V(.15, .02), V(.12, .32), V(-.12, .32)]), density: 1, friction: .2, restitution: .1, filterGroupIndex });
    ch.setMassData({ mass: R.mass, center: V(...COM), I: R.mass * (.42 + COM[1] ** 2) });
    this.soles = SOLES.map(([x, y, r], i) => {
      const b = this.body('dynamic', x, oy + y, 0, { k: 'sole', r, leg: 'BF'[i] });
      b.createFixture({ shape: new pl.Circle(V(0, 0), r), density: .55 / (Math.PI * r * r), friction: 1.5, restitution: .08, filterGroupIndex });
      b.j = this.w.createJoint(new pl.WheelJoint({ frequencyHz: 7, dampingRatio: .75, enableMotor: true, motorSpeed: 0, maxMotorTorque: 0 }, ch, b, b.getPosition(), V(0, 1)));
      return b;
    });

    const parts = this.parts = {}, hp = { head: 100, torso: 130, ua: 75, la: 60, ul: 85, ll: 70 };
    const part = (id, kind, x, y, a, shape, mass) => {
      const b = this.body('dynamic', x, y, a, { k: 'part', id, kind, hp: hp[kind], on: true }, { angularDamping: .6 });
      b.createFixture({ shape, density: 1, friction: .55, restitution: .15, filterGroupIndex });
      b.setMassData({ mass, center: V(0, 0), I: Math.max(b.getInertia() / b.getMass() * mass, .004) });
      return parts[id] = b;
    };
    const joint = (a, b, p, lo, hi, tq) => b.j = this.w.createJoint(new pl.RevoluteJoint({ enableLimit: true, lowerAngle: lo, upperAngle: hi, referenceAngle: 0, enableMotor: true, motorSpeed: 0, maxMotorTorque: tq }, a, b, p));
    const hx = HIP[0], hy = oy + HIP[1], la = -LEAN;
    const up = d => { const [x, y] = rot(0, d, la); return [hx + x, hy + y]; };
    const T = part('torso', 'torso', ...up(.28), la, new pl.Box(.17, .3), 1.1);
    const H = part('head', 'head', ...up(.84), la * .3, new pl.Circle(V(0, 0), .27), .55);
    joint(T, H, V(...up(.6)), -.6, .6, .8);
    const limb = (side, up1, lo1, from, to, l1, l2, sgn, lim1, lim2, m1, m2, w) => {
      const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .005), th = Math.atan2(dy, dx) + Math.PI / 2;
      const al = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), a1 = th + sgn * al;
      const [kx, ky] = rot(0, -l1, a1), k = [from[0] + kx, from[1] + ky], a2 = Math.atan2(to[1] - k[1], to[0] - k[0]) + Math.PI / 2;
      const A = part(up1 + side, up1, (from[0] + k[0]) / 2, (from[1] + k[1]) / 2, a1, new pl.Box(w, l1 / 2), m1);
      const [ex, ey] = rot(0, -l2, a2), end = [k[0] + ex, k[1] + ey];
      const B = part(lo1 + side, lo1, (k[0] + end[0]) / 2, (k[1] + end[1]) / 2, a2, new pl.Box(w, l2 / 2), m2);
      joint(T, A, V(...from), ...lim1, .25); joint(A, B, V(...k), ...lim2, .18);
      return [B, end];
    };
    this.grips = [];
    ['F', 'B'].forEach(s => {
      limb(s, 'ua', 'la', up(.5), [hx + .3, hy + .2], LEN.ua, LEN.la, -1, [-1.2, 3], [-.05, 3.05], .16, .14, .075); // arms hang free and swing by themselves
      const [leg, foot] = limb(s, 'ul', 'll', up(.02), [s === 'F' ? .06 : -.06, oy + FOOT], LEN.ul, LEN.ll, 1, [-.7, 2.5], [-2.6, .05], .26, .22, .09);
      this.grips.push(this.w.createJoint(new pl.RevoluteJoint({}, ch, leg, V(...foot))));
      for (const k of ['ul', 'll']) parts[k + s].getFixtureList().setFriction(0); // the soles do the walking
    });
    this.seat = this.w.createJoint(new pl.WeldJoint({ frequencyHz: 11, dampingRatio: .9 }, ch, T, V(hx, hy)));
    this.all = [ch, ...this.soles, ...Object.values(parts)];
  }
  // Turning round. Everything above the soles is mirrored in one go: where it is, how it moves, and which way its joints bend.
  // So a toy facing left (dir is -1) runs, jumps, ducks and uses its power exactly as it does facing right. draw.js softens the turn.
  face(dir) {
    if (dir === this.dir || !this.attached || this.hang) return;
    const ch = this.ch, o = ch.getPosition(), a = ch.getAngle(), c = Math.cos(2 * a), s = Math.sin(2 * a), v = ch.getLinearVelocity(), w = ch.getAngularVelocity(), mine = Object.values(this.parts).filter(b => b.u.on);
    const flip = (x, y) => [-c * x - s * y, c * y - s * x]; // across the line up through the core
    // No room on that side, say with a folded back right up against a step: stay like this until there is
    for (const b of mine) {
      if (b.u.kind[1] === 'l') continue; const p = b.getPosition(), [x, y] = flip(p.x - o.x, p.y - o.y), top = Math.max(y, .3), r = { head: .27, torso: .2 }[b.u.kind] || .1; let wall = groundAt(this.L.top, o.x + x) + r > o.y + y;
      this.w.rayCast(V(o.x, o.y + top), V(o.x + x + dir * (r + .05), o.y + top), f => { const q = f.getBody(); if (f.isSensor() || !q.isActive() || this.all.includes(q) || HAZARDS[q.u.k]) return -1; wall = true; return 0; });
      if (wall) return;
    }
    this.dir = dir; this.spun = this.t;
    for (const b of mine) {
      const p = b.getPosition(), q = b.getLinearVelocity(), [x, y] = flip(p.x - o.x, p.y - o.y), [vx, vy] = flip(q.x - v.x, q.y - v.y), turn = b.getAngularVelocity();
      b.setTransform(V(o.x + x, o.y + y), 2 * a - b.getAngle()); b.setLinearVelocity(V(v.x + vx, v.y + vy)); b.setAngularVelocity(2 * w - turn); [b.px, b.py, b.pa] = [o.x + x, o.y + y, b.getAngle()];
    }
    for (const j of [...mine.map(b => b.j), ...this.grips, this.seat]) if (j) {
      j.m_localAnchorA.x *= -1; j.m_localAnchorB.x *= -1; j.m_impulse.x *= -1; if (j === this.seat) { j.m_impulse.z *= -1; continue; }
      j.m_impulse.z *= -1; j.m_motorImpulse *= -1; j.m_referenceAngle *= -1; if (j.isLimitEnabled()) j.setLimits(-j.getUpperLimit(), -j.getLowerLimit());
    }
    for (const h of this.threads) if (mine.includes(h.a)) h.p.x *= -1;
    for (const b of this.soles) b.u.leg = b.u.leg === 'F' ? 'B' : 'F';
  }
  // Ducking: the hips drop, the back folds and the knees follow.
  // Quick taps: even the shortest goes all the way down (DIP), and changes closer together than QUICK fold faster on a slightly stiffer seat, so the body keeps up instead of hanging halfway.
  crouch(on) {
    if (on && !this.ducked) this.dip = DIP; this.ducked = !!on; if (this.input.jump) this.dip = 0;
    on = !!on || this.dip > 0; this.dip -= DT; this.since += DT;
    if (on !== this.low) { this.low = on; this.brisker = this.since < QUICK; this.since = 0; }
    if (this.since > .2) this.brisker = false;
    if (this.seat) this.seat.m_frequencyHz = this.brisker ? 13 : 11;
    this.fold = Math.max(0, Math.min(1, (this.fold || 0) + (on ? 1 : -1) * DT / (this.brisker ? .05 : .07)));
    if (this.seat) { this.seat.m_referenceAngle = this.dir * (-LEAN - (FOLD - LEAN) * this.fold - .4 * (this.belly || 0)); this.seat.m_localAnchorA.y = HIP[1] - SQUAT * this.fold - .1 * (this.belly || 0); }
  }
  // Arms are stuffed and boneless: hardly any elbow, and too weak to keep up, so they flap along behind every bounce. They fly up in the air and tuck in for a duck.
  swing(ground) {
    const go = Math.min(1, Math.abs(this.ch.getLinearVelocity().x) / 5), f = this.beat || 0;
    for (const s of ['F', 'B']) {
      const k = s === 'F' ? 1 : -1, [ua, la, tq] = this.fold > .5 ? [.9 + .2 * k, 1.5, 2.4] : this.jet ? [1.3, .9, 2.4] : !ground ? [1.95 - .45 * k, .3, 2] : [.15 + go * (.35 - Math.cos(f) * k * 1.15 + .35 * Math.abs(Math.cos(f))), .15 + .2 * go, 1.3];
      for (const [b, to, t] of [[this.parts['ua' + s], ua, tq], [this.parts['la' + s], la, tq * .4]]) if (b.u.on && b.j) { b.j.setMotorSpeed(Math.max(-14, Math.min(14, (to * this.dir - b.j.getJointAngle()) * 14))); b.j.setMaxMotorTorque(t); }
    }
  }
  get connected() { return (this.attached ? this.all : Object.values(this.parts)).filter(b => this.own(b)); }
  // A limb that has come off can roll, burn or be crushed anywhere without that touching the toy.
  own(b) { return b.u.k !== 'part' || b.u.on; }
  legs() { return ['F', 'B'].filter(s => this.parts['ul' + s].u.on && this.parts['ll' + s].u.on).length; }
  alive() { return this.state === 'play'; }
  limbs() { return ['uaF', 'uaB', 'ulF', 'ulB'].filter(k => this.parts[k].u.on && this.parts[k.replace('u', 'l').replace('ll', 'll')].u.on).length; }

  // Knocked off its feet. What is left can only flop and wriggle.
  letGo(why) {
    if (!this.attached || this.whole) return;
    this.unhook(); this.attached = false; this.offT = this.t;
    for (const j of [...this.grips, this.seat]) if (j) this.w.destroyJoint(j);
    this.grips = []; for (const b of [this.ch, ...this.soles]) b.setActive(false); // off its feet: from here on there is only the rag doll
    for (const { u, j } of Object.values(this.parts)) if (j && u.kind !== 'head') { j.setMotorSpeed(0); j.setMaxMotorTorque({ ua: .25, la: .18, ul: .25, ll: .18 }[u.kind]); }
    for (const k of ['ulF', 'ulB', 'llF', 'llB']) this.parts[k].getFixtureList().setFriction(.55);
    const p = this.parts.torso.getPosition(); this.emit('thrown', p.x, p.y, { why });
  }
  sever(b) {
    const u = b.u; if (!u.on || !b.j || this.whole) return;
    const p = b.getWorldPoint(V(0, u.kind === 'head' ? -.24 : .18));
    this.threads.push({ a: b.j.getBodyA(), b, p: b.j.getLocalAnchorA().clone(), q: b.j.getLocalAnchorB().clone(), t: this.t, snap: 0 });
    this.w.destroyJoint(b.j); b.j = null; u.on = false; u.side = this.dir; u.torn = true; u.tornT = this.t;
    const kid = { ua: 'la', ul: 'll' }[u.kind], side = u.id.slice(-1); if (kid) { const q = this.parts[kid + side].u; q.on = false; q.side = this.dir; }
    const grip = u.id[1] === 'l' && this.grips['FB'.indexOf(side)]; if (grip) { this.w.destroyJoint(grip); this.grips['FB'.indexOf(side)] = null; for (const q of [this.parts['ul' + side], this.parts['ll' + side]]) if (!q.u.on) { q.getFixtureList().setFriction(.55); for (let c = q.getContactList(); c; c = c.next) c.contact.resetFriction(); } } // a torn leg stays behind instead of being dragged along
    b.applyAngularImpulse(Math.sin(this.t * 91) * .06);
    this.emit('rip', p.x, p.y, { part: u.kind, dyed: u.dyed });
    if (u.kind === 'head') this.die('head'); else if (!this.legs() && this.state === 'play') this.letGo('legs');
  }
  hurt(b, d, why) {
    const u = b.u; if (u.hp <= 0 || this.whole) return;
    u.hp -= d; const p = b.getPosition();
    if (d > 6) this.emit('ouch', p.x, p.y, { d });
    if (u.hp > 0) return;
    if (u.kind === 'torso') { u.burst = true; this.emit('burst', p.x, p.y); this.die('torso'); } else this.sever(b);
  }
  die(why) { if (this.state !== 'play') return; if (why === 'caught') return this.seize(); if (why === 'dye') return this.melt(); const riding = this.attached || this.t - this.offT < .4; this.letGo(); this.state = 'dead'; if (why !== 'fell') this.wreck(why, riding); this.why = why; this.endT = this.t; const p = this.parts.torso.getPosition(); this.emit('dead', p.x, p.y, { why }); }
  // Caught by the light. Nothing breaks: a claw comes down, takes hold of the toy and carries it back into the factory. The try is over the moment the light has you.
  seize() {
    this.unhook(); this.state = 'dead'; this.why = 'caught'; this.endT = this.t; this.dodge = 0; const p = this.parts.torso.getPosition(), q = (this.attached ? this.ch : this.parts.torso).getPosition(); this.spot = { x: q.x, y: q.y }; this.emit('dead', p.x, p.y, { why: 'caught' });
  }
  // Hot dye doesn't break a toy, it eats it. Nothing comes apart: toys dissolve where they are (draw.js), sinking a little if they are in a pool.
  melt() {
    this.unhook(); this.state = 'dead'; this.why = 'dye'; this.endT = this.t; this.dodge = 0; const p = this.parts.torso.getPosition(); this.emit('dead', p.x, p.y, { why: 'dye' });
  }
  get melted() { return this.why === 'dye' ? this.t - this.endT : -1; } // seconds since the dye got you, or -1
  get whole() { return this.why === 'caught' || this.why === 'dye'; } // these ends leave the toy in one piece
  get nabbed() { return this.why === 'caught' ? this.t - this.endT : -1; } // seconds since the light caught you, or -1
  hoist() { // in a race you are running again in under a second, so there the claw pulls straight up
    const s = this.nabbed, list = this.connected, hang = this.regrow ? GRAB : HANG; if (s < GRAB) { for (const b of list) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(v.x * .8, Math.min(v.y, 1))); } return; }
    if (s - DT < GRAB) { const p = this.parts.torso.getPosition(); this.emit('clamp', p.x, p.y); }
    const up = s > GONE ? 0 : s < hang ? Math.min(.6, (s - GRAB) * 2.4) : Math.min(12, .6 + (s - hang) * (this.regrow ? 26 : 14)), sway = Math.sin((s - GRAB) * 5) * .35 * Math.exp(-(s - GRAB) * 1.6), firm = [this.attached && this.ch, this.parts.torso, this.parts.head];
    for (const b of list) { this.filter(b, -1, 1, 0); const v = b.getLinearVelocity(), k = firm.includes(b) ? 1 : .4; b.setLinearVelocity(V(v.x + (sway - v.x) * k, v.y + (up - v.y) * k)); b.setAngularVelocity(b.getAngularVelocity() * .9); }
  }
  // The crash itself. The try is already over, so none of this changes how a level plays.
  // Everything keeps the speed it had just before the hit and bursts in the same instant.
  wreck(why, riding) {
    const now = (riding ? this.ch : this.parts.torso).getLinearVelocity(), vx = now.x * .45 + this.rush.x * .5, vy = Math.max(-3, Math.min(6, now.y * .5 + this.rush.y * .3)), pace = Math.min(1, Math.hypot(vx, vy) / 9), d = this.dir;
    const mid = this.parts.torso.getPosition().clone(), roll = -(3 + 4 * pace) * d;
    // The rider leaves in one tumbling arc, turning around the chest, so the seams between the parts aren't yanked
    if (riding) for (const b of Object.values(this.parts)) { const p = b.getPosition(); b.setLinearVelocity(V(vx + (1.2 + pace * 1.6) * d - roll * (p.y - mid.y), vy + 3.6 + pace * 1.4 + roll * (p.x - mid.x))); b.setAngularVelocity(roll); }
    const head = this.parts.head; if (head.u.torn) { head.setLinearVelocity(V(vx * .7 - .8 * d, vy + 6)); head.setAngularVelocity(7 * d); }
    // Burst seams follow each other within a tenth of a second
    this.rips = (why === 'torso' ? ['uaF', 'ulB', 'head'] : ['uaB', 'llF']).map((k, i) => [this.t + .02 + i * .04, k]);
  }
  // Threads hold a torn part for a moment, stretch, then give way.
  tug() {
    if (this.rips) this.rips = this.rips.filter(([t, k]) => { if (this.t < t) return true; const b = this.parts[k]; if (b.j) { this.sever(b); const v = b.getLinearVelocity(), s = k.endsWith('F') ? 1 : -1; b.setLinearVelocity(V(v.x + s * 2.6, v.y + 2.4)); } return false; });
    if (this.state === 'dead') for (const b of [...this.all]) { const v = b.getLinearVelocity(), s = v.length(); if (s > 20) b.setLinearVelocity(V(v.x * 20 / s, v.y * 20 / s)); } // nothing shoots off faster than the eye can follow
    for (const h of this.threads) {
      if (h.snap) continue; const p = h.a.getWorldPoint(h.p), q = h.b.getWorldPoint(h.q), dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
      if (d > 1.3 || this.t - h.t > (this.state === 'dead' ? .35 : .8)) { h.snap = this.t; continue; }
      if (this.state === 'dead') { const m = h.b.getMass(); h.b.applyForce(V(dx * 14 * m, dy * 14 * m), q, true); }
    }
    this.threads = this.threads.filter(h => !h.snap || this.t - h.snap < .3);
  }
  save() { for (let b = this.w.getBodyList(); b; b = b.getNext()) { const p = b.getPosition(); b.px = p.x; b.py = p.y; b.pa = b.getAngle(); } }

  step() {
    this.save();
    const K = this.input, I = this.state !== 'play' ? {} : this.t < this.crossed ? { ...K, go: K.back, back: K.go } : K, R = this.R, dt = DT, ch = this.ch, T = this.parts.torso;
    this.t += dt; this.cool -= dt; this.springCool -= dt; this.wriggle -= dt;
    if (I.go || I.back || I.left || I.right || I.jump || I.duck) this.started = true;
    if (this.state === 'play' && this.started) this.time += dt;

    const play0 = this.state === 'play', front = (this.attached ? ch : T).getPosition().x;
    for (const { u } of this.movers) if (u.reach && this.state === 'play' && (u.late ? this.lag(u, front) : Math.abs(front - u.x0) < u.reach) && this.t - (u.t0 ?? -9) > u.reset) { u.t0 = this.t; this.emit('ambush', u.x0, u.y0); }
    for (const { u } of this.props) if (u.cr && u.hit && this.t - u.hit > .42 && u.js.length) { for (const j of u.js) if (!j.gone) { j.gone = true; this.w.destroyJoint(j); } u.js = []; this.emit('snap', u.x, u.y); }
    if (this.regrow) this.mend();
    if (play0) this.prank(front);
    if (play0) this.haunt();
    if (this.fled) { const k = Math.min(1, (this.t - this.fled) / .7); const S = this.L.spots, a = S[this.spot - 1]; this.flag = a + (S[this.spot] - a) * k * k * (3 - 2 * k); }
    for (const b of this.movers) { let [x, y, a] = b.f(this.t); const p = b.getPosition(); if (this.open) y = this.cover(b.u, x, y, p.y); b.setLinearVelocity(V((x - p.x) / dt, (y - p.y) / dt)); b.setAngularVelocity((a - b.getAngle()) / dt); }
    this.latent = this.latent.filter(i => {
      if (T.getPosition().x < i.x + 13 + i.at) return true;
      const b = this.body('dynamic', i.x, i.y, 0, { k: 'spool', r: i.r }); b.createFixture({ shape: new pl.Circle(V(0, 0), i.r), density: 1.1, friction: .8, restitution: .1 });
      b.setLinearVelocity(V(i.vx, 0)); b.px = i.x; b.py = i.y; b.pa = 0; this.props.push(b); this.emit('spool', i.x, i.y); return false;
    });

    // Toys keep their own balance, and lean a little into the ground ahead, in the air too.
    let lean = (I.left ? 1 : 0) - (I.right ? 1 : 0);
    if (!lean && this.attached) {
      const p = ch.getPosition(), top = this.L.top, gx = p.x + ch.getLinearVelocity().x * .2, s = p.y - groundAt(top, p.x) > 3 ? 0 : Math.atan2(groundAt(top, gx + .6) - groundAt(top, gx - .6), 1.2);
      const e = Math.max(-.5, Math.min(.5, this.hang ? this.hang.r.a * .6 : s * .4)) - ch.getAngle(); lean = Math.max(-1, Math.min(1, e * 1.6)); // in proportion, so it settles instead of twitching
    }
    if (I.go || I.back) this.face(I.go ? 1 : -1);
    // Dodge: slip behind the scenery for half a second. Blades and pins miss you.
    this.dodgeCool -= dt;
    if (I.dodge && !this.heldDodge && this.dodgeCool <= 0 && play0) {
      this.dodge = .5; this.dodgeCool = SLIP; for (const b of this.all) this.filter(b, -1, 1, 0xffff & ~(HAZ | SPIKES));
      if (this.attached) for (const b of this.connected) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(this.dir * Math.min(9.5, v.x * this.dir + 2.5), v.y)); }
      const p = T.getPosition(), q = ch.getPosition(), s = this.L.seam; this.emit('dodge', p.x, p.y);
      if (this.attached && !this.found && Math.abs(q.x - s.x) < SLIT && q.y > s.y - .5 && q.y < s.y + 1.3) this.slipIn();
    } else if (this.dodge > 0 && (this.dodge -= dt) <= 0) { this.slick = false; for (const b of this.all) this.filter(b, -1, 1, 0xffff); }
    this.heldDodge = I.dodge;
    for (const f of this.fans) if (f.per) { const on = this.blowing(f); if (on && f.was === false && front > f.x - 14 && front < f.x + f.w) this.emit('puff', f.x + f.w / 2, f.y); f.was = on; }
    for (const b of this.looms) { const on = (this.t + b.u.ph) % b.u.per < b.u.per * b.u.on; if (on !== b.isActive()) { b.setActive(on); const p = b.getPosition(); if (on && Math.abs(p.x - front) < 12) this.emit('ambush', p.x, p.y); } }
    { const p = (this.attached ? ch : T).getPosition(); for (const f of this.fans) if (this.blowing(f) && p.x > f.x && p.x < f.x + f.w && p.y > f.y - .5 && p.y < f.y + f.h) { if (f.ax) this.shoved = this.t; for (const b of this.connected) { const m = b.getMass(), up = f.ay > 0 && b.getLinearVelocity().y > (f.h < 9 ? 11 : 7) + (this.open ? 1.5 : 0) ? 0 : f.ay, sail = v => this.open ? v * (v > 0 ? 1.6 : .5) : v; b.applyForce(V(sail(f.ax) * m, sail(up) * m), b.getWorldCenter(), true); } } }
    this.shoot(front); this.soak(front); this.sway();
    const play = this.state === 'play';
    if (this.attached) {
      let ground = 0;
      const limp = this.legs() < 2, pace = R.speed * (limp ? HOBBLE : 1);
      const coast = this.dodge > 0 || this.t - (this.shoved ?? -9) < .05; // a dodge, wind, a belt or a boost still carries a toy that is standing still
      for (const w of this.soles) {
        for (let c = w.getContactList(); c; c = c.next) if (c.contact.isTouching()) { ground++; break; }
        const drive = I.go ? 1 : I.back ? -1 : 0, sp = w.getAngularVelocity(), want = -drive * pace / w.u.r;
        w.j.setMotorSpeed(drive ? want : 0);
        w.j.setMaxMotorTorque(drive ? ((drive > 0 ? sp < want : sp > want) ? (this.t - (this.zip ?? -9) < 1.5 ? .5 : R.torque * w.u.r) : R.torque * w.u.r * 1.65) : coast ? .12 : R.torque * HALT); // no key, no running: the feet plant, on a slope too
        if (drive * ch.getLinearVelocity().x < -1.5 && (drive < 0 || this.t - (this.spun ?? -9) < 1 && !coast)) { // still going the other way: dig in first
          w.j.setMotorSpeed(0); w.j.setMaxMotorTorque(R.torque); }
      }
      this.grounded = ground; { const v = ch.getLinearVelocity().x; this.beat = (this.pace = this.beat || 0) + v * stride(v) * dt; } // legs, arms and footsteps all keep this beat
      if (this.front) this.haul(I.go ? 1 : I.back ? -1 : 0, pace, ground);
      const w = ch.getAngularVelocity();
      if (lean) { const e = lean * SPIN - w; ch.applyTorque(Math.max(-34, Math.min(34, e * 14)), true); }
      else if (!ground) ch.applyTorque(-w * 2.2, true);
      this.jet = false; this.open = R.power === 'float' && I.jump && this.held && !I.duck && !this.hang && this.fuel > 0 && this.jetWait - dt < 0 && (this.open || !ground); if (R.power === 'soap') this.skid(ground); this.crouch(I.duck); this.jetWait = (this.jetWait || 0) - dt;
      this.air = ground ? 0 : this.air + dt; 
      const press = I.jump && !this.held, lift = vy => { for (const b of this.connected) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(v.x, Math.max(v.y * .3, 0) + vy)); } const p = ch.getPosition(); this.emit('hop', p.x, p.y - .3); };
      // On a thread: forward and back pump the swing, jump flings you off it, duck lets go.
      let flung = false;
      if (this.hang) {
        const a = this.hang.r.a, pump = (I.go ? 5 : 0) - (I.back ? 5 : 0); this.jetWait = .25; this.air = 1;
        if (pump && (ch.getLinearVelocity().length() < this.brisk(this.hang.r) || pump * this.hang.r.w < 0)) for (const b of this.connected) b.applyForce(V(Math.cos(a) * pump * b.getMass(), Math.sin(a) * pump * b.getMass()), b.getWorldCenter(), true);
        if (press || I.duck) { this.unhook(); flung = true; this.cool = .12; if (press) { for (const b of this.connected) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(v.x + .4 * this.dir, v.y + 1.4)); } const p = ch.getPosition(); this.emit('fling', p.x, p.y); } }
      }
      if (press && !flung) this.want = .15; this.want = (this.want || 0) - dt; // a press just before landing, or just after a hop, still counts
      if (this.want > 0 && this.air < .1 && this.cool <= 0) { this.cool = .12; this.jetWait = .25; this.want = 0; this.air = 1; this.rise = true; lift((R.hop || 6.6) * (limp ? .8 : 1)); }
      else if (this.want > 0 && R.power === 'hop' && this.fuel >= 1 && this.cool <= 0) { this.fuel = 0; this.cool = .12; this.want = 0; this.rise = false; lift(6); this.emit('power', ch.getPosition().x, ch.getPosition().y); }
      else if (this.want > 0 && R.power === 'tail' && this.fuel >= 1 && this.cool <= 0 && !flung && !this.hang) this.reach();
      else if (this.open || R.power === 'steam' && I.jump && !press && !I.duck && !ground && this.jetWait < 0 && this.fuel > 0) {
        const v = ch.getLinearVelocity(), push = (x, y, cost = 1) => { this.jet = true; this.fuel = Math.max(0, this.fuel - dt * cost / R.last); for (const b of this.connected) b.applyForce(V(x * b.getMass(), y * b.getMass()), b.getWorldCenter(), true); };
        if (R.power === 'steam') push(Math.sign(v.x) * Math.max(-9, Math.min(0, (2.8 - Math.abs(v.x)) * 6)), v.y < 7.5 ? 38 : 12); // up, and hardly along at all
        else { const load = this.load; this.load = false; if (ground || v.y >= 0) push(0, 0, load ? 1.5 : .35); else push(v.x * this.dir < 7 ? 3 * this.dir : 0, Math.max(0, Math.min(40, (-1 - v.y) * 12 + (this.L.g || G))), load ? 2 : 1); } // whatever has landed on it wears it out
      }
      this.recharge(ground || this.hang && !this.hang.r.tail); this.swing(ground);
      // Let go early for a lower jump: the climb eases off. Duck in the air to drop straight back down.
      const vy = ch.getLinearVelocity().y; if (vy <= 0) this.rise = false;
      const pull = !ground && this.air > .02 ? (I.duck ? (vy > -7 ? 34 : 0) : this.rise && !I.jump ? 16 : 0) : 0;
      if (pull) for (const b of this.connected) b.applyForce(V(0, -pull * b.getMass()), b.getWorldCenter(), true);
      const f = this.seat.getReactionForce(1 / dt); if (f.length() > 2600) this.letGo('force');
    } else if (play) {
      // On your own: flop, roll and wriggle toward the finish.
      let touch = 0;
      for (const b of this.connected) for (let c = b.getContactList(); c; c = c.next) if (c.contact.isTouching() && c.other.u.k !== 'part') { touch++; break; }
      const v = T.getLinearVelocity(), dir = (I.go ? 1 : 0) - (I.back ? 1 : 0);
      if (dir) { T.applyTorque(-dir * 5, true); if (touch && Math.abs(v.x) < 3.2) for (const b of this.connected) b.applyForce(V(dir * 9 * b.getMass(), 0), b.getWorldCenter(), true); }
      if (I.jump && this.wriggle <= 0 && touch) { this.wriggle = .9; for (const b of this.connected) { const q = b.getLinearVelocity(); b.setLinearVelocity(V(q.x + dir * 1.6, Math.max(q.y, 0) + 4.8)); } const p = T.getPosition(); this.emit('hop', p.x, p.y - .3); }
    }

    this.held = I.jump;
    const tp = (this.attached ? ch : T).getPosition();
    for (const s of this.springs) {
      s.hit += dt;
      if (this.springCool <= 0 && Math.abs(tp.x - s.x) < .95 && tp.y - s.y < 1 && tp.y > s.y - .4) {
        this.springCool = .6; s.hit = 0;
        for (const b of this.connected) { const v = b.getLinearVelocity(); b.setLinearVelocity(V(Math.max(v.x, 6.5), s.vy)); if (this.attached) b.setAngularVelocity(b.getAngularVelocity() * .3); }
        this.emit('spring', s.x, s.y);
      }
    }
    for (const s of this.boosts) if (tp.x > s.x && tp.x < s.x + s.w && Math.abs(tp.y - s.y) < 1.2) { this.shoved = this.t; for (const b of this.connected) { const v = b.getLinearVelocity(); this.zip = this.t; if (v.x < 13) b.setLinearVelocity(V(v.x + 34 * dt, v.y)); if (this.t % .1 < dt) this.emit('zip', tp.x, tp.y - .3); } }

    if (play) { const v = (this.attached ? ch : T).getLinearVelocity(); this.rush.x += (v.x - this.rush.x) * .15; this.rush.y += (v.y - this.rush.y) * .15; } // speed over the last tenth of a second, for the crash
    this.tug(); if (this.why === 'caught') this.hoist();
    this.q.length = 0;
    this.w.step(dt, 10, 8);
    this.unsink();
    for (const [a, b, n] of this.q) { this.touch(a, b, n); this.touch(b, a, n); }
    // Seams that are stretched too far give way.
    if (!this.attached || this.t - (this.spun ?? -9) > .25) for (const b of Object.values(this.parts)) if (b.j && b.u.kind !== 'torso' && b.j.getReactionForce(1 / dt).length() > 700) this.sever(b);

    if (this.front && this.state === 'play' && tp.x > this.L.seam.to) this.slipOut();
    const hp = this.parts.head.getPosition();
    for (const [i, b] of this.buttons.entries()) if (!b.got && this.state !== 'dead' && (Math.hypot(tp.x - b.x, tp.y + .4 - b.y) < 1.15 || Math.hypot(hp.x - b.x, hp.y - b.y) < .75)) { b.got = true; if (!b.extra) this.got++; if (this.state === 'play') this.bag++; this.emit('button', b.x, b.y, { i }); }
    // Duck beside a tin to bank the bag. Carry it past instead and the tin shuts, but what is in the bag grows.
    if (this.state === 'play' && !this.front) for (const s of this.stops) if (!s.done) {
      if (!this.bag) { s.due = false; s.hold = 0; continue; } // coins found beyond a tin were never carried past it
      s.hold = I.duck && Math.abs(tp.x - s.x) < 1.7 && Math.abs(tp.y - s.y) < 2.4 ? s.hold + dt : 0;
      if (s.hold > .15) { s.done = 'banked'; s.at = this.t; this.emit('banked', s.x, s.y, { grown: this.grown }); this.bag = this.grown = 0; }
      else if (tp.x <= s.x + 2.2) s.due = true;
      else if (s.due) { s.done = 'shut'; s.at = this.t; this.grown++; this.emit('risked', s.x, s.y); }
    }
    if (this.key && !this.key.got && this.state === 'play' && Math.min(Math.hypot(tp.x - this.key.x, tp.y + .4 - this.key.y), Math.hypot(hp.x - this.key.x, hp.y - this.key.y)) < 1.4) { this.key.got = true; this.gate.setActive(false); this.gate.u.open = this.t; this.emit('key', this.key.x, this.key.y); }
    const p = T.getPosition();
    if (this.chaser) { // It leaps for anyone above it and swoops on anyone below it in a gap, so there is no way behind. But it has to get there first.
      const c = this.chaser.getPosition(), u = this.chaser.u, play = this.state === 'play', dx = p.x - c.x, up = p.y - c.y, open = !this.footing(c.x) || dx < 1 && up < -4; this.dodgy(u, c.x, c.y - 2.2, dx < 5 || this.killer === 'chased'); u.hop = u.hop || 0;
      const under = play && open && !u.hold && dx < 2.6 && up < -1.8; if (under && !u.eyed) this.emit('eyed', c.x, c.y); u.eyed = under ? (u.eyed || 0) + DT : 0; // it hangs over you with the scissors out for a moment, which is your chance to get away
      if (under) { if (u.eyed > .5) u.hop = Math.max(u.hop - 14 * DT, up + .6); else u.hop -= u.hop * .1; }
      else if (play && u.hop < 0) u.hop = Math.min(0, u.hop + 5 * DT);
      else if (play || u.hop > 0) u.hop += Math.max(-.6, Math.min(.6, ((play && dx < 3.6 && up > 2 ? Math.min(6, up - 1) : 0) - u.hop) * .25));
      const off = Math.abs(up - u.hop), near = Math.hypot(dx, up) < 2.7 || dx < .3 && off < 2.4 || u.hop < 0 && Math.hypot(dx, off) < 2.3;
      u.wait = play && dx < .5 && !near; // hangs over (or under) the rider until it can reach
      if (play && near && this.t - (u.back ?? -9) > .7) if (this.attached && this.shield()) u.back = this.t; /* thrown off by the armour */ else { this.hurt(this.parts.torso, 999); this.why = this.killer = 'chased'; }
    }
    for (const u of this.villains) if ((u.k === 'chief' || u.k === 'head') && u.met) this.dodgy(u, u.x, groundAt(this.L.top, u.x), Math.abs(p.x - u.x) < 5 || this.t - u.froze < .6 && !this.traps.some(b => (b.u.k === 'press' || b.u.k === 'slam') && Math.abs(b.getPosition().x - u.x) < 3)); // posing, it is solid, or nobody would see the pose
    if (this.state === 'play') {
      if (this.L.home ? this.turned && this.t - this.fled > .7 && p.x < this.L.home + .4 : p.x > this.L.finish) { this.state = 'won'; this.endT = this.t; this.emit('won', p.x, p.y); }
      else if (p.y < groundAt(this.L.top, p.x) - 9) (this.killer = 'fell', this.die('fell'));
    }
  }
  // Baron's suds. Ducking on the run throws him on his belly, and he shoots along the floor until the soap or the duck runs out.
  skid(ground) {
    const vx = this.ch.getLinearVelocity().x * this.dir, was = this.suds; this.wet = ground ? 0 : (this.wet || 0) + DT;
    this.suds = this.input.duck && !this.hang && this.wet < .15 && this.fuel > 0 && (was || vx > 2.5 && this.fuel > .3);
    this.belly = Math.max(0, Math.min(1, (this.belly || 0) + (this.suds ? 9 : -7) * DT));
    const slick = this.belly > .3; if (slick !== !!this.slick && !(this.dodge > 0)) { this.slick = slick; for (const b of this.all) this.filter(b, -1, 1, slick ? 0xffff & ~SPIKES : 0xffff); } // the points go into the suds, not into him
    if (!this.suds) return;
    this.jet = true; this.fuel = Math.max(0, this.fuel - DT / this.R.last); this.shoved = this.t; this.zip = this.t - .9; if (!was) { const p = this.ch.getPosition(); this.emit('suds', p.x, p.y); }
    if (vx < 11) for (const b of this.connected) b.applyForce(V(24 * this.dir * b.getMass(), 0), b.getWorldCenter(), true);
  }
  // Dot's parasol. Needles and falling blocks come to rest on top of it for as long as she can hold them up, and drips run off.
  cover(u, x, y, was) {
    if (u.k !== 'needle' && u.k !== 'slam') return y; const p = this.ch.getPosition(), top = p.y + BROLLY; if (Math.abs(p.x - x) > (u.k === 'slam' ? u.w / 2 : .3) + 1.1 || y > top || was < top - .5) return y;
    if (!(u.caught > this.t - .3)) this.emit('caughtit', x, top); u.caught = this.t; this.load = true; return top;
  }
  // Powers recharge with both feet on something, or while holding a thread. Armour mends anywhere.
  recharge(rest) {
    if (this.fuel >= 1 || this.jet || !rest && this.R.power !== 'armour') return; this.fuel = Math.min(1, this.fuel + DT / this.R.back);
    if (this.fuel >= 1 && this.R.power === 'armour') { this.armour = true; const p = this.parts.torso.getPosition(); this.emit('mended', p.x, p.y); }
  }
  // Monty's tail goes up and forward to the rail, or to the hook its runner lets down when the rail is too far up, and pulls in a little as he swings.
  reach() {
    const p = this.ch.getPosition(), x = p.x + 2.8 * this.dir, y = Math.min(p.y + 5, railAt(this.L, x)); if (y < p.y + 2) return; // thrown up level with the rail: nothing overhead to hold
    this.fuel = 0; const r = { x, y, len: 0, amp: 0, sp: 1, ph: 0, fray: 1.5, w: 0, gone: 0, tail: true }; r.len = Math.hypot(p.x - r.x, p.y - r.y); r.a = Math.atan2(p.x - r.x, r.y - p.y); this.ropes.push(r); this.hook(r); this.emit('power', p.x, p.y);
  }
  // Pin guns: 'l' shots you jump, 'h' shots you duck.
  shoot(x) {
    for (const g of this.guns) if (this.state === 'play' && x > g.x - 21 && x < g.x - 3 && this.t > g.next) {
      const low = g.pat[g.n++ % g.pat.length] === 'l', y = g.y + (low ? .4 : 1.7), b = this.body('kinematic', g.x - .6, y, 0, { k: 'bolt', low, die: this.t + 3 });
      b.createFixture({ shape: new pl.Box(.42, .07), isSensor: true }); this.filter(b, 0, HAZ, 0xffff); b.setLinearVelocity(V(-9, 0)); b.px = g.x - .6; b.py = y; b.pa = 0; this.bolts.push(b); g.next = this.t + g.per; this.emit('shot', g.x, y);
    }
    this.bolts = this.bolts.filter(b => { if (this.t < b.u.die) return true; this.w.destroyBody(b); return false; });
  }
  // The ground is a thin line, so a heavy squash can push things through it. Put them back on top.
  unsink() {
    for (const b of [...this.all, ...this.props]) {
      if (b.u.k === 'plank') continue;
      const p = b.getPosition(), on = this.L.top.find(t => p.x > t[0][0] + .6 && p.x < t[t.length - 1][0] - .6); if (!on) continue;
      const y = groundAt([on], p.x) ; if (p.y > y - .06) continue;
      if (Math.abs(groundAt([on], p.x - .5) - groundAt([on], p.x + .5)) > 1) continue;
      const v = b.getLinearVelocity(); b.setPosition(V(p.x, y + .1)); b.setLinearVelocity(V(v.x * .8, Math.max(0, v.y)));
    }
  }
  // A falling drop of dye. On the head or body it dissolves the whole toy, on an arm or a leg only that.
  scald(b) {
    const u = b.u, p = b.getPosition(); if (u.hp <= 0 || this.whole) return;
    if (u.on && this.state === 'play' && (u.kind === 'head' || u.kind === 'torso')) { this.emit('dyed', p.x, p.y, { drip: true }); return this.die('dye'); }
    u.dyed = this.t; const kid = this.parts[{ ua: 'la', ul: 'll' }[u.kind] + u.id.slice(-1)]; if (kid?.u.on) kid.u.dyed = this.t; this.hurt(b, 200);
  }
  // Armour takes one hit, then the rider slips through whatever it was.
  shield() {
    if (this.shieldT && this.t - this.shieldT < .7) return true; if (!this.armour || this.state !== 'play') return false;
    this.armour = false; this.fuel = 0; this.shieldT = this.t; this.dodge = Math.max(this.dodge, .7); for (const b of this.all) this.filter(b, -1, 1, 0xffff & ~(HAZ | SPIKES));
    const p = this.parts.torso.getPosition(); this.emit('armour', p.x, p.y); return true;
  }
  touch(a, b, n) {
    const u = a.u, o = b.u; if (u.k === 'tile' && !u.hit && (o.k === 'part' || o.k === 'sole' || o.k === 'core')) { u.hit = this.t; const p = a.getPosition(); this.emit('knock', p.x, p.y); }
    const lost = this.state === 'play' && !this.own(a); if (lost && u.k === 'part') { if (o.k === 'drip') o.spent = true; return; }
    if (!lost && this.attached && o.k === 'drip' && this.open) { o.spent = true; return; } // drips run off the parasol
    if (!lost && HAZARDS[o.k] && (u.k === 'part' || u.k === 'sole') && this.attached && this.shield()) return;
    if (u.k === 'part' && this.state === 'play') { this.killer = o.k; this.struck = b; } // what hit you last, so the screen can kick away from it
    if (u.k === 'plank' && u.cr && !u.hit && o.k !== 'plank' && o.k !== 'ground') { u.hit = this.t; const p = a.getPosition(); u.x = p.x; u.y = p.y; }
    if (u.k === 'sole') { // whatever a sole steps on, the leg above it feels
      if (HAZARDS[o.k] && !FLATTENS[o.k] && o.k !== 'drip') { const leg = this.parts['ll' + u.leg]; if (!n && leg.u.on && this.attached) this.touch(leg, b, 0); } else if (n > 6) { const p = a.getPosition(); this.emit('thud', p.x, p.y - u.r, { n }); }
      return;
    }
    if (u.k === 'block' && n > 1.2) { const p = a.getPosition(); this.emit('knock', p.x, p.y); return; }
    if (u.k !== 'part' || this.state === 'won') return;
    const major = u.kind === 'head' || u.kind === 'torso', leg = u.kind === 'ul' || u.kind === 'll';
    if (o.k === 'cutter' || o.k === 'swing' || o.k === 'curtain' || o.k === 'bolt' || o.k === 'drip') { if (o.k === 'drip') o.spent = true; if (this.dodge <= 0) o.k === 'drip' ? this.scald(a) : this.hurt(a, 200); return; }
    if (FLATTENS[o.k]) { if (!n) { this.hurt(a, u.kind === 'head' ? 100 : major ? 70 : 60); if (this.attached) this.letGo('press'); } return; }
    if (o.k === 'pins' && !n) { // one leg gone is a hobble, two is a flop
      this.hurt(a, major ? 60 : 90); if (this.attached && !leg) this.letGo(); if (this.attached) for (const q of this.connected) { const v = q.getLinearVelocity(); q.setLinearVelocity(V(v.x, Math.max(v.y, 3.5))); } return;
    }
    if (o.k === 'shears' && !n) { if (b.getAngularVelocity() ** 2 > .2) this.hurt(a, major ? 75 : 200); return; }
    if (!n) return;
    if (this.attached && SOLID[o.k] && (leg || Math.abs(this.ch.getAngle()) < .9)) return; // the soles take the landing, even out of a dive
    if (this.attached && this.t - (this.spun ?? -9) < .25 && (SOLID[o.k] || o.k === 'gate')) return; // turning round against something never hurts by itself
    const dv = n / Math.max(a.getMass(), .3);
    if (major && dv > 13 && this.attached) this.letGo('hit ' + u.kind + ' on ' + o.k);
    const T0 = o.k === 'needle' ? 4 : 8.5;
    if (dv > T0) this.hurt(a, (dv - T0) * (u.kind === 'head' ? 9 : 7));
  }
}
root.Sim = { deal, spare, stops, RIDERS, LEVELS, SOLES, HIP, FOOT, stride, SLIP, LEN, TALL, Game, groundAt, railAt, SPAN, DT, GRAB, GONE };
})(typeof window !== 'undefined' ? window : globalThis);
