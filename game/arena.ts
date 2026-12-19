import { chips } from '@phaser-ae/actors';
import { createProjectiles } from '@phaser-ae/projectile-patterns';
import { contactPoint, heartParts, slidePlayer } from './collision.js';
import { attractPlasma, dropPlasma, type PlasmaBead } from './pickups.js';
import { selectTarget } from './targeting.js';
import { HEART, advanceNetwork, createNetwork, removeStructure } from './vascular.js';

const PLAYER_SPEED = 300; // logical pixels per second
const DETACHED_SPEED_FACTOR = 0.4;
const PLAYER_RADIUS = 16;
const PLAYER_HP = 100;
export const DASH_COOLDOWN = 1.8;
const DASH_DURATION = 0.15;
const DASH_SPEED = 1000;
const HEART_RADIUS = 56;
const HEART_HP = 150;
export const ENEMY_RADIUS = 17;
const ENEMIES = {
    basic: { radius: ENEMY_RADIUS, hp: 30, damage: 4 },
    purple: { radius: 20, hp: 50, damage: 5 },
};
const PURPLE_EVERY = 4;
const ENEMY_SPEED = 54;
const ATTACK_INTERVAL = 1;
const SPAWN_INTERVAL = 1.6;
const INITIAL_ENEMIES = 2;
const SPAWN_CANDIDATES = 6;
// One approach from above for every two from each other edge.
const SPAWN_EDGES = ['left', 'bottom', 'right', 'left', 'top', 'right', 'bottom'];
const SHOT_INTERVAL = 0.1;
const BLOOD_SHOT = { kind: 'aimed', count: 1, speed: 900, radius: 3, life: 2.2 } as const;
const SHOT_COST = 1;
const SHOT_DAMAGE = 10;
const HIT_FLASH_SECONDS = 0.12;
const TIME_EPSILON = 1e-9; // Avoid losing a fixed step to cooldown rounding.

export type Point = { x: number; y: number };
export type Body = Point & { radius: number; hp: number; maxHp: number; hitFlash: number };
export type Enemy = Body & {
    id: number; variant: keyof typeof ENEMIES; targetId: number; contact: Point;
    nextAttack: number; vx: number; vy: number;
};
export type Impact = Point & { kind: 'enemy' | 'structure' };

function body(x: number, y: number, radius: number, hp: number): Body
{
    return { x, y, radius, hp, maxHp: hp, hitFlash: 0 };
}

export function createArena(width: number, height: number, random: () => number)
{
    const arena = {
        width, height, random, elapsed: 0,
        heart: { ...body(width / 2, height / 2, HEART_RADIUS, HEART_HP), id: HEART, parts: heartParts(width / 2, height / 2) },
        player: body(width * 0.7, height * 0.7, PLAYER_RADIUS, PLAYER_HP),
        dashDirection: { x: 0, y: 0 }, dashTime: 0, dashCooldown: 0,
        network: createNetwork(),
        enemies: [] as Enemy[], projectiles: createProjectiles(), impacts: [] as Impact[],
        pickups: new Set<PlasmaBead>(),
        nextSpawn: SPAWN_INTERVAL, nextShot: 0, spawned: 0, shots: 0,
    };
    for (let i = 0; i < INITIAL_ENEMIES; i++) spawnEnemy(arena);
    return arena;
}

export type Arena = ReturnType<typeof createArena>;

/** The controls pack supplies a movement vector of length at most one. */
export function movePlayer(arena: Arena, move: Point, dt: number, dash = false, aim: Point | null = null): void
{
    if (dash && arena.dashCooldown <= TIME_EPSILON) {
        const { x, y } = move.x || move.y || !aim ? move : { x: aim.x - arena.player.x, y: aim.y - arena.player.y };
        const length = Math.hypot(x, y);
        if (length > 0) {
            arena.dashDirection = { x: x / length, y: y / length };
            arena.dashTime = DASH_DURATION;
            arena.dashCooldown = DASH_COOLDOWN;
        }
    }
    const burst = Math.min(dt, arena.dashTime);
    if (burst > 0) slidePlayer(arena, arena.dashDirection, DASH_SPEED * burst);
    if (dt > burst) {
        const speed = PLAYER_SPEED * (arena.network.playerSource === null ? DETACHED_SPEED_FACTOR : 1);
        slidePlayer(arena, move, speed * (dt - burst));
    }
    arena.dashTime = arena.dashTime > dt + TIME_EPSILON ? arena.dashTime - dt : 0;
    arena.dashCooldown = arena.dashCooldown > dt + TIME_EPSILON ? arena.dashCooldown - dt : 0;
}

function approachFrom(arena: Arena, edge: string, radius: number)
{
    const along = arena.random();
    const x = edge === 'left' ? -radius : edge === 'right' ? arena.width + radius : along * arena.width;
    const y = edge === 'top' ? -radius : edge === 'bottom' ? arena.height + radius : along * arena.height;
    const contact = contactPoint({ x, y }, radius, arena.heart);
    return { x, y, contact };
}

