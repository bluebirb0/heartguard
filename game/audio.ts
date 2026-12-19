import { game, signals } from './engine.js';
import type { Arena } from './arena.js';

const LEVEL = {
    flow: 0.075, pulse: 0.31, connect: 0.34,
    shot: 0.068, shot2: 0.068, impact: 0.024, hit: 0.26, death: 0.42, death2: 0.42,
    dash: 0.34, pickup: 0.48, click: 0.43, place: 0.57,
};
const HEART_PERIOD = 0.75;
const DAMAGE_GAP = 0.16;

function cue(name: keyof typeof LEVEL, rate = 1, gain = 1)
{
    const key = 'sfx-' + name;
    if (game.sound.muted || !game.assets.has(key)) return;
    return game.sound.sample(key, { volume: LEVEL[name] * gain, rate, loop: name === 'flow' });
}

/** One listener across screens, including the native pause and mute buttons. */
export function installMenuAudio(): void
{
    game.step('menu-audio', () => {
        if (signals.read('ui.change').length) cue('click');
    });
}

export function createRunAudio(arena: Arena)
{
    let stopFlow: (() => void) | undefined;
    let nextPulse = 0.375;
    let nextDamage = 0;
    let deaths = 0;
    let nextId = arena.network.nextId;
    let source = arena.network.playerSource;
    function silence(): void {
        stopFlow?.();
        stopFlow = undefined;
    }
    game.kernel.own(silence);

    function step(): void {
        const { events, network, impacts } = arena;
        if (arena.heart.hp === 0) {
            silence();
            return;
        }
        if (!game.sound.muted) stopFlow ??= cue('flow');

        if (arena.elapsed >= nextPulse) {
            cue('pulse');
            nextPulse += HEART_PERIOD;
        }
        if (events.has('shot')) cue(arena.shots % 2 ? 'shot' : 'shot2');
        if (events.has('dash')) cue('dash');
        if (events.has('pickup')) cue('pickup');
        if (impacts.length) cue('impact');
        if (events.has('enemy-hit')) cue('hit');
        if (events.has('enemy-death')) cue(deaths++ % 2 ? 'death2' : 'death');

        // A crowd can hit the same target on the same tick.
        if (arena.elapsed >= nextDamage && (events.has('heart-hit') || events.has('structure-hit'))) {
            cue('place', events.has('heart-hit') ? 0.57 : 0.73, 1.25);
            nextDamage = arena.elapsed + DAMAGE_GAP;
        }
        if (network.nextId !== nextId) cue('place');
        if (network.playerSource !== source) cue('connect', network.playerSource === null ? 0.7 : 1);
        nextId = network.nextId;
        source = network.playerSource;
    }
    return { step, silence };
}
