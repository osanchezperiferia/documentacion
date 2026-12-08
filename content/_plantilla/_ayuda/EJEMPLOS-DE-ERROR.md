# Ejemplos de errores de contenido

Este archivo es solo ayuda: la carpeta `_plantilla` no aparece en el catálogo.

1. **Dos títulos principales:** si una página contiene `# Introducción` y `# Instalación` fuera de bloques de código, conserva solo un `#` y cambia el segundo a `## Instalación`. Un `# comentario` dentro de bloques cercados con tres acentos graves o tres virgulillas no cuenta.
2. **Frontmatter sin cierre:** si una página empieza con `---` y termina sin otra línea `---`, añade el cierre al final de los metadatos. El error indica el archivo y la línea donde falta.
3. **Frontmatter con campo inválido:** cambia una línea como `title Primera guía` por `title: Primera guía`. El error indica el archivo y la línea defectuosa.
4. **Enlace con ancla inexistente:** si `guia.md#instalacion` no existe, añade `## Instalación` en `guia.md` o corrige el enlace para usar el identificador de un encabezado existente.
5. **Fecha inválida en `updated`:** `"03/11/2026"` o `"2026-02-30"` fallan. Usa el formato `"AAAA-MM-DD"` con una fecha que exista, por ejemplo `"2026-11-03"`.
6. **`start` en dos proyectos:** solo uno puede ser el proyecto por el que se empieza. Quita `"start": true` de los demás; el error indica cuál está repetido.
