// Loose Stitches: everything drawn on the canvas. World units are metres with y pointing up.
{
const TAU = Math.PI * 2;
// Colour rules, kept in every level: red hurts, yellow is for collecting, green helps. Scenery stays in one quiet hue.
const RED = '#e5342f', RED2 = '#a81e1e', GOLD = '#ffc21a', GREEN = '#16a870', GREEN2 = '#0b7550', INK = '#1b2333', STEEL = '#56607c', STEEL2 = '#a4aec6', SHINE = '#eef2f9', GLOW = '#ffb3a6'; // GLOW: the edge that hurts. Red is dark, so on its own it sinks into a night-time room and is lost to anyone who can't tell it from brown.
// The riders are tiny dolls breaking out of the toy factory. Each level is another corner of its sewing rooms, on the same night.
// sky: the wall, top to bottom. window: the light outside it. soil, band, edge and light: what the track is made of. threads: the colours of everything on the shelves,
// all softened by the veil so that red things, coins and green helpers stay the brightest on screen.
const base = { cap: .22, near: '#8a5a4a' };
const shelf = (far, near, foot, a, b, o = {}) => [{ base: .5, par: 6, col: far, foot, stand: a, gap: 125, size: 74, skip: .15, lip: near }, { base: .8, par: 14, col: near, foot: far, stand: b, gap: 235, size: 122, skip: .2, lip: far, ...o }];
const THEMES = {
  // Hem Lane: the work table
  hem: { ...base, sky: ['#2f7f86', '#4b9b9c', '#6fb3ad'], paper: 'dots', window: ['#ffe9b0', '#fff7de'], soil: ['#b5713f', '#6d3c22'], band: '#8c5230', stone: '#d99c62', edge: '#f0c27e', light: '#ffe6b4', stitch: '#fff1d2', wood: ['#c98a50', '#a8673a'], metal: '#24454f', threads: ['#e08a6a', '#e3bd72', '#3f7fb8', '#f4ecd8', '#8b5a9e', '#5f9f98'],
    land: shelf('#b87443', '#a2602f', '#56a19f', ['books', 'jar', 'spool', 'crate'], ['machine', 'spool', 'crate', 'jar']) },
  // Pincushion Pass: lilac felt
  pins: { ...base, sky: ['#7a4a86', '#a4659c', '#cf8fae'], paper: 'stripes', window: ['#ffb27d', '#ffe3b0'], soil: ['#5b4a94', '#2f2758'], band: '#41356f', stone: '#8677c4', edge: '#a893e6', light: '#d9ccff', seam: true, stitch: '#efe8ff', wood: ['#d79a63', '#8d4f4a'], metal: '#f1e3ee', threads: ['#efc98a', '#5bb8b0', '#f4ecf6', '#e79a80', '#6f7fd6'],
    land: shelf('#8d4f4a', '#7a413f', '#b06f9c', ['cushion', 'jar', 'books', 'spool'], ['cushion', 'spool', 'jar', 'cushion']) },
  // Rotary Club: the cutting mat, squared off for measuring
  rotary: { ...base, sky: ['#c79a5b', '#dcb679', '#ecd3a2'], paper: 'stripes', window: ['#bfe0e6', '#f3faf5'], soil: ['#2f5a62', '#16323a'], band: '#23474f', stone: '#5b8a90', edge: '#4f8a90', light: '#c8e8e2', grid: true, stitch: '#e6f6f2', wood: ['#8f5a3c', '#6f4330'], metal: '#3a4a5c', threads: ['#f2e6cd', '#5d8f97', '#b9785a', '#7c6a9c', '#4a6d8c'],
    land: shelf('#8a5638', '#734430', '#d9b57c', ['books', 'iron', 'jar', 'crate'], ['form', 'spool', 'machine', 'crate']) },
  // Bobbin Works: denim
  bobbin: { ...base, sky: ['#14213f', '#203459', '#2f4a73'], window: ['#16264d', '#3f6399'], moon: true, soil: ['#3a5a86', '#182846'], band: '#263f66', stone: '#5d82b5', edge: '#7fa8dc', light: '#cfe4ff', seam: true, stitch: '#e9f3ff', wood: ['#7d5a4d', '#4d3a45'], metal: '#0f1a30', threads: ['#b08a68', '#5f86b8', '#a9b7cf', '#8a6fa8', '#4f7f8f'],
    land: shelf('#4d3a45', '#3a2c39', '#263c62', ['spool', 'jar', 'crate', 'books'], ['machine', 'spool', 'crate', 'jar']) },
  // The Long Unravel: the knitting corner
  unravel: { ...base, sky: ['#4f4a7c', '#86709a', '#d9a99c'], paper: 'dots', window: ['#6a4a8c', '#f0a08a'], soil: ['#54456f', '#261d3a'], band: '#3b2f54', stone: '#8a76a6', edge: '#c3a4c9', light: '#ffe9e0', seam: true, stitch: '#fff0ea', wood: ['#a9694c', '#6e3f42'], metal: '#4a2c42', threads: ['#f0dcc4', '#8a6aa4', '#d9a07c', '#5a7fa0', '#c77f96'],
    land: shelf('#6b4650', '#573846', '#a5809c', ['yarn', 'books', 'yarn', 'crate'], ['yarn', 'yarn', 'spool', 'yarn']) },
  // Laundry Day: fresh towels and a line of washing
  laundry: { ...base, deep: .7, sky: ['#7fc0dd', '#a9d9ea', '#d8f0f2'], paper: 'tiles', window: ['#d9f3ff', '#ffffff'], line: true, soil: ['#e6eef4', '#8fb2c9'], band: '#b7d0e0', stone: '#ffffff', edge: '#5b9cc4', light: '#d5eefb', seam: true, stitch: '#ffffff', wood: ['#f3f7f8', '#cfdfe6'], metal: '#5d8199', threads: ['#f3b7a6', '#5b9cc4', '#ffffff', '#f0dc9f', '#8f8fc8'],
    land: shelf('#c2d6df', '#aec8d4', '#b9e0ea', ['books', 'iron', 'jar', 'iron'], ['crate', 'spool', 'jar', 'spool']) },
  // Satin Slide: a bolt of satin, rolled out
  satin: { ...base, sky: ['#b9b3dc', '#d8cfe9', '#f3e6ef'], paper: 'stripes', window: ['#fbe3ea', '#ffffff'], soil: ['#6b7fd0', '#343f86'], band: '#5162b0', stone: '#93a4ea', edge: '#a9baf6', light: '#ffffff', shiny: true, stitch: '#f1f4ff', wood: ['#e2c9a8', '#b893a0'], metal: '#6a5f94', threads: ['#f4dce6', '#8fa0e0', '#fff8f0', '#c79ac4', '#e6cfa2'],
    land: shelf('#a78bb0', '#93779f', '#d5c0dc', ['spool', 'form', 'jar'], ['form', 'spool', 'form', 'jar']) },
  // Blackout: the back room with the lights off
  blackout: { ...base, sky: ['#0b1120', '#16203a', '#243252'], window: ['#0e1730', '#26385f'], soil: ['#2c3d5e', '#101a2e'], band: '#1c2944', stone: '#4a618c', edge: '#7189bd', light: '#c9d8f7', seam: true, stitch: '#d2dcf5', wood: ['#4a4152', '#2d2a3c'], metal: '#0c1322', threads: ['#6a6078', '#4a6088', '#77809a', '#5e527c', '#476a78'],
    land: shelf('#29283a', '#201f30', '#1b2741', ['jar', 'spool', 'books'], ['form', 'machine', 'spool', 'form']) },
  // Stuffing Room: drifts of cotton, sacks and hoppers, and fluff that never lands
  moon: { ...base, sky: ['#5e4640', '#8a6a5e', '#bf9c86'], paper: 'stripes', window: ['#e8c9a0', '#fbeed6'], fluffy: true, soil: ['#c9b698', '#7d6751'], band: '#a8926f', stone: '#efe4cd', edge: '#f7f0e2', light: '#ffffff', seam: true, stitch: '#b79f7e', wood: ['#a97b58', '#755040'], metal: '#5a5f73', threads: ['#e6d3b4', '#7f97a8', '#c79a86', '#a595b0', '#8fa598'],
    land: [{ base: .6, par: 7, col: '#c7ab95', foot: '#94766a', stand: ['hopper', 'sack', 'crate'], gap: 165, size: 96, skip: .12, roll: 16, f: .013 }, { base: .82, par: 16, col: '#a98a79', foot: '#7a6055', stand: ['sack', 'spool', 'sack'], gap: 260, size: 100, skip: .3, roll: 20, f: .014 }] },
  // The Last Thread: a storm at the window
  thread: { ...base, sky: ['#3a3f52', '#59607a', '#8a8a96'], paper: 'stripes', window: ['#4a5470', '#c9c39a'], soil: ['#4b3a56', '#1f1628'], band: '#33263d', stone: '#7d6590', edge: '#b59a5e', light: '#f3e2a8', seam: true, stitch: '#3b2c33', wood: ['#7a5a48', '#4a3838'], metal: '#262a3a', threads: ['#b9a27a', '#6b7894', '#cfc8bd', '#7f6088', '#567a7c'],
    land: shelf('#4b3a3c', '#3c2e33', '#666a80', ['books', 'crate', 'jar', 'form'], ['machine', 'form', 'crate', 'yarn']) },
  // The Vents: cold tin, and nothing swept since the first toys
  vents: { ...base, sky: ['#0a1518', '#13262a', '#1d3a3d'], paper: 'tiles', soil: ['#3b5a5c', '#14282c'], band: '#25413f', stone: '#5f8482', edge: '#7fa5a0', light: '#c4e0d8', stitch: '#cfe5dd', wood: ['#4a5350', '#2c3634'], metal: '#0b181b', threads: ['#6d7a6a', '#4f6f78', '#87806c', '#63586c', '#4c7468'],
    land: shelf('#22393b', '#182b2d', '#13262a', ['sack', 'crate', 'jar'], ['form', 'sack', 'crate']) },
  // The Reject Wing: concrete, stencils and full bins
  rejects: { ...base, sky: ['#4c5468', '#6d7488', '#979baa'], paper: 'stripes', window: ['#8f97a8', '#cdd2da'], soil: ['#5f6473', '#2b2e3a'], band: '#4a4e5d', stone: '#9ba1b0', edge: '#b9bfcc', light: '#eef1f6', stitch: '#2f3340', wood: ['#7f7568', '#584f48'], metal: '#3a4050', threads: ['#a99a83', '#6f88a0', '#9b7f86', '#8a8f7a', '#7d7596'],
    land: shelf('#6a6c79', '#53556a', '#7f8494', ['reject', 'crate', 'reject'], ['reject', 'hopper', 'reject']) },
  // The Uprising: the showroom, where the finished ones stand
  uprising: { ...base, sky: ['#27345f', '#4b5c94', '#8f9fcb'], paper: 'dots', window: ['#c7d2f2', '#ffffff'], soil: ['#d9d2c6', '#8d8597'], band: '#bcb4b4', stone: '#fffaf0', edge: '#ffffff', light: '#ffffff', shiny: true, stitch: '#8b93b8', wood: ['#e7dccb', '#b9a894'], metal: '#3c4774', threads: ['#e9d8c0', '#8ba3d8', '#c9a5b8', '#9fb7a8', '#b7a5d6'],
    land: shelf('#5d6aa0', '#4a568a', '#8290c2', ['boxed', 'boxed', 'books'], ['boxed', 'form', 'boxed']) },
  // Behind the wall: bare boards and the back of the cloth
  lining: { ...base, sky: ['#1a120e', '#2a1c14', '#38271b'], paper: 'stripes', soil: ['#7a5638', '#3d2a1c'], band: '#634429', stone: '#7a5a40', edge: '#a07850', light: '#d9b98c', stitch: '#e6cfa8', wood: ['#5a3f2b', '#3a281b'], metal: '#1f1712', threads: ['#8a6f58', '#6f7a86', '#94806a', '#7a6478', '#6a7d70'],
    land: shelf('#33231a', '#271a13', '#1d140f', ['sack', 'crate', 'spool'], ['sack', 'yarn', 'crate']) },
};
// The whole escape happens on the night shift, so every room is lit by the moon and whatever the guards carry. Morning only comes to the windows of the last level. Rooms are picked in their daytime colours above and turned to night here.
// Walls and shelves sink the most. The track stays lighter than what's behind it, and its edge hardly changes, so the way ahead is always clear.
const mix = (hex, to, k, dim = 1) => '#' + [1, 3, 5].map(i => Math.round((parseInt(hex.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k) * dim).toString(16).padStart(2, '0')).join('');
const NIGHT = '#1d2f66', tint = (v, ...a) => Array.isArray(v) ? v.map(q => mix(q, NIGHT, ...a)) : mix(v, NIGHT, ...a);
for (const [key, T] of Object.entries(THEMES)) if (!['bobbin', 'blackout', 'vents', 'lining'].includes(key)) Object.assign(T, {
  sky: T.sky.map((q, i) => mix(q, NIGHT, .42, [.46, .6, .74][i] * (T.deep || 1))), window: T.window && ['#0f1a40', key === 'uprising' ? '#c98a8a' : '#3f5f9c'], moon: !!T.window && key !== 'uprising', soil: [tint(T.soil[0], .2, .72), tint(T.soil[1], .25, .6)], band: tint(T.band, .2, .65), stone: tint(T.stone, .25, .7), edge: tint(T.edge, .16, .88), light: tint(T.light, .12, .95),
  wood: tint(T.wood, .25, .62 * (T.deep || 1)), metal: tint(T.metal, .35, .62), threads: tint(T.threads, .24, .72 * (T.deep || 1)), near: tint(T.near, .3, .6), stitch: tint(T.stitch, .1, .92),
  land: T.land.map((l, i) => ({ ...l, col: tint(l.col, .28, (i ? .5 : .58) * (T.deep || 1)), foot: tint(l.foot, .32, .5 * (T.deep || 1)), ...(l.lip && { lip: tint(l.lip, .28, .62 * (T.deep || 1)) }) })),
});
for (const [key, T] of Object.entries(THEMES)) T.id = key;
const theme = L => THEMES[L.look || L.key] || THEMES.hem;
const LOOK = {
  pip: { skin: '#f4cda4', thread: '#2f6fe4', top: '#2f6fe4', low: '#26324a', shoe: '#1b2333', order: ['armB', 'legB', 'torso', 'head', 'legF', 'armF'] },
  baron: { skin: '#b8785a', thread: '#26437a', top: '#26437a', low: '#b8785a', shoe: '#b8785a', order: ['armB', 'legB', 'gear', 'legF', 'torso', 'head', 'armF'] },
  nan: { skin: '#eab594', thread: '#4b3a86', top: '#e88bb0', low: '#4b3a86', shoe: '#f4f1ff', order: ['armB', 'legB', 'gear', 'torso', 'head', 'legF', 'armF'] },
  monty: { skin: '#9c7f6c', thread: '#a34d12', top: '#f3e3c8', low: '#9c7f6c', shoe: '#f3e3c8', order: ['armB', 'legB', 'gear', 'legF', 'torso', 'head', 'armF'] },
  dot: { skin: '#f7d9bd', thread: '#27406e', top: '#2d8fc4', low: '#f7f4ff', shoe: '#27406e', order: ['armB', 'legB', 'legF', 'gear', 'torso', 'head', 'armF'] },
  fluff: { skin: '#b67c45', thread: '#3d4a68', top: '#8f9bb8', low: '#8f9bb8', shoe: '#7a4f28', order: ['armB', 'legB', 'torso', 'head', 'legF', 'armF'] },
};
// The riders got away before anyone finished them, and a finished toy can't move. Plain cloth is a part nobody has coloured yet, and dashes are the maker's pencil marks.
const RAW = '#f1e8d6', PENCIL = '#6d83ad';
const UNDONE = { pip: ['laF', 'llF'], baron: ['laF', 'llF', 'uaB'], nan: ['laF', 'llF'], monty: ['laF', 'llF'], dot: ['laF', 'llF'], fluff: ['laF', 'llF', 'uaB'] };
const seed = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const dark = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

// Same answer as Sim.groundAt, found by halving, because the scenery asks for hundreds of heights a frame.
const flat = new WeakMap(); // by level, and every try has its own
function ground(L, x) {
  let p = flat.get(L); if (!p) flat.set(L, p = L.top.flat()); let a = 0, b = p.length - 1; if (x < p[0][0] || x > p[b][0]) return 0;
  while (b - a > 1) { const m = a + b >> 1; if (p[m][0] < x) a = m; else b = m; }
  return p[a][1] + (p[b][1] - p[a][1]) * (x - p[a][0]) / (p[b][0] - p[a][0] || 1);
}

let c;
let flash = false; // a toy that has just been hit is drawn all in white for a moment
const ink = f => flash ? '#fff' : f;
const fill = f => { c.fillStyle = ink(f); c.fill(); };
const line = (s, w) => { c.strokeStyle = ink(s); c.lineWidth = w; c.stroke(); };
const dash = (s, w, a = .1, b = .08) => { c.setLineDash([a, b]); line(s, w); c.setLineDash([]); };
const circ = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const poly = (p, close = true) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (close) c.closePath(); };
const seg = (x1, y1, x2, y2, s, w) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); line(s, w); };

function button(x, y, r, col, a = 0) {
  c.save(); c.translate(x, y); c.rotate(a);
  circ(0, 0, r); fill(dark(col, .68)); circ(0, r * .06, r * .94); fill(col); circ(0, 0, r * .68); line(dark(col, .8), r * .1);
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { circ(i * r * .24, j * r * .24, r * .11); fill(dark(col, .4)); }
  seg(-r * .24, -r * .24, r * .24, r * .24, '#fff', r * .09); seg(r * .24, -r * .24, -r * .24, r * .24, '#fff', r * .09);
  c.restore();
}
// Stuffing swells out of a fresh tear instead of appearing whole.
const swell = (g, u) => { const k = Math.min(1, Math.max(0, (g.t - u.tornT) / .2)); return k >= 0 ? 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2 : 1; };
function tuft(x, y, r) { if (r <= .01) return; for (let i = 0; i < 5; i++) { const a = i * 1.26; circ(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .62); fill(i % 2 ? '#fff' : '#efe6ea'); } }
function capsule(l, w, col, thread = 'rgba(255,255,255,.3)') { c.lineCap = 'round'; seg(0, l / 2, 0, -l / 2, dark(col, .62), w + .05); seg(0, l / 2, 0, -l / 2, col, w); c.beginPath(); c.moveTo(w * .22, l / 2); c.lineTo(w * .22, -l / 2); dash(thread, .016, .05, .05); c.lineCap = 'butt'; }
const pencil = (w = .02) => dash(PENCIL, w, .045, .035);
// Big quick stitches that only hold two pieces together for now.
function tack(x1, y1, x2, y2, col, n = 4, w = .045) { const dx = (x2 - x1) / n, dy = (y2 - y1) / n, d = Math.hypot(dx, dy), u = -dy / d * w, v = dx / d * w; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = x1 + dx * (i + .5), y = y1 + dy * (i + .5); seg(x - u - dx * .2, y - v - dy * .2, x + u + dx * .2, y + v + dy * .2, col, .024); } c.lineCap = 'butt'; }

