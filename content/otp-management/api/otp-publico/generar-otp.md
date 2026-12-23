---
title: Generar OTP público
summary: Pide a ATH un código OTP para una persona, con el identificador de cliente cifrado, y responde sin cuerpo.
---
# Generar OTP público

Pide a ATH que genere y envíe un código de un solo uso a una persona. Quien llama debe identificarse con `clientid`, cifrado. Antes de pedirlo, el servicio revisa que la persona no esté bloqueada.

La respuesta de éxito no trae datos.

> **Advertencia.** HTTP 200 no asegura que el código se haya generado: la respuesta es igual si ATH lo rechaza o si la persona está excluida. Ver [Inconsistencias](../../configuracion/inconsistencias.md#respuestas-de-la-api).

`POST /v1/public/otp-dale-management`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es | Ejemplo |
|---|---|---|---|
| `clientid` | Sí. Si falta, HTTP 400; si no es válida, `14` | Identificador de cliente, cifrado con RSA. Descifrado, debe ser igual a `aws.cognito.client-id` | `<clientid cifrado>` |
| `ipAddress` | Sí. Si falta, HTTP 400 | Dirección IP de la persona. Va a ATH sin cambios | `192.0.2.10` |
| `Content-Type` | Sí. Otro valor da HTTP 415 | Formato del body | `application/json` |

[OtpDalePublicController.java · 70-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L70-L73)

### Body

El código no obliga a enviar ningún campo: las anotaciones `@NotBlank` y `@NotNull` de la clase no se ejecutan, porque nada activa la validación. La columna Obligatorio dice qué pasa si el campo falta. "Cifrado" quiere decir RSA, como explica [Datos cifrados](../index.md#datos-cifrados).

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `identificationType` | Texto cifrado | Sí. Si falta, HTTP 500 | Tipo de documento de la persona | `CC` antes de cifrar |
| `documentNumber` | Texto cifrado | Sí. Si falta, HTTP 500 | Número de documento de la persona | `1000000001` antes de cifrar |
| `firstName` | Texto | No | Nombre. El código lo recibe, pero no lo usa | `Ana` |
| `lastName` | Texto | No | Apellido. El código lo recibe, pero no lo usa | `Pérez` |
| `phoneNumber` | Texto cifrado | No. Si falta, a ATH va `1`; si llega vacío, va vacío | Celular de la persona | `3000000000` antes de cifrar |
| `userAgent` | Texto | No | Navegador de la persona. El código lo recibe, pero no lo usa | `Mozilla/5.0` |
| `processOtp` | Texto | Sí. Si falta, HTTP 500; vacío, `02` | Proceso para el que se pide el código. Acepta cualquier valor | `OLVIDO CLAVE` |
| `eligibilityRequired` | Booleano | No. Vale `false` | El código lo recibe, pero no lo usa | `false` |
| `otpNotificationType` | Texto | No | El código lo recibe, pero no lo usa | `LOGIN` |
| `notificationInfo` | Objeto | Sí. Si falta, HTTP 500 | Datos del envío | Ver las filas siguientes |
| `notificationInfo.notificationTypeCode` | Texto | No. Si falta, a ATH va `null` | Medio de envío. Va a ATH sin cambios | `SMS` |
| `notificationInfo.recipients` | Lista de textos cifrados | Sí. Si falta, HTTP 500; puede ir vacía | Destinatarios. Solo se usa el primero, si es un correo | `persona@example.com` antes de cifrar |
| `notificationInfo.subject` | Texto | No | Asunto. El código lo recibe, pero no lo usa | `Código OTP` |
| `notificationInfo.resend` | Booleano | No. Vale `false` | Si es un reenvío. El código solo lo pasa al log | `false` |

[OtpDaleCreateData.java · 24-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/data/dale/OtpDaleCreateData.java#L24-L35), [NotificationInfoData.java · 23-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/data/NotificationInfoData.java#L23-L28), [OtpDaleCreateHandler.java · 87-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L87-L98), [OtpAthCreateFactory.java · 11-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpAthCreateFactory.java#L11-L31)

**Entrada · lo que recibe**

```json
{
  "identificationType": "<tipo de documento cifrado>",
  "documentNumber": "<número de documento cifrado>",
  "firstName": "Ana",
  "lastName": "Pérez",
  "phoneNumber": "<celular cifrado>",
  "userAgent": "Mozilla/5.0",
  "processOtp": "OLVIDO CLAVE",
  "eligibilityRequired": false,
  "otpNotificationType": "LOGIN",
  "notificationInfo": {
    "notificationTypeCode": "SMS",
    "recipients": [
      "<correo cifrado>"
    ],
    "subject": "Código OTP",
    "resend": false
  }
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre | Cuerpo |
|---|---|---|---|
| 200 | — | ATH generó el código | Vacío |
| 200 | — | ATH no generó el código | Vacío |
| 200 | — | La persona está en la lista de exclusión, aunque `clientid` no sea válido | Vacío |
| 400 | `14` | `clientid` no es el configurado | `statusCode` y `message` |
| 400 | `16` | Un dato no se pudo descifrar, o falló el cálculo de la huella de la persona | `statusCode` y `message` |
| 400 | — | Falta una cabecera obligatoria o el body, o el body no es un JSON válido | JSON de Micronaut |
| 412 | `11` | La persona está bloqueada por códigos equivocados, en el primer o el segundo bloqueo | `statusCode`, `message` y `timeRemaining` |
| 412 | `11` | La persona pasó el límite de códigos pedidos | `statusCode`, `message` y `timeRemaining` |
| 412 | `02` | `processOtp` llegó vacío. ATH ya generó el código | `statusCode` y `message` |
| 412 | `02` | El conteo guardado de la persona es cero o menor | `statusCode` y `message` |
| 415 | — | `Content-Type` no es `application/json` | JSON de Micronaut |
| 500 | — | ATH respondió con error, no respondió a tiempo o su respuesta no es un JSON válido | El texto `OTP ATH CREATE FAILED` |
| 500 | — | No se pudo obtener el token de acceso a ATH | El texto `CAN NOT GENERATE ATH TOKEN` |
| 500 | — | Falta `notificationInfo`, `recipients`, `identificationType`, `documentNumber` o `processOtp`, o ATH respondió sin código y sin motivo | Vacío |
| 500 | — | `documentNumber` o un destinatario tiene menos de tres caracteres, falla DynamoDB o no se puede bajar el certificado | El mensaje del error |

[OtpDaleCreateHandler.java · 55-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L55-L85), [OtpDaleCreateService.java · 40-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L40-L72), [OtpCreateDynamodbRepository.java · 53-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L53-L72), [OtpDaleValidateGenerationService.java · 46-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateGenerationService.java#L46-L73), [LoggerUtil.java · 22-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/util/LoggerUtil.java#L22-L31), [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/GeneralExceptionHandler.java#L24-L27)

### Ejemplos

Cuando ATH genera el código, la respuesta es HTTP 200 sin cuerpo.

**Salida · lo que responde** cuando `clientid` no es válido:

```json
{
  "statusCode": "14",
  "message": "INVALID CLIENT ID"
}
```

**Salida · lo que responde** cuando la persona está bloqueada. El tiempo va en milisegundos:

```json
{
  "statusCode": "11",
  "message": "BLOCKADE",
  "timeRemaining": 1800000
}
```

**Salida · lo que responde** cuando un dato no se puede descifrar:

```json
{
  "statusCode": "16",
  "message": "FAILURE RSA DECRYPTION"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Generación de un código OTP por la ruta pública
  autonumber
  participant C as Cliente
  participant S as OTP Management
  participant F as Tabla de fallos
  participant V as Tabla de datos volátiles
  participant T as Servicio de token
  participant G as Tabla de generaciones
  participant A as ATH
  participant R as Tabla de registro de OTP
  C->>S: POST con los datos cifrados
  S->>S: Descifra los datos y revisa la lista de exclusión
  S->>S: Descifra clientid y lo compara
  S->>F: Busca los códigos equivocados de la persona
  F-->>S: Conteo y fechas de bloqueo
  S->>V: Busca un token de acceso vigente
  V-->>S: Token, si lo hay
  opt No hay token vigente
    S->>T: Pide un token
    T-->>S: Token y duración
    S->>V: Guarda el token
  end
  S->>G: Busca los códigos pedidos por la persona
  G-->>S: Conteo y fecha de bloqueo
  S->>A: POST para generar el código
  A-->>S: Identificador del código o motivo del rechazo
  S->>G: Suma uno al conteo, si hay código
  S->>R: Guarda el registro del código
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El cliente envía la petición. [OtpDalePublicController.java · 68-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L68-L95)
2. Descifra el documento, el celular y los destinatarios. Si la persona está en la [lista de exclusión](#lista-de-exclusión), responde HTTP 200 vacío y no sigue. [OtpDaleCreateHandler.java · 57-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L57-L60), [OtpDaleCreateHandler.java · 87-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L87-L98)
3. Descifra `clientid` y lo compara con el configurado. Si no es igual, responde `14`. [OtpDaleCreateHandler.java · 100-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L100-L109)
4. Calcula la huella de la persona y busca sus códigos equivocados. [OtpDaleCreateHandler.java · 63-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L63-L66), [OtpDaleValidateGenerationService.java · 31-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateGenerationService.java#L31-L44) Ficha en el diccionario de datos: [Tabla de fallos](../../arquitectura/datos.md#tabla-de-fallos).
5. Si está en el primer o en el segundo bloqueo, responde `11` con lo que falta. [OtpDaleValidateGenerationService.java · 46-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateGenerationService.java#L46-L73)
6. Al armar las cabeceras para ATH, la librería busca un token de acceso guardado. [OtpHeadersFactory.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L38), [AthTokenManager.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L19-L31) Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
7. Recibe el token solo si no ha vencido. `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`
8. Sin token vigente, la librería pide uno. Ver [Llamada al servicio de token](#llamada-al-servicio-de-token).
9. Recibe el token. Si la petición falla, el endpoint responde HTTP 500. [AthTokenManager.java · 27-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L27-L30)
10. Guarda el token hasta que venza. `Util.class` en `dale-pasarela-commons-1.1.0-6.jar`
11. Busca cuántos códigos lleva pedidos la persona. [OtpDaleCreateService.java · 45-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L45-L52) Ficha en el diccionario de datos: [Tabla de generaciones](../../arquitectura/datos.md#tabla-de-generaciones).
12. Si pasó el límite, guarda la fecha de bloqueo si aún no la tiene y responde `11`. [OtpCreateDynamodbRepository.java · 60-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L60-L67)
13. Pide a ATH el código. Ver [Llamada a ATH para generar el código](#llamada-a-ath-para-generar-el-código). [OtpDaleCreateService.java · 56-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L56-L57)
14. Recibe la respuesta. Sin `TrnRqUID`, el código no se generó. [OtpDaleCreateService.java · 59-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L59-L62)
15. Si hay código, suma uno al conteo y borra la fecha de bloqueo. Sin fila, la crea. [OtpDaleCreateService.java · 64-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L64-L65), [OtpCreateDynamodbRepository.java · 91-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L91-L113)
16. Revisa que `processOtp` no esté vacío y guarda el registro, haya código o no. Si falla al guardarlo, no cambia la respuesta. [OtpDaleCreateHandler.java · 74-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L74-L82), [OtpValidationTempDynamodbRepository.java · 33-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpValidationTempDynamodbRepository.java#L33-L43) Ficha en el diccionario de datos: [Tabla de registro de OTP](../../arquitectura/datos.md#tabla-de-registro-de-otp).
17. Responde HTTP 200 sin cuerpo, porque el método del controlador no devuelve nada. [OtpDalePublicController.java · 70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L70), [OtpDalePublicController.java · 95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L95)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al generar un código OTP por la ruta pública
  A["Llega la petición"] --> B{"¿Trae las cabeceras y un JSON válido?"}
  B -->|No| R400["HTTP 400"]
  B -->|Sí| B2{"¿Trae los campos obligatorios?"}
  B2 -->|No| R500["HTTP 500"]
  B2 -->|Sí| C{"¿Se descifran los datos?"}
  C -->|No| E16["400 con 16"]
  C -->|Sí| D{"¿La persona está excluida?"}
  D -->|Sí| REXC["200 sin cuerpo"]
  D -->|No| CI{"¿clientid se descifra?"}
  CI -->|No| E16
  CI -->|Sí| CI2{"¿clientid es el configurado?"}
  CI2 -->|No| E14["400 con 14"]
  CI2 -->|Sí| E{"¿Está bloqueada por códigos equivocados?"}
  E -->|Sí| E11["412 con 11"]
  E -->|No| F{"¿Hay token de acceso o se obtiene uno?"}
  F -->|No| R500T["HTTP 500: CAN NOT GENERATE ATH TOKEN"]
  F -->|Sí| P{"¿Llega processOtp?"}
  P -->|No| R500
  P -->|Sí| G{"¿Pasó el límite de códigos pedidos?"}
  G -->|Sí| E11
  G -->|No| G2{"¿El conteo es mayor que cero?"}
  G2 -->|No| E02["412 con 02"]
  G2 -->|Sí| H["Pide el código a ATH"]
  H --> I{"¿ATH respondió bien?"}
  I -->|No| R500A["HTTP 500: OTP ATH CREATE FAILED"]
  I -->|Sí| J{"¿Trae TrnRqUID?"}
  J -->|Sí| K["Suma uno al conteo"]
  J -->|No| J2{"¿Trae el motivo?"}
  J2 -->|No| R500
  J2 -->|Sí| L{"¿processOtp está vacío?"}
  K --> L
  L -->|Sí| E02
  L -->|No| M["Guarda el registro del código"]
  M --> R200["200 sin cuerpo"]
```

El dibujo no incluye las fallas de DynamoDB, que responden HTTP 500, salvo al guardar el registro: esa no cambia la respuesta. Tampoco la falla al bajar el certificado de S3, que ocurre antes de estos pasos. [OtpValidationTempDynamodbRepository.java · 35-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpValidationTempDynamodbRepository.java#L35-L42), [HttpClientOtpConfiguration.java · 50-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/HttpClientOtpConfiguration.java#L50-L71)

### Lista de exclusión

Hay personas a las que el servicio no les genera códigos. Si `otp.excludeUser.enable` está activo, busca el tipo y el número de documento, juntos y ya descifrados, dentro del texto de `otp.excludeUser.list`. [OtpExclusionValidationService.java · 19-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpExclusionValidationService.java#L19-L28)

Si los encuentra, termina ahí: no revisa bloqueos, no llama a ATH y no guarda nada. Responde HTTP 200 vacío, y ni siquiera revisa `clientid`. [OtpDaleCreateHandler.java · 58-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L58-L61)

La búsqueda es por parte del texto, no por persona completa. Un documento que sea el comienzo de otro de la lista también queda excluido. [OtpExclusionValidationService.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpExclusionValidationService.java#L27)

### Llamada al servicio de token

ATH exige un token de acceso en la cabecera `Authorization`. Lo consigue la librería `dale-pasarela-commons`, no el código propio. Primero busca uno vigente en la [tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). Si no lo hay, lo pide y lo guarda. Comprobado en `Util.class` y `AthTokenService.class` de `dale-pasarela-commons-1.1.0-6.jar`. [AthTokenManager.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L19-L31)

| Dato | Valor |
|---|---|
| Método | `POST` |
| URL | Parámetro `/<ruta>/lib/ath/auth-url`, sin cambios. `<ruta>` es el valor de `otp.params.dale-runway` |
| Certificado | El que baja de S3 con `/<ruta>/lib/ath/s3/key`. Ver [Certificados](../../arquitectura/datos.md#certificados) |

| Cabecera | Valor |
|---|---|
| `Content-Type` | `application/x-www-form-urlencoded` |
| `Accept` | `application/json` |

El body va como formulario:

| Campo | Valor |
|---|---|
| `client_id` | Parámetro `/<ruta>/lib/ath/client-id` |
| `client_secret` | Parámetro `/<ruta>/lib/ath/client-secret` |
| `scope` | Parámetro `/<ruta>/lib/ath/scope` |
| `grant_type` | Parámetro `/<ruta>/lib/ath/grant-type` |

De la respuesta usa estos campos:

| Campo | Para qué |
|---|---|
| `access_token` | Va en `Authorization`, después del tipo y un espacio |
| `token_type` | Va al inicio de `Authorization` |
| `expires_in` | Segundos que se guarda el token para reusarlo |

Si la librería no puede obtener el token, el endpoint responde HTTP 500 con el texto `CAN NOT GENERATE ATH TOKEN`. [AthTokenManager.java · 27-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L27-L30), [OtpAthState.java · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/exception/OtpAthState.java#L8), [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/GeneralExceptionHandler.java#L24-L27)

### Llamada a ATH para generar el código

| Dato | Valor | Evidencia |
|---|---|---|
| Método | `POST` | [OtpAthCreateConsumerHttp.java · 96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L96) |
| URL | Valor de `otp.generate.ath.api`. El código no agrega ruta ni parámetros | [OtpParameterStore.java · 57-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/parameter/OtpParameterStore.java#L57-L58), [OtpAthCreateConsumerHttp.java · 95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L95) |
| Certificado | `avc.jks`, que baja de S3. Ver [Certificados](../../arquitectura/datos.md#certificados) | [HttpClientOtpConfiguration.java · 96-111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/HttpClientOtpConfiguration.java#L96-L111) |
| Tiempo de espera | El de [Clientes HTTP](../../configuracion/propiedades.md#clientes-http), 29 segundos si no se configura otro | [HttpClientOtpConfiguration.java · 81-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/HttpClientOtpConfiguration.java#L81-L89) |

**Cabeceras**

| Cabecera | Valor | Evidencia |
|---|---|---|
| `X-RqUID` | Fecha y hora actuales, con el formato `yyyy-MM-dd'T'HH:mm:ss.SSS` | [OtpHeadersFactory.java · 33-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L33-L37), [CommonConstant.java · 115-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L115-L117) |
| `Authorization` | Tipo y token del [servicio de token](#llamada-al-servicio-de-token) | [OtpHeadersFactory.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L38) |
| `X-Name` | `GOU` | [OtpHeadersFactory.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L39), [CommonConstant.java · 89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L89) |
| `X-Channel` | `GOU` | [OtpHeadersFactory.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L40) |
| `X-CompanyId` | `10999` | [OtpHeadersFactory.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L41), [CommonConstant.java · 92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L92) |
| `X-IPAddr` | La cabecera `ipAddress` de la petición | [OtpHeadersFactory.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L42) |
| `X-SessKey` | `GOU` | [OtpHeadersFactory.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L43) |
| `X-NextDt` | Fecha y hora actuales, con el formato `yyyy-MM-dd'T'HH:mm:ss.SSSSSS` | [OtpHeadersFactory.java · 44-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L44-L45), [CommonConstant.java · 104](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L104) |
| `X-GovIssueIdentType` | `CC`, siempre | [OtpHeadersFactory.java · 46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L46) |
| `X-IdentSerialNum` | `documentNumber`, ya descifrado | [OtpHeadersFactory.java · 47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L47) |
| `X-Language` | `es_CO` | [OtpHeadersFactory.java · 48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L48), [CommonConstant.java · 94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L94) |
| `X-LegalName` | `BBOGOTA` | [OtpHeadersFactory.java · 49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L49), [CommonConstant.java · 93](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L93) |
| `X-CustIdentType` | `CC`, siempre | [OtpHeadersFactory.java · 50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L50) |
| `X-CustIdentNum` | `documentNumber`, ya descifrado | [OtpHeadersFactory.java · 51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L51) |
| `Content-Type` | `application/json` | [OtpHeadersFactory.java · 52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L52) |
| `X-IBM-Client-Id` | Valor de `otp.ath.client-id` | [OtpHeadersFactory.java · 53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L53), [OtpParameterStore.java · 63-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/parameter/OtpParameterStore.java#L63-L64) |

**Body**

| Campo | Tipo | Valor | Evidencia |
|---|---|---|---|
| `Transaction.TrnType` | Texto | `processOtp` en mayúsculas | [CreateOtpRequestBodyFactory.java · 31-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L31-L35) |
| `Transaction.TrnInfo` | Texto | `processOtp` en mayúsculas más `_PORTAL_GOU`. Si el proceso es `OLVIDO CLAVE`, el valor es `CAMBIO_CLAVE_OLVIDO_PORTAL_GOU` | [CreateOtpRequestBodyFactory.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L36-L38), [CommonConstant.java · 112-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L112-L113) |
| `Transaction.SubTrnType` | Texto | `SIN_EVENT_TYPE` | [CreateOtpRequestBodyFactory.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L39), [CommonConstant.java · 96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L96) |
| `DevInfo.DevId` | Texto | `123456789`, fijo | [CreateOtpRequestBodyFactory.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L41-L43), [CommonConstant.java · 106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L106) |
| `RefInfo[0]` | Objeto | `RefType` es `CC`, siempre; `RefId`, el número de documento | [CreateOtpRequestBodyFactory.java · 16-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L16-L19) |
| `RefInfo[1]` | Objeto | `RefType` `DTL_FLD2` y `RefId` `00000000` | [CreateOtpRequestBodyFactory.java · 16-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L16-L19), [CommonConstant.java · 103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L103) |
| `RefInfo[2]` | Objeto | `RefType` `DTL_FLD3` y `RefId` `00000000` | [CreateOtpRequestBodyFactory.java · 16-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L16-L20) |
| `RefInfo[3]` | Objeto | `RefType` `IPADDR` y `RefId` la cabecera `ipAddress` | [CreateOtpRequestBodyFactory.java · 17-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L17-L20) |
| `RefInfo[4]` | Objeto | `RefType` `CELULAR` y `RefId` el celular. Si no llegó, `1`; si llegó vacío, vacío | [CreateOtpRequestBodyFactory.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L21), [CommonConstant.java · 114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L114) |
| `RefInfo[5]` | Objeto | `RefType` `CORREO` y `RefId` el primer destinatario, solo si contiene `@`. Si no, un texto vacío | [CreateOtpRequestBodyFactory.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L22), [OtpAthCreateFactory.java · 13-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpAthCreateFactory.java#L13-L20) |
| `RefInfo[6]` | Objeto | `RefType` `TIPO_ENVIO` y `RefId` el `notificationTypeCode` de la petición. Si no llegó, `null` | [CreateOtpRequestBodyFactory.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L22), [OtpAthCreateRequest.java · 43-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/request/ath/OtpAthCreateRequest.java#L43-L45) |

**Estructura · lo que envía a ATH**

```json
{
  "Transaction": {
    "TrnType": "OLVIDO CLAVE",
    "TrnInfo": "CAMBIO_CLAVE_OLVIDO_PORTAL_GOU",
    "SubTrnType": "SIN_EVENT_TYPE"
  },
  "DevInfo": {
    "DevId": "123456789"
  },
  "RefInfo": [
    {
      "RefType": "CC",
      "RefId": "1000000001"
    },
    {
      "RefType": "DTL_FLD2",
      "RefId": "00000000"
    },
    {
      "RefType": "DTL_FLD3",
      "RefId": "00000000"
    },
    {
      "RefType": "IPADDR",
      "RefId": "192.0.2.10"
    },
    {
      "RefType": "CELULAR",
      "RefId": "3000000000"
    },
    {
      "RefType": "CORREO",
      "RefId": "persona@example.com"
    },
    {
      "RefType": "TIPO_ENVIO",
      "RefId": "SMS"
    }
  ]
}
```

**Respuesta**

De la respuesta usa dos campos. Convierte además `AuthInfo`, pero no lo usa. [OtpAthCreateResponse.java · 15-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/response/ath/OtpAthCreateResponse.java#L15-L24)

| Campo | Para qué | Evidencia |
|---|---|---|
| `Transaction.TrnRqUID` | Si llega, el código se generó. Esta ruta no lo devuelve | [OtpDaleCreateService.java · 59-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L59-L67), [TransactionDto.java · 13-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/response/ath/TransactionDto.java#L13-L14) |
| `MsgRsHdr.Status.StatusDesc` | Si no llegó `TrnRqUID`, es el motivo. Esta ruta no lo devuelve | [OtpDaleCreateService.java · 59-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L59-L62), [StatusDto.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/response/ath/StatusDto.java#L22-L23) |

| Caso | Qué hace el servicio | Evidencia |
|---|---|---|
| HTTP de éxito con `TrnRqUID` | Suma el código al conteo y sigue | [OtpDaleCreateService.java · 64-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L64-L67) |
| HTTP de éxito sin `TrnRqUID` y con `StatusDesc` | Responde HTTP 200 sin cuerpo, sin sumar al conteo | [OtpDaleCreateService.java · 59-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L59-L62) |
| HTTP de éxito sin `TrnRqUID` ni `MsgRsHdr.Status` | Falla al leer el motivo: HTTP 500 sin cuerpo | [OtpDaleCreateService.java · 61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L61) |
| HTTP 4xx o 5xx | HTTP 500 con el texto `OTP ATH CREATE FAILED` | [OtpAthCreateConsumerHttp.java · 62-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L62-L65) |
| Se agota el tiempo de espera | HTTP 500 con el mismo texto | [OtpAthCreateConsumerHttp.java · 67-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L67-L69) |
| La respuesta no es un JSON válido | HTTP 500 con el mismo texto | [OtpAthCreateConsumerHttp.java · 71-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L71-L73) |
| Cualquier otra falla, como no poder conectarse | HTTP 500 con el mismo texto | [OtpAthCreateConsumerHttp.java · 75-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L75-L81) |

`OtpAthException` no tiene manejador propio: la convierte `GeneralExceptionHandler`. [OtpAthCreateConsumerHttp.java · 85-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L85-L90), [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/GeneralExceptionHandler.java#L24-L27)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe las cabeceras y el body y se los pasa al handler. No devuelve el resultado | [OtpDalePublicController.java · 68-96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L68-L96) |
| Handler | Descifra los datos, ordena los pasos y guarda el registro. Es el mismo de las dos rutas | [OtpDaleCreateHandler.java · 38-116](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L38-L116) |
| Descifrado RSA | Descifra los datos y `clientid` por el puerto `RSADecryption`. Si no puede, lanza el error `16` | [RSADecryptionLibrary.java · 17-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L17-L41) |
| Servicio de exclusión | Dice si la persona está en la lista de exclusión | [OtpExclusionValidationService.java · 16-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpExclusionValidationService.java#L16-L29) |
| Servicio de bloqueo por fallos | Revisa si la persona está bloqueada por códigos equivocados | [OtpDaleValidateGenerationService.java · 23-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateGenerationService.java#L23-L74) |
| Factory de la persona | Reúne los datos ya descifrados y toma el correo | [OtpAthCreateFactory.java · 9-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpAthCreateFactory.java#L9-L32) |
| Factory de cabeceras | Arma las cabeceras de ATH, con el token de acceso | [OtpHeadersFactory.java · 17-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L17-L57) |
| Token de ATH | Pide el token de acceso a la librería, por el puerto `TokenManager` | [AthTokenManager.java · 15-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L15-L44) |
| Factory del body | Arma el body de ATH | [CreateOtpRequestBodyFactory.java · 10-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/CreateOtpRequestBodyFactory.java#L10-L47) |
| Servicio de generación | Revisa el conteo, pide el código y suma uno | [OtpDaleCreateService.java · 27-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L27-L73) |
| Huella SHA-256 | Calcula la huella con que se busca a la persona en las tablas, por el puerto `SHA256Encryption` | [SHA256EncryptionLibrary.java · 18-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L18-L41) |
| Servicio de registro | Pide guardar el registro del código, por el puerto `OtpValidateRepository` | [ValidationOtpService.java · 15-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/enhanced/ValidationOtpService.java#L15-L32) |
| Cliente de ATH | Hace el `POST` y convierte cada falla en `OtpAthException` | [OtpAthCreateConsumerHttp.java · 30-101](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L30-L101) |
| Repositorio de generaciones | Lee y escribe la [tabla de generaciones](../../arquitectura/datos.md#tabla-de-generaciones) | [OtpCreateDynamodbRepository.java · 33-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L33-L175) |
| Lector de fallos | Lee la [tabla de fallos](../../arquitectura/datos.md#tabla-de-fallos) | [OtpDaleValidateDaoDynamodb.java · 22-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/dao/OtpDaleValidateDaoDynamodb.java#L22-L54) |
| Repositorio de registro | Escribe la [tabla de registro de OTP](../../arquitectura/datos.md#tabla-de-registro-de-otp) | [OtpValidationTempDynamodbRepository.java · 18-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpValidationTempDynamodbRepository.java#L18-L55) |
| Manejadores de excepciones | Convierten los bloqueos y los errores en HTTP 412, 400 o 500 | [OtpDaleTimeRemainingExceptionHandler.java · 21-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/OtpDaleTimeRemainingExceptionHandler.java#L21-L39), [OtpDaleExceptionHandler.java · 20-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/OtpDaleExceptionHandler.java#L20-L36), [CipherExceptionHandler.java · 20-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/CipherExceptionHandler.java#L20-L36), [EncryptionExceptionHandler.java · 20-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/EncryptionExceptionHandler.java#L20-L36), [ClientIdExceptionHandler.java · 20-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/ClientIdExceptionHandler.java#L20-L36), [GeneralExceptionHandler.java · 19-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/GeneralExceptionHandler.java#L19-L28) |
