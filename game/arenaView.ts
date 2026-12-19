import { game, type Sprite } from './engine.js';
import type { Arena, Body, Enemy, Point } from './arena.js';
import { ACTORS, BEAD, BLASTER, layout, spawnActor } from './art/sprites.js';
import type { PlasmaBead } from './pickups.js';
import { dashBar, healthBar, rate } from './ui/healthBars.js';
import { HEART, type Structure } from './vascular.js';
import { createEffects } from './effects.js';
import { createVeins, TETHER_ATTACHMENT_DEPTH_OFFSET } from './vein.js';
import { aimBlaster } from './blaster.js';

const HEART_COLOR = '#ff5252';
const GUARD_COLOR = '#66efcc';
const ENEMY_COLOR = '#ffd179';
const SHADOW_DEPTH = -4.5; // Above bloodstains and below the actors.
const OFFLINE = '#907c93';
const JUNCTION_OFFLINE = '#d1a8ac';
const SHOT_WIDTH = 23;
const SHADOW_DROP: Partial<Record<keyof typeof ACTORS, number>> = { heart: 1.5, junction: 0.8, rib: 0 };
const JUNCTION_LIGHT_SCALE = 2.25;
const JUNCTION_LIGHT_ALPHA = 0.32;
const BLASTER_DEPTH_OFFSET = 1;

function actor(body: Body, id: string, key: keyof typeof ACTORS, fill: string, flow?: () => string, vertical = false)
{
    const art = ACTORS[key];
    const { sprite, sync } = spawnActor(id, body, art, vertical);
    const [width, height] = art.shadow;
    // Ground-level organs use an outline shadow directly under their silhouettes.
    const junction = key === 'junction';
    const implanted = key === 'heart' || junction;
    const top = vertical ? art.width / 2 : art.top;
    const feet = SHADOW_DROP[key] ?? art.foot - height / 4;
    const shadow = implanted ? { texture: art.texture, tint: '#180309', alpha: 0.58 } :
        { texture: key === 'rib' ? 'rib-shadow' : 'shade' };
    const shade = game.spawn({ id: 'shadow', ...shadow, layer: 'world', z: SHADOW_DEPTH,
        width, height, x: body.x, y: body.y + feet });
    const light = junction ? game.spawn({ id: 'vessel-light', texture: 'aura', layer: 'back',
        x: body.x, y: body.y, width: width * JUNCTION_LIGHT_SCALE, alpha: JUNCTION_LIGHT_ALPHA, visible: false }) : null;
    const bar = healthBar(body, top, fill, id, flow);
    if (vertical) shade.rot = Math.PI / 2;

    function update(details: boolean, offline = false, scale = 1): void {
        sync(scale);
        if (vertical) sprite.z = body.y + top;
        if (implanted) {
            sprite.z = 0;
            sprite.width = sprite.height = art.width * scale;
            shade.width = width * scale;
            shade.height = height * scale;
        }
        shade.x = implanted ? sprite.x : body.x;
        shade.y = (implanted ? sprite.y : body.y) + feet * scale;
        if (light) light.visible = !offline;
        const offlineTint = junction ? JUNCTION_OFFLINE : OFFLINE;
        sprite.tint = body.hitFlash > 0 ? '#ff6060' : offline ? offlineTint : '#ffffff';
        bar.update(details, scale);
    }
    function destroy(): void {
        bar.destroy();
        sprite.destroy();
        shade.destroy();
        light?.destroy();
    }
    return { sprite, update, destroy };
}

