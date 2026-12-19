# HeartGuard

## Play and test

Run `npm run serve` for the 1280 × 720 arena. Try
`npm run play -- "key Enter; wait 0.5; key KeyB; shot shop; inspect"`.
Use `cheat screen play` for a fresh run. The other screen cheats are
`title` and `gameover`. Close the controlled browser with `npm run play -- stop`.

- **title** starts a run with Start run, Space or Enter.
- **play** starts at (896, 504). Move with WASD or arrows, aim with the mouse
  and hold left click to fire. Hold a movement key and release it during a
  right-click to check that the guard stops and the context menu stays closed.
- **Space** dashes up to 150 px along the movement direction, or toward the
  pointer when standing still. The blue bar refills in 1.8 s. Walk, dash
  and shoot into the heart at (640, 360) or any structure to check blocking.
- **B** or the upper-right Market button opens the live shop. Use the wheel
  or arrows to scroll. Pharma and Demon are previews for later progression.
  Choose a quantity with minus or plus, then Buy. Click once per placement.
  The whole order must be affordable. Only valid placements cost plasma.
  Esc or B cancels the remainder. The close button also dismisses the shop.
- Try a Graft at (841, 504) and press **E** within 26 px of its edge to
  supply it. An unpowered vessel gets its inlet from your previous source.
  E near a powered vessel or the heart transfers only the guard's inlet.
  E in open space detaches. A detached guard walks at 40% speed and cannot
  fire. Approach a supplied vessel or the heart and press E to reconnect.
- **R** toggles world-space health bars, flow labels and total income.
  Labels can overlap and move out of view. Check the top-left spawn lane.
  Detail mode survives retries. The dash meter is always on.
- **pause** opens via P, the upper-right pause button or Esc outside the
  shop and placement. Test Resume, Restart, Main menu and sound toggle.
- **gameover** opens at zero heart HP. Play again, Space or Enter starts
  a fresh run. Title returns to the opening menu.

## Rules

- Each run starts with 600 plasma. Each direct heart outlet generates
  100/s. The Aortic Bulb costs 1800, has 60 HP and multiplies flow by 1.5.
  Two in series supply 225/s. A Capillary Graft (600, 40 HP) and an Arterial
  Knot (1050, 150 HP) forward their input unchanged. All split output
  equally across downstream links. Only the guard's inlet and unused
  terminal output enter the wallet. Destroying a vessel interrupts supply
  downstream. Reconnect the orphan to a live source to restore it.
- Shots cost 1 plasma and deal 10 damage at 900 px/s. Enemies arrive every
  1.6 seconds after two initial spawns. Every fourth is purple (50 HP and
  5 damage, versus 30 HP and 4 damage). Enemies prefer nearby structures
  within 150 px, attack once per second and retarget after destruction.
  Death stains fade over 4.3 seconds. Enemies currently ignore the guard.
- Each enemy kill has a 15% chance of dropping a bead worth 5 plasma.
  Move within 88 px to attract it.

## Source map

- main.ts boots the game. scenes/ owns screen lifetimes. debug.ts registers
  the screen cheat. input.ts samples controls and manages the play cursor.
- arena.ts owns movement, spawning and combat. collision.ts defines the
  heart shape and swept motion. targeting.ts chooses enemy objectives.
  vascular.ts holds the catalog, transactions and directed flow network.
- arenaView.ts syncs frame animations and depth. vein.ts draws links and
  pulses. effects.ts owns particles and decals. art.ts and art/ paint sheets.
- ui/market.ts handles the HUD, interaction hints and build mode. ui/shop.ts
  and ui/shopArt.ts build the shop. ui/healthBars.ts anchors meters and
  ui/theme.ts defines styles. manifest.json and manifest.lock.json pin packs.
- Inspect IDs include market, shop, tab-market, tab-pharma, tab-demon,
  more-graft, less-graft, buy-bulb, buy-graft, buy-knot, scroll-down,
  scroll-up, close-shop, preview, footprint, structure, player, heart, vein,
  links, cursor, shot, enemy and splat.
