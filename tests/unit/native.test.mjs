import assert from 'node:assert/strict';
import test from 'node:test';
import { generatePriceHistory } from '../../lib/gbm.ts';
import { requireDisposableTarget } from '../target.mjs';

test('seeded market history is repeatable, finite, and distinct for different scenarios', () => {
  const history = generatePriceHistory('fixture-A', 20);
  assert.equal(history.length, 20);
  assert.equal(history[0], 100);
  assert.ok(history.every(price => Number.isFinite(price) && price > 0));
  assert.deepEqual(generatePriceHistory('fixture-A', 20), history);
  assert.notDeepEqual(generatePriceHistory('fixture-B', 20), history);
});

test('acceptance rejects ambient, forwarded and redirected database targets', () => {
  const env = {
    AMANAH_DB_ENV: 'disposable', AMANAH_PG_PORT: '55462',
    DATABASE_URL: 'postgresql://amanah_fixture:disposable-fixture@127.0.0.1:55462/amanah_test_harness',
  };
  assert.doesNotThrow(() => requireDisposableTarget(env));
  for (const change of [{ AMANAH_DB_ENV: '' }, { AMANAH_PG_PORT: '5432' },
    { DATABASE_URL: env.DATABASE_URL.replace('127.0.0.1', 'example.invalid') },
    { DATABASE_URL: env.DATABASE_URL + '?host=other' }]) {
    assert.throws(() => requireDisposableTarget({ ...env, ...change }));
  }
});
