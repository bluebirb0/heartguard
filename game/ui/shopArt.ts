import { game } from '../engine.js';
import { paintBulb } from '../art/bulb.js';
import { paintGraft, paintKnot } from '../art/structures.js';
import { fill, halo, line, oval } from '../art/paint.js';
import { CATALOG } from '../vascular.js';

export function paintShopArt(): void
{
    const portraits = { bulb: paintBulb, graft: paintGraft, knot: paintKnot };
    for (const stock of CATALOG) {
        game.paint('portrait-' + stock.texture, 140, 140, g => {
            const gold = '#ce8056';
            halo(g, 70, 70, 70, '#e53528a3');
            for (const r of [58, 62]) {
                g.beginPath();
                g.arc(70, 70, r, 0, 2 * Math.PI);
                g.lineWidth = 1;
                g.strokeStyle = '#b0594791';
                g.stroke();
            }
            for (let i = 0; i < 4; i++) {
                g.save();
                g.translate(70, 70);
                g.rotate(i * Math.PI / 2);
                fill(g, 'M0 -69L4 -61L0 -53L-4 -61Z', gold);
                g.restore();
            }
            oval(g, 70, 114, 37, 7, '#10061485');
            g.translate(22, 22);
            const scale = 48 / stock.radius;
            g.scale(scale, scale);
            portraits[stock.texture](g, 1);
        });
    }
    game.paint('horns', 40, 40, g => {
        for (const side of [1, -1]) {
            g.save();
            g.translate(20, 0);
            g.scale(side, 1);
            fill(g, 'M4 15C8 -2 26 2 17 21C20 8 11 7 9 18L5 25L2 36H-0.5V13Z', '#f7c69c');
            fill(g, 'M2 26Q2 19 9 19Q8 24 2 26', '#360f21');
            line(g, 'M1 33L2 30', '#360f21', 1.5);
            g.restore();
        }
    });
}
