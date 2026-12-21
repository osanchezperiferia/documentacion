---
title: Solicitar recuperación
summary: Inicia en Cognito la recuperación de la contraseña de un usuario que existe, y guarda la hora de la solicitud.
---
# Solicitar recuperación

Inicia la recuperación de la contraseña de un usuario que no recuerda la suya. Comprueba en Cognito que el usuario exista, guarda la hora de la solicitud en una tabla y llama a la operación `forgotPassword` de Cognito. No devuelve cuerpo. El cambio de contraseña se termina con [Confirmar recuperación](confirmar-recuperacion.md).

`POST /v1/security-layer/pass/forgotpassword`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `userName` | Texto | Sí | Nombre de usuario en Cognito, cifrado con RSA |
| `ipAddress` | Texto | Sí | Dirección IP de quien pide la recuperación |
| `userAgent` | Texto | Sí | Navegador o cliente de quien pide la recuperación |
| `isBlocked` | Booleano | No | Viaja a Cognito como metadato `IS_BLOCKED`. Por defecto `false` |
| `newPassword` | Texto | No | No se usa en esta ruta |

`RecoveryPassData` no tiene anotaciones de validación. Los tres campos obligatorios los exige el modelo de la recuperación, que responde 400 `"03"` si falta uno. [RecoveryPassData.java · 25-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/RecoveryPassData.java#L25-L30), [RecoveryPassModel.java · 31-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/RecoveryPassModel.java#L31-L39)

No recibe cabeceras propias. [PassController.java · 141](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L141)

**Entrada · lo que recibe**

```json
{
  "userName": "<cc1000000001 cifrado con RSA>",
  "ipAddress": "10.0.0.1",
  "userAgent": "Mozilla/5.0",
  "isBlocked": false
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Cognito inició la recuperación. Sin cuerpo |
| 400 | — | Falta el body. Responde Micronaut |
| 400 | `"01"` | `userName` no se descifra con RSA |
| 400 | `"03"` | Falta `userName`, `ipAddress` o `userAgent`. `message`: por ejemplo `ip address must be entered` |
| 412 | `"10"` | Cognito no tiene un usuario con ese nombre. `message`: `USER NOT FOUND` |
| 412 | `"07"` | Cognito responde `LimitExceededException`. `message`: `Limit attempts exceeded.` |
| 500 | — | Otro error de Cognito o de DynamoDB. Texto plano |

[ForgotPassHandler.java · 87-143](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ForgotPassHandler.java#L87-L143)

### Ejemplos

**Salida · lo que responde** cuando la recuperación se inicia: HTTP 200 sin cuerpo.

**Salida · lo que responde** cuando el usuario no existe:

```json
{
  "statusCode": "10",
  "message": "USER NOT FOUND"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Solicitud de recuperación de contraseña
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant T as Tabla de tiempo del código de recuperación
  participant A as Analítica
  C->>S: POST /pass/forgotpassword con el body
  S->>S: Descifra userName con RSA y arma el modelo
  S->>G: listUsers filtrando por username
  G-->>S: Lista de usuarios
  S->>T: Borra la solicitud anterior, si existe
  S->>T: Guarda la hora de la solicitud
  S->>G: forgotPassword con el usuario
  S->>A: Publica el evento de recuperación
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El controlador recibe el body y llama al handler. [PassController.java · 141-152](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L141-L152)
2. Si `userName` llega, lo descifra con RSA; después arma el modelo, que exige usuario, IP y agente. [ForgotPassHandler.java · 87-93](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ForgotPassHandler.java#L87-L93)
3. Busca en Cognito un usuario con ese `username`. Ver [Llamada a Cognito](#llamada-a-cognito). [ForgotPassHandler.java · 126-129](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ForgotPassHandler.java#L126-L129)
4. Si la lista llega vacía, publica el evento de fallo y responde 412 `"10"`. [ForgotPassHandler.java · 130-142](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ForgotPassHandler.java#L130-L142)
5. Si ya hay una fila para el usuario en la tabla de tiempo del código de recuperación, la borra. La clave es el usuario en SHA-256. [ForgotPassService.java · 56-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ForgotPassService.java#L56-L60)
6. Guarda una fila nueva con la hora actual en `startDateOtp`. [ForgotPassService.java · 61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ForgotPassService.java#L61), [ChangePassOtpTimeRepositoryDynamodb.java · 36-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/ChangePassOtpTimeRepositoryDynamodb.java#L36-L44)
7. Pide a Cognito iniciar la recuperación. Si responde `LimitExceededException`, publica el evento de fallo y responde 412 `"07"`. [ForgotPassHandler.java · 108-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ForgotPassHandler.java#L108-L123)
8. Publica el evento de recuperación exitoso. Ver [Publicación de evento de analítica](#publicación-de-evento-de-analítica). [ForgotPassHandler.java · 102-105](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ForgotPassHandler.java#L102-L105)
9. Responde 200 sin cuerpo. [PassController.java · 141-152](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L141-L152)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al solicitar la recuperación
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿userName se descifra?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿Llegan usuario, IP y agente?"}
  D -->|No| R03["HTTP 400, 03"]
  D -->|Sí| E{"¿Cognito tiene el usuario?"}
  E -->|No| R10["HTTP 412, 10"]
  E -->|Sí| F["Guarda la hora de la solicitud"]
  F --> G{"¿Cómo responde forgotPassword?"}
  G -->|"Límite de Cognito"| R07["HTTP 412, 07"]
  G -->|"Otro error"| R500["HTTP 500, texto plano"]
  G -->|Acepta| R200["HTTP 200"]
```

La hora de la solicitud se guarda antes de llamar a Cognito y queda guardada aunque Cognito falle. Ningún endpoint lee hoy esa hora: el método que la revisaría en [Confirmar recuperación](confirmar-recuperacion.md) no se llama. [ConfirmForgotPassService.java · 76-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ConfirmForgotPassService.java#L76-L100)

### Llamada a Cognito

Usa el SDK de AWS (`CognitoIdentityProviderClient`), no una URL. [CognitoConfiguration.java · 20-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/cognito/CognitoConfiguration.java#L20-L26)

| Operación | Parámetros | Qué lee | Si Cognito la rechaza |
|---|---|---|---|
| `listUsers` | `userPoolId` de `aws.cognito.user-pool-id` y `filter` `username = "<usuario>"` | Si la lista trae algún usuario | Error interno, 500 |
| `forgotPassword` | `clientId` de `aws.cognito.client-id`, `username`, `secretHash` y `clientMetadata` con `IS_BLOCKED` | Nada | `LimitExceededException` → 412 `"07"`; otro error → 500 |

`secretHash` es el HMAC del usuario con `aws.cognito.client-id` y `aws.cognito.client-secret`. `IS_BLOCKED` es `isBlocked` como texto, o `false` si no llega. [UserValidateExistsDaoCognito.java · 44-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L44-L52), [PassRepositoryCognito.java · 103-120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/PassRepositoryCognito.java#L103-L120)

### Publicación de evento de analítica

Usa la librería interna `dale-portal-lib-analytics-queuer`, como [Iniciar sesión](../login/login.md#publicación-de-evento-de-analítica). El evento es `FORGOT_PASSWORD` (código `300004`). Lleva `result` en `true` al terminar, o en `false` con el `statusCode` y el error si el usuario no existe o Cognito pone el límite. Los datos de auditoría salen del body. [PasswordAnalyticEventFactory.java · 77-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/PasswordAnalyticEventFactory.java#L77-L98), [application.yml · 70-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L70-L72)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `PassController.forgotPassword` | Recibe `POST /pass/forgotpassword` | [PassController.java · 134-153](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L134-L153) |
| `RecoveryPassData` | Body de la petición | [RecoveryPassData.java · 25-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/RecoveryPassData.java#L25-L30) |
| `RecoveryPassModel` | Modelo de la recuperación; exige usuario, IP y agente | [RecoveryPassModel.java · 31-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/RecoveryPassModel.java#L31-L39) |
| `ForgotPassHandler` | Orquesta la solicitud | [ForgotPassHandler.java · 87-143](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ForgotPassHandler.java#L87-L143) |
| `UserValidateExistsService` | Pregunta a Cognito si el usuario existe | [UserValidateExistsService.java · 47-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L47-L59) |
| `ForgotPassService` | Guarda la hora de la solicitud y llama a Cognito | [ForgotPassService.java · 56-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ForgotPassService.java#L56-L62) |
| `PassRepositoryCognito` | Llama a `forgotPassword` | [PassRepositoryCognito.java · 103-120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/PassRepositoryCognito.java#L103-L120) |
| Tabla `dale-portal_change_pass_otp_time` | Hora de la última solicitud por usuario. Ver [Datos](../../arquitectura/datos.md) | [ChangePassOtpTimeDynamodbTable.java · 18-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/ChangePassOtpTimeDynamodbTable.java#L18-L30) |
