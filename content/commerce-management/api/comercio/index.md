---
title: Comercio
summary: Qué hace el grupo Comercio, sus dos endpoints y dónde guarda el comercio que registra.
---
# Comercio

Qué hace el grupo Comercio, qué endpoints tiene y dónde se guarda lo que registra.

## Qué es

El grupo reúne dos tareas sueltas del controlador `CommerceController`. Una registra un comercio con sus datos básicos y devuelve su identificador. La otra devuelve la lista de bancos que aplica según el tipo de persona: natural o jurídica.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/commerce/save` | Registra un comercio en la tabla de comercios y devuelve su identificador | [Registrar comercio](registrar.md) |
| GET | `/v1/commerce/bank` | Devuelve la lista de bancos para el tipo de persona de la cabecera `personType` | [Listar bancos](listar-bancos.md) |

## Dónde se guarda

El registro escribe en la [tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios). La lista de bancos no guarda nada.

Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
