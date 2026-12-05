# Disposable PostgreSQL migration contract

TAR-62 under TAR-59 implements ADR-004, ADR-005 and ADR-012. These scripts target isolated developer and CI fixtures. No production baseline or production upgrade has been verified.

## Run the acceptance suite

Install the repository lockfile with `npm ci`. Put PostgreSQL 17's `initdb`, `postgres` and `pg_ctl` in PATH, then run from the repository root:

    node prisma/disposable/acceptance.mjs

The suite creates its own empty PostgreSQL cluster in a private temporary directory, binds to loopback on a free high port, creates synthetic databases, and removes its cluster after the tests. It requires an unprivileged OS user with permission to start a local server. It generates a random password and ignores ambient database URLs. The sole historical `db push` in the suite reconstructs an empty, unmanaged test fixture from the historical Prisma model before the upgrade under test. It never runs during application startup.

## Prepare a database for the application harness

Provision a disposable PostgreSQL instance bound to 127.0.0.1 on a nondefault port above 1023. Set its server setting `amanah.environment=disposable` at startup. Create a fixture database named `amanah_test_<suffix>` with lowercase ASCII letters, digits or underscores. Its schema owner and connection role must be `amanah_fixture`. Supply a password via the local test environment. Use a private cluster with no production credentials, data or forwarding.

Set `AMANAH_DB_ENV=disposable` and explicitly export `DATABASE_URL` with the form `postgresql://amanah_fixture:<encoded-password>@127.0.0.1:<port>/amanah_test_<suffix>`. Do not supply URL parameters, fragments or libpq PG environment overrides. From the repository root, after lockfile installation:

    node prisma/disposable.mjs bootstrap
    node prisma/disposable.mjs seed
    node prisma/disposable.mjs verify

Only start the app after bootstrap/seed. Normal startup must perform no schema writes. TAR-63 owns the start script. The synthetic student `fixture_student` and teacher `fixture_teacher` use the test-only password `FixtureOnly123!`. The synthetic class unlocks lesson 1, with no student completion or quiz credit. Use a fresh database per harness worker. A bootstrap or seed can be repeated. To erase all state in the explicitly selected disposable database, run `node prisma/disposable.mjs reset`, then seed it again.

## Migration boundaries

The baseline restores the schema at the parent of commit `561f466` before the tracked Sprint 7 migration. Its historical datamodel is pinned in `legacy.prisma`. The next migration retains the original Sprint 7 SQL. The final migration adds the class market columns and aligns timestamp defaults with the checked-in Prisma model. Bootstrap verifies model parity using Prisma's database-to-model diff.

For the pre-Sprint-7 synthetic fixture built with the historical datamodel and no Prisma history, use `node prisma/disposable.mjs upgrade-legacy`. It checks model parity before recording the baseline, then deploys subsequent migrations and checks the resulting schema. On retry it validates the finished migration names and SQL checksums against the ordered migration set, and compares the live schema with the model for that checkpoint before any pending migration runs. Interrupted or unknown ledger entries require manual review. The suite snapshots existing users, teacher/class relationships, memberships, lesson progress IDs and completion timestamps, and quiz attempts. Different unmanaged schemas require separate review. The migration adds no retroactive learning credit. No schema or application API contract changes are introduced.
