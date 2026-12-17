---
title: Regiones públicas
summary: Qué devuelve el grupo Regiones públicas, sus tres endpoints y de dónde salen los departamentos y municipios.
---
# Regiones públicas

Qué devuelve el grupo Regiones públicas, qué endpoints tiene y de dónde salen los datos.

## Qué es

Los departamentos y municipios de Colombia que usa el portal en sus formularios. Este grupo los entrega a quien presente un `clientid` cifrado que coincida con el de la configuración. Además, permite consultar una ciudad por su código.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/regions/public/departments` | Devuelve los departamentos, si el `clientid` es válido | [Listar departamentos (pública)](listar-departamentos.md) |
| GET | `/v1/regions/public/municipality/{departmentCode}` | Devuelve los municipios de un departamento, si el `clientid` es válido | [Listar municipios (pública)](listar-municipios.md) |
| GET | `/v1/regions/public/queryCity` | Devuelve el municipio y el departamento del código DANE de la cabecera `cityid`, leyendo la tabla de regiones | [Consultar ciudad](consultar-ciudad.md) |

## Dónde se guarda

En la [tabla de regiones](../../arquitectura/datos.md#tabla-de-regiones), con copias en la [caché de departamentos](../../arquitectura/datos.md#caché-de-departamentos) y la [caché de municipios](../../arquitectura/datos.md#caché-de-municipios). Los endpoints solo escriben en la caché cuando no encuentran el dato.

Ficha en el diccionario de datos: [Tabla de regiones](../../arquitectura/datos.md#tabla-de-regiones), [Caché de departamentos](../../arquitectura/datos.md#caché-de-departamentos), [Caché de municipios](../../arquitectura/datos.md#caché-de-municipios).
