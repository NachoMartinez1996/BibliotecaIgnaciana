# Plan de cierre — 21/12/2026
- [x] La fuente única de todas las descripciones es `manifest.description`; el catálogo estático ya no guarda descripciones editoriales.
- [x] Las PWA históricas sin descripción de manifest muestran un aviso explícito, sin usar descripciones alternativas.
- [x] Pruebas cubren fuente única, ausencia de descripción y persistencia de fecha de creación.
- [x] Corregido selector duplicado y normalizadas las descripciones de las 13 aplicaciones existentes; las altas nuevas toman su descripción del manifest.
- [x] Selector persistente de orden personalizado, alfabético y cronológico por fecha de creación del repositorio GitHub; las preferencias previas se migran a orden personalizado.
- [x] La detección conserva fecha de creación y descripción del manifest de cada PWA nueva, incluida Imperium.
- [ ] Verificar controles estáticos, pruebas unitarias y navegador en Actions, detección real en Pages y recuperación offline de altas.
- [ ] Comprobar publicación Pages, instalación Android/iOS, actualización real y canales de contacto.
- [x] Catálogo base de 13 PWAs; Ludoteca Lógica excluida.
- [x] Personalización local, ocultación reversible, CollatzLab oculta inicialmente, favoritas, filtros y respaldo.
- [x] Componentes locales de PWA-Standards, versión visible, novedades, QR y contacto por correo público.
- [x] Versión 1.1.0: apellido Martinez, favicon original de SudokuLab, descubrimiento de PWAs públicas y conservación local de altas.
- La biblioteca no instala ni administra las otras PWAs, ni garantiza que los enlaces abran una instancia instalada. Mantiene los datos independientes.


## Corrección 1.2.3
- Se conserva una copia local de las descripciones de los manifiestos y las fechas de GitHub para las fichas base, sin descripciones inventadas.
- Las pruebas de descubrimiento usan un lector HTML simulado en Node y el DOMParser real en Chromium.
- El protocolo offline responde con la versión activa, no con una versión fija.

## Versión 1.2.4
- Las 13 fichas base tienen descripción procedente del manifest de cada aplicación. Se completaron los cuatro manifiestos faltantes y se conserva la prueba de ausencia de descripción para futuras altas.

## Versión 1.2.6
- Actualización de nombre y descripción del manifest de apps existentes; se descubre el manifiesto desde el HTML actual. Cambios persistidos por ID de repositorio, sin modificar favoritas, orden, ocultación ni temática. Se mantiene la ficha anterior en fallos. Resonancia consta también en el catálogo base offline.
