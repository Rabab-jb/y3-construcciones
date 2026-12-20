# Despliegue futuro (no ejecutado)

## Comparación práctica

Revisión de documentación oficial: 7 noviembre 2026. Los importes son referencias, no un presupuesto contratado; verificar condiciones, impuestos, región y consumo antes de comprar.

| Opción          | Coste/limitación                                                                                              | Aplicación a Y3                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Vercel frontend | Hobby gratuito restringido a uso personal no comercial; usar plan comercial adecuado                          | Frontend estático, con proxy mismo origen hacia API                          |
| Render          | Static hosting y pruebas gratis; PostgreSQL gratuito caduca a los 30 días; servicios gratuitos tienen límites | Backend/DB de pago y volumen persistente para operación estable              |
| Railway         | Hobby desde 5 USD/mes con crédito de uso; Pro desde 20 USD/mes; excedentes por recursos                       | API, PostgreSQL y volumen en un proveedor; confirmar plan comercial adecuado |
| Fotos           | Disco persistente implica coste y copias; S3/R2 requiere adaptador adicional                                  | Esta entrega usa disco; no simula almacenamiento cloud                       |

Fuentes: https://vercel.com/docs/plans/hobby · https://render.com/docs/free · https://render.com/pricing · https://docs.railway.com/pricing/plans

Para esta fase: **local, coste de hosting cero**. Para producción propongo Node/Express + PostgreSQL gestionado + volumen persistente, detrás de un único dominio HTTPS. Puede servirse todo con proxy Nginx/Caddy o un frontend separado que reescriba `/api` y `/media` al backend. Evitar un disco efímero: perdería archivos al redesplegar.

## Preparar un PostgreSQL externo

1. Crear DB con usuario restringido y conexión TLS conforme a su proveedor.
2. Copiar `.env.example` a `.env` solo para configuración externa. Establecer DATABASE_URL, ALLOWED_ORIGINS, HOST, PORT y UPLOAD_DIR.
3. `npm ci`, `npm run db:generate`, `npm run db:migrate`, `npm run db:seed`.
4. Crear ADMIN_EMAIL/ADMIN_PASSWORD privada (mínimo 14 caracteres) y ejecutar `npm run admin:create`. Retirar la contraseña en texto del entorno tras provisionar producción.
5. Para desarrollo: `npm run dev:external`. No usar el lanzador de PostgreSQL integrado en producción.

## Build y servidor

`npm run build` produce `apps/web/dist`; API arranca con `npm run start -w @y3/api` (Node + tsx, se deben instalar también las herramientas necesarias de ejecución). `HOST=0.0.0.0` cuando el proveedor lo requiera; por defecto solo localhost.

Para exportación semántica: configura PUBLIC_SITE_URL con el dominio confirmado y ejecuta `npm run build:seo` con acceso a la DB. Regenera tras cambios de catálogo. Incluye sitemap, canonical, Open Graph y Schema.org. Las páginas estáticas por ruta deben tener prioridad sobre el fallback SPA. Las rutas restantes deben resolver a index.html. `/api/*` y `/media/*` se envían a Express.

La indexación está desactivada intencionadamente en index.html y scripts/seo.ts. Solo después de validar textos y autorizar publicación: retirar noindex, cambiar robots a Allow y excluir `/admin` y `/api`; añadir Sitemap con URL real. Confirmar que los borradores legales y las notas de demo han sido sustituidos. No cambiar esto durante la presentación.

## Dominio y HTTPS

No se ha registrado dominio. Configurar los registros DNS que indique el hosting, elegir una sola versión canónica (con o sin www), redirigir la otra y activar certificado TLS gestionado. Mantener frontend y API en el mismo origen mediante proxy; no cambiar SameSite a None para evitar una configuración incorrecta. ALLOWED_ORIGINS debe contener el origen HTTPS exacto. TRUST_PROXY=1 únicamente si hay exactamente un proxy de confianza delante de Express; ajustar a la topología real antes de producción.

## Correo

MAIL_ENABLED=false por defecto. Para activar tras autorización: SMTP_HOST/PORT/USER/PASSWORD, MAIL_FROM corporativo y NOTIFY_EMAIL verificado. El mensaje contiene solo la referencia; los datos personales se consultan en el panel. Si falla el correo, la solicitud permanece guardada. No hay cola de reintentos en esta primera versión.

## Copias, retención y operación

- Copia diaria de PostgreSQL mediante herramientas del proveedor o pg_dump, cifrada y fuera del mismo servidor.
- Copia del volumen de fotos con la misma cadencia y prueba periódica de restauración conjunta.
- No incluir .env ni secretos en ZIP, Git o backups accesibles al público.
- Definir retención y responsabilidades antes de automatizar eliminación; el panel permite borrar solicitudes y fotos privadas.
- Alertas de espacio, errores 5xx y fallos SMTP. Limitar gasto y almacenamiento.
- Revisar dependencias y ejecutar pruebas antes de cada despliegue.
- Añadir almacenamiento distribuido de rate limiting, cuotas y limpieza de archivos públicos huérfanos antes de escalar a varias instancias.
