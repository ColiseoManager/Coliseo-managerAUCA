# Publicación V33 — conciliación del 23 de diciembre de 2026

Estado: preparación autorizada en la rama del PR #1, sin publicar, fusionar main, ejecutar migraciones, modificar Auth ni enviar invitaciones. **La cuenta Caja se deja al final por indicación de la usuaria.**

## Código conciliado

Se integraron los 12 commits del frontend publicado `bae9554e6408ce3314f69f843dc7937e2586d80b` con el candidato `9819f837778aa99a83888aa957310e6ea0b8fb71`. El resultado incluye usuarios y permisos, reportes por fechas/productos y exportación CSV, atribución y unidades de inventario, conciliación financiera y de pagos mixtos, y las correcciones de preparación y diálogos. Se conserva el código de ambos desarrollos; los conflictos se resolvieron sin reemplazar el SDK local ni los controles de build.

La configuración del perfil V33 continúa siendo conservadora: Cocina/Barra, QR y **nuevos** pagos mixtos se conservan en el código y se prueban en aislamiento, pero sus indicadores siguen deshabilitados en `js/features.js`. Esta es una reducción funcional deliberada frente al código publicado y debe resolverse mediante aceptación de roles y selección explícita de alcance antes de desplegar. No declarar que este perfil ofrece todas las funciones operativas de la rama publicada. Las lecturas de pagos mixtos históricos sí se conservan y concilian.

## Base actual: lectura recuperada

El 23/12/2026 se recuperó el acceso de solo lectura. La instantánea de metadatos registra PostgreSQL 17.12, 41 migraciones, 33 tablas públicas, 48 funciones, 54 políticas y 7 vistas. Las 33 tablas tienen RLS y las 7 vistas usan `security_invoker=true`.

Los 15 SQL originales, V33 y refuerzo coinciden **byte por byte** con los statements registrados remotamente. V33 ya figura aplicada como `20261017052418`; el refuerzo, como `20261017060626`. No reaplicar ninguno ni ejecutar propuestas de docs/sql. Los prefijos locales históricos se conservaron; no se reparó el registro remoto.

Se identificaron 24 migraciones posteriores, incluidas preparación, QR, pagos mixtos, finanzas y restricciones de ejecución anónima. `docs/migration-audit-2026-12-23.json` registra todas las versiones y hashes, sin incluir statements que contienen identificadores de filas comerciales. Los 24 archivos no se añadieron a la carpeta pública de migraciones: el repositorio sigue sin ser un historial completo apto para db push.

Algunas migraciones posteriores clasifican registros existentes como pruebas o rectifican cierres concretos. Reejecutarlas podría excluir ventas reales o alterar resultados. No usar replay remoto como mecanismo de conciliación.

`tests/fixtures/schema-2026-12-23.json` contiene solo estructura y permisos actuales, sin filas comerciales, usuarios Auth, contraseñas, claves o datos de Storage. Sirve para reconstrucción y pruebas locales. No es un respaldo de datos ni demuestra recuperación integral.

## Verificaciones

`npm run verify` reúne:

- Suite histórica de SQL, RLS, propiedad, inventario, ventas, caja y migraciones.
- Reconstrucción del snapshot actual **sin reaplicar parches históricos**, comparación de permisos efectivos, Cocina/Barra por estación y transiciones, pagos mixtos y corte, catálogo QR limitado, aprobación de mesa e idempotencia.
- Integración completa sobre el snapshot actual con datos ficticios.
- Finanzas, usuarios, preparación, inventario y reportes recuperados de la rama publicada.
- SDK real y perfil deshabilitado sin conexiones a producción; build/CSP/PWA y aislamiento.
- Demo móvil con PostgreSQL local, comanda/cobro, reservaciones, módulos y cierre. Los tests recorren los diálogos vigentes de confirmación y éxito.

Consultar `VALIDACION_2026-12-23.md` y el resultado del commit final en Actions. Los checks anteriores de `9819f83` no se presentan como resultado del nuevo commit. Las pruebas de Auth/JWT/PostgREST en contenedores siguen siendo adicionales: no hay Docker en este entorno.

