---
title: Nombre del comercio
summary: Qué valida el grupo Nombre del comercio, su endpoint y de dónde salen las palabras bloqueadas.
---
# Nombre del comercio

Qué valida el grupo Nombre del comercio, qué endpoint tiene y de dónde salen las palabras que bloquea.

## Qué es

Antes de aceptar el nombre de un comercio, el portal puede preguntar si es válido. El servicio revisa que el nombre no tenga palabras de una lista de palabras bloqueadas y que pase sus reglas de calidad del texto.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/commerce/validate-name` | Valida el nombre de la cabecera `commerceName` y dice si es válido | [Validar nombre del comercio](validar-nombre.md) |

## Dónde se guarda

El endpoint no guarda el nombre. Lee las palabras bloqueadas de la [caché de palabras bloqueadas](../../arquitectura/datos.md#caché-de-palabras-bloqueadas) o, si no están, de la [tabla de palabras bloqueadas](../../arquitectura/datos.md#tabla-de-palabras-bloqueadas).
