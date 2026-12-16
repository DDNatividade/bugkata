import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize, targetPassed } from '../src/domain/test-result.js';

test('sin tests es error', () => assert.equal(summarize([]).status, 'error'));
test('todo verde es pass', () => {
  assert.equal(summarize([{ name: 'a', status: 'pass' }]).status, 'pass');
});
test('un rojo es fail y el objetivo no cuenta como superado', () => {
  const r = summarize([{ name: 'a', status: 'pass' }, { name: 'b', status: 'fail' }]);
  assert.equal(r.status, 'fail');
  assert.equal(targetPassed(r, 'a'), false);
});
test('objetivo superado solo si todo pasa', () => {
  assert.equal(targetPassed(summarize([{ name: 'a', status: 'pass' }]), 'a'), true);
});
