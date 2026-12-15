import { chips } from '@phaser-ae/actors';
import { createProjectiles } from '@phaser-ae/projectile-patterns';

const PLAYER_SPEED = 300; // logical pixels per second
const PLAYER_RADIUS = 16;
const PLAYER_HP = 100;
const HEART_RADIUS = 56;
const HEART_HP = 150;
export const ENEMY_RADIUS = 17;
const ENEMY_HP = 30;
const ENEMY_SPEED = 64;
const CONTACT_DAMAGE = 4;
const ATTACK_INTERVAL = 1;
const SPAWN_INTERVAL = 0.95;
const INITIAL_ENEMIES = 3;
const SPAWN_CANDIDATES = 6;
// One approach from above for every two from each other edge.
const SPAWN_EDGES = ['left', 'bottom', 'right', 'left', 'top', 'right', 'bottom'];
const SHOT_INTERVAL = 0.1;
const BLOOD_SHOT = { kind: 'aimed', count: 1, speed: 720, radius: 4, life: 2.2 } as const;
const SHOT_DAMAGE = 10;
const HIT_FLASH_SECONDS = 0.12;
const TIME_EPSILON = 1e-9; // Avoid losing a fixed step to cooldown rounding.

export type Point = { x: number; y: number };
export type Body = Point & { radius: number; hp: number; maxHp: number; hitFlash: number };
export type Enemy = Body & { id: number; contact: Point; nextAttack: number; vx: number; vy: number };

function body(x: number, y: number, radius: number, hp: number): Body
{
    return { x, y, radius, hp, maxHp: hp, hitFlash: 0 };
}

export function createArena(width: number, height: number, random: () => number)
{
    const arena = {
        width, height, random, elapsed: 0,
        heart: body(width / 2, height / 2, HEART_RADIUS, HEART_HP),
        player: body(width * 0.7, height * 0.7, PLAYER_RADIUS, PLAYER_HP),
        enemies: [] as Enemy[], projectiles: createProjectiles(),
        nextSpawn: SPAWN_INTERVAL, nextShot: 0, spawned: 0, shots: 0,
    };
    for (let i = 0; i < INITIAL_ENEMIES; i++) spawnEnemy(arena);
    return arena;
}

export type Arena = ReturnType<typeof createArena>;

/** The controls pack supplies a movement vector of length at most one. */
export function movePlayer({ player, width, height }: Arena, move: Point, dt: number): void
{
    const distance = PLAYER_SPEED * dt;
    const r = player.radius;
    player.x = Math.max(r, Math.min(width - r, player.x + move.x * distance));
    player.y = Math.max(r, Math.min(height - r, player.y + move.y * distance));
}

function approachFrom(arena: Arena, edge: string)
{
    const along = arena.random();
    const x = edge === 'left' ? -ENEMY_RADIUS : edge === 'right' ? arena.width + ENEMY_RADIUS : along * arena.width;
    const y = edge === 'top' ? -ENEMY_RADIUS : edge === 'bottom' ? arena.height + ENEMY_RADIUS : along * arena.height;
    // The heart is stationary, so the tangent contact point stays valid for the entire approach.
    const angle = chips.aimAt(arena.heart, { x, y });
    const reach = arena.heart.radius + ENEMY_RADIUS;
    const contact = { x: arena.heart.x + Math.cos(angle) * reach, y: arena.heart.y + Math.sin(angle) * reach };
    return { x, y, contact };
}

function spawnEnemy(arena: Arena): void
{
    const edge = SPAWN_EDGES[arena.spawned % SPAWN_EDGES.length];
    // Prefer distinct lanes so enemies remain targetable at the rim, even on the same side.
    let route = approachFrom(arena, edge);
    let best = -1;
    for (let i = 0; i < SPAWN_CANDIDATES; i++) {
        const candidate = i === 0 ? route : approachFrom(arena, edge);
        let gap = Infinity;
        for (const { contact } of arena.enemies) {
            gap = Math.min(gap, Math.hypot(candidate.contact.x - contact.x, candidate.contact.y - contact.y));
        }
        if (gap > best) {
            route = candidate;
            best = gap;
        }
        if (best >= ENEMY_RADIUS * 2) break;
    }
    arena.enemies.push({ ...body(route.x, route.y, ENEMY_RADIUS, ENEMY_HP), contact: route.contact,
        id: ++arena.spawned, nextAttack: 0, vx: 0, vy: 0 });
}

function damage(target: Body, amount: number): void
{
    target.hp = Math.max(0, target.hp - amount);
    target.hitFlash = HIT_FLASH_SECONDS;
}

function pursueHeart(enemy: Enemy, heart: Body, elapsed: number, dt: number): void
{
    if (!chips.inRange(enemy, heart, heart.radius + enemy.radius) &&
        !chips.approach(enemy, enemy.contact, ENEMY_SPEED, dt, 0)) return;
    if (elapsed + TIME_EPSILON >= enemy.nextAttack) {
        damage(heart, CONTACT_DAMAGE);
        enemy.nextAttack = elapsed + ATTACK_INTERVAL;
    }
}

function shoot(arena: Arena, aim: Point): void
{
    const { x, y } = arena.player;
    if (aim.x === x && aim.y === y) return;
    arena.projectiles.emit(BLOOD_SHOT, { x, y }, chips.aimAt(arena.player, aim), 'player', SHOT_DAMAGE);
    arena.shots++;
    arena.nextShot = arena.elapsed + SHOT_INTERVAL;
}

function advanceShots({ projectiles, enemies, width, height }: Arena, dt: number): void
{
    if (!projectiles.shots.length) return;
    const targets = enemies.map(({ id, x, y, radius }) => ({
        id: String(id), team: 'enemy', x, y, r: radius, alive: true,
    }));
    projectiles.tick(dt, targets, [], 0);
    for (const event of projectiles.drain()) {
        if (event.kind !== 'hit') continue;
        const id = Number(event.target);
        const index = enemies.findIndex(enemy => enemy.id === id);
        if (index < 0) continue; // Another hit killed this target during the same step.
        damage(enemies[index], event.damage);
        if (!enemies[index].hp) enemies.splice(index, 1);
    }
    projectiles.shots = projectiles.shots.filter(({ x, y, r }) =>
        x >= -r && x <= width + r && y >= -r && y <= height + r);
}

/** Resolve shots before contact attacks so a lethal hit can save the heart this step. */
export function stepArena(arena: Arena, move: Point, aim: Point | null, fire: boolean, dt: number): void
{
    if (!arena.heart.hp) return;
    arena.elapsed += dt;
    arena.heart.hitFlash = Math.max(0, arena.heart.hitFlash - dt);
    for (const enemy of arena.enemies) enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);

    movePlayer(arena, move, dt);
    if (arena.elapsed + TIME_EPSILON >= arena.nextSpawn) {
        spawnEnemy(arena);
        arena.nextSpawn += SPAWN_INTERVAL;
    }
    if (fire && aim && arena.elapsed + TIME_EPSILON >= arena.nextShot) shoot(arena, aim);
    advanceShots(arena, dt);
    for (const enemy of arena.enemies) pursueHeart(enemy, arena.heart, arena.elapsed, dt);
}
