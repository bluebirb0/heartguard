import { game } from '../engine.js';

/** Gilded edges and dried blood for navigation. Combat data uses the compact instrument styles. */
export function installTheme(): void
{
    game.ui.defineTheme({
        name: 'heartguard',
        font: 'bold 18px sans-serif',
        fonts: [{ family: 'Pirata One', url: 'https://cdn.phaser.games/gameblocks/fonts/pirata-one-55795ddccc25797f592b.glb' }],
        styles: {
            heading: {
                font: '108px Pirata One', textColor: '#ffdfb0', textColorTo: '#ffa56e', textStroke: 7,
                textStrokeColor: '#480f18', textDepth: 5, textDepthColor: '#2c0912', letterSpacing: 1,
            },
            default: {
                font: '28px Pirata One', radius: [6, 12, 6, 12], fill: '#671622', fillTo: '#480f1b',
                border: 2, borderColor: '#a84239', textColor: '#ffdeb2', pattern: 'grain',
                patternColor: '#ffab791a', shadow: 0.4, shadowColor: '#260511', shadowY: 3, shadowBlur: 4,
                hover: { fill: '#9a2c31', borderColor: '#ff9774' }, pressed: { offsetY: 2, fill: '#46151b' },
            },
            good: {
                base: 'default', font: '32px Pirata One', fill: '#ffdcac', fillTo: '#f2a46f',
                border: 3, borderColor: '#55141b', ring: 1, ringInset: 6, ringColor: '#b55b4077',
                textColor: '#511320', patternColor: '#71112420',
                hover: { fill: '#fff2d0', fillTo: '#ffc690', borderColor: '#8e3023' },
                pressed: { fill: '#ffb37b', offsetY: 2 },
            },
            dark: {
                radius: 12, fill: '#32121f', fillTo: '#160f19', border: 2, borderColor: '#9d5442',
                shadow: 0.6, shadowBlur: 24, shadowY: 8, pattern: 'grain', patternColor: '#ffbb8112',
            },
            title: { font: '40px Pirata One', textColor: '#ffddb4', fill: '#00000000', radius: 0 },
            icon: {
                base: 'default', radius: 8, fill: '#341018ed', fillTo: '#281016ec',
                borderColor: '#aa5c49', border: 1.5, font: 'bold 17px sans-serif',
            },
            paper: { fill: '#00000000', radius: 0, border: 0, shadow: 0, bevel: 0, gloss: 0 },
            card: {
                base: 'paper', fill: '#471c26', fillTo: '#2d1420', border: 1, borderColor: '#753337',
                radius: 8, pattern: 'grain', patternColor: '#ffa06d15',
            },
            tab: {
                base: 'icon', font: 'bold 16px sans-serif', radius: 6, fill: '#21101c', fillTo: '#24111b',
                textColor: '#d69e88', borderColor: '#733938', border: 1,
                hover: { fill: '#773139', textColor: '#fff1c8' },
            },
            selected: {
                base: 'tab', fill: '#98362f', fillTo: '#692125', borderColor: '#fda067', textColor: '#ffdfac',
            },
            buy: {
                base: 'good', radius: 6, border: 1, ring: 0, font: 'bold 17px sans-serif',
                disabled: { fill: '#41232c', fillTo: '#361d27', borderColor: '#74404a', textColor: '#daa48d' },
            },
            item: { font: '31px Pirata One', textAlign: 'left', textColor: '#ffe3b8' },
            caption: { font: '16px sans-serif', textAlign: 'left', textColor: '#eac1ad' },
            instrument: {
                fill: '#190e15ed', radius: 4, border: 1, borderColor: '#b06351', textColor: '#ffe2ba',
                font: 'bold 16px monospace',
            },
            label: { font: 'bold 17px sans-serif', textColor: '#ffddbe' },
        },
    });
    game.ui.theme = 'heartguard';
}
