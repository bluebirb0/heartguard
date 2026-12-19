import { footprint, gapTo, type Circle } from './collision.js';
import type { Arena, Body, Point } from './arena.js';

export const HEART = 0;
export const OUTLET_RATE = 1.5;
export const CATALOG = [
    { texture: 'bulb', name: 'Aortic Bulb', radius: 29, hp: 60, price: 50, gain: 1.5, rotatable: false,
        description: 'Amplifies incoming plasma.' },
    { texture: 'junction', name: 'Junction', radius: 24, hp: 40, price: 20, gain: 1, rotatable: false,
        description: 'Splits flow between branches.' },
    { texture: 'rib', name: 'Rib', radius: 45, hp: 150, price: 30, gain: 0, rotatable: true,
        description: 'A curved wall that absorbs hits.' },
] as const;
export type Stock = typeof CATALOG[number];
const REACH = 26;
const STARTING_PLASMA = 9;

// The HUD and the transaction checks must agree at fractional income boundaries.
export function available(network: Network): number
{
    return network.infinitePlasma ? Infinity : Math.floor(network.balance + 1e-8);
}

export function plasmaLabel(network: Network): string
{
    return network.infinitePlasma ? 'Unlimited plasma' : available(network) + ' plasma';
}

export type Structure = Body & {
    id: number;
    stock: Stock;
    vertical: boolean;
    parts: Circle[];
    source: number | null;
    input: number;
    output: number;
};

export function createNetwork()
{
    return {
        structures: [] as Structure[],
        nextId: 1, revision: 0,
        playerSource: HEART as number | null,
        playerRate: OUTLET_RATE,
        heartRate: OUTLET_RATE,
        income: OUTLET_RATE,
        balance: STARTING_PLASMA,
        infinitePlasma: false,
    };
}

export type Network = ReturnType<typeof createNetwork>;

export function sourceBody(arena: Arena, id: number | null): Arena['heart'] | Structure | undefined
{
    return id === HEART ? arena.heart : arena.network.structures.find(b => b.id === id);
}

/** Recompute on topology changes only. Each structure has one inlet and zero or more outlets. */
function route(n: Network): void
{
    n.revision++;
    const branches = new Map<number, Structure[]>();
    for (const b of n.structures) {
        b.input = b.output = 0;
        if (b.source === null) continue;
        const children = branches.get(b.source) ?? [];
        children.push(b);
        branches.set(b.source, children);
    }

    n.income = n.playerRate = n.heartRate = 0;
    const queue: { id: number; output: number }[] = [{ id: HEART, output: OUTLET_RATE }];
    for (const node of queue) {
        const children = branches.get(node.id) ?? [];
        const toPlayer = n.playerSource === node.id;
        const count = children.length + Number(toPlayer);
        // Only the player's inlet and unforwarded output enter the wallet.
        if (node.id === HEART) n.heartRate = count * OUTLET_RATE;
        else if (!count) n.income += node.output;
        if (!count) continue;
        const rate = node.id === HEART ? OUTLET_RATE : node.output / count;
        if (toPlayer) {
            n.playerRate = rate;
            n.income += rate;
        }
        for (const child of children) {
            child.input = rate;
            child.output = rate * child.stock.gain;
            queue.push(child);
        }
    }
    if (!n.playerRate) n.playerSource = null;
}

export function advanceNetwork(n: Network, dt: number): void
{
    n.balance += n.income * dt;
    for (const b of n.structures) b.hitFlash = Math.max(0, b.hitFlash - dt);
}

export function placementError(arena: Arena, at: Point, stock: Stock, vertical = false): string | null
{
    if (arena.heart.hp <= 0) return 'Run ended';
    if (available(arena.network) < stock.price) return 'Not enough plasma';
    const parts = footprint(at, stock.texture, stock.rotatable && vertical);
    if (parts.some(({ x, y, radius }) => x < radius || x > arena.width - radius ||
        y < radius || y > arena.height - radius)) return 'Outside arena';
    const overlaps = (b: Circle) => gapTo(parts, b, b.radius) < 0;
    if (arena.heart.parts.some(overlaps) || overlaps(arena.player) ||
        arena.enemies.some(overlaps) || arena.network.structures.some(b => b.parts.some(overlaps))) return 'Space occupied';
    return null;
}

export function placeStructure(arena: Arena, at: Point, stock: Stock, vertical = false): boolean
{
    vertical = stock.rotatable && vertical;
    if (placementError(arena, at, stock, vertical)) return false;
    const n = arena.network;
    if (!n.infinitePlasma) n.balance = Math.max(0, n.balance - stock.price);
    n.structures.push({
        id: n.nextId++, stock, x: at.x, y: at.y, radius: stock.radius, hp: stock.hp, maxHp: stock.hp,
        hitFlash: 0, source: null, input: 0, output: 0, vertical, parts: footprint(at, stock.texture, vertical),
    });
    return true;
}

export function removeStructure(n: Network, id: number): void
{
    n.structures = n.structures.filter(b => b.id !== id);
    for (const b of n.structures) if (b.source === id) b.source = null;
    route(n);
}

/** Distance to the edge, since the guard cannot walk through the heart. */
export function nearbyNode({ player, heart, network }: Arena): number | null
{
    let distance = gapTo(heart.parts, player, player.radius);
    let id: number = HEART;
    for (const b of network.structures) {
        if (!b.stock.gain) continue;
        const d = gapTo(b.parts, player, player.radius);
        if (d < distance || (d === distance && !b.input)) {
            distance = d;
            id = b.id;
        }
    }
    return distance <= REACH ? id : null;
}

export function interact(arena: Arena): string
{
    const n = arena.network;
    const target = nearbyNode(arena);
    if (target === null && n.structures.some(b => !b.stock.gain && gapTo(b.parts, arena.player, arena.player.radius) <= REACH)) {
        return 'Ribs do not carry plasma';
    }
    if (target === n.playerSource) return target === null ? 'Already detached' : 'Already connected';
    let name = 'heart';
    if (target !== null && target !== HEART) {
        const node = n.structures.find(b => b.id === target)!;
        name = node.stock.name;
        // Only graft an unsupplied node to a live parent. Rejoining a live branch
        // moves the player alone, preserving its inlet and ruling out cycles.
        if (!node.input) {
            if (n.playerSource === null) return 'Connect to the heart or a powered vessel first';
            node.source = n.playerSource;
        }
    }
    n.playerSource = target;
    route(n);
    if (target === null) return 'Detached';
    return 'Connected to ' + name;
}
