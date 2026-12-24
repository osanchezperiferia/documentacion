---
title: Cambiar contraseña
summary: Pide a SDS que cambie la contraseña actual del usuario por una nueva y responde si el cambio se hizo.
---
# Cambiar contraseña

Pide a SDS que cambie la contraseña actual del usuario por una nueva. Se envían las dos contraseñas, cifradas, y SDS decide si la actual es correcta. Responde con un resultado de éxito o fallo; no guarda nada.

`POST /v1/sds-management/pass/change`

## Entrada

No lleva cabeceras ni parámetros.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `typeDocument` | Texto | Sí | Tipo de documento del usuario, como `CC`. Va a SDS en mayúsculas en la cabecera `X-GovIssueIdentType`. Si llega nulo, la petición falla con HTTP 500. [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73) |
| `numberDocument` | Texto | Sí | Número de documento. Va a SDS en la cabecera `X-IdentSerialNum` y entra en el cifrado de las contraseñas. Si llega nulo, la petición falla con HTTP 500. [RequestHeadersFactory.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L74), [UserChangePassSDSHandler.java · 29-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L29-L37) |
| `pass` | Texto | Sí | Contraseña actual, cifrada con RSA. Si llega nula o vacía, se envía sin `Secret`. [UserChangePassSDSHandler.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L29-L32) |
| `newPass` | Texto | Sí | Contraseña nueva, cifrada con RSA. Si llega nula o vacía, se envía sin `Secret`. [UserChangePassSDSHandler.java · 34-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L34-L37) |
| `userAgent` | Texto | Sí | Navegador o cliente del usuario. Entra en el cifrado y va a SDS como `Device.Serial`. [BodySDSRequestFactory.java · 84-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L84-L87) |
| `ipAddress` | Texto | Sí | Dirección IP del usuario. Va a SDS en la cabecera `X-IPAddr`. Si llega nula, la petición falla con HTTP 500. [RequestHeadersFactory.java · 75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L75) |
| `sessionId` | Texto | Sí | Identificador de la sesión. Va a SDS en la cabecera `X-SessKey`. Si llega nulo, la petición falla con HTTP 500. [RequestHeadersFactory.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L31) |

