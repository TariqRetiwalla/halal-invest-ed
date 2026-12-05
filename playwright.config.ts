import { defineConfig, devices } from '@playwright/test';

const sha = process.env.AMANAH_TEST_SHA;
if (!sha || !/^[a-f0-9]{40}$/.test(sha) || process.env.AMANAH_DB_ENV !== 'disposable') {
  throw new Error('Use npm run test:integration or test:e2e with the verified disposable fixture.');
}
const baseURL = 'http://127.0.0.1:34063';
const run = process.env.AMANAH_RUN;
export default defineConfig({
  testDir: './tests/acceptance',
  forbidOnly: true,
  retries: 0,
  workers: 1,
  metadata: { candidateSha: sha },
  reporter: [['list'], ['html', { outputFolder: `playwright-report/${sha}/${run}`, open: 'never' }]],
  outputDir: `test-results/${sha}/${run}/artifacts`,
  use: { baseURL, channel: 'chromium', trace: 'on', screenshot: 'only-on-failure' },
  webServer: {
    command: 'npm start -- --hostname 127.0.0.1 --port 34063',
    url: baseURL + '/auth/login',
    reuseExistingServer: false,
  },
  projects: [
    { name: 'integration', testMatch: 'contract.spec.ts' },
    { name: 'desktop', testMatch: 'lesson.spec.ts', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', testMatch: 'lesson.spec.ts', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
  ],
});
