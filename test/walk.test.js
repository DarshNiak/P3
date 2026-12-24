// M2 checks: the rules on their own, 50 seeds each, no furniture.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWalk, stepWalk, makeBot, makeRandom, SKILL, CFG } from '../src/sim/walk.js';

const SEEDS = 50;

function play(skill, seed) {
  const w = createWalk();
  const left = makeBot('L', SKILL[skill], makeRandom(seed * 2 + 1));
  const right = makeBot('R', SKILL[skill], makeRandom(seed * 2 + 2));
  for (let i = 0; i < 180 / CFG.dt && w.phase === 'walk'; i++) {
    const a = left(w), b = right(w);
    stepWalk(w, { heldL: a.held, heldR: b.held, targetL: a.target, targetR: b.target, knocks: 0 });
  }
  return w;
}
const wins = (skill) => Array.from({ length: SEEDS }, (_, i) => play(skill, i + 1)).filter((w) => w.phase === 'win').length;

test('good wins every run', () => assert.equal(wins('good'), SEEDS));
test('none loses every run', () => assert.equal(wins('none'), 0));
test('careless loses at least 90%', () => assert.ok(wins('careless') <= SEEDS * 0.1));

test('the house walks only while both sides are held', () => {
  const w = createWalk();
  for (let i = 0; i < 120; i++) stepWalk(w, { heldL: true, heldR: false, targetL: 0.5, targetR: 0.5, knocks: 0 });
  assert.equal(w.s, 0);
});

test('positive tilt means the right side is higher', () => {
  const w = createWalk();
  for (let i = 0; i < 120; i++) stepWalk(w, { heldL: false, heldR: false, targetL: 0.4, targetR: 0.6, knocks: 0 });
  assert.ok(w.tilt > 0);
});
