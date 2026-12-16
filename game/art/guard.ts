import { type Brush, fill, gradient, halo, line, oval, shape } from './paint.js';

const EDGE = '#1b0611';
export const GUARD_FRAMES = 8;

function leg(g: Brush, x: number, phase: number, near: boolean): void
{
    // Each leg plants for half the gait. Lift it only on the return stroke.
    g.save();
    g.translate(x, 24);
    g.rotate(Math.sin(phase) * 0.4);
    g.scale(1, 1 - Math.max(0, Math.cos(phase)) * 0.42);
    shape(g, 'M-2 0 Q-5 4 -1 7 Q-1 4 2 2 L2 0Z', near ? '#be2323' : '#641124', EDGE, 1.35);
    if (near) line(g, 'M-1 1 L-1.5 3', '#ed4c33', 1.2);
    g.restore();
}

export function paintGuard(g: Brush, frame: number): void
{
    const phase = frame * 2 * Math.PI / GUARD_FRAMES;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    leg(g, 8, phase, false);
    leg(g, 26, phase + Math.PI, false);
    leg(g, 12, phase + Math.PI, true);
    leg(g, 22, phase, true);

    // Rear shoulder, shell and bent arm. The hand turns with the separate blaster.
    shape(g, 'M8 15 C0 15 0 24 6 24 Q9 28 17 26 Q30 28 26 19 L18 14Z',
        gradient(g, 15, 27, '#d32624', '#8e0f19', '#5a0c16'), EDGE, 1.8);
    line(g, 'M4 20 L5 18', '#ff7850', 1.6);
    g.save();
    g.translate(Math.sin(phase) * 1.2, 0);
    shape(g, 'M12 16 C4 17 4 24 10 25 C14 29 21 25 18 21 Q13 21 15 17Z',
        gradient(g, 16, 26, '#f54030', '#a5141f'), '#4c0811', 1.5);
    line(g, 'M9 21 Q9 19 11 19 M12 23 L13 22', '#ff7a52', 1.4);
    g.restore();

    // Overlapping plates taper back from the brow, leaving the eyes in deep shadow.
    shape(g, 'M6 9 L4 9 Q9 1 17 1 Q27 1 30 10 L28 11 V15 L29 18 L16 19 L9 17 L4 18 L6 13 L3 14Z',
        gradient(g, 1, 19, '#ff7049', '#cf1722', '#5b081c'), EDGE, 1.9);
    fill(g, 'M6 10 Q13 4 20 7 Q10 8 14 17 L10 13 L7 15 L10 10Z', '#6d091c');
    line(g, 'M8 7 L12 4 M16 3 Q20 2 24 5', '#ff9968', 1.8);
    line(g, 'M17 3 L19 3', '#fff3ba', 1.4);
    fill(g, 'M16 8 L30 10 V15 L21 16 Q13 14 16 8Z', '#180712');
    line(g, 'M18 16 L27 15.5', '#ee432e', 1);
    halo(g, 23, 12, 5, '#ff3322ce');
    fill(g, 'M18 10 L23 11.6 L22 14 L19 13Z M26 11.5 L28 10.8 L28 13 L26 13.5Z', '#fff6c1');
}

export function paintBlaster(g: Brush): void
{
    shape(g, 'M4 3 L20 1 Q22 1 22 3 V7 Q22 9 20 9 L4 10Z',
        gradient(g, 1, 10, '#d18764', '#754141', '#451c26'), EDGE, 1.7);
    line(g, 'M8 3 L16 2.2', '#f2ac8a', 1);
    line(g, 'M19.5 3.5 V6.7', '#2e0b13', 2.2);
    line(g, 'M8 6 L14 5.4', '#690d1b', 3.2);
    line(g, 'M8 6 L14 5.4', '#ff4a2b', 2);
    line(g, 'M8 6 L14 5.4', '#ffefbd', 0.85);
    oval(g, 4, 6.5, 4, 4, EDGE);
    oval(g, 4, 6.5, 3, 3, '#c32124');
    line(g, 'M2.5 6 L3.5 5', '#ff785b', 1.2);
}
