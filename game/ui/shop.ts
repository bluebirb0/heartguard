import { game } from '../engine.js';
import { CATALOG, type Network, type Stock } from '../vascular.js';

const TABS = [
    { name: 'Market', icon: 'shop' },
    { name: 'Pharma', icon: 'potion' },
    { name: 'Demon', icon: 'horns' },
];
const VISIBLE_ROWS = 2;
const ROW = 216;
const HEIGHT = ROW * VISIBLE_ROWS - 10;
const MAX_SCROLL = Math.max(0, CATALOG.length - VISIBLE_ROWS);
const MAX_QUANTITY = 99;
type Panel = ReturnType<typeof game.ui.panel>;
type Order = (stock: Stock, quantity: number) => void;

function itemCard(parent: Panel, stock: Stock, order: Order)
{
    const card = game.ui.panel({ parent, w: 500, h: ROW - 10, style: 'card' });
    game.ui.label({ parent: card, x: 4, y: 30, w: 148, h: 148, icon: 'portrait-' + stock.texture, iconSize: 146 });
    game.ui.label({ parent: card, x: 156, y: 18, w: 322, h: 40, text: stock.name, style: 'item' });
    game.ui.label({ parent: card, x: 156, y: 65, w: 330, h: 24, text: stock.description, style: 'caption' });
    game.ui.label({ parent: card, x: 156, y: 98, w: 110, h: 24, icon: 'heart', iconSize: 15,
        text: stock.hp + ' HP', style: { font: 'bold 16px monospace', textAlign: 'left', textColor: '#ff877d' } });
    game.ui.label({ parent: card, x: 269, y: 98, w: 198, h: 24, icon: 'drop', iconSize: 15,
        text: stock.gain + '× flow', style: { font: 'bold 16px monospace', textAlign: 'left', textColor: '#75dfbd' } });

    let quantity = 1;
    const row = { parent: card, y: 140, h: 46, w: 39, style: 'tab', tabIndex: -1 };
    const less = game.ui.button({ ...row, x: 156, icon: 'minus', iconSize: 16, id: 'less-' + stock.texture,
        accessibleLabel: 'Fewer ' + stock.name, onClick: () => { quantity = Math.max(1, quantity - 1); } });
    const count = game.ui.label({ ...row, x: 195, style: 'instrument' });
    const more = game.ui.button({ ...row, x: 234, icon: 'plus', iconSize: 16, id: 'more-' + stock.texture,
        accessibleLabel: 'More ' + stock.name, onClick: () => { quantity = Math.min(MAX_QUANTITY, quantity + 1); } });
    const buy = game.ui.button({ ...row, x: 288, w: 194, style: 'buy', icon: 'drop', iconSize: 18,
        id: 'buy-' + stock.texture, onClick: () => order(stock, quantity) });

    function refresh(balance: number) {
        const cost = quantity * stock.price;
        less.ui.disabled = quantity <= 1;
        more.ui.disabled = quantity >= MAX_QUANTITY;
        count.ui.text = String(quantity);
        buy.ui.disabled = balance < cost;
        buy.ui.text = 'Buy   ' + cost;
    }
    return { card, refresh };
}

// The later shops have their own currencies and unlock rules in the design.
function preview(parent: Panel, icon: string, title: string, note: string)
{
    const page = game.ui.panel({ parent, x: 18, y: 136, w: 538, h: HEIGHT, style: 'card', hidden: true });
    game.ui.label({ parent: page, y: 78, w: 538, h: 108, icon, iconSize: 96, style: { textColor: '#dc926b' } });
    game.ui.label({ parent: page, y: 195, w: 538, h: 54, text: title, style: 'title' });
    game.ui.label({ parent: page, y: 253, w: 538, h: 32, text: note });
    game.ui.label({ parent: page, y: 300, w: 538, h: 28, icon: 'lock', iconSize: 17, text: 'Unavailable in this build',
        style: { font: 'bold 15px sans-serif', textColor: '#d69381' } });
    return page;
}

