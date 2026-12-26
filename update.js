// Keeps an open page up to date. Try again never reloads by itself, so a page left open would go on playing an old version after a fix went out.
// It looks for a newer version now and then, fetches it in the background, and swaps to it at the start of a try. Never during a run, and never in a race.
const Update = (() => {
  const KEY = 'loose-stitches-update', EVERY = 60e3, tag = s => +(s.match(/update\.js\?v=(\d+)/) || [])[1] || 0;
  const mine = tag(document.currentScript.src), here = () => location.pathname + location.search;
  const kept = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const note = o => { try { sessionStorage.setItem(KEY, JSON.stringify(o)); return true; } catch { return false; } };
  const old = kept(), back = old.go === true && Date.now() - old.at < 30e3; if (old.go) note({ to: old.to }); // back: this page was opened by swap() and goes straight into the try
  let ready = 0, looked = Date.now(), busy = false;
  async function look() {
    if (busy || ready || !mine || !/^http/.test(location.protocol) || Date.now() - looked < EVERY) return; busy = true; looked = Date.now();
    try {
      const get = async (url, cache) => { const r = await fetch(url, { cache }); if (!r.ok) throw 0; return r.text(); };
      const html = await get(here(), 'no-cache'), to = tag(html); // no-cache also refreshes the copy that the reload will use
      if (to > mine && kept().to !== to) { await Promise.all([...html.matchAll(/<script src="([^"]+)"/g)].map(m => get(m[1], 'default'))); ready = to; }
    } catch {} finally { busy = false; }
  }
  // True if the page is on its way to the new version. Each version is tried once, so a stale copy somewhere can't send the page round in circles.
  function swap() { if (!ready || navigator.onLine === false || !note({ to: ready, go: true, at: Date.now() })) return false; ready = 0; location.reload(); return true; }
  return { look, swap, back };
})();
