// Touch, mouse and keyboard. Gives { heldL, heldR, targetL, targetR } once per step.
import { CFG } from './sim/walk.js';

const DRAG_RANGE = 0.22;                             // part of the screen height that covers the full lift
const KEY_SPEED = 1.2;                               // metres per second
const HOME_BAR = 24;                                 // px at the bottom that belong to the phone's own gesture
const KEYS = { KeyW: ['L', 1], KeyS: ['L', -1], ArrowUp: ['R', 1], ArrowDown: ['R', -1] };
const clamp = (x) => Math.max(0, Math.min(CFG.liftMax, x));

// onPress runs before a press is used, so the tap that starts a round also counts as holding.
export function createInput(stage, onPress) {
  const target = { L: CFG.liftStart, R: CFG.liftStart };
  const thumbs = { L: null, R: null };               // { id, y } of the pointer holding each side
  const keys = new Set();
  const input = { keyboard: matchMedia('(pointer: fine)').matches }; // the house walks by default with a keyboard
  let away = false;

  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (e.pointerType === 'touch') {
      if (e.clientY > innerHeight - HOME_BAR) return;
      input.keyboard = false;
    }
    e.preventDefault();
    onPress();
    const side = e.clientX < innerWidth / 2 ? 'L' : 'R';
    if (!thumbs[side]) thumbs[side] = { id: e.pointerId, y: e.clientY };
  });
  addEventListener('pointermove', (e) => {
    for (const side of ['L', 'R']) {
      const thumb = thumbs[side];
      if (thumb?.id !== e.pointerId) continue;
      // Each move adds to the lift, so sliding back works at once even after overshooting the range.
      target[side] = clamp(target[side] + ((thumb.y - e.clientY) / (innerHeight * DRAG_RANGE)) * CFG.liftMax);
      thumb.y = e.clientY;
    }
  });
  const lift = (e) => { for (const side of ['L', 'R']) if (thumbs[side]?.id === e.pointerId) thumbs[side] = null; };
  addEventListener('pointerup', lift);
  addEventListener('pointercancel', lift);

  addEventListener('keydown', (e) => {
    if (e.code !== 'Space' && !KEYS[e.code]) return;
    e.preventDefault();
    input.keyboard = true;
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));

  const letGo = () => { away = true; thumbs.L = thumbs.R = null; keys.clear(); };
  addEventListener('blur', letGo);
  addEventListener('focus', () => { away = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); else away = false; });
  stage.addEventListener('contextmenu', (e) => e.preventDefault());

  input.reset = () => { target.L = target.R = CFG.liftStart; };
  input.step = () => {
    for (const code of keys) if (KEYS[code]) { const [side, dir] = KEYS[code]; target[side] = clamp(target[side] + dir * KEY_SPEED * CFG.dt); }
    const walking = input.keyboard && !away && !keys.has('Space');
    return { heldL: walking || !!thumbs.L, heldR: walking || !!thumbs.R, targetL: target.L, targetR: target.R };
  };
  return input;
}
