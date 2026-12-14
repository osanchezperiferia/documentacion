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
| `npm run pdf` | Compila y genera el PDF de cada proyecto en `public/pdf/` |

## Agregar un proyecto

1. Copia `content/_plantilla/` a `content/<id>/`.
2. Cambia `id` en `manifest.json` para que sea igual al nombre de la carpeta.
3. Reemplaza los textos, la URL de `repo` y las páginas.
4. Ejecuta `npm run build`: los errores indican archivo, motivo y arreglo.

Para documentar un microservicio, la estructura y las reglas están en [`MOLDE-MICROSERVICIO.md`](content/_plantilla/_ayuda/MOLDE-MICROSERVICIO.md). Los campos del manifest, el frontmatter, los enlaces, las imágenes y los avisos se explican en [`content/_plantilla/_ayuda/README.md`](content/_plantilla/_ayuda/README.md). Los errores frecuentes, en [`EJEMPLOS-DE-ERROR.md`](content/_plantilla/_ayuda/EJEMPLOS-DE-ERROR.md).

## Generar los PDF

`npm run pdf` compila el visor y deja un PDF por proyecto en `public/pdf/<id>.pdf` (A4 horizontal, con portada, índice y todas las páginas, con el diseño de impresión del visor del frontend), y a su lado `public/pdf/<id>.json` con la huella (SHA-256) de los archivos de `content/<id>/` (sin importar si los finales de línea son LF o CRLF) y la fecha. Para uno solo, sin volver a compilar: `npm run pdf:solo -- qr-management` (usa el `dist/` que haya: compila antes si cambió algo).

Usa el Chrome o el Edge instalado, sin abrir ventanas; si no lo encuentra, indica la ruta con la variable `CHROME`.

El botón **Descargar PDF** de la cabecera de un proyecto descarga directamente ese `public/pdf/<id>.pdf`; si el proyecto no tiene PDF, el botón no aparece. El build avisa (sin fallar) cuando el PDF de un proyecto no corresponde a la huella actual de su contenido: `El PDF de <id> está desactualizado: corre npm run pdf`.

**Rutina:** después de cambiar la documentación de un proyecto, `npm run build`, `npm run pdf:solo -- <id>` y commit del PDF y de su `.json`.

## URLs y publicación

`/` es el catálogo, `/<proyecto>` el inicio de un proyecto y `/<proyecto>/<página>` una página. Se usan rutas reales: el hosting debe devolver `index.html` para cualquier ruta. `public/_redirects` ya lo configura en los servicios que leen ese archivo.

## Estructura

| Carpeta | Contenido |
|---|---|
| `content/` | Proyectos y plantilla |
| `src/` | Aplicación |
| `scripts/` | Validación y preparación del contenido durante el build; generación de los PDF |
| `test/` | Pruebas de dominio |

Las decisiones y convenciones del proyecto están en [`CLAUDE.md`](CLAUDE.md).
