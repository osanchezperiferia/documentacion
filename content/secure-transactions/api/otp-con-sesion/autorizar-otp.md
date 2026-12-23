---
title: Autorizar OTP
summary: Pregunta a ATH si el código OTP que escribió el usuario en sesión es correcto y cuenta los intentos fallidos del comercio.
---
# Autorizar OTP

Comprueba el código de un solo uso que escribió el usuario en sesión. El servicio envía el código a ATH, que dice si es correcto. Si no lo es, suma un intento fallido al comercio; al llegar al límite, el comercio queda bloqueado. Antes hay que [generar el código](generar-otp.md), porque este endpoint necesita su `transactionId`.

`POST /transaction/authorize`

## Entrada

### Cabeceras

Las tres son obligatorias. Si alguna falta o llega vacía, responde `4100`. [SecureTransactionController.java · 151-162](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L151-L162), [AuthorizeOtpHandler.java · 47-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L47-L49)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `Application` | Texto | Sí | Aplicación que llama. Aquí se acepta cualquier valor no vacío | `MF_PASARELA_AS` |
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. Ver [Filtro de sesión](../index.md#filtro-de-sesión) | `<idtoken cifrado>` |
| `Authorization` | Texto | Sí | Solo se revisa que no esté vacía. No se envía a ATH | `<token>` |

### Body

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `transactionId` | Texto | Sí | El que devolvió [Generar OTP](generar-otp.md) | `71916ed7-2158-42a7-9d69-a82aec452b64` |
| `transactionType` | Texto | Sí | Solo vale `TransactionAccountAssociation`, con esas mayúsculas | `TransactionAccountAssociation` |
| `otp` | Texto | Sí | Código que escribió el usuario. El servicio solo revisa que no esté vacío | `123456` |

[OtpAuthorize.java · 26-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/authorize/OtpAuthorize.java#L26-L46)

**Entrada · lo que recibe**

```json
{
  "transactionId": "71916ed7-2158-42a7-9d69-a82aec452b64",
  "transactionType": "TransactionAccountAssociation",
  "otp": "123456"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Las respuestas del código son HTTP 200 y solo traen `stateCode`. [AuthorizeDto.java · 16-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/authorize/AuthorizeDto.java#L16-L19)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | ATH aceptó el código. También si la llamada falla sin mensaje de error: ver [Inconsistencias](../../configuracion/inconsistencias.md#intentos-y-validación) |
| 200 | `4100` | Falta una de las tres cabeceras, o un campo del body falta o no es válido |
| 200 | `4109` | No se pudo leer al usuario, o no hay datos guardados de esa transacción para su comercio. O la segunda parte del `idtoken` trae `-` o `_`: ver [Inconsistencias](../../configuracion/inconsistencias.md#configuración) |
| 200 | `4120` | El comercio ya estaba bloqueado por intentos fallidos. No se llama a ATH |
| 200 | `4132` | No se pudo obtener el token de acceso a ATH |
| 200 | `4133` | ATH no aceptó el código o falló la llamada. También si el perfil del usuario no trae `ipAddress`: la llamada no sale. Suma un intento |
| 400 | — | Falta el body o no es un JSON válido |
| 500 | — | `idtoken` no se descifra, el perfil no trae `userId`, falla DynamoDB o no se puede bajar el certificado |

[RequiredAuthFieldExceptionHandler.java · 33-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredAuthFieldExceptionHandler.java#L33-L39), [RequiredFieldExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredFieldExceptionHandler.java#L33-L38), [UserCacheOTPExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/UserCacheOTPExceptionHandler.java#L33-L38), [AuthorizeRetriesLockedExceptionHandler.java · 34-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/AuthorizeRetriesLockedExceptionHandler.java#L34-L40), [OtpGenerationExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L33-L38), [OtpAuthorizationExceptionHandler.java · 33-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpAuthorizationExceptionHandler.java#L33-L39)

El fallo que completa el límite también responde `4133`; el `4120` llega desde la petición siguiente. [AuthorizeOtpService.java · 78-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/AuthorizeOtpService.java#L78-L81)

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
  accTitle: Autorización de un código OTP de un usuario en sesión
  autonumber
  participant C as Cliente
  participant S as Secure Transactions
  participant R as Redis
  participant V as Tabla de datos volátiles
  participant T as Servicio de token
  participant I as Tabla de intentos
  participant A as ATH
  C->>S: POST con cabeceras y body
  S->>S: Valida cabeceras y body
  S->>R: Busca al usuario de idtoken
  R-->>S: Documento, IP y comercio
  S->>V: Busca los datos de la transacción
  V-->>S: Banco de la transacción
  S->>V: Busca un token de acceso vigente
  V-->>S: Token, si lo hay
  opt No hay token vigente
    S->>T: Pide un token
    T-->>S: Token y duración
    S->>V: Guarda el token
  end
  S->>I: Busca los intentos del comercio
  I-->>S: Intentos y bloqueo
  S->>A: PUT con el código
  A-->>S: Resultado
  opt ATH no aceptó el código o falló
    S->>I: Suma un intento
  end
  S-->>C: HTTP 200 con stateCode
```

**Paso a paso del diagrama**

1. El cliente envía la petición. Antes del controlador pasa por el [filtro de sesión](../index.md#filtro-de-sesión). [SecureTransactionController.java · 151-162](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L151-L162)
2. El handler revisa las tres cabeceras y los tres campos del body. Si algo falta o no es válido, responde `4100`. [AuthorizeOtpHandler.java · 47-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L47-L50)
3. La librería de Redis descifra `idtoken` y busca al usuario. [AuthorizeOtpHandler.java · 52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L52), [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31) Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).
4. Recibe el perfil. Si no está o Redis falla, responde `4109`. [UserCacheAdapter.java · 29-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L29-L36), [GetUserDataService.java · 26-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetUserDataService.java#L26-L33)
5. Busca la fila `<commerceId>_<transactionId>` que dejó [Generar OTP](generar-otp.md). [AuthorizeOtpHandler.java · 55-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L55-L57) Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
6. Toma de ella el banco. Si no existe o venció, responde `4109`. [GetVolatileDataService.java · 30-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetVolatileDataService.java#L30-L36)
7. Al armar las cabeceras para ATH, la librería busca un token de acceso guardado. [AthTokenManager.java · 26-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L26-L37)
8. Recibe el token solo si no ha vencido. `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`
9. Sin token vigente, la librería pide uno. Ver [Llamada al servicio de token](#llamada-al-servicio-de-token).
10. Recibe el token. Si la petición falla, el endpoint responde `4132`. [AthTokenManager.java · 34-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L34-L36)
11. Guarda el token hasta que venza. `Util.class` en `dale-pasarela-commons-1.1.0-6.jar`
12. Busca los intentos del comercio para `transactionType`. [AuthorizeOtpService.java · 59-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/AuthorizeOtpService.java#L59-L60) Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).
13. Si el comercio está bloqueado, responde `4120` sin llamar a ATH. [AuthorizeOtpService.java · 62-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/AuthorizeOtpService.java#L62-L69)
14. Envía el código a ATH. Ver [Llamada a ATH para autorizar el código](#llamada-a-ath-para-autorizar-el-código). [AuthorizeOtpService.java · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/AuthorizeOtpService.java#L49)
15. Recibe el resultado. Solo un HTTP 202 con JSON es éxito. [AthAuthorizeOtpConsumerHttp.java · 58-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L58-L69)
16. Con cualquier error que traiga mensaje, la librería suma un intento. Ver [Escritura en la tabla de intentos](#escritura-en-la-tabla-de-intentos). [AuthorizeOtpService.java · 78-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/AuthorizeOtpService.java#L78-L81)
17. Responde `2000` o, si hubo error, `4133`. [AuthorizeOtpHandler.java · 69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L69), [OtpAuthorizationExceptionHandler.java · 33-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpAuthorizationExceptionHandler.java#L33-L39)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al autorizar un código OTP de un usuario en sesión
  A["Llega la petición"] --> B{"¿idtoken llega y no se descifra?"}
  B -->|Sí| R500["HTTP 500"]
  B -->|No| B2{"¿El body es un JSON válido?"}
  B2 -->|No| R400["HTTP 400"]
  B2 -->|Sí| C{"¿Están Application, idtoken y Authorization?"}
  C -->|No| E4100["4100"]
  C -->|Sí| D{"¿transactionId, transactionType y otp son válidos?"}
  D -->|No| E4100
  D -->|Sí| E{"¿El usuario está en la caché?"}
  E -->|"No, o la librería no decodifica idtoken"| E4109["4109"]
  E -->|Sí| E2{"¿DynamoDB respondió al buscar la transacción?"}
  E2 -->|No| R500
  E2 -->|Sí| F{"¿Hay datos guardados de la transacción?"}
  F -->|No| E4109
  F -->|Sí| F2{"¿El perfil trae userId?"}
  F2 -->|No| R500
  F2 -->|Sí| G{"¿Hay token de acceso vigente o se obtiene uno?"}
  G -->|No| E4132["4132"]
  G -->|Sí| G2{"¿DynamoDB devolvió los intentos?"}
  G2 -->|No| R500
  G2 -->|Sí| H{"¿El comercio está bloqueado?"}
  H -->|Sí| E4120["4120"]
  H -->|No| I["Envía el código a ATH"]
  I --> J{"¿ATH respondió 202 con JSON?"}
  J -->|Sí| R2000["2000"]
  J -->|No| J2{"¿La falla trae mensaje de error?"}
  J2 -->|No| R2000
  J2 -->|Sí| K["Suma un intento"]
  K --> K2{"¿DynamoDB lo guardó?"}
  K2 -->|No| R500
  K2 -->|Sí| L{"¿Llegó al límite?"}
  L -->|Sí| M["Bloquea al comercio"]
  L -->|No| E4133["4133"]
  M --> E4133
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

### Llamada a ATH para autorizar el código

| Dato | Valor | Evidencia |
|---|---|---|
| Método | `PUT` | [AthAuthorizeOtpConsumerHttp.java · 96-100](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L96-L100) |
| URL | Valor de `consumers.authorize.api`. El código no agrega ruta ni parámetros | [Parameters.java · 17-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/parameter/Parameters.java#L17-L18), [AthAuthorizeOtpConsumerHttp.java · 97](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L97) |
| Certificado | `avc.jks`, que baja de S3. Ver [Certificados](../../arquitectura/datos.md#certificados) | [HttpOtpConfiguration.java · 96-110](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpOtpConfiguration.java#L96-L110) |
| Tiempo de espera | El de [Clientes HTTP](../../configuracion/propiedades.md#clientes-http), 29 segundos si no se configura otro | [HttpOtpConfiguration.java · 81-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpOtpConfiguration.java#L81-L89) |

**Cabeceras**

| Cabecera | Valor | Evidencia |
|---|---|---|
| `X-RqUID` | Hora actual en milisegundos | [GenerateOtpRequestHeadersFactory.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L35) |
| `X-Channel` | `GOU` | [GenerateOtpRequestHeadersFactory.java · 36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L36), [Constant.java · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L49) |
| `X-CompanyId` | Código del banco guardado al generar el código, según la tabla de abajo | [GenerateOtpRequestHeadersFactory.java · 37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L37) |
| `X-IPAddr` | `ipAddress` del usuario | [GenerateOtpRequestHeadersFactory.java · 38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L38) |
| `X-SessKey` | Valor de `otp.default-sess-key` | [GenerateOtpRequestHeadersFactory.java · 39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L39) |
| `X-NextDt` | Fecha y hora actuales con el formato `yyyy-MM-dd'T'HH:mm:ss.SSSSSS` | [GenerateOtpRequestHeadersFactory.java · 40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L40), [Constant.java · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L48) |
| `X-GovIssueIdentType` | Tipo de documento del usuario: los dos primeros caracteres de `userId`, en mayúsculas | [GenerateOtpRequestHeadersFactory.java · 41-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L41-L43), [UserCache.java · 48-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/UserCache.java#L48-L50) |
| `X-IdentSerialNum` | Número de documento: el resto de `userId` | [GenerateOtpRequestHeadersFactory.java · 44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L44), [UserCache.java · 44-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/UserCache.java#L44-L46) |
| `X-LegalName` | Nombre del banco, según la tabla de abajo | [GenerateOtpRequestHeadersFactory.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L45) |
| `X-Name` | `GOU` | [GenerateOtpRequestHeadersFactory.java · 46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L46), [Constant.java · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L50) |
| `X-Version` | `1.10` | [GenerateOtpRequestHeadersFactory.java · 47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L47), [Constant.java · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L51) |
| `X-Language` | `es_CO` | [GenerateOtpRequestHeadersFactory.java · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L48), [Constant.java · 52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L52) |
| `X-CustIdentType` | Igual que `X-GovIssueIdentType` | [GenerateOtpRequestHeadersFactory.java · 49-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L49-L50) |
| `X-CustIdentNum` | Igual que `X-IdentSerialNum` | [GenerateOtpRequestHeadersFactory.java · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L51) |
| `Content-Type` | `application/json` | [GenerateOtpRequestHeadersFactory.java · 52-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L52-L53) |
| `Authorization` | Tipo y token del [servicio de token](#llamada-al-servicio-de-token). No es la cabecera que recibe el endpoint | [GenerateOtpRequestHeadersFactory.java · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L54) |
| `X-IBM-Client-Id` | Valor de `otp.client-id` | [GenerateOtpRequestHeadersFactory.java · 55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L55) |

El banco se busca con las mayúsculas exactas:

| Banco | `X-CompanyId` | `X-LegalName` |
|---|---|---|
| `BAVV` | `0052` | `BAVILLAS` |
| `BBOG` | `0001` | `BBOGOTA` |
| `BOCC` | `0023` | `OCCIDENTE` |
| `BPOP` | `0002` | `POPULAR` |
| Cualquier otro valor, también `dale` o `bbog` | `0097` | `DALE` |

[GenerateOtpRequestHeadersFactory.java · 59-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L59-L79), [Constant.java · 53-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L53-L66)

**Body**

| Campo | Tipo | Valor | Evidencia |
|---|---|---|---|
| `Transaction.TrnRqUID` | Texto | `transactionId` del body | [AuthorizeOtpRequestBodyFactory.java · 51-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L51-L52) |
| `AuthInfo.AuthId` | Texto | `OTP ENHANCED` | [AuthorizeOtpRequestBodyFactory.java · 53-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L53-L55), [Constant.java · 82](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L82) |
| `AuthInfo.AuthData` | Texto | `otp` del body: el código que escribió la persona | [AuthorizeOtpRequestBodyFactory.java · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L56) |
| `DevInfo.DevId` | Texto | Un valor fijo escrito en el código, igual para todos | [AuthorizeOtpRequestBodyFactory.java · 58-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L58-L59), [Constant.java · 83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L83) |
| `RefInfo[0]` | Objeto | `RefType` son los dos primeros caracteres de `userId`, en mayúsculas; `RefId`, el resto | [AuthorizeOtpRequestBodyFactory.java · 60-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L60-L64) |
| `RefInfo[1]` | Objeto | `RefType` `DTL_FLD2` y `RefId` `00000000` | [AuthorizeOtpRequestBodyFactory.java · 65-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L65-L69) |
| `RefInfo[2]` | Objeto | `RefType` `DTL_FLD3` y `RefId` `00000000` | [AuthorizeOtpRequestBodyFactory.java · 70-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L70-L74) |
| `RefInfo[3]` | Objeto | `RefType` `IPADDR` y `RefId` la IP del usuario | [AuthorizeOtpRequestBodyFactory.java · 75-76](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L75-L76) |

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

Solo ocurre si ATH no aceptó el código o falló la llamada. La hace `RetryService.saveRetryAttempts` de la librería, con el límite `dale.attempt.retries` y los segundos `dale.attempt.time-lock`. [AuthorizeOtpService.java · 78-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/AuthorizeOtpService.java#L78-L81), [AuthorizeOtpHandler.java · 61-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L61-L67) Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).

| Atributo | Valor |
|---|---|
| `commerceId` | `commerceId` del usuario |
| `process` | `transactionType`: `TransactionAccountAssociation` |
| `attempts` | 1 en el primer fallo; después, uno más por fallo |
| `blocked` | `true` cuando `attempts` llega al límite |
| `expiration` | Ahora más los segundos de `dale.attempt.time-lock` |

Un código correcto no vuelve a cero los intentos. Comprobado en `RetryService.class` de `dale-pasarela-commons-1.1.0-6.jar`.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe la petición y pasa las cabeceras y el body al handler | [SecureTransactionController.java · 151-162](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L151-L162) |
| Handler | Valida la entrada, reúne los datos y arma la respuesta | [AuthorizeOtpHandler.java · 29-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L29-L77) |
| Validación del body | Revisa los tres campos | [OtpAuthorize.java · 30-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/authorize/OtpAuthorize.java#L30-L46) |
| Servicio de usuario | Lee al usuario en la caché | [GetUserDataService.java · 20-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetUserDataService.java#L20-L34) |
| Servicio de datos volátiles | Lee los datos de la transacción | [GetVolatileDataService.java · 16-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetVolatileDataService.java#L16-L37) |
| Factory de cabeceras | Arma las cabeceras de ATH, con el token de acceso | [GenerateOtpRequestHeadersFactory.java · 26-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L26-L80) |
| Factory del body | Arma el body de ATH | [AuthorizeOtpRequestBodyFactory.java · 23-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/AuthorizeOtpRequestBodyFactory.java#L23-L84) |
| Servicio de autorización | Revisa el bloqueo, llama a ATH y suma el intento si falla | [AuthorizeOtpService.java · 29-83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/AuthorizeOtpService.java#L29-L83) |
| Cliente de ATH | Hace el `PUT` y convierte cada falla en un error | [AthAuthorizeOtpConsumerHttp.java · 35-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L35-L106) |
| Manejadores de excepciones | Convierten cada error en su `stateCode` | [RequiredAuthFieldExceptionHandler.java · 28-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredAuthFieldExceptionHandler.java#L28-L39), [RequiredFieldExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredFieldExceptionHandler.java#L28-L38), [UserCacheOTPExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/UserCacheOTPExceptionHandler.java#L28-L38), [AuthorizeRetriesLockedExceptionHandler.java · 27-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/AuthorizeRetriesLockedExceptionHandler.java#L27-L40), [OtpGenerationExceptionHandler.java · 27-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L27-L38), [OtpAuthorizationExceptionHandler.java · 27-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpAuthorizationExceptionHandler.java#L27-L39) |
