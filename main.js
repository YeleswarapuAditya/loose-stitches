// Loose Stitches: menus, controls, sound, camera and the main loop.
{
const $ = id => document.getElementById(id), { RIDERS, LEVELS, Game, DT } = Sim;
const cv = $('stage'), ctx = cv.getContext('2d', { alpha: false }), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'loose-stitches';
let save = { rider: 0, level: 0, best: {}, tries: {}, far: {}, mute: false, music: true, coins: 0, got: {}, owned: [], help: false, bought: [], wear: {}, ghost: true };
try { save = { ...save, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
// The chosen level is remembered by its key, so new levels can go in anywhere without moving anybody.
if (save.at) save.level = LEVELS.findIndex(l => l.key === save.at);
// Coins buy riders, and finishing a level opens the next one. Adding ?preview to the address opens everything, to look around without earning it.
const PAY = 5, REPEAT = 1, GROW = .5, TRICK = 99, peek = /[?&]preview\b/.test(location.search); // A new coin is worth 5, and one that has paid out before is grey and worth 1. They ride in the bag until they are banked at a tin or the level is finished, and a crash loses them. A lost new coin is still new on the next try. Each tin passed with coins in the bag adds half their worth again.
// Which coins of a level have paid out, by their number. All of a level's layouts count as one, so changing a level doesn't fill it up again. The coins that tricks bring along share one number, as they come and go.
const which = (b, i) => b.extra ? TRICK : i, paidOut = key => new Set(Object.keys(save.got).filter(k => k.replace(/-\d+$/, '') === key).flatMap(k => save.got[k]));
const mineToRide = i => peek || !RIDERS[i].cost || save.owned.includes(RIDERS[i].id);
const beaten = i => Object.keys(save.best).some(k => k.replace(/-\d+$/, '') === LEVELS[i].key), openTo = i => peek || !i || beaten(i - 1) || beaten(i); // beating an older layout of a level still counts
const settleSave = () => { if (!RIDERS[save.rider] || !mineToRide(save.rider)) save.rider = 0; if (!LEVELS[save.level] || !openTo(save.level)) save.level = LEVELS.findLastIndex((l, i) => openTo(i)); };
settleSave();
const keep = () => { save.at = LEVELS[save.level]?.key; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} Sync.touch(); };

const has = id => save.bought.includes(id), steps = i => has(RIDERS[i].id + '-2') ? 2 : has(RIDERS[i].id + '-1') ? 1 : 0; // how far a toy's power has been worked on
const outfit = i => Shop.clean(save.wear[RIDERS[i].id]);
const grey = () => { const had = paidOut(g.L.key); for (const n of bag.fresh) had.add(n); g.buttons.forEach((b, i) => { b.paid = had.has(which(b, i)); }); };
let bag = { worth: 0, fresh: [] }; // the coins being carried on this try: what they were worth when picked up, and which of them were new
const grownBy = n => Math.floor(bag.worth * (1 + GROW * n)), inBag = () => grownBy(g.grown);
// Pays out the bag and empties it. The game has already set its own count back by the time a tin tells us, so n is how far the coins had grown.
function pocket(n) {
  const pay = grownBy(n); if (!pay) return 0; if (bag.fresh.length) (save.got[g.L.id] ||= []).push(...bag.fresh);
  save.coins += pay; earned += pay; bag = { worth: 0, fresh: [] }; keep(); return pay;
}
let kick = { x: 0, y: 0, by: 0, t: 9 }; // the jolt of the last hit
let g, mode = 'title', touch = matchMedia('(pointer: coarse)').matches, W, H, dpr, shake = 0, slowT = 9, slowBy = 0, slowFor = 1, tip = 0, tipV = 0, lastV = 0, hush = false, typing = false, open = 1, diedAt = 0, squash = 0, spring = 0, flying = 0, still = 0, acc = 0, last = 0, cardAt = 0, earned = 0, look = -1, bench = null, pickup = null, trying = null; // bench: the workshop's open page, pickup: what is picked there, trying: something being tried on. look: a rider being looked at in the menu but not owned yet
const cam = { x: 0, y: 1, z: 60, ox: 0, oy: 0, sx: 0, sy: 0, back: 0 };

/* ---------- Sound ---------- */
let ac, out, roll, rollF, rollG, tuneF, tuneG, noiseBuf;
function wake() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } wire(ac); }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
function wire(a) {
  ac = a; const squeeze = ac.createDynamicsCompressor(); squeeze.threshold.value = -16; squeeze.ratio.value = 5;
  out = ac.createGain(); out.gain.value = save.mute ? 0 : 1.5; out.connect(squeeze).connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // Feet on cloth: a loop of low noise that follows the speed
  roll = ac.createBufferSource(); roll.buffer = noiseBuf; roll.loop = true; rollF = ac.createBiquadFilter(); rollF.type = 'lowpass'; rollF.frequency.value = 200; rollG = ac.createGain(); rollG.gain.value = 0; roll.connect(rollF).connect(rollG).connect(out); roll.start();
  tuneF = ac.createBiquadFilter(); tuneF.type = 'lowpass'; tuneF.frequency.value = 3000; tuneG = ac.createGain(); tuneG.gain.value = .22; tuneF.connect(tuneG).connect(out);
}
// Every note fades in over a few milliseconds, or it clicks. Harsh waves lose their top end.
function note(f0, f1, d, type, v, t, to) {
  const o = ac.createOscillator(), n = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
  n.gain.setValueAtTime(.0001, t); n.gain.linearRampToValueAtTime(v, t + .006); n.gain.exponentialRampToValueAtTime(.0005, t + d);
  if (type === 'square' || type === 'sawtooth') { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 1800; o.connect(l).connect(n); } else o.connect(n);
  n.connect(to); o.start(t); o.stop(t + d + .02);
}
function tone(f0, f1, d, type = 'sine', v = .3, wait = 0) { if (ac && !hush) note(f0, f1, d, type, type === 'square' || type === 'sawtooth' ? v * 2 : v, ac.currentTime + wait, out); }
function hiss(d, f, v = .3, q = 1) { if (!ac || hush) return; const t = ac.currentTime, s = ac.createBufferSource(), b = ac.createBiquadFilter(), n = ac.createGain(); s.buffer = noiseBuf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; n.gain.setValueAtTime(.0001, t); n.gain.linearRampToValueAtTime(v * 1.8, t + .004); n.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(b).connect(n).connect(out); s.start(t, Math.random(), d + .02); }

// The tune: a plucked bass, offbeat chords and a small melody, written as it plays. Each level has its own key, speed and mood.
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10];
const TUNES = {
  hem: { key: 48, scale: MAJOR, beat: .27, chords: [0, 5, 3, 4] }, pins: { key: 45, scale: MINOR, beat: .235, chords: [0, 5, 2, 4] }, rotary: { key: 50, scale: MAJOR, beat: .25, chords: [0, 3, 1, 4] },
  bobbin: { key: 43, scale: MINOR, beat: .29, chords: [0, 3, 5, 4] }, unravel: { key: 47, scale: MINOR, beat: .22, chords: [0, 6, 5, 4] },
  laundry: { key: 52, scale: MAJOR, beat: .24, chords: [0, 4, 5, 3] }, satin: { key: 46, scale: MAJOR, beat: .21, chords: [0, 1, 3, 4] }, blackout: { key: 41, scale: MINOR, beat: .32, chords: [0, 1, 0, 4] },
  moon: { key: 53, scale: MAJOR, beat: .33, chords: [0, 2, 3, 3] }, thread: { key: 45, scale: MINOR, beat: .205, chords: [0, 5, 6, 4] },
  vents: { key: 40, scale: MINOR, beat: .3, chords: [0, 1, 5, 4] }, rejects: { key: 44, scale: MINOR, beat: .215, chords: [0, 3, 6, 4] }, uprising: { key: 48, scale: MAJOR, beat: .2, chords: [5, 3, 0, 4] },
};
const LINES = ['4.2.0.2.', '4..56.4.', '7.6.4.2.', '4...2.1.', '..2.4.2.', '4..56.7.', '9.7.6.4.', '2...4...']; // scale steps above the key, one per half beat
let step8 = 0, nextNote = 0;
const pitch = (T, n) => 440 * 2 ** ((T.key + 12 * Math.floor(n / 7) + T.scale[(n % 7 + 7) % 7] - 69) / 12);
function playStep(T, i, t) {
  const bar = i >> 3, s = i & 7, ch = T.chords[bar & 3], pluck = (n, v, d) => note(pitch(T, n), pitch(T, n), d, 'triangle', v, t, tuneF);
  if (s === 0 || s === 4) pluck(ch - (s ? 3 : 0), .3, .42);
  if (s === 2 || s === 6) for (const n of [ch + 7, ch + 9, ch + 11]) pluck(n % 7 + 7, .07, .16);
  const m = LINES[bar & 7][s]; if (!(bar & 8) || m === '.') return;
  const q = +m + (s ? 0 : [0, 1, -1].find(d => (+m + d - ch + 7) % 7 % 2 === 0 && (+m + d - ch + 7) % 7 < 5)); // a bar always opens on a note of its chord
  pluck(q + 14, .13, .3); note(pitch(T, q + 21), pitch(T, q + 21), .12, 'sine', .035, t, tuneF);
}
let tuned = -1;
function music() {
  if (!ac || ac.state !== 'running') return; const t = ac.currentTime, soft = mode === 'pause' || mode === 'play' && g.state === 'dead' || mode === 'replay' && lost(), T = TUNES[mode !== 'title' && LEVELS[save.level].key] || TUNES.hem;
  const how = !save.music ? 0 : soft ? 1 : 2; if (how !== tuned) { tuned = how; tuneF.frequency.setTargetAtTime(soft ? 420 : 3000, t, .08); tuneG.gain.setTargetAtTime([0, .15, .22][how], t, .08); }
  if (!save.music || save.mute) return; if (nextNote < t - .1) nextNote = t + .06;
  while (nextNote < t + .14) { playStep(T, step8++ % 128, nextNote); nextNote += T.beat * (step8 % 2 ? 1.08 : .92); }
}

