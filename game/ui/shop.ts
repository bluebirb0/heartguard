import { game } from '../engine.js';
import { ACTORS, layout } from '../art/sprites.js';
import { available, CATALOG, plasmaLabel, type Network, type Stock } from '../vascular.js';
import { PAGE_HEIGHT, PAGE_WIDTH } from './shopArt.js';

const TABS = [
    { name: 'Market', icon: 'shop' },
    { name: 'Pharma', icon: 'potion' },
    { name: 'Demon', icon: 'horns' },
];
const VISIBLE_ROWS = 2;
const ROW = 182;
const TOP = 127;
const HEIGHT = ROW * VISIBLE_ROWS - 10;
const MAX_SCROLL = Math.max(0, CATALOG.length - VISIBLE_ROWS) * ROW;
const SCROLL_EASE = 20;
const CARD_WIDTH = 448;
// The portrait centres the entire silhouette, including the tips above a Rib's root.
const PORTRAITS = {
    bulb: { width: 118, lift: 0 },
    artery: { width: 106, lift: 0 },
    rib: { width: 98, lift: 20 },
};
const MAX_QUANTITY = 99;
const INK = '#600c0e';
type Panel = ReturnType<typeof game.ui.panel>;
type Order = (stock: Stock, quantity: number) => void;

function itemCard(parent: Panel, stock: Stock, order: Order)
{
    const card = game.ui.panel({ parent, w: CARD_WIDTH, h: ROW - 10, style: 'card' });
    game.ui.label({ parent: card, x: 133, y: 10, w: 290, h: 39, text: stock.name, style: 'item' });
    game.ui.label({ parent: card, x: 133, y: 49, w: 304, h: 25, text: stock.description, style: 'caption' });
    game.ui.label({ parent: card, x: 148, y: 81, w: 114, h: 23,
        text: stock.hp + ' HP', style: { font: 'bold 17px serif', textAlign: 'left', textColor: '#b41a19' } });
    game.ui.label({ parent: card, x: 264, y: 81, w: 160, h: 23,
        text: stock.gain ? stock.gain + '× flow' : 'Barrier',
        style: { font: 'bold 17px serif', textAlign: 'left', textColor: '#096b62' } });

    let quantity = 1;
    const row = { parent: card, y: 117, h: 37, w: 36, style: 'crimson', tabIndex: -1 };
    // A clipped button still has its full hit area in AE. Accept only the part
    // on the page, even when a wheel gesture stops halfway through a button.
    function insidePage(): boolean {
        const pointer = game.kernel.input.pointers.find(p => p.id !== -1);
        const viewport = parent.ui.rect;
        return !pointer || (pointer.y >= viewport.y && pointer.y < viewport.y + viewport.h);
    }
    const less = game.ui.button({ ...row, x: 135, id: 'less-' + stock.texture,
        accessibleLabel: 'Fewer ' + stock.name, onClick: () => { if (insidePage()) quantity = Math.max(1, quantity - 1); } });
    const count = game.ui.label({ ...row, x: 171, style: { font: 'bold 19px serif', textColor: INK } });
    const more = game.ui.button({ ...row, x: 207, id: 'more-' + stock.texture,
        accessibleLabel: 'More ' + stock.name, onClick: () => { if (insidePage()) quantity = Math.min(MAX_QUANTITY, quantity + 1); } });
    const buy = game.ui.button({ ...row, x: 265, w: 162, style: 'buy',
        id: 'buy-' + stock.texture, onClick: () => { if (insidePage()) order(stock, quantity); } });

    function refresh(balance: number, y: number): void {
        card.ui.y = y;
        card.ui.hidden = y + card.ui.h <= 0 || y >= HEIGHT;
        if (card.ui.hidden) return;
        less.ui.hidden = more.ui.hidden = buy.ui.hidden = y + row.y + row.h <= 0 || y + row.y >= HEIGHT;
        const cost = quantity * stock.price;
        less.ui.disabled = quantity <= 1;
        more.ui.disabled = quantity >= MAX_QUANTITY;
        count.ui.text = String(quantity);
        buy.ui.disabled = balance < cost;
        buy.ui.text = 'Buy  ' + cost;
    }
    return { card, refresh };
}

