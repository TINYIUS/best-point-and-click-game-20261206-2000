// Mouse and keyboard: hovering says what answers back, clicking
// walks Pip over and then uses the answer at once. The cursor and
// the little label by it always name what a click would do.

import { state, resetState } from './state.js';
import { HOTSPOTS, NPC, STRIP, VIEW, WIN_BUTTON } from './world.js';
import { sfx } from './audio.js';

let canvas = null;
let tip = null;

export function bindInput(canvasEl, tipEl) {
  canvas = canvasEl;
  tip = tipEl;
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', () => {
    state.hover = null;
    tip.style.display = 'none';
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);
}

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (VIEW.w / r.width),
    y: (e.clientY - r.top) * (VIEW.h / r.height),
  };
}

function hitTest(p) {
  for (const h of HOTSPOTS) {
    if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) {
      return { kind: 'hotspot', id: h.id, label: h.label, standX: h.standX };
    }
  }
  if (p.x >= NPC.x && p.x <= NPC.x + NPC.w && p.y >= NPC.y && p.y <= NPC.y + NPC.h) {
    return { kind: 'npc', id: NPC.id, label: NPC.label, standX: NPC.standX };
  }
  return null;
}

function slotAt(p) {
  if (p.y < STRIP.y || p.y > STRIP.y + STRIP.h) return -1;
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = STRIP.x + i * (STRIP.slot + STRIP.gap);
    if (p.x >= sx && p.x <= sx + STRIP.slot) return i;
  }
  return -1;
}

function selectedItem() {
  return state.inventory.find((item) => item.id === state.selected) ?? null;
}

function onMove(e) {
  const p = toGame(e);
  const hit = hitTest(p);
  const slot = slotAt(p);
  state.hover = hit ? hit.id : null;
  const item = selectedItem();
  let label = '';
  if (hit && item) label = `Use ${item.name} on ${hit.label}`;
  else if (hit) label = hit.kind === 'npc' ? `Talk to ${hit.label}` : hit.label;
  else if (slot >= 0) label = state.inventory[slot].name;
  if (label) {
    const wrap = canvas.parentElement.getBoundingClientRect();
    tip.textContent = label;
    tip.style.display = 'block';
    tip.style.left = `${e.clientX - wrap.left + 14}px`;
    tip.style.top = `${e.clientY - wrap.top + 14}px`;
    canvas.style.cursor = 'pointer';
  } else {
    tip.style.display = 'none';
    canvas.style.cursor = 'default';
  }
}

function walkTo(standX, pending) {
  const pip = state.pip;
  pip.targetX = standX;
  pip.pending = pending;
  pip.walking = true;
}

function onClick(e) {
  const p = toGame(e);
  if (state.won && p.x >= WIN_BUTTON.x && p.x <= WIN_BUTTON.x + WIN_BUTTON.w
    && p.y >= WIN_BUTTON.y && p.y <= WIN_BUTTON.y + WIN_BUTTON.h) {
    restart();
    return;
  }
  const slot = slotAt(p);
  if (slot >= 0) {
    const item = state.inventory[slot];
    state.selected = state.selected === item.id ? null : item.id;
    sfx('click');
    return;
  }
  const hit = hitTest(p);
  if (hit) {
    const item = selectedItem();
    if (hit.kind === 'npc') walkTo(hit.standX, { kind: 'talk' });
    else if (item) walkTo(hit.standX, { kind: 'use', item: item.id, target: hit.id, label: hit.label });
    else walkTo(hit.standX, { kind: 'look', target: hit.id, label: hit.label });
    return;
  }
  // Clicking the open ground just walks Pip there.
  if (p.y > 520 && p.y < 600) {
    walkTo(Math.max(40, Math.min(1240, p.x)), null);
  }
}

function onKey(e) {
  if (e.key >= '1' && e.key <= '9') {
    const i = Number(e.key) - 1;
    if (state.inventory[i]) {
      state.selected = state.selected === state.inventory[i].id ? null : state.inventory[i].id;
      sfx('click');
    }
    return;
  }
  if (e.key === 'Escape') state.selected = null;
  if (e.key === 'm' || e.key === 'M') state.muted = !state.muted;
  if ((e.key === 'r' || e.key === 'R') && state.won) restart();
}

function restart() {
  resetState();
  sfx('click');
}
