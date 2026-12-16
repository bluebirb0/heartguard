import { game } from '../engine.js';

export const Pause = {
    name: 'pause',
    enter(): void {
        const W = game.screen.width, H = game.screen.height;
        const canvas = game.kernel.canvas;
        if (canvas) canvas.style.cursor = 'default';
        const sight = game.roster.byId('cursor');
        if (sight) sight.visible = false;
        // The game dimmed beneath, then the menu, which drops in.
        game.ui.panel({ anchor: 'center', w: W, h: H, safeArea: false, style: { fill: '#170412c9', radius: 0, border: 0, bevel: 0, gloss: 0, shadow: 0 } });
        const menu = game.ui.window({ anchor: 'center', w: Math.min(W - 96, 350), h: 'auto', style: 'dark', title: 'Paused', titleHeight: 76, layout: { padding: 24, gap: 14, align: 'stretch' } });
        game.ui.button({ parent: menu, h: 62, text: 'Resume', style: 'good', icon: 'play', onClick: () => game.scenes.pop() });
        game.ui.button({ parent: menu, h: 54, text: 'Restart', icon: 'restart', onClick: () => game.scenes.go('play') });
        game.ui.button({ parent: menu, h: 54, text: 'Main menu', icon: 'home', onClick: () => game.scenes.go('title') });
        game.ui.muteButton();
        menu.ui.y = -H;
        game.tween.to(menu.ui, { y: 0 }, { duration: 0.35, ease: 'easeOutQuad' });
        game.step('pause', () => {
            if (game.input.keyPressed('Escape') || game.input.keyPressed('KeyP')) game.scenes.pop();
        });
    },
};
