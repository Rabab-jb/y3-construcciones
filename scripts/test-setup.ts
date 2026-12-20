import EmbeddedPostgres from "embedded-postgres";
import { randomBytes } from "node:crypto";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { afterAll } from "vitest";
const password = randomBytes(18).toString("hex");
const dir = await mkdtemp(path.join(tmpdir(), "y3-test-"));
process.env.DATABASE_URL = `postgresql://y3test:${password}@127.0.0.1:54330/y3test`;
process.env.ADMIN_EMAIL = "test@example.invalid";
process.env.ADMIN_PASSWORD = randomBytes(20).toString("hex");
process.env.ALLOWED_ORIGINS = "http://localhost:5173";
process.env.UPLOAD_DIR = path.join(dir, "uploads");
process.env.MAIL_ENABLED = "false";
const pg = new EmbeddedPostgres({
  databaseDir: path.join(dir, "db"),
  user: "y3test",
  password,
  port: 54330,
  persistent: false,
  authMethod: "scram-sha-256",
  postgresFlags: ["-h", "127.0.0.1", "-c", "unix_socket_directories="],
  onLog: () => {},
  onError: () => {},
});
await pg.initialise();
await pg.start();
await pg.createDatabase("y3test");
function run(args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const p = spawn(process.execPath, args, {
      env: process.env,
      stdio: ["ignore", "ignore", "pipe"],
    });
    let stderr = "";
    p.stderr.on("data", (d) => (stderr += d));
    p.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(stderr)),
    );
  });
}
await run([
  "node_modules/prisma/build/index.js",
  "migrate",
  "deploy",
  "--schema",
  "apps/api/prisma/schema.prisma",
]);
await run(["--import", "tsx", "apps/api/src/seed.ts"]);
await run(["--import", "tsx", "apps/api/src/create-admin.ts"]);
afterAll(async () => {
  await pg.stop();
});
