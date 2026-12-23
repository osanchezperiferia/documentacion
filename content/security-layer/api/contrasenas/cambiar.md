---
title: Cambiar contraseña
summary: Cambia la contraseña de un usuario con sesión que conoce la anterior, con control de intentos fallidos y aviso por correo.
---
# Cambiar contraseña

Cambia la contraseña de un usuario que tiene sesión abierta y conoce la anterior. Primero avisa del cambio al servicio de contraseñas SDS y valida la contraseña nueva contra el diccionario y los datos personales. Después pide el cambio a Cognito, contando los intentos fallidos. Si todo sale bien, marca la contraseña como vigente y deja un correo de aviso en la cola de notificaciones.

`POST /v1/security-layer/pass/change`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `Authorization` | Texto | Sí | `Bearer` seguido de un espacio y el token de acceso cifrado con AES |
| `idtoken` | Texto | Sí | El token de identidad cifrado. Con él se lee de la caché la sesión del usuario |

Las dos son `@Header` sin `@Nullable`: si falta una, Micronaut responde HTTP 400. [PassController.java · 101-104](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L101-L104)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `previousPass` | Texto | Sí | Contraseña actual, cifrada con RSA |
| `proposedPass` | Texto | Sí | Contraseña nueva, cifrada con RSA |
| `userId` | Texto | Sí | Nombre de usuario en Cognito, cifrado con RSA |

