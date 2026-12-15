const PLAYER_SPEED = 300; // logical pixels per second
const PLAYER_RADIUS = 16;
const HEART_RADIUS = 56;

export type Point = { x: number; y: number };

export function createArena(width: number, height: number)
{
    return {
        width, height,
        heart: { x: width / 2, y: height / 2, radius: HEART_RADIUS },
        player: { x: width * 0.7, y: height * 0.7, radius: PLAYER_RADIUS },
    };
}

export type Arena = ReturnType<typeof createArena>;

/** The controls pack supplies a movement vector of length at most one. */
export function movePlayer({ player, width, height }: Arena, move: Point, dt: number): void
{
    const distance = PLAYER_SPEED * dt;
    const r = player.radius;
    player.x = Math.max(r, Math.min(width - r, player.x + move.x * distance));
    player.y = Math.max(r, Math.min(height - r, player.y + move.y * distance));
}