// Icons are sprites, outside the UI shader's clip. This viewport holds only ink,
// redrawn when the scroll position changes. Button input and text stay native.
function itemArt()
{
    const portraits = CATALOG.map(({ texture }) => layout(ACTORS[texture], PORTRAITS[texture].width));
    const art = game.graphics({ id: 'shop-art', layer: 'hud', width: CARD_WIDTH, height: HEIGHT });
    art.handle.visible = false;
    art.handle.z = 3.5;
    const symbol = (name: Parameters<typeof game.ui.icon>[0], x: number, y: number, size: number, color: string) => {
        art.sprite(game.assets.frames(game.ui.icon(name)), x, y, size, size);
        art.draw(g => {
            g.globalCompositeOperation = 'source-atop';
            g.fillStyle = color;
            g.fillRect(x - size / 2, y - size / 2, size, size);
        });
    };
    let previous = NaN;
    function draw(x: number, y: number, offset: number): void {
        art.handle.x = x + CARD_WIDTH / 2;
        art.handle.y = y + HEIGHT / 2;
        art.handle.snap();
        if (previous === offset) return;
        previous = offset;
        art.clear();
        CATALOG.forEach((stock, i) => {
            const top = i * ROW - offset;
            if (top >= HEIGHT || top + ROW <= 0) return;
            const { picture, index, dx, dy } = portraits[i];
            art.sprite(game.assets.frames('medallion'), 67, top + 86, 121, 121);
            art.sprite(index, 67 + dx, top + 86 + dy + PORTRAITS[stock.texture].lift, picture.width, picture.height);
            art.sprite(game.assets.frames('vein-corner'), 418, top + 30, 55, 55);
            symbol('heart', 143, top + 93, 17, '#b41a19');
            symbol(stock.gain ? 'drop' : 'shield', 258, top + 93, 18, '#096b62');
            symbol('minus', 153, top + 136, 20, '#ffdd90');
            symbol('plus', 225, top + 136, 20, '#ffdd90');
            symbol('drop', 297, top + 136, 18, INK);
        });
    }
    return { handle: art.handle, draw };
}

// The later shops have their own currencies and unlock rules in the design.
function preview(parent: Panel, icon: string, title: string, note: string)
{
    const page = game.ui.panel({ parent, y: TOP, w: PAGE_WIDTH, h: HEIGHT, style: 'card', hidden: true });
    const line = { parent: page, w: PAGE_WIDTH };
    game.ui.label({ ...line, y: 52, h: 102, icon, iconSize: 90, style: { textColor: INK } });
    game.ui.label({ ...line, y: 163, h: 55, text: title, style: { font: '40px Pirata One', textColor: INK } });
    game.ui.label({ ...line, y: 225, h: 30, text: note, style: { font: '18px serif', textColor: INK } });
    game.ui.label({ ...line, y: 274, h: 28, icon: 'lock', iconSize: 17, text: 'Unavailable in this build',
        style: { font: 'bold 15px serif', textColor: '#8a3521' } });
    return page;
}

