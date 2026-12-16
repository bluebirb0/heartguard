import { type Brush, fill, gradient, line, oval, shape } from './paint.js';

const EDGE = '#270610';
const PULSE = [0, 1, 0.5, 0.16, 0.55, 0.2, 0, 0];
export const HEART_FRAMES = PULSE.length;

function opening(g: Brush, x: number, y: number, size: number, angle: number): void
{
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    oval(g, 0, 0, size, size * 0.51, EDGE);
    oval(g, 0, 0.25, size - 1.7, size * 0.36, '#f57458');
    oval(g, 0, -0.35, size - 2.3, size * 0.26, '#250512');
    g.restore();
}

// The ring of connective tissue stays planted as the heart contracts above it.
function paintRoot(g: Brush): void
{
    shape(g, 'M13 67 Q2 70 7 81 Q2 92 15 92 Q18 102 28 101 Q33 108 40 106 Q48 114 55 109 Q63 113 69 108 Q79 109 82 102 Q92 102 94 93 Q105 90 101 82 Q107 71 96 66 Z',
        gradient(g, 75, 110, '#521024', '#a62824', '#430d21'), EDGE, 2);
    line(g, 'M9 74 Q5 82 14 85 Q21 84 24 94 Q31 94 38 100 L48 104 M62 105 Q68 101 77 100 Q80 95 88 93 Q89 86 97 82',
        '#c5402b', 4);
    line(g, 'M10 74 L9 77 M18 86 L20 87 M28 94 L31 95 M40 101 L43 102 M66 103 L68 102 M92 85 L95 83', '#ff8760', 1.6);
    for (const [x, y] of [[12, 79], [31, 100], [56, 107], [84, 94]]) {
        oval(g, x, y, 2.8, 2.2, '#720e14');
    }
}

function paintVessels(g: Brush): void
{
    for (const [x, y, angle] of [[35, 8, -0.42], [54, 5, 0], [71, 11, 0.4]]) {
        g.save();
        g.translate(x, y);
        g.rotate(angle);
        shape(g, 'M-6 0 Q-6 12 -9 24 H9 Q6 16 6 0Z', gradient(g, 0, 22, '#e2422c', '#89141a'), EDGE, 2.4);
        line(g, 'M-3 3 V11', '#ff7855', 2);
        g.restore();
        opening(g, x, y, 7.3, angle);
    }
    shape(g, 'M22 46 Q27 31 14 30 L18 17 Q32 17 37 31 L38 49Z', gradient(g, 16, 40, '#ed5137', '#8d101c'), EDGE, 2.4);
    opening(g, 16, 23, 8.2, 1.79);
    line(g, 'M22 20 Q28 21 30 25', '#fa7154', 2);

    shape(g, 'M37 51 C22 19 63 3 80 24 Q88 34 82 53 L71 53 Q73 23 55 32 Q47 36 52 48Z',
        gradient(g, 17, 47, '#ff7154', '#ea4538', '#941521'), EDGE, 2.5);
    line(g, 'M37 38 Q40 21 58 20', '#ff9872', 4);
    line(g, 'M42 27 Q44 24 48 23', '#ffe1ae', 2.3);
    fill(g, 'M43 44 Q42 27 59 26 Q69 25 75 33 Q64 26 55 33 Q49 38 52 47Z', '#a52023');

    shape(g, 'M42 85 C8 88 -5 60 11 42 Q24 28 40 40 L49 59Z',
        gradient(g, 34, 86, '#fc6445', '#c02424', '#690d1a'), EDGE, 2.7);
    line(g, 'M11 54 Q14 44 23 41', '#ef472f', 5);
    line(g, 'M14 49 Q16 46 20 44', '#ffae7c', 2.3);
    shape(g, 'M68 55 Q73 40 101 43 L102 56 Q81 54 79 64Z', '#c82b25', EDGE, 2.5);
    line(g, 'M84 47 Q93 44 99 46', '#f95638', 2.4);
    opening(g, 102, 49, 8, 1.45);
}

// Narrow, branching coronary vessels with one shared shadow beneath their junctions.
const CORONARIES = [
    ['M70 39 Q62 47 61 55 C60 64 47 66 47 82 L48 90', 4.6],
    ['M61 55 Q56 49 49 54 Q40 53 35 61 M55 53 Q48 57 50 62', 3.2],
    ['M60 56 Q65 62 73 64 Q81 66 82 74 M72 65 Q76 63 79 64', 3],
    ['M49 70 Q36 75 32 69 M44 72 Q36 75 35 81 M49 73 Q43 80 43 85', 2.6],
    ['M54 65 Q63 70 60 81 L58 92 M61 79 Q68 82 66 87 M61 72 L66 77 M71 64 Q77 71 72 80', 2.3],
] as const;

export function paintHeart(g: Brush, frame: number): void
{
    g.lineJoin = 'round';
    g.lineCap = 'round';
    paintRoot(g);
    const pulse = PULSE[frame];
    g.translate(55, 62);
    g.scale(1 - pulse * 0.043, 1 - pulse * 0.028);
    g.translate(-55, -62);
    paintVessels(g);
    const muscle = 'M53 45 C32 36 11 52 17 72 C21 85 45 100 57 102 Q67 104 77 91 C94 72 98 58 84 49 Q69 38 53 45Z';
    shape(g, muscle, gradient(g, 42, 102, '#fb5338', '#ad1328', '#520b21'), EDGE, 2.7);
    // Dark ventricular seam with branching venules below the bright coronary tree.
    fill(g, 'M69 45 Q56 55 56 63 Q36 79 52 98 Q48 81 59 66 Q71 76 60 97 Q79 73 63 59 L76 46Z', '#57091f9c');
    line(g, 'M24 63 Q27 76 44 84 L49 92 M44 84 L38 84 M27 71 L34 73 M84 62 Q85 72 78 77 L73 86 M77 80 L72 82',
        '#5e0923', 1.4);
    fill(g, 'M23 70 C21 53 38 44 49 48 Q54 54 41 59 Q29 59 23 70 M70 48 Q85 49 88 65 Q82 59 76 59 Q66 55 70 48', '#df352e');
    line(g, 'M22 67 C21 50 40 41 50 48 M73 47 Q88 50 89 62', '#ff7453', 2.6);
    line(g, 'M27 53 Q33 47 41 47 M45 47 L47 48 M76 52 L78 53', '#ffc08c', 2.1);
    fill(g, 'M23 76 Q42 95 56 96 Q70 93 85 78 Q68 104 58 100 Q38 95 23 76', '#3f091a9c');

    shape(g, 'M49 46 Q54 33 68 33 L93 26 L99 40 Q76 40 70 51 Q56 43 49 46Z',
        gradient(g, 27, 48, '#f55939', '#cd2723', '#8a111b'), '#740d17', 2.3);
    opening(g, 96, 33, 8.6, 1.32);
    line(g, 'M65 37 Q77 36 89 31', '#fc7353', 2.3);
    line(g, 'M84 33 L89 31', '#ffb794', 1.8);
    g.save();
    g.translate(0, 1.4);
    for (const [path, width] of CORONARIES) line(g, path, '#630b19', width + 1);
    g.restore();
    const artery = gradient(g, 39, 92, '#ffa17d', '#ff654b', '#ba2a30');
    for (const [path, width] of CORONARIES) line(g, path, artery, width + pulse * 0.85);
    line(g, 'M69 40 Q63 45 62 52 M58 59 L54 64 M51 68 L49 73 M66 61 L72 64 M55 52 L49 53', '#ffac7b', 1.6);
}
