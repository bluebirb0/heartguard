import { game, type Sprite } from './engine.js';
import type { Arena, Body, Enemy, Point } from './arena.js';
import type { PlasmaBead } from './pickups.js';
import { dashBar, healthBar, rate } from './ui/healthBars.js';
import type { Structure } from './vascular.js';
import { createEffects } from './effects.js';
import { createVeins } from './vein.js';

const HEART_COLOR = '#ff5252';
const GUARD_COLOR = '#66efcc';
const ENEMY_COLOR = '#ffd179';
const SHADOW_DEPTH = -4.5; // Above bloodstains and below vein links.

function actor(body: Body, id: string, texture: string, fill: string, fps: number, flow?: () => string)
{
    const size = body.radius * 2;
    const sprite = game.spawn({ id, texture, x: body.x, y: body.y, width: size, height: size, layer: 'world',
        anims: fps ? {
            cycle: { strip: texture, fps },
            idle: { frames: [game.assets.frames(texture)], fps: 1, hold: true },
        } : undefined,
        play: fps ? 'cycle' : undefined,
    });
    const shade = game.spawn({ id: 'shadow', texture: 'shade', layer: 'world', z: SHADOW_DEPTH,
        width: size, height: size * 0.3, x: body.x, y: body.y + body.radius * 0.8 });
    const bar = healthBar(body, fill, flow, id);

    function update(details: boolean): void {
        sprite.x = shade.x = body.x;
        sprite.y = body.y;
        // All actors sort on their feet, independent of their spawn order.
        sprite.z = body.y + body.radius;
        shade.y = body.y + body.radius * 0.8;
        sprite.tint = body.hitFlash > 0 ? '#ff6060' : '#ffffff';
        bar.update(details);
    }
    function destroy(): void {
        bar.destroy();
        sprite.destroy();
        shade.destroy();
    }
    return { sprite, update, destroy };
}

export function createArenaView(arena: Arena)
{
    const { player, heart, network } = arena;
    const veins = createVeins(arena);
    const aura = game.spawn({ id: 'glow', texture: 'aura', x: heart.x, y: heart.y, layer: 'back' });
    const core = actor(heart, 'heart', 'heart', HEART_COLOR, 10, () => 'OUT ' + rate(network.heartRate) + '/s');
    const guard = actor(player, 'player', 'guard', GUARD_COLOR, 14,
        () => network.playerSource === null ? 'OFFLINE' : 'IN ' + rate(network.playerRate) + '/s');
    const cooldown = dashBar(arena);
    const effects = createEffects(arena);
    const structures = new Map<Structure, ReturnType<typeof actor>>();
    const blaster = game.spawn({ id: 'blaster', texture: 'blaster', x: player.x, y: player.y, layer: 'world', z: 3 });
    const sight = game.spawn({ id: 'cursor', texture: 'sight', x: heart.x, y: heart.y - 2 * heart.radius, layer: 'front', z: 5 });
    const enemies = new Map<Enemy, ReturnType<typeof actor>>();
    const drops: Sprite[] = [];
    const beads = new Map<PlasmaBead, Sprite>();

    return (aim: Point | null, details: boolean, combat: boolean): void => {
        veins();
        sight.visible = combat;
        cooldown();
        core.update(details);
        const dx = player.x - guard.sprite.x, dy = player.y - guard.sprite.y;
        effects.step(dx, dy);
        guard.update(details);
        guard.sprite.play(dx || dy ? 'cycle' : 'idle');
        blaster.tint = guard.sprite.tint = network.playerSource === null ? '#907c93' : '#ffffff';
        for (const [b, view] of structures) {
            if (b.hp > 0) continue;
            view.destroy();
            structures.delete(b);
        }
        for (const b of network.structures) {
            let view = structures.get(b);
            if (!view) {
                view = actor(b, 'structure', b.stock.texture, '#ffab53', 0, () => b.input ?
                    'IN ' + rate(b.input) + '  OUT ' + rate(b.output) + '/s' : 'OFFLINE');
                structures.set(b, view);
            }
            view.sprite.setFrame(b.input > 0 ? 1 : 0);
            view.update(details);
        }
        aura.alpha = heart.hitFlash > 0 ? 1 : 0.68 + 0.15 * Math.cos(arena.elapsed * 7);
        if (aim) {
            sight.x = aim.x;
            sight.y = aim.y;
        }
        const angle = Math.atan2(sight.y - player.y, sight.x - player.x);
        guard.sprite.sx = Math.cos(angle) < 0 ? -1 : 1;
        // Tuck the grip behind the helmet when aiming up.
        blaster.z = guard.sprite.z + (Math.sin(angle) < -0.55 ? -0.1 : 0.1);
        blaster.rot = angle;
        blaster.sy = guard.sprite.sx;
        blaster.x = player.x + Math.cos(angle) * 13;
        blaster.y = player.y + Math.sin(angle) * 13 + 5;

        for (const [enemy, view] of enemies) {
            if (enemy.hp > 0) continue;
            view.destroy();
            enemies.delete(enemy);
            effects.death(enemy);
        }
        for (const enemy of arena.enemies) {
            let view = enemies.get(enemy);
            if (!view) {
                const purple = enemy.variant === 'purple';
                view = actor(enemy, 'enemy', purple ? 'purple' : 'germ', ENEMY_COLOR, purple ? 8 : 11);
                enemies.set(enemy, view);
            }
            view.update(details);
            if (enemy.contact.x !== enemy.x) view.sprite.sx = enemy.contact.x > enemy.x ? -1 : 1;
        }

        for (const [bead, sprite] of beads) {
            if (arena.pickups.has(bead)) continue;
            sprite.destroy();
            beads.delete(bead);
        }
        for (const bead of arena.pickups) {
            let sprite = beads.get(bead);
            if (!sprite) {
                sprite = game.spawn({ id: 'pickup', texture: 'blood', x: bead.x, y: bead.y, layer: 'world', z: 0 });
                beads.set(bead, sprite);
            }
            sprite.x = bead.x;
            sprite.y = bead.y;
        }

        const shots = arena.projectiles.shots;
        while (drops.length > shots.length) drops.pop()?.destroy();
        shots.forEach(({ x, y }, i) => {
            const drop = drops[i] ??= game.spawn({ id: 'shot', texture: 'blood', x, y, layer: 'world', z: arena.height + 64 });
            drop.x = x;
            drop.y = y;
        });
    };
}
