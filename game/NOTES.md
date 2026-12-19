# HeartGuard

## Play and test

Run `npm run serve` for the 1280 × 720 arena. Try `npm run play -- "key Enter; wait 0.5; key KeyB; shot shop; inspect"`.
Use `cheat screen play`, `cheat screen title`, or `cheat screen gameover`. In play, `cheat bead` places a pickup 136 px from the guard.
Close the controlled browser with `npm run play -- stop`.

- **title** starts a run with Start run, Space or Enter.
- **play** starts at (896, 504). Move with WASD or arrows, aim with the mouse
  and hold left click to fire. Hold a movement key and release it during a
  right-click to check that the guard stops and the context menu stays closed.
- **Space** dashes up to 150 px along the movement direction, or toward the
  pointer when standing still. The blue bar refills in 1.2 s at the default 1.5× refresh rate. Walk, dash
  and shoot into the heart at (640, 360) or any structure to check blocking.
- **B** or the upper-right Market button opens the live shop. Use the wheel,
  arrows or scrollbar to scroll. Pharma and Demon are still previews.
  Choose a quantity with minus or plus, then Buy. Click once per placement.
  The whole order must be affordable. Only valid placements cost plasma.
  Rotatable structures show **Rotate [T]** (`rotate-structure`) during placement. Press **T** or click it to turn a Rib 90°. Esc or B cancels placement.
- After 8 seconds, try a Junction at (841, 504) and press **E** within 26 px of its edge to
  supply it. An unpowered vessel gets its inlet from your previous source.
  E near a powered vessel or the heart transfers only the guard's inlet.
  E in open space detaches. A detached guard walks at 40% speed and cannot
  fire. Approach a supplied vessel or the heart and press E to reconnect.
- **R** toggles world-space health bars, flow labels and total income.
  Labels can overlap and move out of view. Check the top-left spawn lane.
  Detail mode survives retries. The dash meter is always on.
- **G** or Debug at bottom left shows or hides the debug menu (`debug-toggle`, `debug-menu`). Heart size (`debug-heart-size`) scales the static heart, shadow and collision from 0.5× to 2× (default 1.2×).
  Move speed (`debug-speed`) scales walking. Enemy spawn rate (`debug-spawn-rate`) scales the spawn clock, with 0 stopping new spawns.
  Dash refresh rate (`debug-dash-refresh`) changes cooldown speed live. Infinite plasma makes shots and purchases free. **1 plasma per shot** (`debug-full-price-shots`) switches off infinite plasma and charges 1 per shot. New runs reset the controls.
- **pause** opens via P, the upper-right pause button or Esc outside the
  shop and placement. Test Resume, Restart, Main menu and sound toggle.
  Open the shop, change an order and pause with P. The menu appears instantly. All shop
  controls stay dim and inactive behind the pause menu. Resume over the
  overlapping part of the window and verify the same order is still there.
- **gameover** opens at zero heart HP. Play again, Space or Enter starts
  a fresh run. Title returns to the opening menu.

## Rules

- Each run starts with 9 plasma. Each direct heart outlet generates 1.5/s.
  The Aortic Bulb (50 plasma, 60 HP) multiplies flow by 1.5. Two in series
  supply 3.375/s. A Junction (20 plasma, 40 HP) forwards its input unchanged.
  Both split output equally among branches. Only the guard's inlet and unused
  terminal output enter the wallet. Destroying a vessel interrupts supply
  downstream. Reconnect the orphan to a live source to restore it.
- The heart and supplied vessels heal 1 HP every 5 seconds while damaged.
  Walk and dash into the upper vessels. The entire implanted heart blocks the Guard.
- The Rib (30 plasma, 150 HP) blocks movement and shots along its ground pad and
  five bone roots. It needs no supply. Enemies can attack it and resume after it falls.
- Shots cost 0.015 plasma and deal 10 damage at 900 px/s. Each kill has
  a 15% chance of dropping a bead. Enter its 88 px range to attract it.
  Collection adds 5 plasma on contact, even if the guard dashes away mid-pull.
- The first enemies spawn at 6, 13 and 19.3 seconds. Intervals shorten to
  1.6 seconds by 60 seconds. Every fourth enemy is purple (50 HP and
  5 damage, versus 30 HP and 4 damage). Enemies prefer nearby structures
  within 150 px, attack once per second and retarget after destruction.
  Both enemies walk on two frames and stop at contact. Watch the feet and
  trailing arm. Each death leaves one of two stains for 2 seconds, then
  fades over 4 seconds. Enemies currently ignore the guard.

## Source map

- main.ts boots the game. scenes/ owns screen lifetimes. debug.ts registers cheats.
  input.ts samples controls and manages the cursor. ui/debugMenu.ts owns the debug panel.
- arena.ts owns movement, spawning and combat. pickups.ts owns plasma drops.
  collision.ts handles footprints and sweeps. targeting.ts selects objectives.
  vascular.ts holds the catalog, transactions and directed flow network.
- arenaView.ts syncs frame animations and depth. vein.ts draws links and
  pulses. effects.ts owns particles and decals. art.ts prepares overlays.
  art/sprites.ts maps approved frames, origins and sizes. assets.json and
  manifest.json load and ship [the approved PNGs](../design/art/README.md).
- audio.ts mixes [local effects](../design/audio/README.md) and stops the flow loop on pause or exit.
- ui/market.ts handles the HUD, interaction hints and build mode. ui/shop.ts
  and ui/shopArt.ts build the shop. ui/healthBars.ts anchors meters and
  ui/theme.ts defines styles. manifest.json and manifest.lock.json pin packs.
- Inspect IDs include market, shop, tab-market, tab-pharma, tab-demon, more-junction, less-junction, buy-bulb, buy-junction, buy-rib,
  scroll-down, scroll-up, close-shop, pause-overlay, preview, footprint, structure, player, heart, vein, links, cursor, shot, enemy, pickup and splat.
