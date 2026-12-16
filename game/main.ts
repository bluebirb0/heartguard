// The game starts here. Its pictures are painted, the files the title screen shows load under the loading screen,
// the scenes are registered and the title begins; then the rest of the game loads quietly while the title is up.
// The game is READY (`game.ready`) once that has landed too.
// A new screen is a file in scenes/, registered below. The debug controls are added here too, before the first scene.
import { game } from './engine.js';
import assets from './assets.json';
import { paintShopArt } from './ui/shopArt.js';
import { installTheme } from './ui/theme.js';
import { paintSplatter } from './effects.js';
import { paintArt } from './art.js';
import { addDebugControls } from './debug.js';
import { Title } from './scenes/Title.js';
import { Play } from './scenes/Play.js';
import { GameOver } from './scenes/GameOver.js';
import { Pause } from './scenes/Pause.js';

paintArt();
paintSplatter();
paintShopArt();
installTheme();
// Make the HUD faces ready before play. A font arriving during pause can
// rebuild a suspended widget's label in the temporary overlay scene.
await Promise.all([
    game.assets.load(assets, { pack: 'title' }),
    game.typography.prepare(['sans', 'sans-bold', 'mono-bold']),
]);

game.scenes.register(Title);
game.scenes.register(Play);
game.scenes.register(GameOver);
game.scenes.register(Pause);
addDebugControls();

await game.start();
game.scenes.go('title');

game.assets.load(assets, { pack: 'game' });
