import { game } from './engine.js';
import type { Point } from './arena.js';

const MAX_BEND = 58;

/** Rotate a narrow strip between the two anchors instead of repainting a screen-sized canvas. */
export function createVein(heart: Point, player: Point)
{
    const width = Math.ceil(Math.hypot(game.screen.width, game.screen.height) / 2) + 12;
    const vein = game.graphics({ id: 'vein', layer: 'world', width, height: MAX_BEND * 2 + 16 });
    vein.handle.z = -3;
    const lag = { ...player };
    let previousLength = -1, previousBend = 0;

    return (dt: number): void => {
        const dx = player.x - heart.x, dy = player.y - heart.y;
        const length = Math.hypot(dx, dy);
        const ease = 1 - Math.exp(-8 * dt);
        lag.x += (player.x - lag.x) * ease;
        lag.y += (player.y - lag.y) * ease;
        vein.handle.visible = length > 1;
        if (!vein.handle.visible) return;
        vein.handle.x = (player.x + heart.x) / 2;
        vein.handle.y = (player.y + heart.y) / 2;
        vein.handle.rot = Math.atan2(dy, dx);

        // Only the curve trails movement. Both endpoints stay fixed to their owners.
        const drift = ((lag.y - player.y) * dx - (lag.x - player.x) * dy) / length;
        const slack = Math.min(MAX_BEND, length * 0.24);
        const bend = Math.round(slack + drift * 0.9);
        if (length === previousLength && bend === previousBend) return;
        previousLength = length;
        previousBend = bend;
        vein.clear().draw(g => {
            g.translate((width - length) / 2, vein.height / 2);
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(0, 0);
            g.quadraticCurveTo(length * 0.55, bend, length, 0);
            for (const [size, color] of [[10, '#520b18'], [7, '#aa1b22'], [4, '#e43229'], [1.5, '#ff7151']] as const) {
                g.lineWidth = size;
                g.strokeStyle = color;
                g.stroke();
            }
        });
    };
}
