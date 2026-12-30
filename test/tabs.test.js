// The line has to leave from one tab and stop exactly under the other, or it
// jumps when the plain styles take over.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { frameAt } from '../tabs.js';

const names = [{ l: 0, r: 60 }, { l: 82, r: 130 }, { l: 152, r: 200 }, { l: 222, r: 280 }];
const lit = (frame) => frame.names.map((n) => n.lit);

for (const [way, a, b] of [['right', 0, 3], ['left', 3, 0]]) {
  const at = (p) => frameAt(names, names[a], names[b], p);

  test(`going ${way}, it starts and ends as the plain styles have it`, () => {
    assert.deepEqual(at(0).line, names[a]);
    assert.equal(at(0).names[a].lit, 1);
    assert.deepEqual(at(1).line, names[b]);
    assert.equal(at(1).tail, way === 'right' ? names[b].l : names[b].r);
    assert.deepEqual(lit(at(1)), names.map((_, i) => (i === b ? 1 : 0)));
    assert.ok(at(1).names[b].front >= names[b].r - names[b].l);
  });

  test(`going ${way}, the trail stays behind the line`, () => {
    for (let p = 0; p <= 1; p += 0.05) {
      const { line, tail } = at(p);
      assert.ok(way === 'right' ? tail <= line.l + 1e-9 : tail >= line.r - 1e-9, `at ${p}`);
    }
  });

  test(`going ${way}, the names fade in the order they were passed`, () => {
    const now = lit(at(0.6));
    const order = way === 'right' ? [now[0], now[1], now[2]] : [now[3], now[2], now[1]];
    assert.ok(order[0] < order[1] && order[1] < order[2], String(order));
  });
}

test('names past the tab that opens stay gray', () => {
  for (let p = 0; p <= 1; p += 0.1) assert.equal(frameAt(names, names[0], names[1], p).names[3].lit, 0);
});

test('color left from a move cut short fades from where it was', () => {
  const before = [0, 0, 0, 0.4];
  assert.equal(frameAt(names, names[1], names[0], 0, before).names[3].lit, 0.4);
  assert.equal(frameAt(names, names[1], names[0], 1, before).names[3].lit, 0);
});
