// Boot and the game loop. Pip walks to whatever was clicked, and
// the answer happens when he arrives — walking and using at once.
// ?shot=start|play|end poses the game for a screenshot: the same
// code, the same browser, a fixed moment of the story.

import { state, resetState, addItem, renameItem, setDialogue } from './state.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { lookAt, useItemOn, talkToMarlow } from './actions.js';

const canvas = document.getElementById('game');
const tip = document.getElementById('tip');
const ctx = canvas.getContext('2d');

bindInput(canvas, tip);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot === 'play') applyPlayShot();
else if (shot === 'end') applyEndShot();
else resetState();

function applyPlayShot() {
  resetState();
  state.flags.oil = true;
  state.flags.chestOpen = true;
  state.flags.sunstone = true;
  renameItem('flask', 'Flask of Oil');
  addItem('sunstone', 'Sunstone Lens');
  state.pip.x = 930;
  state.pip.facing = 1;
  state.pip.targetX = null;
  state.pip.walking = false;
  setDialogue('Marlow', 'The lens! Fit it to the lamp, then the oil.');
}

function applyEndShot() {
  resetState();
  state.flags.oil = true;
  state.flags.chestOpen = true;
  state.flags.sunstone = false;
  state.flags.lensFitted = true;
  state.flags.lampLit = true;
  state.won = true;
  state.winAt = -10;
  state.pip.x = 900;
  state.pip.facing = 1;
  state.beamAngle = -0.35;
  setDialogue('Marlow', 'There she burns! You did it, keeper. The ships will see us tonight.');
}

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  update(dt);
  render(ctx);
  requestAnimationFrame(frame);
}

function update(dt) {
  const pip = state.pip;
  if (pip.walking && pip.targetX !== null) {
    const dx = pip.targetX - pip.x;
    const step = 260 * dt;
    if (Math.abs(dx) <= step) {
      pip.x = pip.targetX;
      pip.walking = false;
      pip.targetX = null;
      pip.bob = 0;
      const pending = pip.pending;
      pip.pending = null;
      if (pending) runPending(pending);
    } else {
      pip.x += Math.sign(dx) * step;
      pip.facing = Math.sign(dx);
      pip.bob += dt * 12;
    }
  }
  if (state.won) state.beamAngle += dt * 0.5;
}

function runPending(p) {
  if (p.kind === 'talk') talkToMarlow();
  else if (p.kind === 'use') useItemOn(p.item, p.target, p.label);
  else lookAt(p.target, p.label);
}

render(ctx);
requestAnimationFrame(frame);
