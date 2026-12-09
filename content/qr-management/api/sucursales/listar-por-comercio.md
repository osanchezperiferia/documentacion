---
title: Listar sucursales de un comercio
summary: Lista las sucursales de un comercio.
---
# Listar sucursales de un comercio

`GET /v1/qr/branch-office/commerce/{commerceId}`

## Qué hace

Lista las sucursales de un comercio, con un resumen de cada una.

> **Por validar.** Quién llama a este endpoint.

## Petición

### Cabeceras

No lee cabeceras propias.

### Parámetros

**De ruta.**

| Parámetro | Tipo | Obligatorio | Para qué | Ejemplo |
|---|---|---|---|---|
| `commerceId` | string | Sí | Comercio cuyas sucursales se listan. Es el `commerceId` con el que se registraron. | `COMERCIO-EJEMPLO-01` |

**De consulta.** No tiene.

### Body

No tiene.

## Respuestas

### Éxito

**HTTP 200 con una lista.** Cada elemento es un `BranchSummaryResponseDto`. Si el comercio no tiene sucursales, la lista llega vacía (`[]`).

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

El resumen no incluye `merchantId`.

### Errores

| HTTP | Cuándo ocurre | Mensaje o cuerpo |
|---|---|---|
| 500 | Falla la consulta a DynamoDB. | Texto plano: `Error, please wait a few minutes before you try again.`. |

## Recorrido interno

```mermaid
sequenceDiagram
  accTitle: Listado de sucursales de un comercio
  participant C as BranchController
  participant H as FindBranchesByCommerceIdHandler
  participant R as BranchProfileDynamoRepository
  participant D as DynamoDB
  participant F as BranchSummaryResponseFactory
  C->>H: execute(commerceId)
  H->>R: findAllByCommerceId(commerceId)
  R->>D: query en commerce-index, todas las páginas
  D-->>R: filas
  R-->>H: lista de BranchProfileModel
  H->>F: buildFromModel por cada fila
  H-->>C: lista de BranchSummaryResponseDto
```

1. El controlador pasa el `commerceId` al handler.
2. El repositorio consulta `commerce-index` por `commerceId` y recorre todas las páginas del resultado.
3. El handler convierte cada fila en un resumen.

El listado no filtra por `status` y no está paginado: devuelve todas las sucursales del comercio. El orden lo da el índice, que usa `cityId` como clave de orden.

## Efectos

- **Base de datos.** Solo lectura: un `query` en `commerce-index`.
- **Llamadas externas.** Ninguna.
- **Publica.** Nada.

[Volver a Sucursales](index.md)
