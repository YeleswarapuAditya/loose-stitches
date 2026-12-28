// Loose Stitches: hot dye, leaking pipes and the loose threads you swing on. draw.js lends its brushes, so everything here is in the same style.
const Dye = B => {
  const { fill, line, dash, circ, rr, poly, seg, seed, dark, now, INK, RED, RED2, STEEL, STEEL2, GREEN, GREEN2, GLOW } = B, HOT = '#ff8a7a', TAU = Math.PI * 2;
  // Dye under false ground stays a secret until that floor falls in. since: seconds since it fell, or -1 while it holds.
  const since = (g, d) => { if (!d.hid) return 1e9; const b = g.lids.find(b => Math.abs(b.u.x0 - d.x - d.w / 2) < .1); return b?.u.hit && g.t >= b.u.hit ? g.t - b.u.hit : -1; }, open = (g, d) => since(g, d) >= 0;
  const smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  // The surface laps gently and lies flat where it meets the walls
  const lap = (d, x, t) => Math.sin(x * 2.1 + t * 2.6) * .06 * Math.min(1, (x - d.x) * 2, (d.x + d.w - x) * 2);
  function surface(d, y, t) { const { c } = B; for (let i = 0, n = Math.ceil(d.w / .3); i <= n; i++) { const x = d.x + d.w * i / n; i ? c.lineTo(x, y + lap(d, x, t)) : c.moveTo(x, y + lap(d, x, t)); } }
  function pool(g, d, t) {
    const { c } = B, y = g.dyeTop(d), low = d.y - 30, soak = c.createLinearGradient(0, y, 0, y - 7); soak.addColorStop(0, RED); soak.addColorStop(.35, RED2); soak.addColorStop(1, '#4d0d14');
    c.beginPath(); surface(d, y, t); c.lineTo(d.x + d.w, low); c.lineTo(d.x, low); c.closePath(); fill(soak);
    c.beginPath(); surface(d, y - .05, t); line(GLOW, .12);
    c.save(); c.globalAlpha = .3; for (let i = 0; i < d.w / 2.2; i++) { const x = d.x + .8 + seed(i + d.x) * (d.w - 1.6), w = .4 + seed(i + 3) * .5; c.beginPath(); c.ellipse(x + Math.sin(t + i) * .2, y - .5 - seed(i + 7) * 1.4, w, .06, 0, 0, TAU); fill(HOT); } c.restore();
    for (let i = 0, n = Math.ceil(d.w / 1.6); i < n; i++) { // bubbles swell and pop
      const o = (t * (.5 + seed(i + 2) * .5) + seed(i + d.x)) % 1, x = d.x + .5 + seed(i + Math.floor(t * (.5 + seed(i + 2) * .5) + seed(i + d.x)) * 13) * (d.w - 1), r = .05 + .15 * smooth(o * 1.2);
      if (o < .88) { circ(x, y + lap(d, x, t) + r * .2, r); fill(RED); circ(x - r * .3, y + r * .55, r * .28); fill('#ffd5cd'); } else { c.globalAlpha = (1 - o) / .12; c.beginPath(); c.arc(x, y, r * 1.5, .3, Math.PI - .3); line(HOT, .05); c.globalAlpha = 1; }
    }
    const out = smooth((since(g, d) - .15) / .5); // it rises higher than the floor, so it would show through a floor that still holds
    if (out) for (let i = 0, n = Math.ceil(d.w / 2.6); i < n; i++) { const o = (t * .35 + seed(i + 60)) % 1, x = d.x + (i + .5) * d.w / n + Math.sin(t * 1.3 + i * 2) * .25; h = y + .25 + o * 1.3, w = .13 * Math.sin(t * 2 + i); c.globalAlpha = .4 * out * Math.sin(o * Math.PI); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, h); c.bezierCurveTo(x + .22 + w, h + .3, x - .22 + w, h + .55, x + w, h + .9); line('#fff', .09); } c.globalAlpha = 1; c.lineCap = 'butt'; // steam
  }
  function pipe(g, q, t) {
    const { c } = B, y = q.y + q.top; let k = 0; // k: how full the next drop is
    if (q.per) k = ((g.t + q.ph) % q.per) / q.per; else k = .3 + .08 * Math.sin(t * 9);
    for (const [w, col] of [[.62, INK], [.48, STEEL], [.14, STEEL2]]) { const x = q.x - (w === .14 ? .12 : 0); c.beginPath(); c.moveTo(x, y + .1); c.lineTo(x, y + 14); line(col, w); }
    rr(q.x - .46, y + .55, .92, .3, .08); fill(INK); rr(q.x - .4, y + .6, .8, .2, .05); fill(STEEL2); rr(q.x - .46, y - .06, .92, .32, .08); fill(INK); rr(q.x - .4, y - .01, .8, .22, .05); fill(RED);
    const r = .06 + .17 * k * k; c.beginPath(); c.moveTo(q.x - r, y - .02); c.quadraticCurveTo(q.x - r, y - .05 - r * 1.7, q.x, y - .05 - r * 1.8); c.quadraticCurveTo(q.x + r, y - .05 - r * 1.7, q.x + r, y - .02); c.closePath(); fill(RED);
    c.beginPath(); c.ellipse(q.x, q.y + .01, .62, .07, 0, 0, TAU); fill(RED2); c.beginPath(); c.ellipse(q.x - .08, q.y + .03, .4, .035, 0, 0, TAU); fill(HOT); // a stain shows where it lands
  }
  function drop(b) { const { c } = B, p = now(b); c.save(); c.translate(p.x, p.y); const out = m => { c.beginPath(); c.moveTo(0, .55 + m); c.quadraticCurveTo(.07, .2, .22 + m, 0); c.arc(0, -.05, .24 + m, .2, Math.PI - .2, true); c.quadraticCurveTo(-.07, .2, 0, .55 + m); c.closePath(); }; out(.05); fill('#6e1014'); out(0); fill(RED); circ(-.08, .02, .055); fill('#ffd5cd'); c.restore(); }

  // Where the hands hold on: a little above the head, on the line to the hook
  const spot = (g, b, x, y) => { const p = now(b), a = b.pa + (b.getAngle() - b.pa) * B.alpha; return [p.x + x * Math.cos(a) - y * Math.sin(a), p.y + x * Math.sin(a) + y * Math.cos(a)]; };
  const grip = g => { const r = g.hang.r, s = spot(g, g.parts.torso, .06, .24), dx = r.x - s[0], dy = r.y - s[1], d = Math.hypot(dx, dy) || 1; return [s[0] + dx / d * .6, s[1] + dy / d * .6]; };
  function strand(pts, worn) {
    const { c } = B, go = () => { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(...pts[pts.length - 1]); };
    c.lineCap = c.lineJoin = 'round'; go(); line(INK, .2); go(); line(worn ? RED : GREEN, .13); go(); dash(worn ? '#ffd5cd' : '#d6f7e9', .05, .12, .2); c.lineCap = 'butt';
  }
  function thread(g, r, t) {
    if (r.tail) return; // Monty's own, drawn with him
    const { c } = B, held = g.hang?.r === r, k = r.grown && t - r.grown < .35 ? smooth((t - r.grown) / .35) : 1, a = r.a, at = s => [r.x + Math.sin(a) * s, r.y - Math.cos(a) * s];
    seg(r.x, r.y, r.x, r.y + 16, INK, .16); seg(r.x, r.y, r.x, r.y + 16, STEEL2, .07); // hangs from something far above
    if (r.gone) { const s = Math.min(1, (t - r.gone) / .3), l = r.len * (.35 - .1 * smooth(s)); strand([[r.x, r.y], [r.x + .2 * Math.sin(t * 5) * (1 - s), r.y - l * .5], [r.x + .15, r.y - l]], true); }
    else {
      const l = r.len * k, end = held ? grip(g) : at(l), tail = held ? Math.max(.5, r.len - Math.hypot(end[0] - r.x, end[1] - r.y)) : 0, drag = Math.max(-.5, Math.min(.5, r.w * .22));
      if (held) { strand([end, [end[0] - drag * tail * .5, end[1] - tail * .55], [end[0] - drag * tail * 1.4, end[1] - tail]], r.fray); strand([[r.x, r.y], end], r.fray); } else strand([[r.x, r.y], [at(l * .5)[0] - drag * .5, at(l * .5)[1]], end], r.fray);
      if (r.fray) { const m = at(l * .62), n = held ? 5 + 6 * Math.min(1, (g.t - g.hang.t) / r.fray) : 5; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const q = i * 2.4 + 1, w = .16 + .16 * seed(i); seg(m[0], m[1] + (i % 3 - 1) * .1, m[0] + Math.cos(q) * w, m[1] + Math.sin(q) * w, i % 2 ? '#ffd5cd' : RED, .04); } c.lineCap = 'butt'; } // worn through: it won't hold for long
      if (!held) { c.save(); c.translate(...end); c.rotate(a); c.beginPath(); c.ellipse(0, -.24, .24, .27, 0, 0, TAU); line(INK, .19); c.beginPath(); c.ellipse(0, -.24, .24, .27, 0, 0, TAU); line(r.fray ? RED : GREEN, .11); rr(-.14, -.08, .28, .22, .06); fill(INK); rr(-.1, -.04, .2, .14, .04); fill(r.fray ? RED2 : GREEN2); c.restore(); }
    }
    circ(r.x, r.y, .3); fill(INK); circ(r.x, r.y, .22); fill(STEEL2); circ(r.x, r.y, .09); fill(INK);
  }

  return {
    back(g, T, x0, x1, t) {
      for (const d of g.dyes) if (d.x < x1 + 1 && d.x + d.w > x0 - 1) pool(g, d, t);
      for (const q of g.pipes) if (q.x > x0 - 2 && q.x < x1 + 2) pipe(g, q, t);
      for (const b of g.drops) drop(b);
      for (const r of g.ropes) if (r.x > x0 - r.len - 2 && r.x < x1 + r.len + 2) thread(g, r, t);
    },
    // Whatever has fallen in is seen through the dye
    front(g, x0, x1, t) { if (g.state !== 'dead') return; const { c } = B; for (const d of g.dyes) if (d.x < x1 && d.x + d.w > x0 && open(g, d)) { const y = g.dyeTop(d); c.globalAlpha = g.melted >= 0 ? .4 : .72; c.beginPath(); surface(d, y, t); c.lineTo(d.x + d.w, y - 14); c.lineTo(d.x, y - 14); c.closePath(); fill(RED2); c.globalAlpha = 1; c.beginPath(); surface(d, y, t); line(RED, .1); } },
    // Both hands go up to the thread. Two bones bent at the elbow, eased in and out.
    arm(g, side) {
      if (g.hang && !g.hang.r.tail) g.reachT = Math.min(1, (g.t - g.hang.t) / .09); else return [];
      const A = g.parts['ua' + side], L = g.parts['la' + side]; if (A.u.torn || L.u.torn) return [];
      const s = spot(g, g.parts.torso, side === 'F' ? .05 : -.03, .22), e = grip(g); if (side === 'B') e[1] -= .14;
      const l1 = .34, l2 = .34, dx = e[0] - s[0], dy = e[1] - s[1], d = Math.min(l1 + l2 - .01, Math.max(.1, Math.hypot(dx, dy))), a1 = Math.atan2(dy, dx) + Math.PI / 2 - Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
      const k = [s[0] + l1 * Math.sin(a1), s[1] - l1 * Math.cos(a1)], a2 = Math.atan2(e[1] - k[1], e[0] - k[0]) + Math.PI / 2, m = smooth(g.reachT);
      return [[A, (s[0] + k[0]) / 2, (s[1] + k[1]) / 2, a1], [L, (k[0] + e[0]) / 2, (k[1] + e[1]) / 2, a2]].map(([b, x, y, a]) => { const p = now(b), r = b.pa + (b.getAngle() - b.pa) * B.alpha; return [p.x + (x - p.x) * m, p.y + (y - p.y) * m, r + Math.atan2(Math.sin(a - r), Math.cos(a - r)) * m]; });
    },
  };
};
