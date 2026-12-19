import { game } from '../engine.js';
import { HEART_SIZE, type Point } from '../arena.js';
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

export const ACTORS: Record<'heart' | 'guard' | 'basic' | 'purple' | Stock['texture'], ActorArt> = {
    heart: { texture: 'heart', frame: 0, width: HEART_SIZE, origin: [256.5, 251.5],
        top: HEART_SIZE * 212 / 512, foot: HEART_SIZE * 212 / 512, shadow: [HEART_SIZE * 1.06, HEART_SIZE * 1.06] },
    guard: { texture: 'guard', frame: 0, width: 52, origin: [480, 423], top: 16, foot: 16, shadow: [26, 8],
        animation: { fps: 6, offsets: [0, 1] } },
    basic: { texture: 'enemies', frame: 0, width: 59, origin: [338, 322], top: 16, foot: 15, shadow: [32, 9],
        animation: { fps: 5, offsets: [0, 1] } },
    purple: { texture: 'enemies', frame: 2, width: 67, origin: [324, 306], top: 18, foot: 18, shadow: [39, 11],
        animation: { fps: 4, offsets: [0, 1] } },
    bulb: { texture: 'vessels', frame: 0, width: 84, origin: [345, 402], top: 29, foot: 29, shadow: [56, 15] },
    artery: { texture: 'vessels', frame: 1, width: 57, origin: [339, 377], top: 22, foot: 22, shadow: [44, 13] },
    // The base is at ground level. The tips rise above the collision footprint.
    rib: { texture: 'vessels', frame: 2, width: 100, origin: [327, 525], top: 53, foot: 14, shadow: [88, 16] },
};

export const BEAD: ImageSpec = { texture: 'blood', frame: 1, width: 44, origin: [313, 328] };
export const BLASTER: ImageSpec = { texture: 'blood', frame: 0, width: 35, origin: [93, 326] };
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

export function spawnActor(id: string, at: Point, art: ActorArt)
{
    const { picture, index, dx, dy } = layout(art);
    const cycle = art.animation;
    const sprite = game.spawn({
        ...picture, id, layer: 'world', x: at.x + dx, y: at.y + dy,
        anims: cycle ? {
            cycle: { frames: cycle.offsets.map(offset => index + offset), fps: cycle.fps },
            idle: { frames: [index], fps: 1 },
        } : undefined,
        play: cycle ? 'cycle' : undefined,
    });
    function sync(scale = 1): void {
        sprite.x = at.x + dx * sprite.sx * scale;
        sprite.y = at.y + dy * scale;
        sprite.z = at.y + art.foot * scale;
    }
    sync();
    return { sprite, sync };
}