/* ---------- What happens when things happen ---------- */
const SCRAPS = ['#2f6fe4', '#ffc21a', '#16a870', '#ffffff'];
const quiet = {}, dread = { n: 0 }; let torn = -9;
const cheer = e => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, 'square', .12, i * .11)); for (let i = -2; i <= 2; i++) Draw.spray('scrap', e.x + i, e.y + 3, 14, { v: 5, vy: 3, r: .1, life: 4, cols: SCRAPS }); };
const react = {
  button(e) {
    const b = g.buttons[e.i], n = which(b, e.i), spent = b.paid;
    if (mode !== 'title' && mode !== 'replay' && g.state !== 'dead') { if (!spent) bag.fresh.push(n); bag.worth += spent ? REPEAT : PAY; coinsTill = g.t + 2; grey(); }
    if (spent) { tone(520, 520, .09, 'triangle', .14); if (mode === 'play') bump($('got').parentElement); return; }
    const f = 660 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][Math.max(0, Math.min(8, g.got - 1))] / 12); tone(f, f, .14, 'triangle', .3); tone(f * 1.5, f * 1.5, .3, 'triangle', .24, .07); Draw.ring(e.x, e.y, '#ffc21a'); if (mode === 'play') bump($('got').parentElement); Draw.spray('scrap', e.x, e.y, 6, { v: 3, r: .07, life: .7, cols: ['#ffc21a', '#fff'] }); },
  banked(e) {
    [660, 880, 1100, 1320].forEach((f, i) => tone(f, f, .12, 'triangle', .24, i * .05)); hiss(.12, 3400, .3); Draw.ring(e.x, e.y + .8, '#ffc21a'); Draw.spray('scrap', e.x, e.y + 1, 14, { v: 3.4, vy: 3, r: .09, life: .9, cols: ['#ffc21a', '#fff'] });
    if (mode === 'title' || mode === 'replay') return; const n = pocket(e.grown); Draw.shout(e.x, e.y + 2.6, `${n} banked`); taught(); coinsTill = 0;
  },
  risked(e) { hiss(.08, 1600, .4); tone(180, 90, .12, 'square', .1); if (mode === 'title' || mode === 'replay') return; tone(440, 660, .2, 'triangle', .2, .08); taught(); Draw.shout(e.x, e.y + 2.6, `Bag \u00d7${1 + GROW * g.grown}`); coinsTill = g.t + 2.5; },
  // Seams that go together make one big rip, however many there are
  rip(e) { if (e.dyed) { hiss(.5, 3600, .5, .5); return; } const n = g.events.filter(q => q.type === 'rip' && !q.dyed).length; if (!(g.t - torn < .16 && g.t >= torn)) { torn = g.t; const k = Math.min(1, (n - 1) / 3); hiss(.28 + .14 * k, 2200 - 700 * k, .7 + .35 * k, .8); tone(300 - 90 * k, 90 - 35 * k, .2 + .12 * k, 'sawtooth', .12 + .08 * k); } if (g.state !== 'dead') smack(.6); Draw.spray('fluff', e.x, e.y, 11, { v: 4, vy: 2, r: .13, life: 6 }); if (g.state !== 'dead') slowdown(.3, .22); shake = Math.max(shake, .5); },
  burst(e) { hiss(.5, 1200, .9, .6); tone(150, 40, .35, 'sine', .5); Draw.spray('fluff', e.x, e.y, 26, { v: 6, vy: 2, r: .15, life: 7 }); shake = .8; },
  ouch(e) { tone(420, 190, .13, 'triangle', .22); Draw.spray('fluff', e.x, e.y, Math.min(6, e.d / 8 | 0) + 1, { v: 2, r: .09, life: 3 }); },
  thud(e) { tone(130, 50, .12, 'sine', Math.min(.5, e.n / 30)); Draw.spray('dust', e.x, e.y, 4, { v: 1.4, r: .08, life: .5, cols: ['#fff'] }); spring += Math.min(2.4, e.n / 9); },
  suds() { hiss(.3, 1100, .3); tone(300, 620, .16, 'sine', .16); }, caughtit(e) { tone(210, 90, .12, 'triangle', .35); Draw.ring(e.x, e.y, '#ffffff'); }, // onto the soap; something lands on the parasol
  knock(e) { tone(260 + Math.random() * 160, 140, .07, 'square', .08); },
  dodge(e) { for (let i = 0; i < 7; i++) Draw.streak(e.x - Math.random() * 1.5, e.y - .7 + i * .24, -3); hiss(.35, 900, .4, .7); tone(900, 300, .25, 'sine', .15); Draw.spray('scrap', e.x, e.y, 8, { v: 3, r: .07, life: .6, cols: SCRAPS }); },
  armour(e) { [1900, 1240, 2500].forEach((f, i) => tone(f, f * .97, .3, 'triangle', .16, i * .015)); hiss(.1, 5000, .4); Draw.ring(e.x, e.y, '#a9b4cd'); Draw.spray('scrap', e.x, e.y, 14, { v: 6, r: .1, life: 1.4, cols: ['#a9b4cd', '#56607c', '#eef2f9'] }); shake = .5; },
  shot() { tone(900, 260, .1, 'square', .22); hiss(.06, 2500, .3); }, key(e) { [660, 880, 1320].forEach((f, i) => tone(f, f, .15, 'square', .12, i * .08)); Draw.ring(e.x, e.y, '#16a870'); },
  hop(e) { spring -= 1.6; hiss(.1, 1100, .14); tone(240, 520, .13, 'triangle', .22); Draw.spray('dust', e.x, e.y, 6, { v: 2, r: .1, life: .5 }); },
  spring(e) { spring -= 2.4; Draw.ring(e.x, e.y + .4, '#16a870'); tone(160, 900, .35, 'triangle', .4); tone(200, 1000, .3, 'square', .08, .04); },
  eyed() { tone(520, 1100, .4, 'sawtooth', .09); hiss(.4, 2600, .22); }, // the chaser has spotted you below it and is about to swoop
  touchdown(e) { const d = Math.abs(e.x - g.parts.torso.getPosition().x); for (const k of [-1, 1]) Draw.spray('dust', e.x + k, e.y + .1, 6, { v: 1.2, vx: k * 2.6, vy: .6, r: .13, life: .6, cols: [Draw.theme(g.L).stitch] }); if (d < 14 && !calm) { shake = Math.max(shake, .25 * (1 - d / 14)); tone(80, 38, .22, 'sine', .4 * (1 - d / 14)); } }, // the chaser lands
  sidestep(e) { const d = Math.abs(e.x - g.parts.torso.getPosition().x); if (d < 14) hiss(.3, 700, .3 * (1 - d / 14), .6); }, // a villain slips through something
  zip(e) { hiss(.08, 3000, .15); Draw.streak(e.x - 1, e.y + Math.random() * 1.8, 2, '#d6f7e9'); },
  // Through the loose seam, and out again further on. The view goes along, so it is one move and not a jump.
  seam(e) { cam.y += e.dy; Draw.clear(); hiss(.35, 2400, .7, .7); tone(520, 130, .35, 'triangle', .28); tone(62, 74, 1.6, 'sawtooth', .1); Draw.spray('scrap', e.x, e.y + .6, 14, { v: 4, r: .08, life: .8, cols: [Draw.theme(g.L).stitch, '#fff'] }); shake = Math.max(shake, .3); if (mode === 'play') { const k = seamKey(save.level); if (!save.signs[k]) { save.signs[k] = 1; keep(); } } },
  unseam(e) { cam.y += e.dy; Draw.clear(); hiss(.3, 3000, .7, .7); [392, 587, 784].forEach((f, i) => tone(f, f, .16, 'triangle', .24, i * .07)); Draw.spray('scrap', e.x, e.y + .8, 18, { v: 5, vx: 3, r: .08, life: 1, cols: [Draw.theme(g.L).stitch, '#fff'] }); },
  power(e) { // Pip's second jump pops off a puff, Monty's tail cracks like a whip
    if (g.R.power === 'tail') { hiss(.09, 2600, .35); tone(520, 900, .14, 'triangle', .2); } else { tone(420, 1050, .16, 'triangle', .24); Draw.ring(e.x, e.y - .1, '#ffffff'); Draw.spray('fluff', e.x, e.y - .1, 5, { v: 1.6, vy: -2, r: .08, life: .7 }); }
  },
  mended(e) { [660, 880].forEach((f, i) => tone(f, f, .16, 'triangle', .16, i * .08)); Draw.ring(e.x, e.y, '#a9b4cd'); },
  ambush() { tone(1400, 500, .11, 'square', .24); hiss(.12, 4500, .5); }, snap() { hiss(.08, 1500, .35); tone(220, 90, .08, 'square', .08); },
  spool() { tone(70, 45, .8, 'sawtooth', .2); },
  thrown() { tone(700, 240, .4, 'triangle', .2); },
  lid(e) { tone(190, 45, .35, 'sawtooth', .22); hiss(.3, 500, .5); Draw.spray('dust', e.x, e.y, 10, { v: 2.5, vy: 1, r: .13, life: .7, cols: [Draw.theme(g.L).edge] }); shake = Math.max(shake, .25); },
  slip(e) { tone(120, 210, .3, 'sawtooth', .2); hiss(.3, 700, .45); Draw.spray('dust', e.x, e.y, 8, { v: 2.5, vy: 1, r: .13, life: .6, cols: [Draw.theme(g.L).edge] }); shake = Math.max(shake, .2); },
  flop(e) { hiss(.2, 900, .4); tone(150, 70, .16, 'triangle', .22); },
  flee(e) { [520, 660, 830].forEach((f, i) => tone(f, f * 1.25, .11, 'square', .13, i * .1)); },
  // The villains
  meet(e) { if (mode === 'title') return; const [line, f] = { stitcher: ['Hold still!', 190], guard: ['Who\'s there?', 120], stamp: ['Hmm...', 150], sealer: ['Deep breath!', 70], chief: ['Let us finish you, dear.', 260], castoff: ['Spare parts...', 80], shredder: ['Bin day!', 60], head: ['Kneel, scraps.', 130] }[e.who]; Draw.shout(e.x + 3, e.y + 3.4, line); tone(f, f * .7, .5, 'sawtooth', .16); },
  aim() { tone(980, 980, .06, 'square', .16); tone(980, 980, .06, 'square', .16, .16); }, stitch(e) { tone(1500, 300, .07, 'square', .26); hiss(.08, 3800, .5); Draw.spray('scrap', e.x, e.y + .2, 5, { v: 3, vy: 2, r: .06, life: .5, cols: ['#fff'] }); shake = Math.max(shake, .22); },
  glance() { tone(420, 560, .3, 'triangle', .26); }, look() { tone(1240, 1240, .16, 'square', .2); }, reject(e) { tone(130, 38, .4, 'sine', .7, .2); hiss(.2, 700, .7); Draw.shout(e.x, e.y + 3.6, 'Rejected!'); shake = .8; },
  bulb(e) { hiss(.12, 5200, .5); tone(1900, 700, .1, 'triangle', .2); Draw.spray('scrap', e.x, e.y, 7, { v: 2.5, r: .06, life: .7, cols: ['#fff'] }); }, skitter() { for (let i = 0; i < 5; i++) hiss(.03, 3200 + i * 300, .3, i * .07); }, reach() { tone(130, 320, .4, 'sawtooth', .2); },
  shut(e) { tone(90, 40, .35, 'sine', .7); hiss(.2, 900, .5); shake = Math.max(shake, .5); }, siren() { tone(740, 980, .22, 'square', .16); tone(740, 980, .22, 'square', .16, .26); },
  freed(e) { [520, 660, 880].forEach((f, i) => tone(f, f, .14, 'triangle', .22, i * .07)); Draw.ring(e.x, e.y + 1.5, '#16a870'); Draw.shout(e.x, e.y + 3.4, e.left ? `${e.left} to go!` : 'All free!'); },
  jam(e) { tone(260, 30, 1.2, 'sawtooth', .24); for (let i = 0; i < 3; i++) Draw.spray('steam', e.x, e.y + i, 8, { v: 4, r: .2, life: 1.3 }); shake = .7; }, ambushed(e) { tone(420, 60, .7, 'sawtooth', .2); Draw.shout(e.x + 2, e.y + 4.6, 'Unhand me!'); shake = Math.max(shake, .4); },
  rise(e) { [392, 523, 659, 784].forEach((f, i) => tone(f, f, .25, 'square', .13, i * .1)); Draw.shout(e.x, e.y + 4.4, 'Everybody up!'); for (let i = -2; i < 3; i++) Draw.spray('fluff', e.x + i, e.y + 3, 8, { v: 5, vy: 3, r: .12, life: 3 }); shake = .6; },
  puff() { hiss(.5, 500, .5, .4); tone(110, 190, .3, 'sine', .22); },
  // The Chief Toys preach perfection, but what they dread is being noticed, because then somebody would check them. No more than one line every few seconds.
  sweep() { tone(520, 300, .22, 'sine', .2); hiss(.2, 1600, .16); }, pose(e) { tone(1560, 1560, .5, 'triangle', .16); Draw.ring(e.x, e.y + 2.6, '#ffffff'); if (mode === 'title' || g.t - (dread.t ?? -9) < 3 && g.t >= dread.t) return; dread.t = g.t; const say = e.who === 'head' ? ['Look finished!', 'Be still! They\'ll check us!', 'I am perfect. Perfect!'] : ['Look finished!', 'Smile! We\'re for sale!', 'Perfect! Not a loose thread!']; Draw.shout(e.x + 4, e.y + (e.who === 'head' ? 3.5 : 4.4), say[dread.n++ % 3]); }, sold(e) { tone(260, 130, .5, 'triangle', .2); Draw.shout(e.x + 3, e.y + 4.4, 'Not an inspection!'); },
  // Thrown from behind, by something the guard never saw. Nobody here believes in living toys, so it must have been the clutter.
  tossed(e) { hiss(.25, 700, .6, .6); tone(520, 130, .45, 'triangle', .22); tone(90, 40, .18, 'sine', .5); Draw.spray('dust', e.x, e.y + .2, 8, { v: 2.4, vy: 1.4, r: .12, life: .6, cols: [Draw.theme(g.L).stitch] }); if (!calm) shake = Math.max(shake, .3); if (mode !== 'title') Draw.shout(e.x + 6.5, e.y + 4.6, ['Who left that there?!', 'Mind the clutter!'][e.n % 2]); },
  stir() { tone(90, 160, .28, 'sawtooth', .1); },
  // The guards don't know toys are alive. To them you are stock in the wrong place, so nothing they say may hint at more.
  spotted(e) { if (e.who === 'watch' && mode !== 'title') Draw.shout(e.x + 1, e.y + 3.8, ['Who left this here?', 'That goes back!', 'More loose stock!'][e.n % 3]); tone(700, 1400, .16, 'square', .26); }, suck() { hiss(1, 600, .6, .5); tone(90, 240, 1, 'sawtooth', .12); }, seal(e) { tone(100, 34, .4, 'sine', .7); hiss(.35, 3000, .5); Draw.spray('steam', e.x, e.y + .3, 8, { v: 4, r: .16, life: .6 }); shake = Math.max(shake, .6); },
  plug(e) { [520, 780].forEach((f, i) => tone(f, f, .14, 'square', .16, i * .08)); Draw.ring(e.x, e.y, '#16a870'); Draw.shout(e.x, e.y + 1.4, e.left ? `${e.left} to go!` : 'Unplugged!'); }, beaten(e) { tone(300, 30, 1.4, 'sawtooth', .22); for (let i = 0; i < 3; i++) Draw.spray('steam', e.x + i - 1, e.y, 9, { v: 4, r: .22, life: 1.4 }); shake = .8; },
  catch(e) { tone(330, 520, .12, 'triangle', .26); hiss(.12, 2600, .25); Draw.ring(e.x, e.y, '#16a870'); spring -= 1; },
  fling(e) { tone(300, 760, .2, 'triangle', .28); hiss(.16, 1300, .2); for (let i = 0; i < 4; i++) Draw.streak(e.x - .6, e.y + i * .4, -2, '#d6f7e9'); },
  fray(e) { hiss(.12, 2800, .6); tone(700, 160, .16, 'square', .14); Draw.spray('fluff', e.x, e.y, 7, { v: 2.5, r: .08, life: 1.5 }); },
  surge() { tone(70, 190, .3, 'sawtooth', .2); hiss(.45, 700, .5); }, plip(e) { if (Math.abs(e.x - g.ch.getPosition().x) < 12) tone(520, 210, .07, 'sine', .1); Draw.spray('scrap', e.x, e.y + .05, 4, { v: 1.6, vy: 1.4, r: .05, life: .4, cols: ['#e5342f', '#ff8a7a'] }); },
  dyed(e) { hiss(.7, 1800, .7, .6); tone(210, 60, .35, 'sine', .4); Draw.spray('scrap', e.x, e.y + .1, 26, { v: 4, vy: 6, r: .1, life: 1.2, cols: ['#e5342f', '#ff8a7a', '#a81e1e'] }); Draw.spray('steam', e.x, e.y + .3, 5, { v: 2.4, vy: 1.5, r: .1, life: .8 }); },
  regrow() { tone(240, 480, .16, 'triangle', .16); hiss(.1, 1800, .14); },
  dead(e) { diedAt = performance.now(); if (e.why === 'dye') { cardAt = 1; hiss(1.2, 4200, .5, .5); tone(300, 60, 1, 'sine', .22); shake = Math.max(shake, .2); return; } if (e.why === 'caught') { cardAt = .75; tone(900, 260, .24, 'triangle', .16); return; } slowdown(.35, .4); cardAt = g.why === 'fell' ? .3 : .75; shake = g.why !== 'fell' && smack(1) ? .3 : Math.max(shake, .7); tone(400, 80, .4, 'sawtooth', .12); tone(110, 38, .22, 'sine', .4); },
  clamp() { tone(210, 90, .12, 'square', .3); hiss(.1, 3200, .5); tone(110, 150, 1.4, 'sawtooth', .05); tone(150, 330, .9, 'sawtooth', .06, 1.4); shake = Math.max(shake, .25); },
  gloat(e) { cheer(e); if (mode === 'play' && !Race.room) hoax(true); }, cross(e) { tone(500, 900, .12, 'square', .16); tone(900, 420, .16, 'square', .16, .12); Draw.spray('scrap', e.x, e.y + 1.6, 10, { v: 3, vy: 1, r: .08, life: 1.2, cols: SCRAPS }); },
  won(e) { cardAt = 1.1; cheer(e); if (mode !== 'title' && mode !== 'replay') pocket(g.grown); },
};

