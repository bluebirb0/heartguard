import { game } from './engine.js';
import { fill, halo, line, oval } from './art/paint.js';

// Only reusable lighting masks, particle ink and the technical reticle.
export function paintOverlays(): void
{
    game.paint('aura', 340, 340, g => {
        halo(g, 170, 170, 170, '#ec21246b');
        halo(g, 170, 170, 96, '#ff502fa3');
    });
    game.paint('shade', 48, 16, g => oval(g, 24, 8, 23, 7, '#21041075'));
    game.paint('fleck', 12, 8, g => fill(g, 'M0 6 Q3 6 4 3 C6 -1 13 0 11 4 Q10 7 7 6 Q4 8 0 6Z', '#ffffff'));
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
