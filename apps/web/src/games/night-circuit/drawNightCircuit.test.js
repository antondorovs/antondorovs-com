import assert from 'node:assert/strict';
import test from 'node:test';
import { drawNightCircuit } from './drawNightCircuit.js';
import { createRace } from './nightCircuitEngine.js';

function scenery(distance, color) {
  const bands = [];
  const context = {
    fillStyle: '',
    fillRect(x, top, width, height) {
      if (x === 0 && this.fillStyle === color) bands.push([top, height]);
    },
  };
  drawNightCircuit(context, { ...createRace(), distance });
  return bands;
}

test('scenery enters from the top, fills the whole view and yields to the next section', () => {
  assert.deepEqual(scenery(0, '#13293e'), []);
  assert.deepEqual(scenery(500, '#13293e'), [[0, 4]]);
  assert.deepEqual(scenery(720, '#13293e'), [[0, 224]]);
  assert.deepEqual(scenery(900, '#2b2939'), [[0, 20]]);
  assert.deepEqual(scenery(900, '#13293e'), [[20, 204]]);
  assert.deepEqual(scenery(1104, '#2b2939'), [[0, 224]]);
  assert.deepEqual(scenery(1700, '#2b2939'), [[100, 124]]);
  assert.deepEqual(scenery(1824, '#2b2939'), []);
});
