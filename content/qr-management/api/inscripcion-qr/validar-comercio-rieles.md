---
title: Validar comercio en Core Rieles
summary: Consulta en Core Rieles si el comercio puede inscribir su QR o si ya está inscrito en otra entidad.
---
# Validar comercio en Core Rieles

Consulta en un servicio externo, que el código llama *Core Rieles*, la configuración del comercio y responde si puede seguir con la inscripción del QR. No lee ni escribe tablas.

`POST /v1/qr/validate-merchant`

## Entrada

No lee cabeceras propias. Los datos llegan en el body y se reenvían como cabeceras a Core Rieles.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentType` | Texto | No | Tipo de documento. Se envía como `Document-Type` |
| `documentNumber` | Texto | No | Número de documento. Se envía dos veces, como `Document-Number` y como `Identifier-Value` |
| `bankId` | Texto | No | Banco. Si llega, la búsqueda es por persona y se envía como `Bank-Id` |
| `email` | Texto | No | Correo. Solo se envía, como `Email`, si no llega `bankId` |
| `ipAddress` | Texto | No | IP del cliente. Se envía como `Client-IP` |
| `userAgent` | Texto | No | Navegador o cliente. Se envía como `User-Agent` |
| `directorySync` | Texto | No | Se envía como `X-Directory-Sync` |

El código no valida ningún campo. `bankId` decide cómo busca Core Rieles: con `bankId`, la cabecera `Search-By` va en `PERSON`; sin él, en `EMAIL`. [MerchantRequestDto.java · 15-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/request/MerchantRequestDto.java#L15-L23), [ValidateQrHeadersFactory.java · 47-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/ValidateQrHeadersFactory.java#L47-L65)

**Entrada · lo que recibe**

```
POST /v1/qr/validate-merchant
Content-Type: application/json

