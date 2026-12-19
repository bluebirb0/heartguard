import { game } from '../engine.js';
import { type Brush, fill, gradient, line, oval } from '../art/paint.js';

export const PAGE_WIDTH = 486;
export const PAGE_HEIGHT = 546;

function horns(g: Brush, ink: string): void
{
    for (const side of [1, -1]) {
        g.save();
        g.translate(20, 0);
        g.scale(side, 1);
        fill(g, 'M4 15 C8 -3 26 1 17 21 C19 8 11 7 9 18 L5 25 L2 36 H-.5 V13Z', ink);
        fill(g, 'M2 26 Q2 19 9 19 Q8 24 2 26', ink === '#650d10' ? '#fac372' : '#84131a');
        g.restore();
    }
}

function ornaments(g: Brush): void
{
    g.lineCap = 'round';
    fill(g, 'M2 55 C42 33 100 68 199 48 C120 71 55 40 2 55', '#8a1515');
    line(g, 'M162 54 Q197 54 210 46 T242 38 M213 44 Q221 42 224 34 M187 52 Q221 47 236 55 M222 51 Q232 50 240 46', '#9c2518', 1.25);
    fill(g, 'M0 106 Q115 102 233 106 Q402 102 486 106 V112 Q385 109 258 111 Q119 109 0 112Z', '#7c1315');
    line(g, 'M7 107 Q118 104 230 107 T478 107', '#d7482f', 1.2);
    for (const side of [1, -1]) {
        g.save();
        if (side < 0) { g.translate(PAGE_WIDTH, 0); g.scale(-1, 1); }
        line(g, 'M8 500 C17 520 32 503 43 524 Q49 534 80 532 L244 531 M42 523 Q28 509 10 524 M27 513 Q19 508 22 498 M45 526 Q26 523 23 532', '#9d2418', 1.6);
        line(g, 'M42 498 Q62 494 110 497 L244 496', '#ac351e', 1);
        g.restore();
    }
}

export function paintShopArt(): void
{
    game.paint('market-ink', PAGE_WIDTH, PAGE_HEIGHT, ornaments);
    game.paint('vein-corner', 60, 60, g => {
        g.lineCap = 'round';
        line(g, 'M52 3 Q54 14 42 14 C33 14 34 26 24 24 Q13 20 5 35 M38 16 Q33 18 26 14 T12 16 M27 24 Q31 29 22 35 M46 14 Q38 23 50 31 M41 22 Q38 29 41 35 T40 51 M42 34 Q46 38 48 44 M25 13 Q26 9 32 7', '#c855316b', 1.7);
    });
    game.paint('medallion', 140, 140, g => {
        oval(g, 70, 70, 60, 60, gradient(g, 10, 130, '#75101b', '#c23629', '#740c10'));
        g.beginPath();
        g.arc(70, 70, 63, 0, 2 * Math.PI);
        g.lineWidth = 1.7;
        g.strokeStyle = '#b1331c';
        g.stroke();
        for (let i = 0; i < 4; i++) {
            g.save();
            g.translate(70, 70);
            g.rotate(i * Math.PI / 2);
            fill(g, 'M0 -70L8 -63L0 -53L-8 -63Z', '#ffda86');
            fill(g, 'M0 -70L6 -63L0 -56L-6 -63Z', '#ac2818');
            g.restore();
        }
        oval(g, 70, 112, 37, 7, '#44061485');
    });
    game.paint('horns', 40, 40, g => horns(g, '#650d10'));
    game.paint('horns-gold', 40, 40, g => horns(g, '#ffd589'));
}
