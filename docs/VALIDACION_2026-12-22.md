# Validación del candidato V33 — 22/12/2026

Base de trabajo: `cda75fe239c2a1a35a13efe8b1112b748228bf8a`, rama `feat/pending-management-modules`, PR #1.

## Resultado local

`npm run verify` completó correctamente:

| Comprobación | Evidencia |
| --- | --- |
| Navegador con Supabase simulado | Módulos administrativos, guardado/edición, anticipos, finanzas, HTML tratado como texto, errores, permisos y móvil. |
| SQL aislado | Autorización, observaciones obligatorias, cuentas abiertas, dos turnos, cierre único y reservaciones. |
| Integración sobre snapshot completo | Tres roles, RLS, propiedad, inventario/recetas, comanda, cobro, movimientos, ventas y corte. |
| Migraciones | V33 repetida, reversión/reaplicación y refuerzo de seguridad; integridad de archivos frente al manifiesto local. |
| Alcance con SDK real | Cocina/Barra y QR deshabilitados sin llamadas a la base, roles no habilitados rechazados y ausencia de configuración segura. |
| Release | Habilitación explícita, ocho archivos, SDK local exacto, sintaxis JS inline, PWA, CSP, limpieza demo/release y rechazo de dist simbólico. |
| Demo móvil con PGlite | Tres roles, módulos, comanda/cobro, cálculo de cambio en modal, inventario, reservación cancelada, finanzas y cierre; cero peticiones a Supabase real. |

Después de la suite se amplió la prueba de demo para recorrer Ventas por negocio y se volvió a ejecutar correctamente. También pasó la regresión que impide regenerar V33 aplicada, manteniendo su archivo intacto. `git diff --check` y las comprobaciones de sintaxis de scripts modificados no reportaron errores.

La prueba inicial de release fallaba por una lista antigua de archivos. La demo inicial fallaba porque Caja exigía `is_test`, ausente del snapshot, y el test de cobro no recorría el modal vigente. Se corrigieron esas causas; no se agregaron columnas ficticias al snapshot para hacer pasar la prueba.

## Entorno y reproducibilidad

Node 24, dependencias instaladas con scripts deshabilitados. SDK `@supabase/supabase-js` fijado en 2.121.0 y cubierto por lockfile. La instalación del navegador de Playwright fue bloqueada por la red de este entorno; las pruebas se ejecutaron con Chromium 143 disponible mediante un paquete de herramientas separado, indicado en `CHROMIUM_PATH`. Ese paquete no es dependencia ni parte del artefacto de la aplicación. El workflow agregado instala Chromium para su versión de Playwright; su resultado remoto debe revisarse por separado.

## Sin acreditar en esta revisión

- Login/logout de titulares comerciales de Administrador, Personal o Caja.
- Auth/JWT/PostgREST en contenedores: no hay Docker en este entorno. Las pruebas históricas no se presentan como repetidas hoy.
- Esquema, migraciones, ACL/RLS o asesores actuales de Supabase: el proyecto respondió activo, pero listar migraciones y consultar metadatos dio timeout.
- Configuración privada de URLs de Auth/SMTP y entrega de invitaciones.
- Respaldos actuales o recuperación de Auth y Storage.
- Dependencias de servidor de Cocina/Barra, QR, marcas de prueba y pagos mixtos. Las marcas existentes se respetan al leer; no se habilita crear pagos mixtos nuevos. Los pagos mixtos históricos exigen comprobar su desglose y su compatibilidad con el cierre remoto.

No se aplicó SQL remoto ni se reparó el historial. No se crearon cuentas, enviaron invitaciones, cerraron comandas, publicaron despliegues ni fusionó main. Los despliegues Git siguen desactivados y el build sigue bloqueado por defecto.
