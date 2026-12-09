---
title: Actualizar nombre de sucursal
summary: POST /v1/qr/branch-office/{merchantId}/name
---
# Actualizar nombre de sucursal

`POST /v1/qr/branch-office/{merchantId}/name`

## Qué hace

Cambia el nombre de una sucursal existente, buscándola por su `merchantId` ([BranchController.java · 50-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L50-L56)). Solo cambia la tabla local: no avisa al proveedor.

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

Clase `UpdateBranchNameRequestDto` ([UpdateBranchNameRequestDto.java · 7-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/request/UpdateBranchNameRequestDto.java#L7-L13)).

| Campo | Tipo | Obligatorio | Validaciones |
|---|---|---|---|
| `branchName` | string | No declarado | Ninguna. Si llega nulo o vacío, se guarda así. |

```json
{
  "branchName": "Sucursal Ejemplo Sur"
}
```

## Respuestas

### Éxito

**HTTP 200** ([UpdateBranchNameByMerchantIdHandler.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L29-L31), [UpdateBranchResponseDto.java · 7-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/UpdateBranchResponseDto.java#L7-L13)).

```json
{
  "statusCode": "200"
}
```

### Errores

| HTTP | Cuándo ocurre | Mensaje o cuerpo |
|---|---|---|
| 400 | No hay sucursal con ese `merchantId`. | `{"statusCode": "400", "message": "Branch profile not found"}` ([UpdateBranchNameByMerchantIdHandler.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L25-L27), [BranchProfileExceptionHandler.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L17-L30)). |
| 500 | Falla la consulta o la escritura en DynamoDB, o el body no llega. | Texto plano: `Error, please wait a few minutes before you try again.` ([GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35)). |

> **Por validar.** El caso "el body no llega". Si Micronaut acepta la petición sin body, `request.getBranchName()` lanza un error de nulo y se responde 500; si Micronaut la rechaza antes, la respuesta la da el framework. Ver [Errores comunes](../index.md#errores-comunes).

## Recorrido interno

```mermaid
sequenceDiagram
  accTitle: Cambio de nombre de una sucursal
  participant C as BranchController
  participant H as UpdateBranchNameByMerchantIdHandler
  participant R as BranchProfileDynamoRepository
  participant D as DynamoDB
  participant E as BranchProfileExceptionHandler
  C->>H: execute(merchantId, requestDto)
  H->>R: updateBranchNameByMerchantId(merchantId, branchName)
  R->>D: query en merchant-index
  D-->>R: primera fila o vacío
  alt encontrada
    R->>D: updateItem con branchName y updatedAt
    R-->>H: modelo actualizado
    H-->>C: statusCode 200
  else no encontrada
    H->>E: BranchProfileException
    E-->>C: HTTP 400 con ErrorCode
  end
```

1. El controlador pasa el `merchantId` y el body al handler ([BranchController.java · 50-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L50-L56)).
2. El repositorio busca la primera fila con ese `merchantId` en `merchant-index` ([BranchProfileDynamoRepository.java · 102-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L102-L110)).
3. Si la encuentra, cambia `branchName` y `updatedAt` y llama a `updateItem` ([BranchProfileDynamoRepository.java · 70-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L70-L82)).
4. Si no la encuentra, el handler lanza `BranchProfileException` con `BRANCH_NOT_FOUND` ([UpdateBranchNameByMerchantIdHandler.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L25-L27), [BranchProfileState.java · 10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/exception/BranchProfileState.java#L10)).
5. Si todo sale bien, responde `statusCode` `"200"` ([UpdateBranchNameByMerchantIdHandler.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L29-L31)).

## Efectos

- **Base de datos.** Un `updateItem` sobre la fila encontrada, con el nuevo `branchName` y la fecha en `updatedAt`. La fila se escribe completa a partir de lo leído ([BranchProfileDynamoRepository.java · 74-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L74-L81)).
- **Llamadas externas.** Ninguna. El nombre no se actualiza en el proveedor.
- **Publica.** Nada.

## Evidencia

- Controlador: [BranchController.java · 50-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L50-L56)
- Handler: [UpdateBranchNameByMerchantIdHandler.java · 14-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L14-L33)
- Repositorio: [BranchProfileDynamoRepository.java · 70-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L70-L82)
- Manejador de error: [BranchProfileExceptionHandler.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L17-L30)

[Volver a Sucursales](index.md)
