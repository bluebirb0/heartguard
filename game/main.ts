// Load the title pack first. Gameplay art loads while the title is up.
import { game } from './engine.js';
import { installMenuAudio } from './audio.js';
import assets from './assets.json';
import { paintShopArt } from './ui/shopArt.js';
import { installTheme } from './ui/theme.js';
import { paintOverlays } from './art.js';
import { addDebugControls } from './debug.js';
import { Title } from './scenes/Title.js';
import { Play } from './scenes/Play.js';
import { GameOver } from './scenes/GameOver.js';
import { Pause } from './scenes/Pause.js';

paintOverlays();
paintShopArt();
installTheme();
installMenuAudio();
// Make the HUD faces ready before play. A font arriving during pause can
// rebuild a suspended widget's label in the temporary overlay scene.
await Promise.all([
    game.assets.load(assets, { pack: 'title' }),
    game.typography.prepare(['sans-bold', 'serif', 'serif-bold', 'mono-bold']),
]);

game.scenes.register(Title);
game.scenes.register(Play);
game.scenes.register(GameOver);
game.scenes.register(Pause);
addDebugControls();

await game.start();
game.scenes.go('title');

game.assets.load(assets, { pack: 'game' });
