import { devices } from '@playwright/test';
import { resolve } from 'node:path';

export function playwrightOptions(sha, projects) {
  const run = projects.join('-');
  const baseURL = 'http://127.0.0.1:34063';
  return {
    testDir: resolve('tests/acceptance'),
    forbidOnly: true,
    retries: 0,
    workers: 1,
    metadata: { candidateSha: sha },
    reporter: [
      [resolve('tests/required-scenarios.mjs'), { projects }],
      ['list'],
      ['html', { outputFolder: resolve('playwright-report', sha, run), open: 'never' }],
    ],
    outputDir: resolve('test-results', sha, run, 'artifacts'),
    use: { baseURL, channel: 'chromium', trace: 'on', screenshot: 'only-on-failure' },
    webServer: {
      command: 'npm start -- --hostname 127.0.0.1 --port 34063',
      cwd: process.cwd(),
      url: baseURL + '/auth/login',
      reuseExistingServer: false,
    },
    projects: [
      { name: 'integration', testMatch: 'contract.spec.ts' },
      { name: 'desktop', testMatch: 'lesson.spec.ts', use: { ...devices['Desktop Chrome'] } },
      { name: 'mobile', testMatch: 'lesson.spec.ts', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
    ],
  };
}
