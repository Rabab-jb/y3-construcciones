# Verificación de la versión local

Fecha: 7 noviembre 2026.

## Ejecutado

- Instalación npm y generación Prisma.
- Aplicación de migración SQL en PostgreSQL real integrado.
- TypeScript, ESLint y build Vite completados. 12 tests automatizados aprobados en 2 archivos (11 API y 1 componente).
- Suite de API sobre PostgreSQL temporal independiente: catálogo, origen rechazado, administración protegida, validación, privacidad/honeypot, solicitud con foto recodificada, contraseña incorrecta, cookie segura de sesión, lectura/estado/borrado y CRUD de proyectos, logout.
- Prueba del componente comparador: rango accesible y etiquetas de fases. No se atribuye ningún par a Y3.
- Navegador: portada renderizada, navegación a contacto, solicitud ficticia guardada con referencia y filtro Pavimentos que deja solo el trabajo correspondiente.
- Capturas de escritorio incluidas en docs/capturas.

## Límites de la revisión

No se ejecutó Lighthouse y no se atribuyen puntuaciones. No se midieron Core Web Vitals en tráfico real. Se implementaron breakpoints hasta 320 px, pero no se realizó una prueba visual en dispositivo físico ni se certifica una auditoría WCAG. La sesión de navegador verificó escritorio. Se probaron componentes y flujos indicados, no todas las combinaciones de navegador/OS.

El arranque Windows se documentó y el binario integrado soporta Windows x64, pero esta ejecución se hizo en Linux. SMTP, dominio, TLS y proveedor de producción no están configurados ni probados. La exportación SEO se ejecutó y verificó con PostgreSQL temporal: genera 20 rutas semánticas conservando noindex. Canonical, sitemap y Schema.org están condicionados al dominio confirmado y no se activaron en la demo. No se publicaron servicios externos.

## Comprobaciones antes de enseñar

Arranca `npm run dev`, abre Inicio, revisa que los servicios y las fotos cargan, usa datos ficticios en contacto y comprueba el panel. No compartas `.env`, `.data` ni credenciales. El ZIP entregado no los contiene.

El bundle principal de esta primera versión supera el aviso orientativo de 500 kB de Vite (aprox. 181 kB gzip). El panel se carga aparte; para una siguiente fase conviene dividir también el formulario y Motion y medir el resultado en móvil.
