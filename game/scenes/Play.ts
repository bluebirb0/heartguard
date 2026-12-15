import { game } from '../engine.js';
import { createArena, movePlayer } from '../arena.js';
import { createArenaView } from '../arenaView.js';
import { readPlayInput } from '../input.js';

export const Play = {
    name: 'play',
    enter(): void {
        const arena = createArena(game.screen.width, game.screen.height);
        game.inspect.state(() => arena);
        game.background.color('#10162a');
        const render = createArenaView(arena);
        render(game.input.pointer);
        game.ui.pauseButton({ tabIndex: -1 });
        game.ui.muteButton({ tabIndex: -1 });

        game.step('play', dt => {
            const input = readPlayInput();
            if (input.pause) {
                game.scenes.push('pause');
                return;
            }
            movePlayer(arena, input.move, dt);
            render(input.pointer);
        });
    },
    exit(): void {
        game.inspect.state(null);
    },
};