{
  "documentType": "CC",
  "documentNumber": "1000000001",
  "bankId": "0023",
  "ipAddress": "10.0.0.1",
  "userAgent": "Mozilla/5.0",
  "directorySync": "true"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Siempre responde HTTP 200: el resultado va en el campo `code` del cuerpo, que no es un código HTTP de la respuesta sino un valor que arma el servicio.

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | `200` | Core Rieles respondió 200 con `ServerStatusCode` `CG05` y una cámara vacía, `GOU` o `ENT`; o respondió 206 con `ServerStatusCode` `CG04`. En este último caso, `Camera` sale como `No camera` |
| 200 | `302` | Core Rieles respondió 200 o 206 con otro `ServerStatusCode` u otra cámara. `message` trae los datos del comercio que devolvió Core Rieles |
| 200 | `302` | Core Rieles respondió otro código, o un error HTTP. `message` trae solo `StatusDesc`: `Already registered in other entity` |
| 200 | `500` | La respuesta no se pudo leer como JSON, le faltaba la parte de estado, o la llamada falló, por ejemplo por tiempo agotado. `message` trae solo `StatusDesc`: `Error Consuming Core Rieles Service` |

[ValidateMerchantConsumerHttp.java · 55-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L55-L72), [ValidateMerchantConsumerHttp.java · 84-142](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L84-L142)

`message` lleva la información adicional (`AdditionalInformation`) que devolvió Core Rieles, con sus nombres en mayúscula inicial. Sus campos son `EnrollmentId`, `MerchantID`, `MerchantId`, `X-Request-ID`, `Camera`, `TagAval`, `Channel`, `StatusDesc`, `OriginBank`, `NameEnterprise`, `DocumentType`, `DocumentNumber` y `KeyInfo`. `KeyInfo` es una lista de llaves con `KeyType`, `KeyId`, `KeyStatus`, `KeyModDate`, `KeyCreateDate` y `KeyLockDate`. Los que no vengan no aparecen. [AdditionalInformationDto.java · 17-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/response/generalresponse/AdditionalInformationDto.java#L17-L57), [KeyInfoDto.java · 15-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/response/generalresponse/KeyInfoDto.java#L15-L34)

### Ejemplos

**Salida · lo que responde** cuando el comercio puede seguir. Los valores son de ejemplo:

```json
{
  "code": 200,
  "message": {
    "MerchantID": "MERCH-001",
    "Camera": "GOU",
    "NameEnterprise": "Comercio de Prueba",
    "DocumentType": "CC",
    "DocumentNumber": "1000000001"
  }
}
```

**Salida · lo que responde** cuando Core Rieles respondió con error:

```json
{
  "code": 302,
  "message": {
    "StatusDesc": "Already registered in other entity"
  }
}
```

**Salida · lo que responde** cuando la llamada falló:

```json
{
  "code": 500,
  "message": {
    "StatusDesc": "Error Consuming Core Rieles Service"
  }
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Validación de un comercio en Core Rieles
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant R as Core Rieles
  C->>S: POST con el body
  S->>R: GET con las cabeceras armadas del body
  R-->>S: Código HTTP y configuración del comercio, o falla
  alt Respondió 200 o 206 con estado legible
    S-->>C: HTTP 200, code 200 o 302 según el estado y la cámara
  else Otro código o error HTTP
    S-->>C: HTTP 200, code 302, Already registered in other entity
  else Respuesta ilegible o llamada fallida
    S-->>C: HTTP 200, code 500
  end
```

**Paso a paso del diagrama**

1. El cliente envía el body; el controlador lo pasa al handler. [RegisterQrController.java · 72-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrController.java#L72-L76)
2. El handler arma las cabeceras y el servicio de dominio pasa la llamada al cliente HTTP, que hace un `GET` sin body. [MerchantHandler.java · 20-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/MerchantHandler.java#L20-L26), [VerifyMerchantService.java · 15-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/VerifyMerchantService.java#L15-L18), [ValidateMerchantConsumerHttp.java · 75-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L75-L82)
3. Lee la respuesta como JSON antes de mirar el código. [ValidateMerchantConsumerHttp.java · 45-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L45-L51)
4. Con 200 o 206 decide el `code` con `ServerStatusCode` y la cámara. Si falta la parte de estado, responde `code` 500. [ValidateMerchantConsumerHttp.java · 84-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L84-L123)
5. Con otro código, o con un error HTTP, responde `code` 302 y `Already registered in other entity`. [ValidateMerchantConsumerHttp.java · 57-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L57-L63), [ValidateMerchantConsumerHttp.java · 132-136](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L132-L136)
6. Si la respuesta no es JSON o la llamada falla, responde `code` 500. [ValidateMerchantConsumerHttp.java · 65-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L65-L71), [ValidateMerchantConsumerHttp.java · 138-142](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L138-L142)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al validar un comercio en Core Rieles
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C["Llama a Core Rieles"]
  C --> D{"¿Cómo terminó la llamada?"}
  D -->|"Error HTTP"| R302E["code 302, Already registered in other entity"]
  D -->|"Tiempo agotado u otro fallo"| R500["code 500"]
  D -->|Respuesta| E{"¿Es JSON?"}
  E -->|No| R500
  E -->|Sí| F{"¿Qué código respondió?"}
  F -->|"Otro"| R302E
  F -->|206| G{"¿ServerStatusCode es CG04?"}
  G -->|Sí| R200N["code 200, Camera No camera"]
  G -->|No| R302["code 302 con los datos del comercio"]
  F -->|200| H{"¿ServerStatusCode es CG05?"}
  H -->|No| R302
  H -->|Sí| I{"¿Cámara vacía, GOU o ENT?"}
  I -->|Sí| R200["code 200 con los datos del comercio"]
  I -->|No| R302
```

Todos los resultados salen con HTTP 200. Si a la respuesta de 200 o 206 le falta la parte de estado, también sale `code` 500.

### Llamada a Core Rieles

- **Método y URL:** `GET` a la URL de la propiedad `qr.merchant.configUrl`, sin ruta ni parámetros agregados y sin body. [QrRielesParamStore.java · 11-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L11-L12), [ValidateMerchantConsumerHttp.java · 75-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L75-L82)
- **Qué lee de la respuesta:** el código HTTP y, de `MsgRsHdr.Status.AdditionalStatus`, `ServerStatusCode` y `AdditionalInformation`, con `Camera`. Con esos datos decide el `code` según la tabla de [Respuestas](#respuestas). [ValidateMerchantConsumerHttp.java · 84-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L84-L123)

Lo que recibe Core Rieles:

| Cabecera | Origen |
|---|---|
| `Date` | Generado: fecha actual, `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `Client-IP` | Body: `ipAddress` |
| `X-Request-ID` | Generado: UUID nuevo |
| `ORIGIN` | Fijo: `www.avalpaycenter.com` |
| `X-Channel` | Fijo: `AvalPay` |
| `X-API-Key` | Configuración: `qr.apikeycore` |
| `Content-Type` | Fijo: `application/json` |
| `X-Apigw-Api-Id` | Configuración: `qr.generation.requestHeaders.apigw-api-id` |
| `Document-Type` | Body: `documentType` |
| `Document-Number` | Body: `documentNumber` |
| `Search-By` | `PERSON` si llega `bankId`; si no, `EMAIL` |
| `Identifier-Value` | Body: `documentNumber` |
| `Bank-Id` | Body: `bankId`, solo si llega |
| `Email` | Body: `email`, solo si no llega `bankId` |
| `User-Agent` | Body: `userAgent` |
| `X-Directory-Sync` | Body: `directorySync` |

[ValidateQrHeadersFactory.java · 47-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/ValidateQrHeadersFactory.java#L47-L80)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST` y pasa el body al handler. Lleva `@InboundTrace` con la etiqueta `/qr/validate-merchant` y deja el body en el log | [RegisterQrController.java · 72-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrController.java#L72-L76) |
| Handler | Arma las cabeceras y llama al servicio de dominio | [MerchantHandler.java · 20-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/MerchantHandler.java#L20-L26) |
| Factory de cabeceras | Arma las cabeceras para Core Rieles. Comparte las comunes con Validar comercio en Core Comercios | [ValidateQrHeadersFactory.java · 47-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/ValidateQrHeadersFactory.java#L47-L80) |
| Servicio de dominio | Pasa la llamada al cliente HTTP | [VerifyMerchantService.java · 15-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/VerifyMerchantService.java#L15-L18) |
| Cliente externo | Hace el `GET` a Core Rieles y convierte cada resultado, incluidos los fallos, en un `code` | [ValidateMerchantConsumerHttp.java · 37-142](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L37-L142) |
| Respuesta | `code` y `message` | [MerchantResponseDto.java · 7-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/MerchantResponseDto.java#L7-L12) |
| Mensaje de error interno | `Error Consuming Core Rieles Service` | [ValidateCommerceExceptionEnum.java · 10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/exception/ValidateCommerceExceptionEnum.java#L10) |
