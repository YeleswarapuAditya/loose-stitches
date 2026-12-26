// The game used to live at yeleswarapuaditya.github.io/loose-stitches, and a browser keeps saves apart for every address. So the first visit here
// hops to a small page still on the old address (the loose-stitches-save repository), which reads the old save and sends it straight back.
{
const KEY = 'loose-stitches', DONE = 'loose-stitches-moved', OLD = 'https://yeleswarapuaditya.github.io/loose-stitches-save/';
const read = s => { try { const o = JSON.parse(s); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; } };
const played = o => !!o && (o.coins > 0 || Object.keys(o.best || {}).length > 0);
if (location.hostname === 'loosestitches.app') try {
  const back = location.hash.match(/^#saved=([^&]*)&then=(.*)$/), asked = localStorage.getItem(DONE);
  if (back) {
    // Only a save this browser asked for is let in, so nobody can hand out a link that wipes a player's progress.
    const old = decodeURIComponent(back[1]);
    if (asked === 'asked' && read(old) && !played(read(localStorage.getItem(KEY)))) localStorage.setItem(KEY, old);
    localStorage.setItem(DONE, 'yes');
    history.replaceState(null, '', location.pathname + location.search + decodeURIComponent(back[2])); // a race link carries on to its race
  } else if (asked !== 'yes' && !sessionStorage.getItem(DONE)) {
    if (played(read(localStorage.getItem(KEY)))) localStorage.setItem(DONE, 'yes');
    else {
      sessionStorage.setItem(DONE, 'tried'); // one hop per visit, whatever happens
      const here = encodeURIComponent(location.search) + '&' + encodeURIComponent(location.hash);
      stop(); // don't start the game, or join a race, just to leave again
      // Look before hopping: if the old address is ever gone, play here instead of landing on an error page.
      const late = new AbortController(); setTimeout(() => late.abort(), 4000);
      fetch(OLD, { signal: late.signal }).then(r => { if (!r.ok) throw 0; localStorage.setItem(DONE, 'asked'); location.replace(OLD + '#' + here); }).catch(() => location.reload());
    }
  }
} catch {}
}
