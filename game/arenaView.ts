import { game, type Sprite } from './engine.js';
import type { Arena, Body, Enemy, Point } from './arena.js';
import { type Bar, healthBar, placeBar } from './ui/healthBars.js';
import { createVein } from './vein.js';

const HEART_COLOR = '#ff5252';
const GUARD_COLOR = '#66efcc';
const ENEMY_COLOR = '#ffd179';

function actor(body: Body, id: string, texture: string, z: number, fill: string)
{
    const size = body.radius * 2;
    const sprite = game.spawn({ id, texture, x: body.x, y: body.y, width: size, height: size, layer: 'world', z });
    const shade = game.spawn({ id: 'shadow', texture: 'shade', layer: 'world', z: -2,
        width: size, height: size * 0.3, x: body.x, y: body.y + body.radius * 0.8 });
    const bar = healthBar(body, fill);

    function update(placed: Bar[] | null): void {
        sprite.x = shade.x = body.x;
        sprite.y = body.y;
        shade.y = body.y + body.radius * 0.8;
        sprite.tint = body.hitFlash > 0 ? '#ff6060' : '#ffffff';
        placeBar(bar, body, placed, id === 'heart');
    }
    function destroy(): void {
        bar.kill();
        sprite.destroy();
        shade.destroy();
    }
    return { sprite, update, destroy };
}

export function createArenaView(arena: Arena)
{
    const { player, heart } = arena;
    const vein = createVein(heart, player);
    const aura = game.spawn({ id: 'glow', texture: 'aura', x: heart.x, y: heart.y, layer: 'back' });
    const core = actor(heart, 'heart', 'heart', 0, HEART_COLOR);
    const guard = actor(player, 'player', 'guard', 2, GUARD_COLOR);
    const blaster = game.spawn({ id: 'blaster', texture: 'blaster', x: player.x, y: player.y, layer: 'world', z: 3 });
    const sight = game.spawn({ id: 'cursor', texture: 'sight', x: heart.x, y: heart.y - 2 * heart.radius, layer: 'front', z: 5 });
    const enemies = new Map<Enemy, ReturnType<typeof actor>>();
    const drops: Sprite[] = [];

    return (aim: Point | null, details: boolean, dt: number): void => {
        vein(dt);
        const placed: Bar[] | null = details ? [] : null;
        core.update(placed);
        guard.update(placed);
        aura.alpha = heart.hitFlash > 0 ? 1 : 0.68 + 0.15 * Math.cos(arena.elapsed * 7);
        if (aim) {
            sight.x = aim.x;
            sight.y = aim.y;
        }
        const angle = Math.atan2(sight.y - player.y, sight.x - player.x);
        guard.sprite.sx = Math.cos(angle) < 0 ? -1 : 1;
        blaster.rot = angle;
        blaster.sy = guard.sprite.sx;
        blaster.x = player.x + Math.cos(angle) * 13;
        blaster.y = player.y + Math.sin(angle) * 13 + 4;

        for (const [enemy, view] of enemies) {
            if (enemy.hp > 0) continue;
            view.destroy();
            enemies.delete(enemy);
            game.particles.burst({ x: enemy.x, y: enemy.y, count: 12, speed: [48, 112],
                size: [3, 8], lifespan: [0.16, 0.32], color: { random: ['#ff8575', '#ffdfba', '#c85768'] } });
        }
        for (const enemy of arena.enemies) {
            let view = enemies.get(enemy);
            if (!view) {
                view = actor(enemy, 'enemy', 'germ', 1, ENEMY_COLOR);
                enemies.set(enemy, view);
            }
            view.update(placed);
            view.sprite.sx = enemy.x < heart.x ? -1 : 1;
            view.sprite.rot = 0.09 * Math.sin(arena.elapsed * 9 + enemy.id);
        }

        const shots = arena.projectiles.shots;
        while (drops.length > shots.length) drops.pop()?.destroy();
        shots.forEach(({ x, y }, i) => {
            const drop = drops[i] ??= game.spawn({ id: 'shot', texture: 'blood', x, y, layer: 'world', z: 4 });
            drop.x = x;
            drop.y = y;
        });
    };
}
