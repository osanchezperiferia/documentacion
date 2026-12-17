---
title: Regiones
summary: Qué devuelve el grupo Regiones, sus dos endpoints y en qué se diferencia de Regiones públicas.
---
# Regiones

Qué devuelve el grupo Regiones, qué endpoints tiene y en qué se diferencia del grupo público.

## Qué es

Los mismos departamentos y municipios de Colombia que entrega [Regiones públicas](../regiones-publicas/index.md), pero sin pedir el `clientid`: estos endpoints no reciben cabeceras.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/regions/departments` | Devuelve los departamentos | [Listar departamentos](listar-departamentos.md) |
| GET | `/v1/regions/municipality/{departmentCode}` | Devuelve los municipios de un departamento | [Listar municipios](listar-municipios.md) |

## Dónde se guarda

En la [tabla de regiones](../../arquitectura/datos.md#tabla-de-regiones), con copias en la [caché de departamentos](../../arquitectura/datos.md#caché-de-departamentos) y la [caché de municipios](../../arquitectura/datos.md#caché-de-municipios).

Ficha en el diccionario de datos: [Tabla de regiones](../../arquitectura/datos.md#tabla-de-regiones), [Caché de departamentos](../../arquitectura/datos.md#caché-de-departamentos), [Caché de municipios](../../arquitectura/datos.md#caché-de-municipios).
