import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type DeviceSignals, shouldRender3D } from './capabilities.ts';

const capable: DeviceSignals = {
  reducedMotion: false,
  saveData: false,
  webgl: true,
  viewportWidth: 1440,
  deviceMemory: 8,
  hardwareConcurrency: 8,
};

test('shouldRender3D: capable desktop renders', () => {
  assert.equal(shouldRender3D(capable), true);
});

test('shouldRender3D: unknown memory/cores are not disqualifying', () => {
  assert.equal(
    shouldRender3D({
      ...capable,
      deviceMemory: undefined,
      hardwareConcurrency: undefined,
    }),
    true,
  );
});

test('shouldRender3D: reduced motion disables', () => {
  assert.equal(shouldRender3D({ ...capable, reducedMotion: true }), false);
});

test('shouldRender3D: Save-Data disables', () => {
  assert.equal(shouldRender3D({ ...capable, saveData: true }), false);
});

test('shouldRender3D: no WebGL disables', () => {
  assert.equal(shouldRender3D({ ...capable, webgl: false }), false);
});

test('shouldRender3D: mobile width disables', () => {
  assert.equal(shouldRender3D({ ...capable, viewportWidth: 390 }), false);
});

test('shouldRender3D: low memory disables', () => {
  assert.equal(shouldRender3D({ ...capable, deviceMemory: 2 }), false);
});

test('shouldRender3D: few cores disables', () => {
  assert.equal(shouldRender3D({ ...capable, hardwareConcurrency: 2 }), false);
});
