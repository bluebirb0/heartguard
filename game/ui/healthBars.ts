import { game } from '../engine.js';
import { DASH_COOLDOWN, type Arena, type Body } from '../arena.js';

const INK = '#120d15';

export function rate(value: number): string
{
    return String(Math.round(value * 100) / 100);
}

function meter(width: number, height: number, fill: string, max: number)
{
    return game.bars.create({
        style: 'flat', layer: 'front', visible: false, width, height,
        fill, radius: 0, edge: 'flat', track: '#3b242b', border: 1, borderColor: INK,
        max, value: max, ease: 0,
    });
}

export function dashBar(arena: Arena, top: number)
{
    const bar = meter(46, 5, '#62bfff', DASH_COOLDOWN);
    bar.visible = true;
    return () => {
        bar.x = arena.player.x;
        bar.y = arena.player.y - top - 6;
        bar.value = DASH_COOLDOWN - arena.dashCooldown;
    };
}

/** Keep the group fixed to its owner. The camera clips it at the arena edge. */
export function healthBar(body: Body, top: number, fill: string, owner: string, flow?: () => string)
{
    const width = owner === 'heart' ? 126 : flow ? 76 : 38;
    const height = flow ? 8 : 6;
    const bar = meter(width, height, fill, body.maxHp);
    const text = flow && game.text('', 0, 0, { font: 'mono-bold', size: 14, color: '#fff1db', layer: 'front', z: 2 });
    const backing = flow && game.spawn({ texture: 'white', id: 'rate', layer: 'front', z: 1,
        x: 0, y: 0, height: 19, tint: INK, alpha: 0.95 });

    function update(details: boolean, scale = 1): void {
        const bottom = body.y - top * scale - (owner === 'player' ? 11 : 7);
        bar.x = body.x;
        bar.y = bottom - height / 2;
        bar.value = body.hp;
        bar.visible = details;
        if (text && backing && flow) {
            text.visible = backing.visible = details;
            text.x = backing.x = body.x;
            text.y = backing.y = bottom - height - 10;
            if (details) {
                text.text = flow();
                backing.width = Math.max(width, text.width + 12);
            }
        }
    }
    function destroy(): void {
        bar.kill();
        text?.destroy();
        backing?.destroy();
    }
    return { update, destroy };
}
