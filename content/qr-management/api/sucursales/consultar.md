---
title: Consultar sucursal
summary: Consulta una sucursal por su merchantId.
---
# Consultar sucursal

`GET /v1/qr/branch-office/{merchantId}`

## Qué hace

Devuelve el detalle de una sucursal buscándola por su `merchantId` ([BranchController.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L38-L42)).

> **Por validar.** Quién llama a este endpoint.

## Petición

### Cabeceras

No lee cabeceras propias.

### Parámetros

**De ruta.**

| Parámetro | Tipo | Obligatorio | Para qué | Ejemplo |
|---|---|---|---|---|
| `merchantId` | string | Sí | Identificador que el proveedor asignó a la sucursal al registrarla. | `MERCHANT-EJEMPLO-01` |

**De consulta.** No tiene.

### Body

No tiene.

## Respuestas

El endpoint responde **HTTP 200 también cuando la sucursal no existe**. El resultado está en `statusCode` ([FindBranchByMerchantIdHandler.java · 19-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchByMerchantIdHandler.java#L19-L25)).

### Éxito

**HTTP 200 con `statusCode` `"200"`** ([BranchProfileResponseFactory.java · 11-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileResponseFactory.java#L11-L33), [BranchProfileResponseDto.java · 7-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/BranchProfileResponseDto.java#L7-L31)).

```json
{
  "statusCode": "200",
  "message": "Ok",
  "branchId": "00000000-0000-0000-0000-000000000001",
  "merchantId": "MERCHANT-EJEMPLO-01",
  "branchName": "Sucursal Ejemplo Norte",
  "commerceId": "COMERCIO-EJEMPLO-01",
  "cityId": "00000",
  "cityName": "Ciudad Ejemplo",
  "daneCode": "00000",
  "address": "Calle 00 # 00-00",
  "bankId": "0000",
  "accountNumber": "0000000000",
  "accountType": "TIPO-CUENTA-EJEMPLO",
  "adminBranchId": "ADMIN-EJEMPLO-01",
  "adminBranchName": "Administrador Ejemplo",
  "status": "ACTIVE",
  "createdBy": "usuario.ejemplo",
  "createdAt": "2000-01-01T00:00:00.000",
  "updatedAt": "2000-01-01T00:00:00.000"
}
```

Las fechas usan el formato `yyyy-MM-dd'T'HH:mm:ss.SSS`, sin zona horaria ([CommonConstant.java · 79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L79), [CommonConstant.java · 155](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L155)).

### Errores

| HTTP | Cuándo ocurre | Mensaje o cuerpo |
|---|---|---|
| 200 | No hay sucursal con ese `merchantId`. | `{"statusCode": "404", "message": "Branch profile not found"}` ([BranchProfileResponseFactory.java · 35-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileResponseFactory.java#L35-L40)). |
| 500 | Falla la consulta a DynamoDB. | Texto plano: `Error, please wait a few minutes before you try again.` ([GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35)). |

## Recorrido interno

```mermaid
sequenceDiagram
  accTitle: Consulta de una sucursal por merchantId
  participant C as BranchController
  participant H as FindBranchByMerchantIdHandler
  participant R as BranchProfileDynamoRepository
  participant D as DynamoDB
  participant F as BranchProfileResponseFactory
  C->>H: execute(merchantId)
  H->>R: findByMerchantId(merchantId)
  R->>D: query en merchant-index
  D-->>R: filas
  R-->>H: primera fila o vacío
  alt encontrada
    H->>F: buildFromModel(model)
  else no encontrada
    H->>F: buildNotFound()
  end
  H-->>C: BranchProfileResponseDto
```

1. El controlador pasa el `merchantId` al handler ([BranchController.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L38-L42)).
2. El repositorio consulta el índice `merchant-index` y se queda con la primera fila ([BranchProfileDynamoRepository.java · 51-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L51-L55), [BranchProfileDynamoRepository.java · 102-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L102-L110)).
3. Si la encuentra, el handler la convierte en la respuesta completa; si no, arma la respuesta `404` dentro del cuerpo ([FindBranchByMerchantIdHandler.java · 20-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchByMerchantIdHandler.java#L20-L25)).

Si dos filas comparten `merchantId` (por ejemplo, por un registro repetido), devuelve solo una, y el código no fija cuál.

## Efectos

- **Base de datos.** Solo lectura: un `query` en `merchant-index`.
- **Llamadas externas.** Ninguna.
- **Publica.** Nada.

## Evidencia

- Controlador: [BranchController.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L38-L42)
- Handler: [FindBranchByMerchantIdHandler.java · 11-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchByMerchantIdHandler.java#L11-L26)
- Factoría de respuesta: [BranchProfileResponseFactory.java · 8-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileResponseFactory.java#L8-L41)
- Repositorio: [BranchProfileDynamoRepository.java · 51-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L51-L55)

[Volver a Sucursales](index.md)