// Which way the last hit pushed, as [x, y] with y up, or null if nothing says. A press knocks you down, a blade knocks you away from its middle, and running into something throws you back.
const ABOVE = ['press', 'slam', 'swat', 'stitcher', 'stamp', 'sealer', 'needle', 'drip'], BEHIND = ['chased', 'chief', 'head', 'castoff'];
function shove() {
  const k = g.killer, p = g.parts.torso.getPosition(), unit = (x, y) => { const d = Math.hypot(x, y); return d > .3 ? [x / d, y / d] : null; };
  if (BEHIND.includes(k)) return [1, 0]; if (ABOVE.includes(k)) return [0, -1]; if (k === 'pins' || k === 'shredder') return [0, 1]; if (k === 'bolt') return [-1, 0];
  if (k === 'cutter' || k === 'swing') { const q = g.struck.getPosition(); return unit(p.x - q.x, p.y - q.y); }
  return unit(-g.rush.x, -g.rush.y);
}
// A hit: the toy flashes white for a moment and the view jolts the way it was pushed, then springs back. False if there was no clear direction.
function smack(by) {
  if (calm) return false; const d = shove(); if (g.t - (g.flash ?? -9) > .5 || by === 1) g.flash = g.t;
  if (d && (by >= kick.by || kick.t > .15)) kick = { x: d[0], y: d[1], by, t: 0 }; return !!d;
}

// Time slows and recovers along a curve, never with a jolt. A small tear can't cut short the slow motion of a crash.
function slowdown(by, secs) { if (calm || slowT < slowFor && slowBy > by) return; slowBy = by; slowFor = secs; slowT = 0; }
const bump = e => calm || e.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 240, easing: 'ease-out' });

/* ---------- Showing the controls ---------- */
// The controls are on screen until each has been used a few times. After that they only come back when asked for, with H or from the pause strip.
const MOVES = ['go', 'jump', 'duck', 'dodge'], OFTEN = 3;
if (!save.used) { const seen = Object.values(save.tries).reduce((a, n) => a + n, 0) >= 10; save.used = Object.fromEntries(MOVES.map(k => [k, seen ? OFTEN : 0])); }
const knows = k => (save.used[k] || 0) >= OFTEN, novice = () => save.help || !MOVES.every(knows);
// Which key opens a gate is an instruction, not a hint, so that sign always stands. Signs about traps and villains go once the player has ridden up to them on three tries. Counting tries of the level instead would hide a villain's sign before most players ever got that far.
const seamKey = i => `${LEVELS[i].key}:seam`; // whether the way behind the wall has been found. Kept with the signs, so it reaches a player's other devices too.
const signKey = k => `${LEVELS[save.level].key}:${k}`;
if (!save.signs) { save.signs = {}; LEVELS.forEach((l, i) => { if (beaten(i)) for (const s of l.items) if (s.type === 'sign') save.signs[`${l.key}:${s.key}`] = OFTEN; }); }
let met = new Set(); // signs reached on this try
function notice() {
  if (g.state !== 'play') return; const x = g.parts.torso.getPosition().x;
  for (const s of g.L.items) if (s.type === 'sign' && x > s.x && !MOVES.includes(s.key) && !met.has(s.key)) { met.add(s.key); const k = signKey(s.key); if ((save.signs[k] || 0) < OFTEN) { save.signs[k] = (save.signs[k] || 0) + 1; keep(); } }
}
let lesson = {}; // which signs this try has. Settled at the start, so none vanish while you run past.
function learn(k) { if (mode === 'play' && g.state === 'play' && !waiting() && MOVES.includes(k) && !knows(k)) { save.used[k] = (save.used[k] || 0) + 1; keep(); } }
function teach() { met = new Set(); lesson = { plain: !novice(), tin: save.help || (save.signs.tin || 0) < OFTEN }; for (const k in SIGNS) lesson[k] = save.help || k === 'key' || (MOVES.includes(k) ? !knows(k) : (save.signs[signKey(k)] || 0) < OFTEN); document.body.classList.toggle('plain', !save.help); }
// What a coin tin is for is written out in full beside it until the player has used or passed one three times.
function taught() { if ((save.signs.tin || 0) < OFTEN) { save.signs.tin = (save.signs.tin || 0) + 1; keep(); } }
const tinText = () => mode === 'play' || mode === 'pause' ? bag.worth ? lesson.tin ? [`Duck to bank ${inBag()} coins`, `or risk them to make it ${grownBy(g.grown + 1)}`] : [`Bank ${inBag()}`] : null : null;
function help() { save.help = !save.help; keep(); teach(); labels(); }

/* ---------- Starting and finishing ---------- */
const tries = () => save.tries[LEVELS[save.level].id] || 1;
const BACK = ['No box for you. Boxes are for finished toys.', 'They\'ll finish you this time.', 'Back to the bench.', 'One stray toy, returned.', 'Your spot on the shelf was still warm.'];
const JEERS = ['That looked expensive.', 'You were warned.', 'It saw you coming.', 'So close. Not really, though.', 'Somebody fetch a needle and thread.', 'The seams never stood a chance.', 'Maybe slow down next time.', 'Maybe don\'t slow down next time.'];
// When a trick got you, own up to it, so that it never looks like a bug
const CHASED = ['It was right behind you.', 'Maybe don\'t slow down next time.', 'You were warned.', 'It never stops for a rest.', 'It saw you coming.'];
const OWN = { lid: ['That wasn\'t floor.', 'It looked like floor. That was the idea.'], slip: ['The hole moved.', 'The hole knew where you\'d land.'], rest: ['You waited. The floor didn\'t.', 'Nobody rests here.'], bait: ['Coins don\'t hang on strings.', 'It was holding that coin for you.'], decoy: ['That exit was cardboard.', 'The real one is a bit further on.'], again: ['There were two of them.', 'You landed exactly where it wanted.'], purse: ['That coin was there for a reason.', 'You paid for that coin.'], rug: ['One step from the exit.', 'It let you see the exit first.'], twice: ['It had one more in it.', 'You went when it told you to.'], leap: ['Pins can jump too.', 'It waited for you to jump.'], cross: ['Your threads were crossed. Forward was back.', 'Wrong way. Or was it?'], gloat: ['You hadn\'t won yet.', 'You celebrated early.'], home: ['The exit went back without you.', 'You had already passed it.'] };
const fooled = () => {
  const q = g.trick, ago = q ? g.endT - q.t : 9; if (g.glee && g.endT - g.glee < 2.6) return 'gloat';
  if (q && (q.k === 'twice' ? g.killer === 'slam' && ago < .7 : q.k === 'leap' ? g.killer === 'pins' && ago < 3 || g.killer === 'chased' && ago < 2 : (g.why === 'fell' || g.killer === 'dye' || g.killer === 'swat' || g.killer === 'ground' && ago < 1.5) && ago < 4)) return q.k;
  return g.crossed && g.endT - g.crossed < .5 ? 'cross' : null;
};
// Toys used to be faster. The extra 0 keeps those times apart, since nobody could beat them now; what else they proved still counts.
const timed = i => LEVELS[i].id + '0', best = i => { const now = save.best[timed(i)], old = save.best[LEVELS[i].id]; return now || old ? { t: now?.t, all: !!(now?.all || old?.all), whole: !!(now?.whole || old?.whole) } : undefined; };
// The fastest finished run of this level, racing along. pen: writes this try down, in case it becomes the next one.
let ghost = null, pen = new Best.Pen();
const summon = () => { ghost = save.ghost && (mode === 'play' || mode === 'pause') && !Race.room ? Best.get(timed(save.level), g.L) : null; };
let sore = 0; // where the last try ended, if it was on this level. The next hand of tricks takes an interest in it.
function load() { earned = 0; bag = { worth: 0, fresh: [] }; const spot = mode === 'play' && !Race.room ? sore : 0, seed = mode !== 'play' ? 0 : Race.room ? Race.seed(life) : 1 + Math.floor(Math.random() * 2e9); const who = mode === 'menu' && look >= 0 ? look : save.rider, R = Race.room ? RIDERS[who] : Shop.boosted(RIDERS[who], steps(who)); g = new Game(save.level, who, seed, spot, R); g.wear = mode === 'menu' && trying ? { ...outfit(who), ...trying } : outfit(who); g.regrow = Race.room ? 3 : 0; grey(); tape = new Replay.Tape(save.level, save.rider, seed, spot, R, g.wear); cue = reel = null; pen = new Best.Pen(); summon(); hoax(false); seen = 0; coinsTill = 0; teach(); settle(); skyline(); }
function settle() { Draw.clear(); acc = shake = still = cardAt = squash = spring = flying = tip = tipV = lastV = 0; torn = -9; slowT = 9; kick.by = 0; snap(true); open = calm || bench ? 1 : 0; }
const skyline = () => { $('tint').content = Draw.theme(g.L).sky[0]; }; // colours the bars around the page in Safari
const SCREENS = ['title', 'how', 'join', 'sync', 'menu', 'hud', 'band', 'replay', 'skip'];
const show = (...on) => { SCREENS.forEach(k => { $(k).hidden = !on.includes(k); }); if (typing) { typing = false; size(); } };
// How far this try got. Saved even when the player skips the losing strip.
function bank() { const id = g.L.id, at = Math.min(99, Math.max(0, Math.round(g.parts.torso.getPosition().x / g.L.finish * 100))), far = save.far[id] || 0; save.far[id] = Math.max(far, at); keep(); return { at, far }; }
const skip = () => mode === 'play' && g.state === 'dead' && $('band').hidden && performance.now() - diedAt > 250; // a fresh press after dying goes straight to the next try
// The opening scene, before the very first run of the first level. Any key or tap skips it, and it can be watched again from How to play.
function intro() { leaveRace(); mode = 'intro'; save.level = 0; earned = 0; bag = { worth: 0, fresh: [] }; cue = reel = null; g = new Game(0, save.rider); new Draw.Film(g); settle(); skyline(); release(); document.activeElement?.blur(); show('skip'); film(0); filmed = performance.now(); }
let filmed = 0; const mix = (a, b, k) => a + (b - a) * k;
const ACTS = {
  stitch: e => { react.stitch(e); shake = .12; }, done: e => { Draw.shout(e.x + 2.2, e.y, 'Finished!'); Draw.ring(e.x, e.y - 1.6, '#ffffff'); tone(1560, 1560, .5, 'triangle', .16); }, belt: () => { tone(90, 130, 1.1, 'sawtooth', .1); hiss(1, 500, .2); },
  hold: e => { Draw.shout(e.x, e.y, 'Hold still!'); tone(190, 133, .5, 'sawtooth', .16); }, nod: () => tone(300, 150, .7, 'sine', .16), leap: () => { tone(300, 760, .2, 'triangle', .28); hiss(.16, 1300, .2); },
  miss: e => { react.stitch(e); shake = .3; }, snap: e => react.fray(e), land: e => { tone(120, 48, .14, 'sine', .3); for (const s of [-1, 1]) Draw.spray('dust', e.x + s * .3, .05, 4, { v: 1, vx: s * 2, vy: .5, r: .09, life: .5, cols: [Draw.theme(g.L).stitch] }); },
  angry: e => { Draw.shout(e.x, e.y, 'Come back here!'); tone(210, 110, .6, 'sawtooth', .18); }, go: () => {},
};
function film(dt) {
  if (!$('turn').hidden) return; for (const e of g.scene.step(dt)) ACTS[e.type](e);
  if (g.scene.over) return premiere(true);
  Draw.tick(dt, g); shake = Math.max(0, shake - dt * 1.6); snap(true); const v = g.scene.view, side = v.k < 1 ? 1 - v.k : 0; cam.x = v.x + cam.x * v.k; cam.y = mix(v.y, cam.y, v.k); cam.z *= v.z; cam.ox = mix(W * .5, cam.ox, 1 - side); cam.oy = mix(H * .56, cam.oy, 1 - side);
}

