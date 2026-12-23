# Coliseo Manager AUCA

Preparación autorizada en la rama del PR #1, conciliada con los 12 commits del frontend publicado. Incluye Finanzas, Servicios, Mantenimiento, Reservaciones, Caja diaria, usuarios/permisos, inventario y reportes/exportaciones. Producción no se modificó.

La usuaria confirmó acceso como administradora y carga de Menú, Inventario y Comandas. La cuenta Caja queda para el final.

## Verificación aislada

Requiere Node >=22 y Chromium de Playwright o un ejecutable funcional en CHROMIUM_PATH.

```sh
npm ci --ignore-scripts
node node_modules/playwright/cli.js install --with-deps chromium
npm run verify
```

La suite incluye la estructura histórica y la instantánea de metadatos del 23/12/2026, con permisos efectivos, roles, preparación, pagos mixtos, QR e idempotencia en PGlite; también navegador móvil, finanzas, usuarios, inventario, reportes y artefacto de release. No escribe en Supabase hospedado. Auth/JWT/PostgREST en contenedores es una prueba adicional y no está incluida.

El snapshot actual contiene estructura y permisos, sin filas comerciales. Las 41 migraciones remotas están inventariadas; los 17 SQL existentes coinciden exactamente. No usar el repositorio para db push: faltan archivos históricos posteriores y algunas migraciones cambian registros existentes.

## Builds

La configuración versionada selecciona build:release, bloqueado sin COLISEO_RELEASE_AUTHORIZED=v33-reviewed; los despliegues Git siguen desactivados en el archivo. Construir no publica ni ejecuta SQL. El release sirve el SDK Supabase 2.121.0 local y contiene 10 archivos, incluidos usuarios y reportes.

El perfil conservador mantiene Cocina/Barra, QR y nuevos pagos mixtos deshabilitados. Su código y pruebas se preservaron; habilitarlos requiere cerrar la aceptación y el alcance. El menú QR deshabilitado no inicia un cliente Supabase.

Para explorar la demo aislada:

```sh
npm run build:preview
node scripts/serve-preview.cjs
```

Abre http://127.0.0.1:4174. La demo usa datos ficticios reiniciables y reemplaza dist. Ejecutar el build real después de las pruebas, sin builds simultáneos.

## Estado y publicación

- [Preparación y pendientes actuales](docs/PUBLICACION_V33.md)
- [Validación del 23/12/2026](docs/VALIDACION_2026-12-23.md)
- [Autorización y V33 aplicada](docs/AUTORIZACION_V33.md)
- [Conciliación del historial](docs/CONCILIACION_MIGRACIONES.md)
- [Inventario remoto de migraciones, sin datos](docs/migration-audit-2026-12-23.json)

V33 y el refuerzo ya están aplicados. No regenerar, reaplicar ni ejecutar rollback. Siguen pendientes configuración privada de Auth/SMTP, respaldo vigente, aceptación de perfiles y autorización del despliegue concreto. No se publicaron comentarios ni se enviaron invitaciones.
