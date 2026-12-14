# Guía definitiva de aplicaciones web — criterios comunes (v1.2)

## Instalación y experiencia
- Manifest válido, iconos, invitación a instalar (oculta en modo instalado), service worker y funcionamiento offline después de preparar los recursos.
- Tema claro, oscuro y sistema, respetar preferencias y contraste. Diseño adaptable a pantallas pequeñas y grandes, orientación horizontal y vertical, teclado, foco, zoom y etiquetas accesibles.
- Diálogos propios accesibles para decisiones; avisos breves y no bloqueantes para acciones simples. Informar éxito solo después de guardar/copiar/sincronizar realmente. No simular permisos del navegador.
- Compartir por QR local, copiar solo enlace, copiar texto + enlace y compartir texto + enlace por Web Share.

## Publicaciones
- Versión visible, versión de caché y metadatos de novedades coherentes; subirlas juntas. Buscar automáticamente al abrir, volver a foco o conexión y ofrecer búsqueda manual.
- Mostrar novedades de la versión pendiente en desplegable cerrado. Activar tras consentimiento; conservar los datos y el trabajo pendiente, no borrar indiscriminadamente cachés ni almacenamiento. Si falla una descarga, conservar la versión anterior.
- Ejecutar pruebas de regresión y control de publicación antes de integrar. No confundir CI aprobada con verificación real de Android/iOS. Probar offline, actualización pospuesta, restauración y temas.
- Mantener PLAN-CIERRE.md con decisiones, pendientes, avances y pruebas. No declarar verificado sin evidencia.

## Datos (solo cuando corresponde)
- Guardar progreso y borradores de valor; recuperar al abrir. No bloquear offline por autenticación.
- Copia exportable con formato y versión propios; importación validada íntegramente antes de escribir. Advertir reemplazos, preservar conflictos y ofrecer respaldo previo. No exportar credenciales, tokens ni datos ajenos; no importar directamente a producción sin validación.
- Firebase opcional, recuperación de sesión autorizada y sincronización tras reconectar/abrir; separar perfiles. Informar conexión, persistencia local, pendientes, error y confirmación remota según estado real. Nunca usar navigator.onLine como confirmación de sincronización.
- Reglas de acceso verificadas y mínimo privilegio. No activar facturación ni cuentas innecesarias.

## Contacto y participación
- Toda PWA destinada a usuarios debe ofrecer un acceso estable y fácil de encontrar, llamado «Contacto y sugerencias», también en modo instalado. Puede estar en Ajustes, Acerca de o el pie de página; no interrumpir el uso.
- Ofrecer canales configurables de WhatsApp, Telegram y correo electrónico, según la aplicación. Respetar los canales de soporte existentes (por ejemplo, Lumina y los contactos comerciales de Tours); distinguir soporte técnico de consultas comerciales.
- Permitir sugerencias, mejoras, informes de errores y consultas. Preparar voluntariamente un mensaje con nombre y versión de la aplicación, tipo de consulta y descripción editable. No adjuntar automáticamente datos personales, registros, ubicación, notas, credenciales ni capturas.
- No exigir cuenta ni Firebase para contactar; los enlaces abren el canal externo y el envío queda a cargo del usuario. Avisar si no hay conexión y permitir copiar el mensaje. No afirmar que se envió al abrir un enlace.
- Usar únicamente datos de contacto autorizados para publicación. Mantener los datos reales del desarrollador en el repositorio privado; configurar explícitamente los canales públicos de cada aplicación antes de publicar. Comprobar enlaces, modo offline, accesibilidad y adaptación móvil.

## Actualización directa y novedades acumuladas (obligatorio)
- Buscar la última publicación aunque exista un worker pendiente. Antes de activar, consultar de nuevo con updateViaCache: none, esperar que termine la instalación y comprobar la identidad del worker contra pwa-release.json obtenido de red (no servir ese archivo desde caché). Si no coincide, falla o está incompleto, no afirmar que está al día ni activar una versión anterior.
- Mostrar la versión instalada y la versión que se instalará; renovar el aviso si cambia el candidato. Mantener consentimiento, posposición, guardado y sincronización propios de cada app. Activar solo la última publicación verificada y recargar una sola vez. Nunca exigir instalar versiones intermedias ni borrar datos. Si la red/CDN aún no entrega una publicación coherente, permitir reintentar sin perder la anterior.
- Cada publicación actualiza conjuntamente versión visible, meta pwa-version, caché, PWA_RELEASE_NOTES y pwa-release.json. Mantener en PWA_RELEASE_NOTES.history un array de pares [versión, resumen real], ordenado, sin eliminar entradas previas. Mostrar solo las novedades posteriores a la versión instalada hasta la candidata. Si faltan notas históricas, declarar el límite; no inventarlas. El historial se consulta del worker exacto incluso offline.
- Probar salto A→D con B pendiente, descarga C/D en curso, fallo de red, versión publicada y worker discordantes, cambio de candidato mientras se confirma, posposición y preservación de datos. Probar en navegador real antes de certificar. Una interfaz antigua necesita recibir primero la mejora.
