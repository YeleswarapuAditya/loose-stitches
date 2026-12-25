// Loose Stitches: how the factory's staff are painted. Draw hands over its pens; what the villains do is in sim.js.
const Villains = pen => {
  const TAU = Math.PI * 2, { INK, RED, RED2, STEEL, STEEL2, SHINE, GREEN, GREEN2, fill, line, dash, circ, rr, poly, seg, now } = pen, SKIN = '#d9a27c', BAND = '#c9d6e6';
  let c;
  const eye = (x, y, r, look = 0, lid = 0, iris = INK) => { // lid: 0 wide open, 1 shut
    circ(x, y, r + .07); fill(INK); circ(x, y, r); fill('#fff'); c.save(); c.clip(); circ(x + look * r * .4, y - r * .05, r * .52); fill(iris); circ(x + look * r * .45, y - r * .05, r * .26); fill(INK); circ(x + look * r * .3 - r * .12, y + r * .14, r * .1); fill('#fff');
    if (lid > 0) { c.fillStyle = RED2; c.fillRect(x - r, y + r - 2 * r * lid, r * 2, r * 2 * lid); seg(x - r, y + r - 2 * r * lid, x + r, y + r - 2 * r * lid, INK, .06); } c.restore();
  };
  const tag = (x, y, s, size, col) => { c.save(); c.translate(x, y); c.scale(1, -1); c.font = `800 ${size}px Lexend, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
  const target = (x, y, w, k) => { c.globalAlpha = .35 + .5 * k; rr(x - w, y - .03, w * 2, .12, .04); fill(RED); c.globalAlpha = 1; for (const s of [-1, 1]) poly([[x + s * w, y + .1], [x + s * (w + .32 * (1.4 - k)), y + .5], [x + s * (w + .1), y + .5]]), fill(RED); };

  // A conveyor belt laid over the floor, its slats running back the way you came
  function belt(u, t, x0, x1) {
    const y = u.y0, a = Math.max(u.x0, x0 - 1), b = Math.min(u.x0 + u.w, x1 + 1); if (b < a) return;
    c.fillStyle = INK; c.fillRect(a, y - .62, b - a, .62); c.fillStyle = '#4c566f'; c.fillRect(a, y - .16, b - a, .16);
    for (let x = Math.ceil((a + t * 1.6) / .8) * .8 - t * 1.6; x < b; x += .8) if (x > a) seg(x, y, x - .1, y - .16, INK, .07);
    for (let k = Math.ceil(a / 1.3); k * 1.3 < b; k++) { circ(k * 1.3, y - .38, .19); fill(STEEL); c.save(); c.translate(k * 1.3, y - .38); c.rotate(t * 6); seg(-.13, 0, .13, 0, STEEL2, .05); c.restore(); }
  }
  // The Stitcher: a needle machine with a temper. Its eyes stay on you; its needles stay on the red mark.
  function stitcher(b, u, g, t) {
    const p = now(b), y = u.y0, s = g.t - u.t0, aim = s < .8 ? s / .8 : 0, drop = p.y - y, shut = 3.95 + (s < .8 ? Math.sin(t * 70) * .03 * aim : 0), look = Math.max(-1, Math.min(1, (g.parts.torso.getPosition().x - p.x) / 4));
    c.fillStyle = INK; c.fillRect(u.x0, y + 5.95, u.w, .34); c.fillStyle = STEEL; c.fillRect(u.x0, y + 6.06, u.w, .1);
    if (s < .95) target(u.x, y, .5, Math.min(1, aim || 1));
    c.save(); c.translate(p.x, y); c.lineJoin = 'round';
    for (const x of [-.34, 0, .34]) { seg(x, drop + .5, x, shut + .3, INK, .2); seg(x, drop + .5, x, shut + .3, STEEL2, .11); poly([[x - .1, drop + .55], [x + .1, drop + .55], [x, drop]]); fill(INK); poly([[x - .05, drop + .52], [x + .05, drop + .52], [x, drop + .12]]); fill(SHINE); }
    ['#f4ecd8', '#5bb8b0', '#efc98a'].forEach((col, i) => { const x = (i - 1) * .34; c.beginPath(); c.moveTo(x, drop + .72); c.bezierCurveTo(x + .7 + i * .2, drop + 1.2, x - .6, shut + .1, (i - 1) * .62, shut + 1.9); line(col, .05); });
    rr(-.62, drop + .95, 1.24, .26, .08); fill(INK); rr(-.55, drop + 1, 1.1, .16, .05); fill(RED);
    c.beginPath(); c.moveTo(-.75, shut); c.lineTo(.75, shut); c.lineTo(1.28, shut + .6); c.lineTo(1.28, shut + 1.75); c.quadraticCurveTo(1.28, shut + 2.05, 1, shut + 2.05); c.lineTo(-1, shut + 2.05); c.quadraticCurveTo(-1.28, shut + 2.05, -1.28, shut + 1.75); c.lineTo(-1.28, shut + .6); c.closePath(); line(INK, .26); fill(RED);
    c.save(); c.clip(); c.fillStyle = RED2; c.fillRect(-1.3, shut, .42, 2.1); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-1.3, shut + 1.72, 2.6, .14); c.restore(); c.beginPath(); c.moveTo(-1.05, shut + .62); c.lineTo(-.6, shut + .16); c.lineTo(.6, shut + .16); c.lineTo(1.05, shut + .62); dash('#ffe1dc', .045, .13, .1);
    eye(-.48, shut + 1.1, .36, look, 0, RED); eye(.48, shut + 1.1, .36, look, 0, RED); poly([[-1.02, shut + 1.66], [-.1, shut + 1.24], [-.1, shut + 1.44], [-.98, shut + 1.86]]); fill(INK); poly([[1.02, shut + 1.66], [.1, shut + 1.24], [.1, shut + 1.44], [.98, shut + 1.86]]); fill(INK);
    for (let i = 0; i < 5; i++) seg(-.4 + i * .2, shut + .28, -.34 + i * .2, shut + .52, INK, .06); seg(-.5, shut + .4, .5, shut + .4, INK, .06); // a mouth it has sewn shut itself
    for (const x of [-.95, .95]) { circ(x, shut + 2.1, .2); fill(INK); circ(x, shut + 2.1, .1); fill(STEEL2); }
    c.restore();
    if (s > .8 && s < 3) { c.globalAlpha = Math.min(1, 3 - s); for (let i = -1; i < 2; i++) { seg(u.hit + i * .34 - .12, y + .04, u.hit + i * .34 + .12, y + .16, '#fff', .06); seg(u.hit + i * .34 - .12, y + .16, u.hit + i * .34 + .12, y + .04, '#fff', .06); } c.globalAlpha = 1; } else if (s < .8) u.hit = u.x;
  }

  // The Inspector: one enormous eye behind a magnifying glass, and a stamp the size of a door.
  function inspector(b, u, g, t) {
    const q = g.parts.torso.getPosition(), y = u.y0, on = q.x > u.x0 && q.x < u.x0 + u.w, to = on && u.from ? 1 : 0; u.up = (u.up || 0) + (to - (u.up || 0)) * .09; u.lid = (u.lid ?? 1) + ((u.look === 2 ? 0 : u.look ? .52 : 1) - (u.lid ?? 1)) * .25;
    if (u.lens === undefined || !to && u.up < .02) u.lens = q.x + 3; u.lens += (Math.max(u.x0 + 2, Math.min(u.x0 + u.w - 2, q.x + 2.6)) - u.lens) * .08;
    if (u.up > .02) {
      const x = u.lens, h = y + 4.15 + (1 - u.up) * 5 + Math.sin(t * 1.3) * .08, r = 1.62, hot = u.look === 2;
      if (hot) { c.globalAlpha = .2; poly([[x - 1.2, h - .9], [x + 1.2, h - .9], [q.x + 2.4, y], [q.x - 2.4, y]]); fill(RED); c.globalAlpha = 1; }
      c.save(); c.translate(x, h); c.lineCap = 'round';
      c.save(); c.rotate(-.75); seg(r, 0, r + 2.4, 0, INK, .56); seg(r + .1, 0, r + 2.4, 0, '#8a5426', .34); for (let i = 0; i < 4; i++) { rr(r + 1.05 + i * .3, -.44, .32, .9, .15); fill(INK); rr(r + 1.1 + i * .3, -.38, .23, .78, .11); fill(BAND); } c.restore(); // gloved fingers around the handle
      circ(0, 0, r + .22); fill(INK); circ(0, 0, r + .1); fill(STEEL2); circ(0, 0, r - .06); fill(SKIN); c.save(); circ(0, 0, r - .06); c.clip();
      c.beginPath(); c.ellipse(0, -.05, 1.34, .92, 0, 0, TAU); fill('#fff'); line(INK, .1); const look = Math.max(-.5, Math.min(.5, (q.x - x) * .16)); circ(look, -.22, .62); fill(hot ? RED : '#6d8a5b'); circ(look, -.22, hot ? .2 : .32); fill(INK); circ(look - .2, .02, .12); fill('#fff');
      for (let i = 0; i < 4; i++) seg((i < 2 ? -1 : 1) * 1.25, -.1 + (i % 2) * .16, (i < 2 ? -1 : 1) * .78, -.02 + (i % 2) * .22, '#d97a72', .035);
      const e = 1.05 - 2.1 * u.lid; c.beginPath(); c.moveTo(-r, 2); c.lineTo(-r, -.05); c.quadraticCurveTo(0, e * 1.5, r, -.05); c.lineTo(r, 2); c.closePath(); fill('#c48a66'); c.beginPath(); c.moveTo(-r, -.05); c.quadraticCurveTo(0, e * 1.5, r, -.05); line(INK, .12);
      for (let i = -3; i < 4; i++) { const k = 1 - (i / 4.2) ** 2, yy = -.05 + (e * .75 + .02) * k; seg(i * .36, yy, i * .44, yy + (u.lid > .75 ? -.24 : .2), INK, .055); }
      seg(-1.2, 1.12 - (hot ? .22 : 0), 1.1, 1.24 - (hot ? .42 : 0), '#5b3c2c', .3); c.restore();
      c.beginPath(); c.arc(0, 0, r - .3, 2, 2.7); line('rgba(255,255,255,.7)', .13); c.lineCap = 'butt';
      if (u.look === 1) { c.globalAlpha = .6 + .4 * Math.sin(t * 22); circ(0, 0, r + .32); line(RED, .1); c.globalAlpha = 1; }
      c.restore();
    }
    const s = g.t - u.t0, p = now(b); if (s < 1.35) {
      const z = p.y; if (s < .24) target(u.x, y, 2.1, 1);
      if (s > .22 && s < 1.35) { c.save(); c.globalAlpha = Math.min(1, (1.35 - s) * 3); c.translate(u.x, y); c.scale(1, .35); tag(0, .5, 'REJECT', 1.1, RED); c.restore(); c.globalAlpha = 1; }
      seg(p.x, z + 1.3, p.x, z + 3.4, INK, .8); seg(p.x, z + 1.3, p.x, z + 3.4, '#8a5426', .58); circ(p.x, z + 3.7, .8); fill(INK); circ(p.x, z + 3.7, .69); fill('#a8693a'); circ(p.x - .22, z + 3.95, .18); fill('#cf9560');
      rr(p.x - 2.2, z, 4.4, 1.5, .2); fill(INK); rr(p.x - 2.08, z + .34, 4.16, 1.04, .14); fill('#8a5426'); rr(p.x - 2.08, z + .06, 4.16, .34, .08); fill(RED); rr(p.x - 1.7, z + .5, 3.4, .76, .1); fill('#fff7ea'); tag(p.x, z + .86, 'REJECT', .68, RED);
    }
  }

  // The Night Guard: boots, keys and a cap at the back of the room. The torch is the part to worry about.
  function guard(u, g, t) {
    const y = u.y0, gx = u.x0 + u.w / 2 + (u.spot - u.x0 - u.w / 2) * .55, d = u.spot > gx ? 1 : -1, step = Math.sin(t * 4), BLUE = '#33456f', DEEP = '#1d2947';
    c.save(); c.translate(gx, y + .15); c.scale(d, 1); c.lineJoin = 'round'; c.lineCap = 'round';
    for (const [x, k, col] of [[-.35, -step, DEEP], [.35, step, BLUE]]) { c.save(); c.translate(x, 2.1); c.rotate(k * .2); seg(0, 0, 0, -1.45, INK, .84); seg(0, 0, 0, -1.45, col, .64); rr(-.42, -2, 1.15, .62, .2); fill(INK); rr(-.36, -1.86, 1, .4, .14); fill('#4a3428'); c.restore(); }
    rr(-1.15, 1.85, 2.3, 2.3, .8); fill(INK); rr(-1.05, 1.95, 2.1, 2.1, .72); fill(BLUE); rr(-1.05, 2.1, 2.1, .3, .05); fill('#20160f'); rr(-.18, 2.06, .4, .38, .06); fill('#d8b04a'); poly([[.3, 3.1], [.75, 3.1], [.7, 3.45], [.52, 3.6], [.34, 3.45]]); fill('#d8b04a');
    c.save(); c.translate(-.85, 2.1); c.rotate(step * .3); circ(0, -.28, .24); line('#d8b04a', .07); for (const a of [-.3, 0, .35]) seg(a * .5, -.5, a, -.98, STEEL2, .09); c.restore(); // the noisy keys
    circ(.12, 4.7, .82); fill(INK); circ(.12, 4.7, .72); fill(SKIN); circ(.82, 4.6, .22); fill(INK); circ(.8, 4.6, .15); fill('#c98566'); rr(.02, 4.2, .95, .24, .12); fill('#6b5a50'); seg(.26, 4.9, .62, 4.82, INK, .1); circ(.45, 4.72, .08); fill(INK); seg(.26, 4.55, .58, 4.55, '#b07a5c', .06);
    c.beginPath(); c.arc(.05, 5.05, .86, 0, Math.PI); c.closePath(); line(INK, .2); fill(DEEP); rr(-.1, 4.96, 1.45, .2, .1); fill(INK); circ(.3, 5.45, .15); fill('#d8b04a');
    seg(-.2, 3.6, .95, 3.05, INK, .62); seg(-.2, 3.6, .95, 3.05, BLUE, .44); circ(1.05, 3, .3); fill(INK); circ(1.05, 3, .21); fill(SKIN);
    c.save(); c.translate(1.1, 3); c.rotate(Math.atan2(-3, Math.abs(u.spot - gx))); rr(-.3, -.17, .85, .34, .08); fill(INK); poly([[.5, -.17], [.85, -.32], [.85, .32], [.5, .17]]); fill(STEEL2); c.restore();
    c.restore();
  }
  // The torch beam. Drawn after the dark, so it is the one bright thing in the room.
  function beam(u, g) {
    const y = u.y0, d = u.spot > u.x0 + u.w / 2 + (u.spot - u.x0 - u.w / 2) * .55 ? 1 : -1, gx = u.x0 + u.w / 2 + (u.spot - u.x0 - u.w / 2) * .55 + d * 1.6, h = y + 2.75, hot = u.seen > 0, k = c.createLinearGradient(gx, h, u.spot, y);
    k.addColorStop(0, hot ? 'rgba(255,120,90,.75)' : 'rgba(255,240,180,.7)'); k.addColorStop(1, hot ? 'rgba(255,80,60,.42)' : 'rgba(255,236,165,.34)');
    poly([[gx, h + .2], [gx, h - .2], [u.spot - u.r, y], [u.spot + u.r, y]]); fill(k); c.beginPath(); c.ellipse(u.spot, y + .02, u.r, .2, 0, 0, TAU); fill(hot ? 'rgba(255,90,70,.8)' : 'rgba(255,244,196,.75)'); circ(gx, h, .26); fill('#fffbe6');
    for (const q of g.crates) { c.globalAlpha = .5; rr(q.x - 1.1, q.y + 1.45, 2.2, .06, .03); fill(GREEN); c.globalAlpha = 1; }
  }
  // The Chief Toy: ninety-nine per cent finished, and very proud of the ninety-nine. One seam is left open on purpose, with the needle still in it.
  function chief(u, g, t) {
    if (!u.met) return; const y = pen.ground(g.L, u.x), still = g.t - u.froze < 1, x = u.px + (u.x - u.px) * pen.alpha; u.stiff = (u.stiff || 0) + ((still ? 1 : 0) - (u.stiff || 0)) * .35;
    const k = u.stiff, a = x * .95 * (1 - k), run = Math.sin(a) * (1 - k), bob = Math.abs(Math.cos(a)) * .16 * (1 - k), FUR = '#f7efe2', SHADE = '#d9cbb8', NAVY = '#2c3f78', DEEP = '#1c2a55', SATIN = '#e9ecfb';
    const out = (col, w = .11) => { c.save(); c.lineJoin = 'round'; line(INK, w * 2); c.restore(); fill(col); };
    const leg = (px, s, col, boot) => { c.save(); c.translate(px, 1.25 + bob); c.rotate(s * .7); rr(-.27, -1.05, .54, 1.2, .24); out(col); rr(-.3, -1.22, .92, .46, .2); out(boot); c.restore(); };
    const arm = (px, py, th, col) => { c.save(); c.translate(px, py); c.rotate(th); rr(-.22, -1.25, .44, 1.4, .22); out(col); rr(-.24, -1.02, .48, .2, .06); fill(SATIN); circ(0, -1.3, .27); out('#fff'); c.restore(); };
    c.save(); c.translate(x, y); c.globalAlpha = .25; c.beginPath(); c.ellipse(0, .04, 1.5, .13, 0, 0, TAU); fill('#0b1020'); c.globalAlpha = 1;
    if (k > .05) { // for sale: the card it would have been sold on
      c.save(); c.globalAlpha = k; c.translate(0, 0); rr(-1.75, .02, 3.5, 5.35 * k, .18); fill('rgba(255,255,255,.3)'); line('rgba(255,255,255,.95)', .07); c.restore();
    }
    leg(-.28, -run, SHADE, DEEP); arm(-.5, 2.75 + bob, -.35 - run * .5 - k * 1.65, NAVY);
    c.save(); c.translate(0, bob); c.rotate(-.1 * (1 - k));
    c.beginPath(); c.moveTo(-.62, 1.05); c.quadraticCurveTo(-.95, 2, -.6, 3.05); c.lineTo(.6, 3.05); c.quadraticCurveTo(.95, 2, .62, 1.05); c.closePath(); out(NAVY); c.save(); c.clip();
    c.fillStyle = SATIN; c.fillRect(-.16, 1, .9, 2.2); c.fillStyle = NAVY; c.fillRect(.5, 1, .5, 2.2); poly([[-.95, 2.75], [-.6, 3.15], [1, 1.75], [.8, 1.35]]); fill('#8fa6e8'); poly([[-.95, 2.75], [.8, 1.35]], false); dash('#fff', .035, .1, .08); c.restore();
    for (const yy of [1.45, 1.8]) { circ(.2, yy, .075); fill(DEEP); }
    c.lineCap = 'round'; for (let i = 0; i < 4; i++) seg(-.74, 1.55 + i * .22, -.52, 1.62 + i * .22, '#fff', .045); c.beginPath(); c.moveTo(-.63, 2.4); c.quadraticCurveTo(-1.15, 2.2, -1.12, 1.75 + Math.sin(t * 6) * .06); line('#fff', .045); seg(-1.12, 1.78, -1.04, 1.38, INK, .1); seg(-1.12, 1.78, -1.04, 1.38, STEEL2, .05); // the last seam
    // The head: a show rabbit, ears pressed, smile fixed
    c.translate(.08, 3.72);
    for (const [ex, er, col] of [[-.3, .2, SHADE], [.14, .06, FUR]]) { c.save(); c.translate(ex, .55); c.rotate(er * (1 - k) + (1 - k) * .3 + Math.sin(a * 2) * .06); rr(-.21, -.2, .42, 1.5, .21); out(col); rr(-.1, .05, .2, 1.08, .1); fill('#e9b9bd'); c.restore(); }
    c.beginPath(); c.ellipse(0, 0, .86, .78, 0, 0, TAU); out(FUR); circ(.62, -.24, .2); fill('#f0b9b5'); circ(-.3, -.24, .17); fill('#f0b9b5');
    for (const [ex, er] of [[-.02, .19], [.5, .17]]) { circ(ex, .12, er); fill(INK); circ(ex + .06, .19, er * .36); fill('#fff'); circ(ex - .05, .04, er * .18); fill('#fff'); seg(ex - .13, .42, ex + .13, .45, SHADE, .07); }
    c.beginPath(); c.ellipse(.36, -.12, .1, .07, 0, 0, TAU); fill('#d98a92'); c.beginPath(); c.moveTo(-.12, -.27); c.quadraticCurveTo(.3, -.72, .68, -.25); c.closePath(); fill(INK); c.beginPath(); c.moveTo(-.04, -.3); c.quadraticCurveTo(.3, -.46, .6, -.29); c.closePath(); fill('#fff');
    poly([[-.02, -.74], [-.42, -.55], [-.42, -.98]]); out('#8fa6e8', .06); poly([[.02, -.74], [.42, -.55], [.42, -.98]]); out('#8fa6e8', .06); circ(0, -.76, .12); out(SATIN, .05);
    c.restore();
    leg(.22, run, FUR, DEEP); arm(.5, 2.75 + bob, .75 + run * .45 + k * 1.3, NAVY); c.lineCap = 'butt';
    if (u.done || k > .6) { c.save(); c.translate(1.05, 3.05); c.rotate(Math.sin(t * 3) * .12); seg(0, .5, 0, 0, '#fff', .04); rr(-.5, -.75, 1, .75, .1); fill(INK); rr(-.43, -.68, .86, .61, .07); fill('#fff7ea'); tag(0, -.37, u.done ? 'SOLD' : 'NEW', .3, NAVY); c.restore(); }
    c.restore();
  }
  // The lights go down behind everything while it hunts, and the guard's torch looks in from somewhere above
  function dusk(u, g, x0, x1) {
    u.dim = (u.dim || 0) + ((u.met && (!u.done || g.t - u.done < 2.5) ? 1 : 0) - (u.dim || 0)) * .06; if (u.dim < .01) return;
    c.globalAlpha = .52 * u.dim; c.fillStyle = '#0a1024'; c.fillRect(x0 - 3, g.parts.torso.getPosition().y - 40, x1 - x0 + 6, 80); c.globalAlpha = 1;
  }
  function torch(u, g) {
    if (u.spot === null || !(u.dim > .01)) return; c.globalAlpha = u.dim;
    const y = pen.ground(g.L, u.spot), hx = u.spot + 7, hy = y + 15, hot = u.seen > 0, k = c.createLinearGradient(hx, hy, u.spot, y);
    k.addColorStop(0, hot ? 'rgba(255,120,90,.7)' : 'rgba(255,240,180,.6)'); k.addColorStop(1, hot ? 'rgba(255,80,60,.5)' : 'rgba(255,240,175,.46)'); poly([[hx - .4, hy], [hx + .4, hy], [u.spot + u.r, y], [u.spot - u.r, y]]); fill(k);
    c.beginPath(); c.ellipse(u.spot, y + .02, u.r, .2, 0, 0, TAU); fill(hot ? 'rgba(255,90,70,.85)' : 'rgba(255,246,205,.85)'); c.globalAlpha = 1;
  }
  // Packing crates stand in front of the rider, who ducks down behind them
  function crate(q, hid) {
    c.save(); c.translate(q.x, q.y); c.globalAlpha = hid ? .72 : 1; rr(-1.25, -.05, 2.5, 1.5, .08); fill(INK); for (let i = 0; i < 3; i++) { rr(-1.16, .03 + i * .46, 2.32, .4, .04); fill(i % 2 ? '#a8713f' : '#bb8450'); } rr(-1.16, .03, .3, 1.32, .04); fill('#8a5a30'); rr(.86, .03, .3, 1.32, .04); fill('#8a5a30');
    poly([[-.5, .55], [-.2, .55], [-.2, .35], [.2, .35], [.2, .55], [.5, .55], [0, .98]]); fill(GREEN); c.restore();
  }

  // The Vacuum Sealer: a mouth that only breathes in.
  function sealer(b, u, g, t) {
    const p = now(b), y = u.y0, h = p.y - y, dead = u.off ? Math.min(1, (g.t - u.off) / 1) : 0, top = 4.05 + dead * 3 + (u.mode === 'suck' && !u.off ? Math.sin(t * 60) * .04 : 0), s = g.t - u.t0, n = g.plugs.filter(q => q.got).length, look = Math.max(-1, Math.min(1, (g.parts.torso.getPosition().x - p.x) / 5));
    c.fillStyle = INK; c.fillRect(u.x0, y + 6.2, u.w, .3);
    if (u.met && !u.off && u.mode === 'slam' && s < .95) target(u.x, y, 1.8, Math.min(1, s / .7));
    if (u.mode === 'suck' && !u.off && u.met) for (let i = 0; i < 22; i++) { const o = (t * 1.5 + pen.seed(i)) % 1, side = i % 2 ? 1 : -1, w = side * (1 - o) * (3 + pen.seed(i + 9) * 5), yy = y + .4 + pen.seed(i + 30) * 2.6 * (1 - o) + o * 2.9; c.globalAlpha = .8 * Math.sin(o * Math.PI); seg(p.x + w, yy, p.x + w - side * .8, yy + .22, '#fff', .06); } c.globalAlpha = 1;
    c.save(); c.translate(p.x, y); c.lineJoin = 'round'; if (dead) { c.translate(0, dead * .2); c.rotate(dead * .22); }
    for (const x of [-1.25, 1.25]) { seg(x, h + .8, x, top + .3, INK, .34); seg(x, h + .8, x, top + .3, STEEL2, .2); }
    // the clear bag it means to put you in
    c.beginPath(); c.moveTo(-1.5, top); c.quadraticCurveTo(-1.8, (top + h) / 2, -1.6, h + .9); c.lineTo(1.6, h + .9); c.quadraticCurveTo(1.8, (top + h) / 2, 1.5, top); c.closePath(); fill('rgba(215,238,250,.35)'); line('rgba(255,255,255,.7)', .05);
    rr(-1.9, h, 3.8, 1, .16); fill(INK); rr(-1.78, h + .3, 3.56, .6, .1); fill(STEEL); rr(-1.8, h + .04, 3.6, .3, .08); fill(RED); for (let i = 0; i < 9; i++) seg(-1.6 + i * .4, h + .08, -1.5 + i * .4, h + .3, '#ffb3a6', .05);
    c.beginPath(); c.moveTo(-1.7, top); c.lineTo(1.7, top); c.lineTo(2.1, top + .5); c.lineTo(2.1, top + 2); c.lineTo(-2.1, top + 2); c.lineTo(-2.1, top + .5); c.closePath(); line(INK, .26); fill('#d8dfe9'); c.save(); c.clip(); c.fillStyle = '#a9b6c9'; c.fillRect(-2.1, top, .6, 2.2); c.fillStyle = RED; c.fillRect(-2.1, top + 1.72, 4.2, .3); c.restore();
    const gape = u.mode === 'suck' && !u.off ? .34 : .13; c.beginPath(); c.ellipse(0, top + .42, 1.05, gape, 0, 0, TAU); fill(INK); for (let i = -2; i < 3; i++) seg(i * .36, top + .42 - gape * .8, i * .36, top + .42 + gape * .8, '#5b6780', .06);
    for (const x of [-.85, .85]) if (u.off) { seg(x - .3, top + .9, x + .3, top + 1.5, INK, .12); seg(x - .3, top + 1.5, x + .3, top + .9, INK, .12); } else eye(x, top + 1.22, .42, look, [.42, .22, 0][Math.min(2, n)], RED);
    if (!u.off) { poly([[-1.5, top + 1.85], [-.3, top + 1.38], [-.3, top + 1.58], [-1.45, top + 2.02]]); fill(INK); poly([[1.5, top + 1.85], [.3, top + 1.38], [.3, top + 1.58], [1.45, top + 2.02]]); fill(INK); }
    for (let i = 0; i < 3; i++) { circ(-.3 + i * .3, top + .9 - .02, .09); fill(INK); circ(-.3 + i * .3, top + .9 - .02, .065); fill(i < n ? '#4a566c' : GREEN); } // one light goes out with each plug
    c.restore();
  }
  // Three plugs, pulled in order. Only the one you need next is lit.
  function plugs(g, t) {
    const next = g.plugs.findIndex(q => !q.got); g.plugs.forEach((q, i) => { const u = g.villains.find(v => v.k === 'sealer'), live = i === next, out = q.got ? Math.min(1, (g.t - q.got) * 3) : 0, y0 = u.y0;
      c.save(); c.translate(q.x, 0); if (q.y - y0 > 1) { seg(0, y0, 0, q.y, INK, .16); } c.translate(0, q.y); c.globalAlpha = live ? 1 : .6; if (live) { c.globalAlpha = .25 + .15 * Math.sin(t * 5); circ(0, 0, .95); fill(GREEN); c.globalAlpha = 1; }
      rr(-.45, -.45, .9, .9, .14); fill(INK); rr(-.37, -.37, .74, .74, .1); fill(live ? '#e9fbf3' : '#8d99ad'); if (q.got) { for (const x of [-.14, .14]) { rr(x - .05, -.12, .1, .24, .03); fill(INK); } c.translate(-.6 * out, -.3 * out - out * .3); c.rotate(-out * 1.4); }
      c.beginPath(); c.moveTo(-.1, .05); c.bezierCurveTo(-.9, .3, -.7, 1.2, -1.2, 1.5); line(INK, .16); c.beginPath(); c.moveTo(-.1, .05); c.bezierCurveTo(-.9, .3, -.7, 1.2, -1.2, 1.5); line(live ? GREEN : STEEL, .08); rr(-.24, -.24, .48, .48, .12); fill(live ? GREEN2 : STEEL); rr(-.18, -.16, .36, .34, .08); fill(live ? GREEN : STEEL2);
      c.restore(); if (live) { const b = Math.abs(Math.sin(t * 4)) * .25; poly([[q.x - .3, q.y + 1.5 + b], [q.x + .3, q.y + 1.5 + b], [q.x, q.y + 1.1 + b]]); fill(GREEN); } });
  }
  // The plastic curtain across the way out. It drops when the machine dies.
  function wall(u, g) {
    const p = u.wall.getPosition(), k = u.off ? Math.min(1, (g.t - u.off) * 1.2) : 0; if (k >= 1) return; c.save(); c.translate(p.x, p.y); c.globalAlpha = 1 - k; rr(-.3, -k * 2, .6, 16, .1); fill('rgba(205,232,248,.62)'); line('#fff', .06); for (let y = .4; y < 15; y += .7) seg(-.3, y - k * 2, .3, y + .3 - k * 2, 'rgba(255,255,255,.75)', .05); rr(-.55, 1.1, 1.1, .8, .12); fill(INK); rr(-.47, 1.18, .94, .64, .08); fill(RED); seg(-.22, 1.3, .22, 1.7, '#fff', .1); seg(-.22, 1.7, .22, 1.3, '#fff', .1); c.restore();
  }
  // What is left of you afterwards: a flat, labelled brick
  function brick(g, t) {
    if (g.killer !== 'sealer' || g.state !== 'dead') return; const u = g.villains.find(v => v.k === 'sealer'), s = g.t - g.endT, k = Math.min(1, s * 5); if (u.flat === undefined || s < .03) u.flat = g.parts.torso.getPosition().x;
    c.save(); c.translate(u.flat, u.y0 + .05); c.scale(k * (1.5 - .5 * k), k); rr(-1.5, 0, 3, .95, .12); fill('rgba(214,238,250,.72)'); line('#fff', .07); for (const x of [-1.5, 1.38]) { rr(x, 0, .13, .95, .03); fill(RED); } rr(-.8, .2, 1.6, .55, .06); fill('#fff7ea'); tag(0, .48, 'QTY 1', .4, INK); c.restore();
  }

  const each = (g, x0, x1, f) => { for (const u of g.villains) if (u.x0 < x1 + 6 && u.x0 + u.w > x0 - 6) f(u); }, body = (g, u) => g.traps.find(b => b.u === u);
  return {
    behind(ctx, g, t, x0, x1) { c = ctx; for (const u of g.villains) if (u.k === 'chief') dusk(u, g, x0, x1); each(g, x0, x1, u => { if (u.k === 'stitcher') belt(u, t, x0, x1); if (u.k === 'guard') guard(u, g, t); if (u.k === 'chief') chief(u, g, t); if (u.k === 'stamp') inspector(body(g, u), u, g, t); if (u.k === 'sealer') { plugs(g, t); wall(u, g); } }); },
    front(ctx, g, t, x0, x1) { c = ctx; each(g, x0, x1, u => { if (u.k === 'stitcher') stitcher(body(g, u), u, g, t); if (u.k === 'sealer') { sealer(body(g, u), u, g, t); brick(g, t); } }); for (const q of g.crates) if (q.x > x0 - 2 && q.x < x1 + 2) crate(q, Math.abs(g.parts.torso.getPosition().x - q.x) < 1.3); },
    torch(ctx, g) { c = ctx; for (const u of g.villains) if (u.k === 'chief') torch(u, g); },
    light(ctx, g, t, x0, x1) { c = ctx; each(g, x0, x1, u => { if (u.k === 'guard') { c.globalAlpha = .55; guard(u, g, t); c.globalAlpha = 1; beam(u, g); } }); },
  };
};
