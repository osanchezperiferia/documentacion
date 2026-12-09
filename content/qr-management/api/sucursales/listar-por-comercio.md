---
title: Listar sucursales de un comercio
summary: GET /v1/qr/branch-office/commerce/{commerceId}
---
# Listar sucursales de un comercio

`GET /v1/qr/branch-office/commerce/{commerceId}`

## Qué hace

Lista las sucursales de un comercio, con un resumen de cada una ([BranchController.java · 44-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L44-L48)).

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

**HTTP 200 con una lista.** Cada elemento es un `BranchSummaryResponseDto` ([BranchSummaryResponseDto.java · 7-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/BranchSummaryResponseDto.java#L7-L18), [BranchSummaryResponseFactory.java · 10-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchSummaryResponseFactory.java#L10-L19)). Si el comercio no tiene sucursales, la lista llega vacía (`[]`).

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
| 500 | Falla la consulta a DynamoDB. | Texto plano: `Error, please wait a few minutes before you try again.` ([GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35)). |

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

1. El controlador pasa el `commerceId` al handler ([BranchController.java · 44-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L44-L48)).
2. El repositorio consulta `commerce-index` por `commerceId` y recorre todas las páginas del resultado ([BranchProfileDynamoRepository.java · 57-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L57-L68)).
3. El handler convierte cada fila en un resumen ([FindBranchesByCommerceIdHandler.java · 22-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchesByCommerceIdHandler.java#L22-L28)).

El listado no filtra por `status` y no está paginado: devuelve todas las sucursales del comercio. El orden lo da el índice, que usa `cityId` como clave de orden ([BranchProfileTable.java · 55-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L55-L64)).

## Efectos

- **Base de datos.** Solo lectura: un `query` en `commerce-index`.
- **Llamadas externas.** Ninguna.
- **Publica.** Nada.

## Evidencia

- Controlador: [BranchController.java · 44-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L44-L48)
- Handler: [FindBranchesByCommerceIdHandler.java · 14-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchesByCommerceIdHandler.java#L14-L29)
- Factoría de respuesta: [BranchSummaryResponseFactory.java · 7-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchSummaryResponseFactory.java#L7-L20)
- Repositorio: [BranchProfileDynamoRepository.java · 57-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L57-L68)

[Volver a Sucursales](index.md)
