// Bootstrap: canvas, sound, game, input and the frame loop. ?shot=<name> stages
// a screenshot moment instead of starting fresh. window.__game is exposed so
// automated playtests can drive the same code a player uses.
import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { SoundEngine } from './audio.js';
import { createGame } from './engine.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;
const ctx = canvas.getContext('2d');

const sound = new SoundEngine();
const game = createGame(sound);
const input = createInput(canvas, game);
window.__game = game;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, game);
  // Freeze the typewriter on the first dialogue line so the shot is stable.
  if (game.state.dialogue.open) {
    const line = game.state.dialogue.current;
    game.state.dialogue.shown = line.text.length;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  render(ctx, game, now / 1000, input.mouse);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
