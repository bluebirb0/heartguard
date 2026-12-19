import { game, type Sprite } from './engine.js';
import type { Arena, Point } from './arena.js';
import { gapTo, type Circle } from './collision.js';
import { sourceBody } from './vascular.js';
import { BEAD, layout } from './art/sprites.js';

const SAG = 62;
const VEIN_DEPTH_OFFSET = 48;
const ATTACHMENT_CLEARANCE = 2;
const GUARD_ATTACHMENT_RADIUS = 12;
const EDGE_SEARCH_STEPS = 10;
type Brush = OffscreenCanvasRenderingContext2D;
type Span = { a: Point; b: Point; control: Point; from: number; to: number };

function pointOn({ a, b, control }: Span, t: number): Point
{
    const s = 1 - t;
    return { x: s * s * a.x + 2 * s * t * control.x + t * t * b.x,
        y: s * s * a.y + 2 * s * t * control.y + t * t * b.y };
}

function drawSpan(g: Brush, span: Span): void
{
    const { a, b, control, from, to } = span;
    const start = pointOn(span, from);
    const end = pointOn(span, to);
    const length = to - from;
    // The shortened curve starts with the same tangent as the original span.
    const cx = start.x + length * ((1 - from) * (control.x - a.x) + from * (b.x - control.x));
    const cy = start.y + length * ((1 - from) * (control.y - a.y) + from * (b.y - control.y));
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(start.x, start.y);
    g.quadraticCurveTo(cx, cy, end.x, end.y);
    for (const [size, color] of [[10, '#751517'], [7, '#aa1b22'], [4, '#d33228'], [1.5, '#ec503d']] as const) {
        g.lineWidth = size;
        g.strokeStyle = color;
        g.stroke();
    }
}

// Find the edges of the two connected bodies. The intervening curve can
// pass in front of anything else without drawing across its own attachments.
function attachment(span: Span, parts: Circle[], end: boolean): number
{
    let inside = 0, outside = 1;
    for (let i = 0; i < EDGE_SEARCH_STEPS; i++) {
        const middle = (inside + outside) / 2;
        const point = pointOn(span, end ? 1 - middle : middle);
        if (gapTo(parts, point, ATTACHMENT_CLEARANCE) < 0) inside = middle;
        else outside = middle;
    }
    return end ? 1 - outside : outside;
}

function makeSpan(arena: Arena, a: Point & { parts: Circle[] }, b: Point, target: Circle[]): Span | null
{
    const distance = Math.hypot(a.x - b.x, a.y - b.y);
    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    const sag = Math.min(SAG, distance * 0.25, arena.height - y - 6);
    // A lateral bow keeps near-vertical spans from collapsing to a straight line.
    const vertical = Math.max(0, 1 - Math.abs(a.x - b.x) * 3 / Math.max(1, distance));
    const side = Math.min(sag * 0.7, arena.width - x - 6);
    const span = { a, b, control: { x: x + side * vertical, y: y + sag }, from: 0, to: 1 };
    span.from = attachment(span, a.parts, false);
    span.to = attachment(span, target, true);
    return span.from < span.to ? span : null;
}

/** Fixed connections share a canvas. The moving tether redraws on a narrow rotating strip. */
export function createVeins(arena: Arena)
{
    const { network, player, width, height } = arena;
    const depth = height + VEIN_DEPTH_OFFSET;
    const links = game.graphics({ id: 'links', layer: 'world' });
    links.handle.z = depth;
    const stripWidth = Math.ceil(Math.hypot(width, height)) + 16;
    const tether = game.graphics({ id: 'vein', layer: 'world', width: stripWidth, height: SAG * 2 + 16 });
    tether.handle.z = depth + 1;
    const pulses: Sprite[] = [];
    const pulseArt = layout(BEAD, 22);
    let routes: { span: Span; powered: boolean }[] = [];
    let movingSpan: Span | null = null;
    let revision = -1;
    let lastHeartParts = arena.heart.parts;
    let lastX = NaN, lastY = NaN;

    return (): void => {
        if (revision !== network.revision || lastHeartParts !== arena.heart.parts) {
            revision = network.revision;
            lastHeartParts = arena.heart.parts;
            lastX = NaN;
            routes = [];
            for (const b of network.structures) {
                const a = sourceBody(arena, b.source);
                if (!a) continue;
                const span = makeSpan(arena, a, b, b.parts);
                if (span) routes.push({ span, powered: b.input > 0 });
            }
            links.clear().draw(g => {
                for (const { span, powered } of routes) {
                    g.globalAlpha = powered ? 1 : 0.35;
                    drawSpan(g, span);
                }
            });
        }
        const source = sourceBody(arena, network.playerSource);
        if (!source) movingSpan = null;
        else if (lastX !== player.x || lastY !== player.y) {
            lastX = player.x;
            lastY = player.y;
            movingSpan = makeSpan(arena, source, player, [{ x: player.x, y: player.y, radius: GUARD_ATTACHMENT_RADIUS }]);
            if (movingSpan) {
                const span = movingSpan;
                const x = (source.x + player.x) / 2, y = (source.y + player.y) / 2;
                const angle = Math.atan2(player.y - source.y, player.x - source.x);
                tether.handle.x = x;
                tether.handle.y = y;
                tether.handle.rot = angle;
                tether.clear().draw(g => {
                    g.translate(stripWidth / 2, tether.height / 2);
                    g.rotate(-angle);
                    g.translate(-x, -y);
                    drawSpan(g, span);
                });
            }
        }
        tether.handle.visible = movingSpan !== null;

        let used = 0;
        function pulse(span: Span): void {
            const phase = (arena.elapsed * 0.74 + used * 0.37) % 1;
            const at = pointOn(span, span.from + phase * (span.to - span.from));
            const dot = pulses[used] ??= game.spawn({ ...pulseArt.picture, id: 'flow', layer: 'world', z: depth + 2,
                x: at.x + pulseArt.dx, y: at.y + pulseArt.dy });
            dot.x = at.x + pulseArt.dx;
            dot.y = at.y + pulseArt.dy;
            used++;
        }
        if (movingSpan) pulse(movingSpan);
        for (const { span, powered } of routes) {
            if (powered) pulse(span);
        }
        while (pulses.length > used) pulses.pop()?.destroy();
    };
}
