// IDE discovery and direct Playwright CLI runs must never launch the app against
// the caller's environment. The verified runner creates a private run configuration.
throw new Error('Run npm run test:integration or npm run test:e2e with the disposable fixture.');
