# Biblioteca Ignaciana

El universo creativo de Ignacio Ariel Martinez. Una PWA instalable para acceder a sus aplicaciones. Ludoteca Lógica queda independiente, fuera del catálogo.

- [Abrir Biblioteca Ignaciana](https://nachomartinez1996.github.io/BibliotecaIgnaciana/)
- Catálogo local, iconos originales, preferencias por dispositivo, búsqueda, filtros, favoritas, orden manual y respaldo.
- Descubrimiento automático al abrir, recuperar foco o conexión (intervalo de 15 minutos), con búsqueda manual. Consulta repositorios públicos del propietario con Pages activo y comprueba el manifiesto publicado y su modo de aplicación. Excluye LudotecaLogica y BibliotecaIgnaciana. Conserva las altas y preferencias localmente; las nuevas aplicaciones se añaden al final con temática Otras aplicaciones. No requiere credenciales ni Firebase. El catálogo base sigue disponible offline; los iconos nuevos se guardan localmente si su tamaño lo permite.
- Para editar una ficha base: modificar catalog.js, conservar su identificador, actualizar el recurso offline y publicar una versión.
- Servir con python -m http.server 8000. Ejecutar python tools/check_pwa.py . y las pruebas de navegador. No se utiliza Firebase ni se leen datos internos de otras PWAs.
