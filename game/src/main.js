// Warung Senja — entry point: the game loop, walking, saving, and screens.
// The canvas is fixed at 1280x720 logical pixels and scaled to fit the window.
import { VIEW_W, VIEW_H } from './config.js';
import { freshState, saveGame, loadGame, advanceDialogue, pickChoice, startDialogue } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { ensureAudio, click, chime, pickup, melody, toggleMute, isMuted } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const game = {
  screen: 'title', // title | play | ending
  state: freshState(),
  input: null,
  lastSave: 0,
  walkDone: null,
  shot: null,
};

function resize() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();

game.onUserGesture = () => {
  ensureAudio();
};

game.startPlay = () => {
  ensureAudio();
  click();
  const saved = loadGame();
  if (saved && !game.state.flags.metDarmo) {
    game.state = saved;
  }
  game.screen = 'play';
  melody([0, 2, 4, 7, 4, 2]);
  announce('Warung Senja. Klik Pak Darmo untuk menyapanya.');
};

game.toTitle = () => {
  game.screen = 'title';
};

game.toggleMute = () => {
  const m = toggleMute();
  announce(m ? 'Suara dimatikan.' : 'Suara dinyalakan.');
};

game.advanceDialogue = () => {
  click();
  advanceDialogue(game.state);
};

game.pickChoice = (i) => {
  click();
  pickChoice(game.state, i);
};

game.onInventoryClick = () => {
  click();
};

game.onHotspotUse = (h) => {
  if (game.state.flags.cooked || game.state.flags.hasKey) chime();
  void h;
};

game.walkTo = (x, y, done) => {
  const s = game.state;
  s.tx = x;
  s.ty = y;
  s.walking = true;
  s.facing = x >= s.px ? 1 : -1;
  game.walkDone = done;
  ensureAudio();
};

function stepWalk(dt) {
  const s = game.state;
  if (!s.walking) return;
  const dx = s.tx - s.px;
  const dy = s.ty - s.py;
  const dist = Math.hypot(dx, dy);
  const speed = 0.22 * dt; // px per ms
  if (dist <= speed) {
    s.px = s.tx;
    s.py = s.ty;
    s.walking = false;
    const done = game.walkDone;
    game.walkDone = null;
    if (done) done();
    return;
  }
  s.px += (dx / dist) * speed;
  s.py += (dy / dist) * speed;
  s.facing = dx >= 0 ? 1 : -1;
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(50, now - last);
  last = now;
  if (game.screen === 'play') {
    stepWalk(dt);
    // Autosave every 10 s once the story has started.
    if (game.state.flags.metDarmo && now - game.lastSave > 10000) {
      game.lastSave = now;
      saveGame(game.state);
    }
    // Ending overlay: switch the screen once the final dialogue closes.
    if (game.state.ending && !game.state.dialogue && game.screen === 'play') {
      game.screen = 'ending';
      melody([0, 2, 4, 5, 7, 9, 7, 4]);
      saveGame(game.state);
    }
  }
  render(ctx, game, game.input, now);
  requestAnimationFrame(loop);
}

game.input = createInput(canvas, game);
// Debug/test hook: the play-test script reads state through this.
window.__game = game;

// Screenshot autopilot: ?shot=<name>&seed=1 puts the game in a fixed, readable
// state for the maker’s screenshots. The game itself never depends on it.
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) {
  game.shot = shotName;
  game.screen = 'play';
  applyShot(game, shotName);
  // Render one settled frame, then expose a hook the screenshot script waits on.
  requestAnimationFrame(() => {
    render(ctx, game, game.input, 1200);
    document.title = `shot:${shotName}:ready`;
    window.__shotReady = true;
  });
}

if (!shotName) requestAnimationFrame(loop);
else requestAnimationFrame(loop);

export { game };
