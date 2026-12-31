# UMBRA — a duel of shadows

A 3D fighting game in the spirit of Street Fighter, Dragon Ball FighterZ and
Guilty Gear. Fourteen sculpted, cel-shaded fighters on eight 3D stages, fought
on a side-on plane, with ultimates filmed by a camera that goes anywhere.

The game ships as a single `index.html`. There are no images, models or sound
files in it: the fighters are sculpted from maths when the game starts, the
stages are built in code, and all sound and music is synthesized in the
browser. It has its own WebGL 2 renderer and uses no libraries.

**Play:** open `index.html` in a modern browser (Chrome, Edge, Firefox or
Safari) with hardware acceleration on. The picture quality adjusts itself to
keep the game smooth; `?q=0` (best) to `?q=4` (fastest) fixes it.

---

## Modes

| Mode | |
|---|---|
| **Paths** | Every special fighter has a path: four fights in a row, with a few lines before and after each one. The fights get harder as you go. Lose one and you can continue from it. |
| **Versus CPU** | Pick your fighter and opponent, then a difficulty: Novice, Fighter, Master or Shadow. Best of three rounds, 99-second timer. |
| **Versus Player** | Two players on one keyboard, or with gamepads. Each player's keys can be changed under **Controls**. |
| **Training** | A dummy that stands, crouches, blocks, jumps or fights back. Health regenerates, meter can be infinite, and the last combo is shown. |

## Controls

Every action can be put on any key, separately for each player, under
**CONTROLS** on the title screen or in the pause menu. Pick an action and
press the new key. If another action already has that key, the two swap.
The choice is saved on this device (`umbra.keys`). Two ready-made layouts:

- **One player** (the default, below): the whole keyboard to yourself.
- **Two on one keyboard:** each player gets their own half. Player 1 uses
  `W` `A` `S` `D` to move, `F` `G` `H` for light, heavy and special, `R` to
  throw, `T` for the ultimate and left `Shift` to dash. Player 2 uses the arrows to
  move, `K` `L` `;` for light, heavy and special, `O` to throw, `P` for the
  ultimate and `/` to dash.

Default keys:

| | Player 1 | Player 2 |
|---|---|---|
| Move / crouch | `A` `D` / `S` | `←` `→` / `↓` |
| Jump | `W` or `Space` | `↑` |
| Light (press three times for a chain) | `J` | `Numpad 1` or `,` |
| Heavy | `K` | `Numpad 2` or `.` |
| Special | `L` | `Numpad 3` or `/` |
| Throw | `I` | `Numpad 4` or `;` |
| Ultimate (full meter) | `U` | `Numpad 5` or `'` |
| Dash | `Shift`, or double-tap a direction | `Numpad 0` / right `Shift` |

- **Block:** hold away from your opponent. Crouch-block (`↙`) for lows. Overheads must be blocked standing.
- **Directional attacks:** `→ + Heavy` is an overhead. `↓ + Light` is a low. `↓ + Heavy` is a sweep that knocks down.
- **Specials:** `Special`, `→ + Special` (rush) and `← + Special` (rising anti-air, invincible on startup).
- **Throws:** press `Throw` up close. Hold back to throw behind you. Press `Throw` as you're grabbed to break it.
- **Cancels:** lights chain into each other, into heavies and into specials. Normals and specials cancel into your ultimate.
- **Perfect guard:** tap away just as a hit lands. No damage, some meter, and it's your turn.
- **Stronger specials:** press `Special` and `Heavy` together. Costs a quarter of the meter.
- **Shadow cancel:** press `Dash` as your hit lands to cut the move short and keep going. Costs a quarter of the meter.
- **Burst:** press `Ultimate` while you're being hit to blast free. Costs half the meter, once a round.
- **Guard break:** every block wears down the thin bar under your health. When it runs out, your guard breaks and you're wide open.
- **Wall bounce:** a hard hit near the edge throws them off the wall and back to you.
- **Other keys:** `Esc` / `P` pauses and shows the full move list. `M` toggles sound. If a player puts an action on `P` or `M`, that key does the action in a fight instead.
- **Path scenes:** `J` / `Enter` shows the next line and `Esc` skips the scene.
- **Gamepad:** stick or d-pad to move, `A` jump, `X` light, `Y` heavy, `B` special, `RB` throw, `LB` dash, `RT` ultimate, `Start` pause.

## Ultimates

