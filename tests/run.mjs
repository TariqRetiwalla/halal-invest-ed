import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { playwrightOptions } from './playwright-options.mjs';
import { requireDisposableTarget, requireSafeStartup } from './target.mjs';

requireDisposableTarget(process.env);
assert.ok(!readdirSync('.').some(name => /^\.env($|\.)/.test(name) && name !== '.env.example'), 'Run in a clean checkout without local environment files.');
assert.equal(execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim(), '', 'Commit the exact candidate first.');
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const projects = process.argv.slice(2);
assert.ok(projects.length && projects.every(p => ['integration', 'desktop', 'mobile'].includes(p)));
requireSafeStartup(JSON.parse(readFileSync('package.json', 'utf8')).scripts);
const { PrismaClient } = await import('@prisma/client');
const db = new PrismaClient({datasourceUrl: process.env.DATABASE_URL});
try {
  const [identity] = await db.$queryRaw`SELECT current_database() AS db, current_user AS role, current_setting('amanah.environment', true) AS marker`;
  assert.deepEqual(identity, { db: 'amanah_test_harness', role: 'amanah_fixture', marker: 'disposable' });
  assert.ok(await db.user.findUnique({where: {username: 'fixture_student'}}), 'Seed the TAR-62 synthetic student.');
} finally {
  await db.$disconnect();
}
const env = {
  PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR,
  PLAYWRIGHT_BROWSERS_PATH: process.env.PLAYWRIGHT_BROWSERS_PATH,
  DATABASE_URL: process.env.DATABASE_URL, AMANAH_PG_PORT: process.env.AMANAH_PG_PORT, AMANAH_DB_ENV: 'disposable',
  JWT_SECRET: randomBytes(32).toString('hex'), NEXT_TELEMETRY_DISABLED: '1',
  AMANAH_TEST_SHA: sha, AMANAH_RUN: projects.join('-'),
};
function schemaDigest() {
  const ddl = execFileSync('node_modules/.bin/prisma', ['migrate', 'diff', '--from-empty', '--to-schema-datasource', 'prisma/schema.prisma', '--script'], { env });
  return createHash('sha256').update(ddl).digest('hex');
}
const before = schemaDigest();
execFileSync('npm', ['run', 'build'], {env, stdio: 'inherit'});
const evidence = `test-results/${sha}/${env.AMANAH_RUN}`;
mkdirSync(evidence, {recursive: true});
const configDir = mkdtempSync(join(evidence, 'config-'));
try {
  const config = join(configDir, 'playwright.config.cjs');
  writeFileSync(config, 'module.exports = ' + JSON.stringify(playwrightOptions(sha, env.AMANAH_RUN)), {mode: 0o600});
  execFileSync('node_modules/.bin/playwright', ['test', '--config', config, ...projects.map(project => '--project=' + project)], {env, stdio: 'inherit'});
} finally {
  rmSync(configDir, {recursive: true, force: true});
  const after = schemaDigest();
  writeFileSync(`${evidence}/schema.json`, JSON.stringify({sha, before, after}, null, 2));
  assert.equal(after, before, 'Database schema changed while building, starting or testing the app.');
  console.log(`Verified schema ${after} for candidate ${sha}`);
}
