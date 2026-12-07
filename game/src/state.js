// The single shared game state: flags for the puzzle, the inventory,
// the walking keeper, the dialogue line and the lamp. Every module
// reads and writes this one object, so the game never disagrees
// with itself about what has happened.

export const state = {
  time: 0,
  won: false,
  winAt: 0,
  muted: false,
  dialogue: { speaker: 'Pip', text: 'The lamp is out, and night is coming. The ships need our light.' },
  inventory: [
    { id: 'key', name: 'Brass Key' },
    { id: 'flask', name: 'Empty Flask' },
  ],
  selected: null,
  flags: {
    oil: false, // flask filled with lamp oil
    chestOpen: false, // the old chest has been unlocked
    sunstone: false, // the sunstone lens is in the inventory
    lensFitted: false, // the sunstone is fitted to the lamp
    lampLit: false, // the lamp burns
    metMarlow: false, // Pip has spoken to old Marlow
  },
  pip: { x: 260, y: 600, targetX: null, walking: false, facing: 1, bob: 0, pending: null },
  hover: null, // id of the hotspot or npc under the mouse
  beamAngle: -0.5,
};

export function resetState() {
  state.time = 0;
  state.won = false;
  state.winAt = 0;
  state.muted = false;
  state.dialogue = { speaker: 'Pip', text: 'The lamp is out, and night is coming. The ships need our light.' };
  state.inventory = [
    { id: 'key', name: 'Brass Key' },
    { id: 'flask', name: 'Empty Flask' },
  ];
  state.selected = null;
  state.flags = { oil: false, chestOpen: false, sunstone: false, lensFitted: false, lampLit: false, metMarlow: false };
  state.pip = { x: 260, y: 600, targetX: null, walking: false, facing: 1, bob: 0, pending: null };
  state.hover = null;
  state.beamAngle = -0.5;
}

export function hasItem(id) {
  return state.inventory.some((item) => item.id === id);
}

export function addItem(id, name) {
  if (!hasItem(id)) state.inventory.push({ id, name });
}

export function removeItem(id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selected === id) state.selected = null;
}

export function renameItem(id, name) {
  const item = state.inventory.find((entry) => entry.id === id);
  if (item) item.name = name;
}

export function setDialogue(speaker, text) {
  state.dialogue = { speaker, text };
}
