// One round: the walking rules, the furniture and the crash, stepped together. No three.js, no DOM.
import { CFG, createWalk, stepWalk } from './walk.js';
import { createFurniture } from './furniture.js';

const DEG = Math.PI / 180;
// showAfter: seconds of pile-up before the result. skipAfter: from here a tap starts a new round.
export const CRASH = { tip: 38 * DEG, speed: 72 * DEG, showAfter: 2.5, skipAfter: 1.5 };

export function createRound(R, level) {
  const walk = createWalk(level), furniture = createFurniture(R);
  const round = {
    walk, furniture, knocks: [], events: [],
    endTime: 0,                                      // seconds since the crash or the win
    lean: 0,                                         // which way it falls: 1 right side up, -1 left side up
    free: furniture.free,
  };

  round.step = (input) => {
    const was = walk.phase;
    stepWalk(walk, { ...input, knocks: was === 'walk' ? round.knocks.length : 0 });
    round.events = walk.events.slice();
    if (was === 'walk' && walk.phase !== 'walk') {
      round.events.push(walk.phase);
      round.lean = walk.tilt < 0 ? -1 : 1;
    }
    if (was !== 'walk') round.endTime += CFG.dt;

    if (walk.phase === 'crash') {
      const goal = round.lean * CRASH.tip, move = CRASH.speed * CFG.dt;
      walk.tilt += Math.max(-move, Math.min(move, goal - walk.tilt));
      walk.v = 0;
    } else if (walk.phase === 'win') {               // the trolls set it down gently
      const ease = CFG.dt / 0.4;
      walk.L -= walk.L * ease; walk.R -= walk.R * ease; walk.tilt -= walk.tilt * ease; walk.v = 0;
    }
    round.knocks = furniture.step(walk.tilt);
    return round;
  };
  return round;
}
