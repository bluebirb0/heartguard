import type { Arena, Point } from './arena.js';

const DROP_CHANCE = 0.15;
const PLASMA_PER_BEAD = 5;
export const MAGNET_RADIUS = 88;
const CONTACT_RADIUS = 10;
const PULL_ACCELERATION = 1400;
const MAX_SPEED = 670;

export type PlasmaBead = Point & { speed: number };

/** Roll once at death, separately from cosmetic effects. */
export function dropPlasma(arena: Arena, { x, y }: Point): void
{
    if (arena.random() < DROP_CHANCE) arena.pickups.add({ x, y, speed: 0 });
}

export function attractPlasma({ pickups, player, network, events }: Arena, dt: number): void
{
    for (const bead of pickups) {
        const dx = player.x - bead.x, dy = player.y - bead.y;
        const distance = Math.hypot(dx, dy);
        // Once attracted, keep tracking the Guard even if a dash takes it out of range.
        if (!bead.speed && distance > MAGNET_RADIUS) continue;
        bead.speed = Math.min(MAX_SPEED, bead.speed + PULL_ACCELERATION * dt);
        const travel = bead.speed * dt;
        if (distance <= CONTACT_RADIUS + travel) {
            network.balance += PLASMA_PER_BEAD;
            events.add('pickup');
            pickups.delete(bead);
        } else {
            bead.x += dx * travel / distance;
            bead.y += dy * travel / distance;
        }
    }
}