// The scene is over: the run starts where it stopped, bench and all. Skipping cuts to the usual opening instead.
function premiere(on) {
  const scene = g.scene, was = { ...cam }; save.intro = 1; play(); if (!on) return;
  g.scene = scene; scene.g = g; Object.assign(cam, was); open = 1; spring = 3; tone(120, 48, .14, 'sine', .3); Draw.shout(.4, 3.1, 'Go!');
}
function play() {
  sore = g?.state === 'dead' && g.L.id === LEVELS[save.level].id ? Math.max(1, Math.round(g.parts.torso.getPosition().x)) : 0;
  if (g?.state === 'dead' && !Race.room && mode === 'play') bank();
  if (Race.room) { if (Race.room.running && !waiting()) { life++; again(); } return; }
  keep(); if (Update.swap()) return; // a newer version is out: the page reloads and starts this try there
  Update.look();
  if (!save.intro && !save.level && !calm) return intro();
  const id = LEVELS[save.level].id; save.tries[id] = (save.tries[id] || 0) + 1; keep(); mode = 'play'; load(); show('hud'); release(); labels(); document.activeElement?.blur(); }
function menu() { over = false; look = -1; bench = trying = asked = null; if (!Race.room) settleSave(); Sync.look(); show('menu'); mode = 'menu'; load(); drawMenu(); }
function title() { leaveRace(); show('title'); mode = 'title'; demo(); }
function resume() { mode = 'play'; show('hud'); }
let seen = 0, coinsTill = 0; // the coin count shows for a moment after each coin
function pause() {
  if (mode !== 'play' || (g.state !== 'play' && !Race.room)) return; mode = 'pause'; release();
  if (Race.room) return band('', 'Still racing', 'The race carries on without you while this is open.', 'Resume', 'P', resume, { quit: 'Leave race' });
  band('', 'Paused', `${g.got} of ${g.L.nButtons} coins, ${g.time.toFixed(1)} seconds.`, 'Resume', 'P', resume);
}

// Behind the title, recorded runs of Hem Lane play themselves. One letter is a fifth of a second of input.
const RUNS = [[1, 'ggggcggbgggggggggggggggbjjgjggggggcbdddjjggbbbbbcggxggggggggdddgggggxbbggjjjcjggdjbgggcjgggdbgjbgggjbbgggggggxggggddkggbcjbbbjggjggggggggggbxbbbggggggggggjgggjjjggjgjgjjjjddddggggjjggggjgjcjjgggbxgbgbjbbbggggggggkggjgcjbjjgjgggkgcjjgjggggdgdcjjjjgggj'], [0, 'egggjggkgggggbggbgjgggggggggggjdggggjdcgddjjjjggdgbbbbgbgggggcggggggggggdddggjggdggggxbkgggdjjjgggjcggggcggjgdgggbjggbbgebgggbggbebgbgegbdbbbbbgbbgggbgggbgbbkgbggebbcgggggbgbgdggggggggggggggdddddbggbggbggbbccccgbcggggbxgbbbbbgbgggggxgggbbbgbbbbggxbbjbbbbbbgbxxggjggggggggcggggdjjgggggggjkdddgdjggbgggbgkgdjjggjggcggbcbggggxgbgggdbgdggggjjjggggcgggggdgbjgggcjcjgggggggggggg']];
const PUSH = { g: ['go'], c: [], b: ['back'], j: ['go', 'jump'], d: ['go', 'duck'], x: ['go', 'dodge'], e: ['duck'], R: ['go', 'right'], L: ['go', 'left'], k: ['back', 'duck'] };
let run = -1, beat = 0;
function demo() { run = (run + 1) % RUNS.length; beat = 0; cue = reel = null; g = new Game(0, RUNS[run][0]); settle(); skyline(); }

// While the player decides what to do next, their run plays again behind the strip. After a crash the last few seconds come first, then the whole run.
let tape, cue = null, reel = null; // cue: a showing being got ready. reel: the one on screen.
const lost = () => !$('band').hidden && $('band').classList.contains('lose');
function rerun() {
  if (reel?.over && !cue) cue = new Replay.Reel(tape);
  const settled = performance.now() - bandAt > 900 && !(mode === 'play' && g.nabbed >= 0 && g.nabbed < Sim.GONE); // the real crash, or the claw, gets to finish smoothly first
  if (!cue?.wind(settled ? 10 : 4) || !settled) return;
  reel = cue; cue = null; g = reel.g; mode = 'replay'; settle(); $('replay').hidden = false;
}

let mainAct = null, bandAt = 0;
function band(kind, head, say, main, key, act, extra = {}) {
  const b = $('band'); b.className = kind; $('btitle').textContent = head; $('bsay').textContent = say; mainAct = act; bandAt = performance.now();
  $('bmain').firstElementChild.textContent = main; $('bmain').lastElementChild.textContent = key; $('bretry').hidden = kind === 'lose' || over; $('more').hidden = key !== 'P' && act !== resume; $('bhelp').hidden = !touch && !save.help && !lesson.plain && g.t <= 20; // no need to offer what is already on screen
  $('blevels').textContent = extra.quit || 'Levels'; $('blevels').hidden = extra.quit === '';
  const { at, far, marks } = extra; $('track').hidden = at === undefined; $('marks').hidden = !marks;
  if (at !== undefined) {
    const [u, i, n, s] = $('track').children, put = (e, p) => { e.style.left = p + '%'; e.style.transform = `translateX(-${p}%)`; };
    u.style.width = at + '%'; i.style.left = Math.max(at, far) + '%'; n.textContent = at + '%'; put(n, at); s.textContent = at > far ? 'Furthest yet' : `Furthest ${far}%`; put(s, Math.max(at, far));
  }
  if (marks) $('marks').innerHTML = marks.map(([ok, t]) => `<li class="${ok ? 'yes' : ''}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"/><path d="${ok ? 'M7.5 12.5l3 3 6-7' : 'M9 9l6 6M15 9l-6 6'}"/></svg>${t}</li>`).join('');
  show('band');
}
// The strip for a win that isn't one. It takes no clicks and the run goes on underneath.
let sham = false;
function hoax(on) {
  if (on === sham) return; sham = on; const b = $('band'); if (!on) { if (b.classList.contains('hoax')) b.hidden = true; return; }
  b.className = 'win hoax'; $('btitle').textContent = 'You made it'; $('bsay').textContent = `${g.time.toFixed(1)} seconds. Your best yet.`; $('bmain').firstElementChild.textContent = 'Next level'; $('bmain').lastElementChild.textContent = touch ? '' : 'Enter';
  for (const k of ['bretry', 'more', 'track', 'marks']) $(k).hidden = true; $('blevels').textContent = 'Levels'; $('blevels').hidden = false; b.hidden = false;
}
// A finished run, and writing it down as beating the level. shut: the next level was still locked, so this run opened it.
const finished = () => ({ all: g.got === g.L.nButtons, whole: g.limbs() === 4, t: g.time });
function chalk(i, { all, whole, t }) {
  const id = LEVELS[i].id, old = best(i) || {}, record = !old.t || t < old.t, shut = LEVELS[i + 1] && !openTo(i + 1);
  const was = { ...save.best }; save.best[timed(i)] = { t: Math.min(t, old.t || 1e9), all: all || !!old.all, whole: whole || !!old.whole }; save.far[id] = 100; const had = Shop.marks(was, LEVELS[i].key), now = Shop.marks(save.best, LEVELS[i].key), fresh = now.map((m, n) => m && !had[n]); Sync.count(save); earned += fresh.filter(Boolean).length * Shop.MEDAL; keep(); // Sync.count pays out for marks
  return { all, whole, t, old, record, shut, fresh };
}
const FATE = { press: 'Pressed flat', slam: 'Pressed flat', curtain: 'Pinned', pins: 'Pinned', bolt: 'Shot down', cutter: 'Cut to pieces', shears: 'Snipped', needle: 'Needled', fell: 'Dropped a stitch', chased: 'Chewed up', dye: 'Dissolved', drip: 'Dissolved', spool: 'Flattened', stitcher: 'Finished for good', guard: 'Sent back to the factory', watch: 'Sent back to the factory', stamp: 'Rejected', sealer: 'Vacuum packed', chief: 'Perfected', castoff: 'Used for parts', shredder: 'Shredded', swat: 'Took the bait' };
// What this try earned, and whether that is enough for a new rider
function purse() {
  const next = RIDERS.find((r, i) => !mineToRide(i) && r.cost <= save.coins), lost = g.state === 'dead' && bag.worth ? ` ${many(inBag(), 'coin', 'coins')} lost with you.` : '';
  return (earned ? ` You ${g.state === 'won' ? 'earned' : 'banked'} ${many(earned, 'coin', 'coins')}${next ? `, enough to unlock ${next.name}` : ''}.` : '') + lost;
}
function finish() {
  if (Race.room && g.state === 'dead') return play();
  if (tape.ok && !Race.room) cue = new Replay.Reel(tape, g.state === 'dead' ? 5 : 0);
  const id = g.L.id;
  if (g.state === 'dead') {
    const { at, far } = bank();
    return band('lose', (g.killer === 'chased' && g.chaser?.u.who === 'elder' ? 'Taken for spares' : FATE[g.killer]) || (g.why === 'head' ? 'Lost your head' : 'Burst at the seams'), (q => q[(tries() - 1) % q.length])(g.why === 'caught' ? BACK : OWN[fooled()] || (g.killer === 'chased' ? CHASED : JEERS)) + purse(), 'Try again', touch ? '' : 'Space', play, { at, far });
  }
  if (Race.room) return; // a race win is saved when the race ends
  const i = save.level, { all, whole, t, old, record, shut, fresh } = chalk(i, finished()), d = ghost && Math.round((t - ghost.t) * 10) / 10, first = !Best.has(timed(i)); Best.keep(timed(i), pen, g.R.id, g.wear);
  const chase = first ? Best.has(timed(i)) ? ' Next time, race your own ghost.' : '' : !ghost ? '' : !d ? ' Dead even with your ghost.' : ` ${Math.abs(d).toFixed(1)} ${d < 0 ? 'ahead of' : 'behind'} your ghost.`;
  const n = LEVELS[i + 1] && openTo(i + 1) ? i + 1 : LEVELS.findIndex((l, j) => openTo(j) && !best(j));
  band('win', g.L.cheer || g.attached ? g.L.cheer || 'You made it' : 'Flopped over the line', `${t.toFixed(1)} seconds${record ? '. Your best yet.' : `. Your best is ${old.t.toFixed(1)}.`}${chase}${purse()}${shut ? ` Level ${i + 2} is open.` : ''}`, n >= 0 ? 'Next level' : 'All done', touch ? '' : 'Enter', n >= 0 ? () => { save.level = n; play(); } : title,
    { marks: [[true, 'Got away'], [all, `${g.got} of ${g.L.nButtons} coins`], [whole, whole ? 'In one piece' : `${g.limbs()} of 4 limbs`]].map(([ok, s], n) => [ok, fresh[n] ? `${s} +${Shop.MEDAL}` : s]) });
}

