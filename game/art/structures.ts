import { type Brush, fill, gradient, line, oval, shape } from './paint.js';

const EDGE = '#200914';

// The bundle doubles back over itself. Stroke the crossing strand last.
export function paintGraft(g: Brush, frame: number): void
{
    const supplied = frame === 1;
    const skin = gradient(g, 5, 36, '#ffac95', '#b2385d', '#691333');
    g.lineCap = 'round';
    shape(g, 'M4 35 Q3 29 10 27 Q14 17 25 21 Q36 19 38 29 Q44 36 34 38 Q28 44 22 40 Q16 43 11 38 Q5 39 4 35',
        skin, EDGE, 2.2);
    for (const strand of [
        'M10 33 C1 12 29 19 24 6',
        'M34 32 C44 14 21 16 34 11',
        'M26 35 C39 21 10 23 12 10',
        'M14 35 C30 30 12 22 24 14',
    ]) {
        line(g, strand, EDGE, 9.4);
        line(g, strand, skin, 6);
        line(g, strand, supplied ? '#ff9889' : '#e46a82', 3);
        if (supplied) line(g, strand, '#ffedbe', 1);
    }
    for (const [x, y, tilt] of [[12, 9, -0.4], [24, 6, 0.23], [34, 10, 0.5]]) {
        oval(g, x, y, 5.5, 3.7, EDGE, tilt);
        oval(g, x, y, 4, 2.3, '#ffb99a', tilt);
        oval(g, x, y, 3, 1.4, supplied ? '#fb3934' : '#4f0721', tilt);
    }
    line(g, 'M9 34 Q16 39 21 35 Q27 40 34 34', '#881d3b', 4);
    line(g, 'M12 34 L15 35 M24 36 L27 36 M35 24 L35 26 M9 20 L11 18', '#ffeac5', 1.4);
}

export function paintKnot(g: Brush, frame: number): void
{
    const supplied = frame === 1;
    const muscle = gradient(g, 4, 46, '#ef6446', '#b01d33', '#6a0b29', '#420d21');
    const rib = gradient(g, 6, 45, '#e8d0ba', '#9a888b', '#514552', '#78636a');
    g.lineJoin = 'round';
    g.lineCap = 'round';
    shape(g, 'M6 23 Q1 12 13 12 Q17 1 28 6 Q42 1 44 15 Q52 16 49 26 Q55 36 45 41 Q44 51 33 48 Q25 54 16 47 Q5 46 7 38 Q-1 31 6 23Z',
        muscle, EDGE, 2.8);
    // Paired ribs hold a cord of arterial muscle wrapped around a central lumen.
    for (const side of [1, -1]) {
        g.save();
        g.translate(27, 0);
        g.scale(side, 1);
        shape(g, 'M2 6 Q16 4 18 18 Q10 9 3 16 L1 11Z M9 22 Q14 11 23 17 L24 23 Q18 18 9 22Z M6 46 Q17 47 20 34 Q14 41 6 40Z',
            rib, EDGE, 1.8);
        line(g, 'M5 8 Q10 7 13 11 M16 17 L20 17 M10 42 L12 42', '#fff0ce', 1.2);
        g.restore();
    }
    const cord = 'M27 48 C20 43 29 41 18 37 C3 33 16 12 29 14 C46 16 49 37 33 38 Q25 39 26 30';
    line(g, cord, EDGE, 10.4);
    line(g, cord, muscle, 7);
    line(g, cord, supplied ? '#ff4a2b' : '#db4046', 3.2);
    line(g, 'M14 26 Q17 18 24 16 M34 17 L36 19 M34 37 L37 36', supplied ? '#ffda91' : '#ff947e', 1.6);
    oval(g, 27, 26, 9, 9, EDGE);
    oval(g, 27, 26, 7.4, 7.4, supplied ? '#ff572e' : '#a82640');
    fill(g, 'M22 22 Q27 26 32 22 Q28 25 27 32 Q26 26 22 22', supplied ? '#ffefb0' : '#360d1d');
}
