import { type Brush, gradient, line, oval, shape } from './paint.js';

const EDGE = '#490d17';

// Paint the vessels back to front so their overlaps read at 112 logical pixels.
function artery(g: Brush, path: string, width: number): void
{
    line(g, path, EDGE, width + 4);
    line(g, path, '#a21d23', width);
    g.save();
    g.translate(-1, -width * 0.14);
    line(g, path, '#dc3831', width * 0.69);
    g.translate(0, -width * 0.16);
    line(g, path, '#ff7a58', width * 0.16);
    g.restore();
}

function opening(g: Brush, x: number, y: number, size: number, rot: number): void
{
    oval(g, x, y, size, size * 0.5, EDGE, rot);
    oval(g, x, y, size - 1.6, size * 0.37, '#ff7258', rot);
    oval(g, x, y - 0.6, size - 2.6, size * 0.27, '#660e19', rot);
}

export function paintHeart(g: Brush): void
{
    for (const [x, y, tilt] of [[37, 9, -0.4], [56, 6, 0], [73, 11, 0.42]]) {
        artery(g, 'M' + x + ' ' + y + ' L' + (x - tilt * 20) + ' 31', 11);
        opening(g, x, y, 7.4, tilt);
    }
    artery(g, 'M44 55 C28 13 72 10 81 34 L85 56', 20);
    artery(g, 'M28 47 Q35 24 17 23', 13);
    opening(g, 16, 23, 8.5, 1.76);
    shape(g, 'M54 91 C20 86 1 70 10 46 C16 28 44 26 54 47Z',
        gradient(g, 32, 87, '#ff7250', '#da282a', '#740d1e'), EDGE, 2.8);
    artery(g, 'M64 56 Q68 43 100 49', 12);
    opening(g, 101, 49, 8, 1.47);
    const muscle = 'M56 49 C38 31 13 50 19 72 C23 86 49 107 59 109 C71 111 96 87 98 69 C101 44 78 36 65 48Z';
    shape(g, muscle, gradient(g, 42, 110, '#ff6141', '#ce252c', '#750f20'), EDGE, 3);
    line(g, 'M23 69 C19 51 38 40 51 49 M76 49 Q89 49 92 62', '#ff9b6f', 3);
    line(g, 'M27 54 Q30 50 35 49 M17 46 Q19 42 23 41 M44 31 Q47 25 54 24', '#ffd6a9', 2.5);
    line(g, 'M24 76 Q40 99 58 104 Q71 106 89 80', '#9c1624', 2.5);
    artery(g, 'M54 51 C54 28 79 38 95 29', 13);
    opening(g, 96, 29, 8.8, 1.27);

    // Taper from the central coronary artery into the smaller branches.
    for (const [path, width] of [
        ['M70 40 C58 50 69 56 57 65 Q44 74 51 91', 5],
        ['M63 55 Q47 52 41 63 L33 65', 3.5],
        ['M61 61 Q77 66 79 80', 3.2],
        ['M55 67 Q66 76 63 90', 2.8],
        ['M49 76 Q39 76 36 82 M71 66 Q79 64 84 69 M64 79 Q70 81 70 87 M42 62 L42 69', 1.6],
    ] as const) {
        g.save();
        g.translate(0, 1.6);
        line(g, path, '#851322', width + 1.2);
        g.restore();
        line(g, path, '#fe6847', width);
        line(g, path, '#ffac79', width * 0.35);
    }
}
