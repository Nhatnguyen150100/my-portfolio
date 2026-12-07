import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getBentoSizes } from './bento.ts';

test('getBentoSizes: empty list', () => {
  assert.deepEqual(getBentoSizes(0), []);
});

test('getBentoSizes: single project is featured', () => {
  assert.deepEqual(getBentoSizes(1), ['featured']);
});

test('getBentoSizes: two projects are both full-width', () => {
  assert.deepEqual(getBentoSizes(2), ['featured', 'featured']);
});

test('getBentoSizes: three projects = featured + pair', () => {
  assert.deepEqual(getBentoSizes(3), ['featured', 'half', 'half']);
});

test('getBentoSizes: four projects close with a featured row', () => {
  assert.deepEqual(getBentoSizes(4), ['featured', 'half', 'half', 'featured']);
});

test('getBentoSizes: five projects = featured + two pairs', () => {
  assert.deepEqual(getBentoSizes(5), [
    'featured',
    'half',
    'half',
    'half',
    'half',
  ]);
});
