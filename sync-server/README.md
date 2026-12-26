# Sync server

Keeps one save for each sync code. It is a [Neon Function](https://neon.com/docs/compute/functions/overview) called `sync` next to a Postgres database, in the Neon project `loose-stitches` (Frankfurt, free plan). GitHub Pages doesn't run anything in this folder.

- `index.mjs`: the function. It has no dependencies. `DATABASE_URL` is filled in by Neon.
- `schema.sql`: the one table.

To update it, run `neon functions deploy sync --src sync-server/index.mjs` with the Neon CLI, linked to that project.

It only knows how to make, read and replace a save. Combining two saves happens in the game (`sync.js`). A write has to name the version it is based on, and is refused with the newer save if another device wrote first.

It answers loosestitches.app only, stores a hash of the code and never the code itself, takes saves up to 30 KB, and makes at most 1,000 new codes a day and 30,000 in all. No names, emails or addresses are stored.