/* ---------- Rag dolls ---------- */
// What the toy being drawn has on, over its own look. Outfits come from shop.js.
let worn = null;
const look = id => {
  const L = LOOK[id], cloth = worn?.cloth && Shop.find('cloth', worn.cloth), thread = worn?.thread && Shop.find('thread', worn.thread); if (!cloth && !thread) return L;
  return { ...L, cloth, top: cloth ? cloth.col : L.top, thread: thread ? thread.col || Shop.spun(clock) : L.thread };
};
// Turning round, a toy is seen from the front for a moment. K: how side-on the part being drawn is, 1 from the side and 0 from the front. N: how much of its front shows.
// The art below is drawn for the side; whatever sits forward or back of the middle (a nose, a bun, a backpack) slides in by K.
let K = 1, N = 0;
const rear = () => { c.save(); c.translate(-.27 * (1 - K), 0); c.scale(K, 1); }; // the unfinished back half goes out of sight round the edge
function head(id, mood, t = 0) {
  const L = look(id);
  if (id === 'nan') { circ(-.2 * K, .24, .15); fill('#c9c6d4'); circ(-.2 * K, .24, .09); line('#a5a1b6', .025); circ(-.04 * K, .05, .29); fill('#d9d6e2'); }
  if (id === 'pip') { circ(-.07 * K, -.01, .275); fill('#8a4a26'); }
  if (id === 'monty') { circ(.2 + .07 * N, .1 - .08 * N, .11); fill(dark(L.skin, .7)); circ(-.27, .02, .11); fill('rgba(241,232,214,.55)'); pencil(.026); }
  if (id === 'dot') { c.save(); c.scale(Math.max(.3, K), 1); c.lineCap = 'round'; for (const i of [0, 1, 2]) { c.beginPath(); c.moveTo(-.26 + i * .05, -.02); c.quadraticCurveTo(-.36 + i * .06, -.16, -.27 + i * .07, -.3 + i * .03); line(i % 2 ? '#e8762c' : '#c9581c', .035); } c.lineCap = 'butt'; c.restore(); circ(-.24 * K, .22, .15); fill('#c9581c'); circ(-.24 * K, .22, .11); fill('#e8762c'); circ(-.05 * K, .03, .295); fill('#c9581c'); }
  if (id === 'fluff') for (const x of [-.2, .16 + .04 * N]) { circ(x, .22, .11); fill(dark(L.skin, .7)); circ(x, .22, .065); fill('#e6bf8e'); }
  circ(0, 0, .27); fill(dark(L.skin, .7)); circ(.012, .012, .252); fill(L.skin);
  if (K > .5) c.beginPath(), c.arc(0, 0, .215, 2.2, 4.4), dash(dark(L.skin, .72), .018, .045, .04);
  c.save(); c.translate(-.12 * (1 - K), 0); // the face slides round to the front of the head
  if (id === 'monty' || id === 'fluff') { c.beginPath(); c.ellipse(.13, -.09, .15, .115, 0, 0, TAU); fill(id === 'monty' ? '#f3e3c8' : '#e6bf8e'); }
  else { circ(.13, -.075, .05); fill('rgba(230,70,80,.35)'); }
  // One eye is sewn on. The other is still a pencil ring with the thread left hanging.
  const e = [[.18, .03]], r0 = mood === 'scared' ? .07 : .06, blink = K < .6 && mood !== 'dead'; // it blinks on the way round
  if (blink) { c.lineCap = 'round'; for (const x of [.04, .2]) { c.beginPath(); c.arc(x, .055, .05, Math.PI * 1.15, Math.PI * 1.85); line('#22131f', .026); } c.lineCap = 'butt'; } else {
  circ(.03, .03, r0); fill(RAW); circ(.03, .03, r0); dash(PENCIL, .022, .045, .03);
  for (const x of [.01, .05]) { circ(x, .03, .012); fill(L.thread); } c.lineCap = 'round'; c.beginPath(); c.moveTo(.01, .03); c.bezierCurveTo(-.04, .04, -.02, -.06, -.07, -.05); c.quadraticCurveTo(-.1, -.045, -.09, -.08); line(L.thread, .02); c.lineCap = 'butt';
  if (mood === 'dead') for (const [x, y] of e) { seg(x - .045, y - .045, x + .045, y + .045, '#22131f', .032); seg(x - .045, y + .045, x + .045, y - .045, '#22131f', .032); }
  else for (const [x, y] of e) { const r = mood === 'scared' ? .062 : .048; circ(x, y, r); fill('#22131f'); circ(x + .015, y + .018, r * .34); fill('#fff'); }
  }
  c.beginPath();
  if (mood === 'scared') { c.ellipse(.13, -.12, .042, .06, 0, 0, TAU); fill('#6b1f2c'); }
  else if (mood === 'dead') { c.moveTo(.05, -.13); c.lineTo(.2, -.13); dash('#22131f', .026, .035, .03); }
  else { c.arc(.12, -.075, .075, Math.PI * 1.12, Math.PI * 1.88); line('#6b1f2c', .026); }
  c.restore(); circ(.27 * K, -.01 - .02 * N, .045); fill(id === 'fluff' ? '#3a2018' : dark(L.skin, .86));
  c.translate(0, .055); const hat = worn?.hat && Shop.find('hat', worn.hat);
  if (hat && ['pip', 'monty', 'fluff'].includes(id)) { /* the hat goes where their own one was */ } else if (id === 'pip') {
    c.beginPath(); c.arc(-.01, .09, .275, -.05, Math.PI + .05); c.closePath(); fill('#1c479c');
    c.beginPath(); c.arc(0, .1, .25, 0, Math.PI); c.closePath(); fill('#2f6fe4');
    c.beginPath(); c.ellipse(.27 * K, .1 - .01 * N, .19 + .05 * N, .05 + .015 * N, -.08 * K, 0, TAU); fill('#1c479c'); circ(.08 * K, .24, .05); fill('#fff'); if (K > .15) { rear();
    c.beginPath(); c.arc(-.01, .095, .262, Math.PI * .56, Math.PI); c.lineTo(-.05, .095); c.closePath(); fill(RAW); c.beginPath(); c.arc(-.01, .095, .19, Math.PI * .62, Math.PI * .96); pencil(); tack(-.053, .34, -.05, .11, L.thread, 4); c.restore(); }
  } else if (id === 'baron') {
    if (!hat) {
    c.beginPath(); c.arc(-.02, .09, .29, -.1, Math.PI + .1); c.closePath(); fill('#cf6f93'); c.beginPath(); c.arc(-.02, .1, .265, 0, Math.PI); c.closePath(); fill('#f79bbb');
    for (const [x, y] of [[.02, .28], [.13, .18]]) { circ(x * K, y, .032); fill('#fff'); } for (const [x, y] of [[-.17, .17], [-.04, .16]]) { circ(x * K, y, .034); dash('#8d2f55', .016, .03, .024); }
    }
    c.translate(-.17 * (1 - K), -.055); c.lineCap = 'round'; c.beginPath(); c.moveTo(.18, -.06); c.quadraticCurveTo(.3, -.04, .34, -.13); line('#3a2018', .06); c.lineCap = 'butt'; c.beginPath(); c.moveTo(.16, -.05); c.quadraticCurveTo(.06, -.02, .01, -.11); c.quadraticCurveTo(.07, -.09, .16, -.08); dash(RAW, .02, .035, .028); c.translate(.17 * (1 - K), 0);
  } else if (id === 'monty') {
    c.beginPath(); c.arc(-.02, .09, .275, -.02, Math.PI + .02); c.closePath(); fill('#a34d12'); c.beginPath(); c.arc(-.02, .1, .25, .02, Math.PI - .02); c.closePath(); fill('#ff8f3f');
    rr(-.3, .06, .56, .09, .04); fill('#f3e3c8'); c.beginPath(); c.moveTo(-.27, .105); c.lineTo(.24, .105); dash('#a34d12', .025, .03, .05); c.beginPath(); c.arc(-.03, .4, .075, 0, TAU); pencil(.022);
  } else if (id === 'dot') {
    c.beginPath(); c.moveTo(-.28, -.04); c.quadraticCurveTo(-.3, .26, 0, .245); c.quadraticCurveTo(.25, .22, .25, .02); c.quadraticCurveTo(.12, .17, -.02, .1); c.quadraticCurveTo(-.16, .1, -.28, -.04); fill('#e8762c');
    for (const [x, y] of [[-.12, .17], [.02, .19], [.14, .15]]) seg(x - .05, y - .03, x + .03, y + .04, '#c9581c', .022);
    c.translate(.2 * (1 - K), .05 * (1 - K)); poly([[-.2, .22], [-.36, .36], [-.34, .14]]); fill(RAW); poly([[-.2, .22], [-.36, .36], [-.34, .14]]); pencil(); poly([[-.2, .22], [-.06, .36], [-.05, .2]]); fill('#27406e'); circ(-.2, .23, .045); fill('#2d8fc4'); c.translate(-.2 * (1 - K), -.05 * (1 - K));
  } else if (id === 'fluff') {
    c.beginPath(); c.arc(-.02 * K, .07, .285, .1 - .1 * N, Math.PI + .5 * K); c.lineTo(-.1 * K, .02 + .05 * N); c.closePath(); fill('#56607c'); c.beginPath(); c.arc(-.02 * K, .075, .26, .14 - .1 * N, Math.PI + .45 * K); c.lineTo(-.1 * K, .04 + .05 * N); c.closePath(); fill('#a9b4cd');
    c.beginPath(); c.arc(-.02, .075, .2, .6, 2.4); line('#e3e9f5', .035); for (const x of [-.18, -.04, .12]) { circ(x, .1, .02); fill('#56607c'); }
    c.beginPath(); c.moveTo(-.02 + .07 * N, .34); c.quadraticCurveTo(-.1 * K, .56 + .04 * N, -.38 * K, .44 + .12 * N); c.quadraticCurveTo(-.22 * K - .06 * N, .42, -.14 + .07 * N, .3); c.closePath(); fill('rgba(241,232,214,.7)'); pencil(.024);
    if (K > .15) c.save(), c.translate(.25 * (1 - K), 0), c.scale(K, 1), c.beginPath(), c.arc(-.02, .075, .273, .12, Math.PI * .42), c.lineTo(.05, .1), c.closePath(), fill(RAW), c.beginPath(), c.arc(-.02, .075, .2, .2, Math.PI * .38), pencil(), tack(.055, .33, .05, .11, L.thread, 4), c.restore();
  } else {
    c.translate(0, -.055); c.beginPath(); c.arc(-.03 * K, .06, .27, .55 - .3 * N, 2.9); c.quadraticCurveTo(-.05 * K, .1 + .06 * N, .2 + .05 * N, .19 - .06 * N); fill('#d9d6e2');
    c.save(); c.translate(-.12 * (1 - K), 0); for (const [x, y] of e) { circ(x, y, .078); line('#4b3a86', .028); } c.lineCap = 'round'; seg(.1, .04, .07, .05, '#4b3a86', .026); c.restore(); c.lineCap = 'round';
    c.beginPath(); c.moveTo(-.3, .16); c.bezierCurveTo(-.39, .1, -.27, .03, -.34, -.06); c.bezierCurveTo(-.38, -.12, -.29, -.15, -.32, -.21); line('#a5a1b6', .026); c.lineCap = 'butt';
  }
  if (hat) { if (id === 'baron' || id === 'nan') c.translate(0, .055); c.rotate(.06 * K); c.translate(0, hat.up || 0); hat.art(Shop.brushes(c, ink)); }
}
const near = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const turned = b => { const a = b.pa + (b.getAngle() - b.pa) * alpha; return flip === null ? a : -a; };
const spot = (b, x, y) => { const p = now(b), a = turned(b); return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
// How the legs are moving right now. The soles roll along unseen, so how far they have turned is how far the toy has run.
function gait(g) {
  const x = now(g.ch).x, s = g.gait ||= { f: g.beat || 0, x, t: clock, go: 0, air: 0, loll: 0, spin: 0 }, dt = clock - s.t, dx = x - s.x;
  if (dt > 0) { const k = 1 - Math.exp(-dt * 14), v = dx / dt, slide = g.turning?.since < 1 && g.grounded && v * (g.dir || 1) < -.6 ? 1 : 0; s.skid = (s.skid || 0) + (slide - (s.skid || 0)) * k; s.dig = (s.dig || 0) + ((g.turning?.since < 1.2 && g.grounded && v * (g.dir || 1) < 2.5 ? 1 : 0) - (s.dig || 0)) * k * .7; s.go += (Math.min(1, Math.abs(v) / 4.5) * (1 - slide) - s.go) * k; s.air += ((g.grounded || !g.started ? 0 : 1) - s.air) * k; if (g.beat === undefined && Math.abs(dx) < 2) s.f += dx * (g.dir || 1) * Sim.stride(v); } else if (dt < 0) s.go = s.air = s.skid = s.dig = 0;
  if (g.beat !== undefined) s.f = g.pace + (g.beat - g.pace) * alpha || 0;
  { const on = g.jet && g.R.power === 'soap' ? 1 : 0; if (dt > 0) s.sled = (s.sled || 0) + (on - (s.sled || 0)) * (1 - Math.exp(-dt * 16)); } // flat out on the suds
  s.x = x; s.t = clock; s.limp = ['F', 'B'].filter(q => g.parts['ul' + q].u.torn || g.parts['ll' + q].u.torn).length;
  // A stuffed toy doesn't run so much as bound along: up on every step, tipping from one foot to the other, with the head flopping along after.
  const land = 1 - s.air, up = Math.abs(Math.cos(s.f)), low = (1 - (g.fold || 0) * .7) * (1 - (s.sled || 0)); s.hop = (.08 + .13 * up) * s.go * land * low; s.rock = (Math.sin(s.f) * .17 * Math.min(1, s.go * 2.5) + .03 * s.go) * land * low; s.puff = (up - .6) * .1 * s.go * land * low;
  if (s.dig > .02) s.rock += s.dig * land * low * Math.max(0, Math.min(.55, turned(g.parts.torso) + .16)); // turned round but not yet under way: lean into the new way. While it still slides, both feet dig in (step)
  if (dt > 0) { const q = Math.min(dt, .05), to = -Math.sin(s.f * 2 - .9) * .16 * s.go * land; s.spin += ((to - s.loll) * 190 - s.spin * 11) * q; s.loll = Math.max(-.4, Math.min(.4, s.loll + s.spin * q)); }
  return s;
}
// Where each leg is drawn: bounding, tucked up in the air, or dangling. The legs are stuffed, so they swing from the hip and hardly bend. Knocked over, they ease into the loose rag doll.
function step(g, side) {
  const A = g.parts['ul' + side], B = g.parts['ll' + side], left = g.film ? 0 : g.attached ? 1 : 1 - (g.t - g.offT) / .2; if (A.u.torn || B.u.torn || !(left > 0)) return [];
  const s = g.gait || gait(g), F = side === 'F', f = s.f + (F ? 0 : Math.PI), run = s.go * (1 - (g.fold || 0) * .35), hang = g.hang || g.jet, up = hang ? (F ? [.12, .1] : [-.1, .02]) : F ? [.3, .26] : [-.32, .16], mix = (a, b) => a + (b - a) * s.air, h = spot(g.parts.torso, 0, -.26);
  const kick = Math.cos(f) * .8 * run, fore = Math.max(0, -Math.sin(f)), x = mix((F ? .07 : -.07) * (1 - run) + Math.sin(kick) * .78, up[0]), y = mix(((1 - Math.cos(kick)) * .5 + fore * .13) * (run > .02 ? 1 : 0), up[1]), e = spot(g.ch, x + ((F ? -.08 : -.42) - x) * (s.skid || 0) * (1 - s.air) * (1 - (g.fold || 0) * .6), Sim.FOOT + y), z = s.sled || 0;
  if (z > .01) { e[0] += (h[0] - (F ? .8 : .74) - e[0]) * z; e[1] += (now(g.ch).y + (F ? .05 : .2) + .05 * Math.sin(clock * 22 + (F ? 0 : 2)) - e[1]) * z; } // legs trail out behind
  if (g.bob !== undefined && s.rock) { const u = e[0] - h[0], v = e[1] - h[1] - s.hop * .75, a = s.rock; e[0] = h[0] + u * Math.cos(a) - v * Math.sin(a); e[1] = h[1] + u * Math.sin(a) + v * Math.cos(a); }
  const l1 = .4, l2 = .42, dx = e[0] - h[0], dy = e[1] - h[1], d = Math.min(l1 + l2 - .01, Math.max(.1, Math.hypot(dx, dy))), a1 = Math.atan2(dy, dx) + Math.PI / 2 + Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const k = [h[0] + l1 * Math.sin(a1), h[1] - l1 * Math.cos(a1)], a2 = Math.atan2(h[1] + dy / Math.hypot(dx, dy) * d - k[1], h[0] + dx / Math.hypot(dx, dy) * d - k[0]) + Math.PI / 2, end = [k[0] + l2 * Math.sin(a2), k[1] - l2 * Math.cos(a2)], m = left * left * (3 - 2 * left);
  return [[A, (h[0] + k[0]) / 2, (h[1] + k[1]) / 2, a1], [B, (k[0] + end[0]) / 2, (k[1] + end[1]) / 2, a2]].map(([b, x, y, a]) => { const p = now(b), r = turned(b); return [p.x + (x - p.x) * m, p.y + (y - p.y) * m, near(r, a, m)]; });
}
// Stuffed arms have no elbow to speak of. On the run they swing straight from the shoulder, and the paw flops along a little late.
function flap(g, side) {
  const A = g.parts['ua' + side], B = g.parts['la' + side], s = g.gait; if (!g.attached || !s || g.film || A.u.torn || B.u.torn) return [];
  const m = Math.min(1, s.go * 1.6) * (1 - s.air) * (1 - Math.min(1, (g.fold || 0) * 1.5)); if (m < .01) return [];
  const f = s.f + (side === 'F' ? 0 : Math.PI), lift = .28 * Math.abs(Math.cos(s.f - .5)), a1 = .3 + lift - Math.cos(f - .35) * (.45 + .6 * s.go), a2 = .4 + lift - Math.cos(f - 1.1) * (.5 + .75 * s.go);
  const h = spot(g.parts.torso, side === 'F' ? .05 : -.03, .22), l = .34, k = [h[0] + l * Math.sin(a1), h[1] - l * Math.cos(a1)];
  return [[A, (h[0] + k[0]) / 2, (h[1] + k[1]) / 2, a1], [B, k[0] + l / 2 * Math.sin(a2), k[1] - l / 2 * Math.cos(a2), a2]].map(([b, x, y, a]) => { const p = now(b); return [p.x + (x - p.x) * m, p.y + (y - p.y) * m, near(turned(b), a, m)]; });
}
function limb(g, id, side, arm) {
  const L = look(id), [a, b] = arm ? ['ua', 'la'] : ['ul', 'll'], P = g.parts, shade = side === 'B' ? .78 : 1, col = arm ? (id === 'baron' && !L.cloth ? L.skin : L.top) : L.low;
  const raw = UNDONE[id], lo = raw.includes(b + side) && dark(RAW, shade), up = raw.includes(a + side) && dark(RAW, shade);
  let pose = arm ? hot.arm(g, side) : step(g, side); if (arm && !pose.length) pose = flap(g, side);
  at(P[b + side], () => {
    if (lo) { // not coloured in yet: no shoe, no glove, just the pencil marks and the stitches holding it on
      capsule(arm ? .32 : .4, arm ? .13 : .15, lo, PENCIL);
      if (arm) { circ(0, -.19, .09); fill(dark(lo, .62)); circ(0, -.185, .072); fill(lo); } else { c.beginPath(); c.ellipse(.06 * K, -.23, .15 - .04 * N, .085, 0, 0, TAU); fill(dark(lo, .62)); c.beginPath(); c.ellipse(.06 * K, -.22, .13 - .04 * N, .066, 0, 0, TAU); fill(lo); }
    }
    else if (arm) { capsule(.32, .13, dark(col, shade)); circ(0, -.19, .09); fill(dark(L.skin, .7 * shade)); circ(0, -.185, .075); fill(dark(L.skin, shade)); }
    else { capsule(.4, .15, dark(id === 'nan' || id === 'dot' ? L.skin : col, shade)); c.beginPath(); c.ellipse(.07 * K, -.23, .16 - .05 * N, .085, 0, 0, TAU); fill(dark(L.shoe, .75 * shade)); c.beginPath(); c.ellipse(.07 * K, -.215, .145 - .05 * N, .07, 0, 0, TAU); fill(dark(L.shoe, shade)); }
    if (P[b + side].u.torn) tuft(0, .2, .1 * swell(g, P[b + side].u));
  }, pose[1], arm ? 'body' : 'legs', side);
  at(P[a + side], () => { capsule(arm ? .32 : .38, arm ? .15 : .19, up || dark(col, shade), up ? PENCIL : undefined); if (lo && !P[b + side].u.torn) { const w = arm ? .05 : .07; c.lineCap = c.lineJoin = 'round'; poly([-1, -.5, 0, .5, 1].map((x, i) => [x * w, i % 2 ? -.1 : -.15]), false); line(L.thread, .022); c.lineCap = 'butt'; c.lineJoin = 'miter'; } if (P[a + side].u.torn) tuft(0, .18, .12 * swell(g, P[a + side].u)); if (P[b + side].u.torn) tuft(0, -.18, .1 * swell(g, P[b + side].u)); }, pose[0], arm ? 'body' : 'legs', side);
}
function torso(g, id) {
  const L = look(id);
  at(g.parts.torso, () => {
    for (const [k, x, y] of [['uaF', .05, .2], ['ulF', .02, -.28], ['uaB', -.05, .2], ['ulB', -.02, -.28], ['head', 0, .32]]) if (g.parts[k].u.torn) tuft(x, y, .13 * swell(g, g.parts[k].u));
    rr(-.21, -.33, .42, .66, .15); fill(dark(L.top, .62)); rr(-.185, -.31, .38, .63, .13); fill(L.top);
    if (L.cloth) { c.save(); rr(-.185, -.31, .38, .63, .13); c.clip(); L.cloth.art(Shop.brushes(c, ink)); c.restore(); }
    if (id === 'baron' && !L.cloth) { c.save(); rr(-.185, -.31, .38, .63, .13); c.clip(); c.fillStyle = ink('#f4f1e6'); for (let y = -.3; y < .3; y += .16) c.fillRect(-.2, y, .4, .075); c.restore(); }
    if (id === 'nan' && !L.cloth) for (const y of [.16, .02, -.12]) button(.13 * K, y, .036, '#ffffff');
    if (id === 'monty' && !L.cloth) { rr(-.185, -.31, .38, .34, .1); fill(L.skin); for (const y of [.1, .2]) { c.beginPath(); c.moveTo(-.18, y); c.lineTo(.19, y); line('#ff8f3f', .05); } }
    if (id === 'dot' && !L.cloth) { c.beginPath(); c.arc(.02, .3, .16, Math.PI, 0); c.closePath(); fill('#fff'); for (const [x, y] of [[.08, .06], [-.06, -.02], [.1, -.12], [-.04, -.2]]) { circ(x * (.5 + .5 * K), y, .03); fill('#fff'); } }
    if (id === 'fluff') { rr(-.13, -.02, .28, .28, .08); fill('#c3cde0'); circ(.01, .12, .075); fill('#2f6fe4'); rr(-.19, -.12, .39, .08, .02); fill('#5c3414'); if (g.armour === false) { poly([[-.02, .27], [.06, .16], [-.02, .1], [.07, -.03]], false); line(INK, .03); } }
    // The back half is plain cloth, tacked on, with a gap where the stuffing shows.
    c.save(); rr(-.185, -.31, .38, .63, .13); c.clip(); c.fillStyle = ink(RAW); c.fillRect(-.2, -.32, .19 * (1 - N), .66); c.restore();
    if (!g.parts.torso.u.burst) { for (const [y, r] of [[.17, .05], [.1, .065], [.03, .05]]) { circ(-.2, y, r * (1 - N)); fill('#fff'); } }
    if (N < .8) { c.lineCap = 'round'; for (const y of [.19, .1, .01]) seg(-.23, y - .02, -.23 + .1 * (1 - N), y + .02, L.thread, .02); c.lineCap = 'butt'; tack(-.01 - .19 * N, .3, -.01 - .19 * N, -.29, L.thread, 6); }
    if (id === 'pip') { const x = -.24 + .12 * (1 - K); seg(-.17 * K, .27, .17 * K, -.24, '#7a4a22', .06); rr(x, -.3, .24, .22, .04); fill('#9a6230'); rr(x, -.18, .24, .1, .03); fill('#7a4a22'); }
    if (g.parts.torso.u.burst) { tuft(.02 * K, .02, .19); tuft(.1 * K, -.14, .12); }
  });
}
// Dot's parasol: slung shut across her back, open while she holds it up.
function parasol(g) {
  if (!g.attached) return; const k = g.para = (g.para || 0) + ((g.jet ? 1 : 0) - (g.para || 0)) * .25;
  at(g.parts.torso, () => {
    c.translate(-.12 * (1 - k) * K + .08 * (1 - K), -.42 * (1 - k)); c.rotate((.12 + .33 * (1 - k)) * K); seg(-.08, .1 + .45 * (1 - k), -.08, 1.62, '#7a4f28', .05); const w = .16 + .94 * k, y = 1.18 + .1 * k, top = 1.62 + .08 * k;
    c.beginPath(); c.moveTo(-.08 - w, y); c.quadraticCurveTo(-.08 - w * .8, top, -.08, top); c.quadraticCurveTo(-.08 + w * .8, top, -.08 + w, y); for (let i = 3; i >= -3; i -= 2) c.quadraticCurveTo(-.08 + w * i / 4, y + .1 * k, -.08 + w * (i - 1) / 4, y); c.closePath(); fill('#2d8fc4');
    c.beginPath(); c.moveTo(-.08 - w * .5, y + .02); c.quadraticCurveTo(-.08 - w * .42, top - .06, -.08, top); c.quadraticCurveTo(-.08 + w * .42, top - .06, -.08 + w * .5, y + .02); c.closePath(); fill('#f7f4ff'); circ(-.08, top, .045); fill('#27406e');
  });
}
// What the others carry on their backs to do their trick with. main.js blows the suds and the steam out of the same places.
function bottle(g) { // Baron's bath soap
  at(g.parts.torso, () => { c.translate(-.3 * K, -.02); c.rotate(-.12); rr(-.15, -.27, .3, .48, .09); fill('#26437a'); rr(-.12, -.24, .24, .42, .07); fill('#8fd3e8'); rr(-.12, -.12, .24, .16, .01); fill('#fff'); circ(-.03, -.04, .045); line('#26437a', .018); circ(.05, -.01, .025); line('#26437a', .015); seg(0, .2, 0, .3, '#26437a', .07); seg(-.13, .31, .04, .31, '#f79bbb', .07); });
}
function iron(g) { // Nan's steam iron, point down
  at(g.parts.torso, () => { c.translate(-.3 * K, -.02); const hull = r => { c.beginPath(); c.moveTo(-.15 - r, .22 + r); c.lineTo(.09 + r, .22 + r); c.lineTo(.09 + r, -.3 - r); c.quadraticCurveTo(-.15 - r, -.2, -.15 - r, .22 + r); c.closePath(); }; c.beginPath(); c.moveTo(-.1, .16); c.bezierCurveTo(-.32, .14, -.32, -.1, -.13, -.08); line(INK, .1); c.beginPath(); c.moveTo(-.1, .16); c.bezierCurveTo(-.32, .14, -.32, -.1, -.13, -.08); line('#8a76dd', .055); hull(.03); fill(INK); hull(0); fill('#6a55c2'); rr(.03, -.3, .07, .54, .02); fill('#dfe5ef'); circ(-.05, .1, .035); fill('#fff'); });
}
// Monty's tail curls behind him, and goes up to the rail or its hook when he swings.
function tail(g) {
  const T = g.parts.torso, r = g.hang?.r.tail && g.hang.r, [x, y] = spot(T, -.15, -.24), w = Math.sin(clock * 5) * .06, v = g.attached && g.gait ? g.gait.go : 0; let go;
  if (r) { const k = g.hang.t === undefined ? 1 : Math.min(1, (g.t - g.hang.t) / .08), rx = mirrored(r.x), ex = x + (rx - x) * k, ey = y + (r.y - y) * k; go = () => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - .5, y + .2, x - .22, y + .75); c.quadraticCurveTo((x + ex) / 2 - .1, (y + ey) / 2 + .2, ex, ey); if (k === 1) c.arc(rx + .13, r.y, .13, Math.PI, -1.2, true); }; }
  else go = () => { c.save(); if (yaw) { const k = Math.sin(yaw.body * Math.PI / 2); c.translate(yaw.x, 0); c.scale(Math.abs(k) < .1 ? .1 : k, 1); c.translate(-yaw.x, 0); } c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - .4, y - .22 + v * .2, x - .62, y + .1 + v * .12 + w, x - .5, y + .4 + w); c.quadraticCurveTo(x - .4, y + .6 + w, x - .26, y + .46 + w); c.restore(); };
  c.lineCap = c.lineJoin = 'round'; go(); line(dark(LOOK.monty.skin, .62), .15); go(); line(LOOK.monty.skin, .1); go(); dash('#ff8f3f', .1, .06, .22); c.lineCap = 'butt'; c.lineJoin = 'miter';
  if (r) { circ(mirrored(r.x), r.y, .1); fill(INK); circ(mirrored(r.x), r.y, .055); fill(STEEL2); }
}
// The rail overhead, only for a player who is Monty. A runner rolls along above him, and lets its hook down on a cable to wherever his tail takes hold.
// Everyone else sees a rival Monty's hook on a cable from far above, and only while he swings.
function hook(x, y, low) {
  c.lineCap = 'butt'; seg(x, y, x, low + .1, INK, .13); seg(x, y, x, low + .1, STEEL2, .06);
  c.lineCap = 'round'; for (const [w, col] of [[.16, INK], [.08, STEEL2]]) { c.beginPath(); c.moveTo(x, low + .12); c.arc(x, low - .02, .14, Math.PI / 2, -Math.PI * .85, true); line(col, w); } c.lineCap = 'butt';
}
function rail(g, all, x0, x1) {
  if (g.R.power !== 'tail') { for (const o of all) { const r = o.hang?.r; if (r?.tail) hook(r.x, r.y + 16, r.y); } return; }
  const { railAt, SPAN } = Sim, n0 = Math.floor(x0 / SPAN), n1 = Math.ceil(x1 / SPAN), way = () => { c.beginPath(); for (let n = n0; n <= n1; n++) c.lineTo(n * SPAN, railAt(g.L, n * SPAN)); };
  for (let n = n0; n <= n1; n++) { const x = n * SPAN, y = railAt(g.L, x); seg(x, y, x, y + 16, INK, .13); seg(x, y, x, y + 16, STEEL, .06); }
  way(); line(INK, .26); way(); line(STEEL, .16); c.save(); c.translate(0, .045); way(); line(STEEL2, .05); c.restore();
  for (let n = n0; n <= n1; n++) { const x = n * SPAN, y = railAt(g.L, x); rr(x - .2, y - .17, .4, .34, .07); fill(INK); rr(x - .14, y - .11, .28, .22, .04); fill(STEEL2); }
  for (const o of all) {
    if (o.R.power !== 'tail') continue; const h = o.hang?.r.tail && o.hang.r, p = now(o.attached ? o.ch : o.parts.torso), x = h ? h.x : p.x + 2.8 * (o.dir || 1), y = railAt(g.L, x);
    const low = h ? h.y : y - .55; if (y - low > .3) hook(x, y, low);
    for (const q of [-.2, .2]) { circ(x + q, railAt(g.L, x + q) + .16, .13); fill(INK); circ(x + q, railAt(g.L, x + q) + .16, .075); fill(STEEL2); }
    rr(x - .32, y - .2, .64, .24, .07); fill(INK); rr(x - .26, y - .15, .52, .14, .04); fill('#ff8f3f');
  }
}
// The suds Baron slides on: froth heaped along his belly, thickest at the front, with a wet streak left behind.
function suds(g) {
  const z = g.gait?.sled || 0; if (z < .03 || !g.attached) return; const p = now(g.ch), y = p.y - Sim.SOLES[0][2]; c.save(); if (g.dir < 0) { c.translate(p.x * 2, 0); c.scale(-1, 1); } c.globalAlpha *= Math.min(1, z * 1.4);
  c.lineCap = 'round'; seg(p.x - 2.6 * z, y + .05, p.x + .4, y + .05, 'rgba(214,240,250,.55)', .09); c.lineCap = 'butt';
  for (const [k, col] of [[.045, '#7fb4cf'], [0, '#eaf7fd']]) { c.beginPath(); for (let i = 0; i < 11; i++) { const x = p.x - 1.05 + i * .2, r = (.1 + .1 * seed(i + 3) + (i > 7 ? .03 : 0) + .025 * Math.sin(clock * 17 + i * 2.1)) * z + k; c.moveTo(x + r, y + .1); c.arc(x, y + .1, r, 0, TAU); } fill(col); }
  for (let i = 0; i < 5; i++) { const x = p.x - .9 + i * .43 + .04 * Math.sin(clock * 9 + i), r = .05 + .035 * seed(i + 20); circ(x, y + .2 + .05 * Math.sin(clock * 13 + i * 3), r); fill('rgba(255,255,255,.8)'); line('#a9d5ea', .016); }
  c.restore();
}
const GEAR = { baron: bottle, nan: iron, monty: tail, dot: parasol };

