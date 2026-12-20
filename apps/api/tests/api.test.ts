import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import sharp from "sharp";
import { app } from "../src/app";
import { db } from "../src/db";
import { quoteSchema } from "../../../packages/shared/src/index";
const origin = "http://localhost:5173";
const agent = request.agent(app);
const fixture = {
  name: "Prueba automatizada",
  phone: "600000000",
  email: "prueba@example.invalid",
  service: "Reformas integrales",
  municipality: "Madrid",
  description: "Solicitud ficticia para verificar el flujo de presupuestos.",
  privacy: true,
};
let quoteId = "";
let projectId = "";
afterAll(async () => {
  if (quoteId) await db.quoteRequest.deleteMany({ where: { id: quoteId } });
  if (projectId) await db.project.deleteMany({ where: { id: projectId } });
  await db.$disconnect();
});
describe.sequential("API con PostgreSQL local", () => {
  it("publica nueve servicios y proyectos reales", async () => {
    const res = await request(app).get("/api/services");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(9);
    const projects = await request(app).get("/api/projects");
    expect(projects.body.length).toBeGreaterThan(0);
    expect(projects.body.every((p: any) => p.published)).toBe(true);
  });
  it("rechaza solicitudes sin consentimiento y spam", () => {
    expect(quoteSchema.safeParse({ ...fixture, privacy: false }).success).toBe(
      false,
    );
    expect(quoteSchema.safeParse({ ...fixture, website: "spam" }).success).toBe(
      false,
    );
  });
  it("bloquea origen no permitido", async () => {
    expect(
      (
        await request(app)
          .post("/api/quotes")
          .set("Origin", "https://example.invalid")
          .send(fixture)
      ).status,
    ).toBe(403);
  });
  it("protege administración y archivos privados", async () => {
    expect((await request(app).get("/api/admin/quotes")).status).toBe(401);
    expect(
      (await request(app).get("/api/admin/photos/anything.webp")).status,
    ).toBe(401);
  });
  it("valida también en backend", async () => {
    const r = await request(app)
      .post("/api/quotes")
      .set("Origin", origin)
      .field("name", "A")
      .field("privacy", "false");
    expect(r.status).toBe(400);
  });
  it("guarda solicitud con fotografía recodificada", async () => {
    const photo = await sharp({
      create: { width: 20, height: 20, channels: 3, background: "#c59a45" },
    })
      .png()
      .toBuffer();
    let q = request(app).post("/api/quotes").set("Origin", origin);
    for (const [k, v] of Object.entries(fixture)) q = q.field(k, String(v));
    const r = await q.attach("photos", photo, "test.png");
    expect(r.status).toBe(201);
    quoteId = r.body.id;
    const saved = await db.quoteRequest.findUniqueOrThrow({
      where: { id: quoteId },
    });
    expect(saved.name).toBe(fixture.name);
    expect(saved.photos).toHaveLength(1);
  });
  it("rechaza contraseña incorrecta", async () => {
    const r = await agent
      .post("/api/auth/login")
      .set("Origin", origin)
      .send({ email: process.env.ADMIN_EMAIL, password: "incorrecta" });
    expect(r.status).toBe(401);
  });
  it("autentica mediante cookie HttpOnly y consulta solicitudes", async () => {
    const r = await agent
      .post("/api/auth/login")
      .set("Origin", origin)
      .send({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      });
    expect(r.status).toBe(200);
    expect(String(r.headers["set-cookie"])).toContain("HttpOnly");
    expect(String(r.headers["set-cookie"])).toContain("SameSite=Strict");
    const list = await agent.get("/api/admin/quotes");
    expect(list.body.some((q: any) => q.id === quoteId)).toBe(true);
  });
  it("modifica el estado y elimina solicitud y fotos", async () => {
    const r = await agent
      .patch("/api/admin/quotes/" + quoteId)
      .set("Origin", origin)
      .send({ status: "CONTACTADA" });
    expect(r.body.status).toBe("CONTACTADA");
    expect(
      (await agent.delete("/api/admin/quotes/" + quoteId).set("Origin", origin))
        .status,
    ).toBe(200);
    expect(
      await db.quoteRequest.findUnique({ where: { id: quoteId } }),
    ).toBeNull();
    quoteId = "";
  });
  it("crea, publica, edita y elimina un proyecto", async () => {
    const payload = {
      title: "Proyecto de prueba",
      description: "Datos ficticios de prueba automatizada.",
      category: "Otros trabajos",
      status: "Prueba",
      location: "",
      published: false,
      order: 999,
      images: [{ url: "/images/fachada-1280.webp", alt: "Foto de prueba" }],
    };
    const r = await agent
      .post("/api/admin/projects")
      .set("Origin", origin)
      .send(payload);
    expect(r.status).toBe(201);
    projectId = r.body.id;
    expect(
      (await request(app).get("/api/projects")).body.some(
        (p: any) => p.id === projectId,
      ),
    ).toBe(false);
    const edit = await agent
      .put("/api/admin/projects/" + projectId)
      .set("Origin", origin)
      .send({ ...payload, published: true });
    expect(edit.body.published).toBe(true);
    expect(
      (
        await agent
          .delete("/api/admin/projects/" + projectId)
          .set("Origin", origin)
      ).status,
    ).toBe(200);
    projectId = "";
  });
  it("cierra la sesión y revoca acceso", async () => {
    expect(
      (await agent.post("/api/auth/logout").set("Origin", origin)).status,
    ).toBe(200);
    expect((await agent.get("/api/auth/me")).status).toBe(401);
  });
});
