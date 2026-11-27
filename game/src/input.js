// Held movement and one-shot keyboard or pointer actions, with a user gesture for audio.

export const ACTION = { start: 1, restart: 2, dash: 4, pause: 8, mute: 16 };
const LEFT = ['ArrowLeft', 'KeyA'];
const RIGHT = ['ArrowRight', 'KeyD'];
const ONE_SHOT = {
  Space: ACTION.start, Enter: ACTION.start, KeyR: ACTION.restart,
  ShiftLeft: ACTION.dash, ShiftRight: ACTION.dash, KeyP: ACTION.pause, KeyM: ACTION.mute,
};

export function createInput(canvas, gesture) {
  const held = new Set();
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    gesture();
    if (LEFT.includes(event.code) || RIGHT.includes(event.code)) held.add(event.code);
    else if (ONE_SHOT[event.code]) {
      if (!event.repeat) actions |= ONE_SHOT[event.code];
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  canvas.addEventListener('pointerdown', () => {
    gesture();
    actions |= ACTION.start;
  });
  function clear() {
    held.clear();
    actions = 0;
  }
  window.addEventListener('blur', clear);

  return {
    clear,
    direction: () => Number(RIGHT.some((key) => held.has(key))) - Number(LEFT.some((key) => held.has(key))),
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
