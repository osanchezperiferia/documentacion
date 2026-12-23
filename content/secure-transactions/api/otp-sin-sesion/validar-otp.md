---
title: Validar OTP con datos del cliente
summary: Pregunta a ATH si el código OTP que escribió un cliente sin sesión es correcto y cuenta sus intentos fallidos.
---
# Validar OTP con datos del cliente

Comprueba el código de un solo uso que escribió un cliente que no ha entrado al portal. El servicio envía el código a ATH, que dice si es correcto. Si no lo es, suma un intento fallido al cliente; al llegar al límite, el cliente ya no puede [generar códigos nuevos](generar-otp.md).

`POST /transaction/validate/otp`

> **Advertencia.** Este endpoint no revisa si el cliente ya está bloqueado: sigue enviando códigos a ATH. Ver [Inconsistencias](../../configuracion/inconsistencias.md#intentos-y-validación).

## Entrada

No pide cabeceras propias. [OtpController.java · 36-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L36-L41)

### Body

El código no valida los campos: todos van a ATH o a la tabla de intentos.

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `transactionId` | Texto | Sí | El que devolvió [Generar OTP con datos del cliente](generar-otp.md) | `71916ed7-2158-42a7-9d69-a82aec452b64` |
| `transactionType` | Texto | Sí | Tipo de transacción con el que se cuentan los intentos. Acepta cualquier valor | `TransactionAccountAssociation` |
| `otp` | Texto | Sí | Código que escribió el cliente | `123456` |
| `ipAddress` | Texto | Sí | Dirección IP del cliente. Si falta, la llamada a ATH no sale, suma un intento y responde `4133` | `192.0.2.10` |
| `documentType` | Texto | Sí | Tipo de documento. Si falta, responde HTTP 500 | `CC` |
| `documentNumber` | Texto | Sí | Número de documento. Si falta, la llamada a ATH no sale, suma un intento y responde `4133` | `1000000001` |
| `bankId` | Texto | Sí | Código numérico del banco. Si falta, responde HTTP 500 | `0001` |

[ValidateOtpBodyRequest.java · 10-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/request/ValidateOtpBodyRequest.java#L10-L18), [LegalRequestHeadersFactory.java · 36-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L36-L43), [AuthorizeOtpRequestBodyFactory.java · 36-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L36-L43)

**Entrada · lo que recibe**

```json
{
  "transactionId": "71916ed7-2158-42a7-9d69-a82aec452b64",
  "transactionType": "TransactionAccountAssociation",
  "otp": "123456",
  "ipAddress": "192.0.2.10",
  "documentType": "CC",
  "documentNumber": "1000000001",
  "bankId": "0001"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Las respuestas del código son HTTP 200 y solo traen `stateCode`. [AuthorizeDto.java · 16-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/authorize/AuthorizeDto.java#L16-L19)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | ATH aceptó el código. También si la llamada falla sin mensaje de error: ver [Inconsistencias](../../configuracion/inconsistencias.md#intentos-y-validación) |
| 200 | `4132` | No se pudo obtener el token de acceso a ATH |
| 200 | `4133` | ATH no aceptó el código o falló la llamada. También si falta `ipAddress` o `documentNumber`: ver [Inconsistencias](../../configuracion/inconsistencias.md#datos-que-se-envían-a-ath). Suma un intento |
| 400 | — | Falta el body o no es un JSON válido |
| 500 | — | Falta `documentType` o `bankId`, el código falla y falta `transactionType`, falla el SHA-256, falla DynamoDB o no se puede bajar el certificado |

[ValidateLegalOtpHandler.java · 30-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L30-L49), [LegalRequestHeadersFactory.java · 68-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L68-L77), [OtpGenerationExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L33-L38)

### Ejemplos

**Salida · lo que responde** cuando ATH aceptó el código:

```json
{
  "stateCode": "2000"
}
```

**Salida · lo que responde** cuando ATH no lo aceptó:

```json
{
  "stateCode": "4133"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Validación de un código OTP de un cliente sin sesión
  autonumber
  participant C as Cliente
  participant S as Secure Transactions
  participant V as Tabla de datos volátiles
  participant T as Servicio de token
  participant A as ATH
  participant I as Tabla de intentos
  C->>S: POST con el código y los datos del cliente
  S->>V: Busca un token de acceso vigente
  V-->>S: Token, si lo hay
  opt No hay token vigente
    S->>T: Pide un token
    T-->>S: Token y duración
    S->>V: Guarda el token
  end
  S->>A: PUT con el código
  A-->>S: Resultado
  opt ATH no aceptó el código o falló
    S->>S: Calcula el identificador del cliente
    S->>I: Suma un intento
  end
  S-->>C: HTTP 200 con stateCode
```

**Paso a paso del diagrama**

1. El cliente envía la petición. [OtpController.java · 36-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L36-L41)
2. Al armar las cabeceras para ATH, la librería busca un token de acceso guardado. [ValidateLegalOtpHandler.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L32), [AthTokenManager.java · 26-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L26-L37) Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
3. Recibe el token solo si no ha vencido. `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`
4. Sin token vigente, la librería pide uno. Ver [Llamada al servicio de token](#llamada-al-servicio-de-token).
5. Recibe el token. Si la petición falla, el endpoint responde `4132`. [AthTokenManager.java · 34-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L34-L36)
6. Guarda el token hasta que venza. `Util.class` en `dale-pasarela-commons-1.1.0-6.jar`
7. Envía el código a ATH. Ver [Llamada a ATH para validar el código](#llamada-a-ath-para-validar-el-código). [ValidateLegalOtpHandler.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L35)
8. Recibe el resultado. Solo un HTTP 202 con JSON es éxito. [AthAuthorizeOtpConsumerHttp.java · 58-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L58-L69)
9. Con cualquier error que traiga mensaje, calcula el SHA-256 de una sal, el tipo de documento en minúsculas y el número. [ValidateLegalOtpHandler.java · 36-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L36-L38)
10. La librería suma un intento a ese identificador. Ver [Escritura en la tabla de intentos](#escritura-en-la-tabla-de-intentos). [ValidateLegalOtpHandler.java · 40-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L40-L43) Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).
11. Responde `2000` o, si hubo error, `4133`. [ValidateLegalOtpHandler.java · 45-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L45-L48)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al validar un código OTP de un cliente sin sesión
  A["Llega la petición"] --> B{"¿El body es un JSON válido?"}
  B -->|No| R400["HTTP 400"]
  B -->|Sí| C{"¿Trae documentType y bankId?"}
  C -->|No| R500["HTTP 500"]
  C -->|Sí| D{"¿Hay token de acceso vigente o se obtiene uno?"}
  D -->|No| E4132["4132"]
  D -->|Sí| E["Envía el código a ATH"]
  E --> F{"¿ATH respondió 202 con JSON?"}
  F -->|Sí| R2000["2000"]
  F -->|No| F1{"¿La falla trae mensaje de error?"}
  F1 -->|No| R2000
  F1 -->|Sí| F2{"¿Llega transactionType y DynamoDB responde?"}
  F2 -->|No| R500
  F2 -->|Sí| G{"¿El cliente ya estaba bloqueado?"}
  G -->|Sí| E4133["4133"]
  G -->|No| H["Suma un intento"]
  H --> I{"¿Llegó al límite?"}
  I -->|Sí| J["Bloquea al cliente"]
  I -->|No| E4133
  J --> E4133
```

El dibujo no incluye la falla al bajar el certificado de S3. Ocurre al crear el cliente HTTP, antes de estos pasos, y responde HTTP 500. [HttpOtpConfiguration.java · 50-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpOtpConfiguration.java#L50-L71)

### Llamada al servicio de token

ATH exige un token de acceso en la cabecera `Authorization`. Lo consigue la librería `dale-pasarela-commons`, no el código propio. Primero busca uno vigente en la [tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). Si no lo hay, lo pide y lo guarda. Comprobado en `Util.class` y `SDSAthTokenService.class` de `dale-pasarela-commons-1.1.0-6.jar`. [AthTokenManager.java · 26-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L26-L37)

| Dato | Valor |
|---|---|
| Método | `POST` |
| URL | Parámetro `/<ruta>/lib/sds-ath/auth-url`, sin cambios. `<ruta>` es el valor de `dale.path-parameter-store` |
| Certificado | El que baja de S3 con `/<ruta>/lib/sds-ath/s3/key`. Ver [Certificados](../../arquitectura/datos.md#certificados) |

| Cabecera | Valor |
|---|---|
| `Content-Type` | `application/x-www-form-urlencoded` |
| `Accept` | `application/json` |

El body va como formulario:

| Campo | Valor |
|---|---|
| `client_id` | Parámetro `/<ruta>/lib/sds-ath/client-id` |
| `client_secret` | Parámetro `/<ruta>/lib/sds-ath/client-secret` |
| `scope` | Parámetro `/<ruta>/lib/sds-ath/scope` |
| `grant_type` | Parámetro `/<ruta>/lib/csc/grant-type` |

De la respuesta usa estos campos:

| Campo | Para qué |
|---|---|
| `access_token` | Va en `Authorization`, después del tipo y un espacio |
| `token_type` | Va al inicio de `Authorization` |
| `expires_in` | Segundos que se guarda el token para reusarlo |

Si la librería no puede obtener el token, lanza `TokenException` y el endpoint responde `4132`. [AthTokenManager.java · 34-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L34-L36), [OtpGenerationExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L33-L38)

### Llamada a ATH para validar el código

| Dato | Valor | Evidencia |
|---|---|---|
| Método | `PUT` | [AthAuthorizeOtpConsumerHttp.java · 96-100](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L96-L100) |
| URL | Valor de `consumers.authorize.api`. El código no agrega ruta ni parámetros | [Parameters.java · 17-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/parameter/Parameters.java#L17-L18), [AthAuthorizeOtpConsumerHttp.java · 97](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L97) |
| Certificado | `avc.jks`, que baja de S3. Ver [Certificados](../../arquitectura/datos.md#certificados) | [HttpOtpConfiguration.java · 96-110](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpOtpConfiguration.java#L96-L110) |
| Tiempo de espera | El de [Clientes HTTP](../../configuracion/propiedades.md#clientes-http), 29 segundos si no se configura otro | [HttpOtpConfiguration.java · 81-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpOtpConfiguration.java#L81-L89) |

**Cabeceras**

| Cabecera | Valor | Evidencia |
|---|---|---|
| `X-RqUID` | Hora actual en milisegundos | [LegalRequestHeadersFactory.java · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L48) |
| `X-Channel` | `GOU` | [LegalRequestHeadersFactory.java · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L49), [Constant.java · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L49) |
| `X-CompanyId` | `bankId` del body, sin cambios | [LegalRequestHeadersFactory.java · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L50) |
| `X-IPAddr` | `ipAddress` del body | [LegalRequestHeadersFactory.java · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L51) |
| `X-SessKey` | Valor de `otp.default-sess-key` | [LegalRequestHeadersFactory.java · 52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L52) |
| `X-NextDt` | Fecha y hora actuales con el formato `yyyy-MM-dd'T'HH:mm:ss.SSSSSS` | [LegalRequestHeadersFactory.java · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L53), [Constant.java · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L48) |
| `X-GovIssueIdentType` | `documentType` del body, en mayúsculas. `NIT` no se convierte | [LegalRequestHeadersFactory.java · 40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L40), [LegalRequestHeadersFactory.java · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L54) |
| `X-IdentSerialNum` | `documentNumber` del body | [LegalRequestHeadersFactory.java · 55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L55) |
| `X-LegalName` | Nombre del banco según `bankId`: `0052` es `BAVILLAS`, `0001` es `BBOGOTA`, `0023` es `OCCIDENTE` y `0002` es `POPULAR`. Cualquier otro valor da `DALE`; si falta, responde HTTP 500 | [LegalRequestHeadersFactory.java · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L56), [LegalRequestHeadersFactory.java · 68-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L68-L77) |
| `X-Name` | `GOU` | [LegalRequestHeadersFactory.java · 57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L57), [Constant.java · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L50) |
| `X-Version` | `1.10` | [LegalRequestHeadersFactory.java · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L58), [Constant.java · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L51) |
| `X-Language` | `es_CO` | [LegalRequestHeadersFactory.java · 59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L59), [Constant.java · 52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L52) |
| `X-CustIdentType` | Igual que `X-GovIssueIdentType` | [LegalRequestHeadersFactory.java · 60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L60) |
| `X-CustIdentNum` | Igual que `X-IdentSerialNum` | [LegalRequestHeadersFactory.java · 61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L61) |
| `Content-Type` | `application/json` | [LegalRequestHeadersFactory.java · 62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L62) |
| `Authorization` | Tipo y token del [servicio de token](#llamada-al-servicio-de-token) | [LegalRequestHeadersFactory.java · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L63) |
| `X-IBM-Client-Id` | Valor de `otp.client-id` | [LegalRequestHeadersFactory.java · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L64) |

**Body**

| Campo | Tipo | Valor | Evidencia |
|---|---|---|---|
| `Transaction.TrnRqUID` | Texto | `transactionId` del body | [AuthorizeOtpRequestBodyFactory.java · 51-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L51-L52) |
| `AuthInfo.AuthId` | Texto | `OTP ENHANCED` | [AuthorizeOtpRequestBodyFactory.java · 53-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L53-L55), [Constant.java · 82](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L82) |
| `AuthInfo.AuthData` | Texto | `otp` del body: el código que escribió la persona | [AuthorizeOtpRequestBodyFactory.java · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L56) |
| `DevInfo.DevId` | Texto | Un valor fijo escrito en el código, igual para todos | [AuthorizeOtpRequestBodyFactory.java · 58-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L58-L59), [Constant.java · 83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L83) |
| `RefInfo[0]` | Objeto | `RefType` es el tipo de documento en mayúsculas, sin convertir `NIT`; `RefId`, el número | [AuthorizeOtpRequestBodyFactory.java · 60-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L60-L64) |
| `RefInfo[1]` | Objeto | `RefType` `DTL_FLD2` y `RefId` `00000000` | [AuthorizeOtpRequestBodyFactory.java · 65-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L65-L69) |
| `RefInfo[2]` | Objeto | `RefType` `DTL_FLD3` y `RefId` `00000000` | [AuthorizeOtpRequestBodyFactory.java · 70-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L70-L74) |
| `RefInfo[3]` | Objeto | `RefType` `IPADDR` y `RefId` la IP del cliente | [AuthorizeOtpRequestBodyFactory.java · 75-76](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L75-L76) |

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
    "DevId": "<valor fijo del código>"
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

De la respuesta solo le importan el código HTTP y que el cuerpo sea un JSON. También convierte `CurAmt`, pero no lo usa. [AthAuthorizeOtpConsumerHttp.java · 58-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L58-L69), [AuthorizeResponse.java · 19-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/authorize/AuthorizeResponse.java#L19-L26)

| Caso | Qué hace el servicio | Evidencia |
|---|---|---|
| HTTP 202 con JSON | El código es correcto | [AthAuthorizeOtpConsumerHttp.java · 64-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L64-L69) |
| Otro HTTP de éxito, como 200 | Lo toma como error, con la respuesta completa como texto del error | [AthAuthorizeOtpConsumerHttp.java · 66-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L66-L68) |
| HTTP 4xx o 5xx | Error, con el cuerpo de la respuesta o, si no trae, el mensaje del cliente HTTP | [AthAuthorizeOtpConsumerHttp.java · 71-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L71-L74) |
| Se agota el tiempo de lectura | Error que empieza por `Connection Timeout:` | [AthAuthorizeOtpConsumerHttp.java · 76-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L76-L79) |
| La respuesta no es un JSON válido | Error que empieza por `Error parsing response:` | [AthAuthorizeOtpConsumerHttp.java · 81-83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L81-L83) |
| Cualquier otra falla, como no poder conectarse | Error con el mensaje de la excepción | [AthAuthorizeOtpConsumerHttp.java · 85-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L85-L93) |

Todos los errores con mensaje se tratan igual: suman un intento y responden `4133`, aunque la persona haya escrito bien el código.

### Escritura en la tabla de intentos

Solo ocurre si ATH no aceptó el código o falló la llamada. La hace `RetryService.saveRetryAttempts` de la librería, con el límite `dale.attempt.retries` y los segundos `dale.attempt.time-lock`. Si el cliente ya está bloqueado, no cambia la fila. [ValidateLegalOtpHandler.java · 40-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L40-L43)

| Atributo | Valor |
|---|---|
| `commerceId` | SHA-256 de una sal, el tipo de documento en minúsculas y el número |
| `process` | `transactionType` del body |
| `attempts` | 1 en el primer fallo; después, uno más por fallo |
| `blocked` | `true` cuando `attempts` llega al límite |
| `expiration` | Ahora más los segundos de `dale.attempt.time-lock` |

Un código correcto no vuelve a cero los intentos. Comprobado en `RetryService.class` de `dale-pasarela-commons-1.1.0-6.jar`.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el body y se lo pasa al handler | [OtpController.java · 36-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L36-L41) |
| Handler | Llama a ATH, suma el intento si falla y arma la respuesta | [ValidateLegalOtpHandler.java · 18-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L18-L50) |
| Factory de cabeceras | Arma las cabeceras de ATH, con el token de acceso | [LegalRequestHeadersFactory.java · 19-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L19-L78) |
| Factory del body | Arma el body de ATH. Es la misma de [Autorizar OTP](../otp-con-sesion/autorizar-otp.md) | [AuthorizeOtpRequestBodyFactory.java · 23-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L23-L84) |
| Cliente de ATH | Hace el `PUT` y convierte cada falla en un error | [AthAuthorizeOtpConsumerHttp.java · 35-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L35-L106) |
| Cifrado SHA-256 | Adaptador que usa la librería de cifrado, con la sal de `cipher.sha.salt` | [SHA256EncryptionLibrary.java · 10-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/SHA256EncryptionLibrary.java#L10-L27) |
| `RetryService` | Servicio de la librería que guarda los intentos | [ValidateLegalOtpHandler.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L25), [Application.java · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/Application.java#L14) |
| Manejador de excepciones | Convierte la falla del token en `4132` | [OtpGenerationExceptionHandler.java · 27-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L27-L38) |
