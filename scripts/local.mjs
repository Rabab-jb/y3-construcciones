import EmbeddedPostgres from "embedded-postgres";
import { existsSync, writeFileSync, mkdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
if (process.env.NODE_ENV === "production")
  throw new Error("El arranque local no es para producción.");
mkdirSync(".data", { recursive: true });
if (!existsSync(".env")) {
  const dbPassword = randomBytes(24).toString("hex");
  const password = randomBytes(18).toString("base64url");
  writeFileSync(
    ".env",
    `DATABASE_URL=postgresql://y3:${dbPassword}@127.0.0.1:54329/y3\nLOCAL_DB_PASSWORD=${dbPassword}\nADMIN_EMAIL=admin@y3.local\nADMIN_PASSWORD=${password}\nALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173\nMAIL_ENABLED=false\n`,
    { mode: 0o600 },
  );
  console.log(
    "Configuración local creada. Las credenciales privadas están en .env.",
  );
}
dotenv.config({ quiet: true });
const portIndex = process.argv.indexOf("--port");
const previewPort = portIndex >= 0 ? Number(process.argv[portIndex + 1]) : 5173;
if (!Number.isInteger(previewPort) || previewPort < 1024 || previewPort > 65535)
  throw new Error("Puerto inválido");
process.env.ALLOWED_ORIGINS = [
  process.env.ALLOWED_ORIGINS,
  `http://localhost:${previewPort}`,
  `http://127.0.0.1:${previewPort}`,
]
  .filter(Boolean)
  .join(",");
if (!process.env.LOCAL_DB_PASSWORD)
  throw new Error(
    "Para una base externa usa npm run dev:external. Para el modo local no copies .env.example: el script crea .env automáticamente.",
  );
const pg = new EmbeddedPostgres({
  databaseDir: path.join(root, ".data/postgres"),
  user: "y3",
  password: process.env.LOCAL_DB_PASSWORD,
  port: 54329,
  persistent: true,
  authMethod: "scram-sha-256",
  postgresFlags: ["-h", "127.0.0.1", "-c", "unix_socket_directories="],
  onLog: (line) => {
    if (/FATAL|ERROR/.test(line)) console.error(line);
  },
  onError: (e) => console.error(e),
});
const fresh = !existsSync(".data/postgres/PG_VERSION");
if (fresh) await pg.initialise();
await pg.start();
const dbClient = pg.getPgClient();
await dbClient.connect();
const existing = await dbClient.query(
  "SELECT 1 FROM pg_database WHERE datname='y3'",
);
await dbClient.end();
if (!existing.rowCount) await pg.createDatabase("y3");
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
function run(args) {
  return new Promise((resolve, reject) => {
    const c = spawn(npm, args, {
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    c.on("exit", (code) =>
      code === 0 ? resolve() : reject(new Error("Falló npm " + args.join(" "))),
    );
  });
}
let child;
let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  child?.kill("SIGTERM");
  await pg.stop();
  process.exit();
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
try {
  await run(["run", "db:generate"]);
  await run(["run", "db:migrate"]);
  await run(["run", "db:seed"]);
  if (!existsSync(".data/admin-created")) {
    await run(["run", "admin:create"]);
    writeFileSync(".data/admin-created", "Created");
  }
  console.log(
    "Y3 local: http://localhost:5173 | Admin: /admin | Credenciales: .env",
  );
  // Invoke the Node CLI directly: a Windows shell would split each command argument.
  child = spawn(
    process.execPath,
    [
      path.join(root, "node_modules/concurrently/dist/bin/concurrently.js"),
      "-k",
      "npm run dev -w @y3/api",
      "npm run dev -w @y3/web -- " + process.argv.slice(2).join(" "),
    ],
    { stdio: "inherit", shell: false },
  );
  child.on("error", async (error) => {
    console.error("No se han podido iniciar los servidores:", error.message);
    await stop();
  });
  child.on("exit", stop);
} catch (e) {
  await pg.stop();
  throw e;
}