function spawnEnemy(arena: Arena): void
{
    const edge = SPAWN_EDGES[arena.spawned % SPAWN_EDGES.length];
    const variant = (arena.spawned + 1) % PURPLE_EVERY === 0 ? 'purple' : 'basic';
    const { radius, hp } = ENEMIES[variant];
    // Prefer distinct lanes so enemies remain targetable at the rim, even on the same side.
    let route = approachFrom(arena, edge, radius);
    let best = -Infinity;
    for (let i = 0; i < SPAWN_CANDIDATES; i++) {
        const candidate = i === 0 ? route : approachFrom(arena, edge, radius);
        let gap = Infinity;
        for (const { contact, targetId, radius: otherRadius } of arena.enemies) {
            if (targetId !== arena.heart.id) continue;
            gap = Math.min(gap, Math.hypot(candidate.contact.x - contact.x, candidate.contact.y - contact.y) - otherRadius);
        }
        if (gap > best) {
            route = candidate;
            best = gap;
        }
        if (best >= radius) break;
    }
    arena.enemies.push({ ...body(route.x, route.y, radius, hp), variant, contact: route.contact,
        id: ++arena.spawned, targetId: arena.heart.id, nextAttack: 0, vx: 0, vy: 0 });
}

function damage(target: Body, amount: number): void
{
    target.hp = Math.max(0, target.hp - amount);
    target.hitFlash = HIT_FLASH_SECONDS;
}

function pursueTarget(arena: Arena, enemy: Enemy, dt: number): void
{
    const target = selectTarget(arena, enemy);
    if (!chips.approach(enemy, enemy.contact, ENEMY_SPEED, dt, 0)) return;
    if (arena.elapsed + TIME_EPSILON < enemy.nextAttack) return;
    damage(target, ENEMIES[enemy.variant].damage);
    enemy.nextAttack = arena.elapsed + ATTACK_INTERVAL;
    if (target.hp === 0 && target !== arena.heart) {
        removeStructure(arena.network, target.id);
        for (const other of arena.enemies) {
            if (other.targetId === target.id) selectTarget(arena, other);
        }
    }
}

function shoot(arena: Arena, aim: Point): void
{
    const { network } = arena;
    if (network.playerSource === null || network.playerRate <= 0 || network.balance < SHOT_COST) return;
    const { x, y } = arena.player;
    if (aim.x === x && aim.y === y) return;
    arena.projectiles.emit(BLOOD_SHOT, { x, y }, chips.aimAt(arena.player, aim), 'player', SHOT_DAMAGE);
    network.balance -= SHOT_COST;
    arena.shots++;
    arena.nextShot = arena.elapsed + SHOT_INTERVAL;
}

function advanceShots(arena: Arena, dt: number): void
{
    const { projectiles, enemies, heart, network, impacts, width, height } = arena;
    // The pack moves each shot to its last position before culling it on a hit.
    const moving = projectiles.shots;
    if (!moving.length) return;
    const targets = enemies.map(({ id, x, y, radius }) => ({
        id: String(id), team: 'enemy', x, y, r: radius, alive: true,
    }));
    for (const { x, y, radius } of heart.parts.concat(network.structures)) {
        targets.push({ id: 'structure', team: 'blocker', x, y, r: radius, alive: true });
    }
    projectiles.tick(dt, targets, [], 0);
    for (const event of projectiles.drain()) {
        if (event.kind !== 'hit') continue;
        const shot = moving.find(p => p.id === event.projectile);
        const blocked = event.target === 'structure';
        if (shot) impacts.push({ x: shot.x, y: shot.y, kind: blocked ? 'structure' : 'enemy' });
        if (blocked) continue;
        const id = Number(event.target);
        const index = enemies.findIndex(enemy => enemy.id === id);
        if (index < 0) continue; // Another hit killed this target during the same step.
        damage(enemies[index], event.damage);
        if (!enemies[index].hp) {
            dropPlasma(arena, enemies[index]);
            enemies.splice(index, 1);
        }
    }
    projectiles.shots = projectiles.shots.filter(({ x, y, r }) =>
        x >= -r && x <= width + r && y >= -r && y <= height + r);
}

/** Resolve shots before contact attacks so a lethal hit can save the heart this step. */
export function stepArena(arena: Arena, move: Point, aim: Point | null, fire: boolean, dt: number, dash = false): void
{
    arena.impacts.length = 0;
    if (!arena.heart.hp) return;
    arena.elapsed += dt;
    advanceNetwork(arena.network, dt);
    arena.heart.hitFlash = Math.max(0, arena.heart.hitFlash - dt);
    for (const enemy of arena.enemies) enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);

    movePlayer(arena, move, dt, dash, aim);
    attractPlasma(arena, dt);
    if (arena.elapsed + TIME_EPSILON >= arena.nextSpawn) {
        spawnEnemy(arena);
        arena.nextSpawn += SPAWN_INTERVAL;
    }
    if (fire && aim && arena.elapsed + TIME_EPSILON >= arena.nextShot) shoot(arena, aim);
    advanceShots(arena, dt);
    for (const enemy of arena.enemies) pursueTarget(arena, enemy, dt);
}