let air = null; // the soft light, when it is on
let alpha = 1, clock = 0, S = 1, tilt = null;
// A toy facing left is drawn as if it faced right, on a canvas turned over at x = flip.
// yaw: while it turns round, how far each part of it has come, from -1 (still the old way) through 0 (facing you) to 1. The head goes first and the legs last.
let flip = null, yaw = null;
const mirrored = x => flip === null ? x : 2 * flip - x, SIDE = { body: .22, legs: .1 }; // SIDE: how far out the arms and legs are, seen from the front
function at(b, f, pose, part = 'body', side = '') {
  if (b.u?.dyed) { const k = 1 - (clock - b.u.dyed) / .7; if (k <= 0) return; const g = f; f = () => { c.globalAlpha *= Math.min(1, k * 1.6); c.scale(.4 + .6 * k, .4 + .6 * k); g(); }; }
  c.save(); const w = yaw && !b.u.side && yaw;
  if (w) {
    let [x, y, a] = pose || [now(b).x, now(b).y, turned(b)]; if (tilt) { const u = x - tilt.x, v = y - tilt.y, p = Math.cos(tilt.a), q = Math.sin(tilt.a); [x, y, a] = [tilt.x + u * p - v * q, tilt.y + u * q + v * p, a + tilt.a]; }
    const k = Math.sin(w[part] * Math.PI / 2), n = Math.cos(w[part] * Math.PI / 2), i = Math.sin(a) * k, j = Math.cos(a); // points forward of the middle close in on it, and a leaning part looks shorter
    c.translate(w.x + (x - w.x) * k + (side ? (side === 'F' ? 1 : -1) * SIDE[part] * n : 0), y); c.rotate(Math.atan2(i, j)); c.scale(k < 0 ? -1 : 1, side ? Math.max(.6, Math.hypot(i, j)) : 1); K = Math.abs(k); N = n; f(); K = 1; N = 0; return c.restore();
  }
  if (tilt && !b.u.r) { c.translate(tilt.x, tilt.y); c.rotate(tilt.a); c.translate(-tilt.x, -tilt.y); }
  if (pose) { c.translate(pose[0], pose[1]); c.rotate(pose[2]); f(); return c.restore(); }
  { const p = now(b); c.translate(p.x, p.y); c.rotate(turned(b)); } if (b.u.side && b.u.side < 0 !== (flip !== null)) c.scale(-1, 1); f(); c.restore();
}
const now = b => { const p = b.getPosition(); return { x: mirrored(b.px + (p.x - b.px) * alpha), y: b.py + (p.y - b.py) * alpha }; };
// A soft shadow on whatever is underneath: ground, shelf, lift or bridge. It fades with height, so jumps are easier to judge.
function shadow(o, g) {
  if (air) return air.toy(c, o, g);
  const q = now(o.attached ? o.ch : o.parts.torso); let y = solid(g.L, q.x, 0) ? ground(g.L, q.x) : -1e9; if (y > q.y + .5) return;
  for (const b of g.shelves) { const p = now(b); if (Math.abs(p.x - q.x) < b.u.w / 2 && p.y + .2 < q.y + .3) y = Math.max(y, p.y + .2); }
  for (const b of g.props) if (b.u.k === 'plank') { const p = now(b); if (Math.abs(p.x - q.x) < b.u.w / 2 + .1 && p.y < q.y + .3) y = Math.max(y, p.y + .1); }
  const h = Math.max(0, q.y - y), k = 1 - h / 7; if (k <= 0) return;
  c.save(); c.globalAlpha = .3 * k; c.beginPath(); c.ellipse(q.x, y - .05, .55 * (.55 + .45 * k), .1, Math.atan2(ground(g.L, q.x + .5) - ground(g.L, q.x - .5), 1) * (h < 1.5 && Math.abs(y - ground(g.L, q.x)) < .1 ? 1 : 0), 0, TAU); fill('#0b1020'); c.restore();
}
// Hot dye eats a toy away in small bites, from the bottom up. What is left glows red along the edge, and the bites float off as crumbs.
const MELT = 1.15, BITE = .11, HALF = 2.3, TALL = 3.9; let vat;
function dissolve(g) {
  const s = Math.min(1.2, g.melted / MELT), q = now(g.attached ? g.ch : g.parts.torso), x0 = q.x - HALF, y0 = q.y - 1.1, m = c.getTransform(), k = Math.hypot(m.a, m.b), w = Math.ceil(HALF * 2 * k), h = Math.ceil(TALL * k), out = c;
  // Anything lying further off, like a limb already lost, stays as it is
  c.save(); c.beginPath(); c.rect(x0 - 60, y0 - 60, 120 + HALF * 2, 120 + TALL); c.rect(x0, y0, HALF * 2, TALL); c.clip('evenodd'); figure(g); c.restore(); if (s >= 1.2) return;
  vat ||= document.createElement('canvas'); if (vat.width < w || vat.height < h) { vat.width = Math.ceil(w * 1.2); vat.height = Math.ceil(h * 1.2); } c = vat.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, vat.width, vat.height);
  c.setTransform(k, 0, 0, -k, -x0 * k, (y0 + TALL) * k); figure(g); c.lineCap = 'butt'; const edge = new Path2D(), gone = new Path2D(), spots = g.connected.map(b => [now(b), .3]), was = g.eaten ?? 0; g.eaten = s;
  for (let i = 0; i * BITE < HALF * 2; i++) for (let j = 0; j * BITE < TALL; j++) {
    const n = seed(i * 57 + j * 131 + 7), at = .08 + .5 * Math.max(0, Math.min(1, (j * BITE - .5) / 2.3)) + .42 * n, x = x0 + (i + .5) * BITE, y = y0 + (j + .5) * BITE; if (s < at - .14) continue;
    const r = BITE * (.72 + .5 * seed(i * 13 + j * 71)), a = n * 6, bite = s < at ? edge : gone; bite.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); for (let e = 1; e < 5; e++) bite.lineTo(x + Math.cos(a + e * 1.257) * r, y + Math.sin(a + e * 1.257) * r); bite.closePath();
    if (was < at && s >= at && seed(i * 5 + j * 3) < .6 && spots.some(([p, d]) => Math.hypot(p.x - x, p.y + (d > .5 ? .4 : 0) - y) < d)) { const L = look(g.R.id); bits.push({ kind: 'crumb', x, y, vx: (x - q.x) * 1.1 + (seed(i + j * 9) - .5) * 1.6, vy: .5 + seed(i * 3 + j) * 1.6, r: .035 + .045 * n, a: n * 9, t: 0, life: .7 + n * .7, col: [L.top, L.skin, L.low, RED, '#ff8a7a', '#fff'][(i * 7 + j * 3) % 6] }); }
  }
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = s < .5 ? `rgba(229,52,47,${s * .5})` : 'rgba(229,52,47,.25)'; c.fillRect(x0, y0, HALF * 2, TALL); c.fillStyle = '#ff6a5c'; c.fill(edge); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(gone); c.globalCompositeOperation = 'source-over';
  c = out; c.save(); c.translate(x0, y0 + TALL); c.scale(1 / k, -1 / k); c.drawImage(vat, 0, 0, w, h, 0, 0, w, h); c.restore();
}
const doll = g => { worn = g.wear; if (g.melted >= 0) { dissolve(g); worn = null; return; } flash = g.t - (g.flash ?? -9) < .04; figure(g); if (g.R.power === 'soap') suds(g); flash = false; worn = null; };
// Your own best run, see-through. It is drawn in full on a sheet of its own first, or every overlap between its parts would show.
let sheet;
function faint(g) {
  const q = now(g.parts.torso), R = 2.6, m = c.getTransform(), k = Math.hypot(m.a, m.b), n = Math.ceil(R * 2 * k), out = c; if (!g.fade || Math.abs((m.a * q.x + m.e) - D * innerWidth / 2) > D * innerWidth / 2 + n) return;
  sheet ||= document.createElement('canvas'); if (sheet.width < n) sheet.width = sheet.height = Math.ceil(n * 1.2); c = sheet.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, n, n);
  c.setTransform(k, 0, 0, -k, (R - q.x) * k, (q.y + R) * k); c.save(); doll(g); c.restore(); c = out; c.save(); c.globalAlpha = .45 * g.fade; c.translate(q.x - R, q.y + R); c.scale(1 / k, -1 / k); c.drawImage(sheet, 0, 0, n, n, 0, 0, n, n); c.restore();
}
const TURN = { head: .15, body: .2, legs: .24 }; // seconds each part takes to come round
function figure(g) {
  const id = g.R.id, v = g.parts.head.getLinearVelocity(), mood = g.mood ? g.mood : g.nabbed >= 0 || g.melted >= 0 ? 'scared' : g.state === 'dead' ? 'dead' : g.state === 'won' ? 'happy' : (!g.attached || (g.started && !g.grounded) || v.length() > 13) ? 'scared' : 'happy';
  const q = now(g.attached ? g.ch : g.parts.torso), away = g.dodge > 0 ? Math.min(1, g.dodge * 8, (.5 - g.dodge) * 12 + .3) : 0;
  c.save(); if (away) { c.translate(q.x, q.y + .35 * away); c.scale(1 - .22 * away, 1 - .22 * away); c.translate(-q.x, -q.y); c.globalAlpha = 1 - .45 * away; }
  const dir = g.dir || 1, w = g.turning ||= { dir, t: clock, since: 9, head: dir, body: dir, legs: dir }, dt = clock - w.t; w.t = clock; if (dir !== w.dir) { w.dir = dir; w.since = 0; } else w.since += Math.max(0, dt);
  for (const k in TURN) w[k] = dt < 0 || dt > .5 ? dir : Math.max(-1, Math.min(1, w[k] + dir * 2 * dt / TURN[k]));
  if (dir < 0) { c.translate(q.x * 2, 0); c.scale(-1, 1); flip = q.x; }
  if (w.legs !== dir && g.attached && !g.hang) yaw = { x: q.x, head: w.head * dir, body: w.body * dir, legs: w.legs * dir };
  tilt = g.tilt && g.attached ? { x: q.x, y: q.y, a: g.tilt * dir } : null;
  if (g.squash && g.attached) { const s = Math.max(-.14, Math.min(.16, g.squash)), y = q.y - Sim.SOLES[0][2]; c.translate(q.x, y); c.scale(1 + s * .6, 1 - s); c.translate(-q.x, -y); }
  let loll = 0;
  if (g.attached) { const s = gait(g); g.bob = 0; if (!g.film) { const [hx, hy] = spot(g.parts.torso, 0, -.26), y = q.y - Sim.SOLES[0][2]; loll = s.loll; g.bob = s.hop; c.translate(0, s.hop); c.translate(q.x, y); c.scale(1 - s.puff * .7, 1 + s.puff); c.translate(-q.x, -y); c.translate(hx, hy); c.rotate(-s.rock); c.translate(-hx, -hy); } }
  const paint = {
    armB: () => limb(g, id, 'B', 1), armF: () => limb(g, id, 'F', 1), legB: () => limb(g, id, 'B', 0), legF: () => limb(g, id, 'F', 0),
    torso: () => torso(g, id), head: () => at(g.parts.head, () => { if (loll) { c.translate(0, -.24); c.rotate(loll); c.translate(0, .24); } head(id, mood); if (g.parts.head.u.torn) tuft(0, -.27, .1 * swell(g, g.parts.head.u)); }, undefined, 'head'),
    gear: () => GEAR[id](g),
  };
  // Threads still holding a torn part: they stretch thin, snap, and spring back
  for (const h of g.threads || []) {
    const [a, b] = [h.a.getWorldPoint(h.p), h.b.getWorldPoint(h.q)].map(p => ({ x: mirrored(p.x), y: p.y })), d = Math.hypot(b.x - a.x, b.y - a.y), k = h.snap ? 1 - (g.t - h.snap) / .3 : 1; if (k <= 0 || d > 6) continue;
    c.lineCap = 'round'; for (let i = -1; i < 2; i++) {
      const sag = (h.snap ? .5 : Math.max(0, .5 - d * .4)) + i * .07, w = i * .05, col = i ? '#fff' : LOOK[id].top; c.beginPath();
      if (h.snap) { const r = .5 * k * k; for (const [s, e] of [[a, b], [b, a]]) { c.moveTo(s.x + w, s.y); c.quadraticCurveTo(s.x + (e.x - s.x) * r * .5 + w, s.y + (e.y - s.y) * r * .5 - .12 * (1 - k), s.x + (e.x - s.x) * r + w * 3, s.y + (e.y - s.y) * r - .3 * (1 - k)); } } else { c.moveTo(a.x + w, a.y); c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - sag * .6, b.x - w, b.y); }
      line(col, .045 * Math.max(.45, 1 - d * .35));
    } c.lineCap = 'butt';
  }
  for (const k of LOOK[id].order) paint[k]();
  tilt = flip = yaw = null; c.restore();
}

