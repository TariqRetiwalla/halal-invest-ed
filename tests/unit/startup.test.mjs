import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { requireSafeStartup } from '../target.mjs';

test('the real application startup contract excludes database operations and lifecycle hooks', () => {
  const { scripts } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  requireSafeStartup(scripts);
  assert.throws(() => requireSafeStartup({ ...scripts, start: 'prisma db push && next start' }));
  for (const hook of ['prestart', 'poststart']) {
    assert.throws(() => requireSafeStartup({ ...scripts, [hook]: 'prisma migrate deploy' }));
  }
});

test('direct Playwright invocation rejects caller-supplied fixture flags before loading tests', () => {
  const result = spawnSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '--list'], {
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      AMANAH_DB_ENV: 'disposable',
      AMANAH_TEST_SHA: 'a'.repeat(40),
      DATABASE_URL: 'postgresql://example.invalid/unused',
    },
    encoding: 'utf8',
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Run npm run test:integration or npm run test:e2e/);
});
