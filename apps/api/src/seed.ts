import { db } from "./db";
import { serviceSeeds } from "../../../packages/shared/src/index";
for (const s of serviceSeeds)
  await db.service.upsert({ where: { slug: s.slug }, update: {}, create: s });
await db.siteSettings.upsert({
  where: { id: "main" },
  update: {},
  create: {
    id: "main",
    phone: "641 993 307",
    whatsapp: "34641993307",
    email: "",
    heroTitle: "Construimos espacios. Transformamos vidas.",
    heroSubtitle:
      "Construcción y reformas integrales en Madrid. Compromiso, calidad y atención al detalle en cada proyecto.",
    privacyText:
      "BORRADOR PARA PRESENTACIÓN LOCAL. Responsable: Y3 Construcciones Rifeño, S.L. Pendientes de validar NIF, domicilio y canal para ejercer derechos. Finalidad: gestionar tu consulta y preparar un presupuesto. Antes de publicar deben validarse la base jurídica, destinatarios, proveedores, conservación y derechos. No introduzcas datos personales reales durante la demostración.",
    legalText:
      "BORRADOR NO REVISADO LEGALMENTE. Titular: Y3 Construcciones Rifeño, S.L. NIF, domicilio social, datos registrales y correo corporativo pendientes de confirmación. Esta versión es para presentación local y no debe publicarse hasta completar estos datos.",
  },
});
const projects = [
  [
    "pavimento",
    "Pavimentación y drenaje exterior",
    "Pavimentos",
    "Colocación de pavimento junto a canal de drenaje. Fotografía facilitada por la empresa.",
    "Acabados",
    ["pavimento", "drenaje"],
  ],
  [
    "albanileria",
    "Albañilería en obra",
    "Albañilería",
    "Ejecución de fábrica de ladrillo por el equipo de Y3. Fotografía real del trabajo en curso.",
    "En ejecución",
    ["albanileria"],
  ],
  [
    "cimentacion",
    "Preparación de cimentación",
    "Construcción",
    "Armaduras y trabajos de cimentación. Documentación fotográfica facilitada por la empresa.",
    "Fase de obra",
    ["cimentacion", "equipo"],
  ],
  [
    "fachada",
    "Trabajos en cerramiento exterior",
    "Exteriores",
    "Intervención de un operario de Y3 en un cerramiento exterior.",
    "En ejecución",
    ["fachada"],
  ],
];
for (const [id, title, category, description, status, images] of projects)
  await db.project.upsert({
    where: { id: id as string },
    update: {},
    create: {
      id: id as string,
      title: title as string,
      category: category as string,
      description: description as string,
      status: status as string,
      published: true,
      order: projects.indexOf(projects.find((p) => p[0] === id)!),
      images: {
        create: (images as string[]).map((n) => ({
          url: `/images/${n}-1280.webp`,
          alt: title as string,
        })),
      },
    },
  });
await db.$disconnect();
console.log("Contenido inicial cargado. No se han creado credenciales.");
