create table saves (
  id text primary key,                    -- sha256 of the player's code
  data jsonb not null,                    -- the shared part of the save: see SHARED in sync.js
  rev int not null default 1,             -- goes up with every write, so two devices can't overwrite each other
  made timestamptz not null default now(),
  seen timestamptz not null default now() -- last write
);
create index saves_made on saves (made);
