import test from 'node:test';
import assert from 'node:assert/strict';
import { PHILIPS07_CANONICAL, PHILIPS07_ALIASES, pantallasEquivalentes } from './pantallas-alias.mjs';

test('p7-mupi y terminator-philips son equivalentes; el vigilante no se mezcla', () => {
  assert.equal(PHILIPS07_CANONICAL, 'p7-mupi');
  assert.deepEqual([...PHILIPS07_ALIASES].sort(), ['p7-mupi', 'terminator-philips'].sort());
  assert.deepEqual(pantallasEquivalentes('terminator-philips'), ['p7-mupi', 'terminator-philips']);
  assert.deepEqual(pantallasEquivalentes('p7-mupi'), ['p7-mupi', 'terminator-philips']);
  assert.deepEqual(pantallasEquivalentes('terminator-philips-vigilante'), ['terminator-philips-vigilante']);
  assert.deepEqual(pantallasEquivalentes('admiranext01-b'), ['admiranext01-b']);
  assert.deepEqual(pantallasEquivalentes(''), []);
});
