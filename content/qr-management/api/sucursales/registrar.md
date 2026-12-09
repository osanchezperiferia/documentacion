---
title: Registrar sucursal
summary: Registra una sucursal en el proveedor y la guarda en DynamoDB.
---
# Registrar sucursal

`POST /v1/qr/branch-office/register`

## Qué hace

Registra una sucursal en el servicio externo de registro de sucursales. Si el registro sale bien, guarda la sucursal en DynamoDB con el `merchantId` que devuelve ese servicio ([BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36)).

> **Por validar.** Quién llama a este endpoint.

## Petición

### Cabeceras

No lee cabeceras propias. Los datos que el servicio externo recibe como cabeceras (IP, documento, banco, user agent) llegan en el body.

### Parámetros

**De ruta y de consulta.** No tiene.

### Body

Clase `RegisterBranchRequestDto` ([RegisterBranchRequestDto.java · 8-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/request/RegisterBranchRequestDto.java#L8-L33)). Todos los campos son texto y ninguno tiene validación declarada. La columna "Para qué" dice dónde se usa cada uno.

| Campo | Tipo | Obligatorio | Para qué | Validaciones |
|---|---|---|---|---|
| `ipAddress` | string | No declarado | Cabecera `Client-IP` hacia el proveedor. | Ninguna. |
| `documentType` | string | No declarado | Cabecera `DocumentType` hacia el proveedor. | Ninguna. |
| `identification` | string | No declarado | Cabecera `Identification` hacia el proveedor. | Ninguna. |
| `merchantId` | string | No declarado | Cabecera `X-KeyAcctId` hacia el proveedor. No se guarda: se guarda el `merchantId` que devuelve el proveedor. | Ninguna. |
| `accountType` | string | No declarado | Tipo de cuenta de la sucursal. Va al proveedor y se guarda. | Ninguna. |
| `accountNumber` | string | No declarado | Número de cuenta. Va al proveedor y se guarda. | Ninguna. |
| `nameCommerce` | string | No declarado | Nombre de la sucursal. Va al proveedor y se guarda como `branchName`. | Ninguna. |
| `bankId` | string | No declarado | Banco. Va al proveedor como cabecera `X-CompanyId` y en el body, y se guarda. | Ninguna. |
| `address` | string | **Sí, en la práctica** | Dirección. Se parte en el primer espacio: la primera palabra va como `Address` y el resto como `AddressNumber`. Se guarda completa. | Si es nula o no tiene espacios, la petición falla con 500. |
| `daneCode` | string | No declarado | Solo se guarda. | Ninguna. |
| `cityId` | string | No declarado | Va al proveedor como `DaneCode` y se guarda como `cityId`. | Ninguna. |
| `cityName` | string | No declarado | Solo se guarda. | Ninguna. |
| `country` | string | No | No se usa. El país enviado al proveedor es siempre `CO`. | Ninguna. |
| `partnerBankId` | string | No | No se usa. | Ninguna. |
| `legalRepresentativeName` | string | No declarado | Nombre del representante legal, hacia el proveedor. | Ninguna. |
| `adminBranchId` | string | No declarado | Solo se guarda. | Ninguna. |
| `adminBranchName` | string | No declarado | Solo se guarda. | Ninguna. |
| `commerceId` | string | No declarado | Comercio dueño de la sucursal. Se guarda y sirve para listar sus sucursales. | Ninguna. |
| `createdBy` | string | No declarado | Usuario que crea la sucursal. Solo se guarda. | Ninguna. |
| `userAgent` | string | No declarado | Cabecera `User-Agent` hacia el proveedor. | Ninguna. |

Evidencia del uso de cada campo: [RegisterBranchHeadersFactory.java · 23-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchHeadersFactory.java#L23-L45), [RegisterBranchBodyFactory.java · 11-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchBodyFactory.java#L11-L42), [BranchProfileBodyFactory.java · 15-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileBodyFactory.java#L15-L39).

> **Por validar.** Los valores permitidos de `documentType`, `accountType`, `bankId` y `cityId`. Los define el proveedor externo, no este servicio.

```json
{
  "ipAddress": "203.0.113.10",
  "documentType": "TIPO-DOC-EJEMPLO",
  "identification": "000000001",
  "merchantId": "MERCHANT-EJEMPLO-01",
  "accountType": "TIPO-CUENTA-EJEMPLO",
  "accountNumber": "0000000000",
  "nameCommerce": "Sucursal Ejemplo Norte",
  "bankId": "0000",
  "address": "Calle 00 # 00-00",
  "daneCode": "00000",
  "cityId": "00000",
  "cityName": "Ciudad Ejemplo",
  "legalRepresentativeName": "Persona Ejemplo",
  "adminBranchId": "ADMIN-EJEMPLO-01",
  "adminBranchName": "Administrador Ejemplo",
  "commerceId": "COMERCIO-EJEMPLO-01",
  "createdBy": "usuario.ejemplo",
  "userAgent": "AgenteEjemplo/1.0"
}
```

## Respuestas

El controlador devuelve el objeto sin elegir código HTTP, así que la respuesta es **HTTP 200 también cuando el registro falla**. El resultado real está en el campo `statusCode` del cuerpo ([BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36), [RegisterBranchResponseDto.java · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/RegisterBranchResponseDto.java#L6-L13)).

### Éxito

**HTTP 200 con `statusCode` `"201"`.** El proveedor respondió 201 y devolvió un `merchantId` ([RegisterBranchConsumerHttp.java · 102-131](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L102-L131)).

```json
{
  "statusCode": "201",
  "message": "",
  "branchInfo": {
    "enrollmentId": "ENROLL-EJEMPLO-01",
    "merchantId": "MERCHANT-EJEMPLO-01",
    "xRequestId": "00000000-0000-0000-0000-000000000000"
  }
}
```

> **Por validar.** El nombre con el que se serializa `xRequestId`. El campo se llama así en `BranchInfoDto` y Lombok genera `getXRequestId`; según la convención de nombres de Jackson, el JSON podría mostrarlo como `xrequestId` ([BranchInfoDto.java · 9-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/BranchInfoDto.java#L9-L20)). `BranchInfoDto` también tiene un campo `status` que este flujo no llena.

### Errores

| HTTP | `statusCode` en el cuerpo | Cuándo ocurre | Mensaje o cuerpo |
|---|---|---|---|
| 200 | El código del proveedor | El proveedor responde un código distinto de 201 sin lanzar error. | `message`: la descripción de estado del proveedor, o `"Unknown error from provider"` si no la trae ([RegisterBranchConsumerHttp.java · 86-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L86-L100)). |
| 200 | El código HTTP de error del proveedor | El proveedor responde con error HTTP (4xx o 5xx). | `message`: el mensaje de la excepción del cliente HTTP ([RegisterBranchConsumerHttp.java · 49-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L49-L52)). |
| 200 | `"206"` | El proveedor responde 201 pero sin `merchantId`. No se guarda nada. | `"Missing branch identifier in response"` ([RegisterBranchConsumerHttp.java · 108-122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L108-L122)). |
| 200 | `"400"` | La respuesta del proveedor no es un JSON legible. | `message`: el error de lectura del JSON ([RegisterBranchConsumerHttp.java · 54-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L54-L56)). |
| 200 | `"408"` | Se agota el tiempo de espera al llamar al proveedor. | `message`: el mensaje de la excepción, o `"unknown error"` ([RegisterBranchConsumerHttp.java · 58-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L58-L63), [RegisterBranchConsumerHttp.java · 140-145](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L140-L145)). |
| 200 | `"500"` | Cualquier otro error al llamar al proveedor. | Igual que el anterior. |
| 500 | No aplica | `address` es nula o no tiene espacios, o falla la escritura en DynamoDB. | Texto plano: `Error, please wait a few minutes before you try again.` ([RegisterBranchBodyFactory.java · 13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchBodyFactory.java#L13), [GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35)). |

> **Importante.** Si DynamoDB falla después de que el proveedor registró la sucursal, el cliente recibe 500 pero la sucursal ya existe en el proveedor y no queda en la tabla. El código no reintenta ni deshace el registro ([RegisterBranchHandler.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L38-L42)).

## Recorrido interno

```mermaid
sequenceDiagram
  accTitle: Registro de una sucursal
  participant C as BranchController
  participant H as RegisterBranchHandler
  participant F as Factorías
  participant S as RegisterBranchService
  participant P as RegisterBranchConsumerHttp
  participant X as Servicio de registro de sucursales
  participant R as BranchProfileDynamoRepository
  participant D as DynamoDB
  C->>H: execute(requestDto)
  H->>F: arma cabeceras y body de salida
  H->>S: execute(headers, body)
  S->>P: registerBranch(headers, body)
  P->>X: POST con cabeceras y body
  X-->>P: respuesta y estado HTTP
  P-->>H: RegisterBranchResponseDto
  alt statusCode 201 y merchantId presente
    H->>F: arma BranchProfileModel
    H->>R: upsert(model)
    R->>D: putItem
  end
  H-->>C: RegisterBranchResponseDto
```

1. El controlador recibe el body y llama al handler ([BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36)).
2. El handler arma las cabeceras de salida. Mezcla datos del body con valores de configuración: referencia de cámara, API key e id del API Gateway del proveedor. Añade la fecha, el canal `AVALPAY`, un `X-Request-ID` nuevo y el origen ([RegisterBranchHeadersFactory.java · 23-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchHeadersFactory.java#L23-L45)).
3. El handler arma el body de salida: nombre, banco, `MDR` `"0"`, venta presencial y no presencial en `true`, dirección partida en dos, país `CO`, cuenta y representante legal ([RegisterBranchBodyFactory.java · 11-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchBodyFactory.java#L11-L42), [RegisterBranchRequestBody.java · 10-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/request/branch/RegisterBranchRequestBody.java#L10-L34)).
4. El servicio pasa la llamada al puerto `RegisterBranchConsumer` ([RegisterBranchService.java · 17-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RegisterBranchService.java#L17-L21)).
5. El adaptador HTTP hace un `POST` bloqueante a la URL del parámetro `qr.branch.register.api` ([RegisterBranchConsumerHttp.java · 39-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L39-L73), [QrRielesParamStore.java · 38-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L38-L39)).
6. El adaptador convierte la respuesta. Solo un 201 con `merchantId` es éxito; cualquier otro caso devuelve un objeto con el código de error, sin lanzar excepción ([RegisterBranchConsumerHttp.java · 75-145](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L75-L145)).
7. Si la respuesta tiene `statusCode` `"201"` y un `merchantId` no vacío, el handler arma la sucursal con un `branchId` nuevo (UUID), estado `ACTIVE` y fechas de creación y actualización, y la guarda ([RegisterBranchHandler.java · 40-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L40-L53), [BranchProfileBodyFactory.java · 15-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileBodyFactory.java#L15-L39)).
8. El repositorio escribe el registro con `putItem` ([BranchProfileDynamoRepository.java · 43-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L43-L49)).
9. El handler devuelve la respuesta del proveedor tal cual.

```mermaid
flowchart TD
  accTitle: Decisiones del registro de una sucursal
  A[Llega el body] --> B{address tiene un espacio}
  B -- No --> E500[HTTP 500 texto plano]
  B -- Sí --> C[POST al servicio de registro]
  C --> D{Respuesta 201}
  D -- No --> F[HTTP 200 con statusCode de error]
  D -- Sí --> G{Trae merchantId}
  G -- No --> H[HTTP 200 con statusCode 206]
  G -- Sí --> I[Guarda en DynamoDB]
  I --> J{putItem sin error}
  J -- No --> E500
  J -- Sí --> K[HTTP 200 con statusCode 201]
```

## Efectos

- **Base de datos.** Un `putItem` en la tabla de sucursales, solo si el registro sale bien. Como la clave usa un `branchId` nuevo cada vez, registrar dos veces la misma sucursal crea dos filas ([BranchProfileDynamoRepository.java · 112-135](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L112-L135), [BranchProfileBodyFactory.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileBodyFactory.java#L21)).
- **Llamadas externas.** Un `POST` al servicio de registro de sucursales.
- **Publica.** Nada en colas.

## Evidencia

- Controlador: [BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36)
- Handler: [RegisterBranchHandler.java · 18-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L18-L54)
- Servicio: [RegisterBranchService.java · 11-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RegisterBranchService.java#L11-L22)
- Cliente externo: [RegisterBranchConsumerHttp.java · 30-146](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L30-L146)
- Repositorio: [BranchProfileDynamoRepository.java · 43-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L43-L49)

[Volver a Sucursales](index.md)
