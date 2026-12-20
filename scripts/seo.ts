import { readFile, mkdir, writeFile } from "node:fs/promises";
import { db, root } from "../apps/api/src/db";
import path from "node:path";
const dir = path.join(root, "apps/web/dist");
const template = await readFile(path.join(dir, "index.html"), "utf8");
const origin = process.env.PUBLIC_SITE_URL?.replace(/\/$/, "");
if (origin && !/^https:\/\/[a-z0-9.-]+$/i.test(origin))
  throw new Error("PUBLIC_SITE_URL debe ser un origen HTTPS sin ruta");
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const services = await db.service.findMany({ where: { active: true } });
const projects = await db.project.findMany({
  where: { published: true },
  include: { images: true },
});
const settings = await db.siteSettings.findUniqueOrThrow({
  where: { id: "main" },
});
const pages = [
  {
    url: "/",
    title: "Construcción y reformas en Madrid",
    description: settings.heroSubtitle,
    body: `<h1>${esc(settings.heroTitle)}</h1><p>${esc(settings.heroSubtitle)}</p>`,
  },
  {
    url: "/servicios",
    title: "Servicios de construcción y reformas en Madrid",
    description: "Servicios de Y3 en Madrid y Comunidad de Madrid.",
    body:
      "<h1>Servicios</h1>" +
      services
        .map(
          (s) =>
            `<article><h2><a href="/servicios/${s.slug}">${esc(s.title)}</a></h2><p>${esc(s.description)}</p></article>`,
        )
        .join(""),
  },
  ...services.map((s) => ({
    url: "/servicios/" + s.slug,
    title: s.title + " en Madrid",
    description: s.description,
    body: `<h1>${esc(s.title)} en Madrid</h1><p>${esc(s.description)}</p><ul>${(s.scope as string[]).map((x) => "<li>" + esc(x) + "</li>").join("")}</ul><p>${esc(s.benefit)}</p>`,
  })),
  {
    url: "/proyectos",
    title: "Trabajos reales de Y3",
    description:
      "Fotografías reales de construcción y albañilería facilitadas por Y3.",
    body:
      "<h1>Proyectos</h1>" +
      projects
        .map(
          (p) =>
            `<h2><a href="/proyectos/${p.id}">${esc(p.title)}</a></h2><p>${esc(p.description)}</p>`,
        )
        .join(""),
  },
  ...projects.map((p) => ({
    url: "/proyectos/" + p.id,
    title: p.title,
    description: p.description,
    body: `<h1>${esc(p.title)}</h1><p>${esc(p.description)}</p>`,
  })),
  {
    url: "/nosotros",
    title: "Sobre Y3 Construcciones Rifeño",
    description: "Construcción, reformas y mantenimiento en Madrid.",
    body: "<h1>Cerca de ti. A pie de obra.</h1><p>Escuchar, resolver y construir. Conoce nuestra forma de trabajar.</p>",
  },
  {
    url: "/contacto",
    title: "Solicitar presupuesto en Madrid",
    description: "Cuéntanos tu proyecto de construcción o reforma.",
    body: `<h1>Hablemos de tu proyecto</h1><a href="tel:+34${settings.phone.replace(/\s/g, "")}">${esc(settings.phone)}</a>`,
  },
  {
    url: "/privacidad",
    title: "Privacidad",
    description: "Información sobre tratamiento de solicitudes.",
    body: `<h1>Privacidad</h1><p>${esc(settings.privacyText)}</p>`,
  },
  {
    url: "/aviso-legal",
    title: "Aviso legal",
    description: "Información corporativa y legal.",
    body: `<h1>Aviso legal</h1><p>${esc(settings.legalText)}</p>`,
  },
];
for (const page of pages) {
  const head = `<title>${esc(page.title)} | Y3 Construcciones Rifeño</title><meta name="description" content="${esc(page.description)}"/>${origin ? `<link rel="canonical" href="${origin + page.url}"/><meta property="og:url" content="${origin + page.url}"/>` : ""}<meta property="og:title" content="${esc(page.title)}"/><meta property="og:description" content="${esc(page.description)}"/><meta property="og:type" content="website"/>${origin ? `<meta property="og:image" content="${origin}/images/hero-1280.webp"/>` : ""}`;
  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace(/<meta name="description"[^>]*>/, "")
    .replace("</head>", head + "</head>")
    .replace(
      '<div id="root"></div>',
      `<div id="root"><main class="wrap page-intro">${page.body}<p><a href="/contacto">Solicitar presupuesto</a></p><nav><a href="/">Inicio</a> · <a href="/servicios">Servicios</a> · <a href="/proyectos">Proyectos</a></nav><noscript>Activa JavaScript para utilizar el formulario y la galería interactiva.</noscript></main></div>`,
    );
  const target = path.join(dir, page.url === "/" ? "" : page.url);
  await mkdir(target, { recursive: true });
  await writeFile(path.join(target, "index.html"), html);
}
// Indexing remains disabled until an explicit production release, even with a domain configured.
await writeFile(path.join(dir, "robots.txt"), "User-agent: *\nDisallow: /\n");
if (origin) {
  await writeFile(
    path.join(dir, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => `<url><loc>${origin + p.url}</loc></url>`).join("")}</urlset>`,
  );
  const json = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    name: "Y3 Construcciones Rifeño, S.L.",
    url: origin,
    telephone: "+34" + settings.phone.replace(/\s/g, ""),
    areaServed: "Comunidad de Madrid",
  };
  for (const p of pages) {
    const target = path.join(dir, p.url === "/" ? "" : p.url, "index.html");
    const html = await readFile(target, "utf8");
    await writeFile(
      target,
      html.replace(
        "</head>",
        `<script type="application/ld+json">${JSON.stringify(json).replace(/</g, "\\u003c")}</script></head>`,
      ),
    );
  }
}
console.log(
  `Generadas ${pages.length} páginas HTML semánticas. Indexación desactivada para presentación local.`,
);
await db.$disconnect();
