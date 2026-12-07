import assert from 'node:assert/strict';
import { test } from 'node:test';
import { magneticOffset } from './magnetic.ts';

test('magneticOffset: no distance → no offset', () => {
  assert.deepEqual(magneticOffset(0, 0, 0.3, 12), { x: 0, y: 0 });
});

test('magneticOffset: scales by strength when under the cap', () => {
  assert.deepEqual(magneticOffset(10, -20, 0.3, 12), { x: 3, y: -6 });
});

test('magneticOffset: caps length at max and keeps direction', () => {
  const { x, y } = magneticOffset(300, 400, 0.3, 12);
  assert.ok(Math.abs(Math.hypot(x, y) - 12) < 1e-9);
  assert.ok(Math.abs(x / y - 300 / 400) < 1e-9);
});
