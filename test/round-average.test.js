// M3 check: the rules with real furniture, 40 seeds. One file per skill, so Node runs them side by side.
import test from 'node:test';
import assert from 'node:assert/strict';
import { winRate } from '../tools/play.js';

test('two average players win 50% to 90%', (t) => {
  const rate = winRate('average');
  t.diagnostic(`won ${rate * 100}%`);
  assert.ok(rate >= 0.5 && rate <= 0.9);
});
