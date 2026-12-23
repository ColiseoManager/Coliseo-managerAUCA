# Publicación V33 — revisión del 22 de diciembre de 2026

Estado: cambios de preparación autorizados en la rama del PR #1; sin fusión de main, publicación, migraciones, cambios de Auth ni invitaciones en esta revisión. Esta página reemplaza las instrucciones de publicación anteriores; la revisión inicial se conserva en REVISION.md.

## Alcance del candidato

Se conservan Comandas, Menú, Inventario, Ventas y los módulos V33 de Finanzas, Servicios, Mantenimiento, Reservaciones y Caja diaria. Cocina/Barra, nuevos pagos mixtos y pedidos QR permanecen en el código, **deshabilitados** por `js/features.js` y rechazados por el perfil de build V33 si se habilitan. No se han eliminado esos desarrollos.

Las 17 migraciones disponibles no definen las dependencias nuevas de preparación/QR. El proyecto Supabase respondió ACTIVE_HEALTHY, pero listar migraciones y ejecutar consultas de metadatos agotó el tiempo de conexión durante esta revisión. No se concluye que las dependencias falten en producción: su estado remoto no pudo acreditarse. Su activación exige recuperar el esquema real, incorporarlo a un historial reproducible y comprobar roles, RLS, estados, propiedad e idempotencia en un entorno aislado.

El menú QR deshabilitado no ofrece registro ni pedidos y no crea un cliente Supabase. Las funciones del panel deshabilitadas tampoco consultan ni mutan la base. Los indicadores del navegador delimitan el alcance; no sustituyen autorización del servidor.

Las consultas de Caja y ventas leen las columnas existentes sin exigir `is_test`; cuando la marca existe se conserva su exclusión. `order_payments` solo se consulta si hay pagos mixtos históricos relevantes. No se habilita crear nuevos pagos mixtos hasta acreditar su RPC y su compatibilidad con el cierre del servidor. Los reportes no deben usarse para cerrar datos mixtos sin esa validación.

El modal de efectivo conserva el cálculo de cambio y la confirmación explícita. La regresión móvil ahora recorre ese modal; no sustituye el cobro por una llamada directa a RPC.

## Build y separación de entornos

`vercel.json` y `vercel.release.json` seleccionan `npm run build:release`, salida `dist`, CSP para el proyecto AUCA y `git.deploymentEnabled=false`. No se ha verificado ni cambiado la configuración remota de Vercel. Mantener los despliegues Git desactivados.

El build real exige `COLISEO_RELEASE_AUTHORIZED=v33-reviewed`; esta variable permite construir, **no constituye aprobación de publicación**. No ejecuta SQL. Su lista cerrada contiene:

- `index.html`, `menu-qr.html`.
- `js/management.js`, `js/features.js`.
- `manifest.webmanifest`, `sw.js`, `icons/icon.svg`.
- `vendor/supabase-js.js`, copiado del paquete de versión exacta fijada en el lockfile.

No se incluyen PGlite, semillas, fixtures, respaldos, archivos privados o claves de servicio. Solo se conserva la clave publicable del navegador. El SDK se sirve localmente; se retiró el permiso de scripts de jsDelivr en la CSP de release.

Los builds de demo y release reemplazan `dist` completo tras preparar los archivos en un directorio temporal. Se rechaza `dist` cuando es un enlace simbólico. No construir simultáneamente en el mismo checkout. La demo sustituye el SDK, URL y clave por el motor aislado, elimina residuos del release y rechaza el entorno production.

## Evidencia y límites

`npm run verify` ejecuta las pruebas del navegador con simulación, SQL/RLS sobre el snapshot aislado, V33 repetida/reversión/reaplicación, cotejo de hashes locales, alcance deshabilitado con el SDK real, lista del artefacto/CSP/PWA y demo móvil con PGlite. Consultar el resultado del commit concreto; la existencia de scripts o un estado Vercel Ready no acredita que hayan pasado.

