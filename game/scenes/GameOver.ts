import { game } from '../engine.js';

export const GameOver = {
    name: 'gameover',
    enter(): void {
        const W = game.screen.width, H = game.screen.height;
        game.background.picture('tissue', 'cover');
        game.ui.label({ anchor: 'center', y: -H * 0.12, w: W - 64, h: 140, text: 'Game over', style: 'heading' });
        game.ui.button({ anchor: 'center', y: H * 0.06, h: 88, text: 'Play again', style: 'good', icon: 'restart', onClick: () => game.scenes.go('play') });
        game.ui.button({ anchor: 'center', y: H * 0.06 + 112, h: 72, text: 'Title', icon: 'home', onClick: () => game.scenes.go('title') });
        game.step('gameover', () => {
            if (game.input.keyPressed('Space') || game.input.keyPressed('Enter')) game.scenes.go('play');
        });
    },
};
