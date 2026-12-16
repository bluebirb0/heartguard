import { game } from '../engine.js';
import { type Brush, gradient, halo, line, oval } from './paint.js';

const WIDTH = 1280, HEIGHT = 720;

function vessel(g: Brush, path: string, width: number): void
{
    g.save();
    g.translate(0, width * 0.16);
    line(g, path, '#10041295', width * 1.65);
    g.translate(0, -width * 0.16);
    line(g, path, '#581128', width);
    g.translate(0, -width * 0.08);
    line(g, path, '#901b28', width * 0.72);
    g.translate(0, -width * 0.13);
    line(g, path, '#ca352a', width * 0.25);
    g.setLineDash([width * 0.6, width * 1.7, width * 0.16, width]);
    line(g, path, '#fa6851', width * 0.09);
    g.restore();
}

// Fine, branching capillaries at the edge of the chamber catch reflected light.
const CAPILLARIES = [
    'M-8 106 C65 99 98 141 182 100 S246 62 336 76 Q388 78 461 -10',
    'M69 113 Q114 135 121 168 T183 229 L195 251 M121 165 Q146 180 137 208 L143 220',
    'M180 100 Q207 78 257 111 T379 120 M253 109 Q308 143 306 199 T330 256',
    'M333 76 Q378 66 380 35 T411 -10 M437 18 Q441 45 503 48 Q583 58 608 -10',
    'M-10 202 Q100 215 103 110 M103 126 Q73 145 60 173 L31 193',
];

/** One static painting. Its own random stream keeps the art independent of the spawn sequence. */
export function paintTissue(g: Brush): void
{
    const rng = game.rng.fork('tissue');
    g.fillStyle = gradient(g, 0, HEIGHT, '#250c1a', '#591624', '#240d21');
    g.fillRect(0, 0, WIDTH, HEIGHT);
    halo(g, WIDTH / 2, HEIGHT / 2, 490, '#b02a1f80');
    for (let i = 0; i < 140; i++) {
        halo(g, rng.next() * WIDTH, rng.next() * HEIGHT, rng.between(35, 160),
            rng.pick(['#18091981', '#eb39242c', '#310f244a']));
    }

    g.globalAlpha = 0.38;
    vessel(g, 'M-20 317 C90 205 127 332 216 269 S314 307 423 263 Q490 234 647 360', 10);
    vessel(g, 'M139 283 C208 270 233 211 294 204 S310 166 377 146 Q410 140 450 156', 4);
    vessel(g, 'M639 359 C475 398 483 470 365 482 S342 550 218 581 S156 622 57 640', 14);
    vessel(g, 'M364 482 Q326 513 312 576 T192 720', 5);
    vessel(g, 'M638 359 C715 307 782 365 827 278 S922 282 982 192 S1088 173 1196 27', 13);
    vessel(g, 'M855 249 C926 201 1013 260 1090 209 S1166 225 1293 146', 5);
    vessel(g, 'M750 739 C823 671 932 733 1004 633 S1105 635 1178 553 Q1219 511 1302 519', 9);
    vessel(g, 'M879 -7 C769 49 780 114 674 90 S567 152 449 156 Q370 160 351 110 T211 -14', 7);
    g.globalAlpha = 1;

    // Grouped cells make up the soft edges of the arena.
    for (const [x, y, sx, sy] of [[0, 0, 1, 1], [WIDTH, 0, -1, 1], [0, HEIGHT, 1, -1], [WIDTH, HEIGHT, -1, -1]]) {
        g.save();
        g.translate(x, y);
        g.scale(sx, sy);
        g.save();
        g.scale(rng.between(0.65, 1.15), rng.between(0.72, 1.24));
        for (const [i, path] of CAPILLARIES.entries()) {
            line(g, path, '#13051266', i === 0 ? 9 : 4);
            line(g, path, '#be345236', i === 0 ? 5 : 2);
        }
        g.restore();
        vessel(g, 'M-42 133 C16 24 78 95 137 38 S185 54 287 -46', 41);
        for (let i = 0; i < 64; i++) {
            const cx = rng.between(-18, 266);
            const cy = 60 - cx * 0.4 + rng.between(-55, 12);
            const r = rng.between(15, 39);
            oval(g, cx, cy, r, r, gradient(g, cy - r, cy + r, '#280d23', '#511126', '#9c202a'));
            oval(g, cx + 3, cy + r * 0.67, r * 0.33, r * 0.09, '#fd66514d', -0.42);
        }
        g.restore();
    }
    // Translucent brush flecks, drawn just once at startup.
    for (let i = 0; i < 19500; i++) {
        const size = rng.between(0.7, 7);
        oval(g, rng.next() * WIDTH, rng.next() * HEIGHT, size, size * 0.56,
            rng.pick(['#1504111f', '#fa46240c', '#ff806009', '#490e221c']), -0.57);
    }
    for (const [x, y, r] of [
        [123, 201, 12], [382, 48, 12], [638, 201, 13], [753, 139, 11], [1063, 124, 14],
        [58, 444, 13], [368, 595, 12], [816, 535, 14], [1076, 636, 11], [1181, 515, 10],
        [1123, 369, 11], [1229, 309, 12], [953, 41, 8], [466, 370, 8],
    ]) {
        oval(g, x, y + 5, r + 5, r, '#19021152');
        oval(g, x, y, r + 1, r * 0.93, '#25081ab0');
        oval(g, x, y - 1, r - 1, r - 3, gradient(g, y - r, y + r, '#943233', '#601329', '#360c20'));
        oval(g, x - 3, y - r / 2, r * 0.27, 1.5, '#ffaf8477', -0.53);
        oval(g, x + r, y + r * 0.47, r * 0.32, r * 0.24, '#761c27');
        oval(g, x + r, y + r * 0.38, r * 0.12, r * 0.06, '#ffaf8455');
    }
    g.save();
    g.translate(WIDTH / 2, HEIGHT / 2);
    g.scale(1, HEIGHT / WIDTH);
    const shadow = g.createRadialGradient(0, 0, 260, 0, 0, 890);
    shadow.addColorStop(0, '#0e071500');
    shadow.addColorStop(0.67, '#0e071557');
    shadow.addColorStop(1, '#0e0715b8');
    g.fillStyle = shadow;
    g.fillRect(-WIDTH / 2, -WIDTH / 2, WIDTH, WIDTH);
    g.restore();
}
