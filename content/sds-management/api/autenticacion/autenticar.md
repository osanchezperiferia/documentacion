---
title: Autenticar usuario
summary: Comprueba en SDS si el usuario tiene la contraseña que se envía y responde si la autenticación fue exitosa.
---
# Autenticar usuario

Comprueba en SDS si el usuario, identificado por su tipo y número de documento, tiene la contraseña que se envía. Responde con un resultado de éxito o fallo; no guarda nada.

`POST /v1/sds-management/auth`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatoria | Qué es |
|---|---|---|---|
| `ipAddress` | Texto | Sí | Dirección IP del usuario. Va a SDS en la cabecera `X-IPAddr` y reemplaza el `ipAddress` del body. Sin ella, Micronaut responde HTTP 400. [AuthorizationController.java · 56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/AuthorizationController.java#L56), [UserAuthSDSHandler.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserAuthSDSHandler.java#L29) |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `typeDocument` | Texto | Sí | Tipo de documento del usuario, como `CC`. Va a SDS en mayúsculas en la cabecera `X-GovIssueIdentType`. Si llega nulo, la petición falla con HTTP 500. [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73) |
| `numberDocument` | Texto | Sí | Número de documento. Va a SDS en la cabecera `X-IdentSerialNum` y entra en el cifrado de la contraseña. Si llega nulo, la petición falla con HTTP 500. [RequestHeadersFactory.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L74), [UserAuthSDSHandler.java · 32-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserAuthSDSHandler.java#L32-L35) |
| `pass` | Texto | Sí | Contraseña cifrada con RSA. El servicio la descifra y la vuelve a cifrar para SDS. Si llega nula o vacía, se envía sin `Secret`. [PasswordCipherHelper.java · 15-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/PasswordCipherHelper.java#L15-L22) |
| `userAgent` | Texto | Sí | Navegador o cliente del usuario. Entra en el cifrado de la contraseña y va a SDS como `Device.Serial`. [BodySDSRequestFactory.java · 65-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L65-L68) |
| `sessionId` | Texto | Sí | Identificador de la sesión. Va a SDS en la cabecera `X-SessKey`. Si llega nulo, la petición falla con HTTP 500. [RequestHeadersFactory.java · 49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L49) |
| `ipAddress` | Texto | No | Se reemplaza por la cabecera `ipAddress`. [UserAuthSDSHandler.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserAuthSDSHandler.java#L29) |
| `firstName`, `lastName`, `bank`, `commercialAdvisor` | Texto | No | Se aceptan pero no se usan. [UserAuthSDSData.java · 22-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/data/UserAuthSDSData.java#L22-L35) |
| `bulkLoad` | Booleano | No | Se acepta pero no se usa. [UserAuthSDSData.java · 32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/data/UserAuthSDSData.java#L32) |

El servicio no valida el contenido de ningún campo. Los obligatorios lo son porque, si faltan, la petición termina en un error que el servicio no maneja y Micronaut responde HTTP 500. Si falta `typeDocument`, falla al pasarlo a mayúsculas mientras se arman las cabeceras. Si falta `numberDocument` o `sessionId`, falla a más tardar en el cliente HTTP de Micronaut, que rechaza una cabecera con valor nulo (comprobado en `NettyHttpHeaders` de Micronaut 3.6.0). [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73), [UserAuthSDSConsumerHttp.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserAuthSDSConsumerHttp.java#L40)

**Entrada · lo que recibe**

```json
{
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "pass": "<contraseña cifrada con RSA, en Base64>",
  "userAgent": "Mozilla/5.0",
  "sessionId": "e4eaaaf2-0000-4000-8000-000000000001"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). El cuerpo de HTTP 200 es un `SdsProcessResult`:

| Campo | Tipo | Siempre | Qué es |
|---|---|---|---|
| `success` | Booleano | Sí | `true` si SDS autenticó al usuario |
| `statusCode` | Texto | No | `"0"` si fue exitosa; si no, el código de estado de SDS, cuando lo trae |
| `message` | Texto | Sí | Texto fijo del servicio o la descripción de estado de SDS |
| `actionExecuted` | Texto | Sí | Siempre `AUTHENTICATION` |

[SdsProcessResult.java · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/response/SdsProcessResult.java#L6-L13)

### Respuestas

| HTTP | `success` / `statusCode` | `message` | Cuándo ocurre |
|---|---|---|---|
| 200 | `true` / `"0"` | `Authentication Successful` | La respuesta de SDS trae `LastAuthInfo`. [SdsResponseEvaluator.java · 45-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L45-L47) |
| 200 | `false` / `StatusCode` de SDS | `StatusDesc` de SDS | La respuesta de SDS no trae `LastAuthInfo` y sí `MsgRsHdr.Status`. También cuando SDS responde con un código de error y un cuerpo JSON. [SdsResponseEvaluator.java · 49-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L49-L53), [SdsHttpClientExecutor.java · 49-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L49-L57) |
| 200 | `false` / sin `statusCode` | `Authentication failed with unknown error` | La respuesta de SDS no trae `LastAuthInfo` ni `MsgRsHdr.Status`, incluida una respuesta vacía o 204. [SdsResponseEvaluator.java · 50-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L50-L51), [SdsHttpClientExecutor.java · 43-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L43-L45) |
| 412 | `statusCode` `"04"` | `ERROR AUTHENTICATION USER SDS` | La llamada a SDS falló sin una respuesta que se pudiera leer: tiempo agotado, error de conexión, código de error sin cuerpo o cuerpo que no es JSON. [UserAuthSDSConsumerHttp.java · 48-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserAuthSDSConsumerHttp.java#L48-L50), [UserAuthSDSExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/exception/UserAuthSDSExceptionHandler.java#L26-L35) |
| 412 | `statusCode` `"01"` | `FIND USER SDS FAILED` | Falló la obtención del token de SDS. No se llama a SDS. [TokenManagerUtil.java · 34-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L34-L38) |
| 412 | `statusCode` `"01"` | El de la librería, como `FAILURE RSA DECRYPTION` | La contraseña no se pudo descifrar con RSA o no se pudo cifrar para SDS. No se llama a SDS. [RSADecryptionLibrary.java · 33-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L33-L40), [ATHAESEncryptionLibrary.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/ATHAESEncryptionLibrary.java#L41-L43) |
| 400 | — | — | Faltan el body o la cabecera `ipAddress` |
| 500 | — | — | `typeDocument`, `numberDocument` o `sessionId` llegaron nulos |

El texto `Communication error with SDS Auth` nunca sale: es para una respuesta nula de SDS, y el cliente HTTP siempre devuelve una respuesta o lanza un error. [SdsResponseEvaluator.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L41-L43), [SdsHttpClientExecutor.java · 43-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L43-L47)

Cómo leer el resultado: HTTP 200 no significa que el usuario quedó autenticado; hay que mirar `success`. Un `statusCode` `"01"` con HTTP 412 puede venir del token o del cifrado; solo el `message` los distingue.

### Ejemplos

**Salida · lo que responde** cuando SDS autentica al usuario:

```json
{
  "success": true,
  "statusCode": "0",
  "message": "Authentication Successful",
  "actionExecuted": "AUTHENTICATION"
}
```

**Salida · lo que responde** cuando la llamada a SDS falla:

```json
{
  "statusCode": "04",
  "message": "ERROR AUTHENTICATION USER SDS"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Secuencia de Autenticar usuario
  accDescr: Del controlador a SDS, pasando por el cifrado y el token
  autonumber
  participant C as Cliente
  participant CT as Controlador
  participant H as Handler
  participant CI as Cifrado
  participant T as Librería del token
  participant S as Servicio de dominio
  participant HC as Cliente HTTP
  participant SDS as SDS
  C->>CT: POST /v1/sds-management/auth
  CT->>H: body y cabecera ipAddress
  H->>CI: contraseña cifrada con RSA
  CI-->>H: contraseña cifrada para SDS
  H->>T: pide el token
  T-->>H: token
  H->>S: cabeceras y body
  S->>HC: llama a SDS
  HC->>SDS: POST autenticación
  SDS-->>HC: respuesta
  HC-->>S: respuesta de SDS
  S-->>C: SdsProcessResult
```

**Paso a paso del diagrama**

1. El cliente envía el body y la cabecera `ipAddress`. [AuthorizationController.java · 36-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/AuthorizationController.java#L36-L57)
2. El controlador los pasa al handler, que pone la cabecera en el `ipAddress` del body y toma la fecha actual como fecha de compensación, en formato `yyyy-MM-dd'T'HH:mm:ss.SSS'Z'`. [UserAuthSDSHandler.java · 28-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserAuthSDSHandler.java#L28-L30), [CommonConstant.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L23)
3. El handler pide cifrar la contraseña. Si llega nula o vacía, sigue sin cifrar. [UserAuthSDSHandler.java · 32-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserAuthSDSHandler.java#L32-L35), [PasswordCipherHelper.java · 15-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/PasswordCipherHelper.java#L15-L18)
4. El cifrado la descifra con RSA y la vuelve a cifrar con el cifrado de ATH, con la fecha de compensación, el número de documento y el `userAgent`. Si el descifrado o el cifrado falla, responde HTTP 412 con `statusCode` `"01"`. [PasswordCipherHelper.java · 20-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/PasswordCipherHelper.java#L20-L21), [ATHAESEncryptionLibrary.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/ATHAESEncryptionLibrary.java#L32-L45)
5. Al armar las cabeceras, pide el token a la librería con la ruta de `sds.params.dale-runway`. [RequestHeadersFactory.java · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L56)
6. La librería devuelve el token guardado o uno nuevo, y el servicio lo pone en `Authorization` como `<tipo> <token>`. Si falla, responde HTTP 412 con `statusCode` `"01"`. Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). [TokenManagerUtil.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L30-L38)
7. El handler arma las cabeceras y el body (tablas de abajo) y llama al servicio de dominio. Si `typeDocument` llega nulo, falla al armar las cabeceras con HTTP 500. [UserAuthSDSHandler.java · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserAuthSDSHandler.java#L37-L40), [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73)
8. El servicio de dominio llama a SDS por su puerto. [UserAuthSDSService.java · 30-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserAuthSDSService.java#L30-L32)
9. El cliente HTTP hace el `POST` de autenticación. Si otra cabecera es nula, falla aquí con HTTP 500. [UserAuthSDSConsumerHttp.java · 36-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserAuthSDSConsumerHttp.java#L36-L40)
10. SDS responde. [SdsHttpClientExecutor.java · 37-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L37-L41)
11. Una respuesta vacía o 204 se convierte en una respuesta sin datos; una respuesta JSON, de éxito o de error, se lee como `UserSDSResponse`. Si no se puede leer, responde HTTP 412 con `statusCode` `"04"`. [SdsHttpClientExecutor.java · 43-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L43-L61)
12. El servicio de dominio evalúa la respuesta y responde el resultado. [UserAuthSDSService.java · 33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserAuthSDSService.java#L33), [SdsResponseEvaluator.java · 40-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L40-L54)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al autenticar un usuario
  A["Llega la petición"] --> B{"¿Trae body y cabecera ipAddress?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Trae pass?"}
  C -->|Sí| D{"¿Se descifró?"}
  D -->|No| R412C["412, statusCode 01, mensaje de la librería"]
  D -->|Sí| E{"¿Se cifró para SDS?"}
  E -->|No| R412C
  C -->|No| F
  E -->|Sí| F{"¿Se obtuvo el token?"}
  F -->|No| R412T["412, statusCode 01, FIND USER SDS FAILED"]
  F -->|Sí| G{"¿typeDocument, numberDocument y sessionId tienen valor?"}
  G -->|No| R500["HTTP 500"]
  G -->|Sí| H["Llama a SDS"]
  H --> I{"¿Hay una respuesta que se pueda leer?"}
  I -->|No| R412S["412, statusCode 04"]
  I -->|Sí| J{"¿Trae LastAuthInfo?"}
  J -->|Sí| ROK["success true, statusCode 0"]
  J -->|No| K{"¿Trae MsgRsHdr.Status?"}
  K -->|Sí| RKO["success false, código y descripción de SDS"]
  K -->|No| RUNK["success false, Authentication failed with unknown error"]
```

### Llamada a SDS, autenticación

- **Método y URL:** `POST` al valor de `domain.consumers.host` seguido del de `domain.resource.uri.auth-user`, pegados como texto, sin parámetros. [UserSDSParameterStore.java · 32-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/parameter/UserSDSParameterStore.java#L32-L37), [UserAuthSDSConsumerHttp.java · 36-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserAuthSDSConsumerHttp.java#L36-L39)
- **Tiempo de espera:** los segundos de `sds.integration.timeout.seconds` o, si no está o no es un entero positivo, los de `sds.integration.timeout.default-seconds` (29). Vale para conectar y para leer. [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/IntegrationTimeoutProperties.java#L20-L46), [HttpClientSdsConfiguration.java · 63-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/HttpClientSdsConfiguration.java#L63-L71), [application.yml · 60-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L60-L63)
- **Qué lee de la respuesta:** si trae `LastAuthInfo`; si no, `MsgRsHdr.Status.StatusCode` y `MsgRsHdr.Status.StatusDesc`. [SdsResponseEvaluator.java · 45-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L45-L53)

Lo que recibe SDS:

| Cabecera | Origen |
|---|---|
| `X-IBM-Client-Id` | Configuración: `sds.ath.client-id` |
| `Authorization` | Generado: `<tipo> <token>` de la librería del token |
| `X-RqUID` | Generado: UUID nuevo |
| `X-Channel` | Fijo: `GOU` |
| `X-CompanyId` | Fijo: `0097` |
| `X-NextDt` | Generado: fecha de compensación, `yyyy-MM-dd'T'HH:mm:ss.SSS'Z'` con la hora local del servidor |
| `X-Language` | Fijo: `es_CO` |
| `X-Version` | Configuración: `sds.version` |
| `X-Name` | Fijo: `GOU` |
| `Content-Type` | Fijo: `application/json` |
| `X-GovIssueIdentType` | Body: `typeDocument`, en mayúsculas |
| `X-IdentSerialNum` | Body: `numberDocument` |
| `X-IPAddr` | Cabecera: `ipAddress` |
| `X-SessKey` | Body: `sessionId` |

[RequestHeadersFactory.java · 45-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L45-L76), [CommonConstant.java · 51-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L51-L68)

**Estructura · lo que envía al servicio externo**

```json
{
  "Device": {
    "Serial": "Mozilla/5.0"
  },
  "SecretList": {
    "SecretId": "password",
    "Secret": "<contraseña cifrada para SDS>"
  }
}
```

`SecretList` es un objeto, no una lista. `SecretId` es fijo. `Device.Serial` lleva el `userAgent`. Los campos sin valor no se envían. [BodySDSRequestFactory.java · 57-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L57-L70), [PostUserAuthSDSRequest.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/request/sds/PostUserAuthSDSRequest.java#L21-L28)

Deja en el log las cabeceras, con el token de `Authorization`, el body con la contraseña cifrada para SDS y la respuesta completa de SDS. [UserAuthSDSConsumerHttp.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserAuthSDSConsumerHttp.java#L43), [SdsHttpClientExecutor.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L41)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST`, la cabecera `ipAddress` y el body, y los pasa al handler | [AuthorizationController.java · 36-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/AuthorizationController.java#L36-L66) |
| Handler | Pone la IP, toma la fecha de compensación, cifra la contraseña, arma cabeceras y body y llama al servicio de dominio | [UserAuthSDSHandler.java · 27-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserAuthSDSHandler.java#L27-L41) |
| Cifrado de la contraseña | Descifra con RSA y cifra con el cifrado de ATH, con las librerías internas | [PasswordCipherHelper.java · 15-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/PasswordCipherHelper.java#L15-L22), [RSADecryptionLibrary.java · 32-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L32-L40), [ATHAESEncryptionLibrary.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/ATHAESEncryptionLibrary.java#L32-L45) |
| Armado de cabeceras | Pide el token y construye las 14 cabeceras de la tabla de arriba | [RequestHeadersFactory.java · 45-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L45-L76) |
| Token | Pide el token a la librería `dale-pasarela-commons` y lo devuelve como `<tipo> <token>` | [TokenManagerUtil.java · 28-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L28-L40) |
| Armado del body | Construye `Device` y `SecretList` | [BodySDSRequestFactory.java · 57-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L57-L70) |
| Servicio de dominio | Llama a SDS por su puerto, `UserAuthSDSConsumer`, y evalúa la respuesta | [UserAuthSDSService.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserAuthSDSService.java#L29-L34) |
| Evaluación | Decide `success`, `statusCode` y `message` según la respuesta de SDS | [SdsResponseEvaluator.java · 40-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L40-L54) |
| Cliente externo | Implementa el puerto: arma la URL y la petición | [UserAuthSDSConsumerHttp.java · 32-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserAuthSDSConsumerHttp.java#L32-L51) |
| Ejecutor HTTP | Hace la llamada, lee la respuesta y convierte los fallos en el error `"04"` | [SdsHttpClientExecutor.java · 35-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L35-L81) |
| Manejador de excepciones | Convierte el error de autenticación en HTTP 412 | [UserAuthSDSExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/exception/UserAuthSDSExceptionHandler.java#L26-L35) |