Las pruebas adicionales históricas con Auth/JWT, PostgREST y PostgreSQL 17 en contenedores no se confunden con login/logout de cuentas comerciales reales. No se repitieron en esta revisión: el entorno no dispone de Docker. `tests/supabase-browser.cjs` usa por defecto el mismo SDK fijado que el build.

La evidencia histórica documenta V33 remota `20261017052418` y refuerzo `20261017060626`, comparación de 25 tablas/49 filas y restauración de un respaldo lógico privado. **Son datos de octubre, no una fotografía vigente.** Ese respaldo excluye credenciales/sesiones de Auth y Storage y no acredita recuperación completa del proyecto. El cotejo local de hashes no comprueba el historial remoto. Ver CONCILIACION_MIGRACIONES.md.

La revisión histórica reportó 23 avisos de funciones SECURITY DEFINER accesibles a authenticated y protección de contraseñas filtradas desactivada. Revalidar su estado y los controles internos por rol/propiedad antes de aceptar el riesgo; no retirar permisos indiscriminadamente.

## Pendientes antes de publicar

1. Recuperar lectura de Supabase y cotejar funciones, RPC, RLS y permisos requeridos por V33 con el candidato. No aplicar migraciones para resolver errores de conexión.
2. Revisar en el panel privado de Auth Site URL, redirects permitidos e invitaciones/recuperación para `https://coliseo-manager.vercel.app`, SMTP y entrega de correo. Conservar URLs legítimas; evitar comodines amplios.
3. Decidir la política de altas. QR está deshabilitado en este candidato, pero antes de desactivar el registro global hay que comprobar si otro frontend activo admite clientes. No cambiar esa política automáticamente. Revisar protección de contraseñas filtradas según plan.
4. Los titulares de Administrador y Personal prueban login/logout real, perfiles y accesos permitidos/denegados. No solicitar ni compartir contraseñas.
5. Crear o validar Caja: requiere nombre y correo del titular; comprobar que no exista antes de invitar. Toda invitación requiere confirmación explícita previa al envío. El titular establece la contraseña mediante enlace seguro. Confirmar UUID/perfil, asignar únicamente role=cashier y active=true por operador autorizado. Caja abre turno, registra movimientos y cobra; Administrador realiza el cierre definitivo. No generar ventas ficticias en producción.
6. Comprobar acceso al frontend anterior y capacidad de restaurarlo. Verificar respaldos actuales y definir por separado recuperación de Auth y Storage.
7. Seleccionar un SHA final, aprobar el despliegue concreto y documentar el responsable. La autorización para modificar esta rama no se usa como autorización automática para fusionar, publicar o migrar.

## Publicación controlada, una vez cerrados los pendientes

- En un checkout limpio del SHA aprobado, instalar con `npm ci --ignore-scripts` y ejecutar `npm run verify`.
- Construir después el release con la habilitación explícita; las pruebas de demo dejan otro contenido en dist. Revisar que el artefacto final contiene los ocho archivos de release y el SDK fijado.
- Confirmar proyecto/equipo/dominio Vercel, comando de build, salida y cabeceras efectivas. Publicar solamente frontend, sin `db push` ni SQL y sin pruebas que creen pagos o comandas comerciales.
- Comprobar inicio/cierre de sesión, perfiles, lectura permitida, módulos y actualización PWA desde dispositivos existentes. Vigilar errores de Auth/PostgREST y consola.
- Si falla, restaurar el frontend anterior. No ejecutar rollback-v33.sql como parte de la reversión del frontend.

La comanda abierta documentada en octubre no puede asumirse vigente ni cerrarse automáticamente. Las cuentas abiertas se resuelven por el flujo comercial normal y no son, por sí solas, impedimento para desplegar frontend compatible.

## Límites funcionales

Finanzas calcula resultado parcial, no utilidad contable neta. Servicios registra pagos realizados, sin cargos automáticos. Los anticipos de reservación son referencias y no generan ventas/caja; no existe bloqueo de aforo/recurso. Cocina/Barra y QR requieren otra validación antes de activarse.
