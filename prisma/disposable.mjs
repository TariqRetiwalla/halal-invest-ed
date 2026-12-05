import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const schema = "prisma/schema.prisma";
const legacy = "prisma/disposable/legacy.prisma";
const baseline = "20260523000000_legacy_baseline";

function checkedTarget() {
  if (process.env.AMANAH_DB_ENV !== "disposable" || !process.env.DATABASE_URL) {
    throw Error(
      "Set AMANAH_DB_ENV=disposable and an explicit local DATABASE_URL.",
    );
  }
  const url = new URL(process.env.DATABASE_URL);
  if (
    url.protocol !== "postgresql:" ||
    url.hostname !== "127.0.0.1" ||
    url.username !== "amanah_fixture" ||
    !url.password ||
    Number(url.port) < 1024 ||
    Number(url.port) === 5432 ||
    !/^\/amanah_test_[a-z0-9_]+$/.test(url.pathname) ||
    url.search ||
    url.hash ||
    Object.keys(process.env).some((key) => key.startsWith("PG"))
  ) {
    throw Error(
      "Refused URL or PostgreSQL environment override outside disposable fixture contract.",
    );
  }
  return url;
}

function prisma(args, allowed = [0]) {
  const result = spawnSync(
    process.execPath,
    ["node_modules/prisma/build/index.js", ...args],
    {
      cwd: root,
      encoding: "utf8",
      env: {
        PATH: process.env.PATH,
        HOME: process.env.HOME,
        DATABASE_URL: process.env.DATABASE_URL,
      },
    },
  );
  if (!allowed.includes(result.status))
    throw Error(
      "Prisma " +
        args.slice(0, 2).join(" ") +
        " failed. Inspect isolated migration status.",
    );
  return result.status;
}

function matches(path) {
  return (
    prisma(
      [
        "migrate",
        "diff",
        "--from-schema-datasource",
        schema,
        "--to-schema-datamodel",
        path,
        "--exit-code",
      ],
      [0, 2],
    ) === 0
  );
}

async function seed(db) {
  const passwordHash = await bcrypt.hash("FixtureOnly123!", 10);
  await db.$transaction(async (tx) => {
    for (const [id, username, role] of [
      ["fixture-teacher", "fixture_teacher", "TEACHER"],
      ["fixture-student", "fixture_student", "STUDENT"],
    ]) {
      await tx.user.upsert({
        where: { id },
        create: { id, username, role, passwordHash },
        update: { username, role, passwordHash },
      });
    }
    await tx.class.upsert({
      where: { id: "fixture-class" },
      create: {
        id: "fixture-class",
        teacherId: "fixture-teacher",
        classCode: "TEST01",
        name: "Synthetic class",
      },
      update: {},
    });
    await tx.classMembership.upsert({
      where: { studentId: "fixture-student" },
      create: {
        id: "fixture-membership",
        studentId: "fixture-student",
        classId: "fixture-class",
      },
      update: {},
    });
    await tx.classLessonLock.upsert({
      where: {
        classId_lessonNumber: { classId: "fixture-class", lessonNumber: 1 },
      },
      create: { classId: "fixture-class", lessonNumber: 1, isLocked: false },
      update: { isLocked: false },
    });
  });
}

async function run() {
  const command = process.argv[2];
  if (
    !["bootstrap", "upgrade-legacy", "seed", "reset", "verify"].includes(
      command,
    )
  )
    throw Error("Choose bootstrap, upgrade-legacy, seed, reset or verify.");
  const url = checkedTarget();
  const db = new PrismaClient({ datasourceUrl: url.href });
  try {
    const [identity] =
      await db.$queryRaw`SELECT current_database() AS db, current_user AS role,
      current_setting('amanah.environment',true) AS marker, inet_server_addr()::text AS address`;
    if (
      identity.db !== url.pathname.slice(1) ||
      identity.role !== url.username ||
      identity.marker !== "disposable" ||
      identity.address !== "127.0.0.1/32"
    )
      throw Error("Server identity does not match disposable contract.");
    if (command === "seed") return await seed(db);
    if (command === "reset") {
      prisma(["migrate", "reset", "--force", "--skip-generate", "--skip-seed"]);
    } else if (command !== "verify") {
      if (command === "upgrade-legacy") {
        const [history] =
          await db.$queryRaw`SELECT to_regclass('public._prisma_migrations') IS NOT NULL AS present`;
        if (!history.present) {
          if (!matches(legacy))
            throw Error(
              "Legacy schema differs from reviewed baseline. Stop for migration review.",
            );
          prisma(["migrate", "resolve", "--applied", baseline]);
        }
      }
      prisma(["migrate", "deploy"]);
    }
    if (!matches(schema))
      throw Error("Schema differs from the current application model.");
  } finally {
    await db.$disconnect();
  }
}

run()
  .then(() => console.log("Disposable database command succeeded."))
  .catch((error) => {
    // Connection and driver errors can include the URL. Only publish our own known messages.
    const safe = [
      "Set AMANAH",
      "Refused URL",
      "Choose ",
      "Server identity",
      "Prisma migrate",
      "Legacy schema",
      "Schema differs",
    ];
    console.error(
      safe.some((start) => error.message.startsWith(start))
        ? error.message
        : "Disposable database command failed. Verify the isolated target and local setup.",
    );
    process.exitCode = 1;
  });
