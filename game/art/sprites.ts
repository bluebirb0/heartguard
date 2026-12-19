import { game } from '../engine.js';
import { HEART_SIZE, type Point } from '../arena.js';
import { RIB_ORIGIN, RIB_SHADOW, RIB_WIDTH } from '../collision.js';
import { BLASTER_GRIP, BLASTER_WIDTH } from '../blaster.js';
import type { Stock } from '../vascular.js';

// Origin is the point in a source cell (pixels from its top left) pinned to
// the simulation position. Width is in world units, including clear margins.
type ImageSpec = {
    texture: string;
    frame: number;
    width: number;
    origin: [number, number];
};

type ActorArt = ImageSpec & {
    top: number;
    foot: number;
    shadow: [number, number];
    animation?: { fps: number; offsets: number[] };
};

const JUNCTION_ART_WIDTH = 51.2;
const JUNCTION_SHADOW_WIDTH = JUNCTION_ART_WIDTH * 1.13;

export const ACTORS: Record<'heart' | 'guard' | 'basic' | 'purple' | Stock['texture'], ActorArt> = {
    heart: { texture: 'heart', frame: 0, width: HEART_SIZE, origin: [256.5, 251.5],
        top: HEART_SIZE * 212 / 512, foot: HEART_SIZE * 212 / 512, shadow: [HEART_SIZE * 1.06, HEART_SIZE * 1.06] },
    guard: { texture: 'guard', frame: 0, width: 52, origin: [480, 423], top: 16, foot: 16, shadow: [26, 8],
        animation: { fps: 6, offsets: [0, 1] } },
    basic: { texture: 'enemies', frame: 0, width: 59, origin: [338, 322], top: 16, foot: 15, shadow: [32, 9],
        animation: { fps: 5, offsets: [0, 1] } },
    purple: { texture: 'enemies', frame: 2, width: 67, origin: [324, 306], top: 18, foot: 18, shadow: [39, 11],
        animation: { fps: 4, offsets: [0, 1] } },
    bulb: { texture: 'bulb', frame: 0, width: 110, origin: [600, 737], top: 65, foot: 22, shadow: [58, 17] },
    junction: { texture: 'junction', frame: 0, width: JUNCTION_ART_WIDTH, origin: [524.5, 533.5],
        top: 24, foot: 24, shadow: [JUNCTION_SHADOW_WIDTH, JUNCTION_SHADOW_WIDTH] },
    rib: { texture: 'rib', frame: 0, width: RIB_WIDTH, origin: RIB_ORIGIN, top: 53, foot: 13, shadow: RIB_SHADOW },
};

export const BEAD: ImageSpec = { texture: 'blood', frame: 1, width: 44, origin: [313, 328] };
export const BLASTER: ImageSpec = { texture: 'blood', frame: 0, width: BLASTER_WIDTH, origin: BLASTER_GRIP };
export const STAINS: ImageSpec[] = [
    { texture: 'blood', frame: 2, width: 102, origin: [312, 304] },
    { texture: 'blood', frame: 3, width: 96, origin: [308, 317] },
];

/** Resolve after the pack loads. Apply the same scale on both axes, including the pivot. */
export function layout(art: ImageSpec, width = art.width)
{
    const { texture, frame, origin } = art;
    const source = game.assets.frame(texture, frame);
    const scale = width / source.width;
    return {
        picture: { texture, frame, width, height: source.height * scale },
        index: source.index,
        dx: (source.width / 2 - origin[0]) * scale,
        dy: (source.height / 2 - origin[1]) * scale,
    };
}

export function spawnActor(id: string, at: Point, art: ActorArt, vertical = false)
{
    const { picture, index, dx, dy } = layout(art);
    const cycle = art.animation;
    const sprite = game.spawn({
        ...picture, id, layer: 'world', x: at.x, y: at.y, rot: vertical ? Math.PI / 2 : 0,
        anims: cycle ? {
            cycle: { frames: cycle.offsets.map(offset => index + offset), fps: cycle.fps },
            idle: { frames: [index], fps: 1 },
        } : undefined,
        play: cycle ? 'cycle' : undefined,
    });
    function sync(scale = 1): void {
        sprite.x = at.x + (vertical ? -dy : dx * sprite.sx) * scale;
        sprite.y = at.y + (vertical ? dx : dy) * scale;
        sprite.z = at.y + art.foot * scale;
    }
    sync();
    return { sprite, sync };
}
