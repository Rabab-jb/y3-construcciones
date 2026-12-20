import { z } from "zod";
export const categories = [
  "Construcción",
  "Reformas",
  "Albañilería",
  "Pavimentos",
  "Exteriores",
  "Otros trabajos",
] as const;
export const quoteSchema = z.object({
  name: z.string().trim().min(2, "Indica tu nombre").max(100),
  phone: z.string().regex(/^[+\d\s()-]{9,20}$/, "Indica un teléfono válido"),
  email: z.email("Indica un correo válido").max(200),
  service: z.string().min(2).max(100),
  municipality: z.string().trim().min(2, "Indica el municipio").max(100),
  description: z
    .string()
    .trim()
    .min(20, "Cuéntanos un poco más (mínimo 20 caracteres)")
    .max(5000),
  privacy: z.literal(true, { error: "Debes aceptar la privacidad" }),
  website: z.string().max(0).optional(),
});
export type QuoteInput = z.infer<typeof quoteSchema>;
export const serviceSchema = z.object({
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .max(80),
  title: z.string().min(3).max(140),
  description: z.string().min(20).max(5000),
  scope: z.array(z.string().max(300)).max(20),
  benefit: z.string().max(1000),
  image: z.string().regex(/^\/(images|media)\/[a-zA-Z0-9._-]+$/),
  illustrative: z.boolean(),
  active: z.boolean(),
});
export const projectSchema = z.object({
  title: z.string().min(3).max(140),
  description: z.string().min(10).max(4000),
  category: z.enum(categories),
  status: z.string().max(100),
  location: z.string().max(100).default(""),
  published: z.boolean(),
  order: z.number().int().min(0).max(999),
  images: z
    .array(
      z.object({
        url: z.string().regex(/^\/(images|media)\/[a-zA-Z0-9._-]+$/),
        alt: z.string().min(3).max(200),
      }),
    )
    .min(1)
    .max(15),
});
export const settingsSchema = z.object({
  phone: z.string().regex(/^[+\d\s]{9,20}$/),
  whatsapp: z.string().regex(/^\d{9,15}$/),
  email: z.union([z.email(), z.literal("")]),
  heroTitle: z.string().min(10).max(160),
  heroSubtitle: z.string().min(10).max(400),
  privacyText: z.string().max(12000),
  legalText: z.string().max(12000),
});
export const serviceSeeds = [
  [
    "reformas-integrales",
    "Reformas integrales",
    "Una nueva forma de vivir tu casa. Estudiamos la distribución, los acabados y las necesidades de cada estancia para organizar una reforma coherente de principio a fin.",
    [
      "Redistribución interior",
      "Renovación de revestimientos",
      "Coordinación de los trabajos",
    ],
    "Un espacio adaptado a tu día a día, con decisiones claras antes de comenzar.",
    "hero",
    true,
  ],
  [
    "construccion-obra-nueva",
    "Construcción y obra nueva",
    "De la preparación del terreno a los cerramientos, ejecutamos trabajos de construcción según el proyecto técnico y las necesidades de la obra.",
    [
      "Preparación de obra",
      "Cimentaciones y cerramientos",
      "Coordinación con dirección técnica",
    ],
    "Una ejecución organizada sobre las especificaciones del proyecto.",
    "cimentacion",
    false,
  ],
  [
    "cocinas-banos",
    "Cocinas y baños",
    "Espacios que se usan todos los días merecen soluciones prácticas. Renovamos revestimientos y distribución para aprovechar mejor la luz, el almacenaje y la circulación.",
    [
      "Alicatados y pavimentos",
      "Preparación para mobiliario",
      "Renovación de acabados",
    ],
    "Materiales y distribuciones pensados para facilitar el uso y el mantenimiento.",
    "cocina",
    true,
  ],
  [
    "solados-alicatados",
    "Solados y alicatados",
    "La calidad también se aprecia en las juntas y los encuentros. Preparamos las superficies y colocamos pavimentos y revestimientos atendiendo al soporte y al uso previsto.",
    [
      "Preparación del soporte",
      "Colocación de cerámica",
      "Rejuntado y remates",
    ],
    "Superficies bien resueltas, con continuidad y cuidado en cada encuentro.",
    "pavimento",
    false,
  ],
  [
    "albanileria-estructuras",
    "Albañilería y estructuras",
    "Trabajos de albañilería para dar forma a cada proyecto: fábricas de ladrillo, tabiques y elementos constructivos, conforme a la documentación técnica cuando resulte necesaria.",
    ["Tabiquería y fábricas", "Cerramientos", "Trabajos conforme a proyecto"],
    "Soluciones constructivas ajustadas al espacio y al alcance acordado.",
    "albanileria",
    false,
  ],
  [
    "mantenimiento",
    "Mantenimiento",
    "Atendemos reparaciones y actuaciones de conservación en viviendas y espacios comunes. Revisamos el problema y definimos una intervención proporcionada.",
    [
      "Reparaciones de albañilería",
      "Conservación de acabados",
      "Intervenciones puntuales",
    ],
    "Cuidar lo existente para mantener los espacios en buen estado.",
    "drenaje",
    false,
  ],
  [
    "pintura-pladur",
    "Pintura y pladur",
    "Renovamos interiores mediante preparación de paramentos, pintura y sistemas de placa de yeso. Elegimos la solución según el acabado y las necesidades del espacio.",
    ["Preparación de paredes", "Pintura interior", "Tabiques y falsos techos"],
    "Interiores más cuidados y posibilidades de distribución flexibles.",
    "hero",
    true,
  ],
  [
    "fachadas-exteriores",
    "Fachadas y exteriores",
    "Trabajos en cerramientos y zonas exteriores con atención a los encuentros, los soportes y la exposición de los materiales. Cada actuación requiere una valoración previa.",
    [
      "Revestimientos exteriores",
      "Albañilería de cerramiento",
      "Pavimentación exterior",
    ],
    "Una intervención adaptada al estado del inmueble y al entorno.",
    "fachada",
    false,
  ],
  [
    "electricidad-fontaneria",
    "Electricidad y fontanería",
    "Estudiamos las necesidades de las instalaciones dentro de la reforma. Los trabajos que requieran habilitación se condicionan a la intervención de profesionales autorizados y a su confirmación previa.",
    [
      "Estudio de necesidades",
      "Coordinación de instalaciones",
      "Definición del alcance con profesionales habilitados",
    ],
    "Planificar las instalaciones antes de cerrar paredes y acabados.",
    "cocina",
    true,
  ],
].map(([slug, title, description, scope, benefit, image, illustrative]) => ({
  slug,
  title,
  description,
  scope,
  benefit,
  image: `/images/${image}-1280.webp`,
  illustrative,
  active: true,
})) as z.infer<typeof serviceSchema>[];
