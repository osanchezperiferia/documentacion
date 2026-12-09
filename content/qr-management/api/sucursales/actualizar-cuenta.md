---
title: Actualizar cuenta de sucursal
summary: POST /v1/qr/branch-office/{merchantId}/account
---
# Actualizar cuenta de sucursal

`POST /v1/qr/branch-office/{merchantId}/account`

## Qué hace

Cambia la cuenta bancaria (tipo, número y banco) de una sucursal existente, buscándola por su `merchantId` ([BranchController.java · 58-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L58-L64)). Solo cambia la tabla local: no avisa al proveedor.

> **Por validar.** Quién llama a este endpoint.

## Petición

### Cabeceras

No lee cabeceras propias.

### Parámetros

**De ruta.**

| Parámetro | Tipo | Obligatorio | Para qué | Ejemplo |
|---|---|---|---|---|
| `merchantId` | string | Sí | Sucursal que se actualiza. | `MERCHANT-EJEMPLO-01` |

**De consulta.** No tiene.

### Body

Clase `UpdateBranchAccountRequestDto` ([UpdateBranchAccountRequestDto.java · 7-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/request/UpdateBranchAccountRequestDto.java#L7-L15)).

| Campo | Tipo | Obligatorio | Validaciones |
|---|---|---|---|
| `accountType` | string | No declarado | Ninguna. Si falta, llega nulo y se pasa nulo a DynamoDB. |
| `accountNumber` | string | No declarado | Ninguna. Si falta, llega nulo y se pasa nulo a DynamoDB. |
| `bankId` | string | No declarado | Ninguna. Si falta, llega nulo y se pasa nulo a DynamoDB. |

Los tres campos se sobrescriben siempre, aunque no lleguen en el body ([BranchProfileDynamoRepository.java · 92-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L92-L94)).

```json
{
  "accountType": "TIPO-CUENTA-EJEMPLO",
  "accountNumber": "0000000002",
  "bankId": "0000"
}
```

## Respuestas

### Éxito

**HTTP 200** ([UpdateBranchAccountByMerchantIdHandler.java · 34-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchAccountByMerchantIdHandler.java#L34-L36)).

```json
{
  "statusCode": "200"
}
```

### Errores

| HTTP | Cuándo ocurre | Mensaje o cuerpo |
|---|---|---|
| 400 | No hay sucursal con ese `merchantId`. | `{"statusCode": "400", "message": "Branch profile not found"}` ([UpdateBranchAccountByMerchantIdHandler.java · 25-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchAccountByMerchantIdHandler.java#L25-L32), [BranchProfileExceptionHandler.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L17-L30)). |
| 500 | Falla la consulta o la escritura en DynamoDB, o el body no llega. | Texto plano: `Error, please wait a few minutes before you try again.` ([GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35)). |

> **Por validar.** El caso "el body no llega", igual que en el cambio de nombre. Ver [Errores comunes](../index.md#errores-comunes).

> **Por validar.** Si un atributo nulo en `updateItem` borra el valor guardado o lo deja como estaba. Depende del modo de actualización por defecto del cliente mejorado de DynamoDB, que el código no fija.

## Recorrido interno

```mermaid
sequenceDiagram
  accTitle: Cambio de cuenta de una sucursal
  participant C as BranchController
  participant H as UpdateBranchAccountByMerchantIdHandler
  participant R as BranchProfileDynamoRepository
  participant D as DynamoDB
  participant E as BranchProfileExceptionHandler
  C->>H: execute(merchantId, requestDto)
  H->>R: updateBranchAccountByMerchantId(merchantId, tipo, número, banco)
  R->>D: query en merchant-index
  D-->>R: primera fila o vacío
  alt encontrada
    R->>D: updateItem con cuenta, banco y updatedAt
    R-->>H: modelo actualizado
    H-->>C: statusCode 200
  else no encontrada
    H->>E: BranchProfileException
    E-->>C: HTTP 400 con ErrorCode
  end
```

1. El controlador pasa el `merchantId` y el body al handler ([BranchController.java · 58-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L58-L64)).
2. El repositorio busca la primera fila con ese `merchantId` en `merchant-index` ([BranchProfileDynamoRepository.java · 102-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L102-L110)).
3. Si la encuentra, cambia `accountType`, `accountNumber`, `bankId` y `updatedAt`, y llama a `updateItem` ([BranchProfileDynamoRepository.java · 84-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L84-L100)).
4. Si no la encuentra, el handler lanza `BranchProfileException` con `BRANCH_NOT_FOUND` ([UpdateBranchAccountByMerchantIdHandler.java · 25-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchAccountByMerchantIdHandler.java#L25-L32)).
5. Si todo sale bien, responde `statusCode` `"200"` ([UpdateBranchAccountByMerchantIdHandler.java · 34-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchAccountByMerchantIdHandler.java#L34-L36)).

## Efectos

- **Base de datos.** Un `updateItem` sobre la fila encontrada, con la nueva cuenta, el banco y la fecha en `updatedAt` ([BranchProfileDynamoRepository.java · 90-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L90-L99)).
- **Llamadas externas.** Ninguna. La cuenta no se actualiza en el proveedor, que recibió la cuenta original al registrar la sucursal.
- **Publica.** Nada.

> **Por validar.** Si cambiar la cuenta solo en la tabla local es suficiente para que los pagos lleguen a la nueva cuenta. El proveedor guardó la cuenta del registro ([RegisterBranchBodyFactory.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchBodyFactory.java#L28-L36)) y este endpoint no lo actualiza.

## Evidencia

- Controlador: [BranchController.java · 58-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L58-L64)
- Handler: [UpdateBranchAccountByMerchantIdHandler.java · 14-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchAccountByMerchantIdHandler.java#L14-L38)
- Repositorio: [BranchProfileDynamoRepository.java · 84-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L84-L100)
- Manejador de error: [BranchProfileExceptionHandler.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L17-L30)

[Volver a Sucursales](index.md)