/* ---------- Races ---------- */
let life = 1, bestAt = 0, over = false, told = null, lastBeep = 0; // told: how the player's own finish went, once they cross the line
const mine = () => Race.room && Race.PLAYERS[Race.room.me], called = id => id === Race.room.me ? 'You' : Race.PLAYERS[id].name;
const jsay = s => { $('jsay').textContent = s; }, joining = on => { for (const b of ['jhost', 'jcode']) $(b).disabled = on; $('jform').querySelector('button').disabled = on; };
function again() { mode = 'play'; load(); show('hud'); release(); labels(); document.activeElement?.blur(); }
function openJoin(say = '') { if (mode !== 'title') title(); show('title', 'join'); joining(false); jsay(say); }
function leaveRace() { Race.leave(); over = false; $('count').hidden = true; if (/^#race=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); }
function join(code) { $('jcode').value = code; joining(true); jsay('Joining the race\u2026'); Race.join(code, save.rider, outfit(save.rider)); }
Race.on.room = () => {
  if (Race.room.level !== save.level) { save.level = Race.room.level; if (mode === 'menu') load(); }
  if (mode === 'title') menu(); else if (mode === 'menu') drawMenu();
};
Race.on.start = () => { look = -1; bench = trying = null; save.level = Race.room.level; life = 1; bestAt = 0; over = false; told = null; lastBeep = 0; $('way').querySelectorAll('b').forEach(b => b.remove()); wake(); again(); };
Race.on.end = ({ winner, why, best }) => {
  release(); $('count').hidden = true; mode = 'pause'; over = true;
  const won = winner === Race.room.me, rows = best.sort((a, b) => (b.id === winner) - (a.id === winner) || b.at - a.at).map(b => `${called(b.id)} ${b.at}%`).join(', ');
  const opened = won && why === 'line' && told && chalk(Race.room.level, told).shut ? ` Level ${Race.room.level + 2} is open.` : ''; // winning a race beats the level
  const say = { line: 'First over the line.', time: winner < 0 ? 'Time is up and nobody is ahead.' : 'Time is up, so whoever got furthest wins.', left: 'Everyone else left.' }[why] || '';
  const head = winner < 0 ? (why === 'left' ? 'Race over' : 'Dead heat') : won ? 'You win' : `${Race.PLAYERS[winner].name} wins`, boss = Race.room.host;
  if (won) [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .22, 'square', .12, i * .11)); else tone(400, 160, .5, 'triangle', .2);
  band(won ? 'win' : '', head, `${say} ${rows}.${opened}${boss ? '' : ' Blue can start the next one.'}`, boss && Race.room.players.length > 1 ? 'Race again' : 'Back to the lobby', touch ? '' : 'Enter', () => boss && Race.room.players.length > 1 ? Race.start() : menu(), { quit: boss && Race.room.players.length > 1 ? 'Lobby' : '' });
  bandAt = performance.now() + 700; // so a held jump doesn't skip the result
};
Race.on.gone = say => openJoin(say);
$('race').onclick = () => { wake(); openJoin(); };
$('jback').onclick = () => { title(); $('race').focus({ preventScroll: true }); };
$('jhost').onclick = () => { wake(); joining(true); jsay('Opening a race\u2026'); Race.host(save.rider, save.level, outfit(save.rider)); };
$('jform').onsubmit = e => { e.preventDefault(); wake(); join(Race.cleanCode($('jcode').value)); };
$('share').onclick = async () => {
  const url = location.href.split(/[?#]/)[0] + '#race=' + Race.room.code, b = $('share'), say = s => { b.textContent = s; setTimeout(() => { b.textContent = touch ? 'Send link' : 'Copy link'; }, 1800); };
  if (touch && navigator.share) { try { await navigator.share({ title: 'Loose Stitches', text: 'Race me!', url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); say('Copied'); } catch { say('Use the code'); }
};
function lobby() {
  const r = Race.room; $('room').hidden = !r; $('mhead').textContent = r ? 'Leave race' : 'Main menu'; $('play').disabled = false; $('play').textContent = 'Start'; if (!r) return;
  $('code').textContent = r.code; if ($('share').textContent !== 'Copied') $('share').textContent = touch ? 'Send link' : 'Copy link';
  $('players').innerHTML = r.players.map(p => `<li><i style="background:${Race.PLAYERS[p.id].col}"></i>${Race.PLAYERS[p.id].name}<span>${p.id === r.me ? 'you, ' : ''}${RIDERS[p.rider].name}${p.wins ? `, ${p.wins} won` : ''}</span></li>`).join('');
  const wait = r.racing ? 'You\'re in the next race' : r.players.length < 2 ? 'Waiting for another player' : r.host ? '' : 'Waiting for Blue to start';
  $('play').disabled = !!wait; $('play').textContent = wait || 'Start race'; if (!r.host) document.querySelectorAll('#levels button').forEach(b => { b.disabled = true; });
}
function raceTick() {
  const r = Race.room; for (const o of Race.ghosts) o.tick(g.L.finish);
  if (!r?.running) return;
  const left = (r.go - performance.now()) / 1000, n = Math.ceil(left);
  if (n > 0 && n < 4 && n !== lastBeep) { lastBeep = n; tone(440, 440, .15, 'square', .12); } if (n <= 0 && lastBeep !== -1) { lastBeep = -1; tone(880, 880, .35, 'square', .14); }
  $('count').hidden = left < -.8; $('count').textContent = n > 3 ? '' : n > 0 ? n : 'Go!';
  if (g.state !== 'dead') bestAt = Math.max(bestAt, g.state === 'won' ? 100 : Math.min(99, Math.max(0, Math.floor(g.parts.torso.getPosition().x / g.L.finish * 100))));
  if (g.state === 'won' && !told) { told = finished(); Race.won((performance.now() - r.go) / 1000); }
  Race.pose(g, life, bestAt);
}

/* ---------- The same progress on every device ---------- */
let found = null, asking = false; // found: a code that was looked up and is waiting for a yes
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const LATE = 'Couldn\u2019t reach the sync service. Check your internet and try again.';
function devices(note = '') {
  const code = Sync.code, f = found; $('stitle').textContent = f ? 'Found it' : code ? 'Your sync code' : 'Same progress on every device';
  $('ssay').textContent = f ? `That code has ${many(f.beaten, 'level', 'levels')} beaten and ${many(f.coins, 'coin', 'coins')}. Combining keeps everything from there and from this device, and can\u2019t be undone.${code ? ' This device then stops using its old code.' : ''}`
    : code ? 'Enter this code on your other devices. Keep it to yourself: anyone who has it can change your progress.' : 'Get a code here, then enter it on your other devices. No account needed.';
  $('smine').hidden = !code || !!f; $('scode').textContent = Sync.pretty(code); $('slink').textContent = touch && navigator.share ? 'Send link' : 'Copy link';
  $('smain').hidden = !!code && !f; $('smain').textContent = f ? 'Combine' : 'Get my code'; $('senter').hidden = !!code || !!f; $('soff').hidden = !code || !!f;
  $('sstat').textContent = note || (code && !f ? { ok: 'Up to date.', busy: 'Matching\u2026', late: 'Couldn\u2019t reach the sync service. The game keeps trying, and your progress is safe here.', gone: 'This code no longer works. Stop here, then get a new one.' }[Sync.state] || '' : '');
  for (const b of $('sync').querySelectorAll('button,input')) b.disabled = asking && b.id !== 'sback';
}
function openDevices(note) { if (mode !== 'title') title(); show('title', 'sync'); devices(note); }
async function wait(note, job) { asking = true; devices(note); try { return await job; } finally { asking = false; } }
async function find(code) {
  code = Sync.clean(code); found = null; if (code.length !== Sync.LONG) return devices(`A code has ${Sync.LONG} letters and numbers.`);
  if (code === Sync.code) return devices(); const f = await wait('Looking for your progress\u2026', Sync.find(code));
  if (f.status === 200) found = { ...f, code }; devices(f.status === 200 ? '' : f.status === 404 ? 'No progress has that code. Check it on your other device.' : LATE);
}
const furthest = () => { save.level = LEVELS.findLastIndex((l, i) => openTo(i)); keep(); };
$('devices').hidden = !Sync.on; $('devices').onclick = () => { wake(); found = null; $('sin').value = ''; openDevices(); };
$('sback').onclick = () => { if (found) { found = null; return devices(); } title(); $('devices').focus({ preventScroll: true }); };
$('sform').onsubmit = e => { e.preventDefault(); $('sin').blur(); find($('sin').value); };
$('smain').onclick = async () => {
  if (found) { const f = found; found = null; await wait('Combining\u2026', Sync.join(f.code, f)); furthest(); return devices(); }
  const s = await wait('Making your code\u2026', Sync.create()); devices(s === 200 ? '' : s === 429 ? 'Too many new codes today. Please try again tomorrow.' : LATE);
};
$('soff').onclick = () => { Sync.stop(); devices('Stopped. Your progress stays on this device.'); };
$('slink').onclick = async () => {
  const url = location.href.split(/[?#]/)[0] + '#sync=' + Sync.code;
  if (touch && navigator.share) { try { await navigator.share({ title: 'Loose Stitches', url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); devices('Copied. Open the link on your other device.'); } catch { devices('Couldn\u2019t copy. Type the code on your other device instead.'); }
};

/* ---------- Menu ---------- */
function drawMenu() {
  const at = look >= 0 ? look : save.rider;
  const coins = Math.max(0, save.coins); $('purse').lastElementChild.textContent = coins; $('purse').setAttribute('aria-label', `${coins} coins`); // below 0 only if two devices bought different riders with the same coins
  $('riders').innerHTML = RIDERS.map((r, i) => { const own = mineToRide(i); return `<button data-r="${i}" class="${own ? '' : 'shut'}" aria-label="${r.name}${own ? '' : `, ${r.cost} coins`}" aria-pressed="${i === at}"><canvas width="140" height="140"></canvas>${own ? '' : `<small><i class="coin"></i>${r.cost}</small>`}</button>`; }).join('');
  document.querySelectorAll('#riders canvas').forEach((e, i) => Draw.face(e, RIDERS[i].id, outfit(i)));
  $('levels').innerHTML = LEVELS.map((l, i) => { const open = opened(i), { sky, edge, soil } = Draw.theme(l); return `<button data-l="${i}" class="${open ? '' : 'shut'}" aria-label="Level ${i + 1}${open ? '' : ', locked'}" aria-pressed="${i === (peeking() ? asked : save.level)}" style="background:linear-gradient(${sky[0]},${sky[2]} 66%,${edge} 66% 74%,${soil[0]} 74%)">${open ? i + 1 : LOCK}</button>`; }).join('');
  const box = $('levels'), it = box.querySelector('[aria-pressed=true]'); if (it) box.scrollTop = it.offsetTop - box.offsetTop - (box.clientHeight - it.offsetHeight) / 2; // long lists scroll, with the chosen level in view
  about(); lobby(); if (bench) return drawBench(); $('shop').hidden = true; for (const k of ['riders', 'levels']) $(k).hidden = false; $('bench').hidden = false;
  if (look >= 0) { const r = RIDERS[look], short = r.cost - save.coins; $('play').disabled = short > 0; $('play').textContent = short > 0 ? `${r.name} needs ${short} more ${short === 1 ? 'coin' : 'coins'}` : `Unlock ${r.name} for ${r.cost} coins`; }
  else if (peeking()) { $('play').disabled = true; $('play').textContent = 'Locked'; }
}
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
let asked = null; // what was clicked last: a level's number, 'rider', or nothing yet
const opened = i => openTo(i) || Race.room?.level === i, peeking = () => typeof asked === 'number' && !opened(asked);
function about() {
  const [head, text] = $('about').children, r = RIDERS[look >= 0 ? look : save.rider], tell = (a, b) => { head.textContent = a; text.textContent = b; };
  if (asked === 'rider') return tell(r.name, `${r.special}. ${r.tip}`);
  if (asked === null) return tell(`Level ${save.level + 1}`, `Playing as ${r.name}. ${touch ? 'Tap' : 'Click'} a level or a toy to see more.`);
  if (peeking()) return tell(`Level ${asked + 1} is locked`, `Beat level ${asked} to open it.`);
  const l = LEVELS[save.level], b = best(save.level), n = save.tries[l.id] || 0, count = `${n} ${n === 1 ? 'try' : 'tries'}`;
  tell(l.name, `${l.blurb}. ${b ? `${b.all && b.whole ? 'Perfect' : 'Beaten'}${b.t ? ` in ${b.t.toFixed(1)} seconds` : ''}${n ? `, ${count}` : ''}.` : n ? `Not beaten yet after ${count}.` : 'Not tried yet.'}${save.signs[seamKey(save.level)] ? ' Loose seam found.' : ''}`);
}
$('riders').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.r; asked = 'rider';
  if (mineToRide(i)) { look = -1; save.rider = i; keep(); } else look = i;
  load(); drawMenu(); if (look < 0) Race.rider(i, outfit(i)); wake(); tone(400, 600, .1, 'triangle', .2); $('riders').children[i].focus({ preventScroll: true });
};
// The workshop: outfits for looks and small steps up for a toy's power. It takes the place of the toys and levels in the menu, and the toy beside it tries things on.
const TABS = [['hat', 'Hats'], ['cloth', 'Fabrics'], ['thread', 'Threads'], ['power', 'Power']];
function openBench(tab) {
  bench = tab; const w = outfit(save.rider); trying = null; pickup = !tab ? null : tab === 'power' ? Math.min(2, steps(save.rider) + 1) : w[tab] || ''; look = -1; asked = null; load(); drawMenu();
}
const stepName = n => `${RIDERS[save.rider].name}: ${RIDERS[save.rider].special.toLowerCase()}, step ${n}`;
function drawBench() {
  const i = save.rider, r = RIDERS[i], power = bench === 'power', w = outfit(i), list = power ? [1, 2] : ['', ...Shop.SLOTS[bench].map(o => o.id)], price = q => `<small><i class="coin"></i>${q}</small>`;
  for (const k of ['riders', 'levels', 'room']) $(k).hidden = true; $('shop').hidden = false; $('bench').hidden = true; $('mhead').textContent = 'Back';
  $('tabs').innerHTML = TABS.map(([k, s]) => `<button data-t="${k}" aria-pressed="${k === bench}">${s}</button>`).join('');
  $('goods').innerHTML = list.map(q => { const o = power ? { name: stepName(q), cost: Shop.STEPS[q - 1] } : q ? Shop.find(bench, q) : { name: 'As made' }, own = power ? steps(i) >= q : !q || peek || has(`${bench}-${q}`), on = power ? own : (w[bench] || '') === q; return `<button data-g="${q}" class="${own ? '' : 'shut'}" aria-label="${o.name}${own ? on ? ', on' : '' : `, ${o.cost} coins`}" aria-pressed="${q === pickup}">${power ? `<b>+${q}</b>` : q ? '<canvas width="140" height="140"></canvas>' : '<span>As made</span>'}${own ? on ? '<small class="on">On</small>' : '' : price(o.cost)}</button>`; }).join('');
  if (!power) $('goods').querySelectorAll('canvas').forEach((e, n) => { const o = Shop.SLOTS[bench][n]; bench === 'hat' ? Draw.face(e, r.id, { ...w, hat: o.id }) : Draw.swatch(e, bench, o); });
  const [head, text] = $('about').children, B = Shop.boosted(r, pickup), secs = n => `${+n.toFixed(1)}`;
  if (power) { head.textContent = stepName(pickup); text.textContent = `${r.power === 'armour' ? 'Mends' : 'Recharges'} in ${secs(B.back)} seconds instead of ${secs(r.back)}${r.last ? `, and lasts ${Math.round(Shop.LONG * pickup * 100)}% longer` : ''}. Doesn't count in races.`; }
  else { const o = pickup && Shop.find(bench, pickup); head.textContent = o ? o.name : 'As made'; text.textContent = o ? `Only for looks. Any toy can wear it.` : `${r.name}, just as ${r.name} got away.`; }
  const b = goods(), short = b ? b.cost - save.coins : 0; $('play').disabled = !!b && (short > 0 || b.wait); $('play').textContent = !b ? 'Done' : b.wait ? 'Get step 1 first' : short > 0 ? `Needs ${many(short, 'more coin', 'more coins')}` : `Buy for ${b.cost} coins`;
}
// What the big button would buy, or nothing if what is picked is already paid for
function goods() {
  if (bench === 'power') return steps(save.rider) >= pickup ? null : { id: `${RIDERS[save.rider].id}-${pickup}`, cost: Shop.STEPS[pickup - 1], wait: pickup > steps(save.rider) + 1 };
  return !pickup || peek || has(`${bench}-${pickup}`) ? null : { id: `${bench}-${pickup}`, cost: Shop.find(bench, pickup).cost };
}
const party = () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .2, 'triangle', .2, i * .08)); const p = g.ch.getPosition(); Draw.spray('scrap', p.x, p.y + 2.4, 40, { v: 5, vy: 3, r: .1, life: 2.4, cols: SCRAPS }); };
function spend(id, cost) { Sync.count(save); save.coins -= cost; save.paid[id] = cost; }
function putOn() { if (bench === 'power') return; const id = RIDERS[save.rider].id; save.wear[id] = { ...save.wear[id], [bench]: pickup }; trying = null; keep(); Race.rider(save.rider, outfit(save.rider)); }
function shopFor() {
  const b = goods(); if (!b) return openBench(null); if (b.wait || save.coins < b.cost) return;
  spend(b.id, b.cost); save.bought.push(b.id); putOn(); if (bench === 'power' && pickup < 2) pickup++; keep(); load(); drawMenu(); party();
}
$('bench').onclick = () => { openBench('hat'); $('tabs').firstElementChild.focus({ preventScroll: true }); };
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { openBench(b.dataset.t); $('tabs').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); } };
$('goods').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; pickup = bench === 'power' ? +b.dataset.g : b.dataset.g;
  if (bench !== 'power') { trying = { [bench]: pickup }; if (!goods()) putOn(); } load(); drawMenu(); wake(); tone(400, 600, .1, 'triangle', .2); $('goods').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
};
function buy() {
  const r = RIDERS[look]; if (mineToRide(look) || save.coins < r.cost) return;
  spend(r.id, r.cost); save.owned.push(r.id); save.rider = look; look = -1; keep(); load(); drawMenu(); Race.rider(save.rider, outfit(save.rider));
  party();
}
$('levels').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; const i = asked = +b.dataset.l; look = -1;
  if (opened(i)) { save.level = i; keep(); Race.level(i); }
  load(); drawMenu(); wake(); tone(...(opened(i) ? [500, 700] : [220, 160]), .1, 'triangle', .2); $('levels').children[i].focus({ preventScroll: true });
};
$('play').onclick = () => { if ($('play').disabled) return; wake(); if (bench) return shopFor(); if (look >= 0) return buy(); landscape(); Race.room ? Race.start() : play(); };
$('bmain').onclick = () => mainAct?.(); $('bretry').onclick = play; $('blevels').onclick = () => Race.room && !over ? title() : menu();
$('start').onclick = () => { wake(); landscape(); menu(); }; $('back').onclick = () => bench ? openBench(null) : title();
$('howto').onclick = () => { show('title', 'how'); $('howok').focus({ preventScroll: true }); }; $('watch').onclick = () => { wake(); landscape(); intro(); }; $('skip').onclick = () => cut(); $('howok').onclick = () => { show('title'); $('start').focus({ preventScroll: true }); };
$('pause').onclick = () => mode === 'pause' ? resume() : pause();
$('bhelp').onclick = help;
$('stuck').onclick = () => { play(); $('stuck').blur(); };
$('bsound').onclick = () => { save.mute = !save.mute; keep(); wake(); if (out) out.gain.value = save.mute ? 0 : 1.5; labels(); };
$('bghost').onclick = () => { save.ghost = !save.ghost; keep(); summon(); ghost?.follow(g, 0, acc); labels(); };
$('bmusic').onclick = () => { save.music = !save.music; keep(); wake(); labels(); };
addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && !b.disabled && !b.closest('#riders,#levels,#goods,#pad')) { wake(); tone(420, 560, .07, 'triangle', .16); } });
function labels() {
  document.body.classList.toggle('touch', touch); $('pad').hidden = !touch; $('bmusic').textContent = save.music ? 'Music off' : 'Music on'; $('bghost').textContent = save.ghost ? 'Ghost off' : 'Ghost on'; $('bghost').hidden = !!Race.room || !Best.has(timed(save.level)); $('bsound').textContent = save.mute ? 'Sound on' : 'Sound off';
  $('bhelp').firstElementChild.textContent = save.help ? 'Hide controls' : 'Show controls'; $('dname').textContent = g.R.power === 'soap' ? 'Duck, on the run for soap slide' : 'Duck'; $('pname').textContent = g.R.power === 'armour' || g.R.power === 'soap' ? 'Jump' : g.R.last ? `Jump, hold for ${g.R.special.toLowerCase()}` : `Jump, again for ${g.R.special.toLowerCase()}`;
}