// Dye pools, dripping pipes and loose threads are painted in dye.js, with the brushes from here.
const hot = Dye({ get c() { return c; }, get alpha() { return alpha; }, get flipped() { return flip !== null; }, mirrored, turned, fill, line, dash, circ, rr, poly, seg, seed, dark, now, button, INK, RED, RED2, STEEL, STEEL2, GREEN, GREEN2, GLOW });

/* ---------- Scenery ---------- */
// Every line in the scenery is a curve. Points that turn sharply, like the lip of a step, stay as corners.
function soft(p, first = true) {
  const n = p.length; first ? c.moveTo(p[0][0], p[0][1]) : c.lineTo(p[0][0], p[0][1]);
  for (let i = 1; i < n - 1; i++) {
    const [ax, ay] = p[i - 1], [bx, by] = p[i], [dx, dy] = p[i + 1], u = bx - ax, v = by - ay, s = dx - bx, t = dy - by;
    if ((u * s + v * t) / (Math.hypot(u, v) * Math.hypot(s, t) || 1) < .9) { c.lineTo(bx, by); continue; }
    c.lineTo((ax + bx) / 2, (ay + by) / 2); c.quadraticCurveTo(bx, by, (bx + dx) / 2, (by + dy) / 2);
  }
  if (n > 1) c.lineTo(p[n - 1][0], p[n - 1][1]);
}
const wave = (q, f, o) => .5 * Math.sin(q * f + o) + .3 * Math.sin(q * f * 1.83 + o * 2.1 + 1) + .2 * Math.sin(q * f * 3.1 + o * 3.7 + 2);
// Pictures of things that never change, kept between frames and laid down as they are. Drawing the room from scratch on every frame was most of the work, and too much for a big screen.
// u: how many screen pixels one unit is. box: left, top, right and bottom, in units. A picture is made a little larger than needed, so a slow zoom doesn't keep making new ones.
const kept = new Map(), spare = [], blank = () => spare.pop() || document.createElement('canvas'), toss = q => { if (spare.length < 6) spare.push(q); else q.width = q.height = 0; };
let D = 1, tickets = 0, redone = -1, made = ''; // D: canvas pixels to a screen pixel
function stamp(key, u, [l, t, r, b], x, y, paint) {
  const want = u * D; let e = kept.get(key);
  if (!e || (want > e.k * 1.12 || want < e.k * .7) && redone !== tickets) { // one that no longer fits is good enough for another moment, so only one of those is made again per frame
    if (e) redone = tickets; else kept.set(key, e = { pic: blank() }); e.k = want * 1.06; e.pic.width = Math.ceil((r - l) * e.k); e.pic.height = Math.ceil((b - t) * e.k); // setting the size wipes it
    const out = c; c = e.pic.getContext('2d'); c.setTransform(e.k, 0, 0, e.k, -l * e.k, -t * e.k); paint(); c = out;
  }
  e.used = tickets; const k = u / e.k; c.drawImage(e.pic, x + l * u, y + t * u, e.pic.width * k, e.pic.height * k);
}
function tidy() { if (++tickets % 60) return; for (const [key, e] of kept) if (tickets - e.used > 120) { kept.delete(key); toss(e.pic); } } // whatever has been out of sight for a couple of seconds
// A round gradient, worked out once and stretched to fit
const rounds = new Map(), round = (key, r0, stops) => { let q = rounds.get(key); if (q) return q; const n = 512; rounds.set(key, q = document.createElement('canvas')); q.width = q.height = n; const p = q.getContext('2d'), g = p.createRadialGradient(n / 2, n / 2, r0 * n / 2, n / 2, n / 2, n / 2); for (const [k, col] of stops) g.addColorStop(k, col); p.fillStyle = g; p.fillRect(0, 0, n, n); return q; };
const glow = (x, y, r, col, a = 1) => { c.globalAlpha = a; c.drawImage(round(col, 0, [[0, 'ff'], [.2, 'a0'], [.45, '48'], [.7, '16'], [1, '00']].map(([k, q]) => [k, col + q])), x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };
const fade = (y0, y1, stops) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };

