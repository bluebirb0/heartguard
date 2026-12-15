import { game } from './engine.js';

export function readPlayInput()
{
    const pointer = game.input.pointer;
    return {
        move: game.controls.axis('move'),
        aim: pointer ? game.camera.toWorld(pointer.x, pointer.y) : null,
        fire: pointer?.button === 0 && (pointer.down || pointer.pressed),
        toggleDetails: game.input.keyPressed('KeyR'),
        pause: game.input.keyPressed('Escape') || game.input.keyPressed('KeyP'),
    };
}
