import { game, type Sprite } from './engine.js';
import type { Arena, Point } from './arena.js';
import { sourceBody } from './vascular.js';
import { BEAD, layout } from './art/sprites.js';

const SAG = 62;
const TETHER_DEPTH_OFFSET = 48;
export const TETHER_ATTACHMENT_DEPTH_OFFSET = TETHER_DEPTH_OFFSET + 2;
const LINK_DEPTH = -4;
const LINK_PULSE_DEPTH = -2.5;
type Brush = OffscreenCanvasRenderingContext2D;

function curve(g: Brush, x: number, y: number, cx: number, cy: number, endX: number, endY: number): void
{
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(cx, cy, endX, endY);
    for (const [size, color] of [[10, '#751517'], [7, '#aa1b22'], [4, '#d33228'], [1.5, '#ec503d']] as const) {
        g.lineWidth = size;
        g.strokeStyle = color;
        g.stroke();
    }
}

// Give near-vertical spans a slight lateral bow as well. Otherwise a vertical
// control offset alone would put all three points on a straight line.
function bend(a: Point, b: Point): Point
{
    const distance = Math.hypot(a.x - b.x, a.y - b.y);
    const sag = Math.min(SAG, distance * 0.25,
        game.screen.height - (a.y + b.y) / 2 - 6);
    const vertical = Math.max(0, 1 - Math.abs(a.x - b.x) * 3 / Math.max(1, distance));
    const side = Math.min(sag * 0.7, game.screen.width - (a.x + b.x) / 2 - 6);
    return { x: side * vertical, y: sag };
}

/** Fixed routes only redraw on connection changes. The moving tether uses a narrow rotating strip. */
export function createVeins(arena: Arena)
{
    const { network, player, width, height } = arena;
    const depth = height + TETHER_DEPTH_OFFSET;
    const links = game.graphics({ id: 'links', layer: 'world' });
    links.handle.z = LINK_DEPTH;
    const span = Math.ceil(Math.hypot(width, height)) + 16;
    const tether = game.graphics({ id: 'vein', layer: 'world', width: span, height: SAG * 2 + 16 });
    tether.handle.z = depth;
    const pulses: Sprite[] = [];
    const pulseArt = layout(BEAD, 22);
    let revision = -1;
    let lastX = NaN, lastY = NaN;

    return (): void => {
        if (revision !== network.revision) {
            revision = network.revision;
            lastX = NaN;
            links.clear().draw(g => {
                for (const b of network.structures) {
                    const a = sourceBody(arena, b.source);
                    if (!a) continue;
                    g.globalAlpha = b.input ? 1 : 0.35;
                    const offset = bend(a, b);
                    curve(g, a.x, a.y, (a.x + b.x) / 2 + offset.x, (a.y + b.y) / 2 + offset.y, b.x, b.y);
                }
            });
        }
        const source = sourceBody(arena, network.playerSource);
        tether.handle.visible = !!source;
        if (source && (lastX !== player.x || lastY !== player.y)) {
            lastX = player.x;
            lastY = player.y;
            const dx = player.x - source.x, dy = player.y - source.y;
            const length = Math.hypot(dx, dy);
            const angle = Math.atan2(dy, dx);
            const offset = bend(source, player);
            tether.handle.x = (source.x + player.x) / 2;
            tether.handle.y = (source.y + player.y) / 2;
            tether.handle.rot = angle;
            // Transform the screen-down control offset into strip coordinates. This
            // keeps the arch opening upward on the left as well as on the right.
            tether.clear().draw(g => {
                g.translate(span / 2, tether.height / 2);
                const cos = Math.cos(angle), sin = Math.sin(angle);
                curve(g, -length / 2, 0, offset.x * cos + offset.y * sin,
                    offset.y * cos - offset.x * sin, length / 2, 0);
            });
        }

        let used = 0;
        function pulse(a: Point, b: Point, z: number): void {
            const dot = pulses[used] ??= game.spawn({ ...pulseArt.picture, id: 'flow', layer: 'world', x: a.x, y: a.y });
            const t = (arena.elapsed * 0.74 + used * 0.37) % 1;
            const offset = bend(a, b);
            dot.z = z;
            dot.x = a.x + t * (b.x - a.x) + 2 * t * (1 - t) * offset.x + pulseArt.dx;
            dot.y = a.y + t * (b.y - a.y) + 2 * t * (1 - t) * offset.y + pulseArt.dy;
            used++;
        }
        if (source) pulse(source, player, depth + 1);
        for (const b of network.structures) {
            const a = sourceBody(arena, b.source);
            if (a && b.input) pulse(a, b, LINK_PULSE_DEPTH);
        }
        while (pulses.length > used) pulses.pop()?.destroy();
    };
}
