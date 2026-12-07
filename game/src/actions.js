// What happens when Pip looks at, uses, or talks to something.
// The puzzle is a short chain the story explains: oil from the
// barrel, the sunstone from the locked chest, then lens and oil
// together wake the lamp. Each step says why it worked.

import { state, addItem, removeItem, renameItem, setDialogue } from './state.js';
import { marlowLine, lookText, wrongUseText } from './dialogue.js';
import { sfx } from './audio.js';

export function lookAt(id, label) {
  setDialogue('Pip', lookText(id));
  sfx('click');
}

export function talkToMarlow() {
  state.flags.metMarlow = true;
  setDialogue('Marlow', marlowLine());
  sfx('talk');
}

export function useItemOn(itemId, targetId, targetLabel) {
  const f = state.flags;
  const item = state.inventory.find((entry) => entry.id === itemId);
  if (!item) return;

  // The rain barrel: an empty flask skims lamp oil off the rainwater.
  if (targetId === 'barrel' && itemId === 'flask' && !f.oil) {
    f.oil = true;
    renameItem('flask', 'Flask of Oil');
    setDialogue('Pip', 'You skim the oil off the barrel and fill the flask. Lamp oil, at last.');
    sfx('pickup');
    return;
  }
  if (targetId === 'barrel' && itemId === 'flask' && f.oil) {
    setDialogue('Pip', 'The flask is already full of oil.');
    sfx('click');
    return;
  }

  // The old chest: only the brass key opens it, and the sunstone is inside.
  if (targetId === 'chest' && itemId === 'key' && !f.chestOpen) {
    f.chestOpen = true;
    addItem('sunstone', 'Sunstone Lens');
    setDialogue('Pip', 'The brass key turns! Inside, wrapped in oilcloth: a sunstone lens, still warm.');
    sfx('pickup');
    return;
  }
  if (targetId === 'chest' && itemId === 'key' && f.chestOpen) {
    setDialogue('Pip', 'The chest stands open and empty.');
    sfx('click');
    return;
  }

  // The lamp room: the lens must be fitted before the oil means anything.
  if (targetId === 'lamp' && itemId === 'sunstone' && !f.lensFitted) {
    f.lensFitted = true;
    removeItem('sunstone');
    setDialogue('Pip', 'You fit the sunstone into the lamp housing. It catches the last light of the day.');
    sfx('pickup');
    return;
  }
  if (targetId === 'lamp' && itemId === 'flask' && f.oil && !f.lensFitted) {
    setDialogue('Pip', 'Oil sloshes in — but with no lens the light would scatter. You need a lens first.');
    sfx('click');
    return;
  }
  if (targetId === 'lamp' && itemId === 'flask' && f.oil && f.lensFitted && !f.lampLit) {
    f.lampLit = true;
    state.won = true;
    state.winAt = state.time;
    renameItem('flask', 'Empty Flask');
    setDialogue('Marlow', 'There she burns! You did it, keeper. The ships will see us tonight.');
    sfx('win');
    return;
  }
  if (targetId === 'lamp' && itemId === 'flask' && f.lampLit) {
    setDialogue('Pip', 'The lamp already burns bright.');
    sfx('click');
    return;
  }

  setDialogue('Pip', wrongUseText(item.name, targetLabel));
  sfx('click');
}
