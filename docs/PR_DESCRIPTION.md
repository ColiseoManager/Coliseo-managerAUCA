# Descripción propuesta del PR

Texto preparado para revisión. No se ha enviado como comentario, revisión ni modificación del cuerpo del PR.

Integra las mejoras del frontend publicado en noviembre con los controles de preparación de V33: usuarios y permisos, reportes/CSV, inventario, conciliación de finanzas y pagos, y correcciones de preparación y diálogos. Conserva el SDK local fijado y el bloqueo de publicación por defecto.

Se recuperó lectura de Supabase: V33 y seguridad ya están aplicadas y los 17 SQL existentes coinciden exactamente; hay 41 migraciones remotas inventariadas. No se ejecutó SQL ni se modificaron datos comerciales. Se incorporó una instantánea de estructura/permisos sin filas de producción para reconstrucción y pruebas aisladas.

Validación: npm run verify aprobado localmente, con suites históricas y actuales de RLS/RPC, preparación, pagos mixtos y QR en aislamiento, pruebas de finanzas/usuarios/inventario/reportes, artefacto de 10 archivos y demo móvil. Revisar además Actions para el SHA nuevo; Auth/JWT/PostgREST en contenedores no se repitió por falta de Docker.

Producción permanece sin cambios. El perfil conservador mantiene Cocina/Barra, QR y nuevos pagos mixtos deshabilitados hasta cerrar el alcance y la aceptación. Siguen pendientes configuración privada de Auth/SMTP, respaldo vigente y aprobación del despliegue concreto. La cuenta Caja se atiende al final. Ver PUBLICACION_V33.md y VALIDACION_2026-12-23.md.
