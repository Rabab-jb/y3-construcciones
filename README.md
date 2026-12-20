# Y3 Construcciones Rifeño

Versión local para presentar al cliente, con React + TypeScript + Vite y API Express conectada a PostgreSQL real. No requiere dominio, hosting ni cuentas de correo. No se ha publicado ni contratado ningún servicio.

## Abrir en Windows con VS Code

1. Instala Node.js 24 LTS para Windows x64 desde https://nodejs.org/ y VS Code desde https://code.visualstudio.com/.
2. Extrae **todo** el ZIP en una carpeta, por ejemplo `C:\Proyectos\y3-construcciones`. No ejecutes archivos dentro del ZIP.
3. En VS Code: Archivo → Abrir carpeta → selecciona `y3-construcciones`.
4. Terminal → Nueva terminal. Si PowerShell bloquea `npm.ps1`, elige **Command Prompt** como terminal o utiliza `npm.cmd`.
También puedes hacer doble clic en `INICIAR_DEMO.cmd` después de instalar Node.js. El script instala dependencias si faltan y arranca la aplicación.

5. Ejecuta:

```sh
npm ci
npm run dev
```

6. Espera a ver la dirección de Vite y abre **http://localhost:5173**. Mantén abierta la terminal.
7. Administración: **http://localhost:5173/admin**. El primer arranque crea `.env` con `ADMIN_EMAIL` y una `ADMIN_PASSWORD` aleatoria. Consulta ese archivo solo tú. No lo compartas ni lo subas a Git.
8. Para detener: Ctrl+C. Para volver a abrir: `npm run dev`. Las solicitudes, las fotos subidas y las modificaciones permanecen en `.data/`.

La primera instalación necesita Internet. Tras instalar dependencias, las imágenes y el código funcionan localmente. WhatsApp abre un servicio externo; teléfono abre la aplicación de llamadas disponible. No se enviaron mensajes durante el desarrollo.

**No copies `.env.example` para esta demo:** el arranque local crea su propia configuración. PostgreSQL integrado usa el puerto 54329, la API 4000 y Vite 5173. El paquete integrado incorpora PostgreSQL para Windows x64 y Linux; la ejecución de esta entrega se verificó en Linux, no en un equipo Windows físico. Si la instalación del binario está bloqueada, utiliza un PostgreSQL externo según `docs/DEPLOYMENT.md`.

## Qué puedes enseñar

- Inicio editorial con imagen IA identificada y fotos reales de Y3.
- Nueve servicios con rutas propias, contenido específico, alcance y CTA.
- Proyectos filtrados por categoría y fichas con varias fotos.
- Página corporativa, WhatsApp, teléfono y contacto.
- Formulario validado: guarda solicitudes y hasta 5 fotos en PostgreSQL/almacenamiento privado.
- Panel con login, CRUD de proyectos, edición de servicios, subida de fotos, orden de destacados, publicación/ocultación, solicitudes con estados y configuración.
- Privacidad y aviso legal editables, expresamente pendientes de validación.

El panel usa autenticación real: bcrypt, sesiones aleatorias persistidas como hash, cookie HttpOnly/SameSite, autorización del servidor, validación de origen y limitación de intentos. No existe contraseña pública de demo.

## Guion de presentación (5 minutos)

1. Abre Inicio y muestra la identidad negra, marfil y dorada.
2. En Servicios abre Cocinas y baños: las imágenes inspiracionales llevan etiqueta IA.
3. En Proyectos filtra Pavimentos y abre el trabajo real. No se han atribuido fechas o municipios.
4. En Contacto usa **datos ficticios**: por ejemplo `demo@example.invalid`, teléfono `600000000`, municipio Madrid y una descripción de más de 20 caracteres. Marca privacidad y envía.
5. Abre `/admin` con las credenciales locales. Localiza la solicitud y cambia a Contactada.
6. Edita un proyecto: cambia orden o visibilidad y comprueba el resultado en la web.

## Comandos

| Comando                | Resultado                                                                               |
| ---------------------- | --------------------------------------------------------------------------------------- |
| `npm run dev`          | Arranca PostgreSQL local, aplica migraciones, carga contenido inicial y abre servidores |
| `npm run dev:external` | Frontend + API contra `DATABASE_URL` ya configurada                                     |
| `npm run typecheck`    | Comprobación TypeScript                                                                 |
| `npm run lint`         | ESLint                                                                                  |
| `npm run format`       | Prettier                                                                                |
| `npm test`             | Tests con PostgreSQL temporal aislado; no modifica la base de presentación              |
| `npm run build`        | Compila frontend y comprueba tipos de API                                               |
| `npm run build:seo`    | Además genera HTML semántico desde la base de datos; necesita DB accesible              |
| `npm run db:migrate`   | Aplica migraciones versionadas                                                          |
| `npm run db:seed`      | Inserta contenido inicial sin sobrescribir ediciones                                    |
| `npm run admin:create` | Crea/actualiza admin usando variables privadas del entorno                              |

## Límites de esta primera entrega

Es una versión local operativa, **no una publicación final**. SMTP está desactivado. El dominio, hosting, datos legales, logo oficial y permisos de uso de imágenes requieren validación. Los textos del modo presentación y el bloqueo de indexación se deben cambiar durante una publicación autorizada.

Se han creado tres recursos IA: salón, cocina y baño. El resto de servicios utiliza fotos reales o esos recursos señalados; no se ha generado una serie de nueve escenas distintas. El comparador antes/después está implementado como componente reutilizable, pero no se activa porque no se ha confirmado un par auténtico comparable. El editor de proyectos no incluye asignación de pares antes/después.

La subida de fotos es a disco persistente controlado, no a S3. La limpieza automática por retención, antivirus externo, recuperación de contraseña, 2FA, auditoría de cambios y paginación más allá de las últimas 200 solicitudes quedan para evolución antes de una operación a mayor escala. Ver límites de seguridad y despliegue.

Consulta `ARCHITECTURE.md`, `docs/DESIGN.md`, `docs/API.md`, `docs/DEPLOYMENT.md`, `docs/CLIENT_CHECKLIST.md` y `docs/QA.md`.
