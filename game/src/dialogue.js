// Every line anyone says. Marlow remembers what Pip has done: his
// greeting changes with the flags, so the old keeper never forgets
// a favour — or a job half finished.

import { state } from './state.js';

export function marlowLine() {
  const f = state.flags;
  if (f.lampLit) return 'There she burns! You did it, keeper. The ships will see us tonight.';
  if (f.lensFitted) return 'The lens is in! Just the oil now, Pip — and be quick about it.';
  if (f.sunstone) return 'The sunstone! Fit it to the lamp housing, then fetch the oil.';
  if (f.oil) return 'Oil, good. Now the lens — the sunstone sleeps in the old chest. The key is yours.';
  if (f.metMarlow) return 'The barrel by the hut holds lamp oil on the rainwater. Mind you skim it, not scoop it.';
  return "The lamp's out, Pip. Night's coming and the ships are out there. The barrel, the chest, the lamp — that's your evening.";
}

export function lookText(id) {
  const f = state.flags;
  if (id === 'barrel') {
    return f.oil
      ? 'The barrel, skimmed clean. Rainwater only, now.'
      : 'An old rain barrel. There is a slick of lamp oil floating on the rainwater.';
  }
  if (id === 'chest') {
    return f.chestOpen
      ? 'Open. The sunstone is gone — it is in your pocket now.'
      : 'Locked tight. The keyhole is shaped like a gull.';
  }
  if (id === 'lamp') {
    if (f.lampLit) return 'The lamp burns bright, and its beam walks the sea.';
    if (f.lensFitted) return 'The sunstone lens is in place. It just needs oil.';
    return 'The lamp is cold and dark. No lens, no oil, no light.';
  }
  return '';
}

// Lines for using an item on a hotspot. The pair that solves the
// puzzle is never "combine everything with everything": the oil
// belongs to the barrel, the key to the chest, the lens and the
// oil to the lamp, and the story says so.
export function wrongUseText(itemName, hotspotLabel) {
  return `The ${itemName} does nothing useful on the ${hotspotLabel}.`;
}
