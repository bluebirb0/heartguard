import { chips } from '@phaser-ae/actors';
import { createProjectiles } from '@phaser-ae/projectile-patterns';
import { contactPoint, heartGeometry, slidePlayer, sweep } from './collision.js';
import { aimBlaster } from './blaster.js';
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
export const HEART_SIZE = 106;
const DEFAULT_HEART_SCALE = 1.2;
const DEFAULT_DASH_REFRESH = 1.5;
const HEART_HP = 150;
const HEAL_INTERVAL = 5;
export const ENEMY_RADIUS = 17;
const ENEMIES = {
    basic: { radius: ENEMY_RADIUS, hp: 30, damage: 4 },
    purple: { radius: 20, hp: 50, damage: 5 },
};
const FIRST_PURPLE = 4;
const PURPLE_EVERY = 4;
const ENEMY_SPEED = 54;
const ATTACK_INTERVAL = 1;
const FIRST_SPAWN = 6;
const OPENING_INTERVAL = 7;
const STEADY_INTERVAL = 1.6;
const STEADY_AT = 60;
const SPAWN_CANDIDATES = 6;
// One approach from above for every two from each other edge.
const SPAWN_EDGES = ['left', 'bottom', 'right', 'left', 'top', 'right', 'bottom'];
const SHOT_INTERVAL = 0.1;
const BLOOD_SHOT = { kind: 'aimed', count: 1, speed: 900, radius: 3, life: 2.2 } as const;
const SHOT_COST = 0.015;
const FULL_SHOT_COST = 1;
const SHOT_DAMAGE = 10;
const HIT_FLASH_SECONDS = 0.12;
const TIME_EPSILON = 1e-9; // Avoid losing a fixed step to cooldown rounding.

export type Point = { x: number; y: number };
export type Body = Point & { radius: number; hp: number; maxHp: number; hitFlash: number; healTime?: number };
export type Enemy = Body & {
    id: number; variant: keyof typeof ENEMIES; targetId: number; contact: Point;
    nextAttack: number; vx: number; vy: number;
};
export type Impact = Point & { kind: 'enemy' | 'structure' };
type ArenaEvent = 'shot' | 'dash' | 'pickup' | 'enemy-hit' | 'enemy-death' | 'heart-hit' | 'structure-hit';

function body(x: number, y: number, radius: number, hp: number): Body
{
    return { x, y, radius, hp, maxHp: hp, hitFlash: 0 };
}

export function createArena(width: number, height: number, random: () => number)
{
    return {
        width, height, random, elapsed: 0,
        heart: { ...body(width / 2, height / 2, 0, HEART_HP), id: HEART,
            ...heartGeometry(width / 2, height / 2, HEART_SIZE * DEFAULT_HEART_SCALE) },
        player: body(width * 0.7, height * 0.7, PLAYER_RADIUS, PLAYER_HP),
        debug: { heartScale: DEFAULT_HEART_SCALE, playerSpeed: 1, spawnRate: 1,
            dashRefreshRate: DEFAULT_DASH_REFRESH, fullPriceShots: false },
        dashDirection: { x: 0, y: 0 }, dashTime: 0, dashCooldown: 0,
        network: createNetwork(),
        enemies: [] as Enemy[], projectiles: createProjectiles(), impacts: [] as Impact[],
        pickups: new Set<PlasmaBead>(), events: new Set<ArenaEvent>(),
        spawnClock: 0, nextSpawn: FIRST_SPAWN, nextShot: 0, spawned: 0, shots: 0,
    };
}

export type Arena = ReturnType<typeof createArena>;

