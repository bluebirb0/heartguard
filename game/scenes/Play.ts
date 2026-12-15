import { game } from '../engine.js';
import { createArena, stepArena } from '../arena.js';
import { createArenaView } from '../arenaView.js';
import { readPlayInput } from '../input.js';

// Display preference survives restarts, unlike the run's combat state.
let showDetails = false;

export const Play = {
    name: 'play',
    enter(): void {
        const arena = createArena(game.screen.width, game.screen.height, () => game.rng.next());
        game.inspect.state(() => ({
            showDetails, elapsed: arena.elapsed, heart: arena.heart, player: arena.player,
            spawned: arena.spawned, shots: arena.shots, enemies: arena.enemies,
            projectiles: arena.projectiles.shots,
        }));
        game.background.picture('tissue', 'cover');
        const render = createArenaView(arena);
        render(null, showDetails, 0);
        game.ui.pauseButton({ tabIndex: -1 });
        game.ui.muteButton({ tabIndex: -1 });

        game.step('play', dt => {
            const input = readPlayInput();
            if (input.pause) {
                game.scenes.push('pause');
                return;
            }
            if (input.toggleDetails) showDetails = !showDetails;
            stepArena(arena, input.move, input.aim, input.fire, dt);
            if (arena.heart.hp === 0) {
                game.scenes.go('gameover');
                return;
            }
            render(input.aim, showDetails, dt);
        });
    },
    exit(): void {
        game.inspect.state(null);
    },
};
