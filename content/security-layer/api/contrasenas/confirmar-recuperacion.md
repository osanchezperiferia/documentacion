---
title: Confirmar recuperación
summary: Pone la contraseña nueva de un usuario en Cognito como administrador, después de validarla, y avisa por correo.
---
# Confirmar recuperación

Termina la recuperación de la contraseña. Valida la contraseña nueva contra el diccionario y los datos personales del usuario, y la fija en Cognito con la operación administrativa `adminSetUserPassword`. Después borra los intentos fallidos, marca la contraseña como vigente y deja un correo de aviso en la cola de notificaciones. No devuelve cuerpo.

La petición no lleva código de verificación: el código no recibe ni revisa ninguno. [RecoveryPassData.java · 25-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/RecoveryPassData.java#L25-L30), [PassRepositoryCognito.java · 130-138](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/PassRepositoryCognito.java#L130-L138)

`POST /v1/security-layer/pass/confirmforgotpassword`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `userName` | Texto | Sí | Nombre de usuario en Cognito, cifrado con RSA |
| `newPassword` | Texto | Sí | Contraseña nueva, cifrada con RSA |
| `ipAddress` | Texto | Sí | Dirección IP de quien confirma |
| `userAgent` | Texto | Sí | Navegador o cliente de quien confirma |
| `isBlocked` | Booleano | No | No se usa en esta ruta |

El body no lleva `@Valid` y `RecoveryPassData` no tiene validaciones. Los dos campos cifrados se descifran solo si llegan los dos. El modelo de la recuperación exige usuario, IP y agente con 400 `"03"`. [PassController.java · 177](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L177), [ConfirmForgotPassHandler.java · 139-147](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ConfirmForgotPassHandler.java#L139-L147), [RecoveryPassModel.java · 31-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/RecoveryPassModel.java#L31-L39)

**Entrada · lo que recibe**

```json
{
  "userName": "<cc1000000001 cifrado con RSA>",
  "newPassword": "<contraseña nueva cifrada con RSA>",
  "ipAddress": "10.0.0.1",
  "userAgent": "Mozilla/5.0"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | La contraseña se cambió. Sin cuerpo |
| 400 | — | Falta el body. Responde Micronaut |
| 400 | `"01"` | `userName` o `newPassword` no se descifran con RSA |
| 400 | `"03"` | Falta `userName`, `ipAddress` o `userAgent`. `message`: por ejemplo `username must be entered` |
| 400 | `"06"` | Cognito responde `NotAuthorizedException` al buscar el usuario. `message`: `INVALID TOKEN` |
| 412 | `"10"` | El usuario no existe en Cognito. `message`: `USER NOT FOUND` |
| 412 | `"02"` | La contraseña nueva está en el diccionario. `message`: `INVALID PASSWORD` |
| 412 | `"11"` | La contraseña nueva contiene datos personales. `message`: `Contain Personal Info` |
| 412 | `"07"` | Cognito responde `LimitExceededException`. `message`: `Limit attempts exceeded.` |
| 412 | `"09"` | Cognito responde `CodeMismatchException`. `message`: `Invalid verification code` |
| 412 | `"10"` | Cognito responde `ExpiredCodeException`. `message`: `Expired code` |
| 500 | — | Cognito rechaza la contraseña por otra razón, falta `newPassword`, o falla DynamoDB. Texto plano |

Cuando Cognito rechaza la contraseña por otra razón, por ejemplo su estructura, el código la convierte en `PasswordException` con el estado `"12"`. Esa excepción no tiene manejador y responde 500. [ConfirmForgotPassService.java · 76-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ConfirmForgotPassService.java#L76-L90)

### Ejemplos

**Salida · lo que responde** cuando la contraseña se cambia: HTTP 200 sin cuerpo.

**Salida · lo que responde** cuando la contraseña nueva tiene datos personales:

```json
{
  "statusCode": "11",
  "message": "Contain Personal Info"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Confirmación de la recuperación de contraseña
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant P as Tabla de contraseñas prohibidas
  participant I as Tabla de intentos de cambio
  participant L as Tabla de acceso
  participant F as Tabla de intentos de inicio de sesión
  participant Q as Cola de notificaciones
  participant A as Analítica
  C->>S: POST /pass/confirmforgotpassword con el body
  S->>S: Descifra userName y newPassword con RSA
  S->>G: adminGetUser con el usuario
  G-->>S: Nombre, documento, correo y celular
  S->>P: Busca la contraseña nueva en el diccionario
  S->>S: Revisa datos personales
  S->>G: adminSetUserPassword permanente
  S->>I: Borra los intentos de cambio
  S->>L: Marca la contraseña como vigente
  S->>F: Borra los intentos fallidos de login
  S->>Q: Envía el correo de aviso
  S->>A: Publica el evento de confirmación
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El controlador recibe el body y llama al handler. [PassController.java · 177-189](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L177-L189)
2. Si llegan `userName` y `newPassword`, los descifra con RSA; después arma el modelo. [ConfirmForgotPassHandler.java · 139-147](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ConfirmForgotPassHandler.java#L139-L147)
3. Pide a Cognito el usuario con `adminGetUser`. [ConfirmForgotPassHandler.java · 148](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ConfirmForgotPassHandler.java#L148)
4. Cognito devuelve sus atributos; si no existe, responde 412 `"10"`. [CognitoRepository.java · 201-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L201-L221)
5. Busca la contraseña nueva en la tabla de contraseñas prohibidas; si está, responde 412 `"02"`. [ConfirmForgotPassHandler.java · 162-177](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ConfirmForgotPassHandler.java#L162-L177), [PasswordService.java · 68-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/PasswordService.java#L68-L90)
6. Revisa que no contenga nombre, apellido, correo, documento ni celular; si los tiene, responde 412 `"11"`. [PasswordService.java · 122-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/PasswordService.java#L122-L164)
7. Fija la contraseña en Cognito como permanente. Ver [Llamada a Cognito](#llamada-a-cognito). [ConfirmForgotPassService.java · 76-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ConfirmForgotPassService.java#L76-L79)
8. Borra la fila de intentos de cambio de contraseña del usuario. [ConfirmForgotPassService.java · 80-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ConfirmForgotPassService.java#L80-L81)
9. Guarda en la tabla de acceso `inactive` y `pwExpired` en `N`, y la fecha en `pwUpdateDate`. [ConfirmForgotPassStoreService.java · 49-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ConfirmForgotPassStoreService.java#L49-L56)
10. Borra la fila de intentos fallidos de login, de forma asíncrona. [ConfirmForgotPassHandler.java · 189-191](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ConfirmForgotPassHandler.java#L189-L191)
11. Envía el correo de aviso a la cola de notificaciones. Ver [Mensaje a la cola de notificaciones](#mensaje-a-la-cola-de-notificaciones). [ConfirmForgotPassHandler.java · 194-196](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ConfirmForgotPassHandler.java#L194-L196)
12. Publica el evento de confirmación exitoso. [ConfirmForgotPassHandler.java · 199-202](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ConfirmForgotPassHandler.java#L199-L202)
13. Responde 200 sin cuerpo. [PassController.java · 177-189](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L177-L189)

El handler arma el mensaje para el servicio SDS, pero la llamada está comentada. [ConfirmForgotPassHandler.java · 179-181](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ConfirmForgotPassHandler.java#L179-L181)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al confirmar la recuperación
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se descifran usuario y contraseña?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿Llegan usuario, IP y agente?"}
  D -->|No| R03["HTTP 400, 03"]
  D -->|Sí| E{"¿Cognito encuentra el usuario?"}
  E -->|No| R10["HTTP 412, 10 o 400, 06"]
  E -->|Sí| F{"¿La nueva pasa diccionario y datos personales?"}
  F -->|No| R412["HTTP 412, 02 u 11"]
  F -->|Sí| G{"¿Cómo responde adminSetUserPassword?"}
  G -->|"Código o límite"| R412B["HTTP 412, 07, 09 o 10"]
  G -->|"Otro rechazo"| R500["HTTP 500, texto plano"]
  G -->|Acepta| H["Borra intentos, marca la contraseña, avisa y publica"]
  H --> R200["HTTP 200"]
```

Si el envío a la cola falla, el error queda en el log y la respuesta sigue siendo 200. [EnqueueNotificationService.java · 33-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/notification/EnqueueNotificationService.java#L33-L45)

### Llamada a Cognito

Usa el SDK de AWS (`CognitoIdentityProviderClient`), no una URL. [CognitoConfiguration.java · 20-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/cognito/CognitoConfiguration.java#L20-L26)

| Operación | Parámetros | Qué lee | Si Cognito la rechaza |
|---|---|---|---|
| `adminGetUser` | `userPoolId` de `aws.cognito.user-pool-id` y `userName` descifrado | Nombre, apellido, documento, correo y celular | `UserNotFoundException` → 412 `"10"`; `NotAuthorizedException` → 400 `"06"` |
| `adminSetUserPassword` | `userPoolId`, `username`, `password` descifrada y `permanent` en `true` | Nada | `CodeMismatchException` → 412 `"09"`; `ExpiredCodeException` → 412 `"10"`; `LimitExceededException` → 412 `"07"`; otro → 500 |

[CognitoRepository.java · 201-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L201-L221), [PassRepositoryCognito.java · 130-138](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/PassRepositoryCognito.java#L130-L138), [ConfirmForgotPassService.java · 82-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ConfirmForgotPassService.java#L82-L90)

### Mensaje a la cola de notificaciones

Envía el mismo correo que [Cambiar contraseña](cambiar.md#mensaje-a-la-cola-de-notificaciones), con la misma `NotificationFactory` y la plantilla de cambio de contraseña. La cola es el valor de `aws.sqs.notification-queue`, que `application.yml` fija en `dale-link-sqs-notification`. [ConfirmForgotPassHandler.java · 194-196](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ConfirmForgotPassHandler.java#L194-L196), [NotificationFactory.java · 51-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/NotificationFactory.java#L51-L77), [application.yml · 44-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L44-L45)

**Estructura · lo que envía**

```json
{
  "notificationType": "EMAIL",
  "recipients": [
    "ana.prueba@example.test"
  ],
  "parameters": {
    "#dale-phone": "<notification.dale.phone>",
    "#dale-email": "<notification.dale.email>",
    "#company-name": "Ana Prueba",
    "#url-to-redirect": "<notification.dale.urlRedirect>"
  },
  "template": "<plantilla de cambio de contraseña>",
  "externalTemplateCode": "<código de la plantilla>",
  "subject": "SUBJECT",
  "resend": false,
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "numberPhone": "+573000000000",
  "email": "ana.prueba@example.test",
  "typeNotif": "refActualziacionPassGou"
}
```

### Publicación de evento de analítica

Usa la librería interna `dale-portal-lib-analytics-queuer`, como [Iniciar sesión](../login/login.md#publicación-de-evento-de-analítica). El evento es `CONFIRM_FORGOT_PASSWORD` (código `300005`). Lleva `result` en `true` al terminar, o en `false` si la contraseña está en el diccionario o tiene datos personales. Los datos de auditoría salen del body. [PasswordAnalyticEventFactory.java · 101-122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/PasswordAnalyticEventFactory.java#L101-L122), [application.yml · 73-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L73-L75)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `PassController.confirmForgotPassword` | Recibe `POST /pass/confirmforgotpassword` | [PassController.java · 174-190](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L174-L190) |
| `RecoveryPassData` | Body de la petición | [RecoveryPassData.java · 25-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/RecoveryPassData.java#L25-L30) |
| `ConfirmForgotPassHandler` | Orquesta la confirmación | [ConfirmForgotPassHandler.java · 139-203](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ConfirmForgotPassHandler.java#L139-L203) |
| `PasswordService` | Revisa diccionario y datos personales | [PasswordService.java · 60-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/PasswordService.java#L60-L164) |
| `ConfirmForgotPassService` | Fija la contraseña en Cognito y borra los intentos de cambio | [ConfirmForgotPassService.java · 76-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ConfirmForgotPassService.java#L76-L90) |
| `ConfirmForgotPassStoreService` | Marca la contraseña como vigente | [ConfirmForgotPassStoreService.java · 49-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ConfirmForgotPassStoreService.java#L49-L56) |
| `UserLoginFailService.deleteFails` | Borra los intentos fallidos de login | [UserLoginFailService.java · 227-230](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserLoginFailService.java#L227-L230) |
| `NotificationFactory` y `NotificationProducerPort` | Arman y envían el correo | [NotificationFactory.java · 51-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/NotificationFactory.java#L51-L77), [NotificationProducerPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/NotificationProducerPort.java#L18-L23) |
| Tablas | Contraseñas prohibidas, intentos de cambio, acceso e intentos de inicio de sesión. Ver [Datos](../../arquitectura/datos.md) | [PasswordDynamodbDao.java · 37-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/PasswordDynamodbDao.java#L37-L46), [ChangePassRepositoryDynamodb.java · 76-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/ChangePassRepositoryDynamodb.java#L76-L83), [LoginStoreDynamodbTable.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/LoginStoreDynamodbTable.java#L24-L25), [LoginFailDynamoRepository.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/LoginFailDynamoRepository.java#L25) |
