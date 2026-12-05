# Native acceptance

Use Node 24.15.0, npm 11.12.1 and a clean candidate checkout. Run `npm ci`, `npm run lint`, `npm run typecheck` and `npm test`. Install the matching full Chromium binary with `npx playwright install chromium`. Linux runners can use `npx playwright install --with-deps chromium`.

Prepare a dedicated local PostgreSQL database using the TAR-62 bootstrap and seed contract. The server must identify itself with `amanah.environment=disposable`. The synthetic learner fixture has access to lesson 1 and has no lesson completions. Use a local instance on a non-default port. For the factory fixture:

```sh
export AMANAH_DB_ENV=disposable AMANAH_PG_PORT=55462
export DATABASE_URL="postgresql://amanah_fixture:disposable-fixture@127.0.0.1:${AMANAH_PG_PORT}/amanah_test_harness"
npm run test:integration
npm run test:e2e
```

Each command verifies the clean candidate and live database identity, builds the native app with a fresh synthetic session secret, starts it on loopback port 34063 with market timers disabled, runs its checks and compares schema fingerprints. Run these commands sequentially. An occupied app port fails the check. The API suite compares authorization and lesson state with PostgreSQL. The browser suite exercises keyboard login and retry, route access, reload and a locked lesson on desktop and mobile.

Open the private report using `npx playwright show-report playwright-report/<commit>/desktop-mobile`. The report contains screenshots and traces from the local prototype, including historical draft language. Keep it inside the owner review environment. Schema fingerprints and artifact files live under `test-results/<commit>/`. The production start command only starts the built server. Database bootstrap and seed are separate operator actions.

Use the npm acceptance commands for both initial runs and reruns. Direct Playwright CLI and IDE discovery stop before loading tests. The runner checks the actual Git candidate, fixture and npm startup contract, and passes an explicit environment to the build and Playwright processes. It creates the Playwright configuration only for the verified run.
