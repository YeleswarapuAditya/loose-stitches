// Keeps one save per code, so the game can match progress across a player's devices. Runs as the Neon Function "sync". See README.md here.
import { createHash, randomInt } from 'node:crypto';
const SITE = 'https://loosestitches.app', LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', LONG = 10, BIG = 30000;
const db = new URL(process.env.DATABASE_URL), at = `https://${db.hostname.replace(/^[^.]+\./, 'api.')}/sql`;
async function sql(query, ...params) {
  const r = await fetch(process.env.SQL_AT || at, { method: 'POST', headers: { 'Neon-Connection-String': db.href }, body: JSON.stringify({ query, params }) });
  if (!r.ok) throw Error(`sql ${r.status} ${await r.text()}`); return (await r.json()).rows;
}
const key = code => createHash('sha256').update('loose-stitches:' + code).digest('hex'); // the code itself is never stored
const READ = 'select rev, data from saves where id = $1';
async function answer({ code, rev, data }) {
  const fine = data && typeof data === 'object' && !Array.isArray(data);
  if (code === undefined) { // a new code, with limits so nobody can fill the database
    if (!fine) return [400, {}]; const made = Array.from({ length: LONG }, () => LETTERS[randomInt(LETTERS.length)]).join('');
    const [row] = await sql(`insert into saves (id, data) select $1, $2::jsonb where (select count(*) from saves) < 30000 and (select count(*) from saves where made > now() - interval '1 day') < 1000 returning rev`, key(made), JSON.stringify(data));
    return row ? [200, { code: made, rev: row.rev }] : [429, {}];
  }
  if (typeof code !== 'string' || code.length !== LONG) return [404, {}];
  if (data !== undefined) {
    if (!fine || !Number.isInteger(rev)) return [400, {}];
    const [row] = await sql('update saves set data = $3::jsonb, rev = rev + 1, seen = now() where id = $1 and rev = $2::int returning rev', key(code), String(rev), JSON.stringify(data));
    if (row) return [200, { rev: row.rev }];
  }
  const [now] = await sql(READ, key(code));
  return now ? [data === undefined ? 200 : 409, now] : [404, {}]; // 409: another device saved first, so merge with this and try again
}
export default {
  async fetch(q) {
    const head = { 'content-type': 'application/json', 'cache-control': 'no-store', 'access-control-allow-origin': SITE, vary: 'origin' };
    const say = (status, body) => new Response(JSON.stringify(body), { status, headers: head });
    try {
      if (q.method === 'GET') { await sql(READ, ''); return say(200, { ok: true }); }
      if (q.method !== 'POST' || q.headers.get('origin') !== SITE) return say(403, {});
      const text = await q.text(); if (text.length > BIG) return say(413, {});
      let ask; try { ask = JSON.parse(text); } catch {} if (!ask || typeof ask !== 'object') return say(400, {});
      return say(...await answer(ask));
    } catch (e) { console.error(e.message); return say(503, {}); }
  },
};
