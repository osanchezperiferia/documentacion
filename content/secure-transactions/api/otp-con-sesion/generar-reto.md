---
title: Generar reto
summary: Pide a ATH un reto para una transacción que ya tiene su código OTP, con los datos guardados al generarlo.
---
# Generar reto

Pide a ATH que genere un reto para una transacción del usuario en sesión. Se usa después de [Generar OTP](generar-otp.md), porque necesita su `transactionId` y los datos que ese paso guardó. El servicio envía a ATH el documento, el celular y el correo del usuario. La respuesta solo dice si ATH lo aceptó. Si el comercio está bloqueado por intentos fallidos, no llama a ATH.

`POST /transaction/challenge`

## Entrada

### Cabeceras

[SecureTransactionController.java · 209-218](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L209-L218), [GenerateChallengeHandler.java · 70-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L70-L71)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `Application` | Texto | Sí | Aplicación que llama. Debe ser igual a uno de los valores de `validate-header.application`; si no, o si falta, responde `4100` | `MF_PASARELA_AS` |
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. Si falta, Micronaut responde HTTP 400. Ver [Filtro de sesión](../index.md#filtro-de-sesión) | `<idtoken cifrado>` |

Los valores de `validate-header.application` van separados por coma y se comparan tal cual, con mayúsculas y espacios. [HeaderValidator.java · 31-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L31-L37)

### Body

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `data` | Objeto | Sí | Contiene los datos de la petición. Si falta, responde HTTP 500 | — |
| `data.transactionId` | Texto | Sí | El que devolvió [Generar OTP](generar-otp.md). Si falta o llega vacío, responde `4100` | `71916ed7-2158-42a7-9d69-a82aec452b64` |

[GenericDataRequest.java · 21-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/GenericDataRequest.java#L21-L24), [ChallengeRequest.java · 27-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/challenge/ChallengeRequest.java#L27-L37)

**Entrada · lo que recibe**

```json
{
  "data": {
    "transactionId": "71916ed7-2158-42a7-9d69-a82aec452b64"
  }
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Las respuestas del código son HTTP 200 y solo traen `stateCode`. [StateCodeResponse.java · 13-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/StateCodeResponse.java#L13-L20)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | ATH respondió con código `00` o `22` |
| 200 | `4100` | `Application` falta o no está permitida, o `transactionId` falta o llega vacío |
| 200 | `4109` | No se pudo leer al usuario, o no hay datos guardados de esa transacción para su comercio. O la segunda parte del `idtoken` trae `-` o `_`: ver [Inconsistencias](../../configuracion/inconsistencias.md#configuración) |
| 200 | `4120` | El comercio está bloqueado por intentos fallidos. No se llama a ATH |
| 200 | `4132` | No se pudo obtener el token de acceso a ATH o su certificado |
| 200 | `4134` | ATH respondió otro código, no respondió a tiempo o falló la conexión |
| 400 | — | Falta `idtoken` o el body, o el body no es un JSON válido |
| 500 | — | Falta `data`, `idtoken` no se descifra, falla DynamoDB o el perfil no trae `userId` o teléfono. También si la respuesta de ATH no tiene la estructura esperada o no se puede bajar el certificado `avc.jks` |

[GenerateChallengeService.java · 47-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateChallengeService.java#L47-L58), [RequiredAuthFieldExceptionHandler.java · 33-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredAuthFieldExceptionHandler.java#L33-L39), [RequiredFieldExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredFieldExceptionHandler.java#L33-L38), [UserCacheOTPExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/UserCacheOTPExceptionHandler.java#L33-L38), [AuthorizeRetriesLockedExceptionHandler.java · 34-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/AuthorizeRetriesLockedExceptionHandler.java#L34-L40), [OtpGenerationExceptionHandler.java · 33-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L33-L38), [ChallengeGenerationExceptionHandler.java · 34-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/ChallengeGenerationExceptionHandler.java#L34-L41), [GenerateChallengeHandler.java · 90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L90)

### Ejemplos

**Salida · lo que responde** cuando ATH aceptó el reto:

```json
{
  "stateCode": "2000"
}
```

**Salida · lo que responde** cuando ATH no lo aceptó o falló la llamada:

```json
{
  "stateCode": "4134"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Generación de un reto para una transacción
  autonumber
  participant C as Cliente
  participant S as Secure Transactions
  participant R as Redis
  participant V as Tabla de datos volátiles
  participant I as Tabla de intentos
  participant T as Servicio de token
  participant A as ATH
  C->>S: POST con cabeceras y data
  S->>S: Valida Application y transactionId
  S->>R: Busca al usuario de idtoken
  R-->>S: Documento, IP, celular, correo y comercio
  S->>V: Busca los datos de la transacción
  V-->>S: Método, secreto y banco
  S->>I: Busca los intentos del comercio
  I-->>S: Intentos y bloqueo
  S->>V: Busca un token de acceso vigente
  V-->>S: Token, si lo hay
  opt No hay token vigente
    S->>T: Pide un token
    T-->>S: Token y duración
    S->>V: Guarda el token
  end
  S->>A: POST para generar el reto
  A-->>S: Código del resultado
  S-->>C: HTTP 200 con stateCode
```

**Paso a paso del diagrama**

1. El cliente envía la petición. Antes del controlador pasa por el [filtro de sesión](../index.md#filtro-de-sesión). [SecureTransactionController.java · 209-218](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L209-L218)
2. El handler compara `Application` con los valores permitidos y revisa `transactionId`. Si algo no es válido, responde `4100`. [GenerateChallengeHandler.java · 70-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L70-L72)
3. La librería de Redis descifra `idtoken` y busca al usuario. [GenerateChallengeHandler.java · 74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L74) Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).
4. Recibe el perfil. Si no está o Redis falla, responde `4109`. [UserCacheAdapter.java · 29-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L29-L36), [GetUserDataService.java · 26-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetUserDataService.java#L26-L33)
5. Busca la fila `<commerceId>_<transactionId>` que dejó [Generar OTP](generar-otp.md). [GenerateChallengeHandler.java · 75-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L75-L77) Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
6. Toma de ella el método, el secreto y el banco. Si no existe o venció, responde `4109`. [GetVolatileDataService.java · 30-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetVolatileDataService.java#L30-L36), [GenerateChallengeHandler.java · 79-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L79-L92)
7. Busca los intentos del comercio para `TransactionAccountAssociation`, fijo en el código. [GenerateChallengeService.java · 60-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateChallengeService.java#L60-L62) Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).
8. Si el comercio está bloqueado, responde `4120`. [GenerateChallengeService.java · 70-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateChallengeService.java#L70-L72)
9. Al armar las cabeceras para ATH, la librería busca un token de acceso guardado. [ChallengeRiskIntegrationAdapter.java · 102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L102), [AthTokenManager.java · 26-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L26-L37)
10. Recibe el token solo si no ha vencido. `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`
11. Sin token vigente, la librería pide uno. Ver [Llamada al servicio de token](#llamada-al-servicio-de-token).
12. Recibe el token. Si la petición falla, el endpoint responde `4132`. [AthTokenManager.java · 34-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L34-L36)
13. Guarda el token hasta que venza. `Util.class` en `dale-pasarela-commons-1.1.0-6.jar`
14. Pide el reto a ATH. Ver [Llamada a ATH para generar el reto](#llamada-a-ath-para-generar-el-reto). [ChallengeRiskHttp.java · 66-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L66-L74)
15. Recibe el resultado y toma su código. [ChallengeRiskHttp.java · 75-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L75-L96), [ChallengeRiskIntegrationAdapter.java · 81-86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L81-L86)
16. Con `00` o `22` responde `2000`; con otro código, `4134`. [GenerateChallengeService.java · 54-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateChallengeService.java#L54-L57), [GenerateChallengeHandler.java · 94](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L94)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al generar un reto
  A["Llega la petición"] --> B{"¿idtoken llega y no se descifra?"}
  B -->|Sí| R500["HTTP 500"]
  B -->|No| C{"¿Trae idtoken y un body JSON?"}
  C -->|No| R400["HTTP 400"]
  C -->|Sí| D{"¿Application está permitida?"}
  D -->|No| E4100["4100"]
  D -->|Sí| E0{"¿Trae data?"}
  E0 -->|No| R500
  E0 -->|Sí| E{"¿transactionId tiene valor?"}
  E -->|No| E4100
  E -->|Sí| F{"¿El usuario está en la caché?"}
  F -->|"No, o la librería no decodifica idtoken"| E4109["4109"]
  F -->|Sí| F2{"¿DynamoDB respondió al buscar la transacción?"}
  F2 -->|No| R500
  F2 -->|Sí| G{"¿Hay datos guardados de la transacción?"}
  G -->|No| E4109
  G -->|Sí| G2{"¿El perfil trae userId y un teléfono de tres o más caracteres?"}
  G2 -->|No| R500
  G2 -->|Sí| G3{"¿DynamoDB devolvió los intentos?"}
  G3 -->|No| R500
  G3 -->|Sí| H{"¿El comercio está bloqueado?"}
  H -->|Sí| E4120["4120"]
  H -->|No| I{"¿Se obtienen el token y el certificado?"}
  I -->|No| E4132["4132"]
  I -->|Sí| J["Pide el reto a ATH"]
  J --> K{"¿Hubo respuesta a tiempo y en JSON?"}
  K -->|No| E4134["4134"]
  K -->|Sí| L{"¿Tiene la estructura esperada?"}
  L -->|No| R500
  L -->|Sí| M{"¿El código es 00 o 22?"}
  M -->|No| E4134
  M -->|Sí| R2000["2000"]
```

El dibujo no incluye la falla al bajar de S3 el certificado `avc.jks`. Este endpoint no lo usa, pero comparte controlador con los que sí. Sin ese archivo el controlador no se crea y responde HTTP 500. [HttpOtpConfiguration.java · 50-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpOtpConfiguration.java#L50-L71), [SecureTransactionController.java · 53-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L53-L56)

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

### Llamada a ATH para generar el reto

| Dato | Valor | Evidencia |
|---|---|---|
| Método | `POST` | [ChallengeRiskHttp.java · 115-126](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L115-L126) |
| URL | Valor de `consumers.challenge.api`. El código no agrega ruta ni parámetros | [ChallengeRiskHttp.java · 51-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L51-L52), [ChallengeRiskHttp.java · 118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L118) |
| Certificado | El que la librería baja de S3 con `/<ruta>/lib/ath/s3/key`. Ver [Certificados](../../arquitectura/datos.md#certificados) | [ChallengeRiskHttp.java · 62-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L62-L64), [AthTokenManager.java · 39-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L39-L48) |
| Tiempo de espera | El de [Clientes HTTP](../../configuracion/propiedades.md#clientes-http), 29 segundos si no se configura otro | [ChallengeRiskHttp.java · 119](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L119), [ApacheRequestConfigFactory.java · 14-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/ApacheRequestConfigFactory.java#L14-L21) |

**Cabeceras**

| Cabecera | Valor | Evidencia |
|---|---|---|
| `X-RqUID` | Hora actual en milisegundos | [ChallengeRiskIntegrationAdapter.java · 92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L92) |
| `X-Channel` | `GOU` | [ChallengeRiskIntegrationAdapter.java · 93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L93) |
| `X-CompanyId` | Código del banco guardado, según la tabla de abajo | [ChallengeRiskIntegrationAdapter.java · 94](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L94), [GenerateChallengeHandler.java · 92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L92) |
| `X-GovIssueIdentType` | Tipo de documento del usuario, en mayúsculas | [ChallengeRiskIntegrationAdapter.java · 95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L95) |
| `X-IdentSerialNum` | Número de documento del usuario | [ChallengeRiskIntegrationAdapter.java · 96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L96) |
| `X-LegalName` | Nombre del banco guardado, según la tabla de abajo | [ChallengeRiskIntegrationAdapter.java · 97](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L97), [GenerateChallengeHandler.java · 83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L83) |
| `X-IPAddr` | `ipAddress` del usuario | [ChallengeRiskIntegrationAdapter.java · 98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L98) |
| `X-Name` | `GOU` | [ChallengeRiskIntegrationAdapter.java · 99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L99) |
| `Content-Type` | `application/json` | [ChallengeRiskIntegrationAdapter.java · 100-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L100-L101) |
| `Authorization` | Tipo y token del [servicio de token](#llamada-al-servicio-de-token) | [ChallengeRiskIntegrationAdapter.java · 102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L102) |
| `X-IBM-Client-Id` | Valor de `otp.client-id` | [ChallengeRiskIntegrationAdapter.java · 103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L103) |

El banco se busca con las mayúsculas exactas:

| Banco | `X-CompanyId` | `X-LegalName` |
|---|---|---|
| `BBOG` | `0001` | `BBOGOTA` |
| `BPOP` | `0002` | `POPULAR` |
| `BOCC` | `0023` | `OCCIDENTE` |
| `BAVV` | `0052` | `BAVILLAS` |
| `DALE` | `0097` | Vacío |
| Cualquier otro valor, también `dale` o `bbog` | Sin valor | Sin valor |

[Bank.java · 13-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/util/enums/Bank.java#L13-L52)

**Body**

| Campo | Tipo | Valor | Evidencia |
|---|---|---|---|
| `Transaction.TrnRqUID` | Texto | `transactionId` de la petición | [ChallengeMapper.java · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L30) |
| `Transaction.Key` | Texto | Un valor fijo escrito en el código | [ChallengeMapper.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L31) |
| `Transaction.User` | Texto | El mismo nombre del banco de `X-LegalName` | [ChallengeMapper.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L32) |
| `Transaction.TrnSign` | Texto | Un valor fijo escrito en el código | [ChallengeMapper.java · 33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L33) |
| `EngineRiskInfo.UserAgent` | Texto | `userAgent` del usuario | [ChallengeMapper.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L35) |
| `SecretList.Secret` | Texto | Secreto guardado al generar el código | [ChallengeMapper.java · 36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L36) |
| `AuthInfo.AuthId` | Texto | Método guardado al generar el código | [ChallengeMapper.java · 37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L37) |
| `RefInfo[0]` | Objeto | `RefId` `CC`, fijo, y `RefType` el número de documento | [ChallengeMapper.java · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L51) |
| `RefInfo[1]` | Objeto | `RefId` `DTL_FLD2` y `RefType` `00000000` | [ChallengeMapper.java · 53-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L53-L54) |
| `RefInfo[2]` | Objeto | `RefId` `DTL_FLD3` y `RefType` `00000000` | [ChallengeMapper.java · 56-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L56-L57) |
| `RefInfo[3]` | Objeto | `RefId` `IPADDR` y `RefType` la IP del usuario | [ChallengeMapper.java · 59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L59) |
| `RefInfo[4]` | Objeto | `RefId` `CELULAR` y `RefType` el teléfono sin sus tres primeros caracteres | [ChallengeMapper.java · 61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L61), [GenerateChallengeHandler.java · 90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L90) |
| `RefInfo[5]` | Objeto | `RefId` `CORREO` y `RefType` el correo del usuario | [ChallengeMapper.java · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L63) |

En `RefInfo`, este endpoint pone el nombre del dato en `RefId` y su valor en `RefType`, al revés que los demás. Ver [Inconsistencias](../../configuracion/inconsistencias.md#datos-que-se-envían-a-ath).

**Estructura · lo que envía a ATH**

```json
{
  "Transaction": {
    "TrnRqUID": "71916ed7-2158-42a7-9d69-a82aec452b64",
    "Key": "<valor fijo del código>",
    "User": "BBOGOTA",
    "TrnSign": "<valor fijo del código>"
  },
  "EngineRiskInfo": {
    "UserAgent": "Mozilla/5.0"
  },
  "SecretList": {
    "Secret": "<Secret guardado>"
  },
  "AuthInfo": {
    "AuthId": "<AuthId guardado>"
  },
  "RefInfo": [
    {
      "RefType": "1000000001",
      "RefId": "CC"
    },
    {
      "RefType": "00000000",
      "RefId": "DTL_FLD2"
    },
    {
      "RefType": "00000000",
      "RefId": "DTL_FLD3"
    },
    {
      "RefType": "192.0.2.10",
      "RefId": "IPADDR"
    },
    {
      "RefType": "3000000000",
      "RefId": "CELULAR"
    },
    {
      "RefType": "usuario@example.com",
      "RefId": "CORREO"
    }
  ]
}
```

**Respuesta**

| Caso | Qué lee | Evidencia |
|---|---|---|
| HTTP 201 | `Transaction.Code` y `Transaction.Desc` | [ChallengeRiskHttp.java · 79-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L79-L80), [Transaction.java · 18-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/dto/response/Transaction.java#L18-L21) |
| Cualquier otro HTTP | `MsgRsHdr.Status.StatusCode` y `MsgRsHdr.Status.StatusDesc` | [ChallengeRiskHttp.java · 81-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L81-L92), [MsgRsHdr.java · 14-17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/dto/response/MsgRsHdr.java#L14-L17), [Status.java · 14-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/dto/response/Status.java#L14-L19) |
| Se agota el tiempo de conexión o de lectura | Nada: usa el código `99` | [ChallengeRiskHttp.java · 97-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L97-L104) |
| Falla de red o respuesta que no es JSON | Nada: usa el código `99` | [ChallengeRiskHttp.java · 105-111](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L105-L111) |
| Respuesta vacía o sin esos objetos | Falla con HTTP 500 | [ChallengeRiskHttp.java · 81-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L81-L92), [ChallengeRiskIntegrationAdapter.java · 83-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L83-L84) |

El código decide la respuesta, sin importar el HTTP. La descripción solo va al log. [GenerateChallengeService.java · 52-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateChallengeService.java#L52-L57)

Un reto fallido no suma intentos: el servicio solo lee la tabla de intentos. [GenerateChallengeService.java · 60-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateChallengeService.java#L60-L73)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe la petición y pasa `data`, `idtoken` y las cabeceras al handler | [SecureTransactionController.java · 209-218](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L209-L218) |
| Handler | Valida la entrada, reúne los datos y arma el modelo del reto | [GenerateChallengeHandler.java · 32-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L32-L104) |
| Validador de cabecera | Compara `Application` con los valores permitidos | [HeaderValidator.java · 18-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L18-L38) |
| Servicio de usuario | Lee al usuario en la caché | [GetUserDataService.java · 20-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetUserDataService.java#L20-L34) |
| Servicio de datos volátiles | Lee los datos de la transacción | [GetVolatileDataService.java · 16-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetVolatileDataService.java#L16-L37) |
| Servicio de reto | Revisa el bloqueo, pide el reto y revisa el código | [GenerateChallengeService.java · 23-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GenerateChallengeService.java#L23-L74) |
| Adaptador del reto | Arma las cabeceras y toma el código de la respuesta | [ChallengeRiskIntegrationAdapter.java · 27-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ChallengeRiskIntegrationAdapter.java#L27-L106) |
| Mapper del reto | Arma el body | [ChallengeMapper.java · 22-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/ChallengeMapper.java#L22-L66) |
| Cliente de ATH | Hace el `POST` con el cliente Apache de la librería | [ChallengeRiskHttp.java · 41-144](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L41-L144) |
| Bancos | Relacionan el código corto con el número y el nombre | [Bank.java · 13-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/util/enums/Bank.java#L13-L52) |
| Manejadores de excepciones | Convierten cada error en su `stateCode` | [RequiredAuthFieldExceptionHandler.java · 28-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredAuthFieldExceptionHandler.java#L28-L39), [RequiredFieldExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/RequiredFieldExceptionHandler.java#L28-L38), [UserCacheOTPExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/UserCacheOTPExceptionHandler.java#L28-L38), [AuthorizeRetriesLockedExceptionHandler.java · 27-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/AuthorizeRetriesLockedExceptionHandler.java#L27-L40), [OtpGenerationExceptionHandler.java · 27-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/OtpGenerationExceptionHandler.java#L27-L38), [ChallengeGenerationExceptionHandler.java · 28-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/exception/ChallengeGenerationExceptionHandler.java#L28-L41) |