// The things on the shelves. Drawn upright in screen pixels around their foot. k picks the colours.
const STAND = {
  // Finished toys, boxed for sale. They don't move. They can't.
  boxed(k, h, T) {
    const w = h * .36, fur = ['#d9b48c', '#c9a7a0', '#e3d3b6', '#a9b6cf'][k % 4]; rr(-w, -h * 1.15, w * 2, h * 1.15, h * .04); fill(T.threads[k % T.threads.length]); rr(-w * .8, -h * .98, w * 1.6, h * .8, h * .04); fill('#f8f4ff');
    rr(-w * .42, -h * .56, w * .84, h * .38, h * .1); fill(fur); for (const d of [-1, 1]) { circ(d * w * .36, -h * .84, h * .07); fill(dark(fur, .85)); rr(d * w * .5 - w * .13, -h * .52, w * .26, h * .22, h * .05); fill(dark(fur, .92)); } circ(0, -h * .7, h * .16); fill(fur); for (const d of [-1, 1]) { circ(d * h * .06, -h * .72, h * .02); fill(INK); } c.beginPath(); c.arc(0, -h * .68, h * .06, .3, Math.PI - .3); line(INK, h * .013);
    const a = c.globalAlpha; c.globalAlpha = a * .4; poly([[-w * .8, -h * .5], [-w * .2, -h * .98], [w * .15, -h * .98], [-w * .8, -h * .24]]); fill('#fff'); c.globalAlpha = a; rr(-w * .7, -h * .14, w * 1.4, h * .09, h * .02); fill('#fffaf0');
  },
  reject(k, h, T) { const w = h * .5, fur = ['#c99a6b', '#b98f86', '#d8c3a5']; for (const [i, x] of [-.5, .05, .55].entries()) { const y = -h * (.72 + seed(k + i) * .16), q = h * .15, col = fur[(k + i) % 3]; circ(x * w - q * .7, y - q * .7, q * .4); fill(dark(col, .85)); circ(x * w, y, q); fill(col); circ(x * w - q * .35, y, q * .13); fill(INK); circ(x * w + q * .35, y, q * .2); line(INK, h * .01); } c.beginPath(); c.moveTo(-w, -h * .68); c.lineTo(w, -h * .68); c.lineTo(w * .8, 0); c.lineTo(-w * .8, 0); c.closePath(); fill(T.metal); rr(-w * 1.06, -h * .72, w * 2.12, h * .09, h * .03); fill(T.wood[1]); c.save(); c.globalAlpha *= .6; seg(-h * .13, -h * .46, h * .13, -h * .2, T.stone, h * .05); seg(h * .13, -h * .46, -h * .13, -h * .2, T.stone, h * .05); c.restore(); },
  sack(k, h, T) { const w = h * .4, col = T.threads[k % T.threads.length]; for (let i = 0; i < 4; i++) { circ((i - 1.5) * w * .4, -h * (.82 + seed(k + i) * .08), h * .13); fill('#f6eee0'); } c.beginPath(); c.moveTo(-w * .8, 0); c.quadraticCurveTo(-w * 1.25, -h * .4, -w * .72, -h * .8); c.quadraticCurveTo(0, -h * .7, w * .72, -h * .8); c.quadraticCurveTo(w * 1.25, -h * .4, w * .8, 0); c.closePath(); fill(col); c.save(); c.globalAlpha *= .3; rr(-w * .5, -h * .5, w, h * .3, h * .03); fill('#fff'); c.restore(); },
  // Stuffing goes in at the top and comes out as toys
  hopper(k, h, T) { for (const d of [-1, 1]) seg(d * h * .36, 0, d * h * .3, -h * .7, T.metal, h * .05); for (let i = 0; i < 5; i++) { circ((i - 2) * h * .17, -h * (1.2 + seed(k + i) * .06), h * .14); fill('#f6eee0'); } c.beginPath(); c.moveTo(-h * .5, -h * 1.2); c.lineTo(h * .5, -h * 1.2); c.lineTo(h * .13, -h * .5); c.lineTo(h * .13, -h * .3); c.lineTo(-h * .13, -h * .3); c.lineTo(-h * .13, -h * .5); c.closePath(); fill(T.wood[0]); rr(-h * .54, -h * 1.24, h * 1.08, h * .1, h * .03); fill(T.wood[1]); circ(0, -h * .86, h * .1); fill('#f6eee0'); },
  spool(k, h, T) { const w = h * .36, col = T.threads[k % T.threads.length]; c.save(); rr(-w * 1.25, -h * .14, w * 2.5, h * .14, h * .04); fill(T.wood[0]); rr(-w * 1.25, -h, w * 2.5, h * .14, h * .04); fill(T.wood[0]); rr(-w, -h * .88, w * 2, h * .76, h * .06); fill(col); c.globalAlpha *= .16; for (let i = 1; i < 7; i++) seg(-w, -h * (.16 + i * .1), w, -h * (.12 + i * .1), '#000', h * .012); c.restore(); },
  jar(k, h, T) { const w = h * .4; c.save(); const a = c.globalAlpha; c.globalAlpha = a * .4; rr(-w, -h * .84, w * 2, h * .84, h * .12); fill('#fff'); c.globalAlpha = a; for (let i = 0; i < 13; i++) { circ((seed(k + i) - .5) * w * 1.55, -h * (.08 + (i / 13) * .5), h * .075); fill(T.threads[(k + i) % T.threads.length]); } rr(-w * .92, -h, w * 1.84, h * .15, h * .04); fill(T.wood[1]); c.restore(); },
  books(k, h, T) { let x = -h * .5; for (let i = 0; i < 5; i++) { const w = h * (.14 + seed(k + i) * .1), t = h * (.7 + seed(k + i * 3) * .3); rr(x, -t, w, t, h * .02); fill(T.threads[(k + i * 2) % T.threads.length]); x += w + h * .012; } },
  machine(k, h, T) { c.save(); rr(-h * .95, -h * .16, h * 1.9, h * .16, h * .04); fill(T.wood[0]); c.beginPath(); c.moveTo(h * .3, -h * .14); c.lineTo(h * .3, -h * .62); c.quadraticCurveTo(h * .28, -h * .72, h * .1, -h * .7); c.lineTo(-h * .42, -h * .66); c.lineTo(-h * .42, -h * .42); c.lineTo(-h * .7, -h * .42); c.lineTo(-h * .72, -h * .8); c.quadraticCurveTo(-h * .7, -h, -h * .5, -h); c.lineTo(h * .5, -h); c.quadraticCurveTo(h * .74, -h, h * .74, -h * .76); c.lineTo(h * .74, -h * .14); c.closePath(); fill(T.metal); circ(h * .84, -h * .72, h * .16); fill(T.wood[1]); seg(-h * .57, -h * .42, -h * .57, -h * .16, T.metal, h * .03); c.restore(); },
  yarn(k, h, T) { const r = h * .36, col = T.threads[k % T.threads.length]; for (const d of [-1, 1]) { seg(-d * r * .5, -r * .5, d * r * 1.25, -r * 2.5, T.wood[0], h * .035); circ(d * r * 1.25, -r * 2.5, h * .04); fill(T.wood[1]); } circ(0, -r * .96, r); fill(col); c.save(); c.clip(); c.globalAlpha *= .2; for (let i = -2; i < 3; i++) { c.beginPath(); c.arc(-r * 1.5, -r * 1.2 + i * r * .3, r * 1.7, -.6, .7); line('#000', h * .013); c.beginPath(); c.arc(r * .4 + i * r * .28, r * .7, r * 1.6, -2.4, -1.1); line('#000', h * .013); } c.restore(); },
  cushion(k, h, T) { const col = T.threads[k % T.threads.length], w = h * .52; for (let i = 0; i < 6; i++) { const x = (i - 2.5) * w * .26, y = -h * (.72 + seed(k + i) * .22); seg(x * .7, -h * .4, x, y, T.metal, h * .014); circ(x, y, h * .035); fill(T.threads[(k + i + 1) % T.threads.length]); } c.beginPath(); c.ellipse(0, -h * .28, w, h * .28, 0, 0, TAU); fill(col); c.save(); c.globalAlpha *= .22; for (const a of [.35, .72]) { c.beginPath(); c.ellipse(0, -h * .28, w * a, h * .28, 0, 0, TAU); line('#000', h * .013); } c.restore(); },
  form(k, h, T) { const col = T.threads[k % T.threads.length]; seg(0, 0, 0, -h * .4, T.wood[0], h * .04); for (const d of [-1, 1]) seg(0, -h * .1, d * h * .2, 0, T.wood[0], h * .035); c.beginPath(); c.moveTo(-h * .07, -h * 1.18); c.quadraticCurveTo(-h * .07, -h * 1.08, -h * .2, -h * 1.05); c.bezierCurveTo(-h * .3, -h * .9, -h * .13, -h * .82, -h * .13, -h * .7); c.quadraticCurveTo(-h * .14, -h * .58, -h * .23, -h * .38); c.quadraticCurveTo(0, -h * .31, h * .23, -h * .38); c.quadraticCurveTo(h * .14, -h * .58, h * .13, -h * .7); c.bezierCurveTo(h * .13, -h * .82, h * .3, -h * .9, h * .2, -h * 1.05); c.quadraticCurveTo(h * .07, -h * 1.08, h * .07, -h * 1.18); c.closePath(); fill(col); c.save(); c.globalAlpha *= .2; seg(0, -h * 1.1, 0, -h * .35, '#000', h * .012); c.restore(); circ(0, -h * 1.2, h * .075); fill(T.wood[1]); },
  // A crate of toys that haven't got away yet
  crate(k, h, T) {
    const w = h * .5, fur = ['#c99a6b', '#b98f86', '#d8c3a5', '#9f8f9c'];
    for (const [i, x] of [-.52, .02, .54].entries()) { const col = fur[(k + i) % 4], y = -h * (.62 + seed(k + i) * .14), q = h * .15; for (const d of [-1, 1]) { circ(x * w + d * q * .75, y - q * .75, q * .42); fill(dark(col, .85)); } circ(x * w, y, q); fill(col); c.beginPath(); c.ellipse(x * w, y + q * .32, q * .46, q * .34, 0, 0, TAU); fill('#f3e6d2'); for (const d of [-1, 1]) { circ(x * w + d * q * .38, y - q * .12, q * .12); fill(INK); } circ(x * w, y + q * .2, q * .12); fill(INK); }
    rr(-w, -h * .56, w * 2, h * .56, h * .03); fill(T.wood[1]); for (let i = 0; i < 3; i++) { rr(-w * 1.03, -h * (.56 - i * .185), w * 2.06, h * .155, h * .02); fill(T.wood[0]); }
  },
  iron(k, h, T) { c.beginPath(); c.moveTo(-h * .62, -h * .05); c.quadraticCurveTo(-h * .2, -h * .42, h * .42, -h * .42); c.lineTo(h * .5, -h * .05); c.closePath(); fill(T.threads[k % T.threads.length]); rr(-h * .64, -h * .07, h * 1.16, h * .08, h * .03); fill(T.metal); c.beginPath(); c.moveTo(-h * .12, -h * .38); c.quadraticCurveTo(-h * .1, -h * .66, h * .14, -h * .66); c.lineTo(h * .4, -h * .66); c.lineTo(h * .36, -h * .4); c.lineJoin = 'round'; line(T.metal, h * .085); },
};
// How far each of them reaches to the side and up, as a share of its height, so its picture is no bigger than it needs to be
const REACH = { boxed: [.4, 1.2], reject: [.56, 1.14], sack: [.54, 1.08], hopper: [.58, 1.46], spool: [.48, 1.03], jar: [.46, 1.03], books: [.8, 1.03], machine: [1.03, 1.03], yarn: [.54, 1], cushion: [.58, 1.02], form: [.34, 1.32], crate: [.56, 1.05], iron: [.68, .74] };
const CLOTHES = [
  (w, col) => { c.beginPath(); c.moveTo(-w * .28, 0); c.quadraticCurveTo(0, w * .16, w * .28, 0); c.lineTo(w * .72, w * .3); c.lineTo(w * .54, w * .56); c.lineTo(w * .36, w * .42); c.lineTo(w * .38, w * 1.25); c.lineTo(-w * .38, w * 1.25); c.lineTo(-w * .36, w * .42); c.lineTo(-w * .54, w * .56); c.lineTo(-w * .72, w * .3); c.closePath(); fill(col); },
  (w, col) => { rr(-w * .5, 0, w, w * 1.5, w * .06); fill(col); c.globalAlpha *= .5; for (const y of [1.18, 1.3]) { c.fillStyle = '#fff'; c.fillRect(-w * .5, w * y, w, w * .06); } },
  (w, col) => { c.beginPath(); c.moveTo(-w * .16, 0); c.lineTo(w * .16, 0); c.lineTo(w * .16, w * .6); c.quadraticCurveTo(w * .5, w * .7, w * .46, w * .9); c.quadraticCurveTo(w * .4, w, w * .1, w * .96); c.quadraticCurveTo(-w * .16, w * .94, -w * .16, w * .7); c.closePath(); fill(col); },
];
// How far down the scenery can be seen, on screen. Unless there is a gap in view, the ground hides everything below its lowest point, and painting that would only cost time.
function horizon(L, x0, x1, H, cam) {
  const i = L.top.findIndex((p, i) => (!i || p[0][0] < x0 - 1) && (i === L.top.length - 1 || p[p.length - 1][0] > x1 + 1)); if (i < 0) return H;
  let y = Math.min(ground(L, x0 - 1), ground(L, x1 + 1)); for (const q of L.top[i]) if (q[0] > x0 - 1 && q[0] < x1 + 1) y = Math.min(y, q[1]);
  return Math.max(0, Math.min(H, Math.ceil(cam.oy + cam.sy + (cam.y - y) * S) + 3));
}
// The wall with its paper and the light round the windows never changes, so it is one picture, two windows wide, that repeats along the room.
// It is all soft, so it is kept a little coarser than the rest. y: units from the middle of the screen.
const PANE = [230, 290, 640], wall = {};
function papered(T, z, H) {
  const [w, h, st] = PANE, soft = Math.max(D * .4, Math.min(D, .75)) * z, up = (H * .5 + 40) / z, down = T.land[0].roll ? H * .5 / z : 34;
  if (wall.id === T.id && wall.H === H && up <= wall.up && down <= wall.down && soft < wall.k * 1.3 && soft > wall.k * .6) return wall;
  const pic = wall.pic ||= document.createElement('canvas'), wide = st * 2, tall = Math.ceil(up * 1.3) + Math.ceil(down * 1.3), k = pic.width = Math.round(wide * soft); Object.assign(wall, { id: T.id, H, up: Math.ceil(up * 1.3), down: Math.ceil(down * 1.3), k: k / wide }); pic.height = Math.round(tall * wall.k);
  const out = c; c = pic.getContext('2d', { alpha: false }); c.setTransform(wall.k, 0, 0, pic.height / tall, 0, wall.up * pic.height / tall);
  c.fillStyle = fade(-H * .5 / z, H * .25 / z, T.sky); c.fillRect(0, -wall.up, wide, tall);
  if (T.paper) { // the pattern is stretched a hair, so that it meets itself where the picture repeats
    const n = 2 * Math.round(wide / (T.paper === 'stripes' ? 54 : T.paper === 'tiles' ? 58 : 46) / 2), p = wide / n; c.fillStyle = T.sky[2]; c.globalAlpha = .16;
    for (let i = 0; i <= n; i++) if (T.paper === 'stripes') c.fillRect(i * p, -wall.up, p * .5, tall); else for (let j = -Math.ceil(wall.up / p) - 1; j * p < wall.down; j++) { if (T.paper === 'tiles') rr(i * p, j * p, p * .92, p * .92, 3); else circ(i * p, (j + (i & 1 ? .5 : 0)) * p, 4.5); c.fill(); }
    c.globalAlpha = 1;
  }
  if (T.window) for (let i = -1; i < 3; i++) glow(i * st + 180 + w / 2, -h - 28 + h / 2, h * 1.15, T.window[1], T.moon ? .18 : .3); // tall windows let the light in
  c = out; return wall;
}
function pane(T, k, z, x, y) { // one of the two windows in the picture above: with the moon in it, or without
  const [w, h] = PANE; stamp('window' + T.id + k, z, [-24, -13, w + 24, h + 19], x, y, () => {
    rr(-11, -11, w + 22, h + 22, 8); fill(T.wood[1]); c.fillStyle = fade(0, h, T.window); c.fillRect(0, 0, w, h);
    if (T.moon) { for (let i = 0; i < 9; i++) { circ(w * seed(k * 9 + i), h * seed(k * 7 + i + 50) * .9, 1 + seed(i + k) * 1.2); fill('rgba(255,250,225,.6)'); } if (!k) { const X = w * .74, Y = h * .64; glow(X, Y, 60, '#f3efd9', .25); circ(X, Y, 19); fill('#f3efd9'); } }
    seg(w / 2, 0, w / 2, h, T.wood[1], 8.8); seg(0, h * .5, w, h * .5, T.wood[1], 8.8); rr(-22, h, w + 44, 16.5, 4); fill(T.wood[0]);
  });
}
function backdrop(W, H, T, cam, t) {
  const z = S / 40, near = (q, par) => (q - cam.x * par) * z + cam.ox, far = (x, par) => (x - cam.ox) / z + cam.x * par; // each layer is measured from the camera's own spot, so zooming never makes it slide
  const low = T.land[0].roll ? H : Math.max(0, Math.min(H, H * T.land[0].base + cam.y * T.land[0].par * .55 + 1)), [w, h, st] = PANE, mid = H * .5 + cam.y * 2.2; // low: the shelves hide the wall below this
  { const P = papered(T, z, H), top = mid - P.up * z, tall = (P.up + P.down) * z; if (top > 0) { c.fillStyle = T.sky[0]; c.fillRect(0, 0, W, top + 1); }
    const a = Math.max(0, top), show = Math.min(low, top + tall) - a, q = P.pic.height / tall; if (show > 0) for (let i = Math.floor(far(0, 4) / (st * 2)); near(i * st * 2, 4) < W; i++) { const l = Math.round(near(i * st * 2, 4) * D) / D, r = Math.round(near((i + 1) * st * 2, 4) * D) / D; c.drawImage(P.pic, 0, (a - top) * q, P.pic.width, show * q, l, a, r - l, show); } }
  const panes = [], place = (l, li, f) => { // panes: where the glass is. place: goes along the things that stand on a shelf
    for (let k = Math.floor(far(-200, l.par) / l.gap) - 1; near(k * l.gap, l.par) < W + 200; k++) if (seed(k + li * 31) >= l.skip) f(k, near(k * l.gap + seed(k + li) * l.gap * .45, l.par), z * l.size * (.72 + .5 * seed(k + 12)));
  }, shelfTop = l => H * l.base + cam.y * l.par * .55;
  if (air && !T.land[0].roll) place(T.land[0], 0, (k, x, h) => air.behind(c, x, shelfTop(T.land[0]), h, .42)); // before the windows, since no shadow falls on glass
  if (T.window) {
    if (made !== T.id + D) { made = T.id + D; for (const k of [0, 1]) pane(T, k, z, W * 2, 0); } // both are made as the level opens, not halfway through a run
    for (const k of [0, 1]) { const e = kept.get('window' + T.id + k); if (e) e.used = tickets; } // and kept until the level is left
    for (let k = Math.floor(far(-w * z * 2, 4) / st); near(k * st, 4) < W + 60; k++) { const x = near(k * st + 180, 4), y = mid - (h + 28) * z; if (x > W + 60 || x < -w * z - 60) continue; panes.push([x, y, w * z, h * z]); pane(T, k & 1, z, x, y); }
  }
  if (T.fluffy) for (let i = 0; i < 34; i++) { const n = W + 60, x = ((seed(i) * n + t * (6 + 10 * seed(i + 3)) - cam.x * 5) % n + n) % n - 30, y = (seed(i + 200) * H + 14 * Math.sin(t * .6 + i) + H - t * 7 * seed(i + 8) % H) % H, q = (2 + seed(i + 90) * 4) * z; c.globalAlpha = .3; circ(x, y, q); fill('#fff'); circ(x + q, y + q * .3, q * .7); fill('#fff'); } c.globalAlpha = 1; // loose stuffing in the air
  if (T.line) { // the washing sways a little
    const y = q => H * .13 + cam.y * 3.4 + 16 * z * Math.sin(q * .0085), p = []; for (let x = -40; x <= W + 60; x += 40) p.push([x, y(far(x, 8))]); c.beginPath(); soft(p); line('#ffffff', 2.5 * z);
    for (let k = Math.floor(far(-80, 8) / 92); near(k * 92, 8) < W + 80; k++) { if (seed(k + 14) < .2) continue; c.save(); c.translate(near(k * 92, 8), y(k * 92)); c.rotate(.09 * Math.sin(t * 1.7 + k)); CLOTHES[seed(k + 3) * 3 | 0]((34 + seed(k + 8) * 12) * z, T.threads[(seed(k + 21) * T.threads.length) | 0]); c.restore(); }
  }
  if (air && !T.fluffy) air.lint(c, W, H, z, cam, t, T.stitch, panes);
  for (const [li, l] of T.land.entries()) {
    const top = H * l.base + cam.y * l.par * .55, at = q => top - (l.roll ? z * l.roll * wave(q, l.f, li * 1.7 + 1) : 0);
    if (air && li && !l.roll) { const y = shelfTop(T.land[li - 1]); c.save(); c.beginPath(); c.rect(0, y, W, Math.max(0, H - y)); c.clip(); place(l, li, (k, x, h) => air.behind(c, x, top, h, .32)); c.restore(); } // and these fall on the shelf behind
    if (l.stand) for (let k = Math.floor(far(-200, l.par) / l.gap) - 1; near(k * l.gap, l.par) < W + 200; k++) { if (seed(k + li * 31) < l.skip) continue; const q = k * l.gap + seed(k + li) * l.gap * .45; const what = l.stand[(seed(k + 70) * l.stand.length) | 0], [side, up] = REACH[what], h = l.size * (.72 + .5 * seed(k + 12)); stamp('stand' + T.id + li + '/' + k, z, [-side * h, -up * h, side * h, 3], near(q, l.par), at(q) + (l.roll ? 4 : 1) * z, () => STAND[what](Math.floor(seed(k + 40) * 997), h, T)); }
    c.fillStyle = T.sky[1]; c.globalAlpha = li ? .07 : .14; c.fillRect(0, 0, W, Math.max(0, top + (l.roll || 0) * z)); c.globalAlpha = 1; // the veil: further things are fainter
    c.beginPath(); if (l.roll) { const p = []; for (let x = -40; x <= W + 60; x += 26) { const q = Math.floor(far(x, l.par) / 26) * 26; p.push([near(q, l.par), at(q)]); } soft(p); c.lineTo(W + 90, H + 20); c.lineTo(-90, H + 20); } else { const next = T.land[li + 1], low = next && !next.roll ? Math.min(H, shelfTop(next) + 1) : H; c.rect(0, top, W, Math.max(0, low - top)); } c.closePath(); fill(air && !l.roll ? air.board(c, top, z, l.col, l.foot, mix) : fade(top, top + 170 * z, [l.col, l.foot]));
    if (l.lip) { c.fillStyle = l.lip; c.fillRect(0, top, W, 7 * z); c.globalAlpha = .25; c.fillStyle = '#fff'; c.fillRect(0, top, W, 2 * z); c.globalAlpha = 1; }
    if (air && !l.roll) place(l, li, (k, x, h) => air.foot(c, x, top, h, z));
  }
}
// Distance along the drawn ground, so that seams never crawl as the view moves
const cut = new WeakMap();
function runs(L) { let r = cut.get(L); if (!r) { let d = 0, z = null; cut.set(L, r = L.top.map(p => p.map(q => { if (z) d += Math.abs(q[0] - z[0]) + Math.abs(q[1] - z[1]) < .001 ? 0 : Math.hypot(q[0] - z[0], q[1] - z[1]); z = q; return d; }))); } return r; }
// The inside and the surface of a stretch of ground from l to r. The path of its outline comes from edge(depth).
// Patches of false ground use this too, so nothing gives them away.
function earth(L, T, l, r, y0, bottom, edge, close, phase) {
  c.beginPath(); edge(0); close(); c.fillStyle = fade(y0, y0 - 7, T.soil); c.fill();
  c.save(); c.clip(); c.lineJoin = 'round';
  for (const [d, amp, f] of [[1.5, .2, .5], [2.9, .3, .37], [4.6, .4, .29]]) { // soft bands follow the lie of the land
    const q = []; for (let x = Math.floor(l) - 2; x <= r + 2; x++) q.push([x, ground(L, x) - d + amp * Math.sin(x * f + d)]);
    c.beginPath(); soft(q); c.lineTo(r + 3, bottom - 9); c.lineTo(l - 3, bottom - 9); c.closePath(); c.globalAlpha *= .5; fill(T.band); c.globalAlpha *= 2;
  }
  if (T.grid) { c.globalAlpha *= .22; for (let x = Math.ceil((l - 1) / 1.2) * 1.2; x < r + 1; x += 1.2) seg(x, y0 + 30, x, bottom, T.light, .035); for (let n = 1; n < 9; n++) { const q = []; for (let x = Math.floor(l) - 2; x <= r + 2; x++) q.push([x, ground(L, x) - n * 1.2]); c.beginPath(); soft(q); line(T.light, .035); } c.globalAlpha /= .22; }
  if (T.patches) for (let k = Math.floor(l / 2.4) - 1; k * 2.4 < r + 1; k++) for (let n = 0; n < 4; n++) { if ((k + n) & 1) continue; const x = k * 2.4, y = ground(L, x + 1.2) - .2 - n * 2.4; c.globalAlpha *= .3; c.fillStyle = T.threads[Math.floor(seed(k + n * 9) * T.threads.length)]; c.fillRect(x, y - 2.4, 2.4, 2.4); c.globalAlpha /= .3; }
  else for (let k = Math.floor(l / 3.4) - 1; k * 3.4 < r + 1; k++) { // lost buttons
    if (seed(k + 31) < .5) continue; const x = k * 3.4 + seed(k + 5) * 2, y = ground(L, x) - 1.5 - seed(k + 8) * 3, w = .22 + seed(k + 2) * .2; c.globalAlpha *= .4; circ(x, y, w); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.moveTo(x + i * w * .3 + w * .13, y + j * w * .3); c.arc(x + i * w * .3, y + j * w * .3, w * .13, 0, TAU); } c.fillStyle = T.stone; c.fill('evenodd'); c.globalAlpha /= .4;
  }
  c.beginPath(); edge(.1, 0); line('rgba(0,0,0,.14)', 1.1);
  c.lineCap = 'round'; c.beginPath(); edge(0, .7); line(T.edge, T.cap * 2);
  c.beginPath(); edge(0, .7); line(T.light, .13); c.lineCap = 'butt';
  if (T.seam) { c.beginPath(); edge(T.cap * .62, 0); c.lineDashOffset = phase; dash(T.stitch, .04, .28, .22); }
  if (T.shiny) { c.globalAlpha *= .85; c.beginPath(); edge(.05, 0); c.lineDashOffset = phase; dash('#fff', .06, 1.7, 1.3); }
  c.lineDashOffset = 0; c.restore();
}
let level0 = 0; // the height that the soil's shading is measured from, shared by everything drawn in one frame
function terrain(L, T, x0, x1, bottom) {
  const dist = runs(L), y0 = level0 = ground(L, (x0 + x1) / 2), R = .22;
  L.chains.forEach((ch, i) => {
    const p = L.top[i], a = p[0], b = p[p.length - 1], last = i === L.chains.length - 1; if (b[0] < x0 - 1 && !last || a[0] > x1 + 1 && i) return;
    let m = 0; while (m < p.length - 2 && p[m + 1][0] < x0 - 3) m++; let n = m; while (n < p.length - 1 && p[n][0] < x1 + 3) n++;
    const see = p.slice(m, n + 1), l = Math.max(x0 - 2, i ? a[0] : -60), r = Math.min(x1 + 2, last ? b[0] + 60 : b[0]), start = !m, stop = n === p.length - 1;
    if (start && i) see[0] = [a[0] + R, a[1]]; if (stop && !last) see[see.length - 1] = [b[0] - R, b[1]]; // the lips of a gap are rounded off
    // side: how far the outline turns down into a gap. 0 runs straight out to the edge.
    const edge = (d, side = 40) => {
      const q = see.map(([x, y]) => [x, y - d]); let first = true;
      if (start) { first = false; if (i && !side) c.moveTo(a[0], a[1] - d); else if (i) { c.moveTo(a[0] + d, a[1] - side); c.lineTo(a[0] + d, a[1] - R); c.quadraticCurveTo(a[0] + d, a[1] - d, q[0][0], q[0][1]); } else { c.moveTo(-60, a[1] + 7 - d); c.lineTo(a[0], a[1] + 7 - d); } }
      soft(q, first); if (stop) { if (last) { c.lineTo(b[0], b[1] + 7 - d); c.lineTo(b[0] + 60, b[1] + 7 - d); } else if (side) { c.quadraticCurveTo(b[0] - d, b[1] - d, b[0] - d, b[1] - R); c.lineTo(b[0] - d, b[1] - side); } else c.lineTo(b[0], b[1] - d); }
    };
    const close = () => { c.lineTo(last && stop ? b[0] + 60 : stop ? b[0] : see[see.length - 1][0], bottom); c.lineTo(start ? i ? a[0] : -60 : see[0][0], bottom); c.closePath(); };
    earth(L, T, l, r, y0, bottom, edge, close, dist[i][m]);
  });
}
function solid(L, x, m) { for (const p of L.top) if (x > p[0][0] + m && x < p[p.length - 1][0] - m) return true; return null; }

