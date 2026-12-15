# HeartGuard combat prototype

## How to test

Run `npm run serve`. The logical arena is 1280 × 720.

- **title** starts a run with Play, Space or Enter.
- **play** starts the guard at (896, 504). Move with WASD or arrows. Aim
  with the mouse. Click once to shoot or hold the left button for rapid fire.
  Cross the heart at (640, 360) and move out to the edges. Only the curve
  should trail behind. The vein has no collision or range limit.
- Press **R** to toggle bars for the heart (red), player (mint) and all
  current and future enemies (gold). The preference survives retries.
  The player stays at 100 HP because enemies only attack the heart.
- **pause** opens via P, Escape or the upper-right pause button. Check
  that the arena freezes. Resume continues the run, Restart starts fresh,
  Title returns to the menu. The sound button toggles mute.
- **gameover** opens at zero heart HP. Play again, Space or Enter restarts.
  Title takes you back to the opening menu.

## Tuning and inspection

- Three enemies start just outside the arena. Another arrives every 0.95 s.
  Each seven spawns include one from above and two from each other edge.
  Enemies prefer open approaches but can overlap in a crowd.
- Enemies have 30 HP. Each shot does 10 damage at 10 shots per second.
  Heart contact occurs at a center distance of 73 (56 + 17). Each enemy
  deals 4 damage on arrival and every second thereafter. The heart has 150 HP.
- From a fresh title try `npm run play -- "key Enter; wait 4; key KeyR; inspect"`.
  The state includes health, shots, enemies and elapsed simulation time.
  Inspect IDs start with heart, player, enemy, shot, cursor, vein and bar-bar.
  Use `cheat screen play` to jump to a fresh run. The same command accepts
  title or gameover. Close the test browser with `npm run play -- stop`.

## Source map

- main.ts registers scenes and starts the engine. debug.ts registers the screen cheat.
- scenes/Title.ts, Play.ts, Pause.ts and GameOver.ts own the screen lifecycle.
  Play samples input.ts once per fixed step and manages the display preference.
- arena.ts owns run state, motion, spawning, attack timing and health. It uses
  the renderer-independent actors and projectile-patterns packs for pursuit and
  swept hits. Lethal shots resolve before contact damage.
- arenaView.ts synchronizes sprites and particles. vein.ts draws the tether.
  ui/healthBars.ts positions the bars pack's meters above visible entities.
- art.ts paints the actors, projectiles and reticle at startup. art/heart.ts,
  art/tissue.ts and art/paint.ts supply the heart, arena and drawing helpers.
- manifest.json selects packs, screen and theme. manifest.lock.json pins the
  resolved versions. Phaser AE manages assets.json.
