import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { playwrightOptions } from '../playwright-options.mjs';

test('mandatory reporter checks real Playwright outcomes and the selected project inventory', () => {
  const dir = mkdtempSync(join(tmpdir(), 'amanah-reporter-'));
  const apiTitle = 'session and lesson access agree with the disposable student membership and saved state';
  const cli = resolve('node_modules/@playwright/test/cli.js');
  const configPath = join(dir, 'playwright.config.cjs');
  function run(title, body, projects = ['integration']) {
    const config = playwrightOptions('fixture', projects);
    const guard = config.reporter.find(entry => entry[0].endsWith('/required-scenarios.mjs'));
    // Only this synthetic spec runs. No app server, browser or DB is used.
    writeFileSync(configPath, 'module.exports = ' + JSON.stringify({
      testDir: dir, projects: [{ name: 'integration' }], reporter: [guard, ['list']], workers: 1,
      outputDir: join(dir, 'artifacts'),
    }));
    writeFileSync(join(dir, 'contract.spec.ts'), [
      'const {test} = require(' + JSON.stringify(resolve('node_modules/@playwright/test')) + ');',
      'test(' + JSON.stringify(title) + ', () => {' + body + '});',
    ].join('\n'));
    return spawnSync(process.execPath, [cli, 'test', '--config', configPath], {
      encoding: 'utf8', timeout: 30000,
      env: { PATH: process.env.PATH, HOME: process.env.HOME },
    });
  }

  try {
    const green = run(apiTitle, '');
    assert.equal(green.status, 0, green.stderr + green.stdout);
    for (const [title, body, projects, reason] of [
      [apiTitle, 'test.skip();', ['integration'], /actual=skipped/],
      [apiTitle, 'test.fixme();', ['integration'], /actual=skipped/],
      [apiTitle, 'test.fail(); throw Error("synthetic");', ['integration'], /expectedStatus=failed, actual=failed/],
      [apiTitle, 'test.fail();', ['integration'], /expectedStatus=failed, actual=passed/],
      ['unrelated passing case', '', ['integration'], /found 0/],
      [apiTitle, '', ['integration', 'mobile'], /\[mobile\].*found 0/],
    ]) {
      const red = run(title, body, projects);
      assert.equal(red.status, 1, red.stderr);
      assert.match(red.stderr, reason);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
