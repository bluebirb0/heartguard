import { game } from '../engine.js';
import { createArena, stepArena } from '../arena.js';
import { createArenaView } from '../arenaView.js';
import { createRunAudio } from '../audio.js';
import { setDebugArena } from '../debug.js';
import { createMarket } from '../ui/market.js';
import { createDebugMenu } from '../ui/debugMenu.js';
import { installPlayCursor, readPlayInput } from '../input.js';

// Display preference survives restarts, unlike the run's combat state.
let showDetails = false;

export const Play = {
    name: 'play',
    enter(): void {
        const arena = createArena(game.screen.width, game.screen.height, () => game.rng.next());
        setDebugArena(arena);
        const market = createMarket(arena);
        const cursor = installPlayCursor();
        const net = arena.network;
        game.inspect.state(() => ({
            mode: market.mode, showDetails, elapsed: arena.elapsed,
            debug: { ...arena.debug, infinitePlasma: net.infinitePlasma }, spawnClock: arena.spawnClock,
            dashCooldown: arena.dashCooldown, balance: net.balance, income: net.income,
            source: net.playerSource, flow: net.playerRate, shots: arena.shots, player: arena.player,
            structures: net.structures.map(({ stock, ...body }) => ({ ...body, kind: stock.texture })),
            heart: { x: arena.heart.x, y: arena.heart.y, hp: arena.heart.hp, maxHp: arena.heart.maxHp },
            spawned: arena.spawned, nextSpawn: arena.nextSpawn, enemies: arena.enemies, pickups: [...arena.pickups],
            projectiles: arena.projectiles.shots,
        }));
        game.background.picture('tissue', 'cover');
        const render = createArenaView(arena);
        const audio = createRunAudio(arena);
        const pause = () => {
            audio.silence();
            game.scenes.push('pause');
        };
        render(null, showDetails, true);
        game.ui.pauseButton({ tabIndex: -1, onClick: pause });
        game.ui.muteButton({ tabIndex: -1 });
        const debug = createDebugMenu(arena);

        game.step('play', dt => {
            const input = readPlayInput();
            if (input.toggleDebug) debug.toggle();
            const overDebug = debug.handlePointer(input);
            market.handle(input);
            if (input.pause || input.escape) {
                pause();
                return;
            }
            if (input.toggleDetails) showDetails = !showDetails;
            stepArena(arena, input.move, input.aim, input.fire, dt, input.dash);
            audio.step();
            if (arena.heart.hp === 0) {
                game.scenes.go('gameover');
                return;
            }
            market.update(input, showDetails, dt);
            const combat = market.mode === 'combat' && !overDebug && !game.ui.hot;
            cursor(combat);
            render(input.aim, showDetails, combat);
        });
    },
    exit(): void {
        setDebugArena(null);
        game.inspect.state(null);
    },
};
