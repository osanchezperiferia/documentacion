---
title: Generar OTP con datos del cliente
summary: Pide a ATH un código OTP para un cliente sin sesión, con sus datos en el body, y devuelve el identificador de la transacción.
---
# Generar OTP con datos del cliente

Pide a ATH que envíe por SMS un código de un solo uso a un cliente que no ha entrado al portal. Los datos del cliente llegan en el body. Si ATH genera el código, el servicio devuelve el `transactionId`, que hace falta para [validarlo](validar-otp.md). Si el cliente está bloqueado por intentos fallidos, no pide el código.

`POST /transaction/generate/otp`

## Entrada

No pide cabeceras propias. [OtpController.java · 29-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L29-L34)

### Body

El código no valida los campos. La columna Obligatorio dice si el servicio los usa.

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `transactionType` | Texto | Sí | Tipo de transacción con el que se cuentan los intentos. Acepta cualquier valor. Si falta, responde HTTP 500 | `TransactionAccountAssociation` |
| `documentType` | Texto | Sí | Tipo de documento. Si falta, responde HTTP 500 | `CC` |
| `documentNumber` | Texto | Sí | Número de documento. Si falta, la llamada a ATH no sale y responde `4132` | `1000000001` |
| `ipAddress` | Texto | Sí | Dirección IP del cliente, que se envía a ATH. Si falta, la llamada no sale y responde `4132` | `192.0.2.10` |
| `bankId` | Texto | Sí | Código numérico del banco, que se envía a ATH sin cambios. Si falta, responde HTTP 500 | `0001` |
| `accountBank` | Texto | No | El código lo recibe, pero no lo usa | `BBOG` |
| `product` | Texto | No | El código lo recibe, pero no lo usa | `QR` |

