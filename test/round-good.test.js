// M3 check: the rules with real furniture, 40 seeds. One file per skill, so Node runs them side by side.
import test from 'node:test';
import assert from 'node:assert/strict';
import { winRate } from '../tools/play.js';

test('two good players win at least 95%', (t) => {
  const rate = winRate('good');
  t.diagnostic(`won ${rate * 100}%`);
  assert.ok(rate >= 0.95);
});