export function resizeHeart(arena: Arena, scale: number): void
{
    const { heart, player, enemies } = arena;
    arena.debug.heartScale = scale;
    Object.assign(heart, heartGeometry(heart.x, heart.y, HEART_SIZE * scale));
    // Push existing bodies to the new rim when the heart grows under them.
    for (const body of [player, ...enemies]) {
        const dx = body.x - heart.x, dy = body.y - heart.y;
        const distance = Math.hypot(dx, dy);
        const reach = 2 * (heart.radius + body.radius);
        const outside = distance
            ? { x: heart.x + dx * reach / distance, y: heart.y + dy * reach / distance }
            : { x: heart.x + reach, y: heart.y };
        const rim = contactPoint(outside, body.radius, heart);
        if (distance < Math.hypot(rim.x - heart.x, rim.y - heart.y)) Object.assign(body, rim);
    }
    for (const enemy of enemies) {
        if (enemy.targetId === HEART) enemy.contact = contactPoint(enemy, enemy.radius, heart);
    }
}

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
            arena.events.add('dash');
        }
    }
    const burst = Math.min(dt, arena.dashTime);
    if (burst > 0) slidePlayer(arena, arena.dashDirection, DASH_SPEED * burst);
    if (dt > burst) {
        const speed = PLAYER_SPEED * arena.debug.playerSpeed *
            (arena.network.playerSource === null ? DETACHED_SPEED_FACTOR : 1);
        slidePlayer(arena, move, speed * (dt - burst));
    }
    arena.dashTime = arena.dashTime > dt + TIME_EPSILON ? arena.dashTime - dt : 0;
    const recharge = dt * arena.debug.dashRefreshRate;
    arena.dashCooldown = arena.dashCooldown > recharge + TIME_EPSILON ? arena.dashCooldown - recharge : 0;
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
    const number = arena.spawned + 1;
    const variant = number >= FIRST_PURPLE && (number - FIRST_PURPLE) % PURPLE_EVERY === 0 ? 'purple' : 'basic';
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
    const progress = Math.min(1, (arena.nextSpawn - FIRST_SPAWN) / (STEADY_AT - FIRST_SPAWN));
    arena.nextSpawn += OPENING_INTERVAL + (STEADY_INTERVAL - OPENING_INTERVAL) * progress;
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
    arena.events.add(target === arena.heart ? 'heart-hit' : 'structure-hit');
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
    if (network.playerSource === null || network.playerRate <= 0) return;
    const cost = arena.debug.fullPriceShots ? FULL_SHOT_COST : SHOT_COST;
    if (!network.infinitePlasma && network.balance < cost) return;
    const { grip, angle, muzzle } = aimBlaster(arena.player, aim);
    if (aim.x === grip.x && aim.y === grip.y) return;
    // Cover between the grip and muzzle still blocks a point-blank shot.
    const solids = arena.heart.parts.concat(network.structures.flatMap(b => b.parts));
    const hit = sweep(grip, BLOOD_SHOT.radius, muzzle, solids);
    if (hit.blocker) arena.impacts.push({ x: hit.x, y: hit.y, kind: 'structure' });
    else arena.projectiles.emit(BLOOD_SHOT, muzzle, angle, 'player', SHOT_DAMAGE);
    if (!network.infinitePlasma) network.balance -= cost;
    arena.shots++;
    arena.events.add('shot');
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
    for (const { x, y, radius } of heart.parts.concat(network.structures.flatMap(b => b.parts))) {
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
        if (enemies[index].hp) {
            arena.events.add('enemy-hit');
        } else {
            arena.events.add('enemy-death');
            dropPlasma(arena, enemies[index]);
            enemies.splice(index, 1);
        }
    }
    projectiles.shots = projectiles.shots.filter(({ x, y, r }) =>
        x >= -r && x <= width + r && y >= -r && y <= height + r);
}

// Count only time spent damaged and supplied. Keep HP integral for combat and the HUD.
function regenerate(body: Body, dt: number): void
{
    if (body.hp <= 0 || body.hp >= body.maxHp) return;
    const time = (body.healTime ?? 0) + dt;
    const points = Math.floor((time + TIME_EPSILON) / HEAL_INTERVAL);
    body.hp = Math.min(body.maxHp, body.hp + points);
    body.healTime = body.hp === body.maxHp ? 0 : time - points * HEAL_INTERVAL;
}

/** Resolve shots before contact attacks so a lethal hit can save the heart this step. */
export function stepArena(arena: Arena, move: Point, aim: Point | null, fire: boolean, dt: number, dash = false): void
{
    arena.impacts.length = 0;
    arena.events.clear();
    if (!arena.heart.hp) return;
    arena.elapsed += dt;
    advanceNetwork(arena.network, dt);
    regenerate(arena.heart, dt);
    for (const vessel of arena.network.structures) {
        if (vessel.input > 0) regenerate(vessel, dt);
    }
    arena.heart.hitFlash = Math.max(0, arena.heart.hitFlash - dt);
    for (const enemy of arena.enemies) enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);

    movePlayer(arena, move, dt, dash, aim);
    attractPlasma(arena, dt);
    arena.spawnClock += dt * arena.debug.spawnRate;
    if (arena.spawnClock + TIME_EPSILON >= arena.nextSpawn) spawnEnemy(arena);
    if (fire && aim && arena.elapsed + TIME_EPSILON >= arena.nextShot) shoot(arena, aim);
    advanceShots(arena, dt);
    for (const enemy of arena.enemies) pursueTarget(arena, enemy, dt);
}
