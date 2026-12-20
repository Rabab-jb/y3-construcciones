import express, {
  type RequestHandler,
  type ErrorRequestHandler,
} from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import multer from "multer";
import sharp from "sharp";
import bcrypt from "bcryptjs";
import { randomBytes, createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { z } from "zod";
import { db, root } from "./db";
import {
  quoteSchema,
  serviceSchema,
  projectSchema,
  settingsSchema,
} from "../../../packages/shared/src/index";
const app = express();
const production = process.env.NODE_ENV === "production";
const origins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173").split(
  ",",
);
const storage = path.resolve(root, process.env.UPLOAD_DIR || ".data/uploads");
await mkdir(path.join(storage, "public"), { recursive: true });
await mkdir(path.join(storage, "private"), { recursive: true });
app.disable("x-powered-by");
if (process.env.TRUST_PROXY === "1") app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({ origin: origins, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(
  "/api",
  rateLimit({
    windowMs: 60000,
    limit: 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  }),
);
app.use("/api", (req, res, next) => {
  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    !origins.includes(req.headers.origin || "")
  ) {
    res.status(403).json({ error: "Origen no autorizado" });
    return;
  }
  next();
});
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const token = (req: express.Request) =>
  req.headers.cookie
    ?.split(";")
    .map((x) => x.trim())
    .find((x) => x.startsWith("y3_session="))
    ?.slice(11) || "";
const auth: RequestHandler = async (req, res, next) => {
  const s = await db.session.findUnique({
    where: { id: hash(token(req)) },
    include: { user: true },
  });
  if (!s || s.expiresAt < new Date() || s.user.role !== "ADMIN") {
    res.status(401).json({ error: "Inicia sesión para continuar" });
    return;
  }
  next();
};
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 5, fields: 15, fieldSize: 10000 },
  fileFilter: (_req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      cb(new Error("INVALID_IMAGE"));
      return;
    }
    cb(null, true);
  },
});
async function savePhotos(
  files: Express.Multer.File[],
  visibility: "public" | "private",
) {
  const saved: string[] = [];
  try {
    for (const f of files) {
      const buffer = await sharp(f.buffer, { limitInputPixels: 25000000 })
        .rotate()
        .resize({
          width: 1600,
          height: 1600,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 82 })
        .toBuffer();
      const name = randomUUID() + ".webp";
      await writeFile(path.join(storage, visibility, name), buffer);
      saved.push(name);
    }
    return saved;
  } catch (error) {
    await Promise.all(
      saved.map((n) =>
        unlink(path.join(storage, visibility, n)).catch(() => {}),
      ),
    );
    throw new Error("INVALID_IMAGE", { cause: error });
  }
}
app.get("/api/health", async (_req, res) => {
  await db.$queryRaw`SELECT 1`;
  res.json({ status: "ok", mode: production ? "production" : "local" });
});
app.get("/api/services", async (_req, res) =>
  res.json(await db.service.findMany({ where: { active: true } })),
);
app.get("/api/projects", async (_req, res) =>
  res.json(
    await db.project.findMany({
      where: { published: true },
      include: { images: true },
      orderBy: { order: "asc" },
    }),
  ),
);
app.get("/api/settings", async (_req, res) =>
  res.json(await db.siteSettings.findUnique({ where: { id: "main" } })),
);
app.post(
  "/api/quotes",
  rateLimit({ windowMs: 15 * 60000, limit: 6 }),
  upload.array("photos", 5),
  async (req, res) => {
    const data = quoteSchema.parse({
      ...req.body,
      privacy: req.body.privacy === "true",
    });
    const files = (req.files || []) as Express.Multer.File[];
    const photos = await savePhotos(files, "private");
    let quote;
    try {
      quote = await db.quoteRequest.create({
        data: { ...data, website: undefined, photos } as any,
      });
    } catch (e) {
      await Promise.all(
        photos.map((n) =>
          unlink(path.join(storage, "private", n)).catch(() => {}),
        ),
      );
      throw e;
    }
    // Notifications are opt-in and never include the submitted personal details.
    if (
      process.env.MAIL_ENABLED === "true" &&
      process.env.SMTP_HOST &&
      process.env.NOTIFY_EMAIL
    ) {
      try {
        await nodemailer
          .createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: process.env.SMTP_PORT === "465",
            auth: {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASSWORD,
            },
          })
          .sendMail({
            from: process.env.MAIL_FROM,
            to: process.env.NOTIFY_EMAIL,
            subject: "Nueva solicitud Y3",
            text: `Nueva solicitud ${quote.id}. Consulta el panel privado.`,
          });
      } catch {
        console.error("Notification failed; quote remains saved.");
      }
    }
    res
      .status(201)
      .json({ id: quote.id, message: "Solicitud guardada correctamente" });
  },
);
app.post(
  "/api/auth/login",
  rateLimit({ windowMs: 15 * 60000, limit: 5 }),
  async (req, res) => {
    const { email, password } = z
      .object({ email: z.email(), password: z.string().min(1).max(200) })
      .parse(req.body);
    const user = await db.adminUser.findUnique({
      where: { email: email.toLowerCase() },
    });
    const valid = await bcrypt.compare(
      password,
      user?.passwordHash ||
        "$2b$12$x8UPWOVFmP7HtKGnyH1bPu.xvQxK0dxHSABlQkDksUc0aswPBmSI6",
    );
    if (!user || !valid) {
      res.status(401).json({ error: "Credenciales incorrectas" });
      return;
    }
    const raw = randomBytes(32).toString("hex");
    await db.session.create({
      data: {
        id: hash(raw),
        userId: user.id,
        expiresAt: new Date(Date.now() + 8 * 3600000),
      },
    });
    res.cookie("y3_session", raw, {
      httpOnly: true,
      sameSite: "strict",
      secure: production,
      maxAge: 8 * 3600000,
      path: "/",
    });
    res.json({ ok: true });
  },
);
app.get("/api/auth/me", auth, (_req, res) => res.json({ role: "ADMIN" }));
app.post("/api/auth/logout", auth, async (req, res) => {
  await db.session.deleteMany({ where: { id: hash(token(req)) } });
  res.clearCookie("y3_session", { path: "/" });
  res.json({ ok: true });
});
app.use(
  "/api/admin",
  (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  },
  auth,
);
app.get("/api/admin/services", async (_req, res) =>
  res.json(await db.service.findMany()),
);
app.post("/api/admin/services", async (req, res) =>
  res
    .status(201)
    .json(await db.service.create({ data: serviceSchema.parse(req.body) })),
);
app.put("/api/admin/services/:id", async (req, res) =>
  res.json(
    await db.service.update({
      where: { id: String(req.params.id) },
      data: serviceSchema.parse(req.body),
    }),
  ),
);
app.delete("/api/admin/services/:id", async (req, res) => {
  await db.service.delete({ where: { id: String(req.params.id) } });
  res.json({ ok: true });
});
app.get("/api/admin/projects", async (_req, res) =>
  res.json(
    await db.project.findMany({
      include: { images: true },
      orderBy: { order: "asc" },
    }),
  ),
);
app.post("/api/admin/projects", async (req, res) => {
  const { images, ...data } = projectSchema.parse(req.body);
  res
    .status(201)
    .json(
      await db.project.create({
        data: { ...data, images: { create: images } },
        include: { images: true },
      }),
    );
});
app.put("/api/admin/projects/:id", async (req, res) => {
  const { images, ...data } = projectSchema.parse(req.body);
  res.json(
    await db.project.update({
      where: { id: String(req.params.id) },
      data: { ...data, images: { deleteMany: {}, create: images } },
      include: { images: true },
    }),
  );
});
app.delete("/api/admin/projects/:id", async (req, res) => {
  await db.project.delete({ where: { id: String(req.params.id) } });
  res.json({ ok: true });
});
app.post("/api/admin/uploads", upload.array("photos", 5), async (req, res) => {
  const files = await savePhotos(
    (req.files || []) as Express.Multer.File[],
    "public",
  );
  res
    .status(201)
    .json(
      files.map((n) => ({
        url: "/media/" + n,
        alt: "Fotografía del proyecto",
      })),
    );
});
app.get("/api/admin/quotes", async (req, res) =>
  res.json(
    await db.quoteRequest.findMany({
      where:
        typeof req.query.status === "string"
          ? { status: req.query.status }
          : {},
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
  ),
);
app.patch("/api/admin/quotes/:id", async (req, res) => {
  const data = z
    .object({ status: z.enum(["PENDIENTE", "CONTACTADA", "CERRADA"]) })
    .parse(req.body);
  res.json(
    await db.quoteRequest.update({
      where: { id: String(req.params.id) },
      data,
    }),
  );
});
app.delete("/api/admin/quotes/:id", async (req, res) => {
  const q = await db.quoteRequest.delete({
    where: { id: String(req.params.id) },
  });
  await Promise.all(
    (q.photos as string[]).map((n) =>
      unlink(path.join(storage, "private", path.basename(n))).catch(() => {}),
    ),
  );
  res.json({ ok: true });
});
app.get("/api/admin/photos/:name", async (req, res) => {
  const name = String(req.params.name);
  if (!/^[a-f0-9-]+\.webp$/.test(name)) {
    res.sendStatus(400);
    return;
  }
  res.set("Cache-Control", "private, no-store");
  res.sendFile(path.join(storage, "private", name));
});
app.put("/api/admin/settings", async (req, res) =>
  res.json(
    await db.siteSettings.update({
      where: { id: "main" },
      data: settingsSchema.parse(req.body),
    }),
  ),
);
app.use(
  "/media",
  express.static(path.join(storage, "public"), {
    maxAge: "1d",
    dotfiles: "deny",
  }),
);
app.use("/api", (_req, res) =>
  res.status(404).json({ error: "Ruta no encontrada" }),
);
const errors: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error.message === "INVALID_IMAGE") {
    res
      .status(400)
      .json({
        error:
          "Fotografía no válida. Utiliza JPG, PNG o WebP (máximo 25 megapíxeles).",
      });
    return;
  }
  if (error instanceof z.ZodError) {
    res
      .status(400)
      .json({
        error: "Revisa los campos del formulario",
        details: error.flatten(),
      });
    return;
  }
  if (error instanceof multer.MulterError) {
    res.status(400).json({ error: "Máximo 5 fotos de 5 MB cada una" });
    return;
  }
  console.error(error.message);
  res
    .status(500)
    .json({
      error: "No se ha podido completar la operación. Inténtalo de nuevo.",
    });
};
app.use(errors);
export { app };
