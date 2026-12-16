import { geom } from '@phaser-ae/maths';
import type { Arena, Body, Enemy } from './arena.js';
import { contactPoint } from './collision.js';

const STRUCTURE_RANGE = 150; // gap between hitboxes
const SWITCH_MARGIN = 16;
const TANGENCY_EPSILON = 1e-6;

type Target = Body & { id: number };

/** Nearby structures draw attacks if the route to their rim clears the heart. */
export function selectTarget({ heart, network }: Arena, enemy: Enemy): Target
{
    let target: Target = heart;
    let best = Infinity;
    for (const structure of network.structures) {
        if (structure.hp <= 0) continue;
        const gap = Math.hypot(structure.x - enemy.x, structure.y - enemy.y) - structure.radius - enemy.radius;
        if (gap > STRUCTURE_RANGE) continue;
        // Keep the current approach when two structures are almost equidistant.
        const score = gap - (enemy.targetId === structure.id ? SWITCH_MARGIN : 0);
        if (score >= best) continue;
        const contact = contactPoint(enemy, enemy.radius, structure);
        if (heart.parts.some(part =>
            geom.segmentHitsCircle(enemy, contact, part, part.radius + enemy.radius - TANGENCY_EPSILON))) continue;
        target = structure;
        best = score;
    }
    if (target.id !== enemy.targetId) {
        enemy.targetId = target.id;
        enemy.contact = contactPoint(enemy, enemy.radius, target);
    }
    return target;
}
