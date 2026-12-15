import { game } from './engine.js';

export function readPlayInput()
{
    return {
        move: game.controls.axis('move'),
        pointer: game.input.pointer,
        pause: game.input.keyPressed('Escape') || game.input.keyPressed('KeyP'),
    };
}
