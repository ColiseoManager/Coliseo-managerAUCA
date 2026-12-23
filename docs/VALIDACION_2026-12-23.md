# Validación del candidato conciliado — 23/12/2026

Fuentes fijadas: candidato del PR `9819f837778aa99a83888aa957310e6ea0b8fb71` y código publicado `bae9554e6408ce3314f69f843dc7937e2586d80b`, con ancestro común `cda75fe239c2a1a35a13efe8b1112b748228bf8a`. La conciliación se prepara en la rama del PR, conservando ambos como padres del commit de integración; main y el despliegue existente no se modifican.

## Resultado

`CHROMIUM_PATH=/tmp/chromium npm run verify` terminó con código 0 sobre el candidato integrado. Incluyó:

| Grupo | Resultado |
| --- | --- |
| Navegador administrativo con SDK simulado | Guardado/edición, anticipos, finanzas, HTML tratado como texto, errores, permisos y móvil. |
| SQL e integración histórica | Roles/RLS, propiedad, servicios, mantenimiento, reservaciones, inventario, cobros, movimientos, dos turnos y ventas. |
| Migraciones históricas | Repetición sin duplicación, reversión/reaplicación e integridad local de 17 SQL. |
| Estructura vigente | Reconstrucción sin parches históricos de 33 tablas, 48 funciones, 54 políticas y 7 vistas invoker; permisos efectivos y flujo de integración completo. |
| Preparación y pagos actuales | Estaciones, transiciones y permisos; cobro mixto con desglose y corte. |
| QR actual, aislado | Catálogo limitado, aprobación de mesa, permisos y pedido idempotente. No se enviaron correos ni se habilitó el QR público del candidato. |
| Finanzas/usuarios/inventario/reportes recuperados | Conciliación, ventas manuales, alias, exclusión de pruebas, roles, cantidades, botellas/shots, duplicados, paginación y CSV. |
| SDK y alcance | SDK real local, funciones deshabilitadas sin consultas y rechazo seguro cuando falta configuración. |
| Release | 10 archivos, SDK exacto 2.121.0, sintaxis, CSP/PWA, limpieza demo/release, rechazo de enlaces dist. |
| Demo móvil | PostgreSQL aislado, tres roles y módulos, comanda/cobro, reservación cancelada, menú/inventario, finanzas y cierre; cero peticiones a Supabase real. |

El primer recorrido móvil mostró que la prueba antigua no cerraba los nuevos diálogos de éxito y aún buscaba la etiqueta anterior del efectivo. Se adaptó al flujo visible: cerrar el aviso de pedido, usar la etiqueta vinculada al input de efectivo y confirmar/cerrar los diálogos del corte. El segundo recorrido y la suite completa pasaron; no se sustituyeron esas acciones por llamadas directas a RPC.

La prueba de preparación recibía una función de alcance ausente en su contexto VM. Se proporcionó el alcance habilitado solo al doble de prueba para ejercitar la lógica preservada; otra prueba con el SDK real sigue acreditando que el perfil conservador no consulta áreas deshabilitadas.

## Evidencia remota, sin modificaciones

La consulta de metadatos del 23/12/2026 a las 08:28:45 UTC (00:28:45 de Tijuana) registró PostgreSQL 17.12 y 41 migraciones. Los statements de los 17 SQL existentes coinciden exactamente; sus dos correspondencias históricas de versión se mantienen. Se recuperaron otras 24 entradas, incluidas migraciones de preparación/QR, pagos mixtos y seguridad.

La instantánea incorporada contiene únicamente estructura y permisos, sin filas comerciales, sesiones, usuarios Auth, contraseñas o archivos de Storage. Las migraciones posteriores con identificadores de registros no se publicaron como SQL en el repositorio.

La usuaria confirmó acceso como administradora y carga correcta de Menú, Inventario y Comandas. No se presenta ese resultado como validación de logout, Personal, Caja o escrituras comerciales.

## Entorno

Node 24.24.0, dependencias de la aplicación instaladas mediante npm ci con scripts deshabilitados. Playwright 1.62.1. La descarga oficial del navegador fue bloqueada por la red y el lanzador Chromium del sistema no tiene su binario; se usó Chromium 143 de @sparticuz/chromium 143.0.4 instalado en un directorio de herramientas separado. Ese paquete no se añadió al proyecto ni al release.

El workflow de GitHub instala el Chromium de su Playwright y ejecuta la misma suite ampliada. Su resultado debe asociarse al SHA nuevo; los dos checks aprobados de `9819f83` son evidencia del candidato anterior. No hay Docker disponible para repetir Auth/JWT/PostgREST en contenedores.

## Límites pendientes

- El panel privado de Supabase exige iniciar sesión en este navegador. No se acreditaron allí Site URL, redirects, SMTP, respaldo vigente o recuperación de Auth/Storage.
- Los asesores actuales reportan 43 funciones SECURITY DEFINER ejecutables por authenticated, una por anon y protección de contraseñas filtradas desactivada. Las pruebas críticas y ACL no cierran por sí solas todos los avisos.
- El perfil de release conserva Cocina/Barra, QR y nuevos pagos mixtos deshabilitados. Su activación y aceptación operativa quedan por cerrar.
- Caja se deja al final por instrucción de la usuaria. No se crearon cuentas ni se cambiaron roles reales.
- No se aplicaron migraciones, repararon historiales, enviaron correos/invitaciones, modificaron registros reales, publicaron despliegues o fusionó main.
