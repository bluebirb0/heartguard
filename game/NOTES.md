# Movement prototype

Run `npm run serve`. The 1280 × 720 arena scales with the window.

- **title** opens play with the Play button, Enter or Space.
- **play** starts the teal player at (896, 504). Use WASD or arrows.
  Holding two directions moves diagonally at the same speed. The whole
  player stays inside the arena and can cross the red heart at (640, 360).
  Move the mouse to position the white ring. Clicking the arena has no effect.
- **pause** opens via P, Escape or the top-right pause button. Resume keeps
  the player position, Restart resets it and Title leaves play. The adjacent
  sound button toggles mute.
- **gameover** remains available through the starter debug control only.
  Play again, Space or Enter restarts. Title returns to the opening menu.

Run `npm run play -- "key Enter; wait 0.5; key KeyW 0.2; inspect"` from
a fresh title. Expect player (896, 444). Inspect IDs start with heart,
player and cursor. Use `cheat screen gameover` to check the ending.
The screen cheat also accepts title and play. Close with `npm run play -- stop`.

## Source map

- main.ts boots the game, loads assets and registers scenes. art.ts is unused
  for arena geometry. debug.ts registers the screen cheat.
- scenes/Title.ts, Play.ts, Pause.ts and GameOver.ts own scene lifetimes.
  Play creates a fresh arena on entry and exposes it for inspection.
- input.ts samples Phaser controls once per step. Route future action keys here.
- arena.ts owns logical positions, sizes and bounded movement in seconds.
  Add future run data here as needed. Keep simulation independent of Phaser.
- arenaView.ts draws circles and the cursor using Phaser graphics. Future
  cosmetic links can read entity positions here without affecting movement.
- manifest.json sets the viewport, packs and save namespace. manifest.lock.json
  records resolved versions. Phaser AE manages assets.json.
