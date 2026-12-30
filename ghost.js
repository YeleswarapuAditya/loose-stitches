// Loose Stitches: racing your own best run. The fastest finished run of each level is kept as where the toy was, 15 times a second,
// and played beside the next tries as a see-through copy. Positions are kept, not keys: they cost nothing to play back, and still look right after the physics changes.
const Best = (() => {
  const KEY = 'loose-stitches-ghost:', MOST = 900, ROOM = 1.5e6, TAU = Math.PI * 2; // MOST: moments in one run. ROOM: letters for all the runs together, well short of what a browser allows, so the save itself always fits
  const PARTS = ['torso', 'head', 'uaF', 'laF', 'ulF', 'llF', 'uaB', 'laB', 'ulB', 'llB'], MID = 1 + Sim.SOLES.length, N = MID + PARTS.length, SIZE = 19 + 3 * (N - 1); // MID: which body is the torso. SIZE: bytes in a moment
  const FAR = 3.1, byte = v => Math.max(-127, Math.min(127, Math.round(v))), turn = a => byte(Math.atan2(Math.sin(a), Math.cos(a)) / Math.PI * 127);
  // How far along the course a toy is. Where the exit moves back behind you, the way back counts on from there.
  const along = g => { const { x } = g.parts.torso.getPosition(); return g.turned ? 2 * g.L.finish - x : x; };

  // Writes down a run as it happens. A long run is thinned out as it goes, so it never takes more room than a short one.
  class Pen {
    constructor() { this.every = 4; this.n = 0; this.reach = 0; this.rows = []; }
    // Call just after each step.
    note(g) {
      this.reach = Math.max(this.reach, along(g));
      if (!g.started || !this.rows[0]) this.rows[0] = this.row(g); if (!g.started || g.state === 'dead' || this.end) return; this.n++;
      if (g.state === 'won') { this.end = g.time; this.rows.push(this.row(g)); return; }
      if (this.n % this.every === 0) this.rows[this.n / this.every] = this.row(g);
      if (this.rows.length >= MOST) { this.rows = this.rows.filter((r, i) => i % 2 === 0); this.every *= 2; }
    }
    row(g) {
      const v = new DataView(new ArrayBuffer(SIZE)), t = g.parts.torso, { x, y } = t.getPosition(), h = g.attached && g.hang?.r.tail ? g.hang.r : null; let at = 19;
      v.setFloat32(0, x); v.setFloat32(4, y); v.setInt8(8, turn(t.getAngle())); v.setUint8(9, Math.max(0, Math.min(1, g.fold || 0)) * 255); v.setUint8(10, Math.max(0, Math.min(1, g.dodge)) * 255);
      v.setInt8(11, h ? byte((h.x - x) * 10) : 0); v.setInt8(12, h ? byte((h.y - y) * 10) : 0);
      v.setUint16(13, PARTS.reduce((n, k, i) => n | (g.parts[k].u.torn ? 1 << i : 0), 0) | (g.attached ? 1024 : 0) | (g.grounded || !g.started ? 2048 : 0) | (g.jet ? 4096 : 0) | (g.dir < 0 ? 8192 : 0) | (h ? 16384 : 0));
      v.setFloat32(15, this.reach);
      g.all.forEach((b, i) => { if (i === MID) return; const p = b.getPosition(); v.setInt8(at++, byte((p.x - x) / FAR * 127)); v.setInt8(at++, byte((p.y - y) / FAR * 127)); v.setInt8(at++, turn(b.getAngle())); });
      return new Uint8Array(v.buffer);
    }
  }

  const pack = rows => { let s = ''; for (const r of rows) s += String.fromCharCode(...r); return btoa(s); };
  const read = id => { try { const o = JSON.parse(localStorage.getItem(KEY + id)); return o && o.t > 0 && o.every > 0 && Sim.RIDERS.some(r => r.id === o.toy) && o.d.length % 4 === 0 && atob(o.d).length % SIZE === 0 && atob(o.d).length >= 2 * SIZE ? o : null; } catch { return null; } };
  const kept = () => Object.keys(localStorage).filter(k => k.startsWith(KEY));
  function write(id, o) {
    const s = JSON.stringify(o), age = k => { try { return JSON.parse(localStorage.getItem(k)).at || 0; } catch { return 0; } };
    let used = s.length; const others = kept().filter(k => k !== KEY + id).map(k => ({ k, at: age(k), n: localStorage.getItem(k).length })).sort((a, b) => b.at - a.at);
    for (const q of others) if ((used += q.n) > ROOM) localStorage.removeItem(q.k); // the runs made longest ago make way
    localStorage.setItem(KEY + id, s);
  }

  class Ghost extends Race.Ghost {
    constructor(o, L) {
      super(Sim.RIDERS.findIndex(r => r.id === o.toy), { col: '#aebbd4' }, Shop.clean(o.wear)); this.t = o.t; this.gap = o.every * Sim.DT; this.L = L; this.at = 0; this.reach = 0; this.fade = 1;
      const s = atob(o.d); this.v = new DataView(Uint8Array.from(s, q => q.charCodeAt(0)).buffer); this.n = s.length / SIZE;
      this.way = Array.from({ length: this.n }, (_, i) => this.v.getFloat32(i * SIZE + 15)); // the furthest it had been by each moment
      this.pose(0);
    }
    when(i) { return i >= this.n - 1 ? this.t : i * this.gap; }
    // How long the best run took to get as far as this
    reached(x) {
      let a = 0, b = this.n - 1; if (x <= this.way[0]) return 0; if (x >= this.way[b]) return this.t;
      while (b - a > 1) { const m = a + b >> 1; if (this.way[m] < x) a = m; else b = m; } return this.when(a) + (this.when(b) - this.when(a)) * (x - this.way[a]) / (this.way[b] - this.way[a]);
    }
    // Moves it to where it was at time t of its run
    pose(t) {
      const i = t >= this.t ? this.n - 1 : Math.min(Math.floor(t / this.gap), Math.max(0, this.n - 2)), j = Math.min(i + 1, this.n - 1), A = i * SIZE, v = this.v, f = v.getUint16(A + 13);
      const J = j * SIZE, k = j === i ? 0 : Math.max(0, Math.min(1, (t - this.when(i)) / (this.when(j) - this.when(i)))), mix = (a, b) => a + (b - a) * k;
      const x = mix(v.getFloat32(A), v.getFloat32(J)), y = mix(v.getFloat32(A + 4), v.getFloat32(J + 4));
      if (Math.abs(v.getFloat32(J + 4) - v.getFloat32(A + 4)) > 20) { const q = k < .5 ? A : J; return this.set(q, q, 0, v.getFloat32(q), v.getFloat32(q + 4), t); } // through a loose seam
      if ((v.getUint16(J + 13) ^ f) & 8192) return this.set(k < .5 ? A : J, k < .5 ? A : J, 0, x, y, t); this.set(A, J, k, x, y, t); // turning round is a flip, never a glide
    }
    set(A, B, k, x, y, t) {
      const v = this.v, f = v.getUint16(A + 13), mix = (a, b) => a + (b - a) * k; let at = 19;
      const angle = n => { const a = v.getInt8(A + n), d = v.getInt8(B + n) - a; return (a + (d > 127 ? d - 254 : d < -127 ? d + 254 : d) * k) / 127 * Math.PI; }, put = (o, x, y, a) => { o.x = o.px = x; o.y = o.py = y; o.pa = a; };
      put(this.all[MID], x, y, angle(8));
      this.all.forEach((o, q) => { if (q === MID) return; put(o, x + mix(v.getInt8(A + at), v.getInt8(B + at)) / 127 * FAR, y + mix(v.getInt8(A + at + 1), v.getInt8(B + at + 1)) / 127 * FAR, angle(at + 2)); at += 3; });
      PARTS.forEach((p, q) => { this.parts[p].u.torn = !!(f & 1 << q); }); this.attached = !!(f & 1024); this.grounded = !!(f & 2048); this.jet = !!(f & 4096); this.dir = f & 8192 ? -1 : 1;
      this.fold = v.getUint8(A + 9) / 255; this.dodge = v.getUint8(A + 10) / 255; this.hang = f & 16384 ? { r: { x: x + v.getInt8(A + 11) / 10, y: y + v.getInt8(A + 12) / 10, tail: true } } : null;
      this.state = t >= this.t ? 'won' : 'play'; this.progress = Math.max(0, Math.min(1, x / this.L.finish));
    }
    // Follows the clock of the run it is racing. Once that is over it carries on by itself.
    follow(g, dt, acc) {
      this.at = g.state === 'play' ? g.started ? Math.max(0, g.time - Sim.DT + acc) : 0 : this.at + dt; this.pose(this.at); this.fade = Math.max(0, Math.min(1, 1.6 - (this.at - this.t))); // it stands at the exit for a moment, then goes
      if (g.state === 'play') { this.reach = Math.max(this.reach, along(g)); this.behind = Math.min(0, g.time - this.reached(this.reach - .02)) + Math.max(0, g.time - this.reached(this.reach + .02)); } // seconds since it moved on from here, or below 0 if it hasn't got here yet
    }
  }

  return {
    Pen, has: id => { try { return localStorage.getItem(KEY + id) !== null; } catch { return false; } },
    get(id, L) { const o = read(id); return o && new Ghost(o, L); },
    // Keeps a finished run if it is the fastest one there is a picture of
    keep(id, pen, toy, wear) {
      if (!pen?.end || read(id)?.t <= pen.end) return; const o = { toy, wear, t: pen.end, every: pen.every, at: Date.now(), d: pack(pen.rows) };
      try { write(id, o); } catch { try { localStorage.removeItem(KEY + id); } catch {} } // no room: play on without one
    },
    tidy(ids) { try { for (const k of kept()) if (!ids.includes(k.slice(KEY.length))) localStorage.removeItem(k); } catch {} }, // runs of layouts that are gone
  };
})();
