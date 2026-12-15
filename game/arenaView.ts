import { game } from './engine.js';
import type { Arena, Point } from './arena.js';

const BORDER = 4;
const CURSOR_RADIUS = 12;
const CURSOR_CENTER = CURSOR_RADIUS + 3;

function disc(id: string, body: Point & { radius: number }, fill: string, outline: string)
{
    const { x, y, radius: r } = body;
    const shape = game.graphics({ id, layer: 'world', x, y, width: r * 2, height: r * 2 });
    shape.circle(r, r, r, outline).circle(r, r, r - BORDER, fill);
    return shape.handle;
}

export function createArenaView({ heart, player }: Arena)
{
    disc('heart', heart, '#ef4055', '#ff8992');
    const guard = disc('player', player, '#38daca', '#d1fff7');
    const c = CURSOR_CENTER;
    const cursor = game.graphics({
        id: 'cursor', layer: 'front', width: c * 2, height: c * 2,
        x: heart.x, y: heart.y - heart.radius * 2,
    });
    cursor.ring(c, c, CURSOR_RADIUS, 5, '#10162a').ring(c, c, CURSOR_RADIUS, 2, '#ffffff');

    return (pointer: Point | null): void => {
        guard.x = player.x;
        guard.y = player.y;
        if (pointer) {
            cursor.handle.x = pointer.x;
            cursor.handle.y = pointer.y;
        }
    };
}