`ChangePassData` no tiene anotaciones de validación, aunque el body lleva `@Valid`. Los tres campos se descifran solo si llegan los tres; si falta uno, el modelo del cambio lo rechaza con 400 `"03"`. [ChangePassData.java · 19-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/ChangePassData.java#L19-L29), [ChangePassHandler.java · 157-167](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ChangePassHandler.java#L157-L167), [ChangePassModel.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/ChangePassModel.java#L30-L38)

**Entrada · lo que recibe**

```json
{
  "previousPass": "<contraseña actual cifrada con RSA>",
  "proposedPass": "<contraseña nueva cifrada con RSA>",
  "userId": "<cc1000000001 cifrado con RSA>"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | La contraseña se cambió. Sin cuerpo |
| 400 | — | Falta `Authorization`, `idtoken` o el body. Responde Micronaut |
| 400 | `"01"` | El token de acceso no se descifra con AES, o un campo no se descifra con RSA |
| 400 | `"03"` | Falta `previousPass`, `proposedPass` o `userId`. `message`: por ejemplo `User ID must be entered` |
| 400 | `"06"` | Cognito responde `NotAuthorizedException` al buscar el usuario. `message`: `INVALID TOKEN` |
| 412 | `"10"` | El usuario no existe en Cognito. `message`: `USER NOT FOUND` |
| 412 | `"02"` | La contraseña nueva está en el diccionario. `message`: `INVALID PASSWORD` |
| 412 | `"11"` | La contraseña nueva contiene el nombre, el apellido, el correo, el documento o el celular. `message`: `Contain Personal Info` |
| 412 | `"13"` | La contraseña nueva es igual a la anterior. `message`: `New password cannot be the same as the old password.` |
| 412 | `"07"` | Cognito responde `LimitExceededException`. `message`: `Limit attempts exceeded.` |
| 412 | `"14"` | Cognito rechazó la contraseña actual y el intento no bloquea. `message`: `INCORRECT PASSWORD` |
| 423 | `"15"` | Hay un bloqueo vigente por intentos fallidos, de antes o por este intento. `message`: `USER BLOCKADE FOR FAILED ATTEMPTS`, con `timeRemaining` |
| 423 | `"16"` | Pasó el bloqueo doble y debe recuperar la contraseña. `message`: `FORGOT PASSWORD` |
| 500 | — | `idtoken` no se descifra, o su carga no es JSON. Responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del endpoint |
| 500 | — | `Authorization` sin segunda parte, sin sesión en la caché, error del servicio SDS, token de acceso vencido en Cognito u otro error sin manejador. Texto plano |
| 500 | — | La segunda parte del `idtoken` trae `-` o `_`, y la librería de Redis no puede decodificarla. Texto plano. La contraseña no cambia. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |

Tres casos merecen detalle. El token de acceso vencido sale como `PasswordException`, que no tiene manejador, y responde 500 aunque su estado es `"05"`. El error del servicio SDS sale como `SingUpSdsException`, que tampoco tiene manejador. Si el usuario no está en la caché, el handler falla al leer su IP. [ChangePassAttemptsService.java · 97-101](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L97-L101), [ChangePassSDSService.java · 27-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ChangePassSDSService.java#L27-L43), [ChangePassHandler.java · 205-211](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ChangePassHandler.java#L205-L211)

### Ejemplos

**Salida · lo que responde** cuando la contraseña se cambia: HTTP 200 sin cuerpo. [PassController.java · 101-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L101-L117)

**Salida · lo que responde** cuando queda bloqueado:

```json
{
  "statusCode": "15",
  "message": "USER BLOCKADE FOR FAILED ATTEMPTS",
  "timeRemaining": "600000"
}
```

**Salida · lo que responde** cuando la contraseña actual es incorrecta:

```json
{
  "statusCode": "14",
  "message": "INCORRECT PASSWORD"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Cambio de contraseña
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant K as Caché Redis
  participant X as Servicio SDS
  participant P as Tablas de contraseñas
  participant I as Tabla de intentos
  participant L as Tabla de acceso
  participant Q as Cola de notificaciones
  participant A as Analítica
  C->>S: POST /pass/change con cabeceras y body
  S->>S: Descifra el token con AES y los tres campos con RSA
  S->>G: adminGetUser con userId
  G-->>S: Nombre, documento, correo y celular
  S->>K: Lee la sesión con el idtoken
  K-->>S: IP, agente y sessionId
  S->>X: POST con documento, sesión y contraseñas cifradas
  X-->>S: Respuesta con MsgRsHdr
  S->>P: Busca la contraseña nueva en el diccionario
  S->>S: Revisa datos personales e igualdad con la anterior
  S->>I: Lee los intentos del usuario
  S->>G: changePassword con el token y las dos contraseñas
  S->>I: Guarda el intento fallido, si lo hubo
  S->>L: Marca la contraseña como vigente
  S->>Q: Envía el correo de aviso
  S->>A: Publica el evento de cambio de contraseña
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El controlador recibe las dos cabeceras y el body, y llama al handler. [PassController.java · 101-116](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L101-L116)
2. El handler toma la segunda parte de `Authorization` y la descifra con AES; descifra los tres campos con RSA y arma el modelo del cambio. [ChangePassHandler.java · 151-167](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ChangePassHandler.java#L151-L167)
3. Pide a Cognito el usuario con `adminGetUser`. Ver [Llamada a Cognito](#llamada-a-cognito). [ChangePassHandler.java · 168](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ChangePassHandler.java#L168)
4. Cognito devuelve sus atributos; si no existe, responde 412 `"10"`. [CognitoRepository.java · 201-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L201-L221)
5. Lee de la caché la sesión del usuario con el `idtoken` cifrado. [ChangePassHandler.java · 185-186](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ChangePassHandler.java#L185-L186), [ChangePassHandler.java · 237-240](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ChangePassHandler.java#L237-L240)
6. La librería de caché devuelve la IP, el agente y el `sessionId`. Si el `idtoken` no se pudiera descifrar, la petición no llega aquí: el [filtro de sesión](../index.md#filtro-de-sesión) ya respondió HTTP 500. [UserCacheLibrary.java · 36-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L36-L44)
7. Envía al servicio SDS el documento, los datos de la sesión y las dos contraseñas aún cifradas. Ver [Llamada al servicio SDS](#llamada-al-servicio-sds). [ChangePassHandler.java · 205-215](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ChangePassHandler.java#L205-L215)
8. Si la respuesta trae un `statusCode`, el cambio se detiene con 500. [ChangePassSDSService.java · 27-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ChangePassSDSService.java#L27-L51)
9. Busca la contraseña nueva en la tabla de contraseñas prohibidas; si está, responde 412 `"02"`. [PasswordService.java · 68-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/PasswordService.java#L68-L90)
10. Revisa que no contenga datos personales (412 `"11"`) y que no sea igual a la anterior (412 `"13"`). [PasswordService.java · 122-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/PasswordService.java#L122-L164), [ChangePassService.java · 38-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ChangePassService.java#L38-L44)
11. Lee la fila de intentos del usuario, con su nombre en SHA-256. [ChangePassAttemptsService.java · 67-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L67-L71)
12. Si no hay bloqueo vigente, pide el cambio a Cognito. [ChangePassAttemptsService.java · 78-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L78-L91)
13. Si Cognito rechazó la contraseña actual, suma el intento y guarda la fila; responde 412 o 423. Ver [Bloqueo por intentos fallidos](#bloqueo-por-intentos-fallidos). [ChangePassAttemptsService.java · 134-157](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L134-L157)
14. Guarda en la fila de la tabla de acceso `inactive` y `pwExpired` en `N`, y la fecha del cambio en `pwUpdateDate`. [ChangePasswordStoreService.java · 49-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ChangePasswordStoreService.java#L49-L56)
15. Envía el correo de aviso a la cola de notificaciones. Ver [Mensaje a la cola de notificaciones](#mensaje-a-la-cola-de-notificaciones). [ChangePassHandler.java · 228-230](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ChangePassHandler.java#L228-L230)
16. Publica el evento de cambio de contraseña exitoso. Ver [Publicación de evento de analítica](#publicación-de-evento-de-analítica). [ChangePassHandler.java · 232-234](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ChangePassHandler.java#L232-L234)
17. Responde 200 sin cuerpo. [PassController.java · 101-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L101-L117)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al cambiar la contraseña
  A["Llega la petición"] --> B{"¿Trae las cabeceras y el body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| FS{"¿idtoken se descifra?"}
  FS -->|No| R500F["HTTP 500 del filtro de sesión"]
  FS -->|Sí| C{"¿Se descifran el token de acceso y los campos?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿Llegan los tres campos?"}
  D -->|No| R03["HTTP 400, 03"]
  D -->|Sí| E{"¿Cognito encuentra el usuario?"}
  E -->|No| R10["HTTP 412, 10 o 400, 06"]
  E -->|Sí| F{"¿Hay sesión en la caché?"}
  F -->|"No hay sesión, o no puede decodificar idtoken"| R500A["HTTP 500, texto plano"]
  F -->|Sí| G{"¿SDS responde sin statusCode?"}
  G -->|No| R500B["HTTP 500, texto plano"]
  G -->|Sí| H{"¿La nueva pasa diccionario, datos personales e igualdad?"}
  H -->|No| R412["HTTP 412, 02, 11 o 13"]
  H -->|Sí| I{"¿Hay bloqueo vigente?"}
  I -->|Sí| R423["HTTP 423, 15 o 16"]
  I -->|No| J{"¿Cómo responde Cognito?"}
  J -->|"Contraseña incorrecta"| K{"¿El intento bloquea?"}
  K -->|Sí| R423B["HTTP 423, 15"]
  K -->|No| R14["HTTP 412, 14"]
  J -->|"Token vencido"| R500C["HTTP 500, texto plano"]
  J -->|"Límite de Cognito"| R07["HTTP 412, 07"]
  J -->|Acepta| L["Marca la contraseña, avisa y publica"]
  L --> R200["HTTP 200"]
```

El aviso al servicio SDS ocurre antes de validar la contraseña nueva y antes de Cognito, y no se deshace si un paso posterior falla. Si el envío a la cola falla, el error queda en el log y la respuesta sigue siendo 200. [EnqueueNotificationService.java · 33-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/notification/EnqueueNotificationService.java#L33-L45)

### Bloqueo por intentos fallidos

Ficha en el diccionario de datos: [Tabla de intentos de cambio de contraseña](../../arquitectura/datos.md#tabla-de-intentos-de-cambio-de-contraseña).

Los intentos se guardan en la tabla de intentos de cambio, con el usuario en SHA-256 como clave. Las reglas salen de `changePassAttempts.maximumTries`, `changePassAttempts.minutesBlockade` y `changePassAttempts.minutesDoubleBlockade`. [ChangePassAttemptsParameter.java · 19-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/parameter/ChangePassAttemptsParameter.java#L19-L28)

- **Cuándo llama a Cognito:** solo si no hay bloqueo vigente y los intentos no superan el máximo. [ChangePassAttemptsService.java · 78-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L78-L86)
- **Primer fallo:** crea la fila con un intento y responde 412 `"14"`. [ChangePassAttemptsService.java · 154-156](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L154-L156)
- **Fallos intermedios:** guarda la fila y responde 412 `"14"`. [ChangePassAttemptsService.java · 150-153](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L150-L153)
- **Al llegar al máximo:** bloquea por `minutesBlockade` minutos y responde 423 `"15"`. [ChangePassAttemptsService.java · 121-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L121-L125), [ChangePassAttemptsService.java · 145-149](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L145-L149)
- **Al pasarlo:** bloquea por `minutesDoubleBlockade` minutos y responde 423 `"15"`. Cuando ese bloqueo vence, marca que debe recuperar la contraseña y responde 423 `"16"`. [ChangePassAttemptsService.java · 112-118](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L112-L118), [ChangePassAttemptsService.java · 134-144](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L134-L144)
- **Éxito:** no borra la fila de intentos. [ChangePassAttemptsService.java · 67-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L67-L76)

### Llamada a Cognito

Usa el SDK de AWS (`CognitoIdentityProviderClient`), no una URL. [CognitoConfiguration.java · 20-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/cognito/CognitoConfiguration.java#L20-L26)

| Operación | Parámetros | Qué lee | Si Cognito la rechaza |
|---|---|---|---|
| `adminGetUser` | `userPoolId` de `aws.cognito.user-pool-id` y `userId` descifrado | Nombre, apellido, documento, correo y celular | `UserNotFoundException` → 412 `"10"`; `NotAuthorizedException` → 400 `"06"` |
| `changePassword` | `accessToken` descifrado, `previousPassword` y `proposedPassword` descifradas | Nada | Ver la fila siguiente |

`changePassword` traduce sus errores así. `NotAuthorizedException` con el texto de token vencido da el estado `"05"`, que termina en 500. Con el texto de usuario o contraseña incorrectos da `"06"`, que cuenta como intento fallido. `LimitExceededException` da 412 `"07"`. Con cualquier otro texto de `NotAuthorizedException`, el método da el cambio por hecho. [PassRepositoryCognito.java · 75-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/PassRepositoryCognito.java#L75-L94)

### Llamada al servicio SDS

- **Método y URL:** `POST` a la URL que arman las propiedades `api.host.portal` y `api.changesds.uri`, con el cliente declarativo de Micronaut. [ChangePassSdsApi.java · 10-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/api/ChangePassSdsApi.java#L10-L13)
- **Tiempo de espera:** el de `security.integration.timeout.seconds` o, si no está, 29 segundos. [IntegrationTimeoutProperties.java · 19-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L19-L30)

| Cabecera | Origen |
|---|---|
| `Content-Type` | `application/json`, que pone Micronaut por el body |

**Estructura · lo que envía**

```json
{
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "ipAddress": "10.0.0.1",
  "userAgent": "Mozilla/5.0",
  "sessionId": "sesion-0001",
  "Pass": "<contraseña actual cifrada con RSA>",
  "newPass": "<contraseña nueva cifrada con RSA>"
}
```

El documento sale de Cognito; la IP, el agente y el `sessionId`, de la caché; las contraseñas, del body sin descifrar. [ChangePassHandler.java · 205-214](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ChangePassHandler.java#L205-L214), [ChangePassSDSModel.java · 18-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/ChangePassSDSModel.java#L18-L26)

- **Qué lee de la respuesta:** `MsgRsHdr`. Si viene vacío, sigue. Si trae `Status.StatusCode`, detiene el cambio con ese código, que termina en 500. Un error de conexión también termina en 500. [ChangePassSDSService.java · 27-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ChangePassSDSService.java#L27-L51)

### Mensaje a la cola de notificaciones

La cola es el valor de `aws.sqs.notification-queue`, que `application.yml` fija en `dale-link-sqs-notification`. [NotificationProducerPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/NotificationProducerPort.java#L18-L23), [application.yml · 44-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L44-L45)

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

| Campo | Origen |
|---|---|
| `notificationType`, `subject`, `resend`, `typeNotif` | Fijos en `NotificationFactory` |
| `recipients`, `email`, `typeDocument`, `numberDocument`, `numberPhone` | Atributos de Cognito |
| `parameters` | Propiedades `notification.dale.*` y el nombre y apellido del usuario |
| `template`, `externalTemplateCode` | Parámetros del correo de cambio de contraseña |
| `userId`, `ipAddress`, `carbonCopyRecipients`, `body` | Van en `null` |

[NotificationFactory.java · 51-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/NotificationFactory.java#L51-L77)

### Publicación de evento de analítica

Usa la librería interna `dale-portal-lib-analytics-queuer`, como [Iniciar sesión](../login/login.md#publicación-de-evento-de-analítica). El evento es `CHANGE_PASSWORD` (código `300003`). Lleva `result` en `true` al terminar, o en `false` si la contraseña nueva está en el diccionario o tiene datos personales. Los datos de auditoría salen de la caché. [PasswordAnalyticEventFactory.java · 48-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/PasswordAnalyticEventFactory.java#L48-L74), [PasswordService.java · 68-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/PasswordService.java#L68-L90), [application.yml · 67-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L67-L69)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `PassController.changePass` | Recibe `POST /pass/change` | [PassController.java · 98-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/PassController.java#L98-L117) |
| `ChangePassData` | Body de la petición | [ChangePassData.java · 19-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/ChangePassData.java#L19-L29) |
| `ChangePassHandler` | Orquesta el cambio | [ChangePassHandler.java · 151-241](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/ChangePassHandler.java#L151-L241) |
| `ChangePassModel` | Modelo del cambio; exige los tres campos y el token | [ChangePassModel.java · 30-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/ChangePassModel.java#L30-L43) |
| `ChangePassSDSService` | Envía el cambio al servicio SDS y revisa su respuesta | [ChangePassSDSService.java · 27-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ChangePassSDSService.java#L27-L60) |
| `PasswordService` | Revisa diccionario y datos personales | [PasswordService.java · 60-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/PasswordService.java#L60-L164) |
| `ChangePassService` | Rechaza la nueva igual a la anterior y llama al control de intentos | [ChangePassService.java · 38-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ChangePassService.java#L38-L44) |
| `ChangePassAttemptsService` | Cuenta los intentos, bloquea y llama a Cognito | [ChangePassAttemptsService.java · 67-162](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/password/ChangePassAttemptsService.java#L67-L162) |
| `PassRepositoryCognito` | Llama a `changePassword` y traduce sus errores | [PassRepositoryCognito.java · 75-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/PassRepositoryCognito.java#L75-L94) |
| `ChangePasswordStoreService` | Marca la contraseña como vigente en la tabla de acceso | [ChangePasswordStoreService.java · 49-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ChangePasswordStoreService.java#L49-L56) |
| `NotificationFactory` y `NotificationProducerPort` | Arman y envían el correo de aviso | [NotificationFactory.java · 51-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/NotificationFactory.java#L51-L77), [NotificationProducerPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/NotificationProducerPort.java#L18-L23) |
| Manejadores | 412 para credenciales, diccionario, datos personales y estados de contraseña; 423 para bloqueos | [ChangePassWrongCredentialsHandler.java · 28-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/password/ChangePassWrongCredentialsHandler.java#L28-L35), [ChangePassFailedAttemptsHandler.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/password/ChangePassFailedAttemptsHandler.java#L28-L36), [ChangePassLockForgotPassExceptionHandler.java · 27-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/ChangePassLockForgotPassExceptionHandler.java#L27-L34), [InvalidPasswordExceptionHandler.java · 28-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/signup/InvalidPasswordExceptionHandler.java#L28-L35), [PassExceptionHandler.java · 28-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/password/PassExceptionHandler.java#L28-L35) |
| Tablas | Intentos de cambio, contraseñas prohibidas y acceso. Ver [Datos](../../arquitectura/datos.md) | [ChangePassRepositoryDynamodb.java · 37-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/ChangePassRepositoryDynamodb.java#L37-L83), [LoginStoreDynamodbTable.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/LoginStoreDynamodbTable.java#L24-L25) |
