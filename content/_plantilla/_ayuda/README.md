# Plantilla de proyecto

Copia la carpeta `_plantilla` a `content/<id>/` y cambia `id` en `manifest.json` para que coincida con el nombre de la nueva carpeta. Después reemplaza los textos. Las carpetas que empiezan por `_`, como esta ayuda o la propia plantilla, no se publican.

La plantilla es el esqueleto de un microservicio: cada página trae sus títulos y un aviso **En desarrollo.** con lo que va ahí. Para llenarla, sigue [el molde de microservicio](MOLDE-MICROSERVICIO.md).

## manifest.json

| Campo | Obligatorio | Contenido |
|---|---|---|
| `id` | Sí | Igual al nombre de la carpeta: minúsculas, números y guiones. No puede ser `pendientes` (el visor usa esa dirección) |
| `name`, `description`, `group` | Sí | Textos no vacíos |
| `order` | Sí | Número; ordena los proyectos dentro de su grupo |
| `repo` | No | URL `http` o `https` del repositorio. Cambia la de ejemplo o quita el campo |
| `version` | No | Texto entre comillas, por ejemplo `"1.0"` |
| `icon` | No | `book` (por defecto), `search`, `moon`, `sun`, `menu`, `close`, `monitor`, `database`, `box`, `code`, `info`, `alert`, `flag`, `check`, `copy`, `arrow-left`, `arrow-right`, `chevron-right`, `external`, `folder` o `file`. Hoy el visor no lo muestra: el distintivo de `badge` ocupa su lugar |
| `badge` | No | 2 o 3 letras o números del distintivo del proyecto (menú y catálogo), por ejemplo `"QM"`. Sin él salen las iniciales del nombre; el color lo decide el `id` |
| `tags` | No | Hasta 3 textos de máximo 20 caracteres |
| `start` | No | `true` en el proyecto por el que conviene empezar. Hoy el visor no lo muestra. Solo un proyecto del catálogo puede tenerlo |
| `branch` | No | Rama que describe la documentación, por ejemplo `"develop"` |
| `commit` | No | Commit que describe la documentación, por ejemplo `"8eee262"` |
| `updated` | No | Fecha de la última revisión, con el formato `"AAAA-MM-DD"`, por ejemplo `"2026-11-03"`. Se muestra también en la tarjeta del catálogo |
| `status` | No | Estado de la documentación, por ejemplo `"Hecho"` o `"En revisión"` |
| `pages` | No | Por ruta de página (sin `.md`): `order` (número) y `hidden` (`true` o `false`). La ruta debe existir |
| `sections` | No | Por ruta de carpeta (`""` es la raíz): `title`. La carpeta debe tener páginas |

Si renombras o borras una página o una carpeta que aparece en `pages` o `sections`, actualiza esas rutas.

`repo`, `branch`, `commit`, `updated` y `status` forman la ficha que aparece en el inicio del proyecto. Solo se muestran los que definas; sin ninguno, no hay ficha.

## Páginas

Cada archivo `.md` es una página y cada carpeta, una sección. `index.md` es el inicio de su carpeta. Los nombres de archivos `.md` y carpetas no pueden llevar `#`, `?`, `%` ni espacios: usa solo letras, números, guiones y guiones bajos. El frontmatter es opcional, con líneas `clave: valor`:

```md
---
title: Primeros pasos
summary: Una frase que resume la página.
order: 1
tags: Guía, Modelo
---
```

Sin `title` se usa el primer encabezado `# `. Las páginas con `order` van primero; las demás, al final por ruta.

## Enlaces e imágenes

- Enlaza otras páginas por la ruta relativa de su archivo `.md`; el ancla de un encabezado va tras `#`.
- Imágenes (`png`, `jpg`, `jpeg`, `gif`, `webp`, `svg`, `avif`) y adjuntos (además `pdf`, `zip`, `csv`, `txt`, `json`, `docx`, `xlsx`, `pptx`) van junto a las páginas, con la extensión en minúsculas.
- Un enlace roto, una imagen faltante, un ancla inexistente o un enlace a una página oculta hacen fallar el build.

## Avisos

Una cita es un aviso solo si su primer párrafo empieza con `**Nota.**`, `**Importante.**`, `**Advertencia.**`, `**Por validar.**` o `**En desarrollo.**`, con el punto incluido.

Los avisos `**Por validar.**` (un dato que hay que confirmar) y `**En desarrollo.**` (una parte que el equipo aún no termina) además se reúnen en la página **Pendientes** del visor, con un enlace a la sección donde están. Al quitar el aviso del `.md`, desaparece de esa lista:

```md
> **Por validar.** Confirmar el puerto local antes de publicar.

> **En desarrollo.** El listado de sucursales aún muestra datos de ejemplo.
```

## Diagramas

Un bloque de código con el lenguaje `mermaid` se dibuja como diagrama:

````md
```mermaid
flowchart LR
  accTitle: Publicación del contenido
  Contenido --> Build --> Sitio
```
````

- La sintaxis es la de [Mermaid](https://mermaid.js.org/intro/). `accTitle` es opcional y describe el diagrama a los lectores de pantalla.
- No fijes colores ni temas dentro del bloque: el diagrama sigue el tema claro u oscuro del visor.
- El build no comprueba la sintaxis. Un bloque con errores muestra el aviso "Diagrama no válido" y su código: revisa la página antes de publicar.
