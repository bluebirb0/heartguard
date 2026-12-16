import { type Brush, fill, gradient, line, oval, shape } from './paint.js';

export const ENEMY_FRAMES = 8;
const INK = '#180915';

// Trace the underside from back to front. Each pseudopod grips, trails and
// retracts on its own phase, keeping a single unbroken skin around the feet.
function gait(frame: number, rear: number, hip: number, stride: number): string
{
    let path = '';
    for (let i = 0; i < 3; i++) {
        const phase = 2 * Math.PI * (frame / ENEMY_FRAMES + i / 3);
        const x = rear - i * 7;
        const toe = x - 4 + Math.sin(phase) * stride;
        const y = hip + 6 - Math.max(0, Math.cos(phase)) * stride * 1.7;
        path += ` Q${x} ${y} ${toe} ${y} Q${toe - 2} ${y} ${x - 7} ${hip}`;
    }
    return path;
}

export function paintGerm(g: Brush, frame: number): void
{
    const reach = Math.sin(frame * 2 * Math.PI / ENEMY_FRAMES);
    const crown = 2 + reach;
    const body = `M6 13 C7 ${crown + 3} 12 ${crown} 16 ${crown}
        Q25 ${crown} 28 13 C33 16 34 ${23 - reach} 31 ${24 - reach}
        L27 20 L28 26 ${gait(frame, 28, 26, 2)}
        L7 20 C4 ${20 + reach} 6 ${25 + reach} 2 ${24 + reach} Q0 17 6 13Z`;
    g.lineJoin = 'round';
    shape(g, body, gradient(g, 2, 32, '#e99b8d', '#b35a66', '#692440'), INK, 2.2);
    fill(g, 'M18 8 Q27 9 27 18 L24 16 L23 22 L20 20 L19 25 Q16 19 11 20 Q18 18 18 8', '#66233a83');
    line(g, 'M21 10 L24 12 L23 15 M24 12 L25 11 M3 19 Q4 16 7 15', '#8a3c50', 1);
    line(g, `M9 10 Q11 ${crown + 2} 16 ${crown + 2} M19 ${crown + 2.5} L20 ${crown + 3}`, '#ffccad', 1.5);
    for (const x of [10, 16]) {
        oval(g, x, 14, 2.1, 2.9, '#f685737a');
        oval(g, x, 13.5, 1.8, 2.4, INK, 0.2);
        fill(g, `M${x - 1} 14 l0 5 l2 -5Z`, INK);
    }
}

// A heavier, hunched profile with a hinged jaw and exposed ridges along its back.
export function paintPurple(g: Brush, frame: number): void
{
    const bite = (1 - Math.cos(frame * 2 * Math.PI / ENEMY_FRAMES)) * 1.5;
    const body = `M9 10 C10 -1 23 0 28 11 Q35 14 38 23
        Q39 29 32 23 L33 31 ${gait(frame, 33, 31, 2.6)}
        Q15 24 9 ${21 + bite} L5 ${20 + bite} L6 ${17 + bite}
        Q1 19 2 15 Q2 11 9 10Z`;
    g.lineJoin = 'round';
    shape(g, body, gradient(g, 2, 37, '#d2a2f4', '#9851ba', '#52235c'), INK, 2.5);
    fill(g, 'M17 5 Q24 5 27 13 Q34 16 35 22 L29 18 Q27 21 31 25 L25 23 L25 29 Q22 21 13 21 L18 19 Q24 15 17 5', '#45155491');
    line(g, 'M11 9 Q14 4 18 5 M20 5 L22 6 M3 14 L6 12', '#f5cdf7', 1.8);
    for (const [x, y] of [[21, 10], [25, 14], [28, 18]]) {
        shape(g, `M${x} ${y} q2 -2 6 -1 q-3 1 -4 5Z`, '#d697e8', '#581c64', 1.1);
    }
    oval(g, 13.5, 11.6, 3, 2.5, INK, -0.45);
    oval(g, 12.6, 11.5, 1, 1.2, '#ffce7b');
    fill(g, `M4 16 Q11 17 16 14 Q13 ${21 + bite} 5 ${18 + bite}Z`, INK);
    fill(g, 'M7 16 L8 19 L10 16 M11 16 L12 18 L13 15Z', '#ffe0b7');
}
