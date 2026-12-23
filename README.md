# Coliseo Manager AUCA

Rama `feat/pending-management-modules`, PR #1. Preparación del frontend V33 para Finanzas globales, Servicios y pagos, Mantenimiento, Reservaciones y Caja diaria.

La configuración activa `vercel.json` selecciona el **build real**, bloqueado por defecto mediante `COLISEO_RELEASE_AUTHORIZED=v33-reviewed`. Los despliegues Git permanecen desactivados (`git.deploymentEnabled=false`). Construir no publica ni ejecuta SQL.

Cocina/Barra, QR y pagos mixtos tienen interfaz en el código, pero están deshabilitados en `js/features.js`: sus dependencias de servidor no están reproducidas en las migraciones del repositorio ni verificadas actualmente. El build V33 rechaza habilitarlas. La página QR muestra un aviso sin iniciar Auth ni consultar la base.

El SDK Supabase está fijado en `package.json` y `package-lock.json` y se sirve desde el artefacto, sin CDN en tiempo de uso.

## Comprobación local

Requiere Node >=22. Instalar Chromium de Playwright o indicar un ejecutable funcional en `CHROMIUM_PATH`.

```sh
npm ci --ignore-scripts
node node_modules/playwright/cli.js install --with-deps chromium
npm run verify
```

`verify` comprueba navegador, SQL aislado, integridad local del historial, alcance deshabilitado con SDK real, artefacto de release y demo móvil con su propia instancia de servidor. Ninguna de estas pruebas escribe en Supabase hospedado. Las pruebas de Auth/PostgREST en contenedores son adicionales y no forman parte de `verify`.

Para explorar la demo, ejecutar `npm run build:preview` y `node scripts/serve-preview.cjs`. Abre `http://127.0.0.1:4174`. Usa datos ficticios que se reinician al recargar; no acredita autenticación real. La demo sustituye íntegramente `dist` y no incluye el SDK remoto, menú QR ni worker de release.

El build real también sustituye `dist` completo. No ejecutar ambos builds simultáneamente. Verificar el artefacto exacto que se vaya a publicar.

## Base y publicación

Según la evidencia histórica, V33 y el refuerzo de seguridad ya se aplicaron. Sus versiones locales y remotas difieren; **no ejecutar `db push`, regenerar V33, reaplicar los SQL históricos ni ejecutar rollback** antes de conciliar y autorizar cualquier operación de base.

- [Estado actual y condiciones de publicación](docs/PUBLICACION_V33.md)
- [Autorización y alcance](docs/AUTORIZACION_V33.md)
- [Conciliación del historial](docs/CONCILIACION_MIGRACIONES.md)
- [Historial registrado](docs/migration-history.json)
- [Revisión histórica](docs/REVISION.md)

La publicación sigue pendiente de acceso real de titulares, configuración privada de Auth/SMTP, cuenta Caja y selección/autorización del despliegue concreto.
