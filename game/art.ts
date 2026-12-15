import { game } from './engine.js';
import { paintHeart } from './art/heart.js';
import { type Brush, gradient, halo, line, oval, shape } from './art/paint.js';
import { paintTissue } from './art/tissue.js';

function paintEnemy(g: Brush): void
{
    const body = 'M6 12 C8 -2 26 -2 28 12 C35 16 34 24 28 21 C31 30 24 34 21 28 C20 35 13 35 12 28 C7 34 2 29 6 21 C0 25 -1 16 6 12Z';
    shape(g, body, gradient(g, 1, 32, '#ec9886', '#b76067', '#773347'), '#330b18', 2);
    line(g, 'M10 9 Q12 5 16 5', '#ffb5a0', 2.2);
    oval(g, 19, 5, 1, 1, '#ffb5a0');
    oval(g, 23, 19, 3, 2, '#8f37434d');
    oval(g, 10, 15, 1.25, 1.65, '#260a13');
    oval(g, 16, 15, 1.25, 1.65, '#260a13');
}

function paintGuard(g: Brush): void
{
    const armor = gradient(g, 1, 26, '#ff8961', '#ff3525', '#921228');
    const legs = 'M8 23 Q4 25 5 30 M13 24 L12 30 M21 23 Q24 25 24 30';
    line(g, legs, '#340817', 4);
    line(g, legs, '#de3826', 1.6);
    shape(g, 'M10 15 C-1 15 0 26 8 25 C14 30 21 29 24 21 L20 14Z', armor);
    shape(g, 'M5 10 C3 7 9 1 16 1 Q28 1 29 10 L28 17 Q25 21 12 20 Q2 18 5 10Z', armor);
    line(g, 'M9 7 Q12 3 18 4 M21 4 L23 5', '#ffebba', 1.5);
    shape(g, 'M17 10 H29 Q31 10 30 16 L17 17 Q10 15 17 10Z', '#410a18', '#930d19', 1.6);
    for (const x of [20, 27]) oval(g, x, 13.5, 1, 1.5, '#fff7b4');
    oval(g, 8, 19.5, 2, 1, '#ff8757', -0.6);
}

export function paintArt(): void
{
    game.paint('tissue', 1280, 720, paintTissue, { res: 1 });
    game.paint('heart', 112, 112, paintHeart);
    game.paint('guard', 32, 32, paintGuard);
    game.paint('germ', 34, 34, paintEnemy);
    game.paint('aura', 340, 340, g => {
        halo(g, 170, 170, 170, '#ff351f9c');
        halo(g, 170, 170, 96, '#ff4522b0');
    });
    game.paint('shade', 48, 16, g => oval(g, 24, 8, 23, 7, '#21041075'));
    game.paint('blaster', 24, 11, g => {
        shape(g, 'M2 3 L21 1 L22 9 L2 10Z', gradient(g, 1, 9, '#b6715a', '#633139', '#351321'));
        line(g, 'M18 3 L18 7', '#341121', 2);
        line(g, 'M6 6 L13 5.5', '#ff563d', 2);
        line(g, 'M7 6 L12 5.5', '#ffd288', 0.8);
        oval(g, 4, 7, 4, 4, '#440a11');
        oval(g, 4, 6, 3, 3, '#ef3929');
    });
    game.paint('blood', 24, 24, g => {
        halo(g, 12, 12, 12, '#ff361d9d');
        oval(g, 12, 12, 5, 5, '#950817');
        oval(g, 12, 12, 4.5, 4.5, '#ff392a');
        oval(g, 11, 10, 1.9, 1.1, '#ffe7ae', -0.6);
    });
    game.paint('sight', 32, 32, g => {
        for (const [color, w] of [['#460819', 4], ['#ffefcf', 1.7]] as const) {
            g.strokeStyle = color;
            g.lineWidth = w;
            g.beginPath();
            g.arc(16, 16, 9, 0, Math.PI * 2);
            g.stroke();
            line(g, 'M16 2 V9 M16 23 V30 M2 16 H9 M23 16 H30', color, w);
        }
        oval(g, 16, 16, 1.4, 1.4, '#fff2d4');
    });
}
