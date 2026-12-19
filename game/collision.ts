import type { Arena, Point } from './arena.js';

export type Circle = Point & { radius: number };

const MAX_SLIDES = 4;
const TANGENT_EPSILON = 1e-8;
// Measured in the static heart's 512 px source, relative to the visible center.
// The entire silhouette blocks movement, placement and shots.
const HEART_PARTS = [
    [0, 48, 164], [-67, 39, 133], [68, 39, 133],
    [-137, -10, 82], [137, -10, 82],
    [-82, -127, 64], [-105, -84, 72], [65, -125, 87], [110, -97, 72],
    [-20, -82, 62],
];

export function heartGeometry(x: number, y: number, size: number)
{
    const scale = size / 512;
    const circle = ([dx, dy, r]: number[]) => ({ x: x + dx * scale, y: y + dy * scale, radius: r * scale });
    return { radius: 220 * scale, parts: HEART_PARTS.map(circle) };
}

export const JUNCTION_WIDTH = 56;
export const RIB_WIDTH = 112;
export const RIB_ORIGIN: [number, number] = [755, 784];
export const RIB_SHADOW: [number, number] = [106, 44];
type StructureKind = 'bulb' | 'junction' | 'rib';

function scaledParts(parts: number[][], scale: number, ox = 0, oy = 0): Circle[]
{
    return parts.map(([x, y, radius]) => ({ x: (x - ox) * scale, y: (y - oy) * scale, radius: radius * scale }));
}

// Overlapping circles approximate the silhouettes for the existing circle sweeps.
const STRUCTURE_PARTS: Record<StructureKind, Circle[]> = {
    bulb: [
        { x: 3, y: -2, radius: 25 }, { x: -11, y: -11, radius: 18 },
    ],
    junction: scaledParts([
        [0, 0, 183], [0, -108, 112], [0, 106, 113],
        [-94, -34, 116], [94, -34, 116], [-80, 67, 110], [80, 67, 110],
    ], JUNCTION_WIDTH / 512),
    rib: scaledParts([
        // Follow the red ground pad, then add the five bone roots above its edge.
        [240, 719, 82], [340, 785, 70], [455, 811, 82], [594, 832, 86],
        [754, 835, 119], [914, 832, 86], [1054, 810, 82], [1170, 785, 70], [1269, 716, 81],
        [250, 658, 86], [474, 686, 103], [760, 712, 107], [1034, 687, 103], [1260, 657, 85],
    ], RIB_WIDTH / 1536, ...RIB_ORIGIN),
};

export function footprint(at: Point, kind: StructureKind, vertical = false): Circle[]
{
    return STRUCTURE_PARTS[kind].map(({ x, y, radius }) => ({
        x: at.x + (vertical ? -y : x), y: at.y + (vertical ? x : y), radius,
    }));
}

export function gapTo(parts: Circle[], at: Point, radius: number): number
{
    let gap = Infinity;
    for (const part of parts) {
        gap = Math.min(gap, Math.hypot(part.x - at.x, part.y - at.y) - part.radius - radius);
    }
    return gap;
}

/** Stop at the first intersection along a whole movement, even during a dash. */
export function sweep(from: Point, radius: number, to: Point, solids: Circle[])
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
    const solids = heart.parts.concat(network.structures.flatMap(b => b.parts));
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
