---
title: Sucursales
summary: Lo común a los cinco endpoints de branch-office: cómo se registra una sucursal, dónde se guarda y qué falta confirmar.
---
# Sucursales

Los cinco endpoints de esta sección viven en `BranchController`, bajo la ruta `/v1/qr/branch-office` ([BranchController.java · 22-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L22-L30)). Gestionan las sucursales de un comercio: una sucursal se registra en un proveedor externo, que le asigna un `merchantId`, y después se guarda en la tabla de sucursales de DynamoDB.

Lo común a los cinco:

- Ninguno está en `api-docs.json`. Ver [Autenticación](../index.md#autenticación).
- Ninguno lee cabeceras propias. Solo se leen las de traza comunes a todo el servicio ([Cabeceras comunes](../index.md#cabeceras-comunes)).
- Los bodies no tienen validaciones: el controlador no usa `@Valid` y las clases no tienen anotaciones de validación.
- La tabla de DynamoDB tiene como clave `pk = BRANCH#<branchId>` y `sk = METADATA`, y tres índices: `merchant-index` (por `merchantId`), `commerce-index` (por `commerceId` y `cityId`) y `city-index` (por `commerceId#cityId`) ([BranchProfileTable.java · 14-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L14-L77)). El nombre de la tabla sale del parámetro `qr.branch.dynamodb.name` ([QrRielesParamStore.java · 41-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L41-L42)).

> **Por validar.** Quién llama a estos endpoints. El código no lo indica, y no aparecen en el contrato del API Gateway.

> **Por validar.** Si las respuestas omiten los campos vacíos o nulos. Depende de la configuración de serialización de Micronaut 3.6, que este repositorio no fija. Los ejemplos muestran solo los campos que el código llena.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/qr/branch-office/register` | Registra una sucursal en el proveedor y la guarda en DynamoDB. | [Registrar sucursal](registrar.md) |
| GET | `/v1/qr/branch-office/{merchantId}` | Consulta una sucursal por su `merchantId`. | [Consultar sucursal](consultar.md) |
| GET | `/v1/qr/branch-office/commerce/{commerceId}` | Lista las sucursales de un comercio. | [Listar sucursales de un comercio](listar-por-comercio.md) |
| POST | `/v1/qr/branch-office/{merchantId}/name` | Cambia el nombre de una sucursal. | [Actualizar nombre de sucursal](actualizar-nombre.md) |
| POST | `/v1/qr/branch-office/{merchantId}/account` | Cambia la cuenta bancaria de una sucursal. | [Actualizar cuenta de sucursal](actualizar-cuenta.md) |
