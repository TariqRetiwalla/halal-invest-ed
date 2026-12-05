export function requireDisposableTarget(env) {
  const port = Number(env.AMANAH_PG_PORT);
  if (env.AMANAH_DB_ENV !== 'disposable' || !Number.isInteger(port) || port < 1024 || port > 65535 || port === 5432) {
    throw new Error('Set the disposable environment and an explicit non-default local PostgreSQL port.');
  }

  const expected = `postgresql://amanah_fixture:disposable-fixture@127.0.0.1:${port}/amanah_test_harness`;
  if (env.DATABASE_URL !== expected) {
    throw new Error('Acceptance requires the dedicated local synthetic harness database.');
  }
}

export function requireSafeStartup(scripts) {
  if (scripts.start !== 'next start' || scripts.prestart !== undefined || scripts.poststart !== undefined) {
    throw new Error('Application startup must only run next start. Run migrations separately.');
  }
}
