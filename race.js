// Loose Stitches: online races. Players connect straight to each other with a five-letter code.
// The player who opened the race (seat 0) is in charge of the start, the clock and the result, and passes everyone's position on.
{
const { RIDERS, LEVELS } = Sim;
const VERSION = 28, SEATS = 4, ROUND = 180, LEAD = 3.5, BEAT = 2000, LOST = 15000, PREFIX = 'loose-stitches-race-';
const LETTERS = 'BCDFGHJKLMNPQRSTVWXZ'; // no vowels, so a code never spells anything
const PLAYERS = [{ name: 'Blue', col: '#2f6fe4' }, { name: 'Purple', col: '#8b4fd0' }, { name: 'Orange', col: '#e8701a' }, { name: 'Pink', col: '#d9488f' }];
const PARTS = ['torso', 'head', 'uaF', 'laF', 'ulF', 'llF', 'uaB', 'laB', 'ulB', 'llB'];

const on = { room() {}, start() {}, end() {}, gone() {} };
let peer = null, room = null, seats = [], up = null, seen = 0, timers = {}, ghosts = {};

const whole = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
const newCode = () => { const a = crypto.getRandomValues(new Uint32Array(5)); return [...a].map(n => LETTERS[n % LETTERS.length]).join(''); };
const cleanCode = s => String(s).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);

let lib;
const stamp = document.currentScript.src.match(/\?.*/)?.[0] || ''; // the ?v= from index.html, so PeerJS always matches the page
const library = () => lib ??= new Promise((yes, no) => { const s = document.createElement('script'); s.src = 'peerjs.min.js' + stamp; s.onload = yes; s.onerror = () => { lib = null; no(); }; document.head.append(s); });

function shut() {
  for (const k in timers) clearTimeout(timers[k]); timers = {};
  const p = peer; peer = null; room = null; up = null; seats = []; ghosts = {}; if (p) setTimeout(() => p.destroy(), 150);
}
function fail(why) { if (!peer) return; shut(); on.gone(why); }
const WHY = {
  'peer-unavailable': 'No race has that code. Check the letters, or ask for a new code.',
  'browser-incompatible': 'This browser can\'t do online races. Try Chrome, Safari, Edge or Firefox.',
};
const OFFLINE = /^loosestitches\.app$|github\.io$|^localhost$|^127\./.test(location.hostname) ? 'Couldn\'t reach the race service. Check your internet and try again.' : 'Races only work on the game\'s own page: loosestitches.app';

async function connect(id, ready, retaken) {
  shut(); const mine = {}; connect.now = mine;
  try { await library(); } catch { if (connect.now === mine) on.gone(OFFLINE); return; }
  if (connect.now !== mine) return;
  const p = peer = new Peer(id, { ...window.RACE_SERVER });
  let opened = false;
  p.on('open', () => { if (p === peer && !opened) { opened = true; ready(p); } });
  // Once a race is open it no longer needs the meeting service, except to let more players in.
  p.on('disconnected', () => { if (p === peer && opened) timers.back = setTimeout(() => { if (p === peer && p.disconnected && !p.destroyed) p.reconnect(); }, 3000); });
  p.on('error', e => {
    if (p !== peer) return; if (e.type === 'unavailable-id' && !opened && retaken) return retaken();
    if (e.type === 'peer-unavailable' || !opened) fail(WHY[e.type] || OFFLINE);
  });
}

/* ---------- Running a race (seat 0) ---------- */
const send = (c, m) => { if (c?.open) try { c.send(m); } catch {} };
const all = (m, but) => seats.forEach((s, i) => { if (i && i !== but) send(s?.conn, m); });
const list = () => seats.flatMap((s, id) => s ? [{ id, rider: s.rider, wear: s.wear, wins: s.wins }] : []);
function tell() { room.players = list(); seats.forEach((s, you) => you && s && send(s.conn, { k: 'room', you, players: room.players, level: room.level, racing: room.racing })); on.room(); }