export function createArenaView(arena: Arena)
{
    const { player, heart, network } = arena;
    const attachmentDepth = arena.height + TETHER_ATTACHMENT_DEPTH_OFFSET;
    const veins = createVeins(arena);
    const aura = game.spawn({ id: 'glow', texture: 'aura', x: heart.x, y: heart.y, layer: 'back' });
    const core = actor(heart, 'heart', 'heart', HEART_COLOR, () => 'OUT ' + rate(network.heartRate) + '/s');
    const guard = actor(player, 'player', 'guard', GUARD_COLOR,
        () => network.playerSource === null ? 'OFFLINE' : 'IN ' + rate(network.playerRate) + '/s');
    const cooldown = dashBar(arena, ACTORS.guard.top);
    const effects = createEffects(arena);
    const structures = new Map<Structure, ReturnType<typeof actor>>();
    const grip = layout(BLASTER);
    const blaster = game.spawn({ ...grip.picture, id: 'blaster', x: player.x, y: player.y, layer: 'world', z: 3 });
    const sight = game.spawn({ id: 'cursor', texture: 'sight', x: heart.x, y: heart.y - ACTORS.heart.top * 2, layer: 'front', z: 5 });
    const enemies = new Map<Enemy, ReturnType<typeof actor>>();
    const shots: Sprite[] = [];
    const beads = new Map<PlasmaBead, Sprite>();
    const pickup = layout(BEAD);
    const shot = layout(BEAD, SHOT_WIDTH);
    let lastX = player.x, lastY = player.y;

    return (aim: Point | null, details: boolean, combat: boolean): void => {
        veins();
        sight.visible = combat;
        cooldown();
        core.update(details, false, arena.debug.heartScale);
        // The tether rises over the arena. Only its two attachment sprites cover it.
        if (network.playerSource === HEART) core.sprite.z = attachmentDepth;
        // Visual pivots and changes of facing must never count as movement.
        const dx = player.x - lastX, dy = player.y - lastY;
        lastX = player.x;
        lastY = player.y;
        effects.step(dx, dy);
        for (const [b, view] of structures) {
            if (b.hp > 0) continue;
            view.destroy();
            structures.delete(b);
        }
        for (const b of network.structures) {
            let view = structures.get(b);
            if (!view) {
                const flow = () => b.input ? 'IN ' + rate(b.input) + '  OUT ' + rate(b.output) + '/s' : 'OFFLINE';
                view = actor(b, 'structure', b.stock.texture, '#ffab53', b.stock.gain ? flow : undefined, b.vertical);
                structures.set(b, view);
            }
            view.update(details, b.stock.gain > 0 && b.input === 0);
            if (network.playerSource === b.id) view.sprite.z = attachmentDepth;
        }
        aura.alpha = heart.hitFlash > 0 ? 1 : 0.68;
        if (aim) {
            sight.x = aim.x;
            sight.y = aim.y;
        }
        const { angle, facing, fromGrip } = aimBlaster(player, sight);
        guard.sprite.sx = facing;
        guard.sprite.play(dx || dy ? 'cycle' : 'idle');
        guard.update(details, network.playerSource === null);
        if (network.playerSource !== null) guard.sprite.z = attachmentDepth;
        const gun = fromGrip(grip.dx, grip.dy);
        blaster.tint = guard.sprite.tint;
        blaster.z = guard.sprite.z + BLASTER_DEPTH_OFFSET;
        blaster.rot = angle;
        blaster.sy = facing;
        blaster.x = gun.x;
        blaster.y = gun.y;

        for (const [enemy, view] of enemies) {
            if (enemy.hp > 0) continue;
            view.destroy();
            enemies.delete(enemy);
            effects.death(enemy);
        }
        for (const enemy of arena.enemies) {
            let view = enemies.get(enemy);
            if (!view) {
                view = actor(enemy, 'enemy', enemy.variant, ENEMY_COLOR);
                enemies.set(enemy, view);
            }
            view.sprite.play(enemy.vx || enemy.vy ? 'cycle' : 'idle');
            if (enemy.vx) view.sprite.sx = enemy.vx > 0 ? -1 : 1;
            view.update(details);
        }

        for (const [bead, sprite] of beads) {
            if (arena.pickups.has(bead)) continue;
            sprite.destroy();
            beads.delete(bead);
        }
        for (const bead of arena.pickups) {
            let sprite = beads.get(bead);
            if (!sprite) {
                sprite = game.spawn({ ...pickup.picture, id: 'pickup', x: bead.x, y: bead.y, layer: 'world', z: 0 });
                beads.set(bead, sprite);
            }
            sprite.x = bead.x + pickup.dx;
            sprite.y = bead.y + pickup.dy;
        }
        while (shots.length > arena.projectiles.shots.length) shots.pop()?.destroy();
        arena.projectiles.shots.forEach(({ x, y }, i) => {
            const drop = shots[i] ??= game.spawn({ ...shot.picture, id: 'shot', x, y, layer: 'world', z: arena.height + 64 });
            drop.x = x + shot.dx;
            drop.y = y + shot.dy;
        });
    };
}
