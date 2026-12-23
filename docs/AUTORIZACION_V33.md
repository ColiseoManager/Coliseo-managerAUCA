# V33 aplicada: estado actualizado

V33 se aplicó correctamente con autorización expresa después del respaldo y su verificación de restauración, el 17 de octubre de 2026. Las 15 migraciones originales se conservaron y existe una sola V33, versión remota `20261017052418`.

El archivo aprobado sigue siendo `supabase/migrations/20261017045545_coliseo_operational_safety_v33.sql`; no reaplicarlo ni ejecutar además las propuestas de docs/sql. La diferencia de versión está documentada en migration-history.json y debe conciliarse antes de futuros db push.

No se alteraron los registros comerciales al aplicar V33. El respaldo lógico actualizado y el informe de aplicación se entregaron fuera del repositorio; contienen datos privados y no se incluyen en Vercel.

La autorización de migración no incluye publicar ni fusionar main. Consultar [el informe actual de publicación](PUBLICACION_V33.md) para configuración, pruebas, procedimiento de cuenta Caja y pendientes.

## Preparación de la rama — 22 de diciembre de 2026

Se autorizaron correcciones de la rama y pruebas aisladas. Se corrigieron build/tests/documentación y se delimitó el candidato V33, manteniendo Cocina/Barra y QR deshabilitados mientras su base no esté verificada. No se ejecutaron migraciones, cambios de Auth, invitaciones, publicación ni fusión de main. La correspondencia histórica no pudo volver a comprobarse en remoto por timeout; no se presenta como verificación actual.

Ver [PUBLICACION_V33.md](PUBLICACION_V33.md) y [CONCILIACION_MIGRACIONES.md](CONCILIACION_MIGRACIONES.md). La habilitación de un build no autoriza un despliegue.

## Conciliación del 23 de diciembre de 2026

Se recuperó la lectura remota y se verificó coincidencia exacta de los 17 SQL existentes con los statements aplicados, incluidas V33 y seguridad. Se inventariaron 41 migraciones y se reconstruyó la estructura pública actual sin filas comerciales para pruebas aisladas. Se integraron en la rama las 12 mejoras del frontend publicado, sin cambiar producción. La usuaria confirmó acceso administrativo y carga de Menú, Inventario y Comandas; la cuenta Caja queda al final por su indicación. Consultar los pendientes actuales en PUBLICACION_V33.md; la autorización de trabajo en rama no incluye despliegue, invitaciones, Auth ni SQL remoto.