Ultimates cost a full meter. The opening strike has to connect. When it does,
the fight cuts to a short film on the same stage: close-ups, low angles, slow
motion and single two-tone impact frames. Each fighter has one:

| Fighter | | Weapon | Ultimate |
|---|---|---|---|
| **ASHEN** | The Crimson Revenant | odachi | *Crimson Requiem*: time stops and the world drains to grey while eight red cuts hang in the air around you, then colour floods back as they all bloom at once |
| **VEX** | Blade of the Silent Moon | twin daggers | *Moonless Night*: the light dies until only her eyes remain, and each cut is lit for a single frame |
| **GOLIATH** | Forgeborn Juggernaut | forge hammer | *Forgefall*: he lifts you by the throat, slams you skull-first into the floor, the cracks run molten, and fire bursts from every one of them |
| **SOL** | The Last Monk | open hand | *Hundred Suns*: a storm of palms as arms of light open behind him, then a sun drawn between his hands carries you across the ground |
| **MORROW** | Witch of the Hollow Mire | hex staff | *Hollow Grasp*: hands of shadow climb out of the swamp mist and drag you into her sigil |
| **GRIM** | Keeper of the Last Gate | scythe | *The Last Gate*: a gate grows out of the earth and opens, and he reaps your shadow into it |
| **BOLT** | Stormfist | storm gauntlets | *Stormbreaker*: a rush cut like a boxing highlight reel, then lightning strikes his raised fist and he drives it straight through you |
| **RIN** | Petal Lancer | spear | *Thousand Petals*: a barrage of thrusts, each at a different height, then a whirlwind of petals pins you and she dashes straight through it |
| **GOJO** | The Strongest *(limited time)* | none | *Hollow Purple*: the blindfold comes down, Blue forms in one hand and Red in the other, and he brings them together. What he lets go gouges a burning trench through the stage and goes off somewhere far out of sight. Below 35% health it becomes *Domain Expansion: Infinite Void* |
| **GOKU** | Ultra Instinct *(limited time)* | open hand | *Kamehameha*: you swing at him again and again and never touch him. One palm into the gap, a flurry from every side, then he vanishes, reappears high above you, and drives you into the ground with a beam |
| **YUJI** | The Vessel *(limited time)* | fists | *Black Flash*: a jab, a cross, then a punch that lands in the same instant as his cursed energy and turns the world black and red. He follows them up and does it again from above |
| **NARUTO** | The Loudest Ninja *(limited time)* | none | *Rasengan*: smoke, and four more of him. They kick you into the sky one after another, he forms a spinning sphere above you with a clone's help, dives, and rides you all the way down into the ground |
| **SALVO** | The Last Firework-Maker *(limited time)* | rockets | *Grand Finale*: she strikes a light on her glove, kicks off the show with an uppercut, and three rockets chase you across the sky. Then she shoulders the mortar, and the big shell fills the whole night |
| **KNELL** | Ringer of the Last Hour *(limited time)* | a bell on a pole | *Twelve Strokes*: a clock face opens on the ground and he strikes you from every hour of it, eleven times. Silence. Then a giant bell drops over you, and he rings midnight |

Each fighter also has a three-hit light chain, heavy, overhead, low and sweep,
air attacks, a throw, and three specials: projectiles, rushes, anti-airs, a
grab-range hook and a ground eruption.

## Special fighters

Some fighters are not on the roster all the time.

- **Limited time:** playable only while their event runs. The title screen and
  the select screen show how long is left. Clear their path before the event
  ends and they stay on your roster for good. After the event, they disappear
  for anyone who didn't.
- **Unlockable:** earned by playing, for example by winning matches, landing
  ultimates, beating a difficulty or clearing a path. Until then they show on
  the select screen as a locked card with the condition and your progress.
  When you earn one, a notice pops up and they stay unlocked. There are none
  yet; the first one is on the way.

