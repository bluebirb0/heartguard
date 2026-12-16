import { game } from '../engine.js';
import { createArena, stepArena } from '../arena.js';
import { createArenaView } from '../arenaView.js';
import { createMarket } from '../ui/market.js';
import { installPlayCursor, readPlayInput } from '../input.js';

// Display preference survives restarts, unlike the run's combat state.
let showDetails = false;

export const Play = {
    name: 'play',
    enter(): void {
        const arena = createArena(game.screen.width, game.screen.height, () => game.rng.next());
        const market = createMarket(arena);
        const cursor = installPlayCursor();
        const net = arena.network;
        game.inspect.state(() => ({
            mode: market.mode, showDetails, elapsed: arena.elapsed,
            dashCooldown: arena.dashCooldown, balance: net.balance, income: net.income,
            source: net.playerSource, flow: net.playerRate, shots: arena.shots, player: arena.player,
            structures: net.structures.map(({ stock, ...body }) => ({ ...body, kind: stock.texture })),
            heart: { x: arena.heart.x, y: arena.heart.y, hp: arena.heart.hp, maxHp: arena.heart.maxHp },
            spawned: arena.spawned, enemies: arena.enemies,
            projectiles: arena.projectiles.shots,
        }));
        game.background.picture('tissue', 'cover');
        const render = createArenaView(arena);
        render(null, showDetails, true);
        game.ui.pauseButton({ tabIndex: -1 });
        game.ui.muteButton({ tabIndex: -1 });

        game.step('play', dt => {
            const input = readPlayInput();
            market.handle(input);
            if (input.pause || input.escape) {
                game.scenes.push('pause');
                return;
            }
            if (input.toggleDetails) showDetails = !showDetails;
            stepArena(arena, input.move, input.aim, input.fire, dt, input.dash);
            if (arena.heart.hp === 0) {
                game.scenes.go('gameover');
                return;
            }
            market.update(input, showDetails);
            const combat = market.mode === 'combat' && !game.ui.hot;
            cursor(combat);
            render(input.aim, showDetails, combat);
        });
    },
    exit(): void {
        game.inspect.state(null);
    },
};