function host(rider, level, wear) {
  const code = newCode();
  connect(PREFIX + code, p => {
    room = { code, me: 0, host: true, players: [], level, racing: false, round: 0 }; seats = [{ rider, wear, wins: 0 }];
    p.on('connection', c => { c.on('open', () => greet(c)); });
    timers.beat = setInterval(() => { all({ k: 'beat' }); seats.forEach((s, i) => { if (i && s && performance.now() - s.seen > LOST) drop(i); }); }, BEAT);
    tell();
  }, () => host(rider, level, wear));
}
function greet(c) {
  let id = -1; const no = why => { send(c, { k: 'no', why }); setTimeout(() => c.close(), 500); };
  c.on('data', m => {
    if (!room || !m || typeof m !== 'object') return;
    if (id < 0) {
      if (m.k !== 'hi') return; if (m.v !== VERSION) return no('old');
      for (let i = 1; i < SEATS && id < 0; i++) if (!seats[i]) id = i;
      if (id < 0) return no('full');
      seats[id] = { conn: c, rider: whole(m.rider, RIDERS.length) ? m.rider : 0, wear: Shop.clean(m.wear), wins: 0, seen: performance.now() }; return tell();
    }
    const s = seats[id]; if (s?.conn !== c) return; s.seen = performance.now();
    if (m.k === 'rider' && whole(m.rider, RIDERS.length) && !(room.racing && s.racing)) { s.rider = m.rider; s.wear = Shop.clean(m.wear); tell(); }
    if (m.k === 'pose' && s.racing && m.n === room.round && goodPose(m)) { s.best = Math.max(s.best, m.b); hear(id, m); all({ ...m, id }, id); }
    if (m.k === 'won' && m.n === room.round) claim(id, m.t);
    if (m.k === 'bye') drop(id);
  });
  c.on('close', () => { if (id > 0 && seats[id]?.conn === c) drop(id); });
}
function drop(id) {
  const s = seats[id]; if (!s || !room) return; seats[id] = null; delete ghosts[id]; setTimeout(() => s.conn.close(), 150);
  tell(); if (room.racing && seats.filter(q => q?.racing).length < 2) finish(-1, 'left');
}
function start() {
  if (!room?.host || room.racing || list().length < 2) return;
  room.racing = true; room.round++; room.claims = []; for (const s of seats) if (s) { s.racing = true; s.best = 0; }
  timers.round = setTimeout(() => {
    const top = Math.max(...seats.map(s => s?.racing ? s.best : -1)), who = seats.flatMap((s, i) => s?.racing && s.best === top ? [i] : []);
    finish(top > 0 && who.length === 1 ? who[0] : -1, 'time');
  }, (LEAD + ROUND) * 1000);
  tell(); const m = { k: 'start', n: room.round, level: room.level, players: room.players }; all(m); begin(m);
}
// The first claim waits a moment for others, so a slower connection doesn't lose a close finish.
function claim(id, t) {
  if (!room.racing || !seats[id]?.racing || !(t > 0) || room.claims.some(c => c.id === id)) return;
  seats[id].best = 100; room.claims.push({ id, t });
  if (room.claims.length === 1) timers.claim = setTimeout(() => finish(room.claims.sort((a, b) => a.t - b.t)[0].id, 'line'), 300);
}
function finish(winner, why) {
  if (!room?.racing) return; clearTimeout(timers.round); clearTimeout(timers.claim);
  const best = seats.flatMap((s, id) => s?.racing ? [{ id, at: s.best }] : []); if (seats[winner]) seats[winner].wins++;
  room.racing = false; for (const s of seats) if (s) s.racing = false;
  const m = { k: 'end', winner, why, best }; all(m); tell(); ended(m);
}

