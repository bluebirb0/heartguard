import { game } from '../engine.js';
import { type Body, ENEMY_RADIUS } from '../arena.js';

export type Bar = ReturnType<typeof game.bars.create>;

export function healthBar(body: Body, fill: string): Bar
{
    return game.bars.create({
        style: 'flat', layer: 'front', visible: false,
        width: body.radius * 2 + 8, height: body.radius > 25 ? 10 : 6,
        fill, radius: 'pill', track: '#310916', border: 1.4, borderColor: '#2a0610',
        max: body.maxHp, value: body.hp, ease: 0.04,
    });
}

/** Place the heart and player first. Stack nearby enemy bars without moving their owners. */
export function placeBar(bar: Bar, body: Body, placed: Bar[] | null, aboveAttackers: boolean): void
{
    const { width, height } = game.screen;
    bar.value = body.hp;
    bar.visible = placed !== null && body.x >= 0 && body.x <= width && body.y >= 0 && body.y <= height;
    if (!placed || !bar.visible) return;

    // Clear the row of attackers and their own meters above the heart.
    const clearance = aboveAttackers ? 2 * ENEMY_RADIUS + 14 : 0;
    const preferred = Math.max(6, body.y - body.radius - 10 - clearance);
    // Leave room for the pause and sound buttons in the upper right.
    const right = preferred < 78 ? width - 146 : width;
    bar.x = Math.max(bar.width / 2, Math.min(right - bar.width / 2, body.x));
    let y = preferred;
    // At the top edge there may only be room to stack downwards.
    const direction = preferred < 64 ? 1 : -1;
    while (placed.some(other => Math.abs(bar.x - other.x) < (bar.width + other.width) / 2 + 2 &&
        Math.abs(y - other.y) < (bar.height + other.height) / 2 + 2)) {
        y += direction * 10;
    }
    bar.y = y;
    placed.push(bar);
}
