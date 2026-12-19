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
                base: 'paper', fill: '#ffdfa165', fillTo: '#ffbb572c', border: 1.8, borderColor: '#a23c1f',
                radius: [14, 13, 12, 15], innerShadow: 0.22, innerShadowWidth: 7, innerShadowColor: '#bb481f',
                ring: 1, ringInset: 3, ringColor: '#ffedb878',
            },
            tab: {
                base: 'card', fill: '#ffe1a4', fillTo: '#f5b95d', radius: [19, 19, 3, 3],
                borderColor: '#8b2d17', textColor: '#700e11', pattern: 'grain', patternColor: '#96171620',
                hover: { fill: '#fff0ba', fillTo: '#ffcd70' },
            },
            selected: {
                base: 'tab', fill: '#b42322', fillTo: '#761017', borderColor: '#630a0f', textColor: '#ffda8b',
                ringColor: '#ee6747', patternColor: '#fd996724',
                hover: { fill: '#ba2924', fillTo: '#8b1017' },
            },
            crimson: {
                base: 'paper', fill: '#ae2420', fillTo: '#810e13', textColor: '#ffdd90', radius: 6,
                border: 2, borderColor: '#5d0c0e', ring: 1, ringInset: 3, ringColor: '#ee755444',
                shadow: 0.28, shadowY: 2, shadowBlur: 2, shadowColor: '#721417',
                hover: { fill: '#df4834', fillTo: '#aa231a', textColor: '#fff3ca' },
                disabled: { tint: '#ffffff', fill: '#a55738', fillTo: '#8c4632', borderColor: '#8d492e', textColor: '#ffcf90' },
                pressed: { offsetY: 2 },
            },
            buy: {
                base: 'crimson', fill: '#ffe3a0', fillTo: '#f7b44d', textColor: '#641013', radius: 10,
                font: 'bold 18px serif', ringColor: '#fff6bcad',
                hover: { fill: '#fff5ca', fillTo: '#ffce6a', textColor: '#911312' },
                disabled: { fill: '#e0b676', fillTo: '#cf995e', borderColor: '#935331', textColor: '#5f281a', ring: 0 },
            },
            item: { font: '30px Pirata One', textAlign: 'left', textColor: '#600c0e' },
            caption: { font: '17px serif', textAlign: 'left', textColor: '#541113' },
            instrument: {
                fill: '#190e15ed', radius: 4, border: 1, borderColor: '#b06351', textColor: '#ffe2ba',
                font: 'bold 16px monospace',
            },
            label: { font: 'bold 17px sans-serif', textColor: '#ffddbe' },
        },
    });
    game.ui.theme = 'heartguard';
}
