import type { Point } from './arena.js';

const BLASTER_FRAME_SIZE = 627;
export const BLASTER_WIDTH = 35;
export const BLASTER_GRIP: [number, number] = [93, 326];
const MUZZLE: Point = { x: 520, y: 317 };
const HAND_Y = 5;

export function aimBlaster(player: Point, aim: Point)
{
    const grip = { x: player.x, y: player.y + HAND_Y };
    const angle = Math.atan2(aim.y - grip.y, aim.x - grip.x);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const facing = cos < 0 ? -1 : 1;
    const fromGrip = (x: number, y: number): Point => ({
        x: grip.x + cos * x - sin * y * facing,
        y: grip.y + sin * x + cos * y * facing,
    });
    const scale = BLASTER_WIDTH / BLASTER_FRAME_SIZE;
    const muzzle = fromGrip((MUZZLE.x - BLASTER_GRIP[0]) * scale, (MUZZLE.y - BLASTER_GRIP[1]) * scale);
    return { grip, angle, facing, muzzle, fromGrip };
}
