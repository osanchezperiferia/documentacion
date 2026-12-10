# DocViewer

Visor de documentación multi-proyecto: cada carpeta de `content/` es un proyecto del catálogo, escrito en Markdown. React 18, Vite 6, TypeScript y CSS Modules.

## Requisitos

Node 22.18 o posterior (`npm test` ejecuta TypeScript directamente con Node).
Con nvm basta ejecutar `nvm use` en la carpeta del proyecto.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm ci` | Instala las dependencias del lockfile |
| `npm run dev` | Servidor de desarrollo en `http://localhost:5173` |
| `npm run build` | Valida `content/`, comprueba tipos y genera `dist/` |
| `npm run preview` | Sirve `dist/` en `http://localhost:4173` |
| `npm test` | Pruebas de anclas, validación, orden y búsqueda |
| `npm run typecheck` | Comprobación de tipos |
| `npm run lint` | ESLint |

## Agregar un proyecto

1. Copia `content/_plantilla/` a `content/<id>/`.
2. Cambia `id` en `manifest.json` para que sea igual al nombre de la carpeta.
3. Reemplaza los textos, la URL de `repo` y las páginas.
4. Ejecuta `npm run build`: los errores indican archivo, motivo y arreglo.

Para documentar un microservicio, la estructura y las reglas están en [`MOLDE-MICROSERVICIO.md`](content/_plantilla/_ayuda/MOLDE-MICROSERVICIO.md). Los campos del manifest, el frontmatter, los enlaces, las imágenes y los avisos se explican en [`content/_plantilla/_ayuda/README.md`](content/_plantilla/_ayuda/README.md). Los errores frecuentes, en [`EJEMPLOS-DE-ERROR.md`](content/_plantilla/_ayuda/EJEMPLOS-DE-ERROR.md).

## URLs y publicación

`/` es el catálogo, `/<proyecto>` el inicio de un proyecto y `/<proyecto>/<página>` una página. Se usan rutas reales: el hosting debe devolver `index.html` para cualquier ruta. `public/_redirects` ya lo configura en los servicios que leen ese archivo.

## Estructura

| Carpeta | Contenido |
|---|---|
| `content/` | Proyectos y plantilla |
| `src/` | Aplicación |
| `scripts/` | Validación y preparación del contenido durante el build |
| `test/` | Pruebas de dominio |

Las decisiones y convenciones del proyecto están en [`CLAUDE.md`](CLAUDE.md).
