// The same progress on every device. A player gets a private code, enters it on their other devices, and from then on the saves are combined.
// The save on the device stays the real one: playing works offline, and whatever was missed is caught up later. The server is in sync-server/.
const Sync = (() => {
  const SERVER = window.SYNC_SERVER || 'https://br-calm-violet-bg690l0w-sync.compute.c-9.eu-central-1.aws.neon.tech/', on = !!window.SYNC_SERVER || location.hostname === 'loosestitches.app';
  const KEY = 'loose-stitches-sync', LONG = 10, SOON = 5000, FRESH = 20e3;
  const num = v => Number.isFinite(v) && v > 0 ? v : 0, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, list = v => Array.isArray(v) ? v : [];
  const each = f => (a, b) => { a = obj(a); b = obj(b); const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = f(a[k], b[k]); return o; };
  const most = (a, b) => Math.max(num(a), num(b)), both = (a, b) => [...new Set([...list(a), ...list(b)])].sort((x, y) => x < y ? -1 : x > y ? 1 : 0);
  // What is shared, and how two copies become one. The order of combining, or doing it twice, never changes the result, so nothing a player has earned gets lost.
  // Everything else (sound, chosen rider and level, which buttons they know) belongs to the device.
  const SHARED = {
    best: each((a, b) => ({ t: Math.min(num(a?.t) || 1e9, num(b?.t) || 1e9), all: !!(a?.all || b?.all), whole: !!(a?.whole || b?.whole) })),
    far: each(most), tries: each(most), signs: each(most), got: each(both), owned: both, bought: both, intro: most,
    // Coins can't be combined as one number. Instead: what each device has earned, and what was paid for each rider, so a rider bought on two devices is paid for once.
    // Rewards for beating levels are 'medals' in earned. They are worked out from the best runs, so two devices can never both add them.
    earned: each(most), paid: each(most),
  };
  const merge = (a, b) => { const o = { ...a, ...b }; for (const k in SHARED) if (a[k] !== undefined || b[k] !== undefined) o[k] = SHARED[k](a[k], b[k]); return o; };
  const sorted = v => Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v, same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
  const shared = s => Object.fromEntries(Object.keys(SHARED).filter(k => s[k] !== undefined).map(k => [k, s[k]])), sum = o => Object.values(obj(o)).reduce((a, n) => a + num(n), 0);

  let me = {}; try { me = obj(JSON.parse(localStorage.getItem(KEY))); } catch {}
  const note = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch {} };
  if (!me.dev) { me.dev = [...crypto.getRandomValues(new Uint8Array(6))].map(n => (n % 36).toString(36)).join(''); note(); }
  // Coins that turned up since last time were earned here. This also takes in saves from before there was any syncing.
  function count(s) {
    s.earned = obj(s.earned); s.paid = obj(s.paid); const more = (Number.isFinite(s.coins) ? s.coins : 0) - (sum(s.earned) - sum(s.paid));
    if (more > 0) s.earned[me.dev] = num(s.earned[me.dev]) + more; else if (more < 0) s.paid['-' + me.dev] = num(s.paid['-' + me.dev]) - more;
    reward(s); s.coins = sum(s.earned) - sum(s.paid);
  }

  const reward = s => { const n = Shop.medals(s.best); if (n > num(s.earned?.medals)) s.earned = { ...obj(s.earned), medals: n }; return s; };

  let save, changed = () => {}, there = null, busy = null, again = false, timer = 0, looked = 0, state = '', tell = () => {}; // there: the server's copy, as last seen
  const say = s => { state = s; tell(); };
  // Sent as plain text so that the browser doesn't have to ask the server for permission first, which also lets the last save go out while the page closes.
  async function ask(body, last) {
    const late = new AbortController(), t = setTimeout(() => late.abort(), 12e3);
    try { const r = await fetch(SERVER, { method: 'POST', body: JSON.stringify(body), signal: late.signal, keepalive: !!last }), d = await r.json(); return { status: r.status, ...d }; } catch { return { status: 0 }; } finally { clearTimeout(t); }
  }
  function take(data) { // combine the server's copy into the save here
    count(save); const mine = shared(save), all = reward(merge(obj(data), mine)), news = !same(shared(all), mine);
    if (news) { Object.assign(save, shared(all)); save.coins = sum(save.earned) - sum(save.paid); changed(); }
    return all;
  }
  async function swap(look) {
    const code = me.code; if (look) there = null; if (state !== 'ok') say('busy');
    for (let i = 0; i < 5; i++) {
      if (!there) { const r = await ask({ code }); if (me.code !== code) return; if (r.status !== 200) return say(r.status === 404 ? 'gone' : 'late'); there = { rev: r.rev, data: r.data }; looked = Date.now(); }
      const all = take(there.data); if (same(all, there.data)) return say('ok');
      const sent = JSON.parse(JSON.stringify(all)), r = await ask({ code, rev: there.rev, data: sent }); if (me.code !== code) return;
      if (r.status === 200) there = { rev: r.rev, data: sent }; else if (r.status === 409) there = { rev: r.rev, data: r.data }; else return say(r.status === 404 ? 'gone' : 'late');
    }
    say('late');
  }
  function go(look) {
    if (!on || !me.code) return Promise.resolve(); clearTimeout(timer); timer = 0;
    if (busy) { again ||= look ? 'look' : 'send'; return busy; }
    return busy = swap(look).finally(() => { busy = null; if (again) { const l = again === 'look'; again = false; go(l); } });
  }
  const link = (code, r) => { me.code = code; there = r; note(); return go(false); };
  return {
    on, merge, count, get code() { return me.code || ''; }, get state() { return state; },
    clean: s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, LONG), LONG, pretty: c => c.slice(0, 5) + '-' + c.slice(5),
    start(s, f, t) { save = s; changed = f; tell = t; count(save); if (on) go(true); },
    touch() { if (on && me.code && !timer) timer = setTimeout(() => go(false), SOON); }, // something was saved here: send it before long
    look() { if (Date.now() - looked > FRESH) go(true); },
    now: () => go(false),
    leave() { // the page is closing or going out of sight, so send now without waiting for an answer
      if (!on || !me.code || !there || busy) return; count(save); const all = reward(merge(there.data, shared(save))); if (!same(all, there.data)) { ask({ code: me.code, rev: there.rev, data: all }, true); there = null; }
    },
    async create() { count(save); const data = JSON.parse(JSON.stringify(shared(save))), r = await ask({ data }); if (r.status !== 200) return r.status; await link(r.code, { rev: r.rev, data }); return 200; },
    async find(code) { const r = await ask({ code }), d = obj(r.data); return { status: r.status, rev: r.rev, data: d, beaten: new Set(Object.keys(obj(d.best)).map(k => k.replace(/-\d+$/, ''))).size, coins: Math.max(0, sum(d.earned) - sum(d.paid)) }; },
    join: (code, found) => link(code, { rev: found.rev, data: found.data }),
    stop() { delete me.code; there = null; state = ''; note(); },
  };
})();
