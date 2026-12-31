# Loose Stitches

A very difficult ragdoll platform game in a felt and thread style, with a nod to Happy Wheels. Half-sewn toys run for it on their own two feet, and each has a power of its own. It runs in the browser on a computer or a phone.

**Play:** https://loosestitches.app/

## Controls

| Key | Action |
| --- | --- |
| Right / Left, or D / A | Run right / left. Toys turn round, and run, jump, duck and use their power just as well going left |
| Space, Up or W | Jump, or let go of a loose thread. Press or hold it again in the air for the toy's own power |
| Down or S | Duck, or drop fast in mid-air |
| C or Q | Dodge (Shift, E and X work too) |
| P or Esc | Pause: restart, levels, sound |
| R | Restart |
| H | Show or hide the controls |

On a phone, use the on-screen arrows and the Dodge button. On a computer, the controls are named on screen until you have used each one a few times. Show controls in the pause menu names them again on both.

## The toys and their powers

Everybody has the same body and much the same speed. What sets a toy apart is one power, which recharges: a white bar over its head shows how far along it is, and it fills while the toy stands on something or holds a thread.

| Toy | Power | Recharges in |
| --- | --- | --- |
| Pip | **Double jump**: a second jump in mid-air | 1.5 s |
| Baron Suds | **Soap slide**: hold duck on the run to shoot along the floor, under hazards and over pins | 1.6 s |
| Nan Tuck | **Steam lift**: hold jump in the air, and her iron shoots her straight up | 1.6 s |
| Monty (300 coins) | **Tail swing**: grabs the rail overhead with his tail and swings | 3 s |
| Dot (600 coins) | **Parasol**: hold jump to float. Drips, needles and falling blocks land on it, and wind carries her | 1.6 s |
| Sir Fluff (1,000 coins) | **Armour**: takes one hit by itself, then mends, even in the air | 12 s |

Losing a leg to pins or a blade leaves a slow hobble with a weaker jump. Losing both, or being knocked over, leaves a toy that can only flop and wriggle. The numbers are in `RIDERS` at the top of `sim.js`, which is the code's name for the toys.

## Levels, coins and riders

Beating a level opens the next one, thirteen in all. Expect ground that isn't there, presses with no warning, guards who wake up too soon, pins that move to where you land, and a finish that runs away.

The factory also cheats. Each of these tricks waits for the thing you would normally do:

- **Holes that move** (`slip`): the floor past a hole slides over to fill it, so the hole ends up where you were going to land.
- **Bad landings** (`lid` with a small `at`): the ground gives way just where a jump over the pins comes down.
- **Waiting areas** (`rest`): ground that holds anyone running over it, but not anyone who stops there to wait for a guard. The notices beside them lie.
- **Coins on strings** (`bait`): jump for one and the arm holding it comes down. Run underneath and it leaves you alone.
- **Exits** (`end`, `fake`, `back`): they run away up to three times, turn out to be cardboard, or jump back over your head.

No two tries are the same. Each one deals its own hand (`deal` in `sim.js`): which tricks are armed, when they spring (a slamming press or falling needle always comes down: some tries as you arrive, some just behind you or on you if you stop underneath), which ordinary traps change places with others you get past the same way, and three to five surprises on bare stretches (`DECK` lists the kinds, no two alike in one try). The nastiest ones (`MEAN`) use what the player has learned: a press that slams again as it lifts, pins that jump when you do, a second false floor where you land, a coin on a false floor, a tangle that swaps forward and back. The floor may drop one step before the exit, and one of the flag's stops may look exactly like winning (`gloat`). In solo tries the next hand also knows where the last one ended (`sore`): what got you often goes quiet, and something new waits just past it. Everything dealt can be reacted to or jumped, and gaps are only cut where there is room to land. A coin on a string is now and then just a coin, and the exit sometimes stays put. The course itself keeps its shape. In a race, everyone's first try gets the same hand, everyone's second try the same, and so on.

When a trick gets you, the line after the crash owns up to it.

