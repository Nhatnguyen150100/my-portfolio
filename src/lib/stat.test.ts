import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatStat, parseStat } from './stat.ts';

test('parseStat: integer with suffix', () => {
  assert.deepEqual(parseStat('4+'), {
    value: 4,
    prefix: '',
    suffix: '+',
    decimals: 0,
  });
});

test('parseStat: prefix, decimals and suffix', () => {
  assert.deepEqual(parseStat('$1.5k'), {
    value: 1.5,
    prefix: '$',
    suffix: 'k',
    decimals: 1,
  });
});

test('parseStat: trims surrounding whitespace', () => {
  assert.equal(parseStat('  12 ')?.value, 12);
});

test('parseStat: non-numeric returns null', () => {
  assert.equal(parseStat('N/A'), null);
});

test('parseStat: grouped numbers are unsupported and return null', () => {
  assert.equal(parseStat('1,000'), null);
});

test('formatStat: rounds to the stat precision', () => {
  const stat = parseStat('4+');
  assert.ok(stat);
  assert.equal(formatStat(stat, 2.6), '3+');
});

test('formatStat: keeps decimals and affixes', () => {
  const stat = parseStat('$1.5k');
  assert.ok(stat);
  assert.equal(formatStat(stat, 0.74), '$0.7k');
});
