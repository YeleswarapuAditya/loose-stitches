// Loose Stitches: how the factory's staff are painted. Draw hands over its pens; what the villains do is in sim.js.
const Villains = pen => {
  const TAU = Math.PI * 2, { INK, RED, RED2, STEEL, STEEL2, SHINE, GREEN, GREEN2, GLOW, fill, line, dash, circ, rr, poly, seg, now } = pen, SKIN = '#d9a27c', BAND = '#c9d6e6';
  let c;
  const eye = (x, y, r, look = 0, lid = 0, iris = INK) => { // lid: 0 wide open, 1 shut
    circ(x, y, r + .07); fill(INK); circ(x, y, r); fill('#fff'); c.save(); c.clip(); circ(x + look * r * .4, y - r * .05, r * .52); fill(iris); circ(x + look * r * .45, y - r * .05, r * .26); fill(INK); circ(x + look * r * .3 - r * .12, y + r * .14, r * .1); fill('#fff');
    if (lid > 0) { c.fillStyle = RED2; c.fillRect(x - r, y + r - 2 * r * lid, r * 2, r * 2 * lid); seg(x - r, y + r - 2 * r * lid, x + r, y + r - 2 * r * lid, INK, .06); } c.restore();
  };
  const tag = (x, y, s, size, col, snug) => { c.save(); c.translate(x, y); c.scale(1, -1); c.font = `800 ${size}px Lexend, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; let d = 0; if (snug) { const f = c.font; c.font = '800 100px Lexend, sans-serif'; const m = c.measureText(s); d = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 200 * size; c.font = f; } c.fillText(s, 0, d); c.restore(); }; // snug: centred on the letters themselves, because browsers disagree on where the middle of a line is
  const target = (x, y, w, k) => { c.globalAlpha = .35 + .5 * k; rr(x - w, y - .03, w * 2, .12, .04); fill(RED); c.globalAlpha = 1; for (const s of [-1, 1]) poly([[x + s * w, y + .1], [x + s * (w + .32 * (1.4 - k)), y + .5], [x + s * (w + .1), y + .5]]), fill(RED); };

  // A conveyor belt laid over the floor, its slats running back the way you came
  function belt(u, t, x0, x1, way = 1.6) {
    const off = t * way, y = u.y0, a = Math.max(u.x0, x0 - 1), b = Math.min(u.x0 + u.w, x1 + 1); if (b < a) return;
    c.fillStyle = INK; c.fillRect(a, y - .62, b - a, .62); c.fillStyle = '#4c566f'; c.fillRect(a, y - .16, b - a, .16);
    for (let x = Math.ceil((a + off) / .8) * .8 - off; x < b; x += .8) if (x > a) seg(x, y, x - .1, y - .16, INK, .07);
    for (let k = Math.ceil(a / 1.3); k * 1.3 < b; k++) { circ(k * 1.3, y - .38, .19); fill(STEEL); c.save(); c.translate(k * 1.3, y - .38); c.rotate(way * t * 4); seg(-.13, 0, .13, 0, STEEL2, .05); c.restore(); }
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
      rr(p.x - 2.2, z, 4.4, 1.5, .2); fill(INK); rr(p.x - 2.08, z + .34, 4.16, 1.04, .14); fill('#8a5426'); rr(p.x - 2.08, z + .06, 4.16, .34, .08); fill(RED); rr(p.x - 2.08, z + .06, 4.16, .1, .05); fill(GLOW); rr(p.x - 1.7, z + .5, 3.4, .76, .1); fill('#fff7ea'); tag(p.x, z + .86, 'REJECT', .68, RED);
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
  // A security guard. Awake, he turns with his torch; asleep, he slumps where he stands. Down in the vents he stands in a hatch.
  const DIM = .12; // a guard's light is out below this
  function watchman(u, g, t) {
    const f = u.f, soon = !u.shy && !u.down && Math.abs(f) < .01 && Math.abs(g.gaze(u, g.t + .45)) > .01, up = u.down ? 1 : Math.min(1, Math.abs(f) * 4), nod = 1 - up, way = u.down ? 1 : f < 0 || !f && g.gaze(u, g.t + .8) < 0 ? -1 : 1, BLUE = '#3f6f8f', DEEP = '#264a63', shake = soon ? Math.sin(t * 60) * .04 : 0, breath = nod * Math.sin(t * 2.4) * .04;
    c.save(); c.translate(u.x + shake, u.y); c.lineJoin = 'round'; c.lineCap = 'round';
    c.scale(way * (u.down || Math.max(.45, nod, Math.abs(f))), 1);
    for (const x of [-.2, .22]) { c.save(); if (u.down) { c.translate(x, .95); c.rotate(u.kick * (x < 0 ? -1 : .7)); c.translate(-x, -.95); } seg(x, .95, x, .2, INK, .46); seg(x, .95, x, .2, DEEP, .32); rr(x - .2, -.02, .58, .3, .1); fill(INK); c.restore(); }
    rr(-.56, .85, 1.12, 1.25 + breath, .4); fill(INK); rr(-.48, .92, .96, 1.1 + breath, .34); fill(BLUE); rr(-.48, .98, .96, .16, .03); fill('#20160f'); circ(.2, 1.66, .1); fill('#d8b04a');
    c.save(); c.translate(.04 + nod * .2, 2.42 - nod * .2 + breath); c.rotate(-nod * .55);
    circ(0, 0, .44); fill(INK); circ(0, 0, .37); fill(SKIN); circ(.38, -.05, .12); fill(INK); circ(.37, -.05, .08); fill('#c98566');
    if (nod > .5) { seg(.08, .02, .28, .02, INK, .05); } else { circ(.18, .05, .09); fill('#fff'); circ(.21, .05, .05); fill(INK); }
    if (u.down) c.translate(.05, -.2); // his cap has slipped over his eyes
    c.beginPath(); c.arc(-.02, .14, .46, 0, Math.PI); c.closePath(); line(INK, .1); fill(DEEP); rr(-.06, .1, .74, .12, .05); fill(INK); circ(.14, .38, .08); fill('#d8b04a'); c.restore();
    c.restore(); if (u.hatch && !u.down) { rr(u.x - .8, u.y - .05, 1.6, .95, .06); fill(INK); for (let i = 0; i < 3; i++) { rr(u.x - .7, u.y + .06 + i * .27, 1.4, .17, .04); fill(i % 2 ? '#5d7f82' : '#6d9194'); } }
    // The torch arm goes in front of everything, hatch included. The glass sits where the cone begins.
    // While it is lit the torch turns with the beam and stays level. It only droops once the light is out.
    const q = u.cone, a = Math.abs(f), lit = a > DIM, sag = lit ? 0 : 1 - a / DIM, wide = lit ? a : DIM + (1 - DIM) * sag, slim = Math.max(.3, wide), hx = q.mouth * wide - .5 * slim - sag * .1, hy = q.y - sag * .05; c.save(); c.translate(u.x + shake, u.y); c.scale(way, 1); seg(-.1, 1.85, hx, hy + .06, INK, .34); seg(-.1, 1.85, hx, hy + .06, BLUE, .22);
    c.save(); c.translate(hx, hy); c.scale(slim, 1); c.rotate(-sag * .9); rr(-.26, -.13, .56, .26, .07); fill(INK); poly([[.2, -.13], [.5, -.24], [.5, .24], [.2, .13]]); fill(INK); poly([[.25, -.08], [.44, -.15], [.44, .15], [.25, .08]]); fill('#d8b04a'); rr(.43, -.19, .08, .38, .03); fill(lit ? '#fff3b8' : STEEL2); c.restore(); circ(hx, hy + .02, .16); fill(INK); circ(hx, hy + .02, .11); fill(SKIN); c.restore();
    if (soon) { circ(u.x, u.y + 3.5, .46); fill('#fff'); tag(u.x, u.y + 3.5, '!', .64, RED, true); } else if (nod > .9) for (let i = 0; i < 3; i++) { const k = (t * .45 + i / 3) % 1; c.globalAlpha = Math.sin(k * Math.PI); for (const [o, col] of [[.04, INK], [0, '#fff']]) tag(u.x + .5 + k * .9 + o, u.y + 2.8 + k * 1.1 - o, 'z', .4 + k * .4, col); c.globalAlpha = 1; }
  }
  // Thrown out of the way: up, over into the back of the room, and down behind the table. He gets smaller as he goes and stays behind everyone, so nobody takes him for something to dodge.
  function thrown(u, g, t) {
    const s = g.t - u.tossed, k = s / 1.25; if (k >= 1) return; const z = 1 - .5 * k, floor = pen.ground(g.L, u.x);
    const b = Object.assign(Object.create(u), { x: 0, y: 0, f: 0, down: 1, shy: 0, kick: .5 + Math.sin(s * 26) * .5 });
    c.save(); c.beginPath(); c.rect(u.x - 6, floor, 30, 14); c.clip(); c.translate(u.x + 12 * k, floor + 1.3 - 2.6 * k + 16 * k * (1 - k)); c.rotate(-9 * k); c.scale(z, z); c.translate(0, -1.3); watchman(b, g, t); c.restore();
  }
  // Exactly the shape that counts as being seen: one cone from the torch. See inBeam() in sim.js.
  // Light that gives the toy away has a red edge from the start, because red means it hurts. Drawn just inside the shape, so it never looks bigger than it is.
  const edge = () => { c.save(); c.clip(); line('rgba(229,52,47,.85)', .15); c.restore(); };
  function cone(u) {
    const a = Math.abs(u.f), q = u.cone; if (a <= DIM) return; const hot = u.seen > 0, col = k => hot ? `rgba(255,86,62,${k})` : `rgba(255,230,120,${k})`;
    c.save(); c.beginPath(); c.rect(u.x - 6, u.y, 12, 8); c.clip(); c.translate(u.x, u.y); c.scale(Math.sign(u.f) * a, 1);
    const m = q.mouth - q.x, k = c.createRadialGradient(q.x, q.y, m, q.x, q.y, q.len); k.addColorStop(0, hot ? 'rgba(255,170,150,.8)' : 'rgba(255,250,215,.95)'); k.addColorStop(.25, col(hot ? .5 : .74)); k.addColorStop(1, col(hot ? .3 : .42));
    const shape = () => { c.beginPath(); c.moveTo(q.mouth, q.y + m * Math.tan(q.up)); c.lineTo(q.mouth, q.y + m * Math.tan(q.down)); c.arc(q.x, q.y, q.len, q.down, q.up); c.closePath(); };
    shape(); fill(k); if (pen.air) { c.save(); c.clip(); pen.air.beam(c, u, pen.clock, hot); c.restore(); shape(); } edge(); c.beginPath(); c.ellipse(q.mouth, q.y, .07, .19, 0, 0, TAU); fill('#fffbe6');
    const far = q.x + Math.sqrt(q.len ** 2 - q.y ** 2), near = q.x - q.y / Math.tan(q.down); c.beginPath(); c.ellipse((far + near) / 2, .02, (far - near) / 2, .09, 0, 0, TAU); fill(hot ? 'rgba(255,90,70,.9)' : 'rgba(255,250,215,.95)'); c.restore();
  }
  // The factory's claw. It takes stray toys back in one piece. Unfinished toys don't get a box, only a label.
  function claw(o, t) {
    const s = o.nabbed; if (!(s >= 0) || s > Sim.GONE) return; const b = o.parts.torso, p = now(b), drop = Math.min(1, s / Sim.GRAB), shut = Math.max(0, Math.min(1, (s - Sim.GRAB + .07) / .08)), y = p.y + 1.35 + 10 * (1 - drop) ** 2, sw = Math.sin((s - Sim.GRAB) * 7) * .22 * shut * Math.exp(-Math.max(0, s - Sim.GRAB) * 3);
    c.save(); c.translate(p.x, y); c.lineJoin = c.lineCap = 'round'; seg(0, .4, 0, 22, INK, .2); seg(0, .4, 0, 22, STEEL2, .09);
    for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.rotate(.42 * (1 - shut)); for (const [w, col] of [[.3, INK], [.17, STEEL2]]) { c.beginPath(); c.moveTo(.2, .1); c.lineTo(.66, -.42); c.lineTo(.6, -1.12); c.lineTo(.26, -1.42); line(col, w); } circ(.66, -.42, .1); fill(INK); c.restore(); }
    rr(-.5, -.05, 1, .56, .14); fill(INK); rr(-.42, .02, .84, .42, .09); fill('#ffc21a'); c.save(); c.beginPath(); c.rect(-.42, .02, .84, .42); c.clip(); for (let i = -2; i < 4; i++) seg(i * .26 - .2, -.02, i * .26 + .1, .48, INK, .1); c.restore();
    c.translate(.5, .3); c.rotate(.04 + sw); seg(0, 0, .42, .1, '#fff', .05); rr(.3, -.62, 3.1, 1.36, .12); fill(INK); rr(.37, -.55, 2.96, 1.22, .08); fill('#fff7ea'); circ(.54, .1, .07); fill(INK); tag(1.94, .34, 'RETURN TO', .42, INK); tag(1.94, -.18, 'FACTORY', .56, RED); // big and nearly level, so it can be read on a phone
    c.restore();
  }
  const watched = (g, x0, x1, f) => { for (const u of g.watches) if (u.x > x0 - 5 && u.x < x1 + 5) f(u); };
  // The torch beam. Drawn after the dark, so it is the one bright thing in the room.
  function beam(u, g) {
    const y = u.y0, d = u.spot > u.x0 + u.w / 2 + (u.spot - u.x0 - u.w / 2) * .55 ? 1 : -1, gx = u.x0 + u.w / 2 + (u.spot - u.x0 - u.w / 2) * .55 + d * 1.6, h = y + 2.75, hot = u.seen > 0, k = c.createLinearGradient(gx, h, u.spot, y);
    k.addColorStop(0, hot ? 'rgba(255,120,90,.75)' : 'rgba(255,240,180,.7)'); k.addColorStop(1, hot ? 'rgba(255,80,60,.42)' : 'rgba(255,236,165,.34)');
    poly([[gx, h + .2], [gx, h - .2], [u.spot - u.r, y], [u.spot + u.r, y]]); fill(k); if (pen.air) { c.save(); c.clip(); pen.air.shaft(c, gx, h, u.spot, y, u.r, pen.clock, hot); c.restore(); poly([[gx, h + .2], [gx, h - .2], [u.spot - u.r, y], [u.spot + u.r, y]]); } edge(); c.beginPath(); c.ellipse(u.spot, y + .02, u.r, .2, 0, 0, TAU); fill(hot ? 'rgba(255,90,70,.8)' : 'rgba(255,244,196,.75)'); circ(gx, h, .26); fill('#fffbe6');
    for (const q of g.crates) { c.globalAlpha = .5; rr(q.x - 1.1, q.y + 1.45, 2.2, .06, .03); fill(GREEN); c.globalAlpha = 1; }
  }
  // The Chief Toy: ninety-nine per cent finished, and very proud of the ninety-nine. One seam is left open on purpose, with the needle still in it.
  function chief(u, g, t) {
    const boss = u.k === 'head', down = u.grab && u.done ? Math.min(1, Math.max(0, g.t - u.done - .35) / .9) : 0; if (!u.met || down >= 1) return; const y = pen.ground(g.L, u.x) - 6.5 * down * down, still = u.done || g.t - u.froze < (boss ? 1.7 : u.grab ? .6 : 1), x = u.px + (u.x - u.px) * pen.alpha; u.stiff = (u.stiff || 0) + ((still ? 1 : 0) - (u.stiff || 0)) * .5; if (still && u.held === undefined) u.held = g.t; if (!still) u.held = undefined;
    const k = u.stiff, snap = still ? Math.exp(-(g.t - u.held) * 9) * Math.sin((g.t - u.held) * 40) * .09 : 0, a = x * .95 * (1 - k), run = Math.sin(a) * (1 - k), bob = Math.abs(Math.cos(a)) * .16 * (1 - k), FUR = '#f7efe2', SHADE = '#d9cbb8', NAVY = '#2c3f78', DEEP = '#1c2a55', SATIN = '#e9ecfb';
    const out = (col, w = .11) => { c.save(); c.lineJoin = 'round'; line(INK, w * 2); c.restore(); fill(col); };
    const leg = (px, s, col, boot) => { c.save(); c.translate(px, 1.25 + bob); c.rotate(s * .7); rr(-.27, -1.05, .54, 1.2, .24); out(col); rr(-.3, -1.22, .92, .46, .2); out(boot); c.restore(); };
    const arm = (px, py, th, col) => { c.save(); c.translate(px, py); c.rotate(th); rr(-.22, -1.25, .44, 1.4, .22); out(col); rr(-.24, -1.02, .48, .2, .06); fill(SATIN); circ(0, -1.3, .27); out('#fff'); c.restore(); };
    c.save(); if (down) { c.beginPath(); c.rect(x - 6, pen.ground(g.L, u.x), 12, 12); c.clip(); } c.translate(x, y); if (boss) c.scale(1.4, 1.4); c.globalAlpha = .25; c.beginPath(); c.ellipse(0, .04, 1.5, .13, 0, 0, TAU); fill('#0b1020'); c.globalAlpha = 1; c.translate(0, u.hop || 0); c.scale(1 - snap, 1 + snap); // it snaps to attention
    if (k > .05 && !u.grab) { // for sale: the card it would have been sold on
      c.save(); c.globalAlpha = k; c.translate(0, 0); const h = 6.75 * k; rr(-1.85, .02, 3.7, h, .22); fill(INK); rr(-1.75, .12, 3.5, h - .2, .16); fill('#8fa6e8'); if (k > .6) { c.save(); c.clip(); for (let i = 0; i < 12; i++) { const q = i * TAU / 12; poly([[0, 3], [Math.cos(q) * 6, 3 + Math.sin(q) * 6], [Math.cos(q + .26) * 6, 3 + Math.sin(q + .26) * 6]]); fill('#a9bbf0'); } c.fillStyle = NAVY; c.fillRect(-2, h - .98, 4, 1); c.restore(); tag(0, h - .5, 'PERFECT', .62, '#fff', true); } c.restore();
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
    if (still && g.t - u.held < .5) { const r = .5 * Math.sin((g.t - u.held) * TAU); c.beginPath(); for (let j = 0; j < 8; j++) { const w = j * TAU / 8, R = j % 2 ? r * .22 : r; c.lineTo(.56 + Math.cos(w) * R, -.34 + Math.sin(w) * R); } c.closePath(); fill('#fff'); } // the smile glints
    if (boss) { // the tallest hat in the factory, and a needle for a sceptre
rr(-.5, .55, .92, 1.5, .1); out(NAVY); rr(-.5, .74, .92, .24, .03); fill('#8fa6e8'); rr(-.86, .5, 1.64, .22, .1); out(NAVY); circ(-.04, 1.46, .27); fill('#e9ecfb'); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { circ(-.04 + i * .09, 1.46 + j * .09, .045); fill(NAVY); }
    }
    poly([[-.02, -.74], [-.42, -.55], [-.42, -.98]]); out('#8fa6e8', .06); poly([[.02, -.74], [.42, -.55], [.42, -.98]]); out('#8fa6e8', .06); circ(0, -.76, .12); out(SATIN, .05);
    c.restore();
    if (boss) { c.save(); c.translate(1.12, 1.9 + bob); c.rotate(-.08 + run * .1); seg(0, -1.8, 0, 2.1, INK, .22); seg(0, -1.8, 0, 2.1, STEEL2, .11); c.beginPath(); c.ellipse(0, 2.3, .14, .34, 0, 0, TAU); line(INK, .2); c.beginPath(); c.ellipse(0, 2.3, .14, .34, 0, 0, TAU); line(STEEL2, .1); c.restore(); }
    leg(.22, run, FUR, DEEP); arm(.5, 2.75 + bob, .75 + run * .45 + k * 1.3, NAVY); c.lineCap = 'butt';
    if (!u.grab && (u.done || k > .6)) { c.save(); c.translate(1.05, 3.05); c.rotate(Math.sin(t * 3) * .12); seg(0, .5, 0, 0, '#fff', .04); rr(-.5, -.75, 1, .75, .1); fill(INK); rr(-.43, -.68, .86, .61, .07); fill('#fff7ea'); tag(0, -.37, u.done ? 'SOLD' : 'NEW', .3, NAVY); c.restore(); }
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
    k.addColorStop(0, hot ? 'rgba(255,120,90,.7)' : 'rgba(255,240,180,.6)'); k.addColorStop(1, hot ? 'rgba(255,80,60,.5)' : 'rgba(255,240,175,.46)'); poly([[hx - .4, hy], [hx + .4, hy], [u.spot + u.r, y], [u.spot - u.r, y]]); fill(k); if (pen.air) { c.save(); c.clip(); pen.air.shaft(c, hx, hy, u.spot, y, u.r, pen.clock, hot); c.restore(); poly([[hx - .4, hy], [hx + .4, hy], [u.spot + u.r, y], [u.spot - u.r, y]]); } edge();
    c.beginPath(); c.ellipse(u.spot, y + .02, u.r, .2, 0, 0, TAU); fill(hot ? 'rgba(255,90,70,.85)' : 'rgba(255,246,205,.85)'); c.globalAlpha = 1;
  }
  // One long patched arm, every joint from somebody else. It comes from above, and the hand is a mitten that used to be a sock.
  function reach(x, top, hand, shut) {
    const n = 5, at = i => [x + Math.sin(i * 1.9 + hand) * .28 * (1 - i / n), top + (hand - top) * i / n]; c.lineCap = 'round';
    for (const w of [.78, .6]) for (let i = 0; i < n; i++) seg(...at(i), ...at(i + 1), w > .7 ? INK : ['#6a4d3e', '#5f8f98', '#8b6a52', '#8d7093', '#a9793f'][i], w);
    for (let i = 1; i < n; i++) { const [a, b] = at(i); for (const d of [-.16, 0, .16]) seg(a + d, b - .13, a + d, b + .13, '#f4ecd8', .05); }
    c.save(); c.translate(x, hand); for (const d of [-1, 0, 1]) { c.save(); c.rotate(d * (shut ? .22 : .62)); rr(-.16, -.95, .32, .95, .16); fill(INK); rr(-.1, -.88, .2, .85, .1); fill('#8b6a52'); c.restore(); } circ(0, 0, .46); fill(INK); circ(0, 0, .36); fill('#8b6a52'); c.restore(); c.lineCap = 'butt';
  }
  const eyes = (x, y, r, col, blink) => { for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * r * 1.5, y, r, r * blink, 0, 0, TAU); fill(col); if (blink > .4) { circ(x + d * r * 1.5 + r * .15, y - r * .1, r * .4); fill(INK); } } };
  // The Older Toys: mostly eyes. The longer you stay in the dark, the more of them there are, and the closer.
  function castoff(u, g, t) {
    const y = u.y0, q = g.parts.torso.getPosition();
    for (const l of u.lamps) {
      const sick = l.burn > .8 && !l.out ? .55 + .45 * Math.sign(Math.sin(t * 38)) : 1, on = l.out ? 0 : sick; seg(l.x, y + 5.5, l.x, y + 20, INK, .1);
      if (on) { const k = c.createLinearGradient(0, y + 5.2, 0, y); k.addColorStop(0, `rgba(190,255,225,${.6 * on})`); k.addColorStop(1, `rgba(150,240,200,${.2 * on})`); poly([[l.x - .4, y + 5.1], [l.x + .4, y + 5.1], [l.x + 2.2, y], [l.x - 2.2, y]]); fill(k); c.beginPath(); c.ellipse(l.x, y + .03, 2.2, .13, 0, 0, TAU); fill(`rgba(190,255,225,${.65 * on})`); }
      poly([[l.x - .3, y + 5.6], [l.x + .3, y + 5.6], [l.x + .75, y + 5.1], [l.x - .75, y + 5.1]]); fill(INK); poly([[l.x - .22, y + 5.52], [l.x + .22, y + 5.52], [l.x + .6, y + 5.18], [l.x - .6, y + 5.18]]); fill(GREEN2); circ(l.x, y + 5.02, .17); fill(on ? '#eafff5' : '#33443f');
    }
    const near = Math.min(1, u.dread / 1.35), n = q.x > u.x0 - 4 && q.x < u.x0 + u.w ? 1 + Math.round(near * 7) : 0;
    for (let i = 0; i < n; i++) { const a = pen.seed(i + 3) * 7 - 3 + Math.sin(t * .8 + i) * .3, h = 4.7 - near * 1 + pen.seed(i + 20) * 2, wink = Math.sin(t * 1.7 + i * 2.3) > .96 ? .1 : 1; c.globalAlpha = .45 + .55 * near; eyes(q.x + a, y + h, .13 + .05 * pen.seed(i + 7), near > .5 ? '#ff6a57' : '#ffe08a', wink); } c.globalAlpha = 1;
    const s = g.t - u.at; if (s >= 0 && s < 1.2) { const d = s < .45 ? .25 * s / .45 : s < .52 ? .25 + .75 * (s - .45) / .07 : s < .7 ? 1 : 1 - (s - .7) / .5; if (s < .62) target(u.x, y, 1.4, Math.min(1, s / .45)); reach(u.x, y + 13, y + 6.6 - 5.6 * d, s > .5); }
  }
  // Down goes the Chief, politely objecting
  function ambush(u, g) {
    const s = g.t - u.done, y = pen.ground(g.L, u.x); if (!u.done || s > 2.2) return; const k = s < .3 ? s / .3 : s < 1.3 ? 1 : Math.max(0, 1 - (s - 1.3) / .8), sink = 5.5 * Math.min(1, Math.max(0, s - .35) / .9) ** 2;
    c.save(); c.beginPath(); c.ellipse(u.x, y + .02, 1.9 * k, .22, 0, 0, TAU); fill(INK); c.beginPath(); c.rect(u.x - 5, y, 10, 12); c.clip(); for (const d of [-1, 1]) { c.save(); c.translate(u.x + d * 1.05, y); c.scale(1, -1); reach(0, 3, -(3.3 * k - sink) + (d > 0 ? .8 : 0), true); c.restore(); } c.restore();
    for (const d of [-2.6, 2.7, 3.6]) eyes(u.x + d, y + 1.2 + Math.abs(d) * .3, .16, '#8df0c4', 1);
  }
  // Two old friends hold the threads now
  function pal(q, t) { c.save(); c.translate(q.x, q.y + .9); const b = Math.sin(t * 1.3 + q.x) * .05; c.rotate(b); for (const d of [-1, 1]) { circ(d * .62, .62, .32); fill(INK); circ(d * .62, .62, .23); fill('#6a4d3e'); } circ(0, 0, .92); fill(INK); circ(0, 0, .81); fill('#8b6a52'); c.save(); circ(0, 0, .81); c.clip(); poly([[-1, .1], [-.1, .3], [0, 1], [-1, 1]]); fill('#5f8f98'); c.restore(); c.beginPath(); c.ellipse(0, -.3, .42, .3, 0, 0, TAU); fill('#cdb08c'); circ(0, -.16, .1); fill(INK); eyes(0, .18, .17, '#8df0c4', 1); c.beginPath(); c.arc(0, -.3, .2, Math.PI + .3, -.3); line(INK, .05); for (const d of [-.55, .55]) { rr(d - .2, -1.05, .4, .42, .16); fill(INK); rr(d - .13, -.98, .26, .28, .1); fill('#8b6a52'); } c.restore(); }

  // Rows of teeth on two rollers. The same ones wait at the bottom of the gaps.
  function roller(x, y, r, a) { circ(x, y, r); fill(INK); for (let i = 0; i < 8; i++) { const q = a + i * TAU / 8; poly([[x + Math.cos(q - .2) * r * .8, y + Math.sin(q - .2) * r * .8], [x + Math.cos(q) * r * 1.32, y + Math.sin(q) * r * 1.32], [x + Math.cos(q + .2) * r * .8, y + Math.sin(q + .2) * r * .8]]); fill(SHINE); } circ(x, y, r * .84); fill(RED2); circ(x, y, r * .6); fill(RED); circ(x, y, r * .2); fill(INK); }
  function jaws(q, t) { const n = Math.max(2, Math.round(q.w / 1.9)), d = q.w / n; c.fillStyle = INK; c.fillRect(q.x, q.y - 40, q.w, 38.1); for (let i = 0; i < n; i++) roller(q.x + (i + .5) * d, q.y - 2.1, d * .4, (i % 2 ? 1 : -1) * t * 5 + i); }
  function shredder(u, g, t, x0, x1) {
    const y = u.y0, x = u.x0 + 3, k = u.shut ? Math.min(1, (g.t - u.shut) / .18) : 0, run = u.off ? 0 : t * (u.fast ? 13 : 5); belt(u, u.off ? 0 : t, x0, x1);
    if (k) {
      c.save(); c.translate(x, y + 9 * (1 - k)); if (u.off) c.rotate(.05); rr(-7, -.1, 7.6, 14, .2); fill(INK); rr(-6.8, .1, 7.2, 13.7, .15); fill('#4a5266'); for (let i = 0; i < 9; i++) poly([[-6.8, i * 1.4], [-6.8, i * 1.4 + .7], [.4, i * 1.4 + 1.6], [.4, i * 1.4 + .9]]), fill('#39405a');
      for (let i = 0; i < 4; i++) roller(.55, .75 + i * 1.35, .62, (i % 2 ? 1 : -1) * run + i); c.save(); c.translate(-1.6, 6.6); for (const d of [-.75, .75]) eye(d, 0, .52, 1, u.off ? .9 : u.fast ? 0 : .35, RED); c.restore(); circ(-.4, 8, .34); fill(INK); circ(-.4, 8, .25); fill(u.warn && Math.sin(t * 24) > 0 ? '#ff8a7a' : u.off ? '#4a566c' : RED); c.restore();
    }
    const p = u.wall.getPosition(), o = u.off ? Math.min(1, (g.t - u.off) * 1.4) : 0; if (o < 1) gate(p.x, p.y + o * 9, false, '');
  }
  function gate(x, y, go, sign) { c.save(); c.translate(x, y); rr(-.42, 0, .84, 14, .1); fill(INK); for (let i = 0; i < 14; i++) { rr(-.32, .1 + i, .64, .84, .06); fill(i % 2 ? '#e9ecfb' : '#cfd6f0'); } rr(-.8, 1.2, 1.6, 1.3, .2); fill(INK); rr(-.68, 1.32, 1.36, 1.06, .14); fill(go ? GREEN : RED); c.beginPath(); c.arc(0, 1.98, .24, 0, Math.PI); line('#fff', .11); rr(-.34, 1.5, .68, .5, .08); fill('#fff'); c.restore(); }
  // Somebody nobody wanted, very glad to see you. hop: 0 sits still.
  function misfit(x, y, i, t, hop = 1, k = 1, neat = false) { // neat: a finished toy, with nothing missing
    const col = ['#c99a6b', '#7fa8b8', '#c08aa0', '#9aa873', '#a58cc4'][i % 5], j = Math.abs(Math.sin(t * 7 + i * 1.7)) * .55 * hop; c.save(); c.translate(x, y + j); c.scale(k, k); c.lineCap = 'round';
    for (const d of [-1, 1]) { seg(d * .22, .3, d * .26, .08, INK, .3); seg(d * .22, .3, d * .26, .08, col, .18); if (neat || !(i % 3 === 0 && d > 0)) { const a = hop ? .55 + .2 * Math.sin(t * 9 + i) : -.25; seg(d * .3, .72, d * .66, .72 + a, INK, .28); seg(d * .3, .72, d * .66, .72 + a, col, .16); } }
    rr(-.38, .2, .76, .74, .28); fill(INK); rr(-.31, .27, .62, .6, .22); fill(i % 2 ? '#f1e8d6' : col); for (const d of i % 4 === 1 && !neat ? [-1] : [-1, 1]) { circ(d * .3, 1.55, .2); fill(INK); circ(d * .3, 1.55, .13); fill(col); } circ(0, 1.24, .43); fill(INK); circ(0, 1.24, .36); fill(col);
    circ(-.13, 1.3, .07); fill(INK); circ(.16, 1.3, .08); if (i % 2 || neat) fill(INK); else line('#6d83ad', .035); c.beginPath(); c.arc(0, 1.17, .13, Math.PI + .2, -.2); line(INK, .05); c.restore(); c.lineCap = 'butt';
  }
  // A finished toy in its box. s: seconds since someone came to let it out. One snip, a seam comes loose, and it can move again.
  const SNIP = .4;
  function boxed(x, y, i, t, s = -1) {
    const out = s > SNIP, k = out ? Math.min(1, (s - SNIP) * 4) : 0; rr(x - .7, y - .05, 1.4, 2.2, .1); fill(INK); rr(x - .62, y + .03, 1.24, 2.04, .07); fill('#c9d3f2');
    misfit(x, y + .08 * (1 - k), i, out ? t : 0, k, 1.05, true);
    if (out) { const j = Math.abs(Math.sin(t * 7 + i * 1.7)) * .58 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - .36, y + .55 + j); c.bezierCurveTo(x - .75, y + .5 + j, x - .5, y + .1 + j, x - .85, y + .05 + j * .5 + Math.sin(t * 9 + i) * .08); line(INK, .13); line('#fff', .07); c.lineCap = 'butt'; } // the seam that lets it move
    if (k < 1) { c.globalAlpha = .35 * (1 - k); poly([[x - .6, y + 1.1], [x - .1, y + 2], [x + .2, y + 2], [x - .6, y + .5]]); fill('#fff'); c.globalAlpha = 1; }
    if (s > 0 && s < SNIP + .25) { const a = .55 * Math.abs(Math.cos(Math.min(1, s / SNIP) * Math.PI / 2)); c.save(); c.translate(x - .5, y + .62); c.scale(1.3, 1.3); c.lineCap = 'round'; for (const d of [-1, 1]) { c.save(); c.rotate(d * a); seg(-.42, 0, .34, 0, INK, .2); seg(-.42, 0, .34, 0, STEEL2, .1); circ(-.58, -d * .1, .15); line(INK, .16); circ(-.58, -d * .1, .15); line(GREEN, .09); c.restore(); } c.restore(); c.lineCap = 'butt'; }
  }
  function bin(q, g, t, i) {
    c.save(); c.translate(q.x, q.y); if (!q.free) misfit(-.4, .75, i, t, .15); if (!q.free) misfit(.45, .7, i + 2, t, .15);
    c.beginPath(); c.moveTo(-1.15, 1.25); c.lineTo(1.15, 1.25); c.lineTo(.9, 0); c.lineTo(-.9, 0); c.closePath(); line(INK, .2); fill(q.free ? GREEN2 : '#3a4050'); if (!q.free) { for (let x = -.9; x < 1; x += .45) seg(x, 1.25, x, 2.5, STEEL2, .07); rr(-1.2, 2.45, 2.4, .2, .08); fill(INK); rr(-1.2, 1.15, 2.4, .22, .08); fill(GREEN); c.globalAlpha = .9; if (q.cut > 0) { rr(-1, 2.95, 2, .26, .1); fill(INK); rr(-.95, 3, 1.9 * Math.min(1, q.cut / .5), .16, .07); fill(GREEN); } c.globalAlpha = 1; const b = Math.abs(Math.sin(t * 4)) * .2; poly([[-.28, 3.75 + b], [.28, 3.75 + b], [0, 3.35 + b]]); fill(GREEN); }
    c.restore(); if (q.free) { misfit(q.x - 1.5, q.y, i, t); misfit(q.x + 1.6, q.y, i + 2, t); }
  }
  function hall(u, g, t, x0, x1) {
    for (const [n, q] of u.gates.entries()) { if (q.x < x0 - 12 || q.x > x1 + 4) continue; const o = q.open ? Math.min(1, (g.t - q.open) * 2) : 0, now = u.gates.findIndex(q => !q.open) === n, y = u.y0;
      for (let i = 0; i < 4; i++) { const x = q.x - 9.5 + i * 2.1; boxed(x, y + 2.9, i + n, t + i, q.open ? g.t - q.open - (3 - i) * .09 : -1); }
      rr(q.x - 10.4, y + 2.62, 8.6, .24, .06); fill(INK); rr(q.x - 10.35, y + 2.67, 8.5, .13, .05); fill('#b9a894'); if (o < 1) gate(q.x, y + o * 10, now && !u.done && g.t - u.froze < 1.7); }
  }
  // The crowd by the last way out
  function crowd(g, t) { const x = g.L.finish, y = pen.ground(g.L, x); for (let i = 0; i < 12; i++) misfit(x - 4 + i * 1.15, y, i, t + i * .3, 1, .95 + .25 * pen.seed(i), i % 3 === 2); }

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
  const chased = (u, g, t) => pen.dodging(u.grab && u.done ? 0 : u.slip, u.px + (u.x - u.px) * pen.alpha, pen.ground(g.L, u.x) + (u.hop || 0), () => chief(u, g, t));
  return {
    on(ctx) { c = ctx; },
    // For the opening scene in intro.js
    cast(ctx) { c = ctx; return { belt, stitcher, watchman, cone, boxed, misfit }; },
    claw(ctx, o, t) { c = ctx; claw(o, t); },
    behind(ctx, g, t, x0, x1) { c = ctx; for (const u of g.villains) if (u.k === 'chief' && !u.grab || u.k === 'head') dusk(u, g, x0, x1); for (const q of g.belts) if (q.x < x1 && q.x + q.w > x0) belt({ y0: q.y, x0: q.x, w: q.w }, t, x0, x1, -q.ax * .9); for (const q of g.jaws) if (q.x < x1 && q.x + q.w > x0) jaws(q, t); for (const [i, q] of g.bins.entries()) if (q.x > x0 - 3 && q.x < x1 + 3) bin(q, g, t, i); if (g.L.key === 'uprising' && !g.front) crowd(g, t); watched(g, x0, x1, u => u.tossed ? thrown(u, g, t) : watchman(u, g, t)); each(g, x0, x1, u => { if (u.k === 'stitcher') belt(u, t, x0, x1); if (u.k === 'guard') guard(u, g, t); if (u.k === 'shredder') shredder(u, g, t, x0, x1); if (u.k === 'head') hall(u, g, t, x0, x1); if (u.k === 'chief' || u.k === 'head') { chased(u, g, t); if (u.grab) ambush(u, g); } if (u.k === 'stamp') inspector(body(g, u), u, g, t); if (u.k === 'sealer') { plugs(g, t); wall(u, g); } }); },
    front(ctx, g, t, x0, x1) { c = ctx; if (!g.L.dark) watched(g, x0, x1, cone); each(g, x0, x1, u => { if (u.k === 'stitcher') stitcher(body(g, u), u, g, t); if (u.k === 'sealer') { sealer(body(g, u), u, g, t); brick(g, t); } }); for (const q of g.crates) if (q.x > x0 - 2 && q.x < x1 + 2) crate(q, Math.abs(g.parts.torso.getPosition().x - q.x) < 1.3); },
    torch(ctx, g) { c = ctx; for (const u of g.villains) if ((u.k === 'chief' || u.k === 'head') && !u.grab) torch(u, g); },
    light(ctx, g, t, x0, x1) { c = ctx; watched(g, x0, x1, u => { c.globalAlpha = .5; watchman(u, g, t); c.globalAlpha = 1; cone(u); }); for (const q of g.ropes) if (q.pal && q.x > x0 - 3 && q.x < x1 + 3) pal(q, t); each(g, x0, x1, u => { if (u.k === 'guard') { c.globalAlpha = .55; guard(u, g, t); c.globalAlpha = 1; beam(u, g); } if (u.k === 'castoff') castoff(u, g, t); if (u.grab) { chased(u, g, t); ambush(u, g); } }); },
  };
};
