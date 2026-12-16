import { type Brush, fill, gradient, halo, line, oval, shape } from './paint.js';

const EDGE = '#220816';

// Two arterial stumps grow out of the same wall as the translucent ampulla.
function artery(g: Brush, x: number, y: number, angle: number): void
{
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    shape(g, 'M-5 1 L-6 13 L-11 19 L10 20 Q4 14 5 0Z',
        gradient(g, 0, 16, '#f77850', '#961833', '#440d25'), EDGE, 2.4);
    line(g, 'M-3 3 Q-2 10 -5 14', '#ffc18a', 1.4);
    oval(g, 0, 0, 7, 4.2, EDGE);
    oval(g, 0, 0, 5.3, 2.9, '#ff9966');
    oval(g, 0, -0.4, 4.2, 1.6, '#420d20');
    g.restore();
}

// The chamber keeps its shape when it runs dry so the silhouette stays legible.
export function paintBulb(g: Brush, frame: number): void
{
    const supplied = frame === 1;
    const wall = gradient(g, 11, 54, '#fc8052', '#ae2630', '#540c28', '#8f2224');
    g.lineJoin = 'round';
    shape(g, 'M8 33 C0 23 8 11 19 17 C29 9 51 9 49 23 Q59 28 51 40 Q55 51 42 51 Q35 60 26 53 Q15 59 11 49 Q1 48 8 33Z',
        wall, EDGE, 2.5);
    artery(g, 20, 6, -0.3);
    artery(g, 42, 11, 0.6);
    shape(g, 'M11 28 C12 21 20 22 22 14 Q29 17 34 12 C35 19 48 22 47 33 C46 46 36 51 25 48 C12 46 8 37 11 28Z',
        supplied ? gradient(g, 14, 48, '#ffa648', '#ffdd76', '#ff982c', '#c5391c')
            : gradient(g, 14, 48, '#9a4d55', '#743144', '#370d21'), '#641121', 2.5);

    if (supplied) {
        halo(g, 29, 30, 28, '#ffc332dc');
        fill(g, 'M29 18 C28 24 21 29 22 34 C24 44 36 41 36 33 Q36 29 29 18Z', '#fff9b0');
        oval(g, 39, 29, 1.7, 2, '#fffac7');
        oval(g, 36, 25, 0.8, 1, '#fffac7');
    }
    // Forking capillaries wrap over the plasma and tie back into the root.
    fill(g, 'M13 28 Q12 35 18 37 L17 32 Q21 39 26 42 L22 42 L27 48 Q8 46 13 28 M43 24 Q42 38 33 41 L40 39 L33 47 Q50 41 43 24', '#97202e');
    line(g, 'M8 24 Q9 18 14 18 M8 41 Q13 48 21 48 L26 51 M37 50 L43 46 Q49 45 49 40',
        '#e35436', 2.6);
    line(g, 'M9 21 L11 19 M15 31 Q15 26 20 24 M23 22 L25 21 M13 45 L17 47 M47 43 L49 41', '#ffe2ac', 1.6);
}
