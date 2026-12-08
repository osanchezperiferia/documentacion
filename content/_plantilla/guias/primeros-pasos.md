---
title: Primeros pasos
summary: Página modelo con todo el formato disponible.
order: 1
tags: Guía, Modelo
---
# Primeros pasos

El primer `#` es el título: usa uno solo y ponlo al principio. Las secciones empiezan con `##` y aparecen en "En esta página".

## Avisos

> **Nota.** Información complementaria.

> **Importante.** Paso que no se debe omitir.

> **Advertencia.** Revisa las consecuencias antes de continuar.

> **Por validar.** Confirma este dato antes de publicar.

## Enlaces

- A otra página, con la ruta relativa de su archivo: [inicio del proyecto](../index.md).
- A un encabezado de esta página: [ver la tabla](#tabla).
- A un archivo adjunto: [descargar el CSV](datos.csv).
- A un sitio externo, que se abre en otra pestaña: [guía de Markdown](https://www.markdownguide.org/).

## Imágenes

![Esquema de ejemplo: el contenido pasa por el build y se publica](esquema.svg)

## Código

```json
{ "id": "mi-proyecto" }
```

## Tabla

| Campo | Obligatorio |
|---|---|
| `title` | No |
| `summary` | No |

## Diagramas

Un bloque de código `mermaid` se dibuja como diagrama.

```mermaid
flowchart LR
  Contenido --> Build --> Sitio
```