/* ---------- Props ---------- */
function blade(r) {
  c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, k = i % 2 ? r : r * .9; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); fill(STEEL);
  circ(0, 0, r * .84); fill('#d5dbe8'); c.beginPath(); c.arc(0, 0, r * .84, .5, 2); c.arc(0, 0, r * .4, 2, .5, true); fill('#fff'); c.beginPath(); c.arc(0, 0, r * .84, 3.6, 5.1); c.arc(0, 0, r * .4, 5.1, 3.6, true); fill(STEEL2);
  circ(0, 0, r * .4); fill(RED); circ(0, 0, r * .16); fill('#fff');
}
// The hot press: a head on a rod, drawn exactly where add_press in sim.js burns. The plate stays put, because that is what you duck under,
// while the block above it pumps down onto it and lets off steam, so it never looks switched off.
function hotPress(x, y, w, top, t) {
  const h = top || 1.5, l = x - w / 2, s = (t + x * .37) % 1.5, up = s < .12 ? 1 - s / .12 : s < .5 ? 0 : Math.min(1, (s - .5) / .8), lift = .06 + .2 * up * up * (3 - 2 * up), hit = Math.max(0, 1 - s / .6);
  if (!top) { seg(x, y + h - .2, x, y + 18, STEEL, .3); seg(x - .05, y + h - .2, x - .05, y + 18, STEEL2, .08); for (let q = 1.9; q < 9; q += .9) seg(x - .15, y + q, x + .15, y + q, RED, .1); }
  else seg(x, y + h - .1, x, y + 2.15, STEEL, .3); // bolted to the underside of the shelf
  for (const o of [-1, 1]) seg(x + o * (w / 2 - .2), y + .2, x + o * (w / 2 - .2), y + .6, STEEL2, .1); // guide pins, seen when the block is up
  const b = y + .22 + lift, k = h - .5; rr(l, b, w, k, .14); fill(GLOW); rr(l + .035, b + .035, w - .07, k - .07, .12); fill(RED); rr(l + .1, b + .1, w - .2, k - .2, .1); fill('#36405a'); rr(l + .2, b + k / 2 - .22, w - .4, .44, .08); fill(INK);
  for (const o of [-.1, .1]) { rr(l + .3, b + k / 2 + o - .045, w - .6, .09, .04); fill(RED2); c.globalAlpha = .25 + .75 * hit; rr(l + .3, b + k / 2 + o - .045, w - .6, .09, .04); fill('#ffb35c'); c.globalAlpha = 1; } // coils flare as it presses
  rr(l, y, w, .3, .06); fill(RED); rr(l, y, w, .09, .04); fill(GLOW);
  if (s > .1 && s < .9) { const o = (s - .1) / .8; for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { c.globalAlpha = (1 - o) * .55; circ(x + e * (w / 2 + .1 + o * (.35 + i * .18)), y + .22 + i * .1 + o * .3, .08 + o * .12); fill('#fff'); } c.globalAlpha = 1; }
}
// A villain in the middle of a dodge is painted on a layer of its own, then laid down see-through and a little smaller, like a rider's dodge.
// The layer keeps overlapping pieces from showing through each other.
let veil = null;
function dodging(k, x, y, paint) { // x, y: its feet
  if (!(k > .02)) return paint();
  const out = c, m = out.getTransform(), s = m.a, W = Math.ceil(11 * s), H = Math.ceil(10.5 * s), px = Math.round(m.a * (x - 6) + m.e), py = Math.round(m.d * (y + 9) + m.f); if (px > out.canvas.width || px + W < 0 || py > out.canvas.height || py + H < 0) return;
  veil ??= document.createElement('canvas'); if (veil.width < W || veil.height < H) { veil.width = Math.ceil(W * 1.2); veil.height = Math.ceil(H * 1.2); } // with room to spare, so zooming in doesn't make a new one every frame
 
  c = veil.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, veil.width, veil.height); c.setTransform(m.a, 0, 0, m.d, m.e - px, m.f - py); foes.on(c); paint(); c = out; foes.on(c);
  const z = 1 - .1 * k; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - .5 * k; c.drawImage(veil, 0, 0, W, H, px + W * (6 / 11) * (1 - z), py + H * (9 / 10.5) * (1 - z), W * z, H * z); c.restore();
  c.save(); c.globalAlpha = .6 * k; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const q = x - 2.6 - seed(i + 3) * 1.4; seg(q - 1 - seed(i) * 1.4, y + .7 + i * .75, q, y + .7 + i * .75, '#fff', .07); } c.restore();
}
// Wings cut from whatever cloth was lying about. They unfold wherever the floor runs out. k: how far, t: time, x, y: where they are sewn on.
function wings(k, t, x, y, cols) {
  if (!(k > .02)) return; const flap = Math.sin(t * 13);
  for (const [far, lag] of [[1, .5], [0, 0]]) {
    c.save(); c.translate(x + far * .5, y + far * .15); c.rotate(-.2 - flap * .5 * k + far * .22 + (1 - k) * 1.1 + lag * .1); c.scale(k, k * (.8 + .2 * Math.abs(flap)));
    const rib = [[-1.5, 2.5], [-3.1, 1.75], [-3.7, .35], [-2.9, -.75]]; c.beginPath(); c.moveTo(0, .35); c.quadraticCurveTo(-.4, 1.7, ...rib[0]); for (let i = 1; i < 4; i++) { const [a, b] = rib[i - 1], [d, e] = rib[i]; c.quadraticCurveTo((a + d) * .41, (b + e) * .41, d, e); } c.quadraticCurveTo(-1.3, -.7, 0, -.35); c.closePath();
    c.lineJoin = 'round'; line(INK, .24); fill(far ? dark(cols[0], .62) : cols[0]); c.save(); c.clip();
    poly([[0, 0], rib[1], [-4.4, 1.4], rib[2]]); fill(far ? dark(cols[1], .62) : cols[1]); poly([[0, 0], rib[3], [-2.6, -1.6], [0, -1]]); fill(far ? dark(cols[2], .62) : cols[2]); c.restore();
    for (const r of rib) { c.beginPath(); c.moveTo(0, 0); c.lineTo(r[0] * .93, r[1] * .93); dash('#f4ecd8', .06, .15, .11); } c.restore();
  }
}
// Throwing somebody over its shoulder: it dips forward to get under them, then flings itself back
function heave(u, t) { const s = t - (u.heave ?? -9); return s < .12 ? -.22 * s / .12 : s < .8 ? (.42 * Math.sin(Math.min(1, (s - .12) / .16) * 1.571) - .22 * Math.max(0, 1 - (s - .12) / .16)) * (1 - Math.max(0, s - .28) / .52) : 0; }
// The Machine: the factory's oldest sewing machine, off its table and after its toys. It bites as it rolls.
function machine(b, t) {
  const q = now(b), a = b.pa + (b.getAngle() - b.pa) * alpha, bite = Math.abs(Math.sin(a * 2.2 + t * 5 * (b.u.peer || 0))), hop = Math.abs(Math.sin(a * 2.2 + .6)) * .1 + (b.u.hop || 0), DEEP = '#7d1518', air = b.u.air || 0;
  c.save(); c.translate(q.x, q.y - 2.2 + hop); c.lineJoin = 'round';
  c.globalAlpha = .25 * (1 - air); c.beginPath(); c.ellipse(0, .04 - hop, 2.7, .16, 0, 0, TAU); fill('#0b1020'); c.globalAlpha = 1;
  c.translate(0, air * (.45 + Math.sin(t * 5) * .15)); c.translate(0, 2); c.rotate(-.1 * air - .5 * (b.u.lean || 0) + heave(b.u, t)); c.translate(0, -2); wings(air, t, -1.5, 3.1, ['#7f8fc4', '#5f8f98', '#b98aa8']);
  c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-1.9, 3.4 - i * .5); c.bezierCurveTo(-2.8, 3.3 + Math.sin(t * 7 + i) * .4, -3.4, 2.8 - i * .3 + Math.sin(t * 6 + i * 2) * .5, -4.3 - i * .3, 2.6 - i * .4 + Math.sin(t * 5 + i) * .5); line(['#f4ecd8', '#5bb8b0', '#efc98a'][i], .07); } c.lineCap = 'butt'; // torn threads trailing behind
  for (const x of [-1.45, 1.35]) { circ(x, .55, .55); fill(INK); circ(x, .55, .43); fill('#c98a50'); circ(x, .55, .15); fill(INK); c.save(); c.translate(x, .55); c.rotate(a * 2.4); for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); seg(.17, 0, .4, 0, '#7a4a22', .08); } c.restore(); } // cotton reels for wheels
  rr(-2.35, .7, 4.85, .85, .28); fill(INK); rr(-2.24, .8, 4.63, .65, .2); fill(RED2); rr(-2.24, 1.2, 4.63, .25, .1); fill(RED);
  for (let i = 0; i < 6; i++) poly([[.02 + i * .39, 1.42], [.34 + i * .39, 1.42], [.18 + i * .39, 1.92]]), fill(INK), poly([[.07 + i * .39, 1.42], [.29 + i * .39, 1.42], [.18 + i * .39, 1.82]]), fill(SHINE); // lower teeth
  // The post and the long arm are the back of its head; the arm swings down to bite
  rr(-2.1, 1.3, 1.75, 2.9, .4); fill(INK); rr(-2, 1.35, 1.55, 2.75, .32); fill(RED2);
  c.save(); c.translate(-1.2, 3.5); c.rotate(.2 - bite * .27); c.translate(1.2, -3.5);
  rr(1.35, 1.75, .1, .95, .03); fill(STEEL2); poly([[1.35, 1.8], [1.45, 1.8], [1.4, 1.35]]); fill('#fff');
  for (let i = 0; i < 6; i++) poly([[.02 + i * .39, 2.72], [.34 + i * .39, 2.72], [.18 + i * .39, 2.2]]), fill(INK), poly([[.07 + i * .39, 2.72], [.29 + i * .39, 2.72], [.18 + i * .39, 2.31]]), fill(SHINE);
  c.beginPath(); c.moveTo(-2.1, 3); c.lineTo(-2.1, 4.3); c.quadraticCurveTo(-2.1, 4.95, -1.4, 4.95); c.lineTo(1.7, 4.8); c.quadraticCurveTo(2.62, 4.7, 2.62, 3.9); c.lineTo(2.62, 2.85); c.quadraticCurveTo(2.6, 2.6, 2.35, 2.6); c.lineTo(-.4, 2.6); c.closePath(); fill(RED); line(INK, .13);
  c.beginPath(); c.moveTo(-1.8, 4.62); c.lineTo(1.7, 4.5); dash('rgba(255,255,255,.75)', .05, .2, .15); rr(-.75, 4.9, .9, .16, .05); fill(INK); rr(-.6, 5.02, .6, .62, .08); fill('#5bb8b0'); for (let i = 1; i < 4; i++) seg(-.6, 5 + i * .15, 0, 5.04 + i * .15, '#2f7f86', .03); rr(-.7, 5.6, .8, .14, .05); fill(INK); // its spool
  for (const [x, r] of [[.78, .47], [1.88, .4]]) { circ(x, 3.72, r); fill(INK); circ(x, 3.72, r - .08); fill('#fff'); circ(x + r * .3, 3.66, r * .36); fill(INK); circ(x + r * .4, 3.76, r * .1); fill('#fff'); }
  poly([[.2, 4.42], [1.3, 3.98], [1.28, 4.24], [.24, 4.62]]); fill(INK); poly([[2.42, 4.36], [1.46, 3.98], [1.46, 4.24], [2.4, 4.56]]); fill(INK);
  c.restore();
  c.save(); c.translate(-2.2, 3.3); c.rotate(a * 1.6); circ(0, 0, .72); fill(INK); circ(0, 0, .6); fill(STEEL2); circ(0, 0, .42); fill(DEEP); for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); seg(0, 0, .5, 0, STEEL2, .12); } circ(0, 0, .14); fill(INK); c.restore(); // the hand wheel
  c.restore();
}
// The Patchwork Elder: a recalled teddy that never got out. It holds itself together with bits of newer toys, and it has brought scissors.
function elder(b, t) {
  const q = now(b), a = (b.pa + (b.getAngle() - b.pa) * alpha) * -1.15, air = b.u.air || 0, s = Math.sin(a) * (1 - air) + (.3 + Math.sin(t * 9) * .28) * air, bob = Math.abs(Math.cos(a)) * .22 * (1 - air), peer = b.u.peer || 0, snip = .1 + .3 * Math.abs(Math.sin(a * 1.5 + t * 5 * peer)), FUR = '#8b6a52', OLD = '#6a4d3e', SKIN = '#cdb08c';
  const out = (col, w = .12) => { c.save(); c.lineJoin = 'round'; line(INK, w * 2); c.restore(); fill(col); };
  const sew = (...p) => { c.beginPath(); p.forEach(([x, y]) => c.lineTo(x, y)); dash('#f4ecd8', .05, .13, .1); };
  const leg = (x, k, col) => { c.save(); c.translate(x, 1.55 + bob); c.rotate(k * .62); rr(-.45, -1.15, .9, 1.5, .42); out(col); c.translate(.16, -1.12 + Math.max(0, -k) * .1); c.rotate(-k * .4); c.beginPath(); c.ellipse(.1, -.1, .72, .36, 0, 0, TAU); out(col); c.restore(); };
  const tuft = (x, y, r) => { for (const [i, j, k] of [[-.6, 0, .7], [.5, .15, .75], [0, .5, .8], [0, 0, .8]]) { circ(x + i * r, y + j * r, r * k); fill(i || j ? '#e6e0d6' : '#fffaf0'); } };
  c.save(); c.translate(q.x, q.y - 2.2);
  c.globalAlpha = .25 * (1 - air); c.beginPath(); c.ellipse(-.2, .04, 2.3, .16, 0, 0, TAU); fill('#0b1020'); c.globalAlpha = 1; c.translate(0, (b.u.hop || 0) + air * (.45 + Math.sin(t * 5) * .15)); c.translate(0, 2); c.rotate(-.1 * air - .5 * (b.u.lean || 0) + heave(b.u, t)); c.translate(0, -2);
  wings(air, t, -1.35, 3, ['#5f8f98', '#8d7093', '#a9793f']);
  leg(-.35, -s, OLD);
  c.translate(0, bob); c.rotate(-.05 + s * .035);
  c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-1.5, 3.1 - i * .55); c.bezierCurveTo(-2.1, 3.1 - i * .5 + Math.sin(t * 7 + i) * .25, -2.5, 2.6 - i * .4 + Math.sin(t * 6 + i * 2) * .3, -3.1 - i * .25, 2.7 - i * .5 + Math.sin(t * 5 + i) * .35); line(['#f4ecd8', '#5bb8b0', '#efc98a'][i], .07); } // it is coming undone
  // The body, and the pieces it took from others
  c.beginPath(); c.ellipse(-.45, 2.35, 1.42, 1.5, -.2, 0, TAU); out(FUR); c.save(); c.clip();
  poly([[-2.2, 3.2], [-.9, 3.5], [-.7, 2.5], [-2.1, 2.2]]); fill('#5f8f98'); sew([-2.2, 2.2], [-.7, 2.5], [-.9, 3.5]);
  poly([[-1.1, 1.7], [.2, 1.9], [.3, .7], [-1, .6]]); fill('#b98aa8'); for (let i = 0; i < 9; i++) { circ(-.9 + (i % 3) * .42, 1.55 - (i / 3 | 0) * .36, .07); fill('#f1dfe9'); } sew([-1.1, .7], [-1.1, 1.7], [.2, 1.9], [.3, .8]);
  c.beginPath(); c.ellipse(.75, 2.3, .72, 1, -.1, 0, TAU); fill(SKIN); seg(.42, 3.05, .55, 1.7, '#5b3c33', .07); for (let i = 0; i < 5; i++) seg(.3 + i * .025, 2.9 - i * .27, .58 + i * .025, 2.86 - i * .27, '#5b3c33', .06);
  c.restore(); tuft(-1.72, 1.65, .24);
  leg(-.3, s, FUR);
  // The scissors, longer than a mail bike
  c.save(); c.translate(1.12, 1.95); for (const d of [1, -1]) { c.save(); c.rotate(d * snip); c.beginPath(); c.moveTo(-.12, -d * .1); c.lineTo(1.62, d * .02); c.quadraticCurveTo(1.0, d * .34, -.12, d * .2); c.closePath(); out(d > 0 ? '#e9eef7' : SHINE, .08); c.restore(); c.save(); c.rotate(-d * (snip * .7 + .1) + Math.PI); c.beginPath(); c.ellipse(.72, -d * .12, .46, .3, 0, 0, TAU); line(INK, .3); line(RED, .17); seg(-.05, 0, .32, -d * .06, INK, .3); seg(-.05, 0, .32, -d * .06, RED, .17); c.restore(); } circ(0, 0, .15); out('#fff', .06); c.restore();
  c.lineCap = 'round'; c.beginPath(); c.moveTo(-.75, 3); c.quadraticCurveTo(-.55, 1.75, .28, 1.9); line(INK, .86); line('#c08a5a', .64); c.beginPath(); c.moveTo(-.62, 2.2); c.lineTo(-.1, 2.55); dash('#f4ecd8', .05, .13, .1); c.lineCap = 'butt'; circ(.4, 1.92, .36); out(FUR, .1); // someone else's arm
  // The head leans in to look at what it wants
  c.save(); c.translate(.55, 4.05); c.rotate(-.12 + Math.sin(a * 2) * .05);
  circ(-.95, .95, .5); out(FUR); circ(-.95, .95, .26); fill(SKIN); poly([[.42, 1.02], [.5, 1.42], [.72, 1.2], [.92, 1.46], [1.02, .85]]); out(OLD); tuft(.72, 1.14, .17); // the other ear is gone
  c.beginPath(); c.ellipse(0, 0, 1.38, 1.2, 0, 0, TAU); out(FUR); c.save(); c.clip(); poly([[-1.5, .3], [-.35, .5], [-.25, 1.4], [-1.5, 1.4]]); fill('#a9793f'); sew([-1.5, .3], [-.35, .5], [-.25, 1.4]); poly([[-1.5, -.2], [-.75, -.35], [-.6, -1.3], [-1.5, -1.3]]); fill('#6c7fb5'); sew([-1.5, -.2], [-.75, -.35], [-.6, -1.3]); c.restore();
  c.beginPath(); c.ellipse(.72, -.38, .74, .54, 0, 0, TAU); fill(SKIN); c.beginPath(); c.ellipse(1.12, -.08, .24, .17, 0, 0, TAU); fill(INK);
  c.beginPath(); c.moveTo(.05, -.42); c.quadraticCurveTo(.7, -1, 1.34, -.5); line(INK, .09); for (let i = 0; i < 6; i++) { const k = i / 5, x = .16 + k * 1.05, y = -.5 - Math.sin(k * Math.PI) * .23; seg(x, y + .15, x, y - .15, INK, .06); } // a mouth sewn into a grin
  circ(.24, .32, .4); fill(INK); circ(.24, .32, .32); fill('#ffe08a'); circ(.32, .3, .15); fill(INK); circ(.38, .37, .05); fill('#fff'); // a glass eye, and a button on its last thread
  c.beginPath(); c.moveTo(.98, .42); c.quadraticCurveTo(1.12, .2, 1.1 + s * .07, .06); line('#f4ecd8', .05); circ(.98, .42, .25); fill(OLD); c.save(); c.translate(1.02 + s * .05, .3); button(0, 0, .24, '#3f7fb8', s * .4); c.restore();
  poly([[-.2, .72], [.58, .5], [.6, .72], [-.16, .94]]); fill(INK); poly([[1.32, .68], [.78, .54], [.78, .74], [1.28, .9]]); fill(INK);
  c.restore(); c.restore();
}
function props(g, T, x0, x1, t) {
  const see = (x, m = 3) => x > x0 - m && x < x1 + m;
  hot.back(g, T, x0, x1, t);
  for (const f of g.fans) if (f.x < x1 + 2 && f.x + f.w > x0 - 2) { // wind shows as drifting threads; a green vent blows up, a grey fan blows along
    const on = g.blowing(f), n = Math.round(f.w * f.h / (f.ay ? 7 : 9)), sp = f.ay ? .5 : .55 + Math.abs(f.ax) * .02; c.lineCap = 'round'; f.show = (f.show ?? +on) + (on - (f.show ?? +on)) * .16;
    for (let i = 0; i < n; i++) {
      const o = (t * sp * (.8 + seed(i) * .5) + seed(i + 40)) % 1; c.globalAlpha = .75 * Math.sin(o * Math.PI) * f.show;
      if (f.ay) {
        const d = Math.sign(f.ay), x = f.x + seed(i + 9) * f.w, y = f.y + (d > 0 ? o : 1 - o) * f.h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + .16, y + .35 * d, x, y + .7 * d); c.quadraticCurveTo(x - .16, y + 1.05 * d, x, y + 1.4 * d); line(d > 0 ? GREEN : '#c6cee6', T.fluffy ? .1 : .07);
        if (T.fluffy && i % 2) { const q = .1 + .1 * seed(i + 5); circ(x + .3, y, q); fill('#fff'); circ(x + .3 + q, y + q * .4, q * .7); fill('#fff'); }
      }
      else { const d = Math.sign(f.ax), x = f.x + (d > 0 ? o : 1 - o) * f.w, y = f.y + .3 + seed(i + 9) * (f.h - .6), w = d * (1 + Math.abs(f.ax) * .06); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * .5, y + .16, x + w, y); line('#fff', .06); }
    }
    c.globalAlpha = 1; c.lineCap = 'butt';
    if (f.ay < 0) { const y = f.y + 6.6; seg(f.x + f.w / 2, y, f.x + f.w / 2, y + 14, STEEL, .5); rr(f.x, y, f.w, .55, .14); fill(INK); rr(f.x + .08, y + .08, f.w - .16, .39, .1); fill('#36405a'); for (let x = f.x + .3; x < f.x + f.w - .3; x += .5) { rr(x, y + .04, .3, .12, .04); fill(STEEL2); } } // this one blows down
    if (f.ay > 0 && (f.h < 9 || f.vent)) { rr(f.x, f.y - .04, f.w, .2, .06); fill(GREEN2); for (let x = f.x + .2; x < f.x + f.w - .1; x += .34) { rr(x, f.y + .02, .2, .09, .03); fill('#d6f7e9'); } }
    if (!f.ay && f.h < 9) { const x = f.ax > 0 ? f.x : f.x + f.w, y = f.y + 5.6; seg(x, y, x, y + 14, STEEL, .1); c.save(); c.translate(x, y); c.scale(f.ax > 0 ? 1 : -1, 1); rr(-.5, -.3, .5, .6, .12); fill('#36405a'); c.beginPath(); c.ellipse(.12, 0, .16, .95, 0, 0, TAU); fill(INK); for (let i = 0; i < 3; i++) { const a = Math.cos(t * 17 + i * 2.1); c.beginPath(); c.ellipse(.14, a * .5, .07, .36 * Math.abs(a) + .08, 0, 0, TAU); fill(STEEL2); } c.beginPath(); c.ellipse(.12, 0, .16, .95, 0, 0, TAU); line(STEEL, .06); c.restore(); }
  }
  for (const s of g.boosts) if (see(s.x, 6)) { c.save(); c.translate(s.x, s.y); rr(0, -.02, s.w, .13, .05); fill('#fff'); for (let i = 0; i < s.w * 2; i++) { const q = ((i * .5 + t * 2.4) % s.w); c.beginPath(); c.moveTo(q, .02); c.lineTo(q + .2, .055); c.lineTo(q, .1); fill(GREEN); } for (let i = 0; i < 4; i++) { const q = (i + .3) * s.w / 4, o = (t * 3 + i * .25) % 1; c.globalAlpha = 1 - o; poly([[q, .3 + o * .3], [q + .3, .5 + o * .3], [q, .7 + o * .3]], false); line(GREEN, .09); c.globalAlpha = 1; } c.restore(); }
  for (const s of g.springs) if (see(s.x)) {
    const k = s.hit < .5 ? Math.exp(-s.hit * 7) * Math.cos(s.hit * 26) : 0, h = .36 + k * .55; c.save(); c.translate(s.x, s.y);
    c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(i % 2 ? .42 : -.42, h * i / 8); c.lineJoin = 'round'; line(STEEL, .09); line(STEEL2, .05); rr(-.85, h, 1.7, .2, .1); fill(GREEN2); rr(-.82, h + .05, 1.64, .15, .07); fill(GREEN); c.beginPath(); c.moveTo(-.7, h + .12); c.lineTo(.7, h + .12); dash('#fff', .03, .1, .08); c.restore();
  }
  for (const b of g.lids) if (see(b.u.x0, b.u.w / 2 + 1)) { // drawn exactly like the ground around it, and it all falls away together
    const w = b.u.w, a = b.u.x0 - w / 2, y = b.u.y0 + .2, drop = now(b).y + .2 - y, fall = drop < -.01 ? drop : 0, back = g.regrow && t - b.u.grown < .3 ? (t - b.u.grown) / .3 : 1; if (fall < -45) continue;
    const o = fall ? 0 : .5, m = c.getTransform(), snap = x => (Math.round(m.a * x + m.e) - m.e) / m.a, l = snap(a - o), r = snap(a + w + o), // whole pixels, or a faint line would show where it ends
      i = Math.max(0, g.L.top.findLastIndex(p => p[p.length - 1][0] < a + .01)), edge = g.L.top[i][g.L.top[i].length - 1][0], d = runs(g.L)[i], low = y - 44; // one false floor can follow another, so the solid edge may be further back
    c.save(); c.globalAlpha = back; c.translate(0, fall); earth(g.L, T, l, r, level0, low, e => { c.moveTo(l - 1, y - e); c.lineTo(r + 1, y - e); }, () => { c.lineTo(r, y); c.lineTo(r, low); c.lineTo(l, low); c.lineTo(l, y); c.closePath(); }, d[d.length - 1] + l - edge - 1); c.restore();
  }
  for (const b of g.slips) if (see(b.u.gx + b.u.hole, b.u.w / 2 + b.u.hole)) { // the same, except that it slides
    const u = b.u, w = u.w, y = u.y0 + .2, a = now(b).x - w / 2, m = c.getTransform(), snap = x => (Math.round(m.a * x + m.e) - m.e) / m.a;
    const l = snap(a - (a < u.gx + .02 ? .5 : 0)), q = snap(a + w + (a > u.gx + u.hole - .02 ? .5 : 0)), i = g.L.top.findIndex(p => Math.abs(p[p.length - 1][0] - u.gx) < .01), d = runs(g.L)[i], low = y - 44, R = .22;
    // An end that hangs over the hole is turned down like the lip of any other gap, or it would give the trick away
    const near = a > u.gx + .02, far = a < u.gx + u.hole - .02, edge = (e, side = 40) => {
      if (near && side) { c.moveTo(l + e, y - side); c.lineTo(l + e, y - R); c.quadraticCurveTo(l + e, y - e, l + R, y - e); } else c.moveTo(near ? l : l - 1, y - e);
      if (far && side) { c.lineTo(q - R, y - e); c.quadraticCurveTo(q - e, y - e, q - e, y - R); c.lineTo(q - e, y - side); } else c.lineTo(far ? q : q + 1, y - e);
    };
    c.save(); c.globalAlpha = g.regrow && t - u.grown < .3 ? (t - u.grown) / .3 : 1; earth(g.L, T, l, q, level0, low, edge, () => { c.lineTo(q, low); c.lineTo(l, low); c.closePath(); }, d[d.length - 1] + l - u.gx - 1); c.restore();
  }
  for (const b of g.shelves) { const w = b.u.w; if (b.u.k === 'lid' || b.u.k === 'slip' || !see(b.getPosition().x, w / 2 + 1)) continue; at(b, () => {
    if (b.u.k === 'tile') { if (t - b.u.grown < .25) { const k = (t - b.u.grown) / .25; c.scale(k * (1.6 - .6 * k), k * (1.6 - .6 * k)); } const q = b.u.hit && t - b.u.hit < .45 ? Math.sin(t * 90) * .035 : 0; c.translate(q, 0); if (!b.u.hit) for (const x of [-w * .36, w * .36]) seg(x, .2, x, 16, T.near, .035); rr(-w / 2, -.24, w, .44, .12); fill(RED2); rr(-w / 2, -.12, w, .32, .1); fill(b.u.hit ? '#ff9a8c' : RED); c.beginPath(); c.moveTo(-w / 2 + .12, .04); c.lineTo(w / 2 - .12, .04); dash('#fff', .05, .14, .12); return; }
    if (b.u.k === 'lift') { seg(-w * .35, .2, -w * .35, 16, T.near, .05); seg(w * .35, .2, w * .35, 16, T.near, .05); }
    rr(-w / 2, -.24, w, .44, .14); fill(b.u.k === 'lift' ? GREEN2 : dark(T.edge, .6)); rr(-w / 2, -.12, w, .32, .12); fill(b.u.k === 'lift' ? GREEN : T.edge); c.beginPath(); c.moveTo(-w / 2 + .15, .04); c.lineTo(w / 2 - .15, .04); dash(b.u.k === 'lift' ? '#d6f7e9' : T.stitch, .05, .2, .16);
  }); }
  for (const q of g.guns) if (see(q.x)) { const hot = q.next - g.t; c.save(); c.translate(q.x, q.y); rr(-.16, 0, .32, 2.3, .08); fill(INK); for (const y of [.4, 1.7]) { rr(-.62, y - .17, .9, .34, .08); fill(INK); rr(-.58, y - .12, .82, .26, .06); fill(STEEL); circ(-.62, y, .13); fill(hot > 0 && hot < .3 ? RED : INK); } circ(0, 2.35, .2); fill(RED); c.restore(); }
  for (const b of g.bolts) at(b, () => { const col = RED; for (let i = 1; i < 4; i++) seg(.4 + i * .3, 0, .55 + i * .3, 0, 'rgba(255,255,255,.7)', .05); seg(-.42, 0, .4, 0, INK, .15); seg(-.4, 0, .36, 0, SHINE, .08); circ(.4, 0, .17); fill(INK); circ(.4, 0, .13); fill(col); });
  if (g.key && !g.key.got && see(g.key.x)) { c.save(); c.translate(g.key.x, g.key.y + Math.sin(t * 3) * .1); circ(0, 0, .75); fill('rgba(255,255,255,.35)'); c.rotate(-.6 + Math.sin(t * 2) * .08); c.lineCap = 'round'; for (const [col, w] of [[INK, .3], [GOLD, .16]]) { c.beginPath(); c.arc(0, .32, .24, 0, 7); line(col, w); seg(0, .08, 0, -.62, col, w); seg(0, -.6, .24, -.6, col, w); seg(0, -.34, .19, -.34, col, w); } c.restore(); }
  if (g.gate && see(g.gate.getPosition().x)) { const p = g.gate.getPosition(), up = g.gate.u.open ? Math.min(1, (g.t - g.gate.u.open) * 1.5) : 0; c.save(); c.translate(p.x, p.y + up * 7); for (let y = .1; y < 16; y += .5) { rr(-.34, y, .4, .2, .05); fill('#c98a1c'); rr(-.06, y + .25, .4, .2, .05); fill(GOLD); } rr(-.5, .9, 1, 1.1, .14); fill('#8a5a00'); rr(-.42, .98, .84, .94, .1); fill(GOLD); circ(0, 1.55, .13); fill(INK); poly([[-.06, 1.5], [.06, 1.5], [.1, 1.15], [-.1, 1.15]]); fill(INK); c.restore(); }
  for (const b of g.traps) {
    const u = b.u, p = b.getPosition(); if (!see(u.k === 'pins' ? p.x + u.w / 2 : p.x, 5)) continue;
    if (u.k === 'pins') { c.save(); c.translate(now(b).x, now(b).y); for (let j = 0; j < u.n; j++) { const x = (j + .5) * u.w / u.n; poly([[x - .06, 0], [x + .06, 0], [x, .64]]); fill(STEEL2); poly([[x - .06, 0], [x, 0], [x, .64]]); fill('#fff'); } rr(-.15, -.12, u.w + .3, .24, .12); fill(RED2); rr(-.12, -.06, u.w + .24, .17, .08); fill(RED); c.beginPath(); c.moveTo(0, .04); c.lineTo(u.w, .04); line(GLOW, .08); c.restore(); }
    if (u.k === 'chaser') { const q = now(b); dodging(u.slip, q.x, q.y - 2.2 + (u.hop || 0), () => (u.who === 'elder' ? elder : machine)(b, t)); }
    if (u.k === 'swing') { const n = 14; seg(u.x0, u.y0, p.x, p.y, INK, .09); seg(u.x0, u.y0, p.x, p.y, STEEL2, .04); seg(u.x0, u.y0, u.x0, u.y0 + 14, STEEL, .1); circ(u.x0, u.y0, .2); fill(INK); at(b, () => { for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.cos(a) * u.r, y = Math.sin(a) * u.r; seg(x * .8, y * .8, x * 1.18, y * 1.18, STEEL2, .05); circ(x * 1.18, y * 1.18, .07); fill('#fff'); } circ(0, 0, u.r); fill(RED2); circ(0, .03, u.r * .92); fill(RED); circ(0, 0, u.r - .03); line(GLOW, .06); for (const s of [-1, 0, 1]) { c.beginPath(); c.ellipse(0, .03, Math.abs(s) * u.r * .5 + .01, u.r * .88, 0, s < 0 ? Math.PI / 2 : -Math.PI / 2, s < 0 ? Math.PI * 1.5 : Math.PI / 2); dash('#fff', .035, .1, .09); } }); }
    if (u.per && !b.isActive()) { const left = u.per - (g.t + u.ph) % u.per, warn = left < .45; rr(p.x - .3, p.y + 6.2, .6, 14, .1); fill(RED2); circ(p.x, p.y + 6.2, .2); fill(warn ? '#fff' : RED); c.globalAlpha = warn ? .8 : .3; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x, p.y + 6); dash(RED, warn ? .1 : .05, .18, .22); c.globalAlpha = 1; rr(p.x - .4, p.y - .05, .8, .13, .05); fill(warn ? RED : STEEL2); continue; }
    if (u.k === 'curtain') { rr(p.x - .3, p.y + 11, .6, 9, .1); fill(RED2); for (let y = .15; y < 20; y += .42) { const l = (y * 7 | 0) % 2 ? 1 : -1; seg(p.x - .42 * l, p.y + y, p.x + .42 * l, p.y + y + .16, STEEL, .07); seg(p.x - .42 * l, p.y + y + .02, p.x + .42 * l, p.y + y + .18, '#fff', .03); circ(p.x - .42 * l, p.y + y, .1); fill(RED); circ(p.x - .42 * l, p.y + y, .055); fill(GLOW); } seg(p.x, p.y, p.x, p.y + 20, 'rgba(255,255,255,.5)', .03); }
    if (u.k === 'press') hotPress(p.x, p.y + 1.7, u.w, u.top, t);
    if (u.k === 'swat') { const y = now(b).y; if (g.t - u.t0 < 1.7) { seg(p.x, y + .5, p.x, y + 18, STEEL, .26); seg(p.x - .05, y + .5, p.x - .05, y + 18, STEEL2, .07); rr(p.x - 1.3, y + .1, 2.6, .55, .16); fill('#36405a'); rr(p.x - 1.35, y, 2.7, .22, .08); fill(RED); rr(p.x - 1.35, y, 2.7, .09, .04); fill(GLOW); } }
    if (u.k === 'slam') { const y = now(b).y; seg(p.x, y + 1, p.x, y + 18, STEEL, .3); seg(p.x - .05, y + 1, p.x - .05, y + 18, STEEL2, .08); rr(p.x - u.w / 2, y + .1, u.w, .95, .14); fill('#36405a'); rr(p.x - u.w / 2 + .14, y + .4, u.w - .28, .34, .08); fill(INK); rr(p.x - u.w / 2 - .06, y, u.w + .12, .24, .06); fill(RED); rr(p.x - u.w / 2 - .06, y, u.w + .12, .12, .05); fill(GLOW); c.globalAlpha = .18; rr(p.x - u.w / 2, u.y0 - .03, u.w, .1, .04); fill(RED); c.globalAlpha = 1; }
    if (u.k === 'cutter') { if (u.ay) { let y = solid(g.L, u.x0, .1) ? ground(g.L, u.x0) : u.y0 - u.ay - u.r; for (const s of g.shelves) { const q = s.getPosition(); if (Math.abs(q.x - u.x0) < s.u.w / 2 && q.y < u.y0) y = Math.max(y, q.y + .2); } seg(u.x0, y, u.x0, u.y0 + u.ay + 14, STEEL, .1); rr(u.x0 - .3, y - .03, .6, .16, .06); fill(STEEL); } at(b, () => blade(u.r)); }
    if (u.k === 'shears') at(b, () => {
      circ(0, 0, .16); fill(INK); c.save(); c.translate(0, -u.len); 
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(s * .44, 1.7); c.lineTo(s * .06, 2.3); c.closePath(); fill(s < 0 ? '#f6f9ff' : STEEL2); c.beginPath(); c.ellipse(s * .42, 3.35, .32, .62, -s * .28, 0, TAU); line(RED2, .24); c.beginPath(); c.ellipse(s * .42, 3.35, .32, .62, -s * .28, 0, TAU); line(RED, .16); }
      seg(0, 2.1, 0, u.len, STEEL, .07); circ(0, 2.1, .15); fill(INK); c.restore();
    });
    if (u.k === 'needle') {
      const warn = u.warn(g.t); rr(u.x0 - .75, u.y0 + 6.6, 1.5, 12, .2); fill(INK); rr(u.x0 - .66, u.y0 + 6.7, 1.32, 12, .16); fill('#36405a'); rr(u.x0 - .85, u.y0 + 6.3, 1.7, .5, .16); fill(INK);
      circ(u.x0, u.y0 + 7.4, .22); fill(warn ? RED : '#5b1a22'); circ(u.x0 - .06, u.y0 + 7.47, .07); fill('rgba(255,255,255,.7)');
      at(b, () => { rr(-.34, .5, .68, 4.8, .05); fill(STEEL); rr(-.34, .5, .26, 4.8, .05); fill(SHINE); poly([[-.34, .52], [-.1, 0], [.1, 0], [.34, .52]]); fill(STEEL2); poly([[-.34, .52], [-.1, 0], [0, 0], [-.06, .52]]); fill('#fff'); rr(-.42, 1, .84, .34, .08); fill(RED); });
      rr(u.x0 - .9, u.y0 - .06, 1.8, .14, .05); fill(warn ? RED : STEEL2);
    }
  }
  // A dashed line marks where a fallen bridge is about to come back
  if (g.regrow) for (const { i, planks } of g.bridges) if (i.crumble && planks.some(b => b.u.hit && !b.u.js.length)) { seg(i.x, i.y - .1, i.x + i.w, i.y - .1, 'rgba(0,0,0,0)', .01); dash(T.edge, .08, .3, .25); }
  for (const b of g.props) {
    const u = b.u; if (!see(b.getPosition().x)) continue;
    at(b, () => {
      if (u.k === 'block') { const col = [RED, '#36405a', '#ffc53a', '#7a4fb0', '#8a76dd'][u.c % 5]; rr(-.36, -.36, .72, .72, .09); fill(dark(col, .65)); rr(-.33, -.31, .64, .64, .07); fill(col); rr(-.25, -.23, .48, .48, .04); dash('#fff', .03, .08, .07); c.save(); c.scale(1, -1); c.fillStyle = '#fff'; c.font = '800 .4px Lexend, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ABCDE'[u.c % 5], 0, .01); c.restore(); }
      if (u.k === 'plank' && t - u.grown < .35) { const k = Math.max(0, Math.min(1, (t - u.grown - u.j * .015) / .22)); c.scale(k * (1.6 - .6 * k), k * (1.6 - .6 * k)); }
      if (u.k === 'plank') { if (u.cr) { c.fillStyle = '#8c1f1a'; c.fillRect(-u.w / 2 - .02, -.12, u.w + .04, .24); c.fillStyle = u.hit ? '#ff9a8c' : RED; c.fillRect(-u.w / 2 - .02, -.07, u.w + .04, .19); c.beginPath(); c.moveTo(-u.w / 2 + .05, .02); c.lineTo(u.w / 2 - .05, .02); dash('#fff', .035, .12, .1); return; } c.fillStyle = '#b88700'; c.fillRect(-u.w / 2 - .02, -.12, u.w + .04, .24); c.fillStyle = '#ffd13f'; c.fillRect(-u.w / 2 - .02, -.07, u.w + .04, .19); for (let i = 0; i < 5; i++) { c.fillStyle = '#4a2c00'; c.fillRect(-u.w / 2 + i * u.w / 5, i ? .04 : -.05, .025, i ? .08 : .17); } }
      if (u.k === 'spool') { const r = u.r; circ(0, 0, r); fill('#7a4a22'); circ(0, 0, r * .93); fill('#c98a48'); circ(0, 0, r * .76); fill('#2b6fd0'); for (let i = 1; i < 6; i++) { circ(0, 0, r * (.2 + i * .1)); line('#1d4f9c', .035); } circ(0, 0, r * .22); fill('#5c3414'); for (let i = 0; i < 5; i++) { circ(Math.cos(i * 1.257) * r * .84, Math.sin(i * 1.257) * r * .84, .05); fill('#7a4a22'); } }
    });
  }
  for (const [i, b] of g.buttons.entries()) if (!b.got && see(b.x)) { const y = b.y + Math.sin(t * 3 + i) * .07; circ(b.x, y, .42); fill('rgba(255,255,255,.35)'); if (b.string) { seg(b.x, y + .1, b.x, y + 16, '#fff', .035); circ(b.x, y + .36, .07); fill(RED); } if (b.paid) c.globalAlpha = .55; button(b.x, y, b.paid ? .25 : .3, b.paid ? '#c9cfda' : GOLD, Math.sin(t * 1.4 + i) * .5); c.globalAlpha = 1; }
  const f = g.flag, hop = g.fled ? Math.min(1, (t - g.fled) / .7) : 1; if (see(f, 6)) exit(f, ground(g.L, f) + (g.turned ? Math.sin(hop * Math.PI) * 4.6 : Math.abs(Math.sin(hop * Math.PI * 3)) * 1.1));
  for (const d of g.knots) if (see(d.x, 4)) knot(d.x, d.y + 2.7, 1, d.t0 ? Math.max(.15, 1 - (t - d.t0) * 3) : 1, true);
  if (t < g.crossed && g.state === 'play') { const p = g.parts.head.getPosition(); knot(p.x, p.y + 1.15, .5, Math.min(1, (g.crossed - t) * 4)); }
  for (const d of g.decoys) if (see(d.x, 7)) { // cardboard, which shows once it falls over
    const k = d.t0 ? Math.min(1, (t - d.t0) / .35) : 0; if (!k) { exit(d.x, d.y); continue; }
    c.save(); c.translate(d.x, d.y); c.rotate(k * k * 1.5); rr(-2.1, 0, 4.2, 4.9, .14); fill('#8f6a3f'); rr(-2, .1, 4, 4.7, .1); fill('#c39a66'); for (let x = -1.7; x < 2; x += .42) seg(x, .3, x, 4.6, 'rgba(110,76,38,.35)', .05); seg(-1.2, .2, .9, 3.4, '#8f6a3f', .16); c.restore();
  }
}
// Two threads crossed into arrows that point the wrong way
function knot(x, y, k, a, hung) {
  c.save(); c.globalAlpha *= a; if (hung) seg(x, y + .7, x, y + 16, '#fff', .04); c.translate(x, y); c.scale(k, k);
  for (const [s, col] of [[1, '#ffc53a'], [-1, RED]]) { c.beginPath(); c.moveTo(-s * .8, .5); c.bezierCurveTo(-s * .1, .5, s * .1, -.5, s * .8, -.5); line(INK, .34); line(col, .2); poly([[s * .7, -.95], [s * 1.25, -.5], [s * .7, -.05]]); fill(INK); poly([[s * .76, -.82], [s * 1.13, -.5], [s * .76, -.18]]); fill(col); }
  c.restore();
}
function exit(x, y) {
  c.save(); c.translate(x, y);
  for (const q of [-1.9, 1.9]) { rr(q - .14, 0, .28, 4, .1); fill(INK); circ(q, 4.05, .26); fill(GREEN); }
  c.beginPath(); c.moveTo(-1.9, 3.75); c.quadraticCurveTo(0, 3.2, 1.9, 3.75); c.lineTo(1.9, 2.75); c.quadraticCurveTo(0, 2.2, -1.9, 2.75); c.closePath(); fill('#fff'); c.save(); c.clip(); c.fillStyle = INK; for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) c.fillRect(-1.95 + i * .33, 2.2 + j * .33, .33, .33); c.restore();
  c.beginPath(); c.moveTo(-1.9, 3.75); c.quadraticCurveTo(0, 3.2, 1.9, 3.75); line(INK, .08);
  rr(-.8, 4.15, 1.6, .72, .14); fill(INK); rr(-.72, 4.23, 1.44, .56, .1); fill(GREEN); seg(-.5, 3.55, -.5, 4.2, INK, .06); seg(.5, 3.55, .5, 4.2, INK, .06); c.scale(1, -1); c.font = '800 .42px Lexend, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText('EXIT', 0, -4.5); c.restore();
}
// Factory notices: printed plates hung on the wall, part of the place rather than the game talking
function notices(g) {
  for (const i of g.L.items) if (i.type === 'notice' && Math.abs(i.x - g.ch.getPosition().x) < 40) {
    c.save(); c.translate(i.x, i.y + 4.1); seg(-.9, .5, -.9, 14, STEEL, .04); seg(.9, .5, .9, 14, STEEL, .04); const fs = .36; c.font = `700 ${fs}px Lexend, sans-serif`; const w = Math.max(...i.text.map(q => c.measureText(q).width)) + .7, h = i.text.length * .48 + .36;
    rr(-w / 2, -h / 2, w, h, .1); fill(INK); rr(-w / 2 + .06, -h / 2 + .06, w - .12, h - .12, .07); fill('#e9e2cf'); c.scale(1, -1); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; i.text.forEach((q, k) => c.fillText(q, 0, (k - (i.text.length - 1) / 2) * .48 + .02)); c.restore();
  }
}
// Coin tins. The lid stands open while there is something to bank, drops shut on a coin that has been banked, and slams when the coins are carried past.
function tins(g, x0, x1, t, text) {
  for (const s of g.stops) if (s.x > x0 - 3 && s.x < x1 + 3) {
    const k = s.done ? Math.min(1, (t - s.at) / .16) : 0, lift = s.done ? 1 - k : g.bag ? 1 : .25, off = s.done === 'shut', jolt = s.done && t - s.at < .3 ? Math.sin((t - s.at) * 60) * .04 * (1 - (t - s.at) / .3) : 0;
    c.save(); c.translate(s.x + jolt, s.y); if (off) c.globalAlpha *= .6;
    rr(-.56, 0, 1.12, .86, .12); fill(INK); rr(-.5, .06, 1, .74, .08); fill(off ? '#8a93a8' : GREEN); rr(-.5, .06, 1, .16, .06); fill(off ? '#747d92' : GREEN2); circ(0, .43, .23); fill('#fff'); button(0, .43, .18, off ? '#c9cfda' : GOLD);
    if (s.done !== 'shut' && lift > .3) { rr(-.46, .76, .92, .1, .04); fill(INK); }
    c.save(); c.translate(-.56, .86); c.rotate(lift * 1.15); rr(-.04, 0, 1.2, .24, .08); fill(INK); rr(.02, .05, 1.08, .13, .05); fill(off ? '#a4adbf' : '#7fdcb8'); c.restore();
    if (s.done === 'banked' && t - s.at < .5) circ(0, 1.1 + (1 - (t - s.at) / .5) * .9, .2), fill(GOLD);
    c.restore();
    const say = !s.done && Math.abs(g.ch.getPosition().x - s.x) < 13 && text; if (!say) continue;
    const fs = Math.max(.36, 14 / S); c.save(); c.translate(s.x, s.y + 2.7); c.font = `700 ${fs}px Lexend, sans-serif`; const w = Math.max(...say.map(q => c.measureText(q).width)) + fs * 2.6, h = say.length * fs * 1.25 + fs * .8;
    rr(-w / 2, 0, w, h, .16); fill(INK); poly([[-.16, .02], [.16, .02], [0, -.22]]); fill(INK);
    { const a = -w / 2 + fs * .95, y = h / 2 + Math.sin(t * 5) * .05; seg(a, y + fs * .42, a, y - fs * .3, GOLD, fs * .16); c.beginPath(); c.moveTo(a - fs * .3, y - fs * .06); c.lineTo(a, y - fs * .4); c.lineTo(a + fs * .3, y - fs * .06); line(GOLD, fs * .16); } // the way to press: down
    c.scale(1, -1); c.textAlign = 'center'; c.textBaseline = 'middle'; say.forEach((q, n) => { c.fillStyle = n ? '#ffd866' : '#fff'; c.fillText(q, fs * .55, -(h - fs * .4 - (n + .52) * fs * 1.25)); }); c.restore();
  }
}
function signs(g, T, text) {
  for (const i of g.L.items) if (i.type === 'sign') {
    const s = text(i.key, g.R); if (!s) continue; const fs = Math.max(.34, 14 / S); c.save(); c.translate(i.x, i.y); 
    c.font = `600 ${fs}px Lexend, sans-serif`; const w = Math.max(...s.map(q => c.measureText(q).width)) + fs * 1.9, h = s.length * fs * 1.2 + fs * 1.1, y = 2.1;
    seg(-w * .3, 0, -w * .3, y + .1, INK, .1); seg(w * .3, 0, w * .3, y + .1, INK, .1);
    rr(-w / 2, y - .06, w, h, .14); fill('rgba(20,30,60,.22)'); rr(-w / 2, y, w, h, .14); fill('#fff'); rr(-w / 2 + .09, y + .09, w - .18, h - .18, .08); dash('#b9c3d4', .03, .1, .08);
    c.scale(1, -1); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; s.forEach((q, k) => c.fillText(q, 0, -(y + h - fs * .55 - (k + .52) * fs * 1.2))); c.restore();
  }
}