/* ---------- Joining a race ---------- */
function join(text, rider, wear) {
  const code = cleanCode(text); if (code.length !== 5) return on.gone('A race code has five letters.');
  connect(undefined, p => {
    const c = up = p.connect(PREFIX + code, { reliable: true, serialization: 'json' });
    timers.join = setTimeout(() => { if (!room) fail('Found the race but couldn\'t connect to it. Try with both devices on the same Wi-Fi.'); }, 15000);
    c.on('open', () => { send(c, { k: 'hi', v: VERSION, rider, wear }); seen = performance.now(); timers.beat = setInterval(() => { send(c, { k: 'beat' }); if (performance.now() - seen > LOST) fail('Lost the connection to the race.'); }, BEAT); });
    c.on('close', () => { if (c === up) fail(room ? 'The race was closed.' : 'Couldn\'t connect to that race.'); });
    c.on('data', m => { if (c === up && m && typeof m === 'object') { seen = performance.now(); listen(m, code); } });
  });
}
const goodList = l => Array.isArray(l) && l.length <= SEATS && l.every(p => p && whole(p.id, SEATS) && whole(p.rider, RIDERS.length) && whole(p.wins, 1e6));
function listen(m, code) {
  if (m.k === 'no') return fail(m.why === 'full' ? 'That race is full. Four players is the limit.' : 'One of you has an older version of the game. Reload the page on both devices.');
  if (m.k === 'room' && whole(m.you, SEATS) && whole(m.level, LEVELS.length) && goodList(m.players)) {
    clearTimeout(timers.join); room = { round: 0, ...room, code, me: m.you, host: false, players: m.players, level: m.level, racing: !!m.racing };
    for (const id in ghosts) if (!m.players.some(p => p.id === +id)) delete ghosts[id]; on.room(); return;
  }
  if (!room) return;
  if (m.k === 'start' && whole(m.level, LEVELS.length) && goodList(m.players) && whole(m.n, 1e6)) { room.round = m.n; room.level = m.level; room.players = m.players; begin(m); }
  if (m.k === 'pose' && whole(m.id, SEATS) && m.n === room.round) { const p = room.players.find(q => q.id === m.id); if (p && goodPose(m)) hear(m.id, m); }
  if (m.k === 'end' && whole(m.winner + 1, SEATS + 1) && Array.isArray(m.best) && m.best.every(b => b && whole(b.id, SEATS) && whole(b.at, 101))) ended(m);
  if (m.k === 'bye') fail('The race was closed.');
}

/* ---------- During a race ---------- */
function begin(m) {
  ghosts = {}; for (const p of m.players) if (p.id !== room.me) ghosts[p.id] = new Ghost(p.rider, PLAYERS[p.id], Shop.clean(p.wear));
  room.running = true; room.go = performance.now() + LEAD * 1000; room.stop = room.go + ROUND * 1000; on.start();
}
function ended(m) { if (!room.running) return; room.running = false; on.end(m); }
function hear(id, m) { ghosts[id]?.add(m); }

const cut = v => Math.round(v * 1000) / 1000, POSE = 3 * (1 + Sim.SOLES.length + PARTS.length);
let lastPose = 0;
function pose(g, life, best) {
  const now = performance.now(); if (!room?.running || now - lastPose < 48) return; lastPose = now;
  const at = []; for (const b of g.all) { const p = b.getPosition(); at.push(cut(p.x), cut(p.y), cut(b.getAngle())); }
  const f = PARTS.reduce((n, k, i) => n | (g.parts[k].u.torn ? 1 << i : 0), 0) | (g.parts.torso.u.burst ? 1024 : 0) | (g.attached ? 2048 : 0) | (g.grounded || !g.started ? 4096 : 0) | (g.nabbed >= 0 ? 8192 : 0) | (g.jet ? 16384 : 0) | (g.dir < 0 ? 32768 : 0);
  const m = { k: 'pose', n: room.round, t: Math.round(now), l: life, b: best, s: ['play', 'dead', 'won'].indexOf(g.state), d: cut(Math.max(0, g.dodge)), c: cut(g.fold || 0), f, at, h: g.hang?.r.tail ? [cut(g.hang.r.x), cut(g.hang.r.y)] : undefined };
  if (room.host) { seats[0].best = Math.max(seats[0].best, best); all({ ...m, id: 0 }); } else send(up, m);
}
const goodPose = m => Array.isArray(m.at) && m.at.length === POSE && m.at.every(Number.isFinite) && [m.t, m.d, m.c].every(Number.isFinite) && whole(m.l, 1e6) && whole(m.b, 101) && whole(m.s, 3) && whole(m.f, 65536) && (m.h == null || Array.isArray(m.h) && m.h.length === 2 && m.h.every(Number.isFinite));
function won(t) { if (!room?.running) return; if (room.host) claim(0, t); else send(up, { k: 'won', n: room.round, t }); }

