import { db } from "./db";
import bcrypt from "bcryptjs";
const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 14)
  throw new Error(
    "Configura ADMIN_EMAIL y ADMIN_PASSWORD (mínimo 14 caracteres) en el entorno.",
  );
await db.adminUser.upsert({
  where: { email: email.toLowerCase() },
  update: { passwordHash: await bcrypt.hash(password, 12) },
  create: {
    email: email.toLowerCase(),
    passwordHash: await bcrypt.hash(password, 12),
  },
});
await db.$disconnect();
console.log("Administrador creado/actualizado.");
