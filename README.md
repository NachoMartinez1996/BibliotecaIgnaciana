# Biblioteca Ignaciana

El universo creativo de Ignacio Ariel Martínez. Una PWA instalable para acceder a sus aplicaciones. Ludoteca Lógica queda independiente, fuera del catálogo.

- [Abrir Biblioteca Ignaciana](https://nachomartinez1996.github.io/BibliotecaIgnaciana/)
- Catálogo local, iconos originales, preferencias por dispositivo, búsqueda, filtros, favoritas, orden manual y respaldo.
- Agregar una aplicación: editar catalog.js, guardar su icono local, agregarlo a ASSETS del service worker, actualizar la versión y ejecutar las pruebas. Los identificadores deben ser estables; nuevas aplicaciones se agregan al final sin borrar preferencias.
- Servir con python -m http.server 8000. Ejecutar python tools/check_pwa.py . y las pruebas de navegador. No se utiliza Firebase ni se leen datos internos de otras PWAs.