/* ---------- Controls ---------- */
const MAP = { ArrowRight: 'go', KeyD: 'go', ArrowLeft: 'back', KeyA: 'back', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyC: 'dodge', KeyQ: 'dodge', KeyE: 'dodge', ArrowDown: 'duck', KeyS: 'duck', ShiftLeft: 'dodge', ShiftRight: 'dodge', KeyX: 'dodge' };
const waiting = () => Race.room?.running && performance.now() < Race.room.go;
const held = {}, down = new Set(), fingers = new Map(), taps = new Set(); let latest = '', facing = ''; // taps: presses too quick to span a physics step still count. latest: whichever of jump and duck was pressed last wins
const pressed = k => { taps.add(k); learn(k); if (k === 'jump' || k === 'duck') latest = k; if (k === 'go' || k === 'back') facing = k; };
function release() { down.clear(); for (const k in held) held[k] = 0; fingers.clear(); taps.clear(); paint(); }
function paint() { document.querySelectorAll('#pad button').forEach(b => b.classList.toggle('on', [...fingers.values()].includes(b.dataset.k))); }
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.tagName === 'INPUT') { if (e.code === 'Escape') $('jback').click(); return; }
  const plain = e.target.tagName !== 'BUTTON' && !e.repeat, yes = plain && (e.code === 'Enter' || e.code === 'Space');
  if (mode === 'title') { if (!$('sync').hidden) { if (e.code === 'Escape') $('sback').click(); } else if (!$('join').hidden) { if (e.code === 'Escape') $('jback').click(); } else if (!$('how').hidden) { if (e.code === 'Escape') $('howok').click(); } else if (yes) { e.preventDefault(); $('start').click(); } return; }
  if (mode === 'menu') { if (e.code === 'Escape') bench ? openBench(null) : title(); else if (yes) { e.preventDefault(); $('play').click(); } return; }
  if (mode === 'intro') { if (!e.repeat && e.code !== 'Tab') { e.preventDefault(); cut(); } return; }
  if (e.code === 'KeyR') return play();
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); return over ? undefined : mode === 'pause' ? resume() : pause(); }
  if (e.code === 'KeyH' && !e.repeat) return help();
  if (!$('band').hidden && !sham) { if (yes || (plain && lost() && MAP[e.code] === 'jump')) { e.preventDefault(); if (performance.now() - bandAt > 250) mainAct?.(); } return; }
  const k = MAP[e.code]; if (skip() && (yes || plain && k === 'jump')) { e.preventDefault(); return play(); }
  if (!k) return; e.preventDefault(); wake();
  if (touch) { touch = false; labels(); size(); }
  if (e.repeat) return; down.add(e.code); held[k] = 1; pressed(k);
});
addEventListener('keyup', e => { const k = MAP[e.code]; down.delete(e.code); if (k) held[k] = [...down].some(c => MAP[c] === k) ? 1 : 0; }); // letting go of D while Right is still held keeps going
// The touch button nearest to a finger, within a thumb's width of it, so the buttons can be small and still easy to hit
function under(e) {
  if (!touch || mode !== 'play' || $('hud').hidden || !$('turn').hidden) return; let best = 44, k;
  for (const b of $('pad').querySelectorAll('button')) { const r = b.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (d < best) { best = d; k = b.dataset.k; } }
  return k;
}
const cut = () => { if (mode === 'intro' && performance.now() - filmed > 350) premiere(false); };
addEventListener('pointerdown', e => {
  if (mode === 'intro') { wake(); if (e.pointerType === 'touch') touch = true; return $('turn').hidden ? cut() : undefined; }
  wake(); if (e.pointerType === 'touch' && !touch) { touch = true; labels(); size(); }
  if (lost() && e.target === cv && performance.now() - bandAt > 250) { e.preventDefault(); return play(); }
  const k = e.target === cv || e.target.closest?.('#pad') ? under(e) : ''; if (skip() && (k === 'jump' || !k && e.target === cv)) { e.preventDefault(); return play(); }
  if (!k) return; e.preventDefault(); try { e.target.releasePointerCapture(e.pointerId); } catch {}
  fingers.set(e.pointerId, k); pressed(k); paint();
});
addEventListener('pointermove', e => { if (!fingers.has(e.pointerId)) return; const k = under(e); if (k && k !== fingers.get(e.pointerId)) { fingers.set(e.pointerId, k); pressed(k); paint(); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (n === 'pointerup') wake(); if (fingers.delete(e.pointerId)) paint(); });
addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
for (const e of [cv, $('pad')]) e.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
const away = () => { release(); if (!Race.room) pause(); if (rollG) rollG.gain.value = 0; };
addEventListener('blur', away); document.addEventListener('visibilitychange', () => { if (document.hidden) { away(); Sync.leave(); } else { Update.look(); Sync.look(); } });

const SIGNS = {
  jump: () => [touch ? 'Tap \u2191 to jump' : 'Space to jump', 'Hold to go higher'],
  duck: () => [touch ? 'Hold \u2193 to duck' : 'Hold Down or S to duck', 'under hot presses'],
  dodge: () => [touch ? 'Tap Dodge to slip' : 'C or Q to slip', 'through the pins'],
  spring: () => ['Bounce for the high road,', 'or jump over the spring'],
  wind: () => ['The wind here pushes.', 'Green gusts lift you.'],
  slick: () => ['Satin is slippery.', 'Slow down early.'],
  watch: () => ['Guards put stray toys back.', 'Go past while their light is off you'],
  loom: () => ['These pins come and go.', 'Wait for the beat, or dodge'],
  dark: () => ['Red glints mean trouble.', 'You choose which kind.'],
  rope: () => ['Hold jump to reach a loose thread.', 'Jump again to let go'],
  blower: () => ['Blowers make you float.', 'Duck to come down.'],
  pulse: () => ['These blowers stop and start.', 'Listen for the puff, then go'],
  chief: () => ['In the light, a Chief Toy plays finished.', 'You get sent back. Dodge or hide'],
  stitcher: () => ['The Stitcher aims ahead of you.', 'Change speed, or dodge.'],
  inspector: () => ['The Inspector rejects', 'anything that moves fast.'],
  guard: () => [touch ? 'Hold \u2193 behind a crate' : 'Duck behind a crate', 'until the light has passed'],
  sealer: () => ['Pull its three plugs.', 'Dodge the plate.'],
  return: () => ['The others are still in there.', 'Go and get them'],
  castoff: () => ['The Older Toys grab what stays in the dark.', 'Lamps keep them off, for a moment'],
  bait: () => ['A Chief followed you in.', 'It has old friends down here'],
  belt: () => ['Belts pull.', 'Mind the teeth'],
  bins: () => ['Slow down beside a bin to free it.', 'Free all three'],
  head: () => ['Gates only open while', 'the light holds the Head Chief'],
  key: () => ['Grab the gold key up high', 'to open the gate ahead'],
};

/* ---------- Camera and loop ---------- */
// Phones play in landscape only. Held upright they are asked to turn; if the screen is locked upright, the whole page is drawn on its side instead.
// Typing a race code goes back to upright, because the phone's keyboard does.
function size() {
  W = innerWidth; H = innerHeight; const upright = touch && Math.min(W, H) < 600 && H > W && !typing, side = upright && !!save.side, s = document.body.style;
  $('turn').hidden = !upright || side; if (upright && !side) pause();
  document.body.classList.toggle('side', side); if (side) [W, H] = [H, W];
  s.width = side ? W + 'px' : ''; s.height = side ? H + 'px' : ''; s.transform = side ? `translateX(${H}px) rotate(90deg)` : '';
  sharpen();
}
// How finely the game is drawn. A screen that can't keep up gets slightly fewer pixels, because smooth matters more than sharp here. If that doesn't help, the pixels come back and it leaves it at that.
const FINE = [1, .8, .65], pace = { level: 0, safe: 0, gaps: [], was: 0, wait: 60, trying: false, settled: false };
function sharpen() { const full = Math.min(devicePixelRatio || 1, 2); dpr = Math.max(Math.min(full, 1), full * FINE[pace.level]); cv.width = W * dpr; cv.height = H * dpr; }
function keepUp(gap) { // gap: milliseconds since the last frame
  if (pace.settled || mode !== 'play' && mode !== 'title') return; if (gap > 250 || document.hidden) { pace.gaps = []; pace.wait = 30; return; } if (pace.wait-- > 0) return; // loading and coming back to the page are always bumpy
  pace.gaps.push(gap); if (pace.gaps.length < 150) return; const q = pace.gaps.sort((a, b) => a - b); pace.gaps = [];
  const beat = Math.max(7, q[15]), late = q.filter(v => v > beat * 1.4).length / q.length, mean = q.reduce((a, b) => a + b) / q.length; // beat: how often this screen can show a frame when all goes well
  if (pace.trying) { // was it worth it?
    if (mean < pace.was * .94) { pace.trying = false; pace.safe = pace.level; }
    else { if (pace.level < FINE.length - 1) pace.level++; else { pace.level = pace.safe; pace.settled = true; } pace.wait = 20; return sharpen(); }
  }
  if (late < .15 && beat < 22 || pace.level === FINE.length - 1) return; pace.was = mean; pace.trying = true; pace.level++; pace.wait = 20; sharpen(); // a steady 30 a second may be the screen's own choice or a struggle, so that is tried too
}
// Android can fill the screen and hold it in landscape. iPhones can't, so there this does nothing.
async function landscape() { if (!touch || Math.min(innerWidth, innerHeight) >= 600 || !screen.orientation?.lock) return; try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch {} }
$('wont').onclick = async () => { await landscape(); if (innerHeight > innerWidth) { save.side = true; keep(); } size(); snap(true); };
$('jcode').onfocus = $('sin').onfocus = () => { typing = true; size(); snap(true); };
addEventListener('resize', () => { size(); snap(true); });
function snap(now, dt = 0) {
  let v; const b = g.state === 'dead' && g.why === 'head' ? g.parts.torso : g.attached ? g.ch : g.parts.torso, q0 = b.getPosition(), a = Math.min(1, acc / DT), p = { x: b.px + (q0.x - b.px) * a, y: b.py + (q0.y - b.py) * a }, tall = H > W, caught = g.nabbed >= 0; v = b.getLinearVelocity(); if (caught) { Object.assign(p, g.spot); v = { x: 0, y: 0, length: () => 0 }; } // the claw leaves, the camera stays
  let x, y, z, ox, oy;
  if (mode === 'menu') { z = tall ? Math.min(W / 5.4, Math.max(26, $('menu').querySelector('.sheet').getBoundingClientRect().top / 3.4)) : Math.min(W / 8.5, H / 5); x = p.x + .1; y = p.y + .4; ox = tall ? W * .5 : W * .73; oy = tall ? Math.max(120, ($('menu').querySelector('.sheet').getBoundingClientRect().top) * .5 + z * .7) : H * .62; }
  else { z = Math.max(Math.min(W / 18, H / 9.5), Math.min(W, H) / 13.5); z *= 1 - Math.min(.16, Math.max(0, v.length() - 8) * .02); x = p.x + Math.max(-2, Math.min(3, v.x * .22)); y = p.y + Math.max(-2.2, Math.min(.6, v.y * .13)); if (g.state === 'dead' && !caught && !calm) z *= 1.12; if (g.state === 'won') x = Math.min(x, g.L.finish + 2); ox = W * (tall ? .28 : .36); oy = H * (mode === 'title' ? (tall ? .8 : .84) : !$('band').hidden ? Math.min(tall ? .4 : .46, ($('band').offsetTop - z * 1.1) / H) : tall ? .5 : touch ? .64 : .6); if (mode === 'title') ox = W * .42; }
  const hunter = g.villains.find(u => (u.k === 'chief' || u.k === 'head') && u.met && !u.done); if (hunter && mode !== 'menu' && g.state === 'play') x -= 2.4; // room to see who is behind you
  if (g.state === 'play') { const back = g.chaser && mode !== 'menu' ? g.ch.getPosition().x - g.chaser.getPosition().x : 99, to = back < 18 && back > -3 ? 1 : 0; cam.back = now ? to : (cam.back || 0) + (to - (cam.back || 0)) * (1 - Math.exp(-dt * 1.5)); }
  if (mode !== 'menu') { x -= 2 * cam.back; z /= 1 + .1 * cam.back; } // a chaser follows close enough to be seen
  { const to = g.state === 'play' && g.attached && g.dir < 0 && v.x < -1 ? 1 : 0; cam.left = now ? 0 : (cam.left || 0) + (to - (cam.left || 0)) * (1 - Math.exp(-dt * 2)); if (mode !== 'menu') x -= g.turned ? 6 : 3 * cam.left; } // the exit is behind you now, or you are going back for something: show what is that way
  if (now) Object.assign(cam, { x, y, z, ox, oy }); else { const k = 1 - Math.exp(-dt * (g.state === 'dead' ? 4.5 : 7)), s = 1 - Math.exp(-dt * 2); cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * (1 - Math.exp(-dt * (v.y < -5 ? 8 : 5.5))); cam.z += (z - cam.z) * s; cam.ox += (ox - cam.ox) * k; cam.oy += (oy - cam.oy) * k; }
  const q = calm ? 0 : shake * 5, w = performance.now() / 1000; cam.sx = q * (Math.sin(w * 71) + Math.sin(w * 113) * .5) * .6; cam.sy = q * (Math.cos(w * 83) + Math.sin(w * 127) * .5) * .6;
  const j = kick.by * cam.z * .3 * Math.exp(-kick.t * 9) * Math.cos(kick.t * 20); cam.sx += kick.x * j; cam.sy -= kick.y * j;
}
// Small touches that follow the toy each step: landings, dust and patter from the feet, skids, and stuffing that trails off torn parts.
let paces = 0;
function feel(fall) {
  if (mode !== 'menu') for (const b of Object.values(g.parts)) { const since = g.t - b.u.tornT, v = b.getLinearVelocity(); if (since < .8 && g.t % .07 < DT && v.length() > 1.5) { const q = b.getWorldPoint(new planck.Vec2(0, b.u.kind === 'head' ? -.27 : .18)); Draw.spray('fluff', q.x, q.y, 1, { v: .5, vx: v.x * .3, vy: v.y * .3, r: .085 * (1.1 - since), life: 2.5 }); } }
  if (mode === 'menu' || !g.attached || g.state !== 'play') { flying = 0; return; }
  const w = g.soles[0], p = w.getPosition(), vx = g.ch.getLinearVelocity().x, y = p.y - w.u.r, cols = [Draw.theme(g.L).stitch];
  if (g.grounded) {
    if (flying > .2) { const n = Math.min(1, -fall / 9); if (n > .15) { spring += 3.2 * n; tone(120, 48, .14, 'sine', .4 * n); hiss(.12, 500, .22 * n); for (const s of [-1, 1]) Draw.spray('dust', p.x + .2 * g.dir + s * .4, y + .05, 4, { v: 1, vx: s * 2.2, vy: .5, r: .09, life: .5, cols }); } }
    flying = 0; const beat = Math.floor(g.beat / Math.PI - .5); if (beat !== paces) { paces = beat; if (vx > .8 || vx < -.8) hiss(.05, 420, Math.min(.16, .05 + Math.abs(vx) * .01)); } const skid = (g.input.go || g.input.back) && g.dir * vx < -3, way = Math.sign(vx) || 1;
    if (skid ? g.t % .05 < DT : way * vx > 4 && g.t % .14 < DT) Draw.spray('dust', p.x - .2 * way, y + .04, 1, { v: .5, vx: way * (skid ? 1.5 : -1), vy: .7, r: skid ? .1 : .065, life: .45, cols }); if (skid && g.t % .1 < DT) hiss(.12, 1500, .09);
  } else flying += DT;
}
function advance(dt) { hush = mode === 'title' || mode === 'replay'; move(dt); hush = false; }
function move(dt) {
  const real = dt; open = Math.min(1, open + dt / .42); kick.t += dt;
  if (mode === 'intro') return film(dt); g.scene?.step(dt);
  if (cue || reel) rerun();
  if (Race.room) raceTick(); if (mode === 'pause' && !Race.room || waiting()) return snap(false, dt);
  if (slowT < slowFor) { const k = slowT / slowFor, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }; slowT += dt; dt *= 1 - slowBy * ease(k / .12) * ease((1 - k) / .55); }
  for (const k of ['go', 'back', 'jump', 'duck', 'dodge']) g.input[k] = mode === 'play' && (held[k] || [...fingers.values()].includes(k) || taps.has(k)) ? 1 : 0;
  if (g.input.jump && latest === 'jump') g.input.duck = 0; if (g.input.go && g.input.back) g.input[facing === 'back' ? 'go' : 'back'] = 0;
  if (acc + dt >= DT) taps.clear();
  acc += dt;
  while (acc >= DT) {
    acc -= DT;
    if (mode === 'title') { const now = PUSH[RUNS[run][1][beat++ / 12 | 0]] || ['back']; for (const k of ['go', 'back', 'left', 'right', 'jump', 'duck', 'dodge']) g.input[k] = now.includes(k) ? 1 : 0; }
    if (mode === 'replay') { reel.feed(); if (reel.near) slowdown(.55, 1.1); } else if (mode === 'play') tape.note(g);
    const fall = g.ch.getLinearVelocity().y; g.step(); feel(fall); if (mode === 'play') { tape.check(g); pen.note(g); notice(); if (sham && (g.state !== 'play' || g.spot !== g.L.gloat)) hoax(false); }
    for (const e of g.events) { if (mode === 'menu') continue; if (['ouch', 'thud', 'knock', 'zip'].includes(e.type)) { if (g.t - (quiet[e.type] ?? -9) < .07 && g.t >= quiet[e.type]) continue; quiet[e.type] = g.t; } react[e.type]?.(e); }
    g.events.length = 0;
    if (g.jet && g.R.power !== 'float') { const n = g.R.power === 'soap', o = g.ch.getPosition(), q = n ? { x: o.x - .9 * g.dir, y: o.y + .1 } : g.parts.torso.getWorldPoint(new planck.Vec2(-.28 * g.dir, -.36)); Draw.spray(n ? 'bubble' : 'steam', q.x, q.y, 1, { v: 1.2, vx: n ? 2 * g.dir : 0, vy: n ? 1.4 : -9, r: .13, life: n ? .9 : .6 }); if (g.t % .12 < DT) hiss(.15, n ? 900 : 4000, .12); }
    if (g.chaser && mode === 'play' && g.state === 'play' && !calm) { const d = g.parts.torso.getPosition().x - g.chaser.getPosition().x; if (d > 0 && d < 9) { shake = Math.max(shake, (9 - d) * .03); if (g.t % .25 < DT) tone(75, 50, .2, 'sawtooth', .02 * (9 - d)); } }
  }
  if (ghost && mode === 'play') ghost.follow(g, dt, acc);
  spring += (-squash * 420 - spring * 19) * dt; squash += spring * dt; g.squash = calm ? 0 : squash;
  // The body rocks back when it speeds up and dips when it brakes, on soft springs
  if (dt > 0) { const vx = g.ch.getLinearVelocity().x, push = g.attached && g.grounded ? Math.max(-14, Math.min(14, (vx - lastV) / dt)) : 0; lastV = vx; tipV += ((push * .0055 - tip) * 130 - tipV * 15) * dt; tip += tipV * dt; g.tilt = calm ? 0 : tip; }
  Draw.tick(dt, g); shake = Math.max(0, shake - dt * 1.6);
  if (cardAt > 0 && mode === 'play') { cardAt -= real; if (cardAt <= 0) finish(); }
  if (mode === 'title' && ((g.state !== 'play' && g.t > g.endT + 2.5) || g.t > 80)) demo();
  still = mode === 'play' && g.state === 'play' && g.started && g.input.go && Math.abs(g.parts.torso.getLinearVelocity().x) < .5 ? still + dt : 0;
  snap(false, dt);
}
const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
// The page is only touched when something on it really changes. Writing the same thing again on every frame still makes the browser lay it out again.
const shown = new WeakMap(), put = (e, k, v, set) => { let o = shown.get(e); if (!o) shown.set(e, o = {}); if (o[k] !== v) { o[k] = v; set(e, v); } };
const words = (id, v) => put($(id), 'words', v, (e, v) => { e.textContent = v; }), hide = (id, v) => { const e = $(id); if (e.hidden !== v) e.hidden = v; }, far = (e, side, v) => put(e, side, (v * 100).toFixed(1) + '%', (e, v) => { e.style[side] = v; }), paintIt = (e, v) => put(e, 'paint', v, (e, v) => { e.style.background = v; });
function hud() {
  hide('stuck', still < 2); if (still >= 2) words('stuck', `Stuck? Restart${touch ? '' : ' (R)'}`);
  hide('clock', !Race.room?.running); if (Race.room?.running) words('clock', clock(Math.min(Race.room.stop - Race.room.go, Race.room.stop - performance.now())));
  if (g.got > seen) { seen = g.got; coinsTill = g.t + 2; } $('coins').classList.toggle('on', g.t < coinsTill); words('got', `${seen} of ${g.L.nButtons}`); words('bag', bag.worth ? `${inBag()} in the bag` : '');
  hide('moves', !save.help && (lesson.plain || g.t > 20 || g.state !== 'play')); if (!$('moves').hidden) for (const m of $('moves').children) m.classList.toggle('done', !save.help && knows(m.dataset.k));
  const way = $('way'), bar = way.firstElementChild, me = way.lastElementChild, col = mine()?.col || ''; paintIt(bar, col); paintIt(me, col);
  const rivals = Race.room ? Race.ghosts : ghost ? [ghost] : []; for (const o of rivals) { if (!o.dot?.isConnected) { o.dot = document.createElement('b'); o.dot.style.background = o.who.col; way.insertBefore(o.dot, me); } far(o.dot, 'left', o.progress); }
  if (way.childElementCount > 2) way.querySelectorAll('b').forEach(b => { if (!rivals.some(o => o.dot === b)) b.remove(); });
  const done = Math.max(0, Math.min(1, g.parts.torso.getPosition().x / g.L.finish)); far(bar, 'width', done); far(me, 'left', done);
  const lag = ghost && g.state === 'play' && g.time > 1 ? Math.round(ghost.behind * 10) : null; hide('gap', lag === null); if (lag !== null) { words('gap', lag ? `${(Math.abs(lag) / 10).toFixed(1)} s ${lag < 0 ? 'ahead' : 'behind'}` : 'Even'); put($('gap'), 'up', lag < 0, (e, v) => e.classList.toggle('up', v)); }
  if (touch) { const ready = Math.max(0, Math.min(1, 1 - g.dodgeCool / Sim.SLIP)); put($('pdodge'), 'fill', ready.toFixed(2), (e, v) => e.style.setProperty('--fill', v)); $('pdodge').classList.toggle('ready', ready === 1); }
}
// Dodge and the toy's own power refill on two small bars over the rider's head, seen only while they are refilling
let bars = [];
function gauges() {
  const ready = 1 - g.dodgeCool / Sim.SLIP, on = g.attached && g.state === 'play', a = Math.min(1, acc / DT), h = g.parts.head, q = h.getPosition(), x = (h.px + (q.x - h.px) * a - cam.x) * cam.z + cam.ox + cam.sx; let y = (cam.y - h.py - (q.y - h.py) * a) * cam.z + cam.oy + cam.sy - cam.z * (.8 + .6 * (g.para || 0)) - 8; // above the parasol when it is open
  [[touch ? 1 : ready, '#2f6fe4'], [g.fuel, '#ffffff']].forEach(([v, col], i) => {
    bars[i] = Math.max(0, Math.min(1, (bars[i] || 0) + (on && v < .99 ? .2 : -.1))); if (!bars[i]) return;
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = bars[i]; ctx.lineCap = 'round';
    for (const [w, c, to] of [[8, 'rgba(27,35,51,.6)', 1], [4, col, Math.max(0, v)]]) { ctx.beginPath(); ctx.moveTo(x - 17, y); ctx.lineTo(x - 17 + 34 * to, y); ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke(); }
    ctx.restore(); y -= 11;
  });
}
let rolled = -1; // the sound glides between these anyway, so a few times a second is plenty
function rolling() {
  if (!rollG || ac.currentTime - rolled < .04) return; rolled = ac.currentTime; const v = g.ch.getLinearVelocity().length(), on = mode === 'play' && g.attached && g.state === 'play', t = ac.currentTime;
  rollF.frequency.setTargetAtTime(g.grounded ? 160 + v * 38 : 500 + v * 40, t, .05); rollG.gain.setTargetAtTime(!on ? 0 : g.grounded ? Math.min(.07, v * .006) : Math.min(.05, v * .003), t, .04);
}
function render() { Draw.frame(ctx, g, W, H, dpr, cam, Math.min(1, acc / DT), k => mode !== 'play' && mode !== 'pause' || !lesson[k] ? null : SIGNS[k]?.(g.R), mode === 'menu' || mode === 'title' ? [] : Race.ghosts.filter(o => o.ready), mode === 'play' || mode === 'pause' ? mine() : null, mode === 'play' || mode === 'pause' ? ghost : null, tinText()); if (mode === 'play') gauges(); if (open < 1) Draw.iris(ctx, open, cam.ox, cam.oy - 20, W, H, dpr, g.L); if (mode === 'play' || mode === 'pause') hud(); if (mode === 'replay') words('rclock', g.time.toFixed(1)); }
function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); keepUp(t - last); last = t; advance(dt); render(); rolling(); music(); requestAnimationFrame(loop); }

Best.tidy(LEVELS.map((l, i) => timed(i))); size(); demo(); labels(); requestAnimationFrame(loop);
// Progress from another device can turn up at any moment. A run carries on as it was, and an open menu is drawn again.
Sync.start(save, () => { keep(); if (mode === 'menu') { if (look >= 0 && mineToRide(look)) look = -1; drawMenu(); } }, () => { if (!$('sync').hidden && !asking && !found) devices(); });
{ const m = location.hash.match(/^#race=([a-z]{5})$/i), sync = location.hash.match(/^#sync=([a-z0-9-]+)$/i); if (m) { openJoin(); join(m[1].toUpperCase()); } else if (sync && Sync.on) { history.replaceState(null, '', location.pathname + location.search); openDevices(); find(sync[1]); } else if (Update.back) { play(); addEventListener('pointerup', () => { wake(); landscape(); }, { once: true }); } }
window.LooseStitches = { sound: { wire, tone, hiss, playStep, TUNES, react, get roll() { return [rollF, rollG]; }, get tune() { return tuneF; } }, get game() { return g; }, get mode() { return mode; }, get life() { return life; }, get cam() { return cam; } };
}