/* ---------- The way behind the wall ---------- */
// The loose seam: a line of stitches in the colours of the wall itself, with a few gone and one end hanging. It moves a little, and that is all that gives it away.
function seam(g, T, x0, x1, t) {
  const q = g.L.seam, away = g.out ? t - g.out : 9; if (g.front) return;
  if (q.x > x0 - 2 && q.x < x1 + 2 && !g.found) {
    const h = q.y - ground(g.L, q.x) > 2 ? 2.2 : 2.5, b = q.y - .3, col = mix(T.sky[2], T.stitch, g.L.key === 'hem' ? .34 : .2), sway = Math.sin(t * 1.9 + q.x) * .1; c.save(); c.lineCap = 'round';
    c.beginPath(); c.moveTo(q.x, b); c.quadraticCurveTo(q.x + .07 + sway * .3, b + h * .5, q.x - .02, b + h); line(mix(T.sky[1], '#000000', g.L.key === 'hem' ? .4 : .22), .06);
    for (let i = 0; i < 9; i++) { if (i === 3 || i === 4 || i === 6) continue; const y = b + .15 + i * h / 9, l = i % 2 ? .13 : .17; seg(q.x - l, y - .03, q.x + l, y + .05, col, .035); }
    c.beginPath(); c.moveTo(q.x + .1, b + h * .47); c.bezierCurveTo(q.x + .3, b + h * .45, q.x + .16 + sway, b + h * .25, q.x + .34 + sway * 1.6, b + h * .12); line(col, .035); c.restore();
  }
  if (away < .9 && q.to > x0 - 3 && q.to < x1 + 3) { // the flap swings shut behind you
    const y = ground(g.L, q.to), k = Math.max(0, 1 - away / .8) ** 2; c.beginPath(); c.moveTo(q.to, y); c.quadraticCurveTo(q.to + 1.1 * k, y + 1.2, q.to, y + 2.8); c.quadraticCurveTo(q.to - 1.1 * k, y + 1.2, q.to, y); fill('#120c08'); line(T.stitch, .05);
  }
}
// The boards and the belt behind the wall. Light comes through the stitch holes.
function boards(g, T, x0, x1) {
  for (let n = Math.floor(x0 / 4.6); n * 4.6 < x1 + 1; n++) { const x = n * 4.6, y = ground(g.L, x); rr(x - .24, y - 20, .48, 45, .04); fill('#22170f'); rr(x - .17, y - 20, .34, 45, .03); fill('#4b3424'); for (const d of [1.1, 4.4, 7.7]) { circ(x, y + d, .055); fill('#1b120c'); }
    seg(x + .24, y + 5.4 + seed(n) * .6, x + 4.4, y + 5.4 + seed(n + 1) * .6, '#2c1e15', .16); for (let i = 0; i < 5; i++) { c.globalAlpha = .1 + .25 * seed(n * 7 + i); circ(x + .8 + i * .75, y + 2.9 + seed(n * 5 + i) * 1.4, .04); fill('#ffe2ae'); } c.globalAlpha = 1; }
}
function parcels(g, x0, x1, t) {
  for (const [i, p] of g.L.top.entries()) { const a = Math.max(p[0][0], x0 - 1), b = Math.min(p[p.length - 1][0], g.L.seam.to - 5, x1 + 1); if (b > a) foes.cast(c).belt({ x0: p[0][0], y0: p[0][1], w: Math.min(p[p.length - 1][0], g.L.seam.to - 5) - p[0][0] }, t, x0, x1, -5);
    for (const [x, d, on] of [[p[0][0], 1, i > 0], [p[p.length - 1][0], -1, i < g.L.top.length - 1]]) if (on && x > x0 - 1 && x < x1 + 1) { const y = p[0][1]; circ(x + d * .3, y - .31, .36); fill(INK); circ(x + d * .3, y - .31, .27); fill(SHINE); circ(x + d * .3, y - .31, .09); fill(INK); } } // a bright drum at each end, so a gap can be seen coming
}

