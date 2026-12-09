---
title: Listar sucursales de un comercio
summary: Devuelve todas las sucursales de un comercio, con un resumen de cada una.
---
# Listar sucursales de un comercio

`GET /v1/qr/branch-office/commerce/{commerceId}`

Devuelve todas las sucursales de un comercio, con un resumen de cada una.

## Petición

### Cabeceras

Ninguna es obligatoria. El servicio usa estas para identificar la petición en los logs:

| Cabecera | Descripción |
|---|---|
| `x-amzn-requestid` | Identificador de la petición. |
| `X-Request-ID` | Se usa si no llega `x-amzn-requestid`. Si no llega ninguna de las dos, el servicio genera un identificador. |

### Parámetros

Solo tiene un parámetro de ruta; no lleva parámetros de consulta ni body.

| Parámetro de ruta | Descripción | Ejemplo |
|---|---|---|
| `commerceId` | Comercio cuyas sucursales se quieren listar. Es el `commerceId` con el que se registraron. | `COMERCIO-EJEMPLO-01` |

## Respuestas

| HTTP | Cuándo ocurre |
|---|---|
| 200 | Siempre que la consulta funcione. Si el comercio no tiene sucursales, la lista llega vacía (`[]`). |
| 500 | Falló la consulta a la tabla. |

### Lista de sucursales

```json
[
  {
    "branchId": "00000000-0000-0000-0000-000000000001",
    "branchName": "Sucursal Ejemplo Norte",
    "bankId": "0000",
    "accountType": "TIPO-CUENTA-EJEMPLO",
    "accountNumber": "0000000000",
    "adminBranchName": "Administrador Ejemplo"
  }
]
```

El resumen no incluye el `merchantId`. Para ver todos los datos de una sucursal, usa [Consultar sucursal](consultar.md).

### Error inesperado

El cuerpo es texto plano, no JSON:

```text
Error, please wait a few minutes before you try again.
```

## Cómo funciona

```mermaid
sequenceDiagram
  accTitle: Listado de las sucursales de un comercio
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de sucursales
  C->>S: GET /commerce/{commerceId}
  S->>D: Busca por commerceId
  D-->>S: Todas las sucursales del comercio
  S-->>C: Lista con un resumen de cada una
```

El servicio busca en el índice `commerce-index` y recorre todos los resultados. La lista no está paginada ni filtra por estado: incluye todas las sucursales del comercio, ordenadas por `cityId`.

## Qué cambia

Nada. Solo lee la tabla de sucursales.
