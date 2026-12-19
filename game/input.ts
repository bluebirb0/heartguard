import { game } from './engine.js';

export function readPlayInput()
{
    // AE gives a wheel event its own pointer (-1), which can precede the mouse.
    const first = game.input.pointer;
    const pointer = first?.id === -1 ? game.input.pointers.find(p => p.id !== -1) : first;
    const primary = pointer?.button === 0;
    return {
        pointer,
        move: game.controls.axis('move'),
        aim: pointer ? game.camera.toWorld(pointer.x, pointer.y) : null,
        fire: primary && (pointer.down || pointer.pressed),
        confirm: primary && pointer.pressed,
        dash: game.input.keyPressed('Space'),
        toggleDetails: game.input.keyPressed('KeyR'),
        toggleDebug: game.input.keyPressed('KeyG'),
        market: game.input.keyPressed('KeyB'),
        rotateBuild: game.input.keyPressed('KeyT'),
        connect: game.input.keyPressed('KeyE'),
        escape: game.input.keyPressed('Escape'),
        pause: game.input.keyPressed('KeyP'),
    };
}

export type PlayInput = ReturnType<typeof readPlayInput>;

// A native context menu can swallow keyup without triggering AE's blur reset.
// Scope the browser behavior to this scene's canvas and leave held keys to AE.
export function installPlayCursor()
{
    const canvas = game.kernel.canvas;
    const original = canvas?.style.cursor ?? '';
    const suppressMenu = (event: Event) => event.preventDefault();
    canvas?.addEventListener('contextmenu', suppressMenu);
    game.kernel.own(() => {
        canvas?.removeEventListener('contextmenu', suppressMenu);
        if (canvas) canvas.style.cursor = original;
    });
    return (combat: boolean) => {
        const cursor = combat ? 'none' : game.ui.hot?.ui.kind === 'button' ? 'pointer' : 'default';
        if (canvas && canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
    };
}
