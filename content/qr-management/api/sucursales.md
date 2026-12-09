---
title: Sucursales
summary: Los cinco endpoints de branch-office para registrar, consultar y actualizar sucursales.
---
# Sucursales

Los cinco endpoints de esta página viven en `BranchController`, bajo la ruta `/v1/qr/branch-office` ([BranchController.java · 22-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L22-L30)). Gestionan las sucursales de un comercio: una sucursal se registra en un proveedor externo, que le asigna un `merchantId`, y después se guarda en la tabla de sucursales de DynamoDB.

Lo común a los cinco:

- Ninguno está en `api-docs.json`. Ver [Autenticación](index.md#autenticación).
- Ninguno lee cabeceras propias. Solo se leen las de traza comunes a todo el servicio ([Cabeceras comunes](index.md#cabeceras-comunes)).
- Los bodies no tienen validaciones: el controlador no usa `@Valid` y las clases no tienen anotaciones de validación.
- La tabla de DynamoDB tiene como clave `pk = BRANCH#<branchId>` y `sk = METADATA`, y tres índices: `merchant-index` (por `merchantId`), `commerce-index` (por `commerceId` y `cityId`) y `city-index` (por `commerceId#cityId`) ([BranchProfileTable.java · 14-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L14-L77)). El nombre de la tabla sale del parámetro `qr.branch.dynamodb.name` ([QrRielesParamStore.java · 41-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L41-L42)).

> **Por validar.** Quién llama a estos endpoints. El código no lo indica, y no aparecen en el contrato del API Gateway.

> **Por validar.** Si las respuestas omiten los campos vacíos o nulos. Depende de la configuración de serialización de Micronaut 3.6, que este repositorio no fija. Los ejemplos muestran solo los campos que el código llena.

## POST /v1/qr/branch-office/register

### Qué hace

Registra una sucursal en el servicio externo de registro de sucursales. Si el registro sale bien, guarda la sucursal en DynamoDB con el `merchantId` que devuelve ese servicio ([BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36)).

> **Por validar.** Quién llama a este endpoint.

### Petición

**Cabeceras.** No lee cabeceras propias. Los datos que el servicio externo recibe como cabeceras (IP, documento, banco, user agent) llegan en el body.

**Parámetros de ruta y de consulta.** No tiene.

**Body.** Clase `RegisterBranchRequestDto` ([RegisterBranchRequestDto.java · 8-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/request/RegisterBranchRequestDto.java#L8-L33)). Todos los campos son texto y ninguno tiene validación declarada. La columna "Para qué" dice dónde se usa cada uno.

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

### Respuestas

El controlador devuelve el objeto sin elegir código HTTP, así que la respuesta es **HTTP 200 también cuando el registro falla**. El resultado real está en el campo `statusCode` del cuerpo ([BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36), [RegisterBranchResponseDto.java · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/RegisterBranchResponseDto.java#L6-L13)).

**Éxito: HTTP 200 con `statusCode` `"201"`.** El proveedor respondió 201 y devolvió un `merchantId` ([RegisterBranchConsumerHttp.java · 102-131](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L102-L131)).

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

**Errores.**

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

### Recorrido interno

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

### Efectos

- **Base de datos.** Un `putItem` en la tabla de sucursales, solo si el registro sale bien. Como la clave usa un `branchId` nuevo cada vez, registrar dos veces la misma sucursal crea dos filas ([BranchProfileDynamoRepository.java · 112-135](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L112-L135), [BranchProfileBodyFactory.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileBodyFactory.java#L21)).
- **Llamadas externas.** Un `POST` al servicio de registro de sucursales.
- **Publica.** Nada en colas.

### Evidencia

- Controlador: [BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36)
- Handler: [RegisterBranchHandler.java · 18-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L18-L54)
- Servicio: [RegisterBranchService.java · 11-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RegisterBranchService.java#L11-L22)
- Cliente externo: [RegisterBranchConsumerHttp.java · 30-146](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L30-L146)
- Repositorio: [BranchProfileDynamoRepository.java · 43-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L43-L49)

## GET /v1/qr/branch-office/{merchantId}

### Qué hace

Devuelve el detalle de una sucursal buscándola por su `merchantId` ([BranchController.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L38-L42)).

> **Por validar.** Quién llama a este endpoint.

### Petición

**Cabeceras.** No lee cabeceras propias.

**Parámetros de ruta.**

| Parámetro | Tipo | Obligatorio | Para qué | Ejemplo |
|---|---|---|---|---|
| `merchantId` | string | Sí | Identificador que el proveedor asignó a la sucursal al registrarla. | `MERCHANT-EJEMPLO-01` |

**Parámetros de consulta.** No tiene.

**Body.** No tiene.

### Respuestas

El endpoint responde **HTTP 200 también cuando la sucursal no existe**. El resultado está en `statusCode` ([FindBranchByMerchantIdHandler.java · 19-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchByMerchantIdHandler.java#L19-L25)).

**Éxito: HTTP 200 con `statusCode` `"200"`** ([BranchProfileResponseFactory.java · 11-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileResponseFactory.java#L11-L33), [BranchProfileResponseDto.java · 7-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/BranchProfileResponseDto.java#L7-L31)).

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

**Errores.**

| HTTP | Cuándo ocurre | Mensaje o cuerpo |
|---|---|---|
| 200 | No hay sucursal con ese `merchantId`. | `{"statusCode": "404", "message": "Branch profile not found"}` ([BranchProfileResponseFactory.java · 35-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileResponseFactory.java#L35-L40)). |
| 500 | Falla la consulta a DynamoDB. | Texto plano: `Error, please wait a few minutes before you try again.` ([GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35)). |

### Recorrido interno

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

### Efectos

- **Base de datos.** Solo lectura: un `query` en `merchant-index`.
- **Llamadas externas.** Ninguna.
- **Publica.** Nada.

### Evidencia

- Controlador: [BranchController.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L38-L42)
- Handler: [FindBranchByMerchantIdHandler.java · 11-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchByMerchantIdHandler.java#L11-L26)
- Factoría de respuesta: [BranchProfileResponseFactory.java · 8-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileResponseFactory.java#L8-L41)
- Repositorio: [BranchProfileDynamoRepository.java · 51-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L51-L55)

## GET /v1/qr/branch-office/commerce/{commerceId}

### Qué hace

Lista las sucursales de un comercio, con un resumen de cada una ([BranchController.java · 44-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L44-L48)).

> **Por validar.** Quién llama a este endpoint.

### Petición

**Cabeceras.** No lee cabeceras propias.

**Parámetros de ruta.**

| Parámetro | Tipo | Obligatorio | Para qué | Ejemplo |
|---|---|---|---|---|
| `commerceId` | string | Sí | Comercio cuyas sucursales se listan. Es el `commerceId` con el que se registraron. | `COMERCIO-EJEMPLO-01` |

**Parámetros de consulta.** No tiene.

**Body.** No tiene.

### Respuestas

**Éxito: HTTP 200 con una lista.** Cada elemento es un `BranchSummaryResponseDto` ([BranchSummaryResponseDto.java · 7-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/BranchSummaryResponseDto.java#L7-L18), [BranchSummaryResponseFactory.java · 10-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchSummaryResponseFactory.java#L10-L19)). Si el comercio no tiene sucursales, la lista llega vacía (`[]`).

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

**Errores.**

| HTTP | Cuándo ocurre | Mensaje o cuerpo |
|---|---|---|
| 500 | Falla la consulta a DynamoDB. | Texto plano: `Error, please wait a few minutes before you try again.` ([GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35)). |

### Recorrido interno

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

### Efectos

- **Base de datos.** Solo lectura: un `query` en `commerce-index`.
- **Llamadas externas.** Ninguna.
- **Publica.** Nada.

### Evidencia

- Controlador: [BranchController.java · 44-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L44-L48)
- Handler: [FindBranchesByCommerceIdHandler.java · 14-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchesByCommerceIdHandler.java#L14-L29)
- Factoría de respuesta: [BranchSummaryResponseFactory.java · 7-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchSummaryResponseFactory.java#L7-L20)
- Repositorio: [BranchProfileDynamoRepository.java · 57-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L57-L68)

## POST /v1/qr/branch-office/{merchantId}/name

### Qué hace

Cambia el nombre de una sucursal existente, buscándola por su `merchantId` ([BranchController.java · 50-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L50-L56)). Solo cambia la tabla local: no avisa al proveedor.

> **Por validar.** Quién llama a este endpoint.

### Petición

**Cabeceras.** No lee cabeceras propias.

**Parámetros de ruta.**

| Parámetro | Tipo | Obligatorio | Para qué | Ejemplo |
|---|---|---|---|---|
| `merchantId` | string | Sí | Sucursal que se actualiza. | `MERCHANT-EJEMPLO-01` |

**Parámetros de consulta.** No tiene.

**Body.** Clase `UpdateBranchNameRequestDto` ([UpdateBranchNameRequestDto.java · 7-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/request/UpdateBranchNameRequestDto.java#L7-L13)).

| Campo | Tipo | Obligatorio | Validaciones |
|---|---|---|---|
| `branchName` | string | No declarado | Ninguna. Si llega nulo o vacío, se guarda así. |

```json
{
  "branchName": "Sucursal Ejemplo Sur"
}
```

### Respuestas

**Éxito: HTTP 200** ([UpdateBranchNameByMerchantIdHandler.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L29-L31), [UpdateBranchResponseDto.java · 7-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/UpdateBranchResponseDto.java#L7-L13)).

```json
{
  "statusCode": "200"
}
```

**Errores.**

| HTTP | Cuándo ocurre | Mensaje o cuerpo |
|---|---|---|
| 400 | No hay sucursal con ese `merchantId`. | `{"statusCode": "400", "message": "Branch profile not found"}` ([UpdateBranchNameByMerchantIdHandler.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L25-L27), [BranchProfileExceptionHandler.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L17-L30)). |
| 500 | Falla la consulta o la escritura en DynamoDB, o el body no llega. | Texto plano: `Error, please wait a few minutes before you try again.` ([GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35)). |

> **Por validar.** El caso "el body no llega". Si Micronaut acepta la petición sin body, `request.getBranchName()` lanza un error de nulo y se responde 500; si Micronaut la rechaza antes, la respuesta la da el framework. Ver [Errores comunes](index.md#errores-comunes).

### Recorrido interno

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

### Efectos

- **Base de datos.** Un `updateItem` sobre la fila encontrada, con el nuevo `branchName` y la fecha en `updatedAt`. La fila se escribe completa a partir de lo leído ([BranchProfileDynamoRepository.java · 74-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L74-L81)).
- **Llamadas externas.** Ninguna. El nombre no se actualiza en el proveedor.
- **Publica.** Nada.

### Evidencia

- Controlador: [BranchController.java · 50-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L50-L56)
- Handler: [UpdateBranchNameByMerchantIdHandler.java · 14-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L14-L33)
- Repositorio: [BranchProfileDynamoRepository.java · 70-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L70-L82)
- Manejador de error: [BranchProfileExceptionHandler.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L17-L30)

## POST /v1/qr/branch-office/{merchantId}/account

### Qué hace

Cambia la cuenta bancaria (tipo, número y banco) de una sucursal existente, buscándola por su `merchantId` ([BranchController.java · 58-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L58-L64)). Solo cambia la tabla local: no avisa al proveedor.

> **Por validar.** Quién llama a este endpoint.

### Petición

**Cabeceras.** No lee cabeceras propias.

**Parámetros de ruta.**

| Parámetro | Tipo | Obligatorio | Para qué | Ejemplo |
|---|---|---|---|---|
| `merchantId` | string | Sí | Sucursal que se actualiza. | `MERCHANT-EJEMPLO-01` |

**Parámetros de consulta.** No tiene.

**Body.** Clase `UpdateBranchAccountRequestDto` ([UpdateBranchAccountRequestDto.java · 7-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/request/UpdateBranchAccountRequestDto.java#L7-L15)).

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

### Respuestas

**Éxito: HTTP 200** ([UpdateBranchAccountByMerchantIdHandler.java · 34-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchAccountByMerchantIdHandler.java#L34-L36)).

```json
{
  "statusCode": "200"
}
```

**Errores.**

| HTTP | Cuándo ocurre | Mensaje o cuerpo |
|---|---|---|
| 400 | No hay sucursal con ese `merchantId`. | `{"statusCode": "400", "message": "Branch profile not found"}` ([UpdateBranchAccountByMerchantIdHandler.java · 25-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchAccountByMerchantIdHandler.java#L25-L32), [BranchProfileExceptionHandler.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L17-L30)). |
| 500 | Falla la consulta o la escritura en DynamoDB, o el body no llega. | Texto plano: `Error, please wait a few minutes before you try again.` ([GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35)). |

> **Por validar.** El caso "el body no llega", igual que en el cambio de nombre. Ver [Errores comunes](index.md#errores-comunes).

> **Por validar.** Si un atributo nulo en `updateItem` borra el valor guardado o lo deja como estaba. Depende del modo de actualización por defecto del cliente mejorado de DynamoDB, que el código no fija.

### Recorrido interno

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

### Efectos

- **Base de datos.** Un `updateItem` sobre la fila encontrada, con la nueva cuenta, el banco y la fecha en `updatedAt` ([BranchProfileDynamoRepository.java · 90-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L90-L99)).
- **Llamadas externas.** Ninguna. La cuenta no se actualiza en el proveedor, que recibió la cuenta original al registrar la sucursal.
- **Publica.** Nada.

> **Por validar.** Si cambiar la cuenta solo en la tabla local es suficiente para que los pagos lleguen a la nueva cuenta. El proveedor guardó la cuenta del registro ([RegisterBranchBodyFactory.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchBodyFactory.java#L28-L36)) y este endpoint no lo actualiza.

### Evidencia

- Controlador: [BranchController.java · 58-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L58-L64)
- Handler: [UpdateBranchAccountByMerchantIdHandler.java · 14-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchAccountByMerchantIdHandler.java#L14-L38)
- Repositorio: [BranchProfileDynamoRepository.java · 84-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L84-L100)
- Manejador de error: [BranchProfileExceptionHandler.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L17-L30)
