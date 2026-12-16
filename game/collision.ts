import type { Arena, Point } from './arena.js';

type Circle = Point & { radius: number };

const MAX_SLIDES = 4;
const TANGENT_EPSILON = 1e-8;
// Offsets from the 112px heart's center. The muscle, base and vessels share a
// stationary outline so its pulse never pushes a resting guard out of position.
const HEART_PARTS = [
    [-2, 10, 44], [-27, 2, 25], [-29, 22, 21], [23, 22, 22],
    [-3, -24, 24], [-35, -32, 10], [-20, -42, 11], [-2, -42, 13],
    [14, -37, 11], [35, -19, 13], [39, -7, 12],
];

export function heartParts(x: number, y: number): Circle[]
{
    return HEART_PARTS.map(([dx, dy, radius]) => ({ x: x + dx, y: y + dy, radius }));
}

export function heartGap(heart: Arena['heart'], at: Point, radius: number): number
{
    let gap = Infinity;
    for (const part of heart.parts) {
        gap = Math.min(gap, Math.hypot(part.x - at.x, part.y - at.y) - part.radius - radius);
    }
    return gap;
}

/** Stop at the first intersection along a whole movement, even during a dash. */
function sweep(from: Point, radius: number, to: Point, solids: Circle[])
{
    const dx = to.x - from.x, dy = to.y - from.y;
    const lengthSq = dx * dx + dy * dy;
    let t = 1;
    let blocker: Circle | undefined;
    for (const solid of solids) {
        const x = solid.x - from.x, y = solid.y - from.y;
        const along = x * dx + y * dy;
        if (along <= 0) continue;
        // Expand each obstacle by the moving body's radius, then cast its center.
        const across = x * dy - y * dx;
        const discriminant = (solid.radius + radius) ** 2 * lengthSq - across ** 2;
        if (discriminant <= TANGENT_EPSILON * lengthSq) continue;
        const entry = Math.max(0, (along - Math.sqrt(discriminant)) / lengthSq);
        if (entry >= t) continue;
        t = entry;
        blocker = solid;
    }
    return { x: from.x + dx * t, y: from.y + dy * t, blocker };
}

export function contactPoint(from: Point, radius: number, target: Circle & { parts?: Circle[] }): Point
{
    const { x, y } = sweep(from, radius, target, target.parts ?? [target]);
    return { x, y };
}

export function slidePlayer({ player, heart, network, width, height }: Arena, direction: Point, distance: number): void
{
    if (!direction.x && !direction.y) return;
    const solids = heart.parts.concat(network.structures);
    const r = player.radius;
    const end = { x: player.x + direction.x * distance, y: player.y + direction.y * distance };
    for (let i = 0; i < MAX_SLIDES; i++) {
        end.x = Math.max(r, Math.min(width - r, end.x));
        end.y = Math.max(r, Math.min(height - r, end.y));
        const { x, y, blocker } = sweep(player, r, end, solids);
        player.x = x;
        player.y = y;
        if (!blocker) return;
        // Strip only the inward component of the remaining movement. Sweep
        // again in case the tangent runs into a second structure or vessel.
        const nx = x - blocker.x, ny = y - blocker.y;
        const projection = ((end.x - x) * nx + (end.y - y) * ny) / (r + blocker.radius) ** 2;
        end.x -= projection * nx;
        end.y -= projection * ny;
    }
}
