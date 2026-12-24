// M3 check: the rules with real furniture, 40 seeds. One file per skill, so Node runs them side by side.
import test from 'node:test';
import assert from 'node:assert/strict';
import { winRate } from '../tools/play.js';

test('nobody steering wins 0%', (t) => {
  const rate = winRate('none');
  t.diagnostic(`won ${rate * 100}%`);
  assert.ok(rate === 0);
});
