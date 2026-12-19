import { game } from './engine.js';
import { layout, STAINS } from './art/sprites.js';
import type { Arena, Enemy } from './arena.js';

/** One pooled burst recipe per effect. Only deaths leave a longer-lived decal. */
export function createEffects(arena: Arena)
{
    const rng = game.rng.fork('decals');
    const { player } = arena;
    let distance = 0;
    function death({ x, y, variant }: Enemy): void {
        const purple = variant === 'purple';
        const { picture, dx, dy } = layout(rng.pick(STAINS));
        const stain = game.spawn({ ...picture, id: 'splat', x: x + dx, y: y + dy, layer: 'world', z: -5,
            rot: rng.between(-0.45, 0.45), scale: purple ? 1.1 : 0.9 });
        game.tween.to(stain, { alpha: 0 }, { delay: 2, duration: 4, onComplete: () => stain.destroy() });
    }
    function step(dx: number, dy: number): void {
        for (const hit of arena.impacts) {
            const blocked = hit.kind === 'structure';
            game.particles.burst({ x: hit.x, y: hit.y, frame: 'fleck', layer: 'world', z: 900, count: blocked ? 4 : 5,
                speed: [32, 108], size: [2, 6], lifespan: [0.1, 0.26], gravityY: 190,
                color: { random: blocked ? ['#ffbea1', '#f84636', '#a3091e'] : ['#ffe3b1', '#ff6450', '#d31533'] } });
        }
        distance += Math.hypot(dx, dy);
        if (distance < 16) return;
        distance %= 16;
        const dash = arena.dashTime > 0;
        game.particles.burst({ x: player.x - dx, y: player.y - dy + 12, layer: 'world', z: -1,
            count: dash ? 6 : 2, angle: Math.atan2(-dy, -dx) * 180 / Math.PI, spread: 95,
            size: dash ? [3, 7] : [1, 3], speed: [12, 77], lifespan: [0.1, 0.28],
            color: { random: ['#ff8d74', '#d43842', '#7e081d'] } });
    }
    return { step, death };
}