El campo de la contraseña actual se llama `Pass` en la clase, pero Lombok genera `getPass` y `setPass`, así que en el JSON es `pass`. [UserPasswordSDSData.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/data/UserPasswordSDSData.java#L31)

El servicio no valida el contenido de ningún campo. Los obligatorios lo son porque, si faltan, la petición termina en un error que el servicio no maneja y Micronaut responde HTTP 500. Si falta `typeDocument`, falla al pasarlo a mayúsculas mientras se arman las cabeceras. Si falta `numberDocument`, `ipAddress` o `sessionId`, falla a más tardar en el cliente HTTP de Micronaut, que rechaza una cabecera con valor nulo (comprobado en `NettyHttpHeaders` de Micronaut 3.6.0). [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73), [UserPasswordSDSConsumerHttp.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserPasswordSDSConsumerHttp.java#L40)

**Entrada · lo que recibe**

```json
{
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "pass": "<contraseña actual cifrada con RSA, en Base64>",
  "newPass": "<contraseña nueva cifrada con RSA, en Base64>",
  "userAgent": "Mozilla/5.0",
  "ipAddress": "0.0.0.0",
  "sessionId": "e4eaaaf2-0000-4000-8000-000000000001"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). El cuerpo de HTTP 200 es un `SdsProcessResult` con los campos `success`, `statusCode`, `message` y `actionExecuted`, que aquí siempre vale `UPDATE`. [SdsProcessResult.java · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/response/SdsProcessResult.java#L6-L13)

### Respuestas

| HTTP | `success` / `statusCode` | `message` | Cuándo ocurre |
|---|---|---|---|
| 200 | `true` / `"0"` | `Password successfully updated` | SDS respondió con `MsgRsHdr.Status.StatusCode` `"0"`. [SdsResponseEvaluator.java · 28-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L28-L32) |
| 200 | `true` / `"0"` | `Password successfully updated` | SDS respondió sin `MsgRsHdr`, incluida una respuesta vacía o 204. [SdsResponseEvaluator.java · 25-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L25-L27), [SdsHttpClientExecutor.java · 43-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L43-L45) |
| 200 | `false` / `StatusCode` de SDS | `StatusDesc` de SDS | SDS respondió con otro código, también cuando responde con un código de error y un cuerpo JSON. [SdsResponseEvaluator.java · 34-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L34-L37), [SdsHttpClientExecutor.java · 49-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L49-L57) |
| 200 | `false` / sin `statusCode` | `Unknown error in the update` | SDS respondió con `MsgRsHdr` pero sin `Status`. [SdsResponseEvaluator.java · 34-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L34-L35) |
| 412 | `statusCode` `"05"` | `ERROR CHANGING PASSWORD TO USER SDS` | La llamada a SDS falló sin una respuesta que se pudiera leer: tiempo agotado, error de conexión, código de error sin cuerpo o cuerpo que no es JSON. [UserPasswordSDSConsumerHttp.java · 48-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserPasswordSDSConsumerHttp.java#L48-L50), [UserChangePassSDSExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/exception/UserChangePassSDSExceptionHandler.java#L26-L35) |
| 412 | `statusCode` `"01"` | `FIND USER SDS FAILED` | Falló la obtención del token de SDS. No se llama a SDS. [TokenManagerUtil.java · 34-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L34-L38) |
| 412 | `statusCode` `"01"` | El de la librería, como `FAILURE RSA DECRYPTION` | Una de las contraseñas no se pudo descifrar con RSA o no se pudo cifrar para SDS. No se llama a SDS. [RSADecryptionLibrary.java · 33-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L33-L40), [ATHAESEncryptionLibrary.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/ATHAESEncryptionLibrary.java#L41-L43) |
| 400 | — | — | Falta el body |
| 500 | — | — | `typeDocument`, `numberDocument`, `ipAddress` o `sessionId` llegaron nulos |

Cómo leer el resultado: el servicio da por exitoso el cambio cuando SDS no trae `MsgRsHdr`, aunque la respuesta venga vacía. Un `statusCode` `"01"` con HTTP 412 puede venir del token o del cifrado; solo el `message` los distingue.

### Ejemplos

**Salida · lo que responde** cuando SDS cambia la contraseña:

```json
{
  "success": true,
  "statusCode": "0",
  "message": "Password successfully updated",
  "actionExecuted": "UPDATE"
}
```

**Salida · lo que responde** cuando la llamada a SDS falla:

```json
{
  "statusCode": "05",
  "message": "ERROR CHANGING PASSWORD TO USER SDS"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Secuencia de Cambiar contraseña
  accDescr: Del controlador a SDS, pasando por el cifrado de las dos contraseñas y el token
  autonumber
  participant C as Cliente
  participant CT as Controlador
  participant H as Handler
  participant CI as Cifrado
  participant T as Librería del token
  participant S as Servicio de dominio
  participant HC as Cliente HTTP
  participant SDS as SDS
  C->>CT: POST /v1/sds-management/pass/change
  CT->>H: body
  H->>CI: contraseña actual y nueva cifradas con RSA
  CI-->>H: las dos, cifradas para SDS
  H->>T: pide el token
  T-->>H: token
  H->>S: cabeceras y body
  S->>HC: llama a SDS
  HC->>SDS: POST cambio de contraseña
  SDS-->>HC: respuesta
  HC-->>S: respuesta de SDS
  S-->>C: SdsProcessResult
```

**Paso a paso del diagrama**

1. El cliente envía el body. [PassController.java · 19-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/PassController.java#L19-L21)
2. El controlador lo pasa al handler, que toma la fecha actual como fecha de compensación. [PassController.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/PassController.java#L22), [UserChangePassSDSHandler.java · 26-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L26-L27)
3. El handler pide cifrar la contraseña actual y después la nueva. Las que lleguen nulas o vacías siguen sin cifrar. [UserChangePassSDSHandler.java · 29-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L29-L37)
4. Cada una se descifra con RSA y se vuelve a cifrar con el cifrado de ATH. Si un descifrado o un cifrado falla, responde HTTP 412 con `statusCode` `"01"`. [PasswordCipherHelper.java · 15-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/PasswordCipherHelper.java#L15-L22), [ATHAESEncryptionLibrary.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/ATHAESEncryptionLibrary.java#L32-L45)
5. Al armar las cabeceras, pide el token a la librería. [RequestHeadersFactory.java · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L56)
6. La librería devuelve el token. Si falla, responde HTTP 412 con `statusCode` `"01"`. Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). [TokenManagerUtil.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L30-L38)
7. El handler arma las cabeceras y el body (tablas de abajo) y llama al servicio de dominio. Si `typeDocument` llega nulo, falla al armar las cabeceras con HTTP 500. [UserChangePassSDSHandler.java · 39-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L39-L42), [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73)
8. El servicio de dominio llama a SDS por su puerto. [UserChangePassSDSService.java · 28-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserChangePassSDSService.java#L28-L29)
9. El cliente HTTP hace el `POST` de cambio de contraseña. Si otra cabecera es nula, falla aquí con HTTP 500. [UserPasswordSDSConsumerHttp.java · 36-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserPasswordSDSConsumerHttp.java#L36-L40)
10. SDS responde. [SdsHttpClientExecutor.java · 37-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L37-L41)
11. La respuesta se lee igual que en [Autenticar usuario](../autenticacion/autenticar.md#secuencia). Si no se puede leer, responde HTTP 412 con `statusCode` `"05"`. [SdsHttpClientExecutor.java · 43-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L43-L61)
12. El servicio de dominio evalúa la respuesta y responde el resultado. [UserChangePassSDSService.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserChangePassSDSService.java#L30), [SdsResponseEvaluator.java · 24-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L24-L38)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al cambiar la contraseña
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Las contraseñas que llegaron se descifraron y se cifraron para SDS?"}
  C -->|No| R412C["412, statusCode 01, mensaje de la librería"]
  C -->|Sí| F{"¿Se obtuvo el token?"}
  F -->|No| R412T["412, statusCode 01, FIND USER SDS FAILED"]
  F -->|Sí| G{"¿typeDocument, numberDocument, ipAddress y sessionId tienen valor?"}
  G -->|No| R500["HTTP 500"]
  G -->|Sí| H["Llama a SDS"]
  H --> I{"¿Hay una respuesta que se pueda leer?"}
  I -->|No| R412S["412, statusCode 05"]
  I -->|Sí| J{"¿Trae MsgRsHdr?"}
  J -->|No| ROK1["success true, statusCode 0"]
  J -->|Sí| K{"¿StatusCode es 0?"}
  K -->|Sí| ROK2["success true, statusCode 0"]
  K -->|No| L{"¿Trae Status?"}
  L -->|Sí| RKO["success false, código y descripción de SDS"]
  L -->|No| RUNK["success false, Unknown error in the update"]
```

### Llamada a SDS, cambio de contraseña

- **Método y URL:** `POST` al valor de `domain.consumers.host` seguido del de `domain.resource.uri.password-user`, pegados como texto, sin parámetros. [UserSDSParameterStore.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/parameter/UserSDSParameterStore.java#L29-L34), [UserPasswordSDSConsumerHttp.java · 36-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserPasswordSDSConsumerHttp.java#L36-L39)
- **Tiempo de espera:** el mismo de todas las llamadas a SDS (ver [Autenticar usuario](../autenticacion/autenticar.md#llamada-a-sds-autenticación)). [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/IntegrationTimeoutProperties.java#L20-L46)
- **Qué lee de la respuesta:** `MsgRsHdr`, y de él `Status.StatusCode` y `Status.StatusDesc`. [SdsResponseEvaluator.java · 24-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L24-L38)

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
| `X-IPAddr` | Body: `ipAddress` |
| `X-SessKey` | Body: `sessionId` |

[RequestHeadersFactory.java · 27-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L27-L34), [RequestHeadersFactory.java · 55-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L76), [CommonConstant.java · 51-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L51-L68)

**Estructura · lo que envía al servicio externo**

```json
{
  "Device": {
    "Serial": "Mozilla/5.0"
  },
  "SecretList": [
    {
      "SecretId": "password",
      "Secret": "<contraseña actual cifrada para SDS>"
    },
    {
      "SecretId": "password",
      "Secret": "<contraseña nueva cifrada para SDS>"
    }
  ]
}
```

Aquí `SecretList` sí es una lista: primero la contraseña actual y después la nueva, las dos con `SecretId` `password`. Los campos sin valor no se envían. [BodySDSRequestFactory.java · 72-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L72-L89), [ChangePassSDSRequest.java · 22-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/request/sds/ChangePassSDSRequest.java#L22-L29)

Deja en el log el body que recibe, con las dos contraseñas cifradas con RSA, porque `@InboundTrace` registra el parámetro `message`. También deja las cabeceras, con el token, el body que envía y la respuesta de SDS. [PassController.java · 20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/PassController.java#L20), [UserPasswordSDSConsumerHttp.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserPasswordSDSConsumerHttp.java#L43), [SdsHttpClientExecutor.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L41)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /change` y pasa el body al handler | [PassController.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/PassController.java#L19-L23) |
| Handler | Toma la fecha de compensación, cifra las dos contraseñas, arma cabeceras y body y llama al servicio de dominio | [UserChangePassSDSHandler.java · 25-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L25-L43) |
| Cifrado de la contraseña | Descifra con RSA y cifra con el cifrado de ATH | [PasswordCipherHelper.java · 15-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/PasswordCipherHelper.java#L15-L22) |
| Armado de cabeceras | Pide el token y construye las cabeceras, con `X-SessKey` | [RequestHeadersFactory.java · 27-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L27-L34), [RequestHeadersFactory.java · 55-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L76) |
| Armado del body | Construye `Device` y la lista `SecretList` | [BodySDSRequestFactory.java · 72-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L72-L89) |
| Servicio de dominio | Llama a SDS por su puerto, `UserPasswordSDSConsumer`, y evalúa la respuesta | [UserChangePassSDSService.java · 27-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserChangePassSDSService.java#L27-L31) |
| Evaluación | Decide el resultado de un cambio o asignación de contraseña | [SdsResponseEvaluator.java · 24-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L24-L38) |
| Cliente externo | Implementa el puerto: arma la URL y la petición | [UserPasswordSDSConsumerHttp.java · 32-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserPasswordSDSConsumerHttp.java#L32-L51) |
| Ejecutor HTTP | Hace la llamada, lee la respuesta y convierte los fallos en el error `"05"` | [SdsHttpClientExecutor.java · 35-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L35-L81) |
| Manejador de excepciones | Convierte el error de cambio de contraseña en HTTP 412 | [UserChangePassSDSExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/exception/UserChangePassSDSExceptionHandler.java#L26-L35) |