La usuaria confirmó inicio de sesión como administradora y carga correcta de Menú, Inventario y Comandas en el sitio actual. Esto acredita su acceso y esas lecturas; no acredita logout, cobros, escrituras administrativas, Personal ni Caja.

## Seguridad actual

El asesor de seguridad informó 43 funciones SECURITY DEFINER ejecutables por authenticated, una por anon (`public_qr_menu()`) y protección de contraseñas filtradas desactivada. No son los 23 avisos del informe de octubre.

El catálogo público se probó con datos ficticios: devuelve únicamente id, nombre, precio y negocio. Las ACL y los controles de rol/propiedad de las rutas críticas se probaron sobre la estructura actual. Los 43 avisos no se declaran cerrados por ese resultado: deben evaluarse por función y según el alcance operativo. No revocar permisos indiscriminadamente. [Asesor de funciones autenticadas](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable). [Asesor de funciones anónimas](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable).

No se cambió la política de altas ni la protección de contraseñas. El panel privado de Supabase exige una sesión que no está disponible en el navegador de trabajo; URLs, SMTP, configuración de altas y respaldo vigente no pudieron verificarse allí. El acceso de la usuaria a la app no equivale a acceso al panel de Supabase.

## Artefacto y entornos

`vercel.json` selecciona `npm run build:release`, salida dist y `git.deploymentEnabled=false`. La habilitación `COLISEO_RELEASE_AUTHORIZED=v33-reviewed` permite construir y no autoriza publicar. No se cambió la configuración remota de Vercel.

El release contiene 10 archivos:

- index.html y menu-qr.html.
- js/management.js, js/features.js, js/team.js y js/reports.js.
- manifest.webmanifest, sw.js e icons/icon.svg.
- vendor/supabase-js.js, versión exacta 2.121.0 fijada en el lockfile.

Quedan fuera los snapshots, SQL, fixtures, semillas, archivos privados y PGlite. La demo reemplaza dist y elimina los activos reales; por ello el release final se construye **después** de las pruebas de demo. No ejecutar builds simultáneos en el mismo checkout.

## Pendientes para publicar, con Caja al final

1. Cerrar el alcance funcional y la aceptación de Cocina/Barra, QR y nuevos pagos mixtos, y validar roles necesarios sin solicitar contraseñas ni crear datos ficticios en producción.
2. Revisar en el panel privado Site URL, redirects de recuperación/invitación y SMTP para el dominio legítimo. La entrega de correos no se prueba enviando mensajes sin confirmación explícita.
3. Verificar respaldo vigente y restauración, delimitando por separado Auth y Storage. La evidencia privada de octubre no acredita recuperación actual.
4. Revisar avisos de seguridad, cabeceras/configuración efectiva de Vercel y protección de main. El conector no pudo leer la protección de main por permisos; no asumir que esté ausente.
5. Fijar el SHA final, comprobar CI y preparar el release exacto. Confirmar publicación concreta cuando se haya cerrado lo anterior. No usar esta autorización de trabajo en rama para publicar.
6. **Al final: cuenta Caja y aceptación operativa.** Verificar si ya existe; si falta, obtener nombre y correo del titular. Toda invitación exige confirmación previa. Comprobar perfil, role=cashier y active=true; el titular establece su contraseña por enlace seguro. Caja registra cobros y movimientos; Administración realiza el cierre definitivo.

## Publicación y reversión

Publicar únicamente el frontend aprobado, sin db push, SQL o modificaciones de Auth. Verificar acceso, lecturas, módulos y actualización PWA desde dispositivos existentes. Si falla, restaurar el frontend anterior; no ejecutar rollback-v33.sql para revertir el frontend.

El dominio `coliseo-manager.vercel.app` se volvió a consultar y sigue asociado al despliegue `dpl_3BGA1cKhDxp42aqSxKfHKZD8PdFm`, código publicado `bae9554e...`. Vercel lo identifica como candidato de rollback; no se ejecutó una reversión. Las cuentas abiertas se atienden por el flujo normal y no son por sí solas impedimento para desplegar un frontend compatible.

Finanzas presenta un resultado parcial, no utilidad neta; Servicios registra pagos realizados; los anticipos de reservación son referencias que no generan ventas/caja ni bloquean aforo.
