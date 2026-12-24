// Plays whole rounds with bots, for the tests. Checks at every step that nothing leaves its room.
import assert from 'node:assert/strict';
import R from '../lib/rapier.mjs';
import { CFG, makeBot, makeRandom, SKILL } from '../src/sim/walk.js';
import { ROOM } from '../src/sim/furniture.js';
import { createRound, CRASH } from '../src/sim/round.js';

await R.init();
const SEEDS = 40;

function assertInside(round) {
  for (const it of round.furniture.items) {
    const [x, y, z] = it.now;
    if (Math.abs(x) < ROOM.halfW && y > 0 && y < ROOM.height && Math.abs(z) < ROOM.halfD) continue;
    assert.fail(`${it.name} left the room: ${[x, y, z].map((n) => n.toFixed(2))}`);
  }
}

export function play(skillL, skillR, seed) {
  const round = createRound(R), w = round.walk;
  const left = makeBot('L', SKILL[skillL], makeRandom(seed * 2 + 1));
  const right = makeBot('R', SKILL[skillR], makeRandom(seed * 2 + 2));
  for (let i = 0; i < 180 / CFG.dt && w.phase === 'walk'; i++) {
    const a = left(w), b = right(w);
    round.step({ heldL: a.held, heldR: b.held, targetL: a.target, targetR: b.target });
    assertInside(round);
  }
  const won = w.phase === 'win';
  for (let i = 0; i < 3 / CFG.dt; i++) { round.step({}); assertInside(round); } // the crash or set-down too
  if (!won) assert.ok(Math.abs(Math.abs(w.tilt) - CRASH.tip) < 1e-6);
  round.free();
  return won;
}

export const winRate = (l, r = l) => Array.from({ length: SEEDS }, (_, i) => play(l, r, i + 1)).filter(Boolean).length / SEEDS;
