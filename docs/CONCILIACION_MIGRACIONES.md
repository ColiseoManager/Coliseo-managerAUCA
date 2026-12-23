# Conciliación previa a cualquier operación de migraciones

Este procedimiento prepara una revisión; no ejecuta cambios remotos. El frontend V33 no necesita reaplicar SQL si su estructura y permisos ya coinciden. No usar db push como prueba de conectividad.

## Correspondencias documentadas

| Migración | Prefijo local | Versión remota histórica |
| --- | --- | --- |
| V33 | 20261017045545 | 20261017052418 |
| Refuerzo de seguridad | 20261017060524 | 20261017060626 |

`migration-history.json` conserva los hashes de los SQL y las 15 migraciones originales. Su campo checked_at describe la revisión histórica inicial, no una comprobación actual. El test local acredita integridad respecto de ese manifiesto, no igualdad con Supabase hoy.

## Secuencia segura

1. Seleccionar SHA de trabajo y verificar que no hay cambios locales. Identificar expresamente proyecto y entorno. Pausar operaciones de migración simultáneas.
2. Obtener con acceso de solo lectura el historial remoto completo y las definiciones SQL registradas de cada migración. Recuperar además funciones, firmas, ACL, políticas RLS, vistas, triggers y restricciones relevantes. El preflight de este repositorio consulta solo metadatos.
3. Comparar nombre, versión, contenido y hash con el manifiesto. Si el servidor registra arrays de statements, conservar tanto su representación original como la normalización usada al comparar; un hash distinto por formato no permite asumir igualdad ni ejecutar de nuevo.
4. Investigar cualquier migración adicional, especialmente Cocina/Barra y QR. Recuperar sus archivos exactos si existen. No inventar historial ni marcar como aplicada una migración solo porque algunas tablas existen.
5. Elegir una correspondencia canónica local/remota y preparar el cambio de nombres/manifiesto/tests en una rama. Si se requiere reparar el registro remoto, elaborar un plan independiente de metadatos con respaldo y autorización específica. No cambiar el SQL histórico ya aplicado ni regenerarlo.
6. Reconstruir una base aislada desde el historial conciliado y comparar estructura/ACL con la instantánea remota. Probar tanto una instalación limpia como actualización, roles, propiedad, cobros y concurrencia. No restaurar datos privados en la demo o en CI público.
7. Obtener un respaldo vigente y verificar restauración y alcance de Auth/Storage antes de cualquier operación remota. Usar los comandos disponibles de la versión instalada del CLI, consultando --help.
8. Revisar un dry run contra el proyecto exacto. Si propone volver a aplicar las 15 históricas, V33 o seguridad, o incluye cambios no explicados, detener. El dry run no autoriza ejecutar.
9. Presentar el plan concreto, resultados y reversión para autorización. Solo después ejecutar la operación aprobada y verificar historial y esquema; no mezclarla con la publicación del frontend.

Durante la revisión del 22/12/2026 las consultas de migraciones y SQL remoto agotaron tiempo de conexión. No se reparó historial, renombraron migraciones ni emitió db push. `scripts/prepare-migration.cjs` ahora rechaza regenerar V33 cuando el manifiesto la registra aplicada.

## Lectura recuperada el 23/12/2026

La revisión de solo lectura confirmó 41 migraciones. Los 17 SQL existentes coinciden byte por byte con el único statement de su entrada remota, incluyendo las dos correspondencias de versión anteriores. El inventario y sus hashes se registran en migration-audit-2026-12-23.json; no se actualizó el checked_at de la evidencia histórica.

Los 24 SQL posteriores se recuperaron para cotejo privado; algunos contienen identificadores de filas o clasifican registros existentes como pruebas. No se incorporaron esos statements al repositorio público, no se marcaron como pendientes ni se reaplicaron. La carpeta de migraciones sigue incompleta para db push. Mantener el procedimiento anterior y usar el historial privado canónico si en el futuro se prepara una operación de base expresamente autorizada.

El snapshot schema-2026-12-23.json permite reproducir el estado de estructura y permisos sin datos comerciales. Probar ese snapshot no acredita que se haya reproducido toda la secuencia histórica desde cero ni sustituye un respaldo restaurable de Auth, Storage y datos.