export function createShop(network: Network, order: Order, close: () => void)
{
    const panel = game.ui.panel({ id: 'shop', anchor: 'top-right', x: -56, y: 110, w: PAGE_WIDTH, h: PAGE_HEIGHT,
        style: 'paper', hidden: true });
    // The page artwork follows the same safe-area anchor as the live controls.
    const book = game.spawn({ id: 'binding', texture: 'market-book', layer: 'hud', z: -0.8,
        x: 0, y: 0, width: 620, height: 664, visible: false });
    const ink = game.spawn({ id: 'ornaments', texture: 'market-ink', layer: 'hud', z: -0.7, x: 0, y: 0, visible: false });
    game.ui.label({ parent: panel, x: 2, y: 0, w: 245, h: 48, text: 'Vessel Market',
        style: { font: '43px Pirata One', textAlign: 'left', textColor: INK } });
    const balance = game.ui.label({ parent: panel, x: 235, y: 3, w: 194, h: 44, icon: 'drop', iconSize: 21,
        style: { font: 'bold 19px serif', textColor: INK, textAlign: 'right' } });
    game.ui.button({ parent: panel, id: 'close-shop', z: 4, x: 444, y: 4, w: 40, h: 40, icon: 'close',
        style: 'crimson', accessibleLabel: 'Close market', tabIndex: -1, onClick: close });

    const tabs = TABS.map(({ name, icon }, i) => game.ui.button({ parent: panel, id: 'tab-' + name.toLowerCase(),
        x: 162 * i, y: 62, z: 4, w: 162, h: 47, accessibleLabel: name, icon, iconSize: 32,
        style: i === 0 ? 'selected' : 'tab', tabIndex: -1, onClick: () => select(i) }));
    const market = game.ui.panel({ parent: panel, y: TOP, w: PAGE_WIDTH, h: HEIGHT, style: 'paper', clip: true });
    const art = itemArt();
    const cards = CATALOG.map(stock => itemCard(market, stock, order));
    const pages = [market,
        preview(panel, 'potion', 'Supplements', 'Compounds fund temporary enhancements.'),
        preview(panel, 'horns', 'Demon bargains', 'Late-run bargains trade one strength for another.')];
    const footer = game.ui.label({ parent: panel, y: 496, w: PAGE_WIDTH, h: 36,
        text: 'Pay on placement   •   E to connect   •   Esc to cancel',
        style: { font: 'bold 15px serif', textColor: INK } });

    let offset = 0, goal = 0;
    let grab: number | null = null;
    const trackHeight = HEIGHT - 80;
    const thumbHeight = trackHeight * VISIBLE_ROWS / CATALOG.length;
    game.ui.panel({ parent: market, x: 464, y: 40, w: 12, h: trackHeight,
        style: { base: 'paper', fill: '#8f1616', borderColor: '#690f0d', border: 1.5, radius: 6 } });
    const thumb = game.ui.panel({ parent: market, x: 463, y: 40, w: 14, h: thumbHeight,
        style: { base: 'paper', fill: '#ff9267', borderColor: '#721315', border: 1.8, radius: 7 } });
    const arrow = { parent: market, x: 454, w: 32, h: 32, tabIndex: -1, style: 'crimson', iconSize: 17 };
    const up = game.ui.button({ ...arrow, id: 'scroll-up', icon: 'caret-up',
        accessibleLabel: 'Previous item', onClick: () => scroll(-ROW) });
    const down = game.ui.button({ ...arrow, id: 'scroll-down', y: HEIGHT - 32, icon: 'caret-down',
        accessibleLabel: 'Next item', onClick: () => scroll(ROW) });

    function scroll(delta: number): void {
        goal = Math.min(MAX_SCROLL, Math.max(0, goal + delta));
        up.ui.disabled = goal === 0;
        down.ui.disabled = goal === MAX_SCROLL;
    }
    // Take each wheel event once before the UI claims it. The polled wheel
    // total is shared by every simulation step in the same rendered frame.
    const wheel = game.kernel.input.consume('shell', {
        pointer(event) {
            if (event.type !== 'wheel' || panel.ui.hidden || market.ui.hidden || panel.frozen) return;
            scroll(event.deltaY ?? 0);
            event.claim();
        },
    });
    game.kernel.own(() => wheel.cancel());
    function select(tab: number): void {
        grab = null;
        tabs.forEach((button, i) => { button.ui.style = i === tab ? 'selected' : 'tab'; });
        tabs[2].ui.icon = tab === 2 ? 'horns-gold' : 'horns';
        pages.forEach((page, i) => { page.ui.hidden = i !== tab; });
        art.handle.visible = tab === 0;
        footer.ui.hidden = tab !== 0;
    }
    function update(dt: number): void {
        if (panel.ui.hidden) return;
        const { x, y } = panel.ui.rect;
        book.x = ink.x = x + PAGE_WIDTH / 2;
        ink.y = y + PAGE_HEIGHT / 2;
        book.y = ink.y + 11;
        const plasma = available(network);
        balance.ui.text = plasmaLabel(network);
        if (market.ui.hidden) return;
        const input = game.kernel.input;
        const pointer = input.pointers.find(p => (p.down || p.released) && p.button === 0);
        if (!pointer) grab = null;
        if (pointer?.pressed && MAX_SCROLL) {
            const rect = thumb.ui.rect;
            if (pointer.x >= rect.x - 5 && pointer.x <= rect.x + rect.w + 5 &&
                pointer.y >= rect.y && pointer.y <= rect.y + rect.h) grab = pointer.y - rect.y;
        }
        if (pointer && grab !== null) {
            const fraction = (pointer.y - grab - y - TOP - 40) / (trackHeight - thumbHeight);
            scroll(fraction * MAX_SCROLL - goal);
            offset = goal;
            if (pointer.released) grab = null;
        } else {
            offset += (goal - offset) * (1 - Math.exp(-SCROLL_EASE * dt));
        }
        if (Math.abs(goal - offset) < 0.1) offset = goal;
        const pixels = Math.round(offset);
        thumb.ui.y = 40 + pixels * trackHeight / (ROW * CATALOG.length);
        cards.forEach(({ refresh }, i) => refresh(plasma, i * ROW - pixels));
        // Phaser has already placed this tick's widgets. Match their actual centres,
        // not the requested offset that will take effect on the next UI pass.
        const first = cards[0].card;
        art.draw(x, y + TOP, y + TOP + first.ui.h / 2 - first.y);
    }
    function show(open: boolean): void {
        panel.ui.hidden = !open;
        book.visible = ink.visible = art.handle.visible = open;
        if (open) {
            select(0);
            scroll(0);
            update(0);
            book.snap();
            ink.snap();
        }
    }
    return { show, update };
}
