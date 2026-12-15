---
title: Iniciar sesión
summary: Inicia la sesión de un usuario y devuelve sus tokens, el estado de su cuenta, su menú y su última sesión.
---
# Iniciar sesión

Inicia la sesión de un usuario con su nombre de usuario y su contraseña. Si Cognito los acepta, responde con los tokens de la sesión en las cabeceras y, en el cuerpo, el estado de la cuenta, el menú y la fecha y la IP de la sesión anterior. Antes revisa que la cuenta no esté bloqueada por intentos fallidos ni tenga otra sesión abierta.

`POST /v1/security-layer/login`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `kPub` | Texto | Sí | Llave pública del cliente. Se guarda con la información del usuario en la caché |
| `sessionId` | Texto | Sí | Identificador de la sesión del cliente. Se guarda en la caché y viaja a Cognito como metadato |

Las dos son `@Header` sin `@Nullable`: si falta una, Micronaut responde HTTP 400 y la petición no llega al controlador. [LoginController.java · 86-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L86-L89)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | Sí | Nombre de usuario, cifrado con RSA. Descifrado, tiene la forma tipo de documento + número, por ejemplo `cc1000000001` |
| `password` | Texto | Sí | Contraseña, cifrada con RSA |
| `ipAddress` | Texto | Sí | Dirección IP de quien inicia la sesión |
| `userAgent` | Texto | Sí | Navegador o cliente de quien inicia la sesión |
| `bulkLoad` | Booleano | No | Se ignora: el handler lo vuelve a calcular con la IP y el agente |

