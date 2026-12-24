---
title: Registrar usuario
summary: Consulta al usuario en SDS y, según exista o no, le asigna la contraseña o lo registra.
---
# Registrar usuario

Deja a un usuario en SDS con una contraseña. Primero consulta si el usuario existe: si no existe, lo registra con su nombre y su contraseña; si ya existe, solo le asigna la contraseña. Responde qué hizo y si salió bien; no guarda nada.

`POST /v1/sds-management/register`

## Entrada

No lleva cabeceras ni parámetros.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentType` | Texto | Sí | Tipo de documento del usuario, como `CC`. Va a SDS en mayúsculas en la cabecera `X-GovIssueIdentType`. Si llega nulo, la petición falla con HTTP 500. [RequestHeadersFactory.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L36-L38), [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73) |
| `documentNumber` | Texto | Sí | Número de documento. Va a SDS en la cabecera `X-IdentSerialNum` y entra en el cifrado de la contraseña. Si llega nulo, la petición falla con HTTP 500. [RequestHeadersFactory.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L74), [UserSDSHandler.java · 31-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L31-L34) |
| `pass` | Texto | Sí | Contraseña cifrada con RSA. El servicio la descifra y la vuelve a cifrar para SDS. Si llega nula o vacía, se envía sin `Secret`. [UserSDSHandler.java · 31-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L31-L34) |
| `userAgent` | Texto | Sí | Navegador o cliente del usuario. Entra en el cifrado y va a SDS como `DeviceAdmin.Serial` o `Device.Serial`. [BodySDSRequestFactory.java · 28-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L28-L32), [BodySDSRequestFactory.java · 49-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L49-L53) |
| `ipAddress` | Texto | Sí | Dirección IP del usuario. Va a SDS en la cabecera `X-IPAddr`. Si llega nula, la petición falla con HTTP 500. [RequestHeadersFactory.java · 75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L75) |
| `firstName` | Texto | No | Nombre del usuario. Forma `CustName.LegalName` con `lastName`, separados por un espacio. Si falta, va el texto `null` en su lugar. [BodySDSRequestFactory.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L21) |
| `lastName` | Texto | No | Apellido del usuario. Igual que `firstName`. [BodySDSRequestFactory.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L21) |
| `email`, `numberPhone`, `username`, `bank`, `commercialAdvisor` | Texto | No | Se aceptan pero no se usan. [UserSDSData.java · 19-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/data/UserSDSData.java#L19-L34) |
| `bulkLoad` | Booleano | No | Se acepta pero no se usa. [UserSDSData.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/data/UserSDSData.java#L31) |

El servicio no valida el contenido de ningún campo. Los obligatorios lo son porque, si faltan, la petición termina en un error que el servicio no maneja y Micronaut responde HTTP 500. Si falta `documentType`, falla al pasarlo a mayúsculas mientras se arman las cabeceras. Si falta `documentNumber` o `ipAddress`, falla a más tardar en el cliente HTTP de Micronaut, que rechaza una cabecera con valor nulo (comprobado en `NettyHttpHeaders` de Micronaut 3.6.0). [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73), [UserSDSConsumerHttp.java · 56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L56)

**Entrada · lo que recibe**

```json
{
  "documentType": "CC",
  "documentNumber": "1000000001",
  "firstName": "Ana",
  "lastName": "Prueba",
  "email": "ana.prueba@example.com",
  "numberPhone": "3000000000",
  "username": "ana.prueba",
  "pass": "<contraseña cifrada con RSA, en Base64>",
  "userAgent": "Mozilla/5.0",
  "ipAddress": "0.0.0.0"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). El cuerpo de HTTP 200 es un `SdsProcessResult` con los campos `success`, `statusCode`, `message` y `actionExecuted`. `actionExecuted` dice qué hizo: `REGISTER` si registró, `UPDATE` si asignó la contraseña y `NONE` si no hizo ninguna de las dos. [SdsProcessResult.java · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/response/SdsProcessResult.java#L6-L13), [CommonConstant.java · 74-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L74-L77)

### Respuestas

| HTTP | `success` / `statusCode` / `actionExecuted` | `message` | Cuándo ocurre |
|---|---|---|---|
| 200 | `true` / `"0"` / `REGISTER` | `Successfully registered user` | El usuario no existía y SDS respondió al registro con `StatusCode` `"0"`. [SdsResponseEvaluator.java · 11-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L11-L16) |
| 200 | `false` / `StatusCode` de SDS / `REGISTER` | `StatusDesc` de SDS | El usuario no existía y SDS respondió al registro con otro código. [SdsResponseEvaluator.java · 18-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L18-L21) |
| 200 | `false` / sin `statusCode` / `REGISTER` | `Registration error` | El usuario no existía y la respuesta del registro no trae `MsgRsHdr`, incluida una respuesta vacía o 204. [SdsResponseEvaluator.java · 18-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L18-L21) |
| 200 | `true` / `"0"` / `UPDATE` | `Password successfully updated` | El usuario existía y SDS respondió a la asignación con `StatusCode` `"0"` o sin `MsgRsHdr`. [SdsResponseEvaluator.java · 24-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L24-L32) |
| 200 | `false` / `StatusCode` de SDS / `UPDATE` | `StatusDesc` de SDS, o `Unknown error in the update` si no trae `Status` | El usuario existía y SDS respondió a la asignación con otro código. [SdsResponseEvaluator.java · 34-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L34-L37) |
| 200 | `false` / `StatusCode` de SDS, si lo trae / `NONE` | `Unknown error when querying the user in SDS` | La consulta no trajo `CustName` ni el código `"117"`. No se registra ni se asigna nada. [UserSDSService.java · 49-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L49-L50), [SdsResponseEvaluator.java · 56-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L56-L58) |
| 412 | `statusCode` `"01"` | `FIND USER SDS FAILED` | La consulta a SDS falló sin una respuesta que se pudiera leer, o falló la obtención del token. [UserSDSConsumerHttp.java · 34-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L34-L38), [TokenManagerUtil.java · 34-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L34-L38) |
| 412 | `statusCode` `"03"` | `ERROR SAVING USER SDS` | El registro en SDS falló sin una respuesta que se pudiera leer. [UserSDSConsumerHttp.java · 41-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L41-L45) |
| 412 | `statusCode` `"06"` | `ERROR ASSIGNING PASSWORD TO USER SDS` | La asignación de contraseña falló sin una respuesta que se pudiera leer. [UserSDSConsumerHttp.java · 48-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L48-L52) |
| 412 | `statusCode` `"01"` | El de la librería, como `FAILURE RSA DECRYPTION` | La contraseña no se pudo descifrar con RSA o no se pudo cifrar para SDS. No se llama a SDS. [RSADecryptionLibrary.java · 33-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L33-L40), [ATHAESEncryptionLibrary.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/ATHAESEncryptionLibrary.java#L41-L43) |
| 400 | — | — | Falta el body |
| 500 | — | — | `documentType`, `documentNumber` o `ipAddress` llegaron nulos |
| 500 | — | — | El usuario no existía y SDS respondió al registro con `MsgRsHdr` pero sin `Status`: leer su descripción falla. [SdsResponseEvaluator.java · 18-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L18-L19) |

"Sin una respuesta que se pudiera leer" es un tiempo agotado, un error de conexión, un código de error sin cuerpo o un cuerpo que no es JSON. Si SDS responde con un código de error y un cuerpo JSON, ese cuerpo se evalúa como una respuesta más. [SdsHttpClientExecutor.java · 49-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L49-L61), [FindUserSDSExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/exception/FindUserSDSExceptionHandler.java#L26-L35)

Cómo leer el resultado: HTTP 200 no significa éxito; hay que mirar `success` y `actionExecuted`. Un `statusCode` `"01"` con `FIND USER SDS FAILED` puede venir de la consulta o del token.

### Ejemplos

**Salida · lo que responde** cuando el usuario no existía y quedó registrado:

```json
{
  "success": true,
  "statusCode": "0",
  "message": "Successfully registered user",
  "actionExecuted": "REGISTER"
}
```

**Salida · lo que responde** cuando la consulta no permite decidir:

```json
{
  "success": false,
  "message": "Unknown error when querying the user in SDS",
  "actionExecuted": "NONE"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Secuencia de Registrar usuario
  accDescr: Consulta del usuario en SDS y, según el resultado, registro o asignación de la contraseña
  autonumber
  participant C as Cliente
  participant CT as Controlador
  participant H as Handler
  participant T as Librería del token
  participant S as Servicio de dominio
  participant HC as Cliente HTTP
  participant SDS as SDS
  C->>CT: POST /v1/sds-management/register
  CT->>H: body
  H->>H: cifra la contraseña
  H->>T: pide el token
  T-->>H: token
  H->>S: cabeceras y dos bodies
  S->>HC: consulta el usuario
  HC->>SDS: GET consulta de usuario
  SDS-->>S: respuesta de la consulta
  alt Trae CustName
    S->>SDS: POST asignación de contraseña
    SDS-->>S: respuesta
  else StatusCode 117
    S->>SDS: POST registro de usuario
    SDS-->>S: respuesta
  end
  S-->>C: SdsProcessResult
```

**Paso a paso del diagrama**

1. El cliente envía el body. [RegisterController.java · 20-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/RegisterController.java#L20-L22)
2. El controlador lo pasa al handler, que toma la fecha actual como fecha de compensación. [RegisterController.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/RegisterController.java#L23), [UserSDSHandler.java · 28-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L28-L29)
3. El handler cifra la contraseña: la descifra con RSA y la vuelve a cifrar con el cifrado de ATH. Si el descifrado o el cifrado falla, responde HTTP 412 con `statusCode` `"01"`. [UserSDSHandler.java · 31-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L31-L34), [PasswordCipherHelper.java · 15-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/PasswordCipherHelper.java#L15-L22), [ATHAESEncryptionLibrary.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/ATHAESEncryptionLibrary.java#L32-L45)
4. Al armar las cabeceras, pide el token a la librería. [RequestHeadersFactory.java · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L56)
5. La librería devuelve el token. Si falla, responde HTTP 412 con `statusCode` `"01"`. Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). [TokenManagerUtil.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L30-L38)
6. El handler arma las cabeceras y dos bodies, uno para registrar y otro para asignar la contraseña, y llama al servicio de dominio. Si `documentType` llega nulo, falla al armar las cabeceras con HTTP 500. [UserSDSHandler.java · 36-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L36-L40), [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73)
7. El servicio de dominio consulta el usuario. [UserSDSService.java · 35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L35)
8. El cliente HTTP hace el `GET` de consulta, sin body, con el usuario en las cabeceras. Si otra cabecera es nula, falla aquí con HTTP 500. [UserSDSConsumerHttp.java · 34-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L34-L38), [UserSDSConsumerHttp.java · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L55-L56)
9. SDS responde. Si no hay una respuesta que se pueda leer, responde HTTP 412 con `statusCode` `"01"`. [SdsHttpClientExecutor.java · 37-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L37-L61)
10. Si la respuesta trae `CustName`, el usuario existe y el servicio hace el `POST` de asignación de contraseña. [UserSDSService.java · 37-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L37-L39), [SdsResponseEvaluator.java · 64-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L64-L66)
11. Evalúa esa respuesta como un cambio de contraseña. Si falla sin respuesta, responde HTTP 412 con `statusCode` `"06"`. [UserSDSService.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L40), [UserSDSConsumerHttp.java · 48-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L48-L52)
12. Si en cambio trae `MsgRsHdr.Status.StatusCode` `"117"`, el usuario no existe y el servicio hace el `POST` de registro. [UserSDSService.java · 43-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L43-L45), [SdsResponseEvaluator.java · 60-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L60-L62), [CommonConstant.java · 72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L72)
13. Evalúa esa respuesta como un registro. Si falla sin respuesta, responde HTTP 412 con `statusCode` `"03"`. [UserSDSService.java · 46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L46), [UserSDSConsumerHttp.java · 41-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L41-L45)
14. Responde el resultado. Si la consulta no trajo ni `CustName` ni `"117"`, responde `NONE` sin llamar más. [UserSDSService.java · 49-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L49-L50)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar un usuario
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿La contraseña, si llegó, se descifró y se cifró para SDS?"}
  C -->|No| R412C["412, statusCode 01, mensaje de la librería"]
  C -->|Sí| D{"¿Se obtuvo el token?"}
  D -->|No| R412T["412, statusCode 01, FIND USER SDS FAILED"]
  D -->|Sí| E{"¿documentType, documentNumber e ipAddress tienen valor?"}
  E -->|No| R500["HTTP 500"]
  E -->|Sí| F["Consulta el usuario"]
  F --> G{"¿Hay una respuesta que se pueda leer?"}
  G -->|No| R412Q["412, statusCode 01"]
  G -->|Sí| H{"¿Trae CustName?"}
  H -->|Sí| I["Asigna la contraseña"]
  I --> I2{"¿Hay una respuesta que se pueda leer?"}
  I2 -->|No| R412U["412, statusCode 06"]
  I2 -->|Sí| I3["Evalúa como cambio: UPDATE"]
  H -->|No| J{"¿StatusCode es 117?"}
  J -->|No| RNONE["success false, NONE"]
  J -->|Sí| K["Registra el usuario"]
  K --> K2{"¿Hay una respuesta que se pueda leer?"}
  K2 -->|No| R412R["412, statusCode 03"]
  K2 -->|Sí| K3{"¿StatusCode es 0?"}
  K3 -->|Sí| ROK["success true, REGISTER"]
  K3 -->|No| K4{"¿Trae MsgRsHdr?"}
  K4 -->|No| RREG["success false, Registration error"]
  K4 -->|"Sí, con Status"| RKO["success false, descripción de SDS"]
  K4 -->|"Sí, sin Status"| R500B["HTTP 500"]
```

### Llamada a SDS, consulta de usuario

- **Método y URL:** `GET` al valor de `domain.consumers.host` con el de `domain.resource.uri.get-user` agregado como ruta, sin body ni parámetros. [UserSDSParameterStore.java · 38-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/parameter/UserSDSParameterStore.java#L38-L40), [UserSDSConsumerHttp.java · 34-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L34-L38), [UserSDSConsumerHttp.java · 69-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L69-L71)
- **Qué lee de la respuesta:** si trae `CustName` y, si no, `MsgRsHdr.Status.StatusCode`. [SdsResponseEvaluator.java · 60-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L60-L66)

Lo que recibe SDS, sin body:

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
| `X-GovIssueIdentType` | Body: `documentType`, en mayúsculas |
| `X-IdentSerialNum` | Body: `documentNumber` |
| `X-IPAddr` | Body: `ipAddress` |
| `X-LegalName` | Fijo: `PasarelaAvalPay` |

[RequestHeadersFactory.java · 36-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L36-L43), [RequestHeadersFactory.java · 55-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L76), [CommonConstant.java · 51-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L51-L68)

No lleva `X-SessKey`. Las cabeceras se arman una sola vez, así que el registro y la asignación de contraseña llevan el mismo `X-RqUID` y la misma fecha de compensación. [UserSDSHandler.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L36), [CommonConstant.java · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L55)

### Llamada a SDS, registro de usuario

- **Método y URL:** `POST` a la misma URL de la consulta. [UserSDSConsumerHttp.java · 41-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L41-L45)
- **Qué lee de la respuesta:** `MsgRsHdr.Status.StatusCode` y `MsgRsHdr.Status.StatusDesc`. [SdsResponseEvaluator.java · 11-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L11-L22)

Lo que recibe SDS: las mismas cabeceras de la consulta, con los mismos valores.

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
| `X-GovIssueIdentType` | Body: `documentType`, en mayúsculas |
| `X-IdentSerialNum` | Body: `documentNumber` |
| `X-IPAddr` | Body: `ipAddress` |
| `X-LegalName` | Fijo: `PasarelaAvalPay` |

[RequestHeadersFactory.java · 36-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L36-L43), [RequestHeadersFactory.java · 55-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L76), [CommonConstant.java · 51-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L51-L68)

**Estructura · lo que envía al servicio externo** para registrar:

```json
{
  "CustName": {
    "LegalName": "Ana Prueba"
  },
  "DeviceAdmin": {
    "Serial": "Mozilla/5.0",
    "Name": ""
  },
  "RefInfo": {
    "RefType": "CLAVE_UNIVERSAL",
    "RefId": "NO"
  },
  "SecretList": {
    "SecretId": "password",
    "Secret": "<contraseña cifrada para SDS>"
  }
}
```

`DeviceAdmin.Name` siempre va, vacío, porque el campo está marcado para incluirse siempre. `RefInfo` y `SecretId` son fijos. Los demás campos sin valor no se envían. [BodySDSRequestFactory.java · 17-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L17-L39), [SdsDeviceAdmin.java · 21-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/request/sds/common/SdsDeviceAdmin.java#L21-L23), [CommonConstant.java · 28-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L28-L30)

### Llamada a SDS, asignación de contraseña

- **Método y URL:** `POST` al valor de `domain.consumers.host` con el de `domain.resource.uri.password-user` agregado como ruta. Es la misma propiedad del cambio de contraseña. [UserSDSParameterStore.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/parameter/UserSDSParameterStore.java#L41-L43), [UserSDSConsumerHttp.java · 48-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L48-L52)
- **Qué lee de la respuesta:** `MsgRsHdr`, y de él `Status.StatusCode` y `Status.StatusDesc`. [SdsResponseEvaluator.java · 24-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L24-L38)

Lo que recibe SDS: las mismas cabeceras de la consulta, con los mismos valores.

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
| `X-GovIssueIdentType` | Body: `documentType`, en mayúsculas |
| `X-IdentSerialNum` | Body: `documentNumber` |
| `X-IPAddr` | Body: `ipAddress` |
| `X-LegalName` | Fijo: `PasarelaAvalPay` |

[RequestHeadersFactory.java · 36-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L36-L43), [RequestHeadersFactory.java · 55-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L76), [CommonConstant.java · 51-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L51-L68)

**Estructura · lo que envía al servicio externo** para asignar la contraseña:

```json
{
  "SecretList": {
    "SecretId": "password",
    "Secret": "<contraseña cifrada para SDS>"
  },
  "Device": {
    "Serial": "Mozilla/5.0"
  }
}
```

[BodySDSRequestFactory.java · 41-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L41-L55)

Las tres llamadas usan el tiempo de espera de todas las llamadas a SDS (ver [Autenticar usuario](../autenticacion/autenticar.md#llamada-a-sds-autenticación)). Deja en el log el body que recibe, con la contraseña cifrada con RSA, la URL, las cabeceras con el token, el body que envía y cada respuesta de SDS. [RegisterController.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/RegisterController.java#L21), [UserSDSConsumerHttp.java · 73-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L73-L79), [SdsHttpClientExecutor.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L41)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST` y pasa el body al handler | [RegisterController.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/RegisterController.java#L20-L24) |
| Handler | Toma la fecha de compensación, cifra la contraseña, arma las cabeceras y los dos bodies y llama al servicio de dominio | [UserSDSHandler.java · 27-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L27-L41) |
| Cifrado de la contraseña | Descifra con RSA y cifra con el cifrado de ATH | [PasswordCipherHelper.java · 15-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/PasswordCipherHelper.java#L15-L22) |
| Armado de cabeceras | Pide el token y construye las cabeceras, con `X-LegalName` | [RequestHeadersFactory.java · 36-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L36-L43), [RequestHeadersFactory.java · 55-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L76) |
| Armado de los bodies | Construye el body de registro y el de asignación de contraseña | [BodySDSRequestFactory.java · 17-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L17-L55) |
| Servicio de dominio | Consulta, decide si registra o asigna la contraseña y evalúa el resultado, por su puerto `UserSDSConsumer` | [UserSDSService.java · 30-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L30-L51) |
| Evaluación | Decide si el usuario existe y el resultado de cada operación | [SdsResponseEvaluator.java · 11-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L11-L66) |
| Cliente externo | Implementa el puerto: arma la URL de cada operación y su error | [UserSDSConsumerHttp.java · 34-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L34-L79) |
| Ejecutor HTTP | Hace la llamada, lee la respuesta y convierte los fallos en el error de cada operación | [SdsHttpClientExecutor.java · 35-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L35-L81) |
| Manejador de excepciones | Convierte los errores `"01"`, `"03"` y `"06"` en HTTP 412 | [FindUserSDSExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/exception/FindUserSDSExceptionHandler.java#L26-L35) |
