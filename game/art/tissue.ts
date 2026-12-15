import { game } from '../engine.js';
import { type Brush, gradient, halo, line, oval } from './paint.js';

const WIDTH = 1280, HEIGHT = 720;

function vessel(g: Brush, path: string, width: number): void
{
    g.save();
    g.translate(0, width * 0.16);
    line(g, path, '#27060c7a', width * 1.28);
    g.translate(0, -width * 0.16);
    line(g, path, '#781519', width);
    g.translate(0, -width * 0.08);
    line(g, path, '#9e221f', width * 0.72);
    g.translate(0, -width * 0.13);
    line(g, path, '#ca352a', width * 0.25);
    g.setLineDash([width * 0.6, width * 1.7, width * 0.16, width]);
    line(g, path, '#fa6851', width * 0.09);
    g.restore();
}

/** One static painting. Its own random stream keeps the art independent of the spawn sequence. */
export function paintTissue(g: Brush): void
{
    const rng = game.rng.fork('tissue');
    g.fillStyle = gradient(g, 0, HEIGHT, '#3e1116', '#731e20', '#431016');
    g.fillRect(0, 0, WIDTH, HEIGHT);
    for (let i = 0; i < 140; i++) {
        halo(g, rng.next() * WIDTH, rng.next() * HEIGHT, rng.between(35, 160),
            rng.pick(['#23051355', '#ed42242b', '#32101833']));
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
        vessel(g, 'M-42 133 C16 24 78 95 137 38 S185 54 287 -46', 41);
        for (let i = 0; i < 64; i++) {
            const cx = rng.between(-18, 266);
            const cy = 60 - cx * 0.4 + rng.between(-55, 12);
            const r = rng.between(15, 39);
            oval(g, cx, cy, r, r, gradient(g, cy - r, cy + r, '#510e16', '#7f181c', '#ab2723'));
            oval(g, cx + 3, cy + r * 0.67, r * 0.33, r * 0.09, '#fd66514d', -0.42);
        }
        g.restore();
    }
    // Translucent brush flecks, drawn just once at startup.
    for (let i = 0; i < 26000; i++) {
        const size = rng.between(0.7, 5.6);
        oval(g, rng.next() * WIDTH, rng.next() * HEIGHT, size, size * 0.65,
            rng.pick(['#280b130f', '#f650280a', '#ff775009', '#300b130c']), -0.57);
    }
    for (const [x, y, r] of [
        [123, 201, 12], [382, 48, 12], [638, 201, 13], [753, 139, 11], [1063, 124, 14],
        [58, 444, 13], [368, 595, 12], [816, 535, 14], [1076, 636, 11], [1181, 515, 10],
        [1123, 369, 11], [1229, 309, 12], [953, 41, 8], [466, 370, 8],
    ]) {
        oval(g, x, y + 6, r + 3, r, '#2a071542');
        oval(g, x, y, r + 1, r, '#3a0916b0');
        oval(g, x, y - 1, r - 1, r - 2, gradient(g, y - r, y + r, '#be4034', '#701719', '#52111b'));
        oval(g, x - 3, y - r / 2, r * 0.27, 1.5, '#ffaf8488', -0.53);
    }
    g.save();
    g.translate(WIDTH / 2, HEIGHT / 2);
    g.scale(1, HEIGHT / WIDTH);
    const shadow = g.createRadialGradient(0, 0, 260, 0, 0, 890);
    shadow.addColorStop(0, '#1e040900');
    shadow.addColorStop(1, '#1e040995');
    g.fillStyle = shadow;
    g.fillRect(-WIDTH / 2, -WIDTH / 2, WIDTH, WIDTH);
    g.restore();
}
