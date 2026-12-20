# API REST

Base: `/api`. JSON salvo subida multipart. Errores `{error, details?}`. Estados 400 validación, 401 sesión, 403 origen, 404 ruta, 429 límite, 500 fallo interno. Escrituras requieren cabecera Origin que coincida con ALLOWED_ORIGINS. No se usa CORS `*`.

| Método/ruta                        | Acceso           | Uso                                                                                                                    |
| ---------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------- |
| GET /health                        | Público          | Estado de API y DB                                                                                                     |
| GET /services                      | Público          | Servicios activos                                                                                                      |
| GET /projects                      | Público          | Proyectos publicados con imágenes                                                                                      |
| GET /settings                      | Público          | Contenidos y contacto públicos; nunca secretos                                                                         |
| POST /quotes                       | Público          | Multipart con name, phone, email, service, municipality, description, privacy=`true`, website vacío, photos opcionales |
| POST /auth/login                   | Público limitado | JSON email/password; establece cookie                                                                                  |
| GET /auth/me                       | Admin            | Comprueba sesión y rol                                                                                                 |
| POST /auth/logout                  | Admin            | Revoca sesión                                                                                                          |
| GET/POST /admin/projects           | Admin            | Lista/crea                                                                                                             |
| PUT/DELETE /admin/projects/:id     | Admin            | Sustituye/elimina                                                                                                      |
| GET/POST /admin/services           | Admin            | Lista/crea                                                                                                             |
| PUT/DELETE /admin/services/:id     | Admin            | Sustituye/elimina                                                                                                      |
| POST /admin/uploads                | Admin            | Multipart photos; devuelve URL pública normalizada                                                                     |
| GET /admin/quotes?status=PENDIENTE | Admin            | Hasta 200 últimas; filtro opcional                                                                                     |
| PATCH /admin/quotes/:id            | Admin            | status: PENDIENTE, CONTACTADA o CERRADA                                                                                |
| DELETE /admin/quotes/:id           | Admin            | Elimina registro y fotos privadas                                                                                      |
| GET /admin/photos/:name            | Admin            | Foto privada, no-store                                                                                                 |
| PUT /admin/settings                | Admin            | Teléfono, WhatsApp, correo y textos                                                                                    |

Los esquemas completos están en packages/shared/src/index.ts. Project: title, description, category, status, location, published, order, images[{url,alt}]. Service: slug, title, description, scope[], benefit, image, illustrative, active. Las URL de imágenes se limitan a rutas `/images/` y `/media/` con nombre seguro, sin URLs externas.

No se incluye exportación de datos, recuperación de contraseña por correo ni paginación avanzada. No exponer `/api/admin` sin HTTPS en producción. La aplicación y API deben compartir origen mediante proxy para mantener SameSite Strict.
