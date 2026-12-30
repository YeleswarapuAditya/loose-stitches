// Loose Stitches: what coins are for. The price list, the rewards for beating levels, and how the outfits look. Menus are in main.js.
const Shop = (() => {
  const TAU = Math.PI * 2, MEDAL = 25; // what each of a level's three marks pays the first time: beaten, all the coins, in one piece
  const key = id => id.replace(/-\d+$/, ''); // a level's id without the number of its layout

  // Hats are drawn with y up, on a head about .27 across, with the brim near y = .1. Nothing here is red, because red means danger.
  const HATS = [
    { id: 'boat', name: 'Paper boat', cost: 30, up: .06, art(p) { p.poly([[-.36, .13], [.36, .13], [.24, -.02], [-.24, -.02]], '#c3cbdb', .02); p.poly([[-.2, .13], [.2, .13], [0, .42]], '#ffffff'); p.poly([[-.4, .15], [.4, .15], [.27, .02], [-.27, .02]], '#eef1f7'); p.line([[-.27, .02], [0, .15], [.27, .02]], '#a9b4c8', .016); } },
    { id: 'thimble', name: 'Thimble', cost: 40, art(p) { p.poly([[-.25, .07], [.25, .07], [.19, .42], [-.19, .42]], '#8f9bb3', .03); p.poly([[-.03, .07], [.25, .07], [.19, .42], [-.03, .42]], '#b8c2d6'); for (let j = 0; j < 3; j++) for (let i = -2; i < 3; i++) p.dot(i * .08 + (j % 2) * .03, .17 + j * .085, .016, '#66728c'); p.bar(-.29, .04, .58, .07, '#d7deea'); } },
    { id: 'party', name: 'Party hat', cost: 60, art(p) { p.poly([[-.21, .08], [.21, .08], [-.02, .56]], '#7a4fd0', .03); p.line([[-.17, .17], [.15, .22]], '#ffffff', .04); p.line([[-.12, .3], [.08, .35]], '#5fd0e0', .04); for (let i = 0; i < 5; i++) p.dot(-.02 + Math.cos(i * 1.257) * .05, .56 + Math.sin(i * 1.257) * .05, .045, i % 2 ? '#5fd0e0' : '#ffffff'); } },
    { id: 'beret', name: 'Beret', cost: 80, art(p) { p.oval(-.06, .2, .35, .15, '#1f5f58'); p.oval(-.04, .22, .32, .12, '#2f8a7f'); p.bar(-.25, .06, .5, .07, '#1f5f58'); p.line([[-.05, .33], [-.02, .41]], '#1f5f58', .04); } },
    { id: 'topper', name: 'Top hat', cost: 120, art(p) { p.poly([[-.2, .1], [.2, .1], [.23, .52], [-.23, .52]], '#2a3350', .03); p.oval(0, .52, .23, .045, '#46527a'); p.bar(-.205, .13, .41, .08, '#5fb7e8'); p.bar(-.36, .06, .72, .06, '#1b2233'); p.line([[-.15, .25], [-.17, .47]], '#5c6a96', .025); } },
    { id: 'crown', name: 'Crown', cost: 200, art(p) { const q = [[-.25, .07], [.25, .07], [.29, .38], [.13, .23], [0, .44], [-.13, .23], [-.29, .38]]; p.poly(q, '#a87400', .035); p.poly(q, '#ffcf3f'); p.bar(-.25, .07, .5, .06, '#e0a200'); for (const [x, y] of [[.29, .39], [0, .45], [-.29, .39]]) p.dot(x, y, .035, '#ffffff'); for (const x of [-.13, 0, .13]) p.dot(x, .16, .028, '#4fc3f0'); } },
  ];
  // Fabrics colour the shirt and sleeves, with a pattern on the chest, which is about .4 by .66 around the middle
  const each = f => p => { for (let y = -.32; y < .36; y += .11) for (let x = -.16; x < .22; x += .11) f(p, x, y, Math.round((y + .32) / .11) % 2 * .055); };
  const CLOTHS = [
    { id: 'spots', name: 'Spots', cost: 30, col: '#1f8f8a', art: each((p, x, y, o) => p.dot(x + o, y, .026, '#e9fbf6')) },
    { id: 'stripes', name: 'Sailor stripes', cost: 30, col: '#f2f4fa', art(p) { for (let y = -.3; y < .34; y += .13) p.bar(-.24, y, .5, .055, '#2a4a8c'); } },
    { id: 'denim', name: 'Denim', cost: 50, col: '#4c6f9e', art(p) { p.bar(.03, -.02, .13, .14, '#3c5a84'); p.line([[.03, .09], [.16, .09]], '#f0c98a', .014); p.line([[.17, .32], [.17, -.32]], '#f0c98a', .014); } },
    { id: 'gingham', name: 'Gingham', cost: 50, col: '#f3f7f2', art(p) { for (let y = -.32; y < .34; y += .13) p.bar(-.24, y, .5, .065, 'rgba(47,138,90,.5)'); for (let x = -.2; x < .24; x += .13) p.bar(x, -.35, .065, .7, 'rgba(47,138,90,.5)'); } },
    { id: 'stars', name: 'Night sky', cost: 80, col: '#2a2f6b', art: each((p, x, y, o) => { const r = .014 + .012 * Math.abs(Math.sin(x * 40 + y * 23)); p.poly([[x + o - r * 2, y], [x + o, y + r * .6], [x + o + r * 2, y], [x + o, y - r * .6]], '#fff3c4'); p.poly([[x + o, y - r * 2], [x + o + r * .6, y], [x + o, y + r * 2], [x + o - r * .6, y]], '#fff3c4'); }) },
    { id: 'satin', name: 'Gold satin', cost: 150, col: '#e2a81c', art(p) { for (const [x, w, a] of [[-.1, .05, .35], [.02, .09, .6], [.15, .03, .45]]) p.poly([[x, -.34], [x + w, -.34], [x + w + .08, .34], [x + .08, .34]], `rgba(255,246,205,${a})`); } },
  ];
  const THREADS = [
    { id: 'teal', name: 'Teal thread', cost: 15, col: '#12a594' }, { id: 'pink', name: 'Pink thread', cost: 15, col: '#ff6fb1' }, { id: 'lime', name: 'Lime thread', cost: 15, col: '#8bd62f' },
    { id: 'silver', name: 'Silver thread', cost: 30, col: '#dfe7f5' }, { id: 'rainbow', name: 'Rainbow thread', cost: 80, col: '' }, // its colour goes round with the clock
  ];
  const SLOTS = { hat: HATS, cloth: CLOTHS, thread: THREADS }, find = (slot, id) => SLOTS[slot].find(o => o.id === id);
  // Two small steps for each toy's power. Every level can be beaten without them, and they are off in races.
  const STEPS = [60, 120], QUICK = .15, LONG = .1;
  const boosted = (R, n) => !n ? R : { ...R, back: R.back * (1 - QUICK * n), last: R.last * (1 + LONG * n) };

  // The marks a level has earned so far, on any of its layouts: beaten, every coin, in one piece
  const marks = (best, k) => { const all = Object.keys(best || {}).filter(id => key(id) === k).map(id => best[id] || {}); return [all.length > 0, all.some(b => b.all), all.some(b => b.whole)]; };
  const medals = best => [...new Set(Object.keys(best || {}).map(key))].reduce((n, k) => n + marks(best, k).filter(Boolean).length, 0) * MEDAL;
  // Only things that exist, for outfits that come from another player
  const clean = w => Object.fromEntries(Object.keys(SLOTS).filter(s => typeof w?.[s] === 'string' && find(s, w[s])).map(s => [s, w[s]]));

  // A small set of brushes, so the art above stays short. ink lets a toy that was just hit go white all over.
  const brushes = (c, ink = f => f) => {
    const fill = f => { c.fillStyle = ink(f); c.fill(); }, path = q => { c.beginPath(); q.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
    return {
      poly(q, f, edge) { path(q); c.closePath(); if (edge) { c.lineJoin = 'round'; c.strokeStyle = ink(f); c.lineWidth = edge; c.stroke(); c.lineJoin = 'miter'; } fill(f); },
      line(q, f, w) { path(q); c.lineCap = 'round'; c.strokeStyle = ink(f); c.lineWidth = w; c.stroke(); c.lineCap = 'butt'; },
      dot(x, y, r, f) { c.beginPath(); c.arc(x, y, r, 0, TAU); fill(f); }, oval(x, y, a, b, f) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); fill(f); },
      bar(x, y, w, h, f) { c.beginPath(); c.roundRect(x, y, w, h, Math.min(w, h) * .3); fill(f); },
    };
  };
  const spun = (t = 0) => `hsl(${Math.round(t * 70 % 360)} 85% 62%)`;
  return { MEDAL, SLOTS, STEPS, find, boosted, marks, medals, clean, brushes, spun, key };
})();
if (typeof module !== 'undefined') module.exports = Shop;
