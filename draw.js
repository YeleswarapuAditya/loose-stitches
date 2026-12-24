// Loose Stitches: everything drawn on the canvas. World units are metres with y pointing up.
{
const TAU = Math.PI * 2;
// Colour rules, kept in every level: red hurts, yellow is for collecting, green helps. Scenery stays in one quiet hue.
const RED = '#e5342f', RED2 = '#a81e1e', GOLD = '#ffc21a', GREEN = '#16a870', GREEN2 = '#0b7550', INK = '#1b2333', STEEL = '#56607c', STEEL2 = '#a4aec6', SHINE = '#eef2f9';
const THEMES = [
  { sky: ['#cfe6f7', '#f4f9fb'], sun: '#ffffff', cloud: '#ffffff', far: '#bbd8ec', near: '#9cc3df', ground: '#28486a', edge: '#5e9bcb', stitch: '#d5e9f8', deep: '#2f5277', tree: '#87b3d3' },
  { sky: ['#dcd9f5', '#f8f4fb'], sun: '#ffffff', cloud: '#ffffff', far: '#cbc5ea', near: '#b0a7dc', ground: '#3b3666', edge: '#8c80d2', stitch: '#e3defb', deep: '#454073', tree: '#9f95d1' },
  { sky: ['#cdebe4', '#f3faf6'], sun: '#ffffff', cloud: '#ffffff', far: '#b2dbd2', near: '#8fc5ba', ground: '#1f4a4a', edge: '#4f9f95', stitch: '#cdeee7', deep: '#275656', tree: '#7bb4a9' },
  { sky: ['#1a2140', '#3d4774'], sun: '#e8ecff', cloud: '#4a5587', far: '#333d68', near: '#293257', ground: '#0e1326', edge: '#6876bd', stitch: '#c5cdf5', deep: '#171d36', tree: '#222a4c' },
  { sky: ['#f3c4b4', '#fcebdd'], sun: '#fff8ee', cloud: '#fff4ea', far: '#e7ab9c', near: '#cb8886', ground: '#45253f', edge: '#a95f78', stitch: '#f7d5da', deep: '#50304a', tree: '#b87580' },
  { sky: ['#bfe3f2', '#fdf6e9'], sun: '#ffffff', cloud: '#ffffff', far: '#f0dcc3', near: '#dcbf9f', ground: '#5a3f33', edge: '#b98a63', stitch: '#f8e6d0', deep: '#694a3c', tree: '#cda888' },
  { sky: ['#c3cdf2', '#f6f0fb'], sun: '#ffffff', cloud: '#ffffff', far: '#b9c1ea', near: '#949fda', ground: '#2b2f63', edge: '#8fa2f0', stitch: '#f1f4ff', deep: '#353a75', tree: '#808bcd', shiny: true },
  { sky: ['#0d1120', '#1c2338'], sun: '#8f9ab8', cloud: '#1f2740', far: '#151b2d', near: '#101524', ground: '#1f2a44', edge: '#6f86b8', stitch: '#d2dcf5', deep: '#293656', tree: '#1a2238' },
  { sky: ['#120f2b', '#3a2f68'], sun: '#efe9d8', cloud: '#2b2456', far: '#6d668f', near: '#534c78', ground: '#46415e', edge: '#c9c3dc', stitch: '#5b5575', deep: '#514b6b', tree: '#5d5684', stars: true },
  { sky: ['#e6c9a8', '#faf0df'], sun: '#fffaf0', cloud: '#fff8ec', far: '#d9b693', near: '#b98d74', ground: '#33293a', edge: '#8a6f86', stitch: '#ecdcea', deep: '#3e3247', tree: '#a27a68' },
];
const LOOK = {
  pip: { skin: '#f4cda4', top: '#2f6fe4', low: '#26324a', shoe: '#1b2333', order: ['armB', 'legB', 'ride', 'torso', 'head', 'legF', 'armF'] },
  baron: { skin: '#b8785a', top: '#26437a', low: '#b8785a', shoe: '#b8785a', order: ['armB', 'legB', 'legF', 'torso', 'head', 'ride', 'armF'] },
  nan: { skin: '#eab594', top: '#e88bb0', low: '#4b3a86', shoe: '#f4f1ff', order: ['ride', 'armB', 'legB', 'torso', 'head', 'legF', 'over', 'armF'] },
  monty: { skin: '#9c7f6c', top: '#f3e3c8', low: '#9c7f6c', shoe: '#f3e3c8', order: ['armB', 'legB', 'ride', 'legF', 'torso', 'head', 'armF'] },
  dot: { skin: '#f7d9bd', top: '#2d8fc4', low: '#f7f4ff', shoe: '#27406e', order: ['armB', 'legB', 'legF', 'parasol', 'torso', 'head', 'ride', 'armF'] },
  fluff: { skin: '#b67c45', top: '#8f9bb8', low: '#8f9bb8', shoe: '#7a4f28', order: ['armB', 'legB', 'ride', 'torso', 'head', 'legF', 'armF'] },
};
const seed = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const dark = (hex, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

// Same answer as Sim.groundAt, found by halving, because the scenery asks for hundreds of heights a frame.
const flat = new Map();
function ground(L, x) {
  let p = flat.get(L); if (!p) flat.set(L, p = L.top.flat()); let a = 0, b = p.length - 1; if (x < p[0][0] || x > p[b][0]) return 0;
  while (b - a > 1) { const m = a + b >> 1; if (p[m][0] < x) a = m; else b = m; }
  return p[a][1] + (p[b][1] - p[a][1]) * (x - p[a][0]) / (p[b][0] - p[a][0] || 1);
}

let c;
const fill = f => { c.fillStyle = f; c.fill(); };
const line = (s, w) => { c.strokeStyle = s; c.lineWidth = w; c.stroke(); };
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
const DASH = 'rgba(255,255,255,.3)', SHADE = THEMES.map(T => [dark(T.ground, .87), dark(T.ground, .74), dark(T.edge, .78)]);
function capsule(l, w, col) { c.lineCap = 'round'; seg(0, l / 2, 0, -l / 2, dark(col, .62), w + .05); seg(0, l / 2, 0, -l / 2, col, w); c.beginPath(); c.moveTo(w * .22, l / 2); c.lineTo(w * .22, -l / 2); dash('rgba(255,255,255,.3)', .016, .05, .05); c.lineCap = 'butt'; }

/* ---------- Rag dolls ---------- */
function head(id, mood, t = 0) {
  const L = LOOK[id];
  if (id === 'nan') { circ(-.2, .24, .15); fill('#c9c6d4'); circ(-.2, .24, .09); line('#a5a1b6', .025); circ(-.04, .05, .29); fill('#d9d6e2'); }
  if (id === 'pip') { circ(-.07, -.01, .275); fill('#8a4a26'); }
  if (id === 'monty') for (const x of [-.27, .2]) { circ(x, x < 0 ? .02 : .1, .11); fill(dark(L.skin, .7)); circ(x, x < 0 ? .02 : .1, .07); fill('#f3e3c8'); }
  if (id === 'dot') { circ(-.24, .22, .15); fill('#c9581c'); circ(-.24, .22, .11); fill('#e8762c'); circ(-.05, .03, .295); fill('#c9581c'); }
  if (id === 'fluff') for (const x of [-.2, .16]) { circ(x, .22, .11); fill(dark(L.skin, .7)); circ(x, .22, .065); fill('#e6bf8e'); }
  circ(0, 0, .27); fill(dark(L.skin, .7)); circ(.012, .012, .252); fill(L.skin);
  c.beginPath(); c.arc(0, 0, .215, 2.2, 4.4); dash(dark(L.skin, .72), .018, .045, .04);
  if (id === 'monty' || id === 'fluff') { c.beginPath(); c.ellipse(.13, -.09, .15, .115, 0, 0, TAU); fill(id === 'monty' ? '#f3e3c8' : '#e6bf8e'); }
  else { circ(.13, -.075, .05); fill('rgba(230,70,80,.35)'); }
  const e = [[.04, .03], [.18, .03]];
  if (mood === 'dead') for (const [x, y] of e) { seg(x - .045, y - .045, x + .045, y + .045, '#22131f', .032); seg(x - .045, y + .045, x + .045, y - .045, '#22131f', .032); }
  else for (const [x, y] of e) { const r = mood === 'scared' ? .062 : .048; circ(x, y, r); fill('#22131f'); circ(x + .015, y + .018, r * .34); fill('#fff'); }
  c.beginPath();
  if (mood === 'scared') { c.ellipse(.13, -.12, .042, .06, 0, 0, TAU); fill('#6b1f2c'); }
  else if (mood === 'dead') { c.moveTo(.05, -.13); c.lineTo(.2, -.13); dash('#22131f', .026, .035, .03); }
  else { c.arc(.12, -.075, .075, Math.PI * 1.12, Math.PI * 1.88); line('#6b1f2c', .026); }
  circ(.27, -.01, .045); fill(id === 'fluff' ? '#3a2018' : dark(L.skin, .86));
  c.translate(0, .055);
  if (id === 'pip') {
    c.beginPath(); c.arc(-.01, .09, .275, -.05, Math.PI + .05); c.closePath(); fill('#1c479c');
    c.beginPath(); c.arc(0, .1, .25, 0, Math.PI); c.closePath(); fill('#2f6fe4');
    c.beginPath(); c.ellipse(.27, .1, .19, .05, -.08, 0, TAU); fill('#1c479c'); circ(.06, .24, .05); fill('#fff');
  } else if (id === 'baron') {
    c.beginPath(); c.arc(-.02, .09, .29, -.1, Math.PI + .1); c.closePath(); fill('#cf6f93'); c.beginPath(); c.arc(-.02, .1, .265, 0, Math.PI); c.closePath(); fill('#f79bbb');
    for (const [x, y] of [[-.17, .17], [0, .28], [.12, .18], [-.04, .16]]) { circ(x, y, .032); fill('#fff'); }
    c.translate(0, -.055); c.lineCap = 'round'; c.beginPath(); c.moveTo(.23, -.06); c.quadraticCurveTo(.08, -.03, .02, -.12); c.moveTo(.2, -.06); c.quadraticCurveTo(.3, -.05, .33, -.12); line('#3a2018', .055); c.lineCap = 'butt';
  } else if (id === 'monty') {
    c.beginPath(); c.arc(-.02, .09, .275, -.02, Math.PI + .02); c.closePath(); fill('#a34d12'); c.beginPath(); c.arc(-.02, .1, .25, .02, Math.PI - .02); c.closePath(); fill('#ff8f3f');
    rr(-.3, .06, .56, .09, .04); fill('#f3e3c8'); c.beginPath(); c.moveTo(-.27, .105); c.lineTo(.24, .105); dash('#a34d12', .025, .03, .05); tuft(-.03, .39, .08);
  } else if (id === 'dot') {
    c.beginPath(); c.moveTo(-.28, -.04); c.quadraticCurveTo(-.3, .26, 0, .245); c.quadraticCurveTo(.25, .22, .25, .02); c.quadraticCurveTo(.12, .17, -.02, .1); c.quadraticCurveTo(-.16, .1, -.28, -.04); fill('#e8762c');
    for (const [x, y] of [[-.12, .17], [.02, .19], [.14, .15]]) seg(x - .05, y - .03, x + .03, y + .04, '#c9581c', .022);
    poly([[-.2, .22], [-.34, .34], [-.32, .16]]); fill('#27406e'); poly([[-.2, .22], [-.06, .36], [-.05, .2]]); fill('#27406e'); circ(-.2, .23, .045); fill('#2d8fc4');
  } else if (id === 'fluff') {
    c.beginPath(); c.arc(-.02, .07, .285, .1, Math.PI + .5); c.lineTo(-.1, .02); c.closePath(); fill('#56607c'); c.beginPath(); c.arc(-.02, .075, .26, .14, Math.PI + .45); c.lineTo(-.1, .04); c.closePath(); fill('#a9b4cd');
    c.beginPath(); c.arc(-.02, .075, .2, .6, 2.4); line('#e3e9f5', .035); for (const x of [-.18, -.04, .12]) { circ(x, .1, .02); fill('#56607c'); }
    c.beginPath(); c.moveTo(-.02, .34); c.quadraticCurveTo(-.1, .56, -.38, .44); c.quadraticCurveTo(-.22, .42, -.14, .3); c.closePath(); fill('#2f6fe4');
  } else {
    c.translate(0, -.055); c.beginPath(); c.arc(-.03, .06, .27, .55, 2.9); c.quadraticCurveTo(-.05, .1, .2, .19); fill('#d9d6e2');
    for (const [x, y] of e) { circ(x, y, .075); line('#4b3a86', .026); }
  }
}
// Pip's legs turn the pedals in step with the back wheel. Coming off the bike, they ease into the loose rag doll.
const turn = g => { const w = g.wheels[0]; return (w.pa + (w.getAngle() - w.pa) * alpha) * .36; };
const near = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
function pedal(g, side) {
  const A = g.parts['ul' + side], B = g.parts['ll' + side], left = g.attached ? 1 : 1 - (g.t - g.offT) / .2; if (A.u.torn || B.u.torn || !(left > 0)) return [];
  const spot = (b, x, y) => { const p = now(b), a = b.pa + (b.getAngle() - b.pa) * alpha; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
  const f = turn(g) + (side === 'B' ? Math.PI : 0), [cx, cy, cr] = g.R.crank, h = spot(g.parts.torso, 0, -.26), e = spot(g.ch, cx + cr * Math.cos(f), cy + cr * Math.sin(f) + .03);
  const l1 = .4, l2 = .42, dx = e[0] - h[0], dy = e[1] - h[1], d = Math.min(l1 + l2 - .01, Math.max(.1, Math.hypot(dx, dy))), a1 = Math.atan2(dy, dx) + Math.PI / 2 + Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const k = [h[0] + l1 * Math.sin(a1), h[1] - l1 * Math.cos(a1)], a2 = Math.atan2(e[1] - k[1], e[0] - k[0]) + Math.PI / 2, m = left * left * (3 - 2 * left);
  return [[A, (h[0] + k[0]) / 2, (h[1] + k[1]) / 2, a1], [B, (k[0] + e[0]) / 2, (k[1] + e[1]) / 2, a2]].map(([b, x, y, a]) => { const p = now(b), r = b.pa + (b.getAngle() - b.pa) * alpha; return [p.x + (x - p.x) * m, p.y + (y - p.y) * m, near(r, a, m)]; });
}
function limb(g, id, side, arm) {
  const L = LOOK[id], [a, b] = arm ? ['ua', 'la'] : ['ul', 'll'], P = g.parts, shade = side === 'B' ? .78 : 1, col = arm ? (id === 'baron' ? L.skin : L.top) : L.low;
  const ride = !arm && id === 'pip' ? pedal(g, side) : [];
  at(P[b + side], () => {
    if (arm) { capsule(.32, .13, dark(col, shade)); circ(0, -.19, .09); fill(dark(L.skin, .7 * shade)); circ(0, -.185, .075); fill(dark(L.skin, shade)); }
    else { capsule(.4, .15, dark(id === 'nan' || id === 'dot' ? L.skin : col, shade)); c.beginPath(); c.ellipse(.07, -.23, .16, .085, 0, 0, TAU); fill(dark(L.shoe, .75 * shade)); c.beginPath(); c.ellipse(.07, -.215, .145, .07, 0, 0, TAU); fill(dark(L.shoe, shade)); }
    if (P[b + side].u.torn) tuft(0, .2, .1 * swell(g, P[b + side].u));
  }, ride[1]);
  at(P[a + side], () => { capsule(arm ? .32 : .38, arm ? .15 : .19, dark(col, shade)); if (P[a + side].u.torn) tuft(0, .18, .12 * swell(g, P[a + side].u)); if (P[b + side].u.torn) tuft(0, -.18, .1 * swell(g, P[b + side].u)); }, ride[0]);
}
function torso(g, id) {
  const L = LOOK[id];
  at(g.parts.torso, () => {
    for (const [k, x, y] of [['uaF', .05, .2], ['ulF', .02, -.28], ['uaB', -.05, .2], ['ulB', -.02, -.28], ['head', 0, .32]]) if (g.parts[k].u.torn) tuft(x, y, .13 * swell(g, g.parts[k].u));
    rr(-.21, -.33, .42, .66, .15); fill(dark(L.top, .62)); rr(-.185, -.31, .38, .63, .13); fill(L.top);
    if (id === 'baron') { c.save(); rr(-.185, -.31, .38, .63, .13); c.clip(); c.fillStyle = '#f4f1e6'; for (let y = -.3; y < .3; y += .16) c.fillRect(-.2, y, .4, .075); c.restore(); }
    if (id === 'pip') { seg(-.17, .27, .17, -.24, '#7a4a22', .06); rr(-.24, -.3, .24, .22, .04); fill('#9a6230'); rr(-.24, -.18, .24, .1, .03); fill('#7a4a22'); }
    if (id === 'nan') for (const y of [.16, .02, -.12]) button(.13, y, .036, '#ffffff');
    if (id === 'monty') { rr(-.185, -.31, .38, .34, .1); fill(L.skin); for (const y of [.1, .2]) { c.beginPath(); c.moveTo(-.18, y); c.lineTo(.19, y); line('#ff8f3f', .05); } }
    if (id === 'dot') { c.beginPath(); c.arc(.02, .3, .16, Math.PI, 0); c.closePath(); fill('#fff'); for (const [x, y] of [[.08, .06], [-.06, -.02], [.1, -.12], [-.04, -.2]]) { circ(x, y, .03); fill('#fff'); } }
    if (id === 'fluff') { rr(-.13, -.02, .28, .28, .08); fill('#c3cde0'); circ(.01, .12, .075); fill('#2f6fe4'); rr(-.19, -.12, .39, .08, .02); fill('#5c3414'); if (g.R.armour && g.armour === false) { poly([[-.02, .27], [.06, .16], [-.02, .1], [.07, -.03]], false); line(INK, .03); } }
    c.beginPath(); c.moveTo(-.12, -.28); c.lineTo(-.12, .28); dash('rgba(255,255,255,.35)', .016, .05, .045);
    if (g.parts.torso.u.burst) { tuft(.02, .02, .19); tuft(.1, -.14, .12); }
  });
}
function wheel(b, id) {
  at(b, () => {
    const r = b.u.r, blur = Math.max(0, Math.min(1, (Math.abs(b.getAngularVelocity?.() || 0) - 9) / 16)), base = c.globalAlpha;
    if (blur) { // at speed the spokes melt into rings
      circ(0, 0, r); fill(id === 'baron' ? '#8a5426' : id === 'pip' ? '#22131f' : INK); circ(0, 0, r * (id === 'nan' ? .72 : .82)); fill(id === 'baron' ? '#8fa3c8' : '#dfe5ef');
      if (id === 'pip') { circ(0, 0, r * .57); line('#b2b7bf', r * .08); circ(0, 0, r * .29); line('#a3a8b2', r * .16); } else if (id === 'baron') { circ(0, 0, r * .5); line('#7b8fb8', r * .3); circ(0, 0, r * .2); fill('#5c3414'); } else { circ(0, 0, r * .34); fill('#aab1c0'); }
      if (blur === 1) return; c.globalAlpha = base * (1 - blur);
    }
    if (id === 'pip') { circ(0, 0, r); fill('#22131f'); button(0, 0, r * .84, '#dfe5ef'); }
    else if (id === 'baron') { circ(0, 0, r); fill('#8a5426'); circ(0, 0, r * .82); fill('#8fa3c8'); for (let i = 1; i < 4; i++) { circ(0, 0, r * i * .2); line('#5c71a0', .02); } circ(0, 0, r * .2); fill('#5c3414'); seg(0, 0, r * .8, 0, '#fff', .025); }
    else { circ(0, 0, r); fill(INK); circ(0, 0, r * .72); fill('#dfe5ef'); seg(-r * .6, 0, r * .6, 0, STEEL, .04); seg(0, -r * .6, 0, r * .6, STEEL, .04); }
    c.globalAlpha = base;
  });
}
const lc = (p, q) => [p[0] + (q[0] - p[0]) * .5, p[1] + (q[1] - p[1]) * .5];
// After a crash each piece of the ride is the same drawing, cut to its own outline.
function vehicle(g, id) {
  if (!g.pieces) return rideArt(g, id);
  for (const { b, cut } of g.pieces) at(b, () => { poly(cut); c.clip(); whole = true; rideArt(g, id); if (id === 'nan') armrest(g); whole = false; });
}
// Dot's parasol: shut on her shoulder, open while she floats.
function parasol(g) {
  if (g.pieces || !g.attached) return; const k = g.para = (g.para || 0) + ((g.jet ? 1 : 0) - (g.para || 0)) * .25;
  at(g.parts.torso, () => {
    c.rotate(.12 - .5 * (1 - k)); seg(-.08, .1, -.08, 1.62, '#7a4f28', .05); const w = .16 + .94 * k, y = 1.18 + .1 * k, top = 1.62 + .08 * k;
    c.beginPath(); c.moveTo(-.08 - w, y); c.quadraticCurveTo(-.08 - w * .8, top, -.08, top); c.quadraticCurveTo(-.08 + w * .8, top, -.08 + w, y); for (let i = 3; i >= -3; i -= 2) c.quadraticCurveTo(-.08 + w * i / 4, y + .1 * k, -.08 + w * (i - 1) / 4, y); c.closePath(); fill('#2d8fc4');
    c.beginPath(); c.moveTo(-.08 - w * .5, y + .02); c.quadraticCurveTo(-.08 - w * .42, top - .06, -.08, top); c.quadraticCurveTo(-.08 + w * .42, top - .06, -.08 + w * .5, y + .02); c.closePath(); fill('#f7f4ff'); circ(-.08, top, .045); fill('#27406e');
  });
}
function rideArt(g, id) {
  if (id === 'pip' && g.crank && !whole) at(g.crank, () => { c.rotate(turn(g) - (g.crank.pa + (g.crank.getAngle() - g.crank.pa) * alpha)); circ(0, 0, .1); line('#22131f', .04); seg(-.13, 0, .13, 0, '#22131f', .045); });
  at(g.ch, () => {
    if (id === 'pip') {
      const s = '#ff8f3f', d = '#a84d12'; c.lineCap = 'round'; c.lineJoin = 'round';
      const fr = () => { c.beginPath(); c.moveTo(-.62, 0); c.lineTo(-.27, .5); c.lineTo(.42, .54); c.lineTo(.04, .06); c.lineTo(-.62, 0); c.moveTo(-.29, .56); c.lineTo(.04, .06); c.moveTo(.66, 0); c.lineTo(.42, .72); };
      fr(); line(d, .13); fr(); line(s, .085); fr(); dash('rgba(255,255,255,.7)', .018, .05, .06);
      c.beginPath(); c.moveTo(.42, .72); c.lineTo(.4, .84); c.lineTo(.54, .83); line('#22131f', .06);
      c.beginPath(); c.ellipse(-.28, .58, .17, .055, .08, 0, TAU); fill('#22131f');
      c.lineCap = 'butt'; rr(.56, .42, .44, .34, .05); fill('#8a5426'); rr(.58, .44, .4, .3, .04); fill('#c98a48');
      for (let x = .66; x < .98; x += .09) seg(x, .45, x, .73, '#8a5426', .022); poly([[.62, .74], [.94, .74], [.98, .94], [.66, .94]]); fill('#fff'); poly([[.66, .94], [.81, .82], [.98, .94]], false); line(STEEL, .025);
    } else if (id === 'baron') {
      const shell = () => { c.beginPath(); c.moveTo(-1.02, .8); c.bezierCurveTo(-1, .1, -.85, .1, -.6, .1); c.lineTo(.6, .1); c.bezierCurveTo(.85, .1, 1, .1, 1.02, .8); c.closePath(); };
      for (const [x, y, r] of [[-.75, .86, .14], [-.05, .84, .12], [.2, .88, .16], [.5, .87, .19], [.76, .86, .13]]) { circ(x, y, r); fill('#eafaff'); circ(x - r * .3, y + r * .3, r * .25); fill('#fff'); }
      shell(); fill('#b9c6da'); c.save(); shell(); c.clip(); c.beginPath(); c.moveTo(-1.02, .9); c.lineTo(1.1, .9); c.lineTo(1, .3); c.quadraticCurveTo(0, .16, -.95, .34); fill('#fff'); c.restore();
      c.beginPath(); c.moveTo(-.86, .52); c.quadraticCurveTo(0, .3, .86, .52); dash('#26437a', .03, .1, .08);
      rr(-1.1, .76, 2.2, .1, .05); fill('#8fa3c8'); rr(-1.1, .75, 2.2, .035, .02); fill('#5c71a0');
      c.lineCap = 'round'; c.beginPath(); c.moveTo(.95, .84); c.lineTo(.95, 1.08); c.lineTo(.78, 1.08); c.lineTo(.78, 1.0); line('#8c98b4', .07); c.lineCap = 'butt';
    } else if (id === 'monty') {
      c.lineCap = 'round'; seg(.62, .02, .44, 1.12, '#12325c', .12); seg(.62, .02, .44, 1.12, '#3f7fc9', .075); seg(.36, 1.13, .56, 1.15, INK, .08); c.lineCap = 'butt';
      rr(-.74, .02, 1.36, .17, .08); fill('#12325c'); rr(-.71, .06, 1.3, .11, .05); fill('#3f7fc9'); rr(-.6, .16, .98, .035, .015); fill(INK); c.beginPath(); c.moveTo(-.62, .1); c.lineTo(.5, .1); dash('#fff', .02, .07, .06);
      circ(.6, .12, .08); fill('#ff8f3f');
    } else if (id === 'dot') {
      c.beginPath(); c.arc(-.66, .56, .2, 1.2, 5); line('#a9b7d6', .11); c.beginPath(); c.arc(-.66, .56, .2, 1.2, 5); line('#fff', .06);
      const cup = () => { c.beginPath(); c.moveTo(-.72, .92); c.quadraticCurveTo(-.66, .2, -.34, .1); c.lineTo(.34, .1); c.quadraticCurveTo(.66, .2, .72, .92); c.closePath(); };
      cup(); fill('#a9b7d6'); c.save(); cup(); c.clip(); c.beginPath(); c.moveTo(-.68, 1); c.lineTo(.8, 1); c.lineTo(.6, .26); c.quadraticCurveTo(0, .14, -.5, .3); fill('#fff'); c.fillStyle = '#2d8fc4'; c.fillRect(-1, .72, 2, .07); c.restore();
      for (const [x, y] of [[-.34, .5], [.02, .44], [.36, .5]]) { for (let i = 0; i < 5; i++) { circ(x + Math.cos(i * 1.257) * .065, y + Math.sin(i * 1.257) * .065, .042); fill('#e88bb0'); } circ(x, y, .035); fill('#fff'); }
      rr(-.77, .87, 1.54, .09, .045); fill('#fff'); rr(-.77, .865, 1.54, .03, .015); fill('#a9b7d6'); rr(-.6, .04, 1.2, .09, .045); fill('#a9b7d6');
    } else if (id === 'fluff') {
      const b = '#efe4d2', d = '#a08a6c', m = '#27406e'; c.lineCap = 'round'; for (const x of [-.4, .34]) { seg(x, .44, x * 1.3, .06, d, .19); seg(x, .44, x * 1.3, .06, b, .13); } seg(-.62, .02, .62, .02, '#5c3414', .12); seg(-.62, .035, .62, .035, '#8a5426', .06); c.lineCap = 'butt';
      c.beginPath(); c.moveTo(-.5, .7); c.quadraticCurveTo(-.9, .8, -.84, .32); c.quadraticCurveTo(-.7, .5, -.5, .5); c.closePath(); fill(m);
      const neck = () => { c.beginPath(); c.moveTo(.16, .7); c.quadraticCurveTo(.5, .85, .54, 1.24); c.lineTo(.62, 1.42); c.lineTo(.72, 1.27); c.quadraticCurveTo(.98, 1.14, 1.06, .97); c.quadraticCurveTo(1.02, .85, .88, .9); c.quadraticCurveTo(.72, .96, .68, .8); c.lineTo(.52, .42); c.closePath(); };
      neck(); line(d, .06); neck(); fill(b); rr(-.58, .36, 1.14, .4, .19); fill(d); rr(-.55, .39, 1.08, .34, .16); fill(b);
      c.beginPath(); c.moveTo(.1, .74); c.quadraticCurveTo(.42, .9, .5, 1.34); c.lineTo(.6, 1.3); c.quadraticCurveTo(.56, .9, .34, .68); c.closePath(); fill(m); circ(.76, 1.12, .035); fill(INK); circ(1, .97, .018); fill(INK);
      rr(-.32, .4, .4, .36, .05); fill('#2f6fe4'); c.beginPath(); c.moveTo(-.3, .45); c.lineTo(.06, .45); dash('#fff', .025, .06, .05); c.beginPath(); c.moveTo(.86, 1.06); c.quadraticCurveTo(.6, .92, .36, .98); line('#5c3414', .035);
    } else {
      c.save(); if (g.fold) { c.translate(-.5, .2); c.rotate(1.25 * g.fold); c.scale(1, 1 - .45 * g.fold); c.translate(.5, -.2); }
      rr(-1.02, .55, .28, .36, .08); fill('#8c98b4'); rr(-.99, .58, .22, .3, .06); fill('#d5dcea'); seg(-.88, .9, -.88, 1.0, '#22131f', .06); seg(-.8, .82, -.7, .9, '#8c98b4', .06);
      c.beginPath(); c.moveTo(-.76, .1); c.lineTo(-.86, 1.24); c.quadraticCurveTo(-.84, 1.5, -.58, 1.46); c.quadraticCurveTo(-.4, 1.42, -.38, 1.2); c.lineTo(-.3, .1); c.closePath(); fill('#3c2d78'); 
      c.beginPath(); c.moveTo(-.7, .14); c.lineTo(-.79, 1.22); c.quadraticCurveTo(-.76, 1.42, -.6, 1.4); c.quadraticCurveTo(-.45, 1.36, -.43, 1.2); c.lineTo(-.36, .14); c.closePath(); fill('#6a55c2');
      for (const y of [.8, 1.05, 1.28]) button(-.54, y, .045, '#ffffff');
      c.restore();
      rr(-.72, .06, 1.2, .48, .12); fill('#3c2d78'); rr(-.68, .3, 1.15, .22, .1); fill('#8a76dd'); rr(-.68, .1, 1.12, .2, .06); fill('#6a55c2'); c.beginPath(); c.moveTo(-.6, .2); c.lineTo(.36, .2); dash('#fff', .02, .07, .06);
    }
  });
}
function armrest(g) { at(g.ch, () => { rr(-.42, .5, .74, .2, .1); fill('#3c2d78'); rr(-.4, .54, .72, .15, .08); fill('#8a76dd'); circ(.25, .61, .1); fill('#6a55c2'); circ(.25, .61, .05); line('#fff', .018); }); }

let alpha = 1, S = 1, tilt = null, whole = false;
function at(b, f, pose) { if (whole) return f(); c.save(); if (tilt && !b.u.r) { c.translate(tilt.x, tilt.y); c.rotate(tilt.a); c.translate(-tilt.x, -tilt.y); } if (pose) { c.translate(pose[0], pose[1]); c.rotate(pose[2]); f(); return c.restore(); } c.translate(b.px + (b.getPosition().x - b.px) * alpha, b.py + (b.getPosition().y - b.py) * alpha); c.rotate(b.pa + (b.getAngle() - b.pa) * alpha); f(); c.restore(); }
const now = b => { const p = b.getPosition(); return { x: b.px + (p.x - b.px) * alpha, y: b.py + (p.y - b.py) * alpha }; };
// A soft shadow on whatever is underneath: ground, shelf, lift or bridge. It fades with height, so jumps are easier to judge.
function shadow(o, g) {
  const q = now(o.attached ? o.ch : o.parts.torso); let y = solid(g.L, q.x, 0) ? ground(g.L, q.x) : -1e9; if (y > q.y + .5) return;
  for (const b of g.shelves) { const p = now(b); if (Math.abs(p.x - q.x) < b.u.w / 2 && p.y + .2 < q.y + .3) y = Math.max(y, p.y + .2); }
  for (const b of g.props) if (b.u.k === 'plank') { const p = now(b); if (Math.abs(p.x - q.x) < b.u.w / 2 + .1 && p.y < q.y + .3) y = Math.max(y, p.y + .1); }
  const h = Math.max(0, q.y - y), k = 1 - h / 7; if (k <= 0) return;
  c.save(); c.globalAlpha = .3 * k; c.beginPath(); c.ellipse(q.x, y - .05, 1.05 * (.55 + .45 * k), .1, Math.atan2(ground(g.L, q.x + .5) - ground(g.L, q.x - .5), 1) * (h < 1.5 && Math.abs(y - ground(g.L, q.x)) < .1 ? 1 : 0), 0, TAU); fill('#0b1020'); c.restore();
}
function doll(g) {
  const id = g.R.id, v = g.parts.head.getLinearVelocity(), mood = g.state === 'dead' ? 'dead' : g.state === 'won' ? 'happy' : (!g.attached || (g.started && !g.grounded) || v.length() > 13) ? 'scared' : 'happy';
  const q = now(g.attached ? g.ch : g.parts.torso), away = g.dodge > 0 ? Math.min(1, g.dodge * 8, (.5 - g.dodge) * 12 + .3) : 0;
  c.save(); if (away) { c.translate(q.x, q.y + .35 * away); c.scale(1 - .22 * away, 1 - .22 * away); c.translate(-q.x, -q.y); c.globalAlpha = 1 - .45 * away; }
  tilt = g.tilt && g.attached ? { x: q.x, y: q.y, a: g.tilt } : null;
  if (g.squash && g.attached) { const s = Math.max(-.14, Math.min(.16, g.squash)), y = q.y - g.wheels[0].u.r; c.translate(q.x, y); c.scale(1 + s * .6, 1 - s); c.translate(-q.x, -y); }
  for (const w of g.wheels) if (id !== 'pip') wheel(w, id);
  const paint = {
    armB: () => limb(g, id, 'B', 1), armF: () => limb(g, id, 'F', 1), legB: () => limb(g, id, 'B', 0), legF: () => limb(g, id, 'F', 0),
    torso: () => torso(g, id), head: () => at(g.parts.head, () => { head(id, mood); if (g.parts.head.u.torn) tuft(0, -.27, .1 * swell(g, g.parts.head.u)); }),
    ride: () => { if (id === 'pip') g.wheels.forEach(w => wheel(w, id)); vehicle(g, id); }, over: () => g.pieces || armrest(g), parasol: () => parasol(g),
  };
  // Threads still holding a torn part: they stretch thin, snap, and spring back
  for (const h of g.threads || []) {
    const a = h.a.getWorldPoint(h.p), b = h.b.getWorldPoint(h.q), d = Math.hypot(b.x - a.x, b.y - a.y), k = h.snap ? 1 - (g.t - h.snap) / .3 : 1; if (k <= 0 || d > 6) continue;
    c.lineCap = 'round'; for (let i = -1; i < 2; i++) {
      const sag = (h.snap ? .5 : Math.max(0, .5 - d * .4)) + i * .07, w = i * .05, col = i ? '#fff' : LOOK[id].top; c.beginPath();
      if (h.snap) { const r = .5 * k * k; for (const [s, e] of [[a, b], [b, a]]) { c.moveTo(s.x + w, s.y); c.quadraticCurveTo(s.x + (e.x - s.x) * r * .5 + w, s.y + (e.y - s.y) * r * .5 - .12 * (1 - k), s.x + (e.x - s.x) * r + w * 3, s.y + (e.y - s.y) * r - .3 * (1 - k)); } } else { c.moveTo(a.x + w, a.y); c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - sag * .6, b.x - w, b.y); }
      line(col, .045 * Math.max(.45, 1 - d * .35));
    } c.lineCap = 'butt';
  }
  for (const k of LOOK[id].order) paint[k]();
  tilt = null; c.restore();
}

/* ---------- Scenery ---------- */
function backdrop(W, H, T, cam) {
  const g = c.createLinearGradient(0, 0, 0, H * .8); g.addColorStop(0, T.sky[0]); g.addColorStop(1, T.sky[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (T.stars) for (let i = 0; i < 70; i++) { const x = ((seed(i) * (W + 40) - cam.x * 1.2) % (W + 40) + W + 40) % (W + 40) - 20; c.globalAlpha = .35 + .6 * seed(i + 5); circ(x, seed(i + 200) * H * .7, .8 + seed(i + 90) * 1.3); fill('#fff'); }
  const u = Math.max(H, 420), sx = W * .78 - cam.x * .5, sy = H * .22 + cam.y * .8;
  c.globalAlpha = .35; circ(sx, sy, u * .125); fill(T.sun); c.globalAlpha = .8; circ(sx, sy, u * .085); fill(T.sun); if (T.stars) for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { circ(sx + i * u * .024, sy + j * u * .024, u * .012); fill(T.far); }
  for (let i = 0; i < 3; i++) {
    const span = W + 500, x = ((i * span / 3 + seed(i) * 180 - cam.x * (3 + i)) % span + span) % span - 220, y = H * (.12 + .13 * seed(i + 9)), r = u * (.03 + .014 * seed(i + 4));
    c.globalAlpha = .7; c.fillStyle = T.cloud; c.beginPath(); c.roundRect(x - r * 2.6, y, r * 5.2, r * 1.1, r * .55); c.arc(x - r * .7, y + r * .1, r * .95, 0, TAU); c.moveTo(x + r * 1.5, y + r * .2); c.arc(x + r * .8, y + r * .2, r * .7, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
  const hill = (col, base, amp, par, f) => {
    const off = cam.x * par, y = x => H * base + cam.y * par * .7 - amp * H * (.55 * Math.sin((x + off) * f) + .45 * Math.sin((x + off) * f * 2.3 + 1));
    c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 14) c.lineTo(x, y(x)); c.lineTo(W + 20, H + 20); fill(col);
    c.beginPath(); for (let x = -20 - off % 14; x <= W + 20; x += 14) c.lineTo(x, y(x) + 9); c.lineDashOffset = off % 22; c.globalAlpha = .4; dash(T.cloud, 2, 12, 10); c.globalAlpha = 1; c.lineDashOffset = 0;
  };
  hill(T.far, .56, .08, 6, .0036); hill(T.near, .73, .06, 13, .0052);
}
function tree(x, y, k, T) {
  if (k % 5 === 0) { // a bush
    c.beginPath(); for (const [i, j, r] of [[-.45, .2, .36], [.05, .38, .48], [.5, .2, .34]]) { c.moveTo(x + i + r, y + j); c.arc(x + i, y + j, r, 0, TAU); } fill(T.tree);
    c.beginPath(); c.arc(x + .05, y + .38, .36, .5, 2.6); return dash(DASH, .035, .09, .08);
  }
  const h = 1.2 + seed(k) * 1.5, w = .45 + seed(k + 3) * .3; seg(x, y, x, y + h * .5, T.tree, .1);
  c.beginPath(); if (k % 3) { c.moveTo(x - w, y + h * .35); c.quadraticCurveTo(x - w * .4, y + h * .8, x, y + h * 1.25); c.quadraticCurveTo(x + w * .4, y + h * .8, x + w, y + h * .35); c.closePath(); } else c.ellipse(x, y + h * .8, w, h * .45, 0, 0, TAU);
  fill(T.tree);
  c.beginPath(); if (k % 3) { c.moveTo(x, y + h * .42); c.lineTo(x, y + h * 1.12); } else c.ellipse(x, y + h * .8, w * .76, h * .45 - w * .24, 0, 0, TAU); dash(DASH, .035, .1, .09);
}
function terrain(L, T, x0, x1, bottom) {
  for (let k = Math.floor(x0 / 6.5) - 1; k * 6.5 < x1 + 2; k++) { if (seed(k + 77) < .2) continue; const x = k * 6.5 + seed(k) * 3; if (x < -12 || solid(L, x, 1.1) === null) continue; tree(x, ground(L, x) - .1, k + 100, T); }
  L.chains.forEach((ch, i) => {
    const p = L.top[i], a = p[0], b = p[p.length - 1]; if (b[0] < x0 - 1 && i < L.chains.length - 1 || a[0] > x1 + 1 && i) return;
    c.beginPath();
    if (!i) { c.moveTo(-60, bottom); c.lineTo(-60, a[1] + 7); c.lineTo(a[0], a[1] + 7); } else c.moveTo(a[0], bottom);
    for (const q of p) c.lineTo(q[0], q[1]);
    if (i === L.chains.length - 1) { c.lineTo(b[0], b[1] + 7); c.lineTo(b[0] + 60, b[1] + 7); c.lineTo(b[0] + 60, bottom); } else c.lineTo(b[0], bottom);
    c.closePath(); fill(T.ground);
    c.save(); c.clip();
    // Two deeper layers of cloth, each with its own seam
    const l = Math.max(x0 - 1, i ? a[0] : -60), r = Math.min(x1 + 1, i < L.chains.length - 1 ? b[0] : 1e9), [under, lower, trim] = SHADE[THEMES.indexOf(T)];
    [[1.7, .22, .62, under], [4.1, .35, .37, lower]].forEach(([d, amp, f, col]) => {
      const y = x => ground(L, x) - d + amp * Math.sin(x * f + d), from = Math.floor(l) - 1;
      c.beginPath(); c.moveTo(from, bottom - 9); for (let x = from; x <= r + 1; x++) c.lineTo(x, y(x)); c.lineTo(r + 1, bottom - 9); c.closePath(); fill(col);
      c.beginPath(); for (let x = from; x <= r + 1; x++) c.lineTo(x, y(x) - .16); c.lineDashOffset = from; c.globalAlpha = .28; dash(T.edge, .04, .22, .18); c.globalAlpha = 1; c.lineDashOffset = 0;
    });
    for (let k = Math.floor(x0 / 4) - 1; k * 4 < x1 + 3; k++) {
      const x = k * 4 + seed(k + 5) * 2, y = ground(L, x) - 2.6 - seed(k + 8) * 2.4, s = .4 + seed(k + 2) * .4;
      c.save(); c.translate(x, y); c.rotate(seed(k) - .5);
      if (seed(k + 31) < .4) { circ(0, 0, s * .6); fill(T.deep); circ(0, 0, s * .42); line(under, .05); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { circ(i * s * .13, j * s * .13, s * .07); fill(under); } } // a lost button
      else { rr(-s, -s * .75, s * 2, s * 1.5, .12); fill(T.deep); rr(-s + .1, -s * .75 + .1, s * 2 - .2, s * 1.5 - .2, .06); c.globalAlpha = .35; dash(T.edge, .035, .12, .1); c.globalAlpha = 1; } // a patch
      c.restore();
    }
    // The hem folds down the side of a gap, and its lower edge is cut with pinking shears
    c.globalAlpha = .55; if (i) seg(a[0], a[1], a[0], bottom, trim, .36); if (i < L.chains.length - 1) seg(b[0], b[1], b[0], bottom, trim, .36); c.globalAlpha = 1;
    const z0 = Math.floor(l * 4) - 1; c.beginPath(); for (let n = z0; n <= r * 4 + 1; n++) c.lineTo(n / 4, ground(L, n / 4) - (n % 2 ? .42 : .25)); for (let n = Math.ceil(r * 4) + 1; n >= z0; n -= 2) c.lineTo(n / 4, ground(L, n / 4)); c.closePath(); fill(trim);
    c.restore();
    for (let k = Math.floor(l / 1.7); k < r / 1.7; k++) { // loose thread ends along the top
      if (seed(k + 51) < .45) continue; const x = k * 1.7 + seed(k + 13), s = .12 + seed(k + 19) * .14; if (x < a[0] + .3 || x > b[0] - .3 && i < L.chains.length - 1) continue; const y = ground(L, x) - .03;
      c.beginPath(); for (const o of [-.7, .1, .8]) { c.moveTo(x + o * .06, y); c.quadraticCurveTo(x + o * .06, y + s * .7, x + o * s, y + s * (1.2 - Math.abs(o) * .3)); } line(T.edge, .045);
    }
    const top = d => { c.beginPath(); let on = 0; for (let j = 0; j < p.length; j++) { if (p[j + 1] && p[j + 1][0] < x0 - 1) continue; on++ ? c.lineTo(p[j][0], p[j][1] - d) : c.moveTo(p[j][0], p[j][1] - d); if (p[j][0] > x1 + 1) break; } };
    c.lineJoin = 'round'; top(.13); line(T.edge, .26); c.globalAlpha = .7; top(.13); dash(T.stitch, .035, .2, .2); c.globalAlpha = 1;
    if (T.shiny) { c.globalAlpha = .85; top(.05); dash('#fff', .06, 1.7, 1.3); c.globalAlpha = 1; }
  });
}
function solid(L, x, m) { for (const p of L.top) if (x > p[0][0] + m && x < p[p.length - 1][0] - m) return true; return null; }

/* ---------- Props ---------- */
function blade(r) {
  c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, k = i % 2 ? r : r * .9; c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } c.closePath(); fill(STEEL);
  circ(0, 0, r * .84); fill('#d5dbe8'); c.beginPath(); c.arc(0, 0, r * .84, .5, 2); c.arc(0, 0, r * .4, 2, .5, true); fill('#fff'); c.beginPath(); c.arc(0, 0, r * .84, 3.6, 5.1); c.arc(0, 0, r * .4, 5.1, 3.6, true); fill(STEEL2);
  circ(0, 0, r * .4); fill(RED); circ(0, 0, r * .16); fill('#fff');
}
function props(g, T, x0, x1, t) {
  const see = (x, m = 3) => x > x0 - m && x < x1 + m;
  for (const f of g.fans) if (f.x < x1 + 2 && f.x + f.w > x0 - 2) { // wind shows as drifting threads; a green vent blows up, a grey fan blows along
    const n = Math.round(f.w * f.h / (f.ay ? 7 : 9)), sp = f.ay ? .5 : .55 + Math.abs(f.ax) * .02; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const o = (t * sp * (.8 + seed(i) * .5) + seed(i + 40)) % 1; c.globalAlpha = .75 * Math.sin(o * Math.PI);
      if (f.ay) { const x = f.x + seed(i + 9) * f.w, y = f.y + o * f.h; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + .16, y + .35, x, y + .7); c.quadraticCurveTo(x - .16, y + 1.05, x, y + 1.4); line(GREEN, .07); }
      else { const d = Math.sign(f.ax), x = f.x + (d > 0 ? o : 1 - o) * f.w, y = f.y + .3 + seed(i + 9) * (f.h - .6), w = d * (1 + Math.abs(f.ax) * .06); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * .5, y + .16, x + w, y); line('#fff', .06); }
    }
    c.globalAlpha = 1; c.lineCap = 'butt';
    if (f.ay && f.h < 9) { rr(f.x, f.y - .04, f.w, .2, .06); fill(GREEN2); for (let x = f.x + .2; x < f.x + f.w - .1; x += .34) { rr(x, f.y + .02, .2, .09, .03); fill('#d6f7e9'); } }
    else if (!f.ay && f.h < 9) { const x = f.ax > 0 ? f.x : f.x + f.w, y = f.y + 5.6; seg(x, y, x, y + 14, T.tree, .1); c.save(); c.translate(x, y); c.scale(f.ax > 0 ? 1 : -1, 1); rr(-.5, -.3, .5, .6, .12); fill('#36405a'); c.beginPath(); c.ellipse(.12, 0, .16, .95, 0, 0, TAU); fill(INK); for (let i = 0; i < 3; i++) { const a = Math.cos(t * 17 + i * 2.1); c.beginPath(); c.ellipse(.14, a * .5, .07, .36 * Math.abs(a) + .08, 0, 0, TAU); fill(STEEL2); } c.beginPath(); c.ellipse(.12, 0, .16, .95, 0, 0, TAU); line(STEEL, .06); c.restore(); }
  }
  for (const s of g.boosts) if (see(s.x, 6)) { c.save(); c.translate(s.x, s.y); rr(0, -.02, s.w, .13, .05); fill('#fff'); for (let i = 0; i < s.w * 2; i++) { const q = ((i * .5 + t * 2.4) % s.w); c.beginPath(); c.moveTo(q, .02); c.lineTo(q + .2, .055); c.lineTo(q, .1); fill(GREEN); } for (let i = 0; i < 4; i++) { const q = (i + .3) * s.w / 4, o = (t * 3 + i * .25) % 1; c.globalAlpha = 1 - o; poly([[q, .3 + o * .3], [q + .3, .5 + o * .3], [q, .7 + o * .3]], false); line(GREEN, .09); c.globalAlpha = 1; } c.restore(); }
  for (const s of g.springs) if (see(s.x)) {
    const k = s.hit < .5 ? Math.exp(-s.hit * 7) * Math.cos(s.hit * 26) : 0, h = .36 + k * .55; c.save(); c.translate(s.x, s.y);
    c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(i % 2 ? .42 : -.42, h * i / 8); c.lineJoin = 'round'; line(STEEL, .09); line(STEEL2, .05); rr(-.85, h, 1.7, .2, .1); fill(GREEN2); rr(-.82, h + .05, 1.64, .15, .07); fill(GREEN); c.beginPath(); c.moveTo(-.7, h + .12); c.lineTo(.7, h + .12); dash('#fff', .03, .1, .08); c.restore();
  }
  for (const b of g.lids) if (see(b.u.x0, b.u.w / 2 + 1)) { // drawn exactly like the ground around it, and it all falls away together
    const w = b.u.w, a = b.u.x0 - w / 2, y = b.u.y0 + .2, drop = now(b).y + .2 - y, fall = drop < -.01 ? drop : 0, [under, lower, trim] = SHADE[THEMES.indexOf(T)], back = g.regrow && t - b.u.grown < .3 ? (t - b.u.grown) / .3 : 1; if (fall < -45) continue;
    c.save(); c.globalAlpha = back; c.translate(0, fall); c.beginPath(); c.rect(a - (fall ? 0 : .2), y - 40, w + (fall ? 0 : .4), 40); c.save(); c.clip(); c.fillStyle = T.ground; c.fillRect(a - 1, y - 41, w + 2, 41);
    for (const [d, amp, f, col] of [[1.7, .22, .62, under], [4.1, .35, .37, lower]]) { const top = x => y - d + amp * Math.sin(x * f + d); c.beginPath(); c.moveTo(a - 1, y - 41); for (let x = Math.floor(a) - 1; x <= a + w + 2; x++) c.lineTo(x, top(x)); c.lineTo(a + w + 2, y - 41); c.closePath(); fill(col); }
    c.beginPath(); for (let n = Math.floor((a - 1) * 4), e = (a + w + 1) * 4; n <= e; n++) c.lineTo(n / 4, y - (n % 2 ? .42 : .25)); c.lineTo(a + w + 1, y); c.lineTo(a - 1, y); c.closePath(); fill(trim); c.restore();
    const lap = fall ? .02 : .24; seg(a - lap, y - .13, a + w + lap, y - .13, T.edge, .26); c.globalAlpha = .7 * back; c.beginPath(); c.moveTo(a, y - .13); c.lineTo(a + w, y - .13); dash(T.stitch, .035, .2, .2); if (T.shiny) { c.beginPath(); c.moveTo(a, y - .05); c.lineTo(a + w, y - .05); dash('#fff', .06, 1.7, 1.3); } c.restore();
  }
  for (const b of g.shelves) { const w = b.u.w; if (b.u.k === 'lid' || !see(b.getPosition().x, w / 2 + 1)) continue; at(b, () => {
    if (b.u.k === 'tile') { if (t - b.u.grown < .25) { const k = (t - b.u.grown) / .25; c.scale(k * (1.6 - .6 * k), k * (1.6 - .6 * k)); } const q = b.u.hit && t - b.u.hit < .45 ? Math.sin(t * 90) * .035 : 0; c.translate(q, 0); if (!b.u.hit) for (const x of [-w * .36, w * .36]) seg(x, .2, x, 16, T.near, .035); rr(-w / 2, -.24, w, .44, .12); fill(RED2); rr(-w / 2, -.12, w, .32, .1); fill(b.u.hit ? '#ff9a8c' : RED); c.beginPath(); c.moveTo(-w / 2 + .12, .04); c.lineTo(w / 2 - .12, .04); dash('#fff', .05, .14, .12); return; }
    if (b.u.k === 'lift') { seg(-w * .35, .2, -w * .35, 16, T.near, .05); seg(w * .35, .2, w * .35, 16, T.near, .05); }
    rr(-w / 2, -.24, w, .44, .14); fill(b.u.k === 'lift' ? GREEN2 : dark(T.edge, .6)); rr(-w / 2, -.12, w, .32, .12); fill(b.u.k === 'lift' ? GREEN : T.edge); c.beginPath(); c.moveTo(-w / 2 + .15, .04); c.lineTo(w / 2 - .15, .04); dash(b.u.k === 'lift' ? '#d6f7e9' : T.stitch, .05, .2, .16);
  }); }
  for (const q of g.guns) if (see(q.x)) { const hot = q.next - g.t; c.save(); c.translate(q.x, q.y); rr(-.16, 0, .32, 2.3, .08); fill(INK); for (const y of [.4, 1.7]) { rr(-.62, y - .17, .9, .34, .08); fill(INK); rr(-.58, y - .12, .82, .26, .06); fill(STEEL); circ(-.62, y, .13); fill(hot > 0 && hot < .3 ? RED : INK); } circ(0, 2.35, .2); fill(RED); c.restore(); }
  for (const b of g.bolts) at(b, () => { const col = RED; for (let i = 1; i < 4; i++) seg(.4 + i * .3, 0, .55 + i * .3, 0, 'rgba(255,255,255,.7)', .05); seg(-.42, 0, .4, 0, INK, .15); seg(-.4, 0, .36, 0, SHINE, .08); circ(.4, 0, .17); fill(INK); circ(.4, 0, .13); fill(col); });
  if (g.key && !g.key.got && see(g.key.x)) { c.save(); c.translate(g.key.x, g.key.y + Math.sin(t * 3) * .1); circ(0, 0, .75); fill('rgba(255,255,255,.35)'); c.beginPath(); c.moveTo(-.34, -.4); c.lineTo(-.24, .2); c.quadraticCurveTo(0, .62, .24, .2); c.lineTo(.34, -.4); c.closePath(); fill('#c98a1c'); c.beginPath(); c.moveTo(-.28, -.34); c.lineTo(-.2, .18); c.quadraticCurveTo(0, .52, .2, .18); c.lineTo(.28, -.34); c.closePath(); fill(GOLD); rr(-.38, -.48, .76, .17, .06); fill('#c98a1c'); for (let i = 0; i < 9; i++) { circ(-.14 + i % 3 * .14, .2 - (i / 3 | 0) * .17, .03); fill('#8a5a00'); } c.restore(); }
  if (g.gate && see(g.gate.getPosition().x)) { const p = g.gate.getPosition(), up = g.gate.u.open ? Math.min(1, (g.t - g.gate.u.open) * 1.5) : 0; c.save(); c.translate(p.x, p.y + up * 7); for (let y = .1; y < 16; y += .5) { rr(-.34, y, .4, .2, .05); fill('#c98a1c'); rr(-.06, y + .25, .4, .2, .05); fill(GOLD); } rr(-.5, .9, 1, 1.1, .14); fill('#8a5a00'); rr(-.42, .98, .84, .94, .1); fill(GOLD); circ(0, 1.55, .13); fill(INK); poly([[-.06, 1.5], [.06, 1.5], [.1, 1.15], [-.1, 1.15]]); fill(INK); c.restore(); }
  for (const b of g.traps) {
    const u = b.u, p = b.getPosition(); if (!see(u.k === 'pins' ? p.x + u.w / 2 : p.x, 5)) continue;
    if (u.k === 'pins') { c.save(); c.translate(now(b).x, p.y); for (let j = 0; j < u.n; j++) { const x = (j + .5) * u.w / u.n; poly([[x - .06, 0], [x + .06, 0], [x, .64]]); fill(STEEL); poly([[x - .06, 0], [x, 0], [x, .64]]); fill('#fff'); } rr(-.15, -.12, u.w + .3, .24, .12); fill(RED2); rr(-.12, -.06, u.w + .24, .17, .08); fill(RED); c.beginPath(); c.moveTo(0, .02); c.lineTo(u.w, .02); dash('#fff', .03, .1, .1); c.restore(); }
    if (u.k === 'chaser') at(b, () => { blade(u.r); });
    if (u.k === 'swing') { const n = 14; seg(u.x0, u.y0, p.x, p.y, INK, .09); seg(u.x0, u.y0, p.x, p.y, STEEL2, .04); seg(u.x0, u.y0, u.x0, u.y0 + 14, T.tree, .1); circ(u.x0, u.y0, .2); fill(INK); at(b, () => { for (let i = 0; i < n; i++) { const a = i / n * TAU, x = Math.cos(a) * u.r, y = Math.sin(a) * u.r; seg(x * .8, y * .8, x * 1.18, y * 1.18, STEEL2, .05); circ(x * 1.18, y * 1.18, .07); fill('#fff'); } circ(0, 0, u.r); fill(RED2); circ(0, .03, u.r * .92); fill(RED); for (const s of [-1, 0, 1]) { c.beginPath(); c.ellipse(0, .03, Math.abs(s) * u.r * .5 + .01, u.r * .88, 0, s < 0 ? Math.PI / 2 : -Math.PI / 2, s < 0 ? Math.PI * 1.5 : Math.PI / 2); dash('#fff', .035, .1, .09); } }); }
    if (u.per && !b.isActive()) { const left = u.per - (g.t + u.ph) % u.per, warn = left < .45; rr(p.x - .3, p.y + 6.2, .6, 14, .1); fill(RED2); circ(p.x, p.y + 6.2, .2); fill(warn ? '#fff' : RED); c.globalAlpha = warn ? .8 : .3; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x, p.y + 6); dash(RED, warn ? .1 : .05, .18, .22); c.globalAlpha = 1; rr(p.x - .4, p.y - .05, .8, .13, .05); fill(warn ? RED : STEEL2); continue; }
    if (u.k === 'curtain') { rr(p.x - .3, p.y + 11, .6, 9, .1); fill(RED2); for (let y = .15; y < 20; y += .42) { const l = (y * 7 | 0) % 2 ? 1 : -1; seg(p.x - .42 * l, p.y + y, p.x + .42 * l, p.y + y + .16, STEEL, .07); seg(p.x - .42 * l, p.y + y + .02, p.x + .42 * l, p.y + y + .18, '#fff', .03); circ(p.x - .42 * l, p.y + y, .1); fill(RED); } seg(p.x, p.y, p.x, p.y + 20, 'rgba(255,255,255,.5)', .03); }
    if (u.k === 'press') { const h = u.top || 14, y = p.y + 1.7; if (!u.top) { rr(p.x - .16, y + .9, .32, h, .05); fill(STEEL); seg(p.x - .05, y + .9, p.x - .05, y + h, STEEL2, .08); } rr(p.x - u.w / 2 + .12, y + .25, u.w - .24, u.top ? h - .25 : .85, .12); fill('#36405a'); rr(p.x - u.w / 2 + .22, y + .42, u.w - .44, .3, .08); fill(INK); rr(p.x - u.w / 2, y, u.w, .3, .06); fill(STEEL); rr(p.x - u.w / 2, y, u.w, .13, .05); fill(RED); for (let i = 0; i < 3; i++) { const o = (t * .9 + i / 3) % 1; c.globalAlpha = (1 - o) * .6; circ(p.x + (i - 1) * u.w * .3, y - .1 - o * .5, .07 + o * .1); fill('#fff'); } c.globalAlpha = 1; }
    if (u.k === 'slam') { const y = now(b).y; seg(p.x, y + 1, p.x, y + 18, STEEL, .3); seg(p.x - .05, y + 1, p.x - .05, y + 18, STEEL2, .08); rr(p.x - u.w / 2, y + .1, u.w, .95, .14); fill('#36405a'); rr(p.x - u.w / 2 + .14, y + .4, u.w - .28, .34, .08); fill(INK); rr(p.x - u.w / 2 - .06, y, u.w + .12, .24, .06); fill(RED); c.globalAlpha = .18; rr(p.x - u.w / 2, u.y0 - .03, u.w, .1, .04); fill(RED); c.globalAlpha = 1; }
    if (u.k === 'jack') { const up = p.y - u.y0; for (let j = 0; j < u.n; j++) { const x = u.x0 + (j + .5) * u.w / u.n - u.w / 2; c.beginPath(); c.ellipse(x, u.y0 - .08, .09, .045, 0, 0, TAU); fill('#1a0a1e'); if (up > -.68) { const h = up + .72; poly([[x - .07, u.y0 - .06], [x + .07, u.y0 - .06], [x, u.y0 + h - .04]]); fill(STEEL); poly([[x - .07, u.y0 - .06], [x, u.y0 - .06], [x, u.y0 + h - .04]]); fill('#fff'); } } }
    if (u.k === 'cutter') { if (u.ay) { let y = solid(g.L, u.x0, .1) ? ground(g.L, u.x0) : u.y0 - u.ay - u.r; for (const s of g.shelves) { const q = s.getPosition(); if (Math.abs(q.x - u.x0) < s.u.w / 2 && q.y < u.y0) y = Math.max(y, q.y + .2); } seg(u.x0, y, u.x0, u.y0 + u.ay + 14, T.tree, .1); rr(u.x0 - .3, y - .03, .6, .16, .06); fill(T.tree); } at(b, () => blade(u.r)); }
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
  for (const [i, b] of g.buttons.entries()) if (!b.got && see(b.x)) { const y = b.y + Math.sin(t * 3 + i) * .07; circ(b.x, y, .42); fill('rgba(255,255,255,.35)'); button(b.x, y, .3, GOLD, Math.sin(t * 1.4 + i) * .5); }
  const f = g.flag; if (see(f, 6)) {
    const y = ground(g.L, f) + (g.fled ? Math.abs(Math.sin(Math.min(1, (t - g.fled) / .7) * Math.PI * 3)) * 1.1 : 0); c.save(); c.translate(f, y); 
    for (const x of [-1.9, 1.9]) { rr(x - .14, 0, .28, 4, .1); fill(INK); circ(x, 4.05, .26); fill(GREEN); }
    c.beginPath(); c.moveTo(-1.9, 3.75); c.quadraticCurveTo(0, 3.2, 1.9, 3.75); c.lineTo(1.9, 2.75); c.quadraticCurveTo(0, 2.2, -1.9, 2.75); c.closePath(); fill('#fff'); c.save(); c.clip(); c.fillStyle = INK; for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) c.fillRect(-1.95 + i * .33, 2.2 + j * .33, .33, .33); c.restore();
    c.beginPath(); c.moveTo(-1.9, 3.75); c.quadraticCurveTo(0, 3.2, 1.9, 3.75); line(INK, .08); c.restore();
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

/* ---------- Bits that fly ---------- */
let bits = [];
function spray(kind, x, y, n, o = {}) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (o.v || 3) * (.3 + Math.random()); bits.push({ kind, x, y, vx: Math.cos(a) * v + (o.vx || 0), vy: Math.sin(a) * v + (o.vy || 0), r: (o.r || .12) * (.6 + Math.random() * .8), a, t: 0, life: (o.life || 2) * (.6 + Math.random() * .7), col: o.cols ? o.cols[i % o.cols.length] : '#fff' }); }
  if (bits.length > 220) bits.splice(0, bits.length - 220);
}
const ring = (x, y, col) => bits.push({ kind: 'ring', x, y, vx: 0, vy: 0, r: .35, a: 0, t: 0, life: .35, col });
const streak = (x, y, vx, col = '#fff') => bits.push({ kind: 'streak', x, y, vx, vy: 0, r: .5 + Math.random() * .7, a: 0, t: 0, life: .3, col });
function shout(x, y, s) { const l = bits.find(b => b.kind === 'text'); if (l && l.t < .45) return; bits = bits.filter(b => b.kind !== 'text'); bits.push({ kind: 'text', s, x, y, vx: 0, vy: 1.6, t: 0, life: .9, a: (Math.random() - .5) * .3 }); }
function tick(dt, g) {
  for (const b of bits) {
    b.t += dt; if (b.rest) continue; const gr = { fluff: -5, scrap: -9, dust: -1, bubble: 1.2, steam: 2.5 }[b.kind] || 0, dr = { fluff: 1.6, bubble: 1.5, steam: 1.5, dust: 2 }[b.kind] || .2;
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
  const q = now(g.attached ? g.ch : g.parts.torso), x = cam.ox + cam.sx + (q.x + 2.6 - cam.x) * S, y = cam.oy + cam.sy - (q.y + .8 - cam.y) * S, r = 7.4 * S, wide = c.createRadialGradient(x, y, r * .35, x, y, r);
  wide.addColorStop(0, 'rgba(5,7,14,0)'); wide.addColorStop(.6, 'rgba(5,7,14,.5)'); wide.addColorStop(1, 'rgba(5,7,14,.975)');
  c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = wide; c.fillRect(0, 0, W, H); c.restore();
  for (const b of g.traps) { const p = b.getPosition(), px = b.u.k === 'pins' ? p.x + b.u.w / 2 : p.x, far = Math.abs(px - q.x - 2.6); if (far < 5) continue; c.globalAlpha = Math.min(.8, (far - 5) * .25) * (.6 + .4 * Math.sin(g.t * 3 + px)); circ(px, b.u.k === 'needle' || b.u.k === 'jack' ? b.u.y0 + .3 : p.y + (b.u.k === 'curtain' || b.u.k === 'press' ? 1.9 : .3), .1); fill('#ff5a4f'); }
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

window.Draw = {
  THEMES, spray, shout, ring, streak, tick, clear() { bits = []; },
  frame(ctx, g, W, H, dpr, cam, a, text, others = [], me = null) {
    c = ctx; alpha = a; S = cam.z; const T = THEMES[Sim.LEVELS.indexOf(g.L)], t = g.t;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); backdrop(W, H, T, cam);
    c.translate(cam.ox + cam.sx, cam.oy + cam.sy); c.scale(S, -S); c.translate(-cam.x, -cam.y);
    const x0 = cam.x - cam.ox / S, x1 = x0 + W / S, bottom = cam.y - (H - cam.oy) / S - 1;
    terrain(g.L, T, x0, x1, bottom); signs(g, T, text); for (const o of others) { shadow(o, g); doll(o); } props(g, T, x0, x1, t); shadow(g, g); doll(g); if (g.L.dark) lamp(g, W, H, dpr, cam); drawBits();
    const taken = []; if (me) flag(g, me, true, taken); for (const o of others) flag(o, o.who, false, taken);
  },
  // A new try opens like a hole cut in cloth, from the rider outward. k runs from 0 to 1.
  iris(ctx, k, x, y, W, H, dpr, level) {
    c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); const far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) * 1.1, r = 70 + (far - 70) * k * k, n = 44;
    c.beginPath(); c.rect(0, 0, W, H); for (let i = 0; i <= n * 2; i++) { const a = -i / n * Math.PI, q = i % 2 ? r : r * .93; i ? c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : c.moveTo(x + q, y); } c.closePath(); c.fillStyle = SHADE[level][2]; c.fill('evenodd');
  },
  face(cv, id) { const s = c; c = cv.getContext('2d'); const n = cv.width; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, n); c.translate(n * .46, n * .56); c.scale(n / .82, -n / .82); head(id, 'happy'); c = s; },
};
}
