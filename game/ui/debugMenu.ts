import { game } from '../engine.js';
import { resizeHeart, type Arena } from '../arena.js';
import type { PlayInput } from '../input.js';

const MARGIN = 16;
const WIDTH = 212;
const HEIGHT = 235;
const INSET = 10;
const CONTROL_WIDTH = WIDTH - INSET * 2;
const SPEED_RANGE = { min: 0.5, max: 3, step: 0.25 };
const SPAWN_RANGE = { min: 0, max: 4, step: 0.25 };
const HEART_RANGE = { min: 0.5, max: 2, step: 0.05 };
const DASH_RANGE = { min: 0.25, max: 4, step: 0.25 };
const PANEL = { fill: '#202226', border: 1, borderColor: '#70747c', radius: 3 };
const LABEL = { font: '14px monospace', textColor: '#f4f4f5', textAlign: 'left' } as const;
const SLIDER_PARTS = {
    track: { fill: '#43464d', radius: 2 },
    fill: { fill: '#9da4b0', radius: 2 },
    knob: { fill: '#f4f4f5', radius: 3 },
};

export function createDebugMenu(arena: Arena)
{
    const panel = game.ui.panel({
        id: 'debug-menu', anchor: 'bottom-left', x: MARGIN, y: -53, w: WIDTH, h: HEIGHT,
        style: PANEL, hidden: true,
    });
    const button = game.ui.button({
        id: 'debug-toggle', anchor: 'bottom-left', x: MARGIN, y: -MARGIN, h: 29,
        style: { ...PANEL, ...LABEL, textAlign: 'center', hover: { fill: '#383b42' } },
        text: 'Debug [G]', tabIndex: -1, onClick: toggle,
    });
    let panelPress = false;

    function toggle(): void {
        panel.ui.hidden = !panel.ui.hidden;
        button.ui.text = panel.ui.hidden ? 'Debug [G]' : 'Hide debug [G]';
    }

    function slider(id: string, label: string, field: Exclude<keyof Arena['debug'], 'fullPriceShots'>, y: number, range: typeof SPEED_RANGE): void {
        const value = (amount: number) => `${label}  ${Number(amount.toFixed(2))}×`;
        const caption = game.ui.label({
            id: `${id}-value`, parent: panel, x: INSET, y, w: CONTROL_WIDTH, h: 19, style: LABEL,
            text: value(arena.debug[field]),
        });
        game.ui.slider({
            id, parent: panel, x: INSET, y: y + 18, w: CONTROL_WIDTH, h: 18, tabIndex: -1,
            roles: SLIDER_PARTS,
            accessibleLabel: label, value: arena.debug[field], ...range,
            onChange: amount => {
                if (field === 'heartScale') resizeHeart(arena, amount);
                else arena.debug[field] = amount;
                caption.ui.text = value(amount);
            },
        });
    }

    slider('debug-speed', 'Move speed', 'playerSpeed', 8, SPEED_RANGE);
    slider('debug-spawn-rate', 'Enemy spawn rate', 'spawnRate', 49, SPAWN_RANGE);
    slider('debug-dash-refresh', 'Dash refresh rate', 'dashRefreshRate', 90, DASH_RANGE);
    slider('debug-heart-size', 'Heart size', 'heartScale', 131, HEART_RANGE);
    function checkbox(id: string, text: string, y: number, checked: boolean, onToggle: (checked: boolean) => void) {
        return game.ui.checkbox({
            id, text, parent: panel, x: INSET, y, h: 24, w: CONTROL_WIDTH,
            style: { ...LABEL, fill: '#43464d', border: 1, borderColor: '#9da4b0', radius: 2 },
            roles: { tick: { fill: '#f4f4f5' } }, tabIndex: -1,
            value: Number(checked), onChange: value => onToggle(value === 1),
        });
    }
    const infinite = checkbox('debug-infinite-plasma', 'Infinite plasma', 171, arena.network.infinitePlasma, checked => {
        arena.network.infinitePlasma = checked;
        if (checked) {
            arena.debug.fullPriceShots = false;
            fullPrice.ui.value = 0;
        }
    });
    const fullPrice = checkbox('debug-full-price-shots', '1 plasma per shot', 201, arena.debug.fullPriceShots, checked => {
        arena.debug.fullPriceShots = checked;
        if (checked) {
            arena.network.infinitePlasma = false;
            infinite.ui.value = 0;
        }
    });

    function handlePointer(input: PlayInput): boolean {
        const pointer = input.pointer;
        const rect = panel.ui.rect;
        const toggleRect = button.ui.rect;
        const contains = ({ x, y, w, h }: typeof rect) => pointer &&
            pointer.x >= x && pointer.x < x + w && pointer.y >= y && pointer.y < y + h;
        const over = Boolean(contains(toggleRect) || (!panel.ui.hidden && contains(rect)));
        if (pointer?.pressed) panelPress = over;
        if (over || panelPress) input.fire = input.confirm = false;
        if (!pointer?.down) panelPress = false;
        return over || panelPress;
    }

    return { toggle, handlePointer };
}
