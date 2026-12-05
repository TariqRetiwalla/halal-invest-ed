// Run from the repository root with initdb and pg_ctl from PostgreSQL on PATH.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import net from "node:net";
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

function execute(bin, args, env, expect = 0) {
  const result = spawnSync(bin, args, {
    env,
    encoding: "utf8",
    timeout: 120000,
  });
  assert.equal(
    result.status,
    expect,
    bin + " " + args[0] + " unexpected exit " + result.status,
  );
  return result.stdout + result.stderr;
}

const directory = mkdtempSync("/tmp/amanah-pg-");
const cluster = directory + "/cluster";
const password = randomBytes(18).toString("hex");
const passwordFile = directory + "/password";
writeFileSync(passwordFile, password, { mode: 0o600 });
const probe = net.createServer();
await new Promise((resolve, reject) =>
  probe.once("error", reject).listen(0, "127.0.0.1", resolve),
);
const port = probe.address().port;
await new Promise((resolve) => probe.close(resolve));
const base = {
  PATH: process.env.PATH,
  HOME: process.env.HOME,
  LANG: "C",
  AMANAH_DB_ENV: "disposable",
};
const dbUrl = (name) =>
  "postgresql://amanah_fixture:" + password + "@127.0.0.1:" + port + "/" + name;
const envFor = (name) => ({ ...base, DATABASE_URL: dbUrl(name) });
const cmd = (env, name, expect) =>
  execute(process.execPath, ["prisma/disposable.mjs", name], env, expect);
const clients = [];
function client(name) {
  const db = new PrismaClient({ datasourceUrl: dbUrl(name) });
  clients.push(db);
  return db;
}
let started = false;
try {
  execute(
    "initdb",
    [
      "-D",
      cluster,
      "-U",
      "amanah_fixture",
      "-A",
      "scram-sha-256",
      "--pwfile",
      passwordFile,
      "--no-locale",
      "-E",
      "UTF8",
    ],
    base,
  );
  execute(
    "pg_ctl",
    [
      "-D",
      cluster,
      "-l",
      directory + "/server.log",
      "-o",
      "-h 127.0.0.1 -p " +
        port +
        " -k " +
        directory +
        " -c amanah.environment=disposable",
      "-w",
      "start",
    ],
    base,
  );
  started = true;
  const admin = client("postgres");
  await admin.$executeRawUnsafe("CREATE DATABASE amanah_test_fresh");
  await admin.$executeRawUnsafe("CREATE DATABASE amanah_test_legacy");
  await admin.$executeRawUnsafe("CREATE DATABASE amanah_test_unmarked");
  await admin.$executeRawUnsafe(
    "ALTER DATABASE amanah_test_unmarked SET amanah.environment='unknown'",
  );
  const freshEnv = envFor("amanah_test_fresh");
  const fresh = client("amanah_test_fresh");
  const tableCount = (db) =>
    db.$queryRaw`SELECT count(*)::int AS n FROM pg_tables WHERE schemaname='public'`.then(
      (rows) => rows[0].n,
    );
  for (const invalid of [
    { ...freshEnv, AMANAH_DB_ENV: "" },
    { ...freshEnv, DATABASE_URL: "" },
    envFor("postgres"),
    { ...freshEnv, PGOPTIONS: "-c amanah.environment=disposable" },
    { ...freshEnv, DATABASE_URL: freshEnv.DATABASE_URL + "?host=other" },
  ]) {
    const output = cmd(invalid, "reset", 1);
    assert.ok(!output.includes(password));
  }
  assert.equal(await tableCount(fresh), 0);
  cmd(envFor("amanah_test_unmarked"), "reset", 1);
  assert.equal(await tableCount(client("amanah_test_unmarked")), 0);
  console.log(
    "B3 passed: invalid identities and overrides rejected before mutation",
  );
  for (let pass = 0; pass < 2; pass++) {
    cmd(freshEnv, "bootstrap");
    cmd(freshEnv, "seed");
  }
  const learner = await fresh.user.findUniqueOrThrow({
    where: { username: "fixture_student" },
    include: {
      classMembership: {
        include: { class: { include: { lessonLocks: true } } },
      },
    },
  });
  assert.ok(await bcrypt.compare("FixtureOnly123!", learner.passwordHash));
  assert.equal(learner.classMembership.class.lessonLocks[0].lessonNumber, 1);
  assert.equal(learner.classMembership.class.lessonLocks[0].isLocked, false);
  assert.equal(await fresh.user.count(), 2);
  assert.equal(await fresh.lessonProgress.count(), 0);
  assert.equal(await fresh.quizAttempt.count(), 0);
  cmd(freshEnv, "reset");
  assert.equal(await fresh.user.count(), 0);
  console.log(
    "B1/B4 passed: empty bootstrap, exact model, repeatable auth/lesson fixture and reset",
  );

  const legacyEnv = envFor("amanah_test_legacy");
  // Recreate the pre-Sprint-7 schema from its historical datamodel, without migration history.
  execute(
    process.execPath,
    [
      "node_modules/prisma/build/index.js",
      "db",
      "push",
      "--skip-generate",
      "--schema",
      "prisma/disposable/legacy.prisma",
    ],
    legacyEnv,
  );
  const db = client("amanah_test_legacy");
  await db.$executeRaw`INSERT INTO users(id,username,"passwordHash",role) VALUES ('old-teacher','synthetic-old-teacher','unused','TEACHER'),('old-student','synthetic-old-student','unused','STUDENT')`;
  await db.$executeRaw`INSERT INTO classes(id,"teacherId","classCode",name) VALUES ('old-class','old-teacher','OLD001','Synthetic legacy class')`;
  await db.$executeRaw`INSERT INTO class_memberships(id,"classId","studentId") VALUES ('old-membership','old-class','old-student')`;
  await db.$executeRaw`INSERT INTO lesson_progress(id,"userId","lessonNumber","completedAt") VALUES ('old-progress','old-student',2,'2026-05-01 12:34:56.789')`;
  const snapshot = async () => ({
    users: await db.user.findMany({ orderBy: { id: "asc" } }),
    classes: await db.class.findMany({
      select: { id: true, teacherId: true, classCode: true, createdAt: true },
    }),
    memberships: await db.classMembership.findMany(),
    progress: await db.lessonProgress.findMany(),
    attempts: await db.quizAttempt.count(),
  });
  const before = await snapshot();
  await db.$executeRaw`CREATE TABLE unexpected_drift(id INTEGER)`;
  cmd(legacyEnv, "upgrade-legacy", 1);
  assert.deepEqual(await snapshot(), before);
  await db.$executeRaw`DROP TABLE unexpected_drift`;
  for (let pass = 0; pass < 2; pass++) cmd(legacyEnv, "upgrade-legacy");
  assert.deepEqual(await snapshot(), before);
  assert.equal(
    before.progress[0].completedAt.toISOString(),
    "2026-05-01T12:34:56.789Z",
  );
  assert.equal(before.attempts, 0);
  console.log(
    "B2 passed: drift refused, legacy IDs, membership, original timestamp and counts preserved across retries",
  );
} finally {
  await Promise.all(clients.map((db) => db.$disconnect()));
  if (started)
    execute("pg_ctl", ["-D", cluster, "-m", "fast", "-w", "stop"], base);
  rmSync(directory, { recursive: true, force: true });
}
