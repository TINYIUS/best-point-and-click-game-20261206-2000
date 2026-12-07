// The painted scene's layout: where everything stands, what can be
// clicked, and where Pip walks to before acting. The hotspots are
// rectangles on the picture; standX is the spot on the ground Pip
// walks to, so he never climbs the lighthouse to reach its lamp.

export const VIEW = { w: 1280, h: 720 };
export const GROUND_Y = 600;

// Dialogue bar (y 604..652) and inventory strip (y 656..716).
export const DIALOGUE_BAR = { x: 16, y: 604, w: 1248, h: 48 };
export const STRIP = { x: 16, y: 656, slot: 64, gap: 10, h: 64 };

export const HOTSPOTS = [
  { id: 'barrel', label: 'Rain Barrel', x: 330, y: 498, w: 92, h: 102, standX: 376 },
  { id: 'chest', label: 'Old Chest', x: 596, y: 520, w: 128, h: 80, standX: 660 },
  { id: 'lamp', label: 'Lamp Room', x: 1004, y: 108, w: 96, h: 96, standX: 1052 },
];

export const NPC = { id: 'marlow', label: 'Old Marlow', x: 168, y: 452, w: 84, h: 148, standX: 212 };

export const PIP_START = { x: 260, y: GROUND_Y };

// The win banner's button, drawn by render.js and read by input.js.
export const WIN_BUTTON = { x: 490, y: 470, w: 300, h: 56 };

// The lighthouse tower: base, gallery and lamp room, drawn by render.js.
export const LIGHTHOUSE = { baseX: 990, baseW: 130, topY: 108, baseY: GROUND_Y };

// The hut on the left of the cliff.
export const HUT = { x: 60, y: 430, w: 210, h: 170 };
