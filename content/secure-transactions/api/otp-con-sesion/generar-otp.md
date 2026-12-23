---
title: Generar OTP
summary: Pide a ATH un código OTP para el usuario en sesión, guarda los datos de la transacción y devuelve su identificador.
---
# Generar OTP

Pide a ATH que envíe por SMS un código de un solo uso al usuario en sesión. Es el primer paso para proteger una transacción. Si ATH lo genera, el servicio guarda los datos de la transacción y devuelve su `transactionId`, que hace falta para [autorizar](autorizar-otp.md) o [pedir un reto](generar-reto.md). Si el comercio está bloqueado por intentos fallidos, no pide el código.

`POST /transaction/risk`

## Entrada

### Cabeceras

Las tres son obligatorias. Si alguna falta o llega vacía, responde `4100`. [SecureTransactionController.java · 98-110](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L98-L110), [GenerateOtpHandler.java · 55-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L55-L57)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `Application` | Texto | Sí | Aplicación que llama. Aquí se acepta cualquier valor no vacío | `MF_PASARELA_AS` |
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. Ver [Filtro de sesión](../index.md#filtro-de-sesión) | `<idtoken cifrado>` |
| `Authorization` | Texto | Sí | Solo se revisa que no esté vacía. No se envía a ATH | `<token>` |

### Body

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `accountBank` | Texto | Sí | Banco de la cuenta: `BAVV`, `BBOG`, `BOCC`, `BPOP` o `DALE`. La validación no distingue mayúsculas, pero conviene enviarlo en mayúsculas: ver el aviso | `BBOG` |
| `transactionType` | Texto | Sí | Tipo de transacción. Solo vale `TransactionAccountAssociation`, con esas mayúsculas | `TransactionAccountAssociation` |
| `product` | Texto | Sí | Producto: `QR`, `Link`, `PasarelaWebCheckout`, `PasarelaAPI`, `MicrositioAbierto` o `MicrositioCerrado`, sin distinguir mayúsculas. Solo se valida; no se usa después | `QR` |

[OtpGeneration.java · 22-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/otp/OtpGeneration.java#L22-L40), [OtpGeneration.java · 42-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/otp/OtpGeneration.java#L42-L80)

> **Advertencia.** Un banco en minúsculas, como `bbog`, pasa la validación pero sale hacia ATH como DALE. Con `dale` este endpoint funciona igual que con `DALE`, pero después [Generar reto](generar-reto.md) no lo reconoce y envía `X-CompanyId` y `X-LegalName` sin valor. Ver [Inconsistencias](../../configuracion/inconsistencias.md#datos-que-se-envían-a-ath).

**Entrada · lo que recibe**

```json
{
  "accountBank": "BBOG",
  "transactionType": "TransactionAccountAssociation",
  "product": "QR"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Las respuestas del código son HTTP 200 con `stateCode` y, solo en el éxito, `transactionId`.

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | ATH generó el código. Trae `transactionId` |
| 200 | `4100` | Falta una de las tres cabeceras, o un campo del body falta o no es válido |
| 200 | `4109` | No se pudo leer al usuario: no está en la caché o Redis falló. O la segunda parte del `idtoken` trae `-` o `_`: ver [Inconsistencias](../../configuracion/inconsistencias.md#configuración) |
| 200 | `4120` | El comercio está bloqueado por intentos fallidos |
| 200 | `4132` | ATH respondió con error, no respondió a tiempo o no se pudo obtener el token de acceso. También si el perfil del usuario no trae `ipAddress`: la llamada a ATH no sale. Ver [Inconsistencias](../../configuracion/inconsistencias.md#datos-que-se-envían-a-ath) |
| 400 | — | Falta el body o no es un JSON válido |
| 500 | — | `idtoken` no se descifra, el perfil no trae `userId`, falla DynamoDB o no se puede bajar el certificado. También si ATH responde 201 sin `Transaction`, `AuthInfo` o `SecretList`, o la llamada falla sin mensaje de error |

[RequiredAuthFieldExceptionHandler.java · 33-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredAuthFieldExceptionHandler.java#L33-L39), [RequiredFieldExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredFieldExceptionHandler.java#L33-L38), [UserCacheOTPExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/UserCacheOTPExceptionHandler.java#L33-L38), [AuthorizeRetriesLockedExceptionHandler.java · 34-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/AuthorizeRetriesLockedExceptionHandler.java#L34-L40), [OtpGenerationExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L33-L38), [RiskFactory.java · 26-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/RiskFactory.java#L26-L32), [UserCache.java · 44-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/UserCache.java#L44-L50)

Los campos de la respuesta:

| Campo | Tipo | Qué es |
|---|---|---|
| `stateCode` | Texto | Resultado de la operación |
| `transactionId` | Texto | Identificador de la transacción: el `TrnRqUID` que devolvió ATH. Solo llega con `2000` |

[RiskDto.java · 16-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/risk/RiskDto.java#L16-L20), [GenerateOtpHandler.java · 74-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L74-L77)

### Ejemplos

**Salida · lo que responde** cuando ATH generó el código:

```json
{
  "stateCode": "2000",
  "transactionId": "71916ed7-2158-42a7-9d69-a82aec452b64"
}
```

**Salida · lo que responde** cuando el comercio está bloqueado:

```json
{
  "stateCode": "4120"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Generación de un código OTP para un usuario en sesión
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
  S->>V: Busca un token de acceso vigente
  V-->>S: Token, si lo hay
  opt No hay token vigente
    S->>T: Pide un token
    T-->>S: Token y duración
    S->>V: Guarda el token
  end
  S->>I: Busca los intentos del comercio
  I-->>S: Intentos y bloqueo
  S->>A: POST para generar el código
  A-->>S: Identificador, método y secreto
  S->>V: Guarda los datos de la transacción
  S-->>C: HTTP 200 con stateCode y transactionId
```

**Paso a paso del diagrama**

1. El cliente envía la petición. Antes del controlador pasa por el [filtro de sesión](../index.md#filtro-de-sesión). [SecureTransactionController.java · 98-110](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L98-L110)
2. El handler revisa que las tres cabeceras no estén vacías y que los tres campos del body sean válidos. Si no, responde `4100`. [GenerateOtpHandler.java · 55-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L55-L59)
3. La librería de Redis descifra `idtoken` y busca al usuario. [GenerateOtpHandler.java · 61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L61), [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31) Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).
4. Recibe el perfil. Si no está o Redis falla, responde `4109`. [UserCacheAdapter.java · 29-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L29-L36), [GetUserDataService.java · 26-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetUserDataService.java#L26-L33)
5. Al armar las cabeceras para ATH, la librería busca un token de acceso guardado. [GenerateOtpHandler.java · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L63), [AthTokenManager.java · 26-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L26-L37) Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
6. Recibe el token solo si no ha vencido. `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`
7. Sin token vigente, la librería pide uno. Ver [Llamada al servicio de token](#llamada-al-servicio-de-token).
8. Recibe el token. Si la petición falla, el endpoint responde `4132`. [AthTokenManager.java · 34-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L34-L36)
9. Guarda el token hasta que venza, para reusarlo. `Util.class` en `dale-pasarela-commons-1.1.0-6.jar`
10. Busca los intentos del comercio para `TransactionAccountAssociation`. [GenerateOtpService.java · 55-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateOtpService.java#L55-L56), [GetAuthorizeRetriesService.java · 27-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L27-L35) Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).
11. Si el comercio está bloqueado, responde `4120`. Sin fila de intentos, sigue. [GenerateOtpService.java · 57-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateOtpService.java#L57-L65)
12. Pide a ATH el código. Ver [Llamada a ATH para generar el código](#llamada-a-ath-para-generar-el-código). [GenerateOtpService.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateOtpService.java#L45)
13. Recibe la respuesta. Si trae error, responde `4132`. [GenerateOtpService.java · 67-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateOtpService.java#L67-L71)
14. Guarda el método de autenticación, el secreto y el banco. Ver [Escritura en la tabla de datos volátiles](#escritura-en-la-tabla-de-datos-volátiles). [GenerateOtpHandler.java · 68-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L68-L72)
15. Responde `2000` con el `TrnRqUID` de ATH como `transactionId`. [GenerateOtpHandler.java · 74-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L74-L77)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al generar un código OTP para un usuario en sesión
  A["Llega la petición"] --> B{"¿idtoken llega y no se descifra?"}
  B -->|Sí| R500["HTTP 500"]
  B -->|No| B2{"¿El body es un JSON válido?"}
  B2 -->|No| R400["HTTP 400"]
  B2 -->|Sí| C{"¿Están Application, idtoken y Authorization?"}
  C -->|No| E4100["4100"]
  C -->|Sí| D{"¿accountBank, transactionType y product son válidos?"}
  D -->|No| E4100
  D -->|Sí| E{"¿El usuario está en la caché?"}
  E -->|"No, o la librería no decodifica idtoken"| E4109["4109"]
  E -->|Sí| E2{"¿El perfil trae userId?"}
  E2 -->|No| R500
  E2 -->|Sí| F{"¿Hay token de acceso vigente o se obtiene uno?"}
  F -->|No| E4132["4132"]
  F -->|Sí| F2{"¿DynamoDB devolvió los intentos?"}
  F2 -->|No| R500
  F2 -->|Sí| G{"¿El comercio está bloqueado?"}
  G -->|Sí| E4120["4120"]
  G -->|No| H["Pide el código a ATH"]
  H --> I{"¿ATH respondió 201 con JSON?"}
  I -->|No| I2{"¿La falla trae mensaje de error?"}
  I2 -->|Sí| E4132
  I2 -->|No| R500
  I -->|Sí| J{"¿Trae Transaction, AuthInfo y SecretList?"}
  J -->|No| R500
  J -->|Sí| K["Guarda los datos de la transacción"]
  K --> L{"¿DynamoDB los guardó?"}
  L -->|No| R500
  L -->|Sí| R2000["2000 con transactionId"]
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
| `X-RqUID` | Hora actual en milisegundos | [GenerateOtpRequestHeadersFactory.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L35) |
| `X-Channel` | `GOU` | [GenerateOtpRequestHeadersFactory.java · 36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L36), [Constant.java · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L49) |
| `X-CompanyId` | Código del banco de `accountBank`, según la tabla de abajo | [GenerateOtpRequestHeadersFactory.java · 37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L37) |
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
| `Transaction.TrnType` | Texto | `VINCULACION GOU` | [GenerateOtpRequestBodyFactory.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L45), [Constant.java · 72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L72) |
| `Transaction.TrnInfo` | Texto | `VINCULACION_SERVICIO_GOU` | [GenerateOtpRequestBodyFactory.java · 46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L46), [Constant.java · 73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L73) |
| `Transaction.SubTrnType` | Texto | `ENROLL` | [GenerateOtpRequestBodyFactory.java · 47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L47), [Constant.java · 74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L74) |
| `RefInfo[0]` | Objeto | `RefType` son los dos primeros caracteres de `userId`, en mayúsculas; `RefId`, el resto. El código convierte `NIT` en `NI`, pero aquí nunca aplica: el tipo solo tiene dos caracteres | [GenerateOtpRequestBodyFactory.java · 50-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L50-L54) |
| `RefInfo[1]` | Objeto | `RefType` `DTL_FLD2` y `RefId` `00000000` | [GenerateOtpRequestBodyFactory.java · 56-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L56-L60) |
| `RefInfo[2]` | Objeto | `RefType` `DTL_FLD3` y `RefId` `00000000` | [GenerateOtpRequestBodyFactory.java · 62-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L62-L66) |
| `RefInfo[3]` | Objeto | `RefType` `IPADDR` y `RefId` la IP del usuario | [GenerateOtpRequestBodyFactory.java · 68-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L68-L69) |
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

| Campo | Para qué | Evidencia |
|---|---|---|
| `Transaction.TrnRqUID` | Es el `transactionId` de la respuesta y parte de la clave con que se guarda la transacción | [RiskResponseTransaction.java · 24-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/risk/RiskResponseTransaction.java#L24-L25), [RiskFactory.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/RiskFactory.java#L32) |
| `AuthInfo.AuthId` | Se guarda. Lo usa [Generar reto](generar-reto.md) | [RiskResponseAuthInfo.java · 24-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/risk/RiskResponseAuthInfo.java#L24-L25), [RiskFactory.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/RiskFactory.java#L26-L27) |
| `SecretList.Secret` | Se guarda. Lo usa [Generar reto](generar-reto.md) | [RiskResponseSecretList.java · 24-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/risk/RiskResponseSecretList.java#L24-L25), [RiskFactory.java · 28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/RiskFactory.java#L28) |

También convierte `AuthInfo.AuthName`, `AuthInfo.PriorityAuth` y `EngineRiskInfo.Risk`, pero no los usa. [RiskResponseAuthInfo.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/risk/RiskResponseAuthInfo.java#L27-L31), [RiskResponseEngineRiskInfo.java · 24-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/dto/risk/RiskResponseEngineRiskInfo.java#L24-L25)

| Caso | Qué hace el servicio | Evidencia |
|---|---|---|
| HTTP 201 con JSON | Lo toma como éxito | [AthRiskConsumerHttp.java · 58-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L58-L63) |
| Otro HTTP de éxito, como 200 | Lo toma como error, con la respuesta completa como texto del error | [AthRiskConsumerHttp.java · 60-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L60-L62) |
| HTTP 4xx o 5xx | Error, con el cuerpo de la respuesta o, si no trae, el mensaje del cliente HTTP | [AthRiskConsumerHttp.java · 65-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L65-L69) |
| Se agota el tiempo de lectura | Error que empieza por `Connection Timeout:` | [AthRiskConsumerHttp.java · 71-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L71-L74) |
| La respuesta no es un JSON válido | Error que empieza por `Error parsing response:` | [AthRiskConsumerHttp.java · 76-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L76-L78) |
| Cualquier otra falla, como no poder conectarse | Error con el mensaje de la excepción | [AthRiskConsumerHttp.java · 80-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L80-L88) |

Cualquiera de esos errores responde `4132`, salvo que no traiga mensaje: entonces responde HTTP 500. El texto del error solo queda en el log. [GenerateOtpService.java · 67-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateOtpService.java#L67-L71), [OtpGenerationExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L33-L38)

### Escritura en la tabla de datos volátiles

Guarda lo que hará falta para los pasos siguientes. La escribe `VolatileData.saveVolatileData` de la librería. [VolatileDataDynamodbRepositoryAdapter.java · 28-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/repository/VolatileDataDynamodbRepositoryAdapter.java#L28-L40) Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).

| Atributo | Valor | Evidencia |
|---|---|---|
| `id` | `<commerceId>_<TrnRqUID>` | [RiskFactory.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/RiskFactory.java#L32) |
| `data` | JSON con `authInfo.authId`, `secretList.secret` y `bank`, que es el `accountBank` recibido | [RiskFactory.java · 26-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/RiskFactory.java#L26-L29), [RiskData.java · 22-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/entity/risk/RiskData.java#L22-L29) |
| `expiration` | Ahora más 127354635 segundos, unos cuatro años | [Constant.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/model/constant/Constant.java#L20), `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar` |

**Estructura · contenido de `data`**

```json
{
  "authInfo": {
    "authId": "<AuthId de ATH>"
  },
  "secretList": {
    "secret": "<Secret de ATH>"
  },
  "bank": "BBOG"
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe la petición y pasa las cabeceras y el body al handler | [SecureTransactionController.java · 98-110](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L98-L110) |
| Handler | Valida la entrada, ordena los pasos y arma la respuesta | [GenerateOtpHandler.java · 34-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateOtpHandler.java#L34-L90) |
| Validación del body | Revisa banco, tipo de transacción y producto | [OtpGeneration.java · 42-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/otp/OtpGeneration.java#L42-L80) |
| Servicio de usuario | Lee al usuario en la caché | [GetUserDataService.java · 20-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetUserDataService.java#L20-L34) |
| Factory de cabeceras | Arma las cabeceras de ATH, con el token de acceso | [GenerateOtpRequestHeadersFactory.java · 26-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestHeadersFactory.java#L26-L80) |
| Factory del body | Arma el body de ATH | [GenerateOtpRequestBodyFactory.java · 22-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/GenerateOtpRequestBodyFactory.java#L22-L79) |
| Servicio de generación | Revisa el bloqueo, llama a ATH y revisa la respuesta | [GenerateOtpService.java · 28-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateOtpService.java#L28-L72) |
| Cliente de ATH | Hace el `POST` y convierte cada falla en un error | [AthRiskConsumerHttp.java · 27-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L27-L101) |
| Factory de la transacción | Arma la fila que se guarda | [RiskFactory.java · 18-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/RiskFactory.java#L18-L37) |
| Servicio de datos volátiles | Guarda la fila | [CreateVolatileDataService.java · 17-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/CreateVolatileDataService.java#L17-L26) |
| Manejadores de excepciones | Convierten cada error en su `stateCode` | [RequiredAuthFieldExceptionHandler.java · 28-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredAuthFieldExceptionHandler.java#L28-L39), [RequiredFieldExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredFieldExceptionHandler.java#L28-L38), [UserCacheOTPExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/UserCacheOTPExceptionHandler.java#L28-L38), [AuthorizeRetriesLockedExceptionHandler.java · 27-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/AuthorizeRetriesLockedExceptionHandler.java#L27-L40), [OtpGenerationExceptionHandler.java · 27-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L27-L38) |