Progress is saved in your browser. Played on
[alloy-studios.github.io/umbra](https://alloy-studios.github.io/umbra/) while
signed in to an Alloy account, it also follows you to any device (see
[Alloy accounts](#alloy-accounts)).

To try every special fighter without saving anything, add `?unlock` to the
address, e.g. `index.html?unlock`. It only works on your own machine (opened
as a file, or from `localhost` / `127.0.0.1`); anywhere else it does nothing.

### GOJO: The Strongest

*Limited time: 26 September to 26 October 2026.* He fights with his hands in
his pockets.

| Input | Move |
|---|---|
| Light chain, overhead, low, sweep, air attacks | Kicks. The hands stay in the pockets. |
| Heavy | A two-finger flick |
| Special | *Blue*: an orb that drags you in and hits five times |
| → + Special | *Red*: a blast that throws you across the stage |
| ← + Special | *Infinity*: anything that touches him stops. A melee attacker freezes for a moment and he counters. Projectiles vanish. It doesn't stop ultimates. |
| Ultimate | *Hollow Purple* |
| Ultimate below 35% health | *Domain Expansion: Infinite Void* |

**His path, *The Strongest, Visiting*:** a stranger in a blindfold walks out of
the rain and picks four fights: Bolt, Vex, Goliath and Grim.

### GOKU: Ultra Instinct

*Limited time: 28 September to 8 November 2026.* A silver aura, and he never
blocks.

| Input | Move |
|---|---|
| Hold back | *Ultra Instinct*: instead of blocking, his body moves on its own. He sways back or ducks under the hit and leaves an afterimage where it was going. No chip damage, and the attacker gets nothing to cancel from. Projectiles fly on past. While you hold back with an attack coming, he weaves. Throws still catch him. |
| Light chain, heavy, overhead, low, sweep, air attacks | Fast punches and kicks, with afterimages on the big ones |
| Special | *Ki Blast*: one quick shot from an open palm |
| → + Special | *Instant Transmission*: two fingers to his forehead, gone, and back behind you with a palm strike |
| ← + Special | *Dragon Fist*: a rising punch, invincible on startup |
| Ultimate | *Kamehameha* |

**His path, *A Good Fight*:** something falls out of the sky over the
monastery, and it wants a fight: Sol, Bolt, Goliath and Grim.

### YUJI: The Vessel

*Limited time: 1 October to 15 November 2026.* He fights with his fists.

| Input | Move |
|---|---|
| Any punch | *Black Flash*: a punch can land in the same instant as his cursed energy and hit two and a half times as hard, with the frame flashing black and red. The longer his combo and the more Black Flashes he has already landed this round, the likelier the next one is |
| Light chain, heavy, overhead, low, sweep, air attacks | Fast boxing and kicks |
| Special | *Divergent Fist*: the punch lands, and his cursed energy lands a beat later for a second hit that knocks you away |
| → + Special | *Manji Kick*: in fast with a spinning kick |
| ← + Special | *Rising Knee*: straight up, invincible on startup |
| Ultimate | *Black Flash* |

**His path, *A Proper Death*:** a kid with a hood under his collar goes looking
for whatever keeps making the shadows: Ashen, Morrow, Vex and Grim.

### NARUTO: The Loudest Ninja

*Limited time: 1 October to 15 November 2026.* He never fights alone.

| Input | Move |
|---|---|
| Light chain, heavy, overhead, low, sweep, air attacks | Punches and kicks from a low ninja stance |
| Special | *Rasengan*: in fast with a spinning sphere that grinds, then throws you |
| → + Special | *Shadow Clones*: a hand seal, a puff of smoke, and two of him run in. Each hits once and vanishes. Two at a time |
| ← + Special | *Substitution*: hit him now and you hit a log; he is already behind you, kicking. Projectiles just hit the log |
| Ultimate | *Rasengan* |

**His path, *The Long Way Round*:** a loud kid in a headband arrives in a puff
of smoke and decides to beat everyone and then be friends: Vex, Rin, Bolt and
Goliath.

### SALVO: The Last Firework-Maker

*Limited time: 31 December 2026 to 14 February 2027.* Every festival closed
down. She kept making them anyway.

| Input | Move |
|---|---|
| Light chain, heavy, overhead, low, sweep, air attacks | Quick punches and kicks, with a spark struck off her glove on the heavy |
| Special | *Skyrocket*: flies flat across the stage, faster the longer it burns, and bursts on whatever it meets |
| → + Special | *Lit Fuse*: she dashes in, pats you on the chest and steps away. It goes off a moment later, so she has time to start something else |
| ← + Special | *Catherine Wheel*: straight up, spinning and shedding fire. An anti-air that hits twice |
| Ultimate | *Grand Finale* |

**Her path, *One Last Show*:** one crate of fireworks left, and she needs an
audience: Rin, Bolt, Goliath and Knell.

### KNELL: Ringer of the Last Hour

*Limited time: 31 December 2026 to 14 February 2027.* The tower fell down. The
hour still has to be struck.

| Input | Move |
|---|---|
| Light chain, heavy, overhead, low, sweep, air attacks | Slow, long swings of the bell, and short jabs with the butt of the pole |
| Special | *Toll*: one stroke, and the note walks across the floor. Other projectiles pass through it |
| → + Special | *Low Swing*: he leans, and the weight of the bell takes him with it. Shrugs off one hit on the way |
| ← + Special | *Hush*: he sets the bell in front of him and waits. Hit it and you freeze in the note while he swings back. It silences projectiles too |
| Ultimate | *Twelve Strokes* |

**His path, *The Last Hour*:** four doors left on the round before the year can
rest: Ashen, Morrow, Grim and Salvo.

Every limited fighter has a `SPECIAL.<id>` entry with the event dates: the New
Year pair are in `src/34_newyear.js`, the earlier guests in `src/22_guests.js`.
Change them there, then run `build.sh`. `from` is the first day and `to` is the day after the last
(local dates). Events can overlap; the title screen lists every one that is
on (three or more are listed compactly). Remove an entry to make that fighter
permanent, and keep `alloy/validator.js` in step.

## Alloy accounts

UMBRA runs on [alloy-studios.github.io](https://alloy-studios.github.io/umbra/)
under the id `umbra`, and syncs its save to the player's Alloy account:

- **What syncs:** everything the game keeps under `umbra.*` in localStorage:
  your record (wins, ultimates, hardest difficulty beaten), cleared paths, kept
  limited guests and unlocked fighters.
- **On sign-in** the account's save and the browser's are merged, so nothing is
  lost: every list is the union of both and every count the higher of the two.
  Nothing is written to the account before that first load has answered.
- **Saving:** clearing a path, keeping a guest or unlocking a fighter is sent at
  once; wins and ultimates go out with the site's routine batching. The game
  adopts whatever the server replies with.
- **Status:** a small line on the title and results screens says whether
  progress is saved to the account, syncing, or that signing in would keep it.
- **Opened any other way** (as a file, from its own repo) there is no account,
  and the game runs on its browser save exactly as before.

The server checks every save with [`alloy/validator.js`](alloy/validator.js).
Every field is cleaned and clamped, never rejected. Wins and ultimates can only
rise as fast as the game's own round timers and unskippable cutscenes allow (the
working is in the file). A limited guest is only kept if the server's own clock
is inside that fighter's event window, whatever the player's clock says. When a
special fighter or a path is added to the game, add it to the tables at the top
of the validator too.

## Stages

Ashfield · Silent Grove · The Crucible · High Temple · Hollow Mire · The Last Gate · Zenith · Petal Hill

Each stage is a full 3D set with its own light, fog, music and weather: embers,
falling leaves, forge sparks, marsh wisps, grave mist, rain with lightning on a
mirror-wet rooftop, or blossom petals.

## How it's built

The source is in `src/`, one file per part, and `build.sh` joins the files into
`index.html`:

```
sh build.sh            # writes index.html
sh build.sh out.html   # writes somewhere else
```

Change the files in `src/`, never `index.html` itself.

| Files | |
|---|---|
| `00`–`04` | Page head (with the Alloy home check), maths, the skeleton, poses, the roster |
| `10`–`16` | Renderer, geometry, the 3D rig, cloth, character shading, the sculpting tools and the fighters |
| `17`–`19` | Stages, the view (shadows, reflections, outlines) and effects |
| `20`–`26` | Fight rules, moves, guests, combat, sound, idle life, loading |
| `30`–`33` | Cutscene engine, all ultimates, the computer opponent |
| `34` | The New Year event: everything for Salvo and Knell except their models |
| `40`–`60` | Special fighters and saving, paths, controls, interface, main loop |

- **Fighters** are sculpted as distance fields (soft shapes that melt into each
  other), turned into meshes on background threads while the title is up, and
  skinned to a skeleton. Hair, coats, scarves and tassels are simulated.
- **Animation:** every attack is a keyframed clip with anticipation, a snap,
  follow-through and settle. The legs are solved so feet stay planted, and
  breathing, recoil and landings are layered on top.
- **Hitboxes** come from the pose itself: a sword hits where the blade is, and
  a kick where the leg is.
- **Rendering:** cel shading with inked outlines, real shadows, wet-floor
  reflections, HDR bloom, a colour grade per stage, and thousands of particles,
  ribbons and beams drawn on the GPU.
- **Ultimates** are shot lists: camera moves, speed ramps, and one- or two-frame
  black-and-white impacts.
- **Audio** is WebAudio only. Every stage and the title has its own theme, and
  the music builds as health runs low.
