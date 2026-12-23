---
title: Validar OTP público
summary: Pregunta a ATH si el código OTP que escribió una persona es correcto, con el identificador de cliente cifrado, y cuenta los fallos.
---
# Validar OTP público

Comprueba el código de un solo uso que escribió una persona. Quien llama debe identificarse con `clientid`, cifrado. El servicio envía el código a ATH, que dice si es correcto. Si lo es, reinicia los conteos de la persona. Si no lo es, suma un fallo.

Al llegar al límite de fallos, la persona queda bloqueada por un tiempo. Si vuelve a fallar después de ese primer bloqueo, empieza un segundo.

> **Advertencia.** Esta ruta exige `rqId`, pero [Generar OTP público](generar-otp.md) no lo devuelve. Solo lo devuelve [Generar OTP](../otp-privado/generar-otp.md). Ver [Inconsistencias](../../configuracion/inconsistencias.md#respuestas-de-la-api).

`POST /v1/public/otp-dale-management/validate`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es | Ejemplo |
|---|---|---|---|
| `clientid` | Sí. Si falta, HTTP 400; si no es válida, `14` | Identificador de cliente, cifrado con RSA. Descifrado, debe ser igual a `aws.cognito.client-id` | `<clientid cifrado>` |
| `ipAddress` | Sí. Si falta, HTTP 400 | Dirección IP de la persona. Va a ATH sin cambios | `192.0.2.10` |
| `rqId` | Sí. Si falta, HTTP 400 | Identificador del código en ATH, el que devuelve [Generar OTP](../otp-privado/generar-otp.md) | `71916ed7-2158-42a7-9d69-a82aec452b64` |
| `Content-Type` | Sí. Otro valor da HTTP 415 | Formato del body | `application/json` |

[OtpDalePublicController.java · 115-119](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L115-L119)

### Body

El código no obliga a enviar ningún campo: las anotaciones `@NotBlank` y `@NotNull` de la clase no se ejecutan, porque nada activa la validación. La columna Obligatorio dice qué pasa si el campo falta. "Cifrado" quiere decir RSA, como explica [Datos cifrados](../index.md#datos-cifrados).

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `identificationType` | Texto cifrado | Sí. Si falta, HTTP 500 | Tipo de documento, el mismo con que se pidió el código | `CC` antes de cifrar |
| `documentNumber` | Texto cifrado | Sí. Si falta, HTTP 500 | Número de documento, el mismo con que se pidió el código | `1000000001` antes de cifrar |
| `verificationCode` | Texto cifrado | Sí. Si falta, HTTP 500 | Código que escribió la persona | `123456` antes de cifrar |
| `userAgent` | Texto | No | Navegador de la persona. El código lo recibe, pero no lo usa | `Mozilla/5.0` |
| `sessionId` | Texto | No | El código lo recibe, pero no lo usa | `a1b2c3` |

[OtpDaleValidateData.java · 24-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/data/dale/OtpDaleValidateData.java#L24-L30), [OtpDaleValidateHandler.java · 76-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L76-L80)

**Entrada · lo que recibe**

```json
{
  "identificationType": "<tipo de documento cifrado>",
  "documentNumber": "<número de documento cifrado>",
  "verificationCode": "<código cifrado>",
  "userAgent": "Mozilla/5.0",
  "sessionId": "a1b2c3"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Un código equivocado no llega como `isValid` en `false`: llega como un error HTTP 412.

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre | Cuerpo |
|---|---|---|---|
| 200 | — | El código es correcto y la persona no está bloqueada | `isValid` en `true` |
| 200 | — | La persona está en la lista de exclusión y su documento llegó sin cifrar | `isValid` en `true` |
| 400 | `14` | `clientid` no es el configurado | `statusCode` y `message` |
| 400 | `16` | Un dato no se pudo descifrar, o falló el cálculo de la huella de la persona | `statusCode` y `message` |
| 400 | — | Falta una cabecera obligatoria o el body, o el body no es un JSON válido | JSON de Micronaut |
| 412 | `03` | El código es equivocado y aún quedan intentos | `statusCode` y `message` |
| 412 | `04` | El fallo llegó al límite, o la persona ya está en el primer bloqueo. También con un código correcto | `statusCode`, `message` y `timeRemaining` |
| 412 | `05` | El código es equivocado y el primer bloqueo ya venció, o la persona está en el segundo bloqueo | `statusCode`, `message` y `timeRemaining` |
| 415 | — | `Content-Type` no es `application/json` | JSON de Micronaut |
| 500 | — | ATH respondió con error, no respondió a tiempo o su respuesta no es un JSON válido | El texto `OTP ATH VALIDATE FAILED` |
| 500 | — | No se pudo obtener el token de acceso a ATH | El texto `CAN NOT GENERATE ATH TOKEN` |
| 500 | — | Falta `identificationType`, `documentNumber` o `verificationCode`. Una persona excluida con el documento sin cifrar no necesita `verificationCode`: recibe HTTP 200 | Vacío |
| 500 | — | El código es correcto, pero la persona no tiene fila en la [tabla de generaciones](../../arquitectura/datos.md#tabla-de-generaciones). Ver [Inconsistencias](../../configuracion/inconsistencias.md#intentos-y-bloqueos) | El mensaje del error |
| 500 | — | `documentNumber` tiene menos de tres caracteres, falla DynamoDB o no se puede bajar el certificado | El mensaje del error |

[OtpDaleValidateService.java · 57-168](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L57-L168), [OtpDaleValidateHandler.java · 44-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L44-L58), [LoggerUtil.java · 22-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/util/LoggerUtil.java#L22-L25), [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/GeneralExceptionHandler.java#L24-L27)

### Ejemplos

**Salida · lo que responde** cuando el código es correcto:

```json
{
  "isValid": true
}
```

**Salida · lo que responde** cuando el código es equivocado y quedan intentos:

```json
{
  "statusCode": "03",
  "message": "OTP ATH VALIDATE FAILED"
}
```

**Salida · lo que responde** cuando empieza el primer bloqueo. El tiempo va en milisegundos:

```json
{
  "statusCode": "04",
  "message": "OTP BLOCKING",
  "timeRemaining": 300000
}
```

**Salida · lo que responde** cuando empieza el segundo bloqueo:

```json
{
  "statusCode": "05",
  "message": "OTP BLOCKING",
  "timeRemaining": 3600000
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Validación de un código OTP por la ruta pública
  autonumber
  participant C as Cliente
  participant S as OTP Management
  participant V as Tabla de datos volátiles
  participant T as Servicio de token
  participant F as Tabla de fallos
  participant A as ATH
  participant G as Tabla de generaciones
  C->>S: POST con el código y los datos cifrados
  S->>S: Descifra clientid y lo compara
  S->>S: Revisa la lista de exclusión y descifra los datos
  S->>V: Busca un token de acceso vigente
  V-->>S: Token, si lo hay
  opt No hay token vigente
    S->>T: Pide un token
    T-->>S: Token y duración
    S->>V: Guarda el token
  end
  S->>F: Busca los códigos equivocados de la persona
  F-->>S: Conteo y fechas de bloqueo
  S->>A: PUT para validar el código
  A-->>S: Resultado de la validación
  alt El código es correcto
    S->>F: Reinicia el conteo y borra los bloqueos
    S->>G: Reinicia el conteo de códigos pedidos
    S-->>C: HTTP 200 con isValid
  else El código es equivocado
    S->>F: Suma un fallo y, si toca, inicia un bloqueo
    S-->>C: HTTP 412 con statusCode
  end
```

**Paso a paso del diagrama**

1. El cliente envía la petición. Si falta `documentNumber`, el controlador falla antes de revisar `clientid` y responde HTTP 500. [OtpDalePublicController.java · 113-130](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L113-L130)
2. Descifra `clientid` y lo compara con el configurado. Si no es igual, responde `14`. [OtpDaleValidateHandler.java · 66-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L66-L75)
3. Revisa la [lista de exclusión](#lista-de-exclusión) y descifra el documento y el código. [OtpDaleValidateHandler.java · 46-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L46-L49), [OtpDaleValidateHandler.java · 76-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L76-L80)
4. Al armar las cabeceras para ATH, la librería busca un token de acceso guardado. [OtpHeadersFactory.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L38), [AthTokenManager.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L19-L31) Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
5. Recibe el token solo si no ha vencido. `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`
6. Sin token vigente, la librería pide uno. Ver [Llamada al servicio de token](#llamada-al-servicio-de-token).
7. Recibe el token. Si la petición falla, el endpoint responde HTTP 500. [AthTokenManager.java · 27-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L27-L30)
8. Guarda el token hasta que venza. `Util.class` en `dale-pasarela-commons-1.1.0-6.jar`
9. Calcula la huella de la persona y busca sus códigos equivocados. [OtpDaleValidateHandler.java · 55-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L55-L58), [OtpDaleValidateService.java · 61-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L61-L64) Ficha en el diccionario de datos: [Tabla de fallos](../../arquitectura/datos.md#tabla-de-fallos).
10. Si está en el segundo bloqueo, responde `05` con lo que falta y no llama a ATH. [OtpDaleValidateService.java · 105-122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L105-L122)
11. Envía el código a ATH. Ver [Llamada a ATH para validar el código](#llamada-a-ath-para-validar-el-código). [OtpDaleValidateService.java · 68-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L68-L69)
12. Recibe la respuesta. Sin `MsgRsHdr`, el código es correcto. [OtpDaleValidateService.java · 71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L71)
13. Con un código correcto, deja los fallos en 0 y borra las fechas de bloqueo, si la persona tenía fila. En el primer bloqueo no lo hace: responde `04`. [OtpDaleValidateService.java · 72-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L72-L76), [OtpDaleValidateService.java · 184-188](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L184-L188)
14. Deja en 1 los códigos pedidos y quita ese bloqueo. [OtpDaleValidateService.java · 77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L77), [OtpDaleValidateService.java · 96-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L96-L103) Ficha en el diccionario de datos: [Tabla de generaciones](../../arquitectura/datos.md#tabla-de-generaciones).
15. Responde HTTP 200 con `isValid` en `true`. [OtpDaleValidateService.java · 78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L78), [OtpDaleValidateDto.java · 17-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/dto/OtpDaleValidateDto.java#L17-L20)
16. Con un código equivocado, suma un fallo. Si llega al límite, o si el primer bloqueo ya venció, guarda la fecha del bloqueo que toca. [OtpDaleValidateService.java · 81-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L81-L83), [OtpDaleValidateService.java · 124-168](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L124-L168)
17. Responde `03`, `04` o `05`, según [Intentos y bloqueos](#intentos-y-bloqueos). [OtpDaleValidateService.java · 84-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L84-L91)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al validar un código OTP por la ruta pública
  A["Llega la petición"] --> B{"¿Trae las cabeceras y un JSON válido?"}
  B -->|No| R400["HTTP 400"]
  B -->|Sí| B2{"¿Trae documentNumber?"}
  B2 -->|No| R500["HTTP 500"]
  B2 -->|Sí| CI{"¿clientid se descifra?"}
  CI -->|No| E16
  CI -->|Sí| CI2{"¿clientid es el configurado?"}
  CI2 -->|No| E14["400 con 14"]
  CI2 -->|Sí| D{"¿El documento, tal como llegó, está en la lista de exclusión?"}
  D -->|Sí| R200["200 con isValid"]
  D -->|No| B3{"¿Trae identificationType y verificationCode?"}
  B3 -->|No| R500
  B3 -->|Sí| C{"¿Se descifran los datos?"}
  C -->|No| E16["400 con 16"]
  C -->|Sí| T{"¿Hay token de acceso o se obtiene uno?"}
  T -->|No| R500T["HTTP 500: CAN NOT GENERATE ATH TOKEN"]
  T -->|Sí| L2{"¿Está en el segundo bloqueo?"}
  L2 -->|Sí| E05["412 con 05"]
  L2 -->|No| H["Envía el código a ATH"]
  H --> I{"¿ATH respondió bien?"}
  I -->|No| R500A["HTTP 500: OTP ATH VALIDATE FAILED"]
  I -->|Sí| J{"¿La respuesta trae MsgRsHdr?"}
  J -->|No| K{"¿Está en el primer bloqueo?"}
  K -->|Sí| E04["412 con 04"]
  K -->|No| M["Reinicia los dos conteos"]
  M --> R200
  J -->|Sí| N["Suma un fallo"]
  N --> O{"¿Cómo queda el conteo frente al límite?"}
  O -->|Menor| E03["412 con 03"]
  O -->|Igual| P["Inicia el primer bloqueo"]
  P --> E04
  O -->|Mayor| Q{"¿Sigue el primer bloqueo?"}
  Q -->|Sí| E04
  Q -->|No| S["Inicia el segundo bloqueo"]
  S --> E05
```

El dibujo no incluye las fallas de DynamoDB, que responden HTTP 500. Tampoco la falla al bajar el certificado de S3, que ocurre antes de estos pasos. Entre las fallas de DynamoDB está la de un código correcto, si la persona no tiene fila en la tabla de generaciones. [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/GeneralExceptionHandler.java#L24-L27), [HttpClientOtpConfiguration.java · 50-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/httpclient/HttpClientOtpConfiguration.java#L50-L71)

### Intentos y bloqueos

El límite es `attemptsValidationOtp.maximumNumberFailedAttempts`. Cada bloqueo tiene su duración: `attemptsValidationOtp.minutesFirstBlockade` y `attemptsValidationOtp.minutesSecondBlockade`. [OtpParameterStore.java · 39-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/parameter/OtpParameterStore.java#L39-L46)

| Situación de la persona | Código equivocado | Código correcto | Evidencia |
|---|---|---|---|
| Por debajo del límite | Suma un fallo y responde `03` | Responde HTTP 200 y reinicia los conteos | [OtpDaleValidateService.java · 71-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L71-L86) |
| El fallo llega al límite | Inicia el primer bloqueo y responde `04` | Responde HTTP 200 y reinicia los conteos | [OtpDaleValidateService.java · 129-137](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L129-L137) |
| En el primer bloqueo | Suma un fallo y responde `04` con lo que falta | Responde `04` con lo que falta | [OtpDaleValidateService.java · 155-165](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L155-L165) |
| El primer bloqueo venció | Inicia el segundo bloqueo y responde `05` | Responde HTTP 200 y reinicia los conteos | [OtpDaleValidateService.java · 144-154](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L144-L154) |
| En el segundo bloqueo | Responde `05` sin llamar a ATH | Responde `05` sin llamar a ATH | [OtpDaleValidateService.java · 105-122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L105-L122) |
| El segundo bloqueo venció | Inicia otro segundo bloqueo y responde `05` | Responde HTTP 200 y reinicia los conteos | [OtpDaleValidateService.java · 144-154](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L144-L154), [OtpValidateFailAttemptDynamodbTable.java · 115-127](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/table/OtpValidateFailAttemptDynamodbTable.java#L115-L127) |

> **Importante.** Durante el primer bloqueo el código sí se envía a ATH, aunque la respuesta sea siempre `04`. [OtpDaleValidateService.java · 66-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L66-L69)

Reiniciar quiere decir dejar los fallos en 0, borrar las dos fechas de bloqueo y dejar en 1 los códigos pedidos. [OtpDaleValidateService.java · 96-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L96-L103), [OtpDaleValidateService.java · 184-188](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L184-L188)

### Lista de exclusión

Aquí la lista se revisa antes de descifrar. El servicio busca en `otp.excludeUser.list` el tipo y el número de documento tal como llegaron. Como deben llegar cifrados, en la práctica no coinciden. [OtpDaleValidateHandler.java · 46-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L46-L49), [OtpExclusionValidationService.java · 26-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpExclusionValidationService.java#L26-L28)

Solo coinciden si llegan en claro. En ese caso responde `isValid` en `true` sin revisar el código. Ver [Inconsistencias](../../configuracion/inconsistencias.md#intentos-y-bloqueos).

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

### Llamada a ATH para validar el código

| Dato | Valor | Evidencia |
|---|---|---|
| Método | `PUT` | [OtpAthValidateConsumerHttp.java · 96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L96) |
| URL | Valor de `otp.validate.ath.api`. El código no agrega ruta ni parámetros | [OtpParameterStore.java · 60-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/parameter/OtpParameterStore.java#L60-L61), [OtpAthValidateConsumerHttp.java · 94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L94) |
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
| `Transaction.TrnRqUID` | Texto | La cabecera `rqId` de la petición | [ValidateOtpRequestBodyFactory.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/ValidateOtpRequestBodyFactory.java#L30-L33) |
| `AuthInfo.AuthId` | Texto | `OTP ENHANCED` | [ValidateOtpRequestBodyFactory.java · 34-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/ValidateOtpRequestBodyFactory.java#L34-L35), [CommonConstant.java · 110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L110) |
| `AuthInfo.AuthData` | Texto | `verificationCode`, ya descifrado | [ValidateOtpRequestBodyFactory.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/ValidateOtpRequestBodyFactory.java#L36) |
| `DevInfo.DevId` | Texto | `123456789`, fijo | [ValidateOtpRequestBodyFactory.java · 38-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/ValidateOtpRequestBodyFactory.java#L38-L40), [CommonConstant.java · 106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L106) |
| `EngineRiskInfo.DeviceTokenCookie` | Texto | `0` | [ValidateOtpRequestBodyFactory.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/ValidateOtpRequestBodyFactory.java#L41-L43), [CommonConstant.java · 111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/model/CommonConstant.java#L111) |
| `RefInfo[0]` | Objeto | `RefType` es el tipo de documento en mayúsculas; `RefId`, el número | [ValidateOtpRequestBodyFactory.java · 16-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/ValidateOtpRequestBodyFactory.java#L16-L18) |
| `RefInfo[1]` | Objeto | `RefType` `DTL_FLD2` y `RefId` `00000000` | [ValidateOtpRequestBodyFactory.java · 16-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/ValidateOtpRequestBodyFactory.java#L16-L18) |
| `RefInfo[2]` | Objeto | `RefType` `DTL_FLD3` y `RefId` `00000000` | [ValidateOtpRequestBodyFactory.java · 16-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/ValidateOtpRequestBodyFactory.java#L16-L19) |
| `RefInfo[3]` | Objeto | `RefType` `IPADDR` y `RefId` la cabecera `ipAddress` | [ValidateOtpRequestBodyFactory.java · 17-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/ValidateOtpRequestBodyFactory.java#L17-L19) |

**Estructura · lo que envía a ATH**

```json
{
  "Transaction": {
    "TrnRqUID": "71916ed7-2158-42a7-9d69-a82aec452b64"
  },
  "AuthInfo": {
    "AuthId": "OTP ENHANCED",
    "AuthData": "123456"
  },
  "DevInfo": {
    "DevId": "123456789"
  },
  "EngineRiskInfo": {
    "DeviceTokenCookie": "0"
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
    }
  ]
}
```

**Respuesta**

Solo revisa si llega `MsgRsHdr`: sin ese campo, el código es correcto; con él, es equivocado. No lee su contenido. Convierte además `CurAmt` y `EngineRiskInfo`, pero no los usa. [OtpDaleValidateService.java · 71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L71), [OtpAthValidateResponse.java · 15-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/response/ath/OtpAthValidateResponse.java#L15-L24)

| Caso | Qué hace el servicio | Evidencia |
|---|---|---|
| HTTP de éxito sin `MsgRsHdr` | Toma el código como correcto | [OtpDaleValidateService.java · 71-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L71-L78) |
| HTTP de éxito con `MsgRsHdr` | Toma el código como equivocado y suma un fallo | [OtpDaleValidateService.java · 79-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L79-L91) |
| HTTP 4xx o 5xx | HTTP 500 con el texto `OTP ATH VALIDATE FAILED`. No suma un fallo | [OtpAthValidateConsumerHttp.java · 61-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L61-L64) |
| Se agota el tiempo de espera | HTTP 500 con el mismo texto. No suma un fallo | [OtpAthValidateConsumerHttp.java · 66-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L66-L68) |
| La respuesta no es un JSON válido | HTTP 500 con el mismo texto. No suma un fallo | [OtpAthValidateConsumerHttp.java · 70-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L70-L72) |
| Cualquier otra falla, como no poder conectarse | HTTP 500 con el mismo texto. No suma un fallo | [OtpAthValidateConsumerHttp.java · 74-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L74-L80) |

`OtpAthException` no tiene manejador propio: la convierte `GeneralExceptionHandler`. [OtpAthValidateConsumerHttp.java · 84-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L84-L89), [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/GeneralExceptionHandler.java#L24-L27)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe las cabeceras y el body y se los pasa al handler | [OtpDalePublicController.java · 113-134](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L113-L134) |
| Handler | Revisa la exclusión, descifra los datos y ordena los pasos. Es el mismo de las dos rutas | [OtpDaleValidateHandler.java · 27-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L27-L81) |
| Descifrado RSA | Descifra los datos y `clientid` por el puerto `RSADecryption`. Si no puede, lanza el error `16` | [RSADecryptionLibrary.java · 17-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L17-L41) |
| Servicio de exclusión | Dice si la persona está en la lista de exclusión | [OtpExclusionValidationService.java · 16-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpExclusionValidationService.java#L16-L29) |
| Factory de cabeceras | Arma las cabeceras de ATH, con el token de acceso | [OtpHeadersFactory.java · 17-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/OtpHeadersFactory.java#L17-L57) |
| Token de ATH | Pide el token de acceso a la librería, por el puerto `TokenManager` | [AthTokenManager.java · 15-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L15-L44) |
| Factory del body | Arma el body de ATH | [ValidateOtpRequestBodyFactory.java · 11-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/factory/ValidateOtpRequestBodyFactory.java#L11-L47) |
| Servicio de validación | Revisa los bloqueos, llama a ATH, cuenta los fallos y decide el resultado | [OtpDaleValidateService.java · 41-189](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L41-L189) |
| Huella SHA-256 | Calcula la huella con que se busca a la persona en las tablas, por el puerto `SHA256Encryption` | [SHA256EncryptionLibrary.java · 18-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L18-L41) |
| Cliente de ATH | Hace el `PUT` y convierte cada falla en `OtpAthException` | [OtpAthValidateConsumerHttp.java · 29-101](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L29-L101) |
| Lector de fallos | Lee la [tabla de fallos](../../arquitectura/datos.md#tabla-de-fallos) | [OtpDaleValidateDaoDynamodb.java · 22-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/dao/OtpDaleValidateDaoDynamodb.java#L22-L54) |
| Repositorio de fallos | Escribe la [tabla de fallos](../../arquitectura/datos.md#tabla-de-fallos) | [OtpDaleValidateDynamodbRepository.java · 18-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpDaleValidateDynamodbRepository.java#L18-L45) |
| Repositorio de generaciones | Reinicia el conteo de la [tabla de generaciones](../../arquitectura/datos.md#tabla-de-generaciones) | [OtpCreateDynamodbRepository.java · 120-133](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L120-L133) |
| Manejadores de excepciones | Convierten los bloqueos y los errores en HTTP 412, 400 o 500 | [OtpDaleTimeRemainingExceptionHandler.java · 21-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/OtpDaleTimeRemainingExceptionHandler.java#L21-L39), [OtpDaleExceptionHandler.java · 20-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/OtpDaleExceptionHandler.java#L20-L36), [CipherExceptionHandler.java · 20-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/CipherExceptionHandler.java#L20-L36), [EncryptionExceptionHandler.java · 20-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/EncryptionExceptionHandler.java#L20-L36), [ClientIdExceptionHandler.java · 20-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/ClientIdExceptionHandler.java#L20-L36), [GeneralExceptionHandler.java · 19-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/GeneralExceptionHandler.java#L19-L28) |
