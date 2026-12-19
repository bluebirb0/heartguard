import { game } from '../engine.js';
import { ACTORS, layout } from '../art/sprites.js';
import type { Arena } from '../arena.js';
import type { PlayInput } from '../input.js';
import { available, CATALOG, HEART, interact, nearbyNode, plasmaLabel, placeStructure, placementError, type Stock } from '../vascular.js';
import { footprint } from '../collision.js';
import { createShop } from './shop.js';
import { rate } from './healthBars.js';

type Mode = 'combat' | 'market' | 'placing';
const FOOTPRINT_SIZE = 144;
const OUTLINE_WIDTH = 3;

function hint(arena: Arena): string
{
    const { playerSource } = arena.network;
    const near = nearbyNode(arena);
    if (near !== null && near !== playerSource) {
        if (near === HEART) return 'E   Connect to heart';
        const node = arena.network.structures.find(b => b.id === near)!;
        if (node.input) return 'E   Connect to ' + node.stock.name;
        if (playerSource !== null) return 'E   Supply ' + node.stock.name;
    }
    if (playerSource === null) return 'Detached   /   Approach heart or powered vessel and press E';
    return '';
}

export function createMarket(arena: Arena)
{
    let stock: Stock = CATALOG[0];
    let remaining = 0;
    let vertical = false;
    let mode: Mode = 'combat';
    let message = '', until = 0;
    let waitForRelease = false;
    const n = arena.network;
    // Passive backings keep the readouts legible without intercepting world clicks.
    const strip = game.spawn({ id: 'hud-strip', texture: 'white', x: 187, y: 38, width: 342, height: 44,
        layer: 'hud', z: -1, tint: '#1c0d15', alpha: 0.88 });
    const health = game.ui.label({ x: 16, y: 16, w: 146, h: 44, style: 'instrument', icon: 'heart', iconSize: 19 });
    const wallet = game.ui.label({ x: 170, y: 16, w: 188, h: 44, style: 'instrument', icon: 'drop', iconSize: 19 });
    const income = game.ui.label({ x: 350, y: 16, w: 128, h: 44, style: 'instrument', hidden: true });
    const prompt = game.ui.label({ anchor: 'bottom', y: -18, w: 580, h: 38, style: 'instrument', hidden: true });
    const banner = game.spawn({ id: 'hint', texture: 'white', x: arena.width / 2, y: arena.height - 37,
        width: 580, height: 38, layer: 'hud', z: -1, tint: '#1c0d15', alpha: 0.9, visible: false });
    let placement = layout(ACTORS[stock.texture]);
    const preview = game.spawn({ ...placement.picture, id: 'preview', layer: 'front', x: 0, y: 0, alpha: 0.76, visible: false });
    const ring = game.graphics({ id: 'footprint', layer: 'front', width: FOOTPRINT_SIZE, height: FOOTPRINT_SIZE });
    ring.handle.visible = false;

    const quick = game.ui.button({ id: 'market', anchor: 'top-right', x: -152, y: 16, h: 46,
        style: 'icon', icon: 'shop', iconSize: 21, text: 'Market  [B]', tabIndex: -1, onClick: toggle });
    const rotate = game.ui.button({ id: 'rotate-structure', anchor: 'top-right', x: -310, y: 16, h: 46,
        style: 'icon', icon: 'restart', iconSize: 19, text: 'Rotate [T]', hidden: true, tabIndex: -1, onClick: rotatePlacement });
    const shop = createShop(n, (item, quantity) => {
        if (mode !== 'market' || available(n) < item.price * quantity) return;
        stock = item;
        remaining = quantity;
        vertical = false;
        placement = layout(ACTORS[stock.texture]);
        const { texture, frame, width, height } = placement.picture;
        preview.setTexture(texture, frame);
        preview.width = width;
        preview.height = height;
        preview.rot = ring.handle.rot = 0;
        const parts = footprint({ x: FOOTPRINT_SIZE / 2, y: FOOTPRINT_SIZE / 2 }, item.texture);
        ring.clear().draw(g => {
            g.fillStyle = '#ffffff';
            for (const offset of [OUTLINE_WIDTH / 2, -OUTLINE_WIDTH / 2]) {
                g.beginPath();
                for (const { x, y, radius } of parts) {
                    g.moveTo(x + radius + offset, y);
                    g.arc(x, y, radius + offset, 0, Math.PI * 2);
                }
                g.fill();
                g.globalCompositeOperation = 'destination-out';
            }
        });
        change('placing');
    }, () => change('combat'));

    function change(next: Mode): void {
        mode = next;
        shop.show(next === 'market');
        rotate.ui.hidden = next !== 'placing' || !stock.rotatable;
        if (next !== 'placing') remaining = 0;
        quick.ui.text = next === 'combat' ? 'Market  [B]' : 'Cancel  [B]';
        quick.ui.icon = next === 'combat' ? 'shop' : 'close';
        message = '';
        waitForRelease = true;
    }
    function toggle(): void {
        change(mode === 'combat' ? 'market' : 'combat');
    }
    function rotatePlacement(): void {
        if (mode !== 'placing' || !stock.rotatable) return;
        vertical = !vertical;
        preview.rot = ring.handle.rot = vertical ? Math.PI / 2 : 0;
    }
    function notify(text: string): void {
        message = text;
        until = arena.elapsed + 1.3;
    }

    // Consume placement and cancellation before world fire. Pause remains available via P.
    function handle(input: PlayInput): void {
        if (input.escape && mode !== 'combat') {
            input.escape = false;
            change('combat');
        } else if (input.market) toggle();
        if (input.rotateBuild) rotatePlacement();
        if (!input.fire) waitForRelease = false;
        if (mode === 'placing' && input.confirm && input.aim && !waitForRelease && !game.ui.hot) {
            if (placeStructure(arena, input.aim, stock, vertical) && --remaining === 0) {
                change('combat');
                notify(stock.gain ? 'Placed   /   Approach and press E to connect' : 'Rib placed');
            }
        } else if (input.connect && mode === 'combat') {
            notify(interact(arena));
        }
        if (mode !== 'combat' || waitForRelease || game.ui.hot) input.fire = false;
    }
    function update(input: PlayInput, details: boolean, dt: number): void {
        health.ui.text = arena.heart.hp + ' / ' + arena.heart.maxHp;
        wallet.ui.text = plasmaLabel(n);
        income.ui.hidden = !details;
        income.ui.text = '+' + rate(n.income) + '/s';
        strip.width = details ? 462 : 342;
        strip.x = 16 + strip.width / 2;
        shop.update(dt);
        preview.visible = ring.handle.visible = mode === 'placing' && input.aim !== null;
        let text = arena.elapsed < until ? message : hint(arena);
        if (mode === 'placing') {
            const at = input.aim;
            const reason = at ? placementError(arena, at, stock, vertical) : 'Move pointer to arena';
            if (at) {
                ring.handle.x = at.x;
                ring.handle.y = at.y;
                preview.x = at.x + (vertical ? -placement.dy : placement.dx);
                preview.y = at.y + (vertical ? placement.dx : placement.dy);
                ring.handle.tint = reason ? '#ff594d' : '#66ffce';
                preview.tint = reason ? '#ff786c' : '#ffffff';
            }
            text = (reason || 'Click to place') + '   /   ' + remaining + ' × ' + stock.name + '   /   Esc to cancel';
        }
        prompt.ui.hidden = !text;
        prompt.ui.text = text;
        banner.visible = !!text;
        banner.width = text.length * 10 + 32;
    }
    return { handle, update, get mode() { return mode; } };
}
