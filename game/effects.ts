import { game } from './engine.js';
import { oval } from './art/paint.js';
import type { Arena, Enemy } from './arena.js';

export function paintSplatter(): void
{
    const rng = game.rng.fork('splatter');
    game.paint('splatter', 88, 88, g => {
        function bead(x: number, y: number, r: number, a: number): void {
            oval(g, x, y + 0.6, r + 0.8, r * 0.7 + 0.8, '#250512b0', a);
            oval(g, x, y, r, r * 0.7, '#be1b39', a);
            oval(g, x - r * 0.24, y - r * 0.28, r * 0.32, r * 0.11, '#ffa28d96', -0.3);
        }
        for (let i = 0; i < 30; i++) {
            const a = i * 2.4;
            const d = rng.between(5, 39);
            bead(44 + Math.cos(a) * d, 44 + Math.sin(a) * d, rng.between(1, 9) * (1 - d / 50), a);
        }
        bead(44, 44, 13, 0.1);
    });
}

/** One pooled burst recipe per effect. Only deaths leave a longer-lived decal. */
export function createEffects(arena: Arena)
{
    const rng = game.rng.fork('decals');
    const { player } = arena;
    let distance = 0;
    function death({ x, y, variant }: Enemy): void {
        const purple = variant === 'purple';
        const stain = game.spawn({ id: 'splat', texture: 'splatter', x, y, layer: 'world', z: -5,
            rot: rng.between(0, Math.PI * 2), scale: purple ? 1.2 : 1, tint: purple ? '#ab7aff' : '#ffffff' });
        game.tween.to(stain, { alpha: 0 }, { delay: 1.3, duration: 3, onComplete: () => stain.destroy() });
        game.particles.burst({ x, y, layer: 'world', z: 900, count: 24, speed: [44, 196], size: [3, 10],
            gravityY: 280, lifespan: [0.18, 0.48], color: { random: purple ?
                ['#fcb0df', '#c76de7', '#7e388d'] : ['#ff9475', '#e33143', '#a70d29'] } });
    }
    function step(dx: number, dy: number): void {
        for (const hit of arena.impacts) {
            const blocked = hit.kind === 'structure';
            game.particles.burst({ x: hit.x, y: hit.y, layer: 'world', z: 900, count: blocked ? 5 : 9,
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