Los cuatro primeros llevan `@NotBlank` y `@NotNull`, y el body lleva `@Valid`. Un valor ausente o en blanco recibe HTTP 400 de Micronaut. [LoginData.java · 26-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/LoginData.java#L26-L32)

`bulkLoad` queda en `true` solo si `ipAddress` y `userAgent` son iguales a las propiedades `carga-masiva.ipAddress` y `carga-masiva.userAgent`. Esa marca viaja a Cognito como metadato. [LoginHandler.java · 264-268](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L264-L268), [application.yml · 82-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L82-L84)

**Entrada · lo que recibe**

```json
{
  "username": "<cc1000000001 cifrado con RSA>",
  "password": "<contraseña cifrada con RSA>",
  "ipAddress": "10.0.0.1",
  "userAgent": "Mozilla/5.0"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | La sesión se inició. Los tokens van en las cabeceras y el estado de la cuenta en el cuerpo |
| 400 | — | Falta `kPub` o `sessionId`, o un campo del body llega vacío. Responde Micronaut |
| 400 | `"01"` | `username` o `password` no se descifran con RSA, o un token no se cifra con AES |
| 400 | `"06"` | El token de acceso no se puede leer como JWT, o Cognito lo rechaza al pedir los datos del usuario. `message`: `INVALID TOKEN` |
| 412 | `"01"` | El usuario ya tiene una sesión vigente. `message`: `YOU ALREADY HAVE AN ACTIVE SESSION.` |
| 412 | `"02"` | Cognito rechazó el usuario o la contraseña, y el intento no bloquea la cuenta. `message`: `INVALID USERNAME OR PASSWORD` |
| 412 | `"08"` | Cognito dice que el usuario está deshabilitado, y el intento no bloquea la cuenta. `message`: `LOCKED USER` |
| 423 | `"03"` | La cuenta está bloqueada por intentos fallidos, de antes o por este intento. `message`: `USER BLOCKADE FOR FAILED ATTEMPTS`, con `timeRemaining` |
| 423 | `"04"` | Los intentos fallidos obligan a restablecer la contraseña. `message`: `PASS NEED TO BE REESTABLISHED` |
| 423 | `"08"` | La fila del usuario en la tabla de acceso tiene `lock` en `S`. `message`: `LOCKED USER` |
| 500 | `"12"` | No hay conexión con la caché de Redis al guardar la información del usuario. `message`: `DISABLED CACHE` |
| 500 | — | Dos intentos fallidos se guardaron a la vez (`ConcurrentFailException`) u otro error sin manejador. Texto plano |

Los casos de bloqueo están explicados en [Bloqueo por intentos fallidos](#bloqueo-por-intentos-fallidos). Los estados y sus mensajes están en [UserSessionState.java · 18-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/exception/UserSessionState.java#L18-L36).

### Ejemplos

**Salida · lo que responde** cuando la sesión se inicia. Las cabeceras de la respuesta:

| Cabecera | Qué lleva |
|---|---|
| `accessToken` | Token de acceso de Cognito, cifrado con AES |
| `refreshToken` | Token de refresco de Cognito, cifrado con AES |
| `idtoken` | Token de identidad de Cognito, cifrado con AES |
| `dateExpirationAccessToken` | El atributo `exp` del token de acceso |
| `sub` | El atributo `sub` del token de acceso |
| `sessionExpirationIn` | Segundos de vida de la sesión, según Cognito |

Y el cuerpo:

```json
{
  "pwExpired": "N",
  "inactiveUser": "N",
  "menuBar": "<token JWT con el menú del grupo>",
  "lastSessionDateTime": 1765400000000,
  "lastSessionIPAddress": "10.0.0.1"
}
```

| Campo | Qué es |
|---|---|
| `pwExpired` | `S` si la fila de la tabla de acceso tiene `pwExpired` en `S`; si no, `N` |
| `inactiveUser` | `S` si la fila tiene `inactive` en `S` y no `pwExpired`; si no, `N` |
| `menuBar` | El menú del grupo del usuario, firmado como JWT con la propiedad `jwt.key.sha512` |
| `lastSessionDateTime` | Fecha en milisegundos de la sesión anterior; `0` si no hay ninguna |
| `lastSessionIPAddress` | IP de la sesión anterior. No aparece si no hay ninguna |

`UserStateService` devuelve solo el primer estado que encuentra, así que `pwExpired` y `inactiveUser` nunca van los dos en `S`. [LoginController.java · 115-132](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L115-L132), [UserStateService.java · 42-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserStateService.java#L42-L60), [FindMenuByGroupDynamodbDao.java · 85-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/FindMenuByGroupDynamodbDao.java#L85-L88), [FindLastSessionUserService.java · 49-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/FindLastSessionUserService.java#L49-L57)

**Salida · lo que responde** cuando la cuenta está bloqueada:

```json
{
  "statusCode": "03",
  "message": "USER BLOCKADE FOR FAILED ATTEMPTS",
  "timeRemaining": "540000"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Inicio de sesión de un usuario
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant F as Tabla de intentos fallidos
  participant L as Tabla de acceso
  participant G as Cognito
  participant B as Tabla de comercios
  participant Q as QR Management
  participant K as Caché Redis
  participant M as Tabla de menú
  participant N as Tabla de sesiones
  participant A as Analítica
  C->>S: POST /login con kPub, sessionId y body
  S->>S: Descifra username y password con RSA y calcula bulkLoad
  S->>F: Lee los intentos fallidos del usuario
  S->>L: Busca una sesión vigente del usuario
  S->>G: initiateAuth con USER_PASSWORD_AUTH
  G-->>S: Tokens y segundos de la sesión
  S->>S: Lee sub, exp, username y grupos del token de acceso
  S->>L: Lee el estado de la cuenta
  S->>G: getUser con el token de acceso
  G-->>S: Atributos del usuario
  S->>B: Lee la fecha de sincronización del comercio
  S->>Q: POST con los datos del usuario
  Q-->>S: Código HTTP
  S->>B: Guarda la nueva fecha de sincronización
  S->>K: Guarda la información del usuario
  S->>S: Cifra los tres tokens con AES
  S->>L: Guarda la fecha del login y su vencimiento
  S->>F: Borra los intentos fallidos
  S->>M: Lee el menú del grupo
  S->>N: Lee la sesión anterior
  S->>A: Publica el evento de inicio de sesión
  S->>N: Guarda la sesión nueva
  S-->>C: HTTP 200 con tokens en cabeceras y estado en el cuerpo
```

**Paso a paso del diagrama**

1. El controlador recibe las dos cabeceras y el body validado, y llama al handler. [LoginController.java · 86-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L86-L92)
2. El handler descifra `username` y `password` con RSA y guarda aparte la contraseña cifrada; antes calcula `bulkLoad`. [LoginHandler.java · 196-203](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L196-L203)
3. Lee la fila de intentos fallidos del usuario, con su nombre en SHA-256. Si la cuenta está bloqueada, responde 423 `"03"`. [UserLoginFailService.java · 174-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserLoginFailService.java#L174-L221)
4. Busca en la tabla de acceso, por `username-index`, una fila con sesión vigente. Lo hace con el usuario en minúsculas y en mayúsculas. [ConcurrencyService.java · 40-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ConcurrencyService.java#L40-L48), [ConcurrencyDaoDynamodb.java · 35-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/ConcurrencyDaoDynamodb.java#L35-L48)
5. Pide a Cognito iniciar la sesión con usuario, contraseña y `SECRET_HASH`. Ver [Llamada a Cognito](#llamada-a-cognito). [CognitoRepository.java · 99-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L99-L114)
6. Cognito devuelve los tres tokens y los segundos de vida de la sesión. [CognitoRepository.java · 167-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L167-L175)
7. Lee del token de acceso `sub`, `exp`, `username` y `cognito:groups`. [LoginHandler.java · 221-230](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L221-L230), [LoginHandler.java · 270-281](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L270-L281)
8. Lee la fila del usuario en la tabla de acceso: `lock` en `S` responde 423 `"08"`; `pwExpired` e `inactive` arman el cuerpo. [LoginHandler.java · 289-300](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L289-L300), [UserStateService.java · 42-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserStateService.java#L42-L60)
9. Pide a Cognito los atributos del usuario con el token de acceso. [LoginHandler.java · 308](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L308), [CognitoRepository.java · 178-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L178-L192)
10. Cognito devuelve nombre, documento, correo, celular, género, fechas y comercio. [CognitoRepository.java · 223-267](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L223-L267)
11. Si el usuario tiene comercio, lee la fila del comercio por su `id` y su `update_data_core`. [LoginHandler.java · 309-311](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L309-L311), [BusinessesRepositoryDynamodb.java · 21-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/BusinessesRepositoryDynamodb.java#L21-L50)
12. Si nunca se sincronizó o ya pasaron los días de `security.update-data-core.interval-days`, envía los datos a QR Management. Ver [Llamada a QR Management](#llamada-a-qr-management). [LoginHandler.java · 337-349](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L337-L349)
13. QR Management responde; el servicio solo lee el código HTTP. [QrManagementConsumerImpl.java · 28-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/consumer/QrManagementConsumerImpl.java#L28-L60)
14. Si el código es 200, guarda la hora actual en `update_data_core` del comercio. [LoginHandler.java · 351-355](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L351-L355), [BusinessesRepositoryDynamodb.java · 53-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/BusinessesRepositoryDynamodb.java#L53-L73)
15. Guarda en Redis la información del usuario, con `kPub`, `sessionId` y `userAgent`. Ver [Información guardada en la caché](#información-guardada-en-la-caché). [LoginHandler.java · 312-334](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L312-L334)
16. Cifra los tres tokens con AES. [LoginHandler.java · 283-287](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L283-L287)
17. Guarda en la fila de la tabla de acceso la fecha del login y los segundos de vencimiento. [LoginStoreService.java · 46-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/LoginStoreService.java#L46-L52)
18. Borra la fila de intentos fallidos, de forma asíncrona. [UserLoginFailService.java · 227-230](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserLoginFailService.java#L227-L230)
19. Lee el menú del primer grupo del usuario por `groupId-index` y lo firma como JWT. [LoginHandler.java · 248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L248), [FindMenuByGroupDynamodbDao.java · 57-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/FindMenuByGroupDynamodbDao.java#L57-L88)
20. Lee la sesión más reciente del usuario en la tabla de sesiones. [LoginHandler.java · 250](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L250), [FindLastSessionDaoDynamodb.java · 36-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/FindLastSessionDaoDynamodb.java#L36-L52)
21. Publica el evento de inicio de sesión exitoso y marca el log transaccional. Ver [Publicación de evento de analítica](#publicación-de-evento-de-analítica). [LoginHandler.java · 252-255](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L252-L255)
22. Guarda la sesión nueva con el usuario en SHA-256, la IP, la fecha y un vencimiento de 90 días. [LoginHandler.java · 258](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L258), [SaveLoginSessionRepositoryDynamodb.java · 33-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/SaveLoginSessionRepositoryDynamodb.java#L33-L49)
23. El controlador arma la respuesta: tokens en las cabeceras y estado en el cuerpo. [LoginController.java · 115-132](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L115-L132)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al iniciar una sesión
  A["Llega la petición"] --> B{"¿Cabeceras y campos del body completos?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿username y password se descifran?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿La cuenta está bloqueada por intentos?"}
  D -->|Sí| R423B["HTTP 423, 03"]
  D -->|No| E{"¿Hay una sesión vigente?"}
  E -->|Sí| R412C["HTTP 412, 01"]
  E -->|No| F{"¿Cognito acepta las credenciales?"}
  F -->|No| G{"¿El intento bloquea la cuenta?"}
  G -->|"Sí, debe restablecer"| R423P["HTTP 423, 04"]
  G -->|"Sí, bloqueo por tiempo"| R423T["HTTP 423, 03"]
  G -->|No| R412U["HTTP 412, 02 o 08"]
  F -->|Sí| H{"¿El token se lee como JWT?"}
  H -->|No| R06["HTTP 400, 06"]
  H -->|Sí| I{"¿La fila de acceso tiene lock en S?"}
  I -->|Sí| R423L["HTTP 423, 08"]
  I -->|No| J{"¿Cognito devuelve los datos del usuario?"}
  J -->|No| R06B["HTTP 400, 06"]
  J -->|Sí| K{"¿Tiene comercio y toca sincronizar?"}
  K -->|Sí| L["Llama a QR Management"]
  K -->|No| M{"¿Se guarda en Redis?"}
  L --> M
  M -->|No| R500["HTTP 500, 12"]
  M -->|Sí| N{"¿Se cifran los tokens con AES?"}
  N -->|No| R01B["HTTP 400, 01"]
  N -->|Sí| R200["HTTP 200"]
```

Si QR Management falla o no responde, el inicio de sesión sigue: el error queda en el log y no se actualiza la fecha del comercio. Si falla una escritura en DynamoDB después de Cognito, responde el error interno, aunque Cognito ya creó la sesión. [QrManagementConsumerImpl.java · 35-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/consumer/QrManagementConsumerImpl.java#L35-L50)

### Bloqueo por intentos fallidos

Ficha en el diccionario de datos: [Tabla de intentos de inicio de sesión](../../arquitectura/datos.md#tabla-de-intentos-de-inicio-de-sesión).

Los intentos fallidos se guardan en la tabla de intentos, con el usuario en SHA-256 como clave. Tres propiedades de Parameter Store fijan las reglas: `loginAttempts.maximumTries`, `loginAttempts.minutesBlockade` y `loginAttempts.minutesDoubleBlockade`. [LoginFailParameter.java · 19-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/parameter/LoginFailParameter.java#L19-L28)

- **Antes de Cognito:** si los intentos superan el máximo, o lo igualan, y el bloqueo no ha vencido, responde 423 `"03"` con los milisegundos que faltan en `timeRemaining`. [UserLoginFailService.java · 174-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserLoginFailService.java#L174-L221)
- **Primer fallo:** crea la fila del usuario y responde 412 con el estado de Cognito. [UserLoginFailService.java · 119-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserLoginFailService.java#L119-L124)
- **Fallos siguientes:** suma un intento. Al llegar al máximo, bloquea por `minutesBlockade` minutos; al pasarlo, por `minutesDoubleBlockade` y marca que debe restablecer la contraseña. En los dos casos responde 423 `"03"`. [UserLoginFailService.java · 133-171](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserLoginFailService.java#L133-L171)
- **Restablecer:** si la fila ya está marcada, cualquier fallo responde 423 `"04"`. [UserLoginFailService.java · 90-104](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserLoginFailService.java#L90-L104), [UserLoginExceptionHandler.java · 68-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserLoginExceptionHandler.java#L68-L87)
- **Éxito:** borra la fila de intentos. [UserLoginFailService.java · 227-230](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserLoginFailService.java#L227-L230)

Cada fallo también publica el evento de analítica de inicio de sesión con `result` en `false`. [UserLoginFailService.java · 85-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserLoginFailService.java#L85-L114)

### Llamada a Cognito

Usa el SDK de AWS (`CognitoIdentityProviderClient`), no una URL. La región sale de `aws.params.defaultRegion`. [CognitoConfiguration.java · 20-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/cognito/CognitoConfiguration.java#L20-L26)

**`initiateAuth`**, para iniciar la sesión: [CognitoRepository.java · 129-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L129-L175)

| Parámetro | Origen |
|---|---|
| `clientId` | Propiedad `aws.cognito.client-id` |
| `authFlow` | Fijo: `USER_PASSWORD_AUTH` |
| `authParameters.USERNAME` | `username` descifrado |
| `authParameters.PASSWORD` | `password` descifrada |
| `authParameters.SECRET_HASH` | HMAC del usuario con `aws.cognito.client-id` y `aws.cognito.client-secret` |
| `clientMetadata` | La contraseña cifrada, `userAgent`, `ipAddress`, `sessionId`, `bulkLoad`, y `bank` y `commercialAdvisor` vacíos |

Lee de la respuesta `accessToken`, `refreshToken`, `idToken` y `expiresIn`. Si Cognito lanza `NotAuthorizedException` con el texto de usuario deshabilitado, el estado es `"08"`; con otro texto, `"02"`. [CognitoRepository.java · 99-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L99-L114)

**`getUser`**, para leer los atributos: envía el token de acceso sin cifrar y lee `email`, `nickname` (número de documento), `phone_number`, `gender`, `birthdate`, `custom:first_name`, `custom:last_name`, `custom:date_expedition_id`, `custom:type_document` y `custom:commerce`. [CognitoRepository.java · 178-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L178-L192), [CognitoAttributes.java · 19-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoAttributes.java#L19-L30)

### Llamada a QR Management

- **Método y URL:** `POST` al valor de la propiedad `api.qr-management.connection.url`, sin ruta ni parámetros agregados. [LoginLogParameter.java · 36-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/parameter/LoginLogParameter.java#L36-L37), [QrManagementConsumerImpl.java · 53-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/consumer/QrManagementConsumerImpl.java#L53-L56)
- **Cuándo:** solo si el usuario tiene `custom:commerce`, el comercio tiene fila en la tabla de comercios y su `update_data_core` está vacío o tiene al menos los días de `security.update-data-core.interval-days`. [LoginHandler.java · 337-349](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L337-L349)
- **Tiempo de espera:** el cliente HTTP de Micronaut, con los segundos de `security.integration.timeout.seconds` o, si no está, de `security.integration.timeout.default-seconds` (29). [IntegrationTimeoutProperties.java · 19-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L19-L30)

| Cabecera | Origen |
|---|---|
| `Content-Type` | `application/json`, que pone Micronaut por el body |
| `userAgent` | El `userAgent` del body de la petición |

El cuerpo es el `UserModel` que devolvió Cognito. Los atributos que Cognito no trae van como texto vacío. [UserModel.java · 22-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UserModel.java#L22-L32)

**Estructura · lo que envía**

```json
{
  "username": "cc1000000001",
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "firstName": "Ana",
  "lastName": "Prueba",
  "email": "ana.prueba@example.test",
  "phoneNumber": "+573000000000",
  "gender": "F",
  "birthDate": "01/02/1990",
  "dateExpeditionId": "01/08/2010",
  "commerceId": "COM-001"
}
```

- **Qué lee de la respuesta:** solo el código HTTP. Si es 200, guarda la hora en `update_data_core`. Con un error HTTP usa su código; con un tiempo de espera u otro error, usa 500. En ningún caso cambia la respuesta del login. [QrManagementConsumerImpl.java · 58-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/consumer/QrManagementConsumerImpl.java#L58-L69)

### Información guardada en la caché

Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

Guarda en Redis, con `SETEX`, un JSON con la información del usuario. La clave es tipo de documento en minúsculas + número + `-` + comercio, por ejemplo `cc1000000001-COM-001`. Vence a los segundos de `aws.redis.ttl.userCacheTime`. [UserInfoRedisRepository.java · 43-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L43-L59)

| Campo | Origen |
|---|---|
| `commerceId`, `firstName`, `lastName`, `email`, `phoneNumber`, `gender`, `dateBirth`, `dateExpeditionIdentity` | Atributos de Cognito |
| `userId` | Tipo de documento en minúsculas + número |
| `document` | Tipo de documento + número |
| `ipAddress`, `userAgent` | Body de la petición |
| `kpub`, `sessionId` | Cabeceras de la petición |
| `creationDate`, `updateDate` | Hora actual en milisegundos |
| `sub` | Atributo `sub` del token de acceso |

[LoginHandler.java · 312-334](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L312-L334), [UserInformationCacheModel.java · 22-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UserInformationCacheModel.java#L22-L40)

### Publicación de evento de analítica

La librería interna `dale-portal-lib-analytics-queuer` envía el evento con `AnalyticMessageService`; el destino lo configura la librería, no el repositorio. [AnalyticEventLibrary.java · 50-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L50-L89)

| Campo | Valor |
|---|---|
| `eventCode`, `eventMnemonic`, `eventName` | `300002`, `LOGIN` y `Portal login`, de `analytics-logging.event-type` |
| `result` | `true` si inició la sesión; `false` en cada intento fallido |
| `details` | Vacío en el éxito; en los fallos, el error, el número de intentos y, si aplica, el `statusCode` |
| `audit.application`, `audit.channel` | `SECURITY_LAYER` y `PORTAL` |
| `audit.clientIdType`, `audit.clientId` | Las dos primeras letras del usuario en mayúsculas y el resto |
| `audit.ipAddress`, `source.userAgent` | `ipAddress` y `userAgent` del body |

[LoginAnalyticEventFactory.java · 29-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/LoginAnalyticEventFactory.java#L29-L47), [application.yml · 56-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L56-L66)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `LoginController` | Recibe `POST /login` y arma las cabeceras y el cuerpo de la respuesta | [LoginController.java · 79-133](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L79-L133) |
| `LoginData` | Body de la petición, con sus validaciones | [LoginData.java · 26-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/LoginData.java#L26-L32) |
| `LoginHandler` | Orquesta todo el inicio de sesión | [LoginHandler.java · 196-261](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L196-L261) |
| `InitiateAuthFactory` | Arma el `LoginModel` con los datos, la contraseña cifrada y el `sessionId` | [InitiateAuthFactory.java · 18-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/InitiateAuthFactory.java#L18-L29) |
| `UserLoginFailService` | Revisa, guarda y borra los intentos fallidos | [UserLoginFailService.java · 76-230](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserLoginFailService.java#L76-L230) |
| `ConcurrencyService` | Rechaza el login si hay una sesión vigente | [ConcurrencyService.java · 40-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/ConcurrencyService.java#L40-L48) |
| `CognitoRepository` | Llama a `initiateAuth` y `getUser` | [CognitoRepository.java · 99-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L99-L192) |
| `TokenService` | Lee atributos del token de acceso | [TokenService.java · 28-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/TokenService.java#L28-L62) |
| `UserStateService` | Lee `lock`, `pwExpired` e `inactive` de la tabla de acceso | [UserStateService.java · 42-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserStateService.java#L42-L60) |
| `QrManagementConsumerImpl` | Cliente HTTP de QR Management | [QrManagementConsumerImpl.java · 28-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/consumer/QrManagementConsumerImpl.java#L28-L69) |
| `BusinessesRepositoryDynamodb` | Lee y actualiza `update_data_core` en la tabla de comercios | [BusinessesRepositoryDynamodb.java · 21-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/BusinessesRepositoryDynamodb.java#L21-L73) |
| `SaveUserInfoCacheService` | Guarda la información del usuario en Redis | [SaveUserInfoCacheService.java · 35-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SaveUserInfoCacheService.java#L35-L41) |
| `LoginStoreService` | Guarda la fecha del login y su vencimiento | [LoginStoreService.java · 46-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/LoginStoreService.java#L46-L52) |
| `FindMenuByGroupDynamodbDao` | Lee el menú del grupo y lo firma como JWT | [FindMenuByGroupDynamodbDao.java · 57-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/FindMenuByGroupDynamodbDao.java#L57-L95) |
| `FindLastSessionDaoDynamodb` | Lee la sesión más reciente | [FindLastSessionDaoDynamodb.java · 36-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/FindLastSessionDaoDynamodb.java#L36-L52) |
| `SaveLoginSessionRepositoryDynamodb` | Guarda la sesión nueva | [SaveLoginSessionRepositoryDynamodb.java · 33-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/SaveLoginSessionRepositoryDynamodb.java#L33-L49) |
| `AnalyticEventLibrary` | Publica el evento de analítica | [AnalyticEventLibrary.java · 50-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L50-L89) |
| `UserLoginExceptionHandler` | Traduce el rechazo de Cognito a 412 o 423 | [UserLoginExceptionHandler.java · 37-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserLoginExceptionHandler.java#L37-L87) |
| Tablas | Intentos fallidos, acceso (`username-index`), comercios, menú (`groupId-index`) y sesiones. Ver [Datos](../../arquitectura/datos.md) | [LoginFailDynamoRepository.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/LoginFailDynamoRepository.java#L25), [LoginStoreDynamodbTable.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/LoginStoreDynamodbTable.java#L24-L25), [MenuByGroupDynamodbTable.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/MenuByGroupDynamodbTable.java#L22-L23), [SessionDynamodbTable.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/SessionDynamodbTable.java#L25) |
