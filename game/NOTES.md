# Starter walkthrough

Run `npm run serve`. Coordinates use the 720 × 1280 game viewport.

- **title** shows the placeholder heading “Game”. Tap Play (360, 768)
  or press Space or Enter.
- **play** has sound (608, 44) and pause (676, 44) in the upper right.
  Their inspect IDs are sound and pause. Tap and swipe handlers are empty.
- **pause** opens and closes with P or Escape. After the menu slides in,
  its central buttons resume, restart or return to the title.
- **gameover** offers Play again (360, 717) and Title (360, 829).
  Space or Enter also restarts. No loss condition exists yet.

Run `npm run play -- "cheat screen gameover; inspect"` to test the ending.
The screen cheat also accepts title and play. Menu buttons have generated
ui-button IDs that change across transitions. Inspect by caption each time.
Use `npm run play -- stop` when finished.

## Source map

- main.ts boots the game, loads assets and registers scenes.
- scenes/Title.ts, Play.ts, Pause.ts and GameOver.ts own the four screens.
- input.ts recognizes pointer gestures. art.ts registers painted textures.
- debug.ts registers the screen cheat.
- manifest.json selects the viewport, packs and save namespace.
  manifest.lock.json records resolved versions. Phaser AE manages assets.json.