/* ---------- Bits that fly ---------- */
let bits = [];
function spray(kind, x, y, n, o = {}) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (o.v || 3) * (.3 + Math.random()); bits.push({ kind, x, y, vx: Math.cos(a) * v + (o.vx || 0), vy: Math.sin(a) * v + (o.vy || 0), r: (o.r || .12) * (.6 + Math.random() * .8), a, t: 0, life: (o.life || 2) * (.6 + Math.random() * .7), col: o.cols ? o.cols[i % o.cols.length] : '#fff' }); }
  if (bits.length > 320) bits.splice(0, bits.length - 320);
}
const ring = (x, y, col) => bits.push({ kind: 'ring', x, y, vx: 0, vy: 0, r: .35, a: 0, t: 0, life: .35, col });
const streak = (x, y, vx, col = '#fff') => bits.push({ kind: 'streak', x, y, vx, vy: 0, r: .5 + Math.random() * .7, a: 0, t: 0, life: .3, col });
function shout(x, y, s) { const l = bits.find(b => b.kind === 'text'); if (l && l.t < .45) return; bits = bits.filter(b => b.kind !== 'text'); bits.push({ kind: 'text', s, x, y, vx: 0, vy: 1.6, t: 0, life: .9, a: (Math.random() - .5) * .3 }); }
function tick(dt, g) {
  for (const b of bits) {
    b.t += dt; if (b.rest) continue; const gr = { fluff: -5, scrap: -9, crumb: 1.4, dust: -1, bubble: 1.2, steam: 2.5 }[b.kind] || 0, dr = { fluff: 1.6, crumb: 1.6, bubble: 1.5, steam: 1.5, dust: 2 }[b.kind] || .2;
    b.vy += gr * dt; b.vx *= 1 - dr * dt; b.vy *= 1 - dr * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt;
    if ((b.kind === 'fluff' || b.kind === 'scrap') && b.vy < 0) { const y = ground(g.L, b.x); if (b.y < y + b.r * .5 && b.y > y - .6 && solid(g.L, b.x, 0)) { b.y = y + b.r * .5; b.rest = true; } }
  }
  bits = bits.filter(b => b.t < b.life);
}
function drawBits() {
  for (const b of bits) {
    const k = b.t / b.life; c.globalAlpha = Math.min(1, (1 - k) * 3);
    if (b.kind === 'fluff') { circ(b.x - b.r * .4, b.y, b.r * .8); fill('#e9dfe6'); circ(b.x + b.r * .3, b.y + b.r * .2, b.r * .85); fill('#fff'); }
    else if (b.kind === 'scrap') { c.save(); c.translate(b.x, b.y); c.rotate(b.a * 3); c.fillStyle = b.col; c.fillRect(-b.r, -b.r * .4, b.r * 2, b.r * .8); c.restore(); }
    else if (b.kind === 'crumb') { const r = b.r * (1 - k * .6); c.save(); c.translate(b.x, b.y); c.rotate(b.a + b.t * 5); c.fillStyle = b.col; c.fillRect(-r, -r * .8, r * 2, r * 1.6); c.restore(); }
    else if (b.kind === 'bubble') { circ(b.x, b.y, b.r); fill('rgba(255,255,255,.55)'); line('#fff', .03); }
    else if (b.kind === 'text') { c.save(); c.translate(b.x, b.y); c.rotate(b.a); const e = Math.min(1, b.t / .16) - 1, pop = 1 + 2.9 * e ** 3 + 1.9 * e ** 2; c.scale(Math.max(.01, pop), -Math.max(.01, pop)); c.font = `800 ${Math.max(.6, 20 / S)}px Lexend, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = .16; c.strokeText(b.s, 0, 0); c.fillStyle = '#fff'; c.fillText(b.s, 0, 0); c.restore(); }
    else if (b.kind === 'ring') { c.globalAlpha = 1 - k; circ(b.x, b.y, b.r + .7 * (1 - (1 - k) ** 2)); line(b.col, .12 * (1 - k)); }
    else if (b.kind === 'streak') { c.globalAlpha = .7 * (1 - k); c.lineCap = 'round'; seg(b.x - b.r, b.y, b.x + b.r, b.y, b.col, .05); c.lineCap = 'butt'; }
    else { c.globalAlpha *= .6; circ(b.x, b.y, b.r * (1 + k * 2)); fill(b.kind === 'dust' ? b.col : '#fff'); }
  }
  c.globalAlpha = 1;
}

// Blackout: the rider carries the only light. Red things beyond it show as a faint glint, so you know something is there but not what.
function lamp(g, W, H, dpr, cam) {
  const q = now(g.attached ? g.ch : g.parts.torso), x = cam.ox + cam.sx + (q.x + 2.6 - cam.x) * S, y = cam.oy + cam.sy - (q.y + .8 - cam.y) * S, r = 7.4 * S, px = q => Math.round(q * dpr), l = px(x - r), u = px(y - r), n = px(r * 2), w = Math.ceil(W * dpr), h = Math.ceil(H * dpr), NONE = 'rgba(5,7,14,.975)';
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(round('lamp', .35, [[0, 'rgba(5,7,14,0)'], [.6, 'rgba(5,7,14,.5)'], [1, NONE]]), l, u, n, n);
  c.fillStyle = NONE; for (const [a, b, d, e] of [[0, 0, w, u], [0, u + n, w, h], [0, Math.max(0, u), l, Math.min(h, u + n)], [l + n, Math.max(0, u), w, Math.min(h, u + n)]]) if (d > a && e > b) c.fillRect(a, b, d - a, e - b); c.restore(); // whole pixels, so no seam shows
  for (const b of g.traps) { const p = b.getPosition(), px = b.u.k === 'pins' ? p.x + b.u.w / 2 : p.x, far = Math.abs(px - q.x - 2.6); if (far < 5) continue; c.globalAlpha = Math.min(.8, (far - 5) * .25) * (.6 + .4 * Math.sin(g.t * 3 + px)); circ(px, b.u.k === 'needle' ? b.u.y0 + .3 : p.y + (b.u.k === 'curtain' || b.u.k === 'press' ? 1.9 : .3), .1); fill('#ff5a4f'); }
  c.globalAlpha = 1;
}

// A name flag over each rider in a race. Your own is only an arrow.
function flag(g, who, mine, taken) {
  const h = g.parts.head, q = g.attached && !h.u.torn ? h : g.parts.torso, x = q.px + (q.getPosition().x - q.px) * alpha, y = q.py + (q.getPosition().y - q.py) * alpha + .75, fs = Math.max(.34, 13 / S);
  const lift = taken.filter(q => Math.abs(q - x) < fs * 5).length * fs * 1.8; if (!mine) taken.push(x);
  c.save(); c.translate(x, y + lift); c.scale(1, -1); poly([[-fs * .5, -fs * .35], [fs * .5, -fs * .35], [0, fs * .4]]); fill(who.col);
  if (!mine) { c.font = `600 ${fs}px Lexend, sans-serif`; const w = c.measureText(who.name).width + fs; rr(-w / 2, -fs * 1.8, w, fs * 1.5, fs * .4); fill(who.col); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(who.name, 0, -fs); }
  c.restore();
}

const softly = Soft({ seed, solid, ground, now, TAU });
const foes = Villains({ dodging, get alpha() { return alpha; }, get air() { return air; }, get clock() { return clock; }, ground, INK, RED, RED2, STEEL, STEEL2, SHINE, GREEN, GREEN2, GLOW, fill, line, dash, circ, rr, poly, seg, seed, now });
const scene = Intro({ foes, get c() { return c; }, INK, STEEL2, fill, line, circ, rr, seg });
window.Draw = {
  soft: true, // the soft light of soft.js. Set to false to compare with the plain look.
  Film: scene.Film, THEMES, theme, spray, shout, ring, streak, tick, clear() { bits = []; },
  frame(ctx, g, W, H, dpr, cam, a, text, others = [], me = null, best = null, tin = null) {
    c = ctx; alpha = a; clock = g.t - (1 - a) / 60; S = cam.z; D = dpr; tidy(); const T = theme(g.L), t = g.t; air = this.soft ? softly : null;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); const x0 = cam.x - (cam.ox + cam.sx) / S, x1 = x0 + W / S; c.save(); c.beginPath(); c.rect(0, 0, W, horizon(g.L, x0, x1, H, cam)); c.clip(); backdrop(W, H, T, cam, clock); c.restore();
    c.translate(cam.ox + cam.sx, cam.oy + cam.sy); c.scale(S, -S); c.translate(-cam.x, -cam.y);
    const bottom = cam.y - (H - cam.oy) / S - 1;
    if (g.front) boards(g, T, x0, x1); terrain(g.L, T, x0, x1, bottom); if (!g.film) rail(g, [g, ...others], x0, x1); if (g.front) parcels(g, x0, x1, t); seam(g, T, x0, x1, t); foes.behind(c, g, t, x0, x1); notices(g); tins(g, x0, x1, t, tin); signs(g, T, text); for (const o of others) { shadow(o, g); doll(o); } if (best) faint(best); props(g, T, x0, x1, t); if (air) air.things(c, g, x0, x1); if (g.scene) scene.back(c, g, x0, x1); if (!g.film) shadow(g, g); doll(g); if (g.scene) scene.front(c, g); hot.front(g, x0, x1, t); foes.front(c, g, t, x0, x1); foes.torch(c, g); if (g.L.dark) { lamp(g, W, H, dpr, cam); foes.light(c, g, t, x0, x1); } for (const o of others) foes.claw(c, o, t); foes.claw(c, g, t); drawBits();
    const taken = []; if (me) flag(g, me, true, taken); for (const o of others) flag(o, o.who, false, taken);
  },
  // A new try opens like a hole cut in cloth, from the rider outward. k runs from 0 to 1.
  iris(ctx, k, x, y, W, H, dpr, level) {
    c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.1, r = 70 + (far - 70) * k * k, n = 44;
    c.beginPath(); c.rect(0, 0, W, H); for (let i = 0; i <= n * 2; i++) { const a = -i / n * Math.PI, q = i % 2 ? r : r * .93; i ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + q, y); } c.closePath(); c.fillStyle = dark(theme(level).edge, .7); c.fill('evenodd');
  },
  face(cv, id, wear) { const s = c; c = cv.getContext('2d'); const n = cv.width, z = wear?.hat ? 1.02 : .82; worn = wear; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, n); c.translate(n * .48, n * (wear?.hat ? .7 : .56)); c.scale(n / z, -n / z); head(id, 'happy'); worn = null; c = s; },
  // A square of a fabric, or a reel of a thread, for the workshop
  swatch(cv, slot, o) {
    const s = c, n = cv.width; c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, n); c.translate(n / 2, n / 2); const p = Shop.brushes(c);
    if (slot === 'cloth') { c.scale(n / .42, -n / .42); rr(-.18, -.18, .38, .36, .05); fill(o.col); c.save(); c.clip(); o.art(p); c.restore(); }
    else { c.scale(n, -n); p.bar(-.27, -.36, .54, .72, '#b07a45'); for (let i = 0; i < 8; i++) p.bar(-.34, -.27 + i * .069, .68, .06, o.col || `hsl(${i * 45} 85% 60%)`); p.bar(-.36, .3, .72, .1, '#d09a62'); p.bar(-.36, -.4, .72, .1, '#d09a62'); }
    c = s;
  },
};
}