Hold jump to reach a loose thread, grab it and swing across. Green threads hold, red ones snap after a moment. Hot dye rises, falls and sometimes leaps at you, and leaking pipes drip it on whoever is underneath.

The toys are escaping the factory half sewn, because a finished toy can't move any more. That is why every rider has an eye missing, plain cloth where the colour should be, and pencil marks for the parts nobody got to. Some of the factory's staff mind, and so do the Chief Toys, who are one seam short of finished and want you to be perfect:

- **Security guards** (every level) work the night shift. They are there to stop toys escaping, but they nod off, or turn this way and that. Go past while it's dark, or dodge through the light. Anyone caught in a torch stays in one piece: a claw carries them back to the factory. In a chase they're light sleepers: they wake as you come near, with the torch low enough to jump. A Chief Toy poses in their light too, and whatever chases you in levels 2, 5 and 10 throws them out of the way. Light that can catch you has a red edge.
- **Patchwork Elder** (level 2) chases you, and so does the old sewing machine (levels 5 and 10). They dodge through presses, pins and blades as often as they need to. At a gap they stop on the edge to see whether you make it, and once you land they fly over everything in it and come down on your side. They don't care about torches: a guard you have already passed gets thrown into the back of the room. A guard still ahead of you never does, so it can't clear the way. Stay in the gap too long and they come out, hang over you for half a second, and swoop.
- **The Chief Toy** (level 3) runs faster than you do, but whenever the guard's torch passes it has to stand still and pose as a finished toy on a shop shelf, because no toy may be seen moving. Stay out of the torch yourself: dodge, or duck behind a crate.
- **The Stitcher** (level 4) aims its needles where you're heading. Change speed or dodge.
- **The Inspector** (level 6) stamps anything that moves fast while the eye is open. Slow right down.
- **The Night Guard** (level 8) sweeps a torch along the floor. Duck behind a crate.
- **The Vacuum Sealer** (level 10) blocks the way out until you pull its three plugs. It gets faster with each one.

Level 10 is the way out. Levels 11 to 13 go back in for everybody else:

- **The Older Toys** (level 11) reach down for anyone who stays in the dark. Lamps keep them off until the bulb goes. They like the Chief Toys even less than you.
- **The shredder** (level 12) pulls the belt back into its teeth, harder on every siren. Slow down beside the three bins to free the toys inside, and the way out opens.
- **The Head Chief** (level 13) herds you towards locked gates. A gate only gives while the guard's torch holds the Head Chief still.

A gold coin is worth 5. Once it has paid out it is grey and worth 1. Coins you pick up ride in a **bag**, and only pay when you bank them or finish the level. Two **coin tins** stand on each level, about a third and two thirds of the way along (`stops` in `sim.js` finds clear ground for them after the tricks are dealt). Duck beside a tin to bank the bag, or carry it past: the tin shuts and the bag is worth half as much again, up to double after both. A crash or a restart loses what is in the bag, and gold coins lost that way are still gold on the next try. A new layout of a level doesn't turn its coins gold again. Each level's three marks (beaten, all the coins, in one piece) pay 25 the first time.

Coins buy toys (prices in the table above) and things in the **Workshop**, the button at the top of the level list:

- **Hats, fabrics and threads** are only for looks. Buy one once and any toy can wear it. Other players see it in races.
- **Power** has two steps for each toy, 60 and 120 coins. Each step refills the power 15% faster and, where it lasts a while, makes it last 10% longer. Upgrades are off in races, and no level needs one.

What is on sale, the prices and the art are in `shop.js`. Progress is saved in the browser you play in, and can be matched across devices (see below).

To look at every level and rider without earning them, add `?preview` to the address.

## Loose seams

Every level has one seam in its wall that has come loose: a thin dark line with slack stitches and a hanging thread. Dodge right on it and you slip behind the wall, onto the parcel belt. It is much faster than running, its traps come at that speed, and it lets you out further on. In some levels the seam is off the ground, so you have to jump first. Once you have found one, the level's description says so.

