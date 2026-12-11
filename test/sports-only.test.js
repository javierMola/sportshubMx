import test from 'node:test';
import assert from 'node:assert/strict';
import { eligibleEvent } from '../src/index.js';

test('unknown category accepts clearly identified sports events', () => {
  const accepted = [
    'Live NBA basketball',
    'ATP tennis - Wimbledon',
    'Formula 1 Grand Prix',
    'NFL football',
    'UFC fight night',
    'World Cup cricket',
    'Olympic swimming'
  ];

  for (const name of accepted) {
    assert.equal(eligibleEvent('other', { name }, null, ''), true, name);
  }
});

test('unknown category rejects non-sports programming and unclassified events', () => {
  const rejected = [
    'Reality TV finale',
    'Breaking news bulletin',
    'Weather forecast',
    'Cooking show',
    'Celebrity interview',
    'Prime time drama',
    'Live entertainment',
    'Special event'
  ];

  for (const name of rejected) {
    assert.equal(eligibleEvent('other', { name }, null, ''), false, name);
  }
});
