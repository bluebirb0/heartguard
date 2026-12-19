# The game

A Phaser AE v3 game. `import { game } from './engine.js'` is the whole engine; `engine.ts` is generated, so
never edit it. The manifest composes `core-2d`, everything a 2D game uses, and **`docs/make-a-2d-game.md` is the
manual: read it first**. The rest of `docs/` is reference. To add a pack (physics, tile maps, a genre's rules),
list it in the manifest and bake again: its page appears in `docs/`.
The game pauses while its page is hidden (the manifest's `backgroundPolicy`); set it to `continue` for one that
should keep running.

## Art review

Follow the [art direction and approval record](../design/art/README.md).
Present at least two actual PNG options in a single labeled comparison before
integrating significant changes that require new artwork. An exact replacement
PNG supplied by the owner is already selected. Copy the approved bytes locally
and verify their SHA-256 checksums. See [project instructions](../AGENTS.md#your-own-files).

## What is here

- `audio.ts` mixes [local sound effects](../design/audio/README.md). The heartbeat
  runs on the simulation clock. The sound button in play and pause mutes the mix.
- `assets/` contains the approved PNGs. `art/sprites.ts` defines the animation
  clips, visual sizes and anchors. It reads the native proportions from the
  loaded frames. Collision lives in the simulation. `art.ts` prepares shared
  lighting masks, particle ink and the reticle.
- `main.ts` loads the `title` pack under the loading screen, registers the scenes and starts the title, then
  loads the `game` pack quietly while the title is up. The loading screen is a bar and the percentage on the game's
  background colour (`screen.background`). The game is ready (`game.ready`) once all of that has landed and the
  loading screen has gone; debug controls run before then wait for it.
- `ui/theme.ts` defines the HeartGuard menu theme using Phaser AE's UI pack.
  Menu actions use the shared `good`, `default` and `icon` roles. Combat readouts
  use the monospace `instrument` role. Use the named styles so new screens
  share the burgundy and gold palette and control states.
- `assets.json` lists the files the game loads. `baseURL` is set once, and each item gives a `kind`, a `key`
  and a `url`. The url is a file name under the base, or a full `https://` address for a file from anywhere
  else. Use a file by its key: `texture: 'player'` for a picture, `game.sound.sample('jump')` for a sound and
  `game.sound.music('theme')` for music.
- The files sit in named packs. `title` holds what the title screen shows (its art, the logo, its music, the
  buttons), and `game` holds everything else. Move a file between them as the screens need. A game too big to
  load in one go can split `game` into packs of its own, like `level-1` and `level-2`, and load each one before
  the level that uses it: `await game.assets.load(assets, { pack: 'level-2' })`. A pack only loads once, so asking
  for it again just waits for it.
- Register sheets as `image` entries with `w`, `h`, `cols` and `rows` for the
  frame grid. List each shipped URL in the manifest's `assets` array as well.
- `input.ts` samples movement, aim, fire, dash, market, tether, detail and pause actions. `arena.ts` owns combat and movement.
  `arenaView.ts` presents the resulting state. See [NOTES.md](NOTES.md).
- `debug.ts` holds the game's debug controls (`game.cheats.add`), added at boot by `main.ts`: a jump to any
  screen is there already, and the game adds its own (a level, a power-up, win now). It also registers the run's
  state for inspection (`game.inspect.state(() => run)`) once the game keeps one.
- `scenes/` has one file per screen: `Title.ts`, `Play.ts`, `Pause.ts` and `GameOver.ts`, each saying what belongs in
  it. A title screen designed on phaser.io comes as `title-screen` in the `title` pack: with the `title-screen`
  pack in the manifest, `Title.ts` plays it as designed, Start included; without one it shows the game's name
  (`NAME`) as a heading and a Play button over a gradient. The way between them is already there: Play, Space or
  Enter starts from the title, and Play again, Space or Enter plays again from game over (Title goes back). `Play.ts` puts the pause and sound buttons top right (`game.ui.pauseButton()`, `game.ui.muteButton()`, in
  the engine's icons), and the pause button, P or Escape opens `Pause.ts`, the pause menu, over play: Resume,
  Restart, Title and the sound. Use the engine's icons on buttons (`icon: 'restart'`, docs/ui.md), or the
  design's own art by name, never letters standing in for a symbol. Delete a screen the game
  doesn't need. Add one (`Settings.ts`, `LevelSelect.ts`) the same way, and register it in `main.ts`.

## Laying out the code

Use the shape most game projects have:

- `entities/` holds one file per kind of thing in the game: `Player.ts`, `Enemy.ts`, `Coin.ts`. Each file owns
  its thing: the spawn template, the data type, a `spawnPlayer()`-style function and its per-step behavior.
- `ui/` holds pieces of the interface: `Score.ts`, `Lives.ts`, `Button.ts`.
- Rules that belong to the whole game, such as levels, waves or scoring, get a file each: `levels.ts`, `waves.ts`.
- Constants go at the top of the file that uses them, in UPPER_CASE: `const JUMP_SPEED = 620;`. A value two
  files need lives in the file that owns the idea, and the other imports it.
- Keep one idea per file, keep files small, and give everything a name that says what it is.
