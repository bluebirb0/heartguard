import { game } from './engine.js';
import { paintBulb } from './art/bulb.js';
import { ENEMY_FRAMES, paintGerm, paintPurple } from './art/enemy.js';
import { GUARD_FRAMES, paintBlaster, paintGuard } from './art/guard.js';
import { HEART_FRAMES, paintHeart } from './art/heart.js';
import { halo, line, oval } from './art/paint.js';
import { paintGraft, paintKnot } from './art/structures.js';
import { paintTissue } from './art/tissue.js';

export function paintArt(): void
{
    game.paint('tissue', 1280, 720, paintTissue, { res: 1 });
    game.paint('heart', 112, 112, paintHeart, { frames: HEART_FRAMES });
    game.paint('guard', 32, 32, paintGuard, { frames: GUARD_FRAMES });
    game.paint('bulb', 58, 58, paintBulb, { frames: 2 });
    game.paint('graft', 44, 44, paintGraft, { frames: 2 });
    game.paint('knot', 54, 54, paintKnot, { frames: 2 });
    game.paint('germ', 34, 34, paintGerm, { frames: ENEMY_FRAMES });
    game.paint('purple', 40, 40, paintPurple, { frames: ENEMY_FRAMES });
    game.paint('aura', 340, 340, g => {
        halo(g, 170, 170, 170, '#ec21246b');
        halo(g, 170, 170, 96, '#ff502fa3');
    });
    game.paint('shade', 48, 16, g => oval(g, 24, 8, 23, 7, '#21041075'));
    game.paint('blaster', 24, 11, paintBlaster);
    game.paint('blood', 24, 24, g => {
        halo(g, 12, 12, 9, '#ff361d9d');
        oval(g, 12, 12, 3.5, 3.5, '#950817');
        oval(g, 12, 12, 3, 3, '#ff392a');
        oval(g, 11.3, 10.8, 1.4, 0.85, '#ffe7ae', -0.6);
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
