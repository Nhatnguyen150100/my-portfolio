import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clamp, pointerToLocal } from './pointer.ts';

const rect = { left: 100, top: 50, width: 200, height: 120 };

test('clamp: inside range is unchanged', () => {
  assert.equal(clamp(5, 0, 10), 5);
});

test('clamp: below and above range are pinned', () => {
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(42, 0, 10), 10);
});

test('pointerToLocal: converts client coords to element-local', () => {
  assert.deepEqual(pointerToLocal(150, 80, rect), { x: 50, y: 30 });
});

test('pointerToLocal: clamps pointers outside the element', () => {
  assert.deepEqual(pointerToLocal(20, 500, rect), { x: 0, y: 120 });
});