[GenerateOtpBodyRequest.java · 10-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/request/GenerateOtpBodyRequest.java#L10-L19), [GenerateLegalOtpHandler.java · 28-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L28-L36)

**Entrada · lo que recibe**

```json
{
  "accountBank": "BBOG",
  "transactionType": "TransactionAccountAssociation",
  "product": "QR",
  "ipAddress": "192.0.2.10",
  "documentType": "CC",
  "documentNumber": "1000000001",
  "bankId": "0001"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Las respuestas del código son HTTP 200 con `stateCode` y casi siempre `transactionId`.

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre | `transactionId` |
|---|---|---|---|
| 200 | `2000` | ATH generó el código | El `TrnRqUID` que devolvió ATH |
| 200 | `4120` | El cliente está bloqueado por intentos fallidos | El texto `OTP generation locked` |
| 200 | `4132` | ATH respondió con error o no respondió a tiempo, o falta `ipAddress` o `documentNumber`: ver [Inconsistencias](../../configuracion/inconsistencias.md#datos-que-se-envían-a-ath) | El texto del error |
| 200 | `4132` | No se pudo obtener el token de acceso a ATH | No llega |
| 400 | — | Falta el body o no es un JSON válido | — |
| 500 | — | Falta `documentType`, `bankId` o `transactionType`, falla el SHA-256, falla DynamoDB o no se puede bajar el certificado. También si ATH responde 201 sin `Transaction` o la llamada falla sin mensaje de error | — |

[GenerateLegalOtpHandler.java · 36-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L36-L54), [LegalRequestHeadersFactory.java · 68-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L68-L77), [Constant.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L22), [OtpGenerationExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L33-L38)

> **Importante.** En los errores, `transactionId` no es un identificador: trae un texto. Antes de usarlo hay que revisar que `stateCode` sea `2000`.

### Ejemplos

**Salida · lo que responde** cuando ATH generó el código:

```json
{
  "stateCode": "2000",
  "transactionId": "71916ed7-2158-42a7-9d69-a82aec452b64"
}
```

**Salida · lo que responde** cuando el cliente está bloqueado:

```json
{
  "stateCode": "4120",
  "transactionId": "OTP generation locked"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Generación de un código OTP para un cliente sin sesión
  autonumber
  participant C as Cliente
  participant S as Secure Transactions
  participant V as Tabla de datos volátiles
  participant T as Servicio de token
  participant I as Tabla de intentos
  participant A as ATH
  C->>S: POST con los datos del cliente
  S->>V: Busca un token de acceso vigente
  V-->>S: Token, si lo hay
  opt No hay token vigente
    S->>T: Pide un token
    T-->>S: Token y duración
    S->>V: Guarda el token
  end
  S->>S: Calcula el identificador del cliente
  S->>I: Busca los intentos del cliente
  I-->>S: Intentos y bloqueo
  S->>A: POST para generar el código
  A-->>S: Identificador de la transacción
  S-->>C: HTTP 200 con stateCode y transactionId
```

**Paso a paso del diagrama**

1. El cliente envía la petición. [OtpController.java · 29-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L29-L34)
2. Al armar las cabeceras para ATH, la librería busca un token de acceso guardado. Ocurre antes de revisar el bloqueo. [GenerateLegalOtpHandler.java · 30-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L30-L31), [AthTokenManager.java · 26-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L26-L37) Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
3. Recibe el token solo si no ha vencido. `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`
4. Sin token vigente, la librería pide uno. Ver [Llamada al servicio de token](#llamada-al-servicio-de-token).
5. Recibe el token. Si la petición falla, el endpoint responde `4132`. [AthTokenManager.java · 34-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L34-L36)
6. Guarda el token hasta que venza. `Util.class` en `dale-pasarela-commons-1.1.0-6.jar`
7. Calcula el SHA-256 de una sal, el tipo de documento en minúsculas y el número. [GenerateLegalOtpHandler.java · 33-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L33-L34)
8. Busca los intentos de ese identificador y `transactionType`. [GenerateLegalOtpHandler.java · 36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L36) Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).
9. Si el cliente está bloqueado, responde `4120`. Sin fila de intentos, sigue. [GenerateLegalOtpHandler.java · 37-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L37-L42), [GetAuthorizeRetriesService.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L28-L35)
10. Pide a ATH el código. Ver [Llamada a ATH para generar el código](#llamada-a-ath-para-generar-el-código). [GenerateLegalOtpHandler.java · 43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L43)
11. Recibe la respuesta. Si trae error, responde `4132` con el texto del error. [GenerateLegalOtpHandler.java · 44-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L44-L49)
12. Responde `2000` con el `TrnRqUID` de ATH como `transactionId`. No guarda los datos de la transacción. [GenerateLegalOtpHandler.java · 51-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L51-L54)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al generar un código OTP para un cliente sin sesión
  A["Llega la petición"] --> B{"¿El body es un JSON válido?"}
  B -->|No| R400["HTTP 400"]
  B -->|Sí| C{"¿Trae documentType y bankId?"}
  C -->|No| R500["HTTP 500"]
  C -->|Sí| D{"¿Hay token de acceso vigente o se obtiene uno?"}
  D -->|No| E4132T["4132 sin transactionId"]
  D -->|Sí| D2{"¿Llega transactionType y DynamoDB devuelve los intentos?"}
  D2 -->|No| R500
  D2 -->|Sí| E{"¿El cliente está bloqueado?"}
  E -->|Sí| E4120["4120 con OTP generation locked"]
  E -->|No| F["Pide el código a ATH"]
  F --> G{"¿ATH respondió 201 con JSON?"}
  G -->|No| G2{"¿La falla trae mensaje de error?"}
  G2 -->|Sí| E4132["4132 con el texto del error"]
  G2 -->|No| R500
  G -->|Sí| H{"¿Trae Transaction?"}
  H -->|No| R500
  H -->|Sí| R2000["2000 con transactionId"]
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

### Llamada a ATH para generar el código

| Dato | Valor | Evidencia |
|---|---|---|
| Método | `POST` | [AthRiskConsumerHttp.java · 91-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L91-L95) |
| URL | Valor de `consumers.risk.api`. El código no agrega ruta ni parámetros | [Parameters.java · 14-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/parameter/Parameters.java#L14-L15), [AthRiskConsumerHttp.java · 92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L92) |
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
| `X-GovIssueIdentType` | `documentType` del body, en mayúsculas. `NIT`, solo en mayúsculas, se convierte en `NI` | [LegalRequestHeadersFactory.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L31), [LegalRequestHeadersFactory.java · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L54) |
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
| `Transaction.TrnType` | Texto | `VINCULACION GOU` | [GenerateOtpRequestBodyFactory.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L45), [Constant.java · 72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L72) |
| `Transaction.TrnInfo` | Texto | `VINCULACION_SERVICIO_GOU` | [GenerateOtpRequestBodyFactory.java · 46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L46), [Constant.java · 73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L73) |
| `Transaction.SubTrnType` | Texto | `ENROLL` | [GenerateOtpRequestBodyFactory.java · 47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L47), [Constant.java · 74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L74) |
| `RefInfo[0]` | Objeto | `RefType` es el tipo de documento en mayúsculas, con `NIT` convertido en `NI`; `RefId`, el número | [GenerateOtpRequestBodyFactory.java · 50-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L50-L54) |
| `RefInfo[1]` | Objeto | `RefType` `DTL_FLD2` y `RefId` `00000000` | [GenerateOtpRequestBodyFactory.java · 56-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L56-L60) |
| `RefInfo[2]` | Objeto | `RefType` `DTL_FLD3` y `RefId` `00000000` | [GenerateOtpRequestBodyFactory.java · 62-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L62-L66) |
| `RefInfo[3]` | Objeto | `RefType` `IPADDR` y `RefId` la IP del cliente | [GenerateOtpRequestBodyFactory.java · 68-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L68-L69) |
| `RefInfo[4]` | Objeto | `RefType` `TIPO_ENVIO` y `RefId` `SMS` | [GenerateOtpRequestBodyFactory.java · 71-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L71-L72) |

**Estructura · lo que envía a ATH**

```json
{
  "Transaction": {
    "TrnType": "VINCULACION GOU",
    "TrnInfo": "VINCULACION_SERVICIO_GOU",
    "SubTrnType": "ENROLL"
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
      "RefType": "TIPO_ENVIO",
      "RefId": "SMS"
    }
  ]
}
```

**Respuesta**

Solo usa `Transaction.TrnRqUID`, que devuelve como `transactionId`. Convierte también `AuthInfo`, `SecretList` y `EngineRiskInfo`, pero no los usa ni los guarda. [RiskResponse.java · 19-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/risk/RiskResponse.java#L19-L34), [GenerateLegalOtpHandler.java · 51-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L51-L54)

| Caso | Qué hace el servicio | Evidencia |
|---|---|---|
| HTTP 201 con JSON | Lo toma como éxito | [AthRiskConsumerHttp.java · 58-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L58-L63) |
| Otro HTTP de éxito, como 200 | Lo toma como error, con la respuesta completa como texto del error | [AthRiskConsumerHttp.java · 60-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L60-L62) |
| HTTP 4xx o 5xx | Error, con el cuerpo de la respuesta o, si no trae, el mensaje del cliente HTTP | [AthRiskConsumerHttp.java · 65-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L65-L69) |
| Se agota el tiempo de lectura | Error que empieza por `Connection Timeout:` | [AthRiskConsumerHttp.java · 71-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L71-L74) |
| La respuesta no es un JSON válido | Error que empieza por `Error parsing response:` | [AthRiskConsumerHttp.java · 76-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L76-L78) |
| Cualquier otra falla, como no poder conectarse | Error con el mensaje de la excepción | [AthRiskConsumerHttp.java · 80-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L80-L88) |

Cualquiera de esos errores responde `4132`, y el texto del error llega a quien llamó en `transactionId`. Si la falla no trae mensaje, responde HTTP 500. [GenerateLegalOtpHandler.java · 44-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L44-L49)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el body y se lo pasa al handler | [OtpController.java · 29-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L29-L34) |
| Handler | Ordena los pasos y arma la respuesta, también la de los errores | [GenerateLegalOtpHandler.java · 17-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L17-L56) |
| Factory de cabeceras | Arma las cabeceras de ATH, con el token de acceso | [LegalRequestHeadersFactory.java · 19-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/LegalRequestHeadersFactory.java#L19-L78) |
| Factory del body | Arma el body de ATH. Es la misma de [Generar OTP](../otp-con-sesion/generar-otp.md) | [GenerateOtpRequestBodyFactory.java · 33-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L33-L79) |
| Cifrado SHA-256 | Adaptador que usa la librería de cifrado, con la sal de `cipher.sha.salt` | [SHA256EncryptionLibrary.java · 10-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/SHA256EncryptionLibrary.java#L10-L27) |
| Servicio de intentos | Lee los intentos y pone ceros si no hay fila | [GetAuthorizeRetriesService.java · 19-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L19-L36) |
| Cliente de ATH | Hace el `POST` y convierte cada falla en un error | [AthRiskConsumerHttp.java · 27-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L27-L101) |
| Manejador de excepciones | Convierte la falla del token en `4132` | [OtpGenerationExceptionHandler.java · 27-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L27-L38) |
