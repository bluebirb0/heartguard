# Heartguard

Defend the heart in a fixed 1280 × 720 Phaser AE arena. Move with WASD or
the arrow keys, aim with the mouse and hold left click to fire. Press Space to
dash in the movement direction or toward the pointer when stationary.
The blue bar shows dash recovery. Open the market with B, scroll through
the structures, choose a quantity and click Buy. Place each vessel with
a click and press E nearby to connect it. Only placed vessels cost plasma.
Press E in open space to detach. Use R to inspect flow and health, Esc
to cancel construction and P to pause.

## Local development

Use Node.js 20 or newer. In the initialized workspace, run
`npm run serve` and open http://localhost:4173. The first run needs
network access for the UI fonts.

| Command | Purpose |
| --- | --- |
| `npm run build` | Bake the engine bindings, check types and imports, and bundle into dist/ |
| `npm run smoke` | Build and exercise the game in a headless browser |
| `npm run play -- "shot"` | Inspect the current scene in a controlled browser |
| `npm run play -- stop` | Close the controlled browser |

## Fresh checkout

Git stores the source and pack lockfile. Phaser AE installs the engine,
project link and packs locally. A root npm install alone cannot restore them.

With access to the [Heartguard design](https://phaser.io/agent/heartguard),
create a local build in an empty sibling folder. From the fresh checkout
on macOS, run the following once. This registers a new build with Phaser AE.
Use a new sibling path if the one below already exists.

```sh
npx -y @phaser-ae/cli@0.8.1 build heartguard ../heartguard-runtime
mv ../heartguard-runtime/phaser ../heartguard-runtime/.phaser .
mv ../heartguard-runtime/game/node_modules game/
npm run packs -- add bars actors projectile-patterns
npm run build
npm run smoke
```

The original workspace used engine v3-82bf126. The service may supply a
newer release. Review any pack lockfile changes before committing.
If Chromium is missing, run `npx -y @phaser-ae/cli@0.8.1 doctor --fix`.

## Working on the game

Start with [the scene map and controls](game/NOTES.md) and
[the starter conventions](game/README.md). Keep scene lifecycle code in
game/scenes/ and shared input in game/input.ts. Add gameplay modules as
features need them. Use `npm run packs -- add <id>` for new packs.
The build regenerates game/engine.ts and game/docs/ from the manifest.
Keep engine internals and account settings local.

The CLI reports that it collects prompt summaries. Set
`PHASER_AE_NO_PROMPTS=1` to opt out.