export function createShop(network: Network, order: Order, close: () => void)
{
    const panel = game.ui.panel({ id: 'shop', anchor: 'top-right', x: -16, y: 82, w: 574, h: 614,
        style: 'dark', hidden: true });
    game.ui.label({ parent: panel, x: 22, y: 9, w: 254, h: 54, text: 'Vessel Market',
        style: { base: 'title', textAlign: 'left' } });
    const balance = game.ui.label({ parent: panel, x: 266, y: 12, w: 224, h: 46, icon: 'drop', iconSize: 20,
        style: { font: 'bold 18px monospace', textColor: '#ffcc85', textAlign: 'right' } });
    game.ui.button({ parent: panel, id: 'close-shop', x: 511, y: 12, w: 44, h: 44, icon: 'close',
        style: 'icon', tabIndex: -1, onClick: close });

    const tabs = TABS.map(({ name, icon }, i) => game.ui.button({ parent: panel, id: 'tab-' + name.toLowerCase(),
        x: 18 + 182 * i, y: 71, w: 174, h: 50, text: name, icon, iconSize: 24,
        style: i === 0 ? 'selected' : 'tab', tabIndex: -1, onClick: () => select(i) }));
    const market = game.ui.panel({ parent: panel, x: 18, y: 136, w: 538, h: HEIGHT, style: 'paper' });
    const cards = CATALOG.map(stock => itemCard(market, stock, order));
    const pages = [market,
        preview(panel, 'potion', 'Supplements', 'Compounds fund temporary enhancements.'),
        preview(panel, 'horns', 'Demon bargains', 'Late-run bargains trade one strength for another.')];
    const footer = game.ui.label({ parent: panel, y: 566, w: 574, h: 38,
        text: 'Pay on placement    •    E to connect    •    Esc to cancel',
        style: { font: '15px sans-serif', textColor: '#dba58e' } });

    let offset = 0;
    const trackHeight = HEIGHT - 84;
    const thumbHeight = trackHeight * VISIBLE_ROWS / CATALOG.length;
    game.ui.panel({ parent: market, x: 519, y: 42, w: 4, h: trackHeight, style: { base: 'paper', fill: '#612733' } });
    const thumb = game.ui.panel({ parent: market, x: 517, y: 42, w: 8, h: thumbHeight,
        style: { base: 'paper', fill: '#df9162', radius: 4 } });
    const arrow = { parent: market, x: 505, w: 32, h: 34, tabIndex: -1, style: 'tab', iconSize: 16 };
    const up = game.ui.button({ ...arrow, id: 'scroll-up', icon: 'caret-up', onClick: () => scroll(-1) });
    const down = game.ui.button({ ...arrow, id: 'scroll-down', y: HEIGHT - 34, icon: 'caret-down', onClick: () => scroll(1) });

    function scroll(delta: number): void {
        offset = Math.min(MAX_SCROLL, Math.max(0, offset + delta));
        // Scroll by whole cards. Icons and panel text use separate render passes.
        cards.forEach(({ card }, index) => {
            const row = index - offset;
            card.ui.hidden = row < 0 || row >= VISIBLE_ROWS;
            card.ui.y = row * ROW;
        });
        thumb.ui.y = 42 + offset * trackHeight / CATALOG.length;
        up.ui.disabled = offset === 0;
        down.ui.disabled = offset === MAX_SCROLL;
    }
    function select(tab: number): void {
        tabs.forEach((button, i) => { button.ui.style = i === tab ? 'selected' : 'tab'; });
        pages.forEach((page, i) => { page.ui.hidden = i !== tab; });
        footer.ui.hidden = tab !== 0;
    }
    function update(): void {
        if (panel.ui.hidden) return;
        balance.ui.text = Math.floor(network.balance + 1e-8) + ' plasma';
        if (market.ui.hidden) return;
        const wheel = game.kernel.input.wheel;
        if (wheel) scroll(Math.sign(wheel));
        for (const { card, refresh } of cards) if (!card.ui.hidden) refresh(network.balance);
    }
    function show(open: boolean): void {
        panel.ui.hidden = !open;
        if (open) {
            select(0);
            scroll(0);
            update();
        }
    }
    return { show, update };
}