// Another player's rider: enough of a Game for Draw to paint it, moved by the positions they send, a tenth of a second behind.
class Ghost {
  constructor(rider, who, wear) {
    const R = this.R = RIDERS[rider], still = { length: () => 0 }, body = u => ({ px: 0, py: 0, pa: 0, x: 0, y: 0, u, getPosition() { return this; }, getAngle() { return this.pa; }, getLinearVelocity: () => still });
    this.who = who; this.wear = wear; this.ch = body({}); this.soles = Sim.SOLES.map(() => body({}));
    this.parts = Object.fromEntries(PARTS.map(k => [k, body({})])); this.all = [this.ch, ...this.soles, ...PARTS.map(k => this.parts[k])];
    this.started = true; this.state = 'play'; this.attached = true; this.dodge = 0; this.fold = 0; this.progress = 0; this.got = []; this.lag = Infinity; this.ready = false;
  }
  add(m) {
    const late = performance.now() - m.t; if (this.got.length && m.t <= this.got[this.got.length - 1].t) return;
    this.lag = Math.min(this.lag + .2, late); this.got.push(m); if (this.got.length > 30) this.got.shift();
  }
  get nabbed() { return this.heldAt ? (performance.now() - this.heldAt) / 1000 : -1; }
  // Turning round is a flip and going behind the wall is a hop, so neither is ever a glide
  tick(finish) {
    if (!this.got.length) return; const t = performance.now() - this.lag - 100, q = this.got;
    while (q.length > 1 && q[1].t <= t) q.shift();
    const a = q[0], b = q[1] && q[1].l === a.l && !((q[1].f ^ a.f) & 32768) && Math.abs(q[1].at[1] - a.at[1]) < 20 ? q[1] : a, k = b === a ? 0 : Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t)));
    this.all.forEach((o, i) => { const v = j => a.at[i * 3 + j] + (b.at[i * 3 + j] - a.at[i * 3 + j]) * k; o.px = o.x = v(0); o.py = o.y = v(1); o.pa = v(2); });
    PARTS.forEach((p, i) => { this.parts[p].u.torn = !!(a.f & 1 << i); }); this.parts.torso.u.burst = !!(a.f & 1024); this.attached = !!(a.f & 2048); this.grounded = !!(a.f & 4096); this.heldAt = a.f & 8192 ? this.heldAt || performance.now() : 0;
    this.state = ['play', 'dead', 'won'][a.s]; this.hang = a.h && this.attached ? { r: { x: a.h[0], y: a.h[1], tail: true } } : null; this.jet = !!(a.f & 16384); this.dir = a.f & 32768 ? -1 : 1; this.dodge = a.d; this.fold = a.c; this.progress = Math.max(0, Math.min(1, this.parts.torso.x / finish)); this.ready = true;
  }
}

function leave() { connect.now = null; if (room?.host) all({ k: 'bye' }); else send(up, { k: 'bye' }); shut(); }
addEventListener('pagehide', e => { if (peer && !e.persisted) leave(); });

window.Race = {
  PLAYERS, Ghost, on, host, join, start, leave, pose, won, cleanCode,
  // Everyone's first try is dealt the same tricks, everyone's second try the same, and so on
  seed: life => [...room.code].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 1999999973, room.round * 7919 + life * 104729) + 1,
  get room() { return room; }, get ghosts() { return Object.values(ghosts); },
  rider(i, wear) { if (!room) return; if (room.host) { seats[0].rider = i; seats[0].wear = wear; tell(); } else send(up, { k: 'rider', rider: i, wear }); },
  level(i) { if (room?.host) { room.level = i; tell(); } },
};
}