`SEAMS` in `sim.js` says where each one is, where it lets you out, and what is on the belt. The belt is only built when somebody slips in, far below the level, so a run that never goes there plays out exactly as if it did not exist. While a toy is behind the wall, `g.front` holds everything in the level itself. Any new kind of thing that a level keeps in a list of its own has to be added to `PLACES`, or it stays active behind the wall.

## The same progress on every device

**Sync devices** on the title screen gives a private ten-character code. Enter it on another device, or open the link there, and the two saves are combined: levels, best times, coins, riders and workshop buys from both. After that they stay matched. The game still saves on the device first, so it works offline and catches up later. There are no accounts. Sound, the chosen rider and level, what each toy is wearing, and which controls are still named on screen stay separate on each device.

`sync.js` combines the saves. Anything new in the save that should be shared has to be listed in `SHARED` there, with a rule for making one value out of two. Coins are worked out from what each device has earned (plus the marks on its levels) and what was paid for each thing bought. The server that keeps the shared copy is in `sync-server/`. Syncing is only offered on loosestitches.app, unless `window.SYNC_SERVER` is set before `sync.js` loads.

## Replays

After a crash or a finish, the run plays again behind the choices: the last few seconds first if you crashed, then the whole run. Retry, next level and quit work straight away. Races have no replays. A replay is the recorded key presses run through the physics again, so `sim.js` has to stay repeatable: no `Math.random` and no clock time in it.

## Racing your own ghost

Finish a level and the fastest run you have finished there plays beside your next tries, see-through, with how far ahead or behind you are under the progress line. It is there for looks and timing only: you can't touch it. The tricks are dealt anew on every try, so it may dodge things that aren't there this time. **Ghost off** in the pause strip hides it. There is no ghost in races, and it stays on the device it was made on.

`ghost.js` keeps where the toy was 15 times a second, not the keys, so an old ghost still plays right after the physics changes. A new layout of a level (a new number in its `id`) starts without one.

## Races

Press **Race a friend** on the title screen to race two to four riders, each on their own device. One player starts a race and shares the link or the five-letter code. The first over the line wins, or whoever got furthest after three minutes. Riders can see each other but can't touch.

Winning a race by crossing the line first counts as beating the level, so it opens the next one for the winner.

There are no accounts and nobody types a name. [PeerJS](https://peerjs.com/) introduces the players through its free public server, then the browsers talk to each other directly. To use your own PeerJS server, set `window.RACE_SERVER = { host, port, path }` before `race.js` loads.

## Files

- `index.html`: page, menus and styles
- `main.js`: controls, sound and menus
- `race.js`: online races
- `sync.js`: the same progress on every device
- `shop.js`: hats, fabrics, threads and power upgrades, and what they cost
- `sync-server/`: the small server and database behind it
- `ghost.js`: your best run of each level, racing you
- `replay.js`: records and replays runs
- `update.js`: moves an open page to a newer version at the start of a try. It goes by the `?v=` number on the script tags in `index.html`, so raise that number on all of them with every change
- `icon.png`, `card.png`, `manifest.json`: home screen icon and the picture shown when the link is shared
- `sim.js`: physics and levels
- `draw.js`: art
- `villains.js`: art for the villains
- `intro.js`: the opening scene
- `dye.js`: art for dye pools, pipes and threads
- `soft.js`: the soft light, which is blurred shadows, dust in torch beams and lint. Paint only, never physics.
- `planck.min.js`: [Planck.js](https://github.com/piqnt/planck.js) 1.4.2 physics engine (MIT license)
- `peerjs.min.js`: [PeerJS](https://github.com/peers/peerjs) 1.5.5 (MIT license)

When you change levels, physics or race messages, also raise `VERSION` in `race.js`, so that players on different versions can't race each other.

When you change any script, raise the `?v=` number on every script tag in `index.html`. Browsers keep files for ten minutes, and without a new number a player can get the new page with an old script, which leaves buttons dead. `race.js` passes its own number on to `peerjs.min.js`.

There is no build step. To run it locally, open `index.html` in a browser.
