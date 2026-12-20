# Arquitectura

## Estructura

- `apps/web`: React 19, TypeScript, Vite, Tailwind 4 + CSS editorial, React Router, Motion, React Hook Form, Zod y TanStack Query.
- `apps/api`: Express 5, Prisma y PostgreSQL. Rutas públicas y privadas separadas mediante middleware.
- `packages/shared`: esquemas Zod compartidos y contenido inicial de los servicios.
- `apps/api/prisma`: esquema y migración SQL inicial versionada.
- `scripts/local.mjs`: experiencia local autocontenida con PostgreSQL real integrado. Secretos aleatorios ignorados por Git.
- `scripts/test-setup.ts`: PostgreSQL temporal para pruebas, separado de los datos del cliente.
- `scripts/seo.ts`: salida HTML semántica y metadatos por ruta a partir de contenido de DB.

## Flujo de datos

React Hook Form → Zod → multipart `/api/quotes` → comprobación de origen/rate limit → Zod backend → Sharp → disco privado + Prisma → confirmación con referencia. El panel consulta `/api/admin/quotes` con cookie de sesión y permite actualizar estados. Las imágenes privadas requieren sesión para su lectura.

TanStack Query centraliza caché, cargas y errores. `useData` encapsula lectura; `api` centraliza fetch y manejo de error. Tras una edición del panel se invalida la caché. React Router separa páginas públicas y privadas; la API decide la autorización, nunca el estado React.

La administración se carga de forma diferida. Los componentes `Photo`, `Reveal`, `Button`, `ServiceCards` y `ProjectCards` unifican presentación. `BeforeAfter` existe sin datos atribuidos: debe conectarse únicamente cuando se confirme un par real. El formulario y la administración son componentes interactivos; no se simula persistencia con localStorage.

## Modelo

AdminUser 1:N Session. Project 1:N ProjectImage, con borrado en cascada. Service almacena alcance como JSON y slug único. QuoteRequest guarda consentimiento/versionado y referencias de fotos privadas. SiteSettings es una fila `main` editable. Los registros semilla representan fotos suministradas; títulos descriptivos, sin inventar cliente, fechas ni ubicación.

## Seguridad aplicada

- bcrypt coste 12; contraseña mínima 14 caracteres al crear admin.
- Token de sesión criptográfico de 32 bytes, solo hash en DB, caducidad de 8 horas, revocación al salir.
- Cookie HttpOnly, SameSite Strict y Secure en producción.
- Orígenes exactos para escrituras (incluido login) y CORS restringido. Frontend/API deben funcionar bajo el mismo origen público a través de proxy.
- Helmet, límites de JSON/form-data, rate limit global, de login y de presupuestos; honeypot.
- Fotografías JPG/PNG/WebP, hasta 5 archivos, 5 MB por archivo y 25 MP al decodificar. Recodificación WebP con Sharp y metadatos EXIF retirados. Nombres UUID, sin confiar en nombre de usuario.
- Archivos de solicitudes privados; fotos de proyectos en `/media`. Caché privada desactivada en administración.
- Textos se muestran como texto React, sin HTML arbitrario ni `dangerouslySetInnerHTML`.
- Consultas mediante Prisma, sin concatenación SQL de entradas del usuario.

No es una auditoría de seguridad externa. Rate limiting reside en memoria por proceso: usar un almacén distribuido si se escala a varias instancias. Añadir cuotas totales de disco, limpieza de fotos públicas huérfanas y alertas. La política de retención se debe acordar antes de automatizar borrados. Actualmente la eliminación de una solicitud borra sus fotos; las fotos públicas de un proyecto eliminado no se limpian automáticamente para no romper reutilizaciones.

## SEO

`build:seo` exporta HTML estático legible por ruta, con contenido del catálogo y fichas de DB. El cliente React sustituye ese HTML al arrancar (no hay hidratación SSR). Es una estrategia de exportación semántica inicial: tras editar contenido se necesita reconstruir el export para actualizar el HTML indexable. La SPA sí muestra cambios de DB de inmediato. En esta entrega noindex/robots bloquean indexación intencionadamente. Con `PUBLIC_SITE_URL` genera canonical, Open Graph, sitemap y GeneralContractor sin NIF ni direcciones inventadas.

## Decisiones y extensiones

PostgreSQL integrado evita pedir Docker al enseñar el proyecto en Windows; producción utiliza PostgreSQL gestionado con la misma API Prisma. No se introduce un segundo motor ni una base simulada. El almacenamiento a disco hace la demo transportable; sustituirlo por un adaptador S3/R2 y URLs privadas firmadas al migrar a infraestructura sin volúmenes. SMTP se activa únicamente mediante configuración explícita. La estructura modular favorece extraer rutas en módulos de dominio cuando crezca el equipo; la API actual mantiene su registro compacto en `app.ts` y separa conexión, servidor, seed y administración de usuarios.
