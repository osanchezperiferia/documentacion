---
title: Iniciar sesión por token
summary: Segunda ruta de inicio de sesión. Ejecuta el mismo handler que Iniciar sesión y responde igual.
---
# Iniciar sesión por token

Es una segunda ruta para iniciar la sesión de un usuario. El método `loginCM` del controlador recibe lo mismo que `POST /login` y llama al mismo `LoginHandler.execute`, así que valida, consulta y responde igual. Lo único que cambia es la ruta. [LoginController.java · 162-174](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L162-L174)

El nombre del método sugiere el canal de carga masiva, pero el código no lo distingue por la ruta: la marca `bulkLoad` sale de la IP y del agente, en las dos rutas. [LoginHandler.java · 264-268](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L264-L268)

`POST /v1/security-layer/token/login`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `kPub` | Texto | Sí | Llave pública del cliente. Se guarda con la información del usuario en la caché |
| `sessionId` | Texto | Sí | Identificador de la sesión del cliente. Se guarda en la caché y viaja a Cognito como metadato |

Las dos son `@Header` sin `@Nullable`: si falta una, Micronaut responde HTTP 400. [LoginController.java · 168-171](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L168-L171)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | Sí | Nombre de usuario, cifrado con RSA |
| `password` | Texto | Sí | Contraseña, cifrada con RSA |
| `ipAddress` | Texto | Sí | Dirección IP de quien inicia la sesión |
| `userAgent` | Texto | Sí | Navegador o cliente de quien inicia la sesión |
| `bulkLoad` | Booleano | No | Se ignora: el handler lo vuelve a calcular |

Es el mismo `LoginData` de Iniciar sesión, con `@Valid`: los cuatro primeros campos no pueden faltar ni llegar en blanco. [LoginData.java · 26-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/LoginData.java#L26-L32)

`bulkLoad` queda en `true` solo si `ipAddress` y `userAgent` son iguales a `carga-masiva.ipAddress` y `carga-masiva.userAgent`. [application.yml · 82-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L82-L84)

**Entrada · lo que recibe**

```json
{
  "username": "<cc1000000001 cifrado con RSA>",
  "password": "<contraseña cifrada con RSA>",
  "ipAddress": "1.1.1.1",
  "userAgent": "CM"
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
| 400 | `"06"` | El token de acceso no se puede leer como JWT, o Cognito lo rechaza al pedir los datos del usuario |
| 412 | `"01"` | El usuario ya tiene una sesión vigente |
| 412 | `"02"` | Cognito rechazó el usuario o la contraseña, y el intento no bloquea la cuenta |
| 412 | `"08"` | Cognito dice que el usuario está deshabilitado, y el intento no bloquea la cuenta |
| 423 | `"03"` | La cuenta está bloqueada por intentos fallidos, con `timeRemaining` |
| 423 | `"04"` | Los intentos fallidos obligan a restablecer la contraseña |
| 423 | `"08"` | La fila del usuario en la tabla de acceso tiene `lock` en `S` |
| 500 | `"12"` | No hay conexión con la caché de Redis |
| 500 | — | Dos intentos fallidos se guardaron a la vez u otro error sin manejador. Texto plano |

Cada caso está explicado en [Iniciar sesión](login.md#respuestas) y en su [bloqueo por intentos fallidos](login.md#bloqueo-por-intentos-fallidos).

### Ejemplos

**Salida · lo que responde** cuando la sesión se inicia. Las cabeceras `accessToken`, `refreshToken` e `idtoken` llevan los tokens cifrados con AES; `dateExpirationAccessToken`, `sub` y `sessionExpirationIn`, sus datos. El cuerpo: [LoginController.java · 197-214](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L197-L214)

```json
{
  "pwExpired": "N",
  "inactiveUser": "N",
  "menuBar": "<token JWT con el menú del grupo>",
  "lastSessionDateTime": 1765400000000,
  "lastSessionIPAddress": "1.1.1.1"
}
```

**Salida · lo que responde** cuando ya hay una sesión vigente:

```json
{
  "statusCode": "01",
  "message": "YOU ALREADY HAVE AN ACTIVE SESSION."
}
```

## Cómo funciona

### Secuencia

El recorrido completo, con cada paso, está en [Iniciar sesión](login.md#secuencia). Aquí va resumido por grupos de pasos.

```mermaid
sequenceDiagram
  accTitle: Inicio de sesión por la ruta token/login
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant D as DynamoDB
  participant G as Cognito
  participant Q as QR Management
  participant K as Caché Redis
  participant A as Analítica
  C->>S: POST /token/login con kPub, sessionId y body
  S->>S: Descifra con RSA y calcula bulkLoad
  S->>D: Revisa intentos fallidos y sesión vigente
  S->>G: initiateAuth y getUser
  G-->>S: Tokens y atributos del usuario
  S->>D: Lee el estado de la cuenta y la fecha del comercio
  S->>Q: Envía los datos del usuario, si toca
  S->>K: Guarda la información del usuario
  S->>D: Guarda el login, borra intentos y lee menú y sesión anterior
  S->>A: Publica el evento de inicio de sesión
  S->>D: Guarda la sesión nueva
  S-->>C: HTTP 200 con tokens en cabeceras y estado en el cuerpo
```

**Paso a paso del diagrama**

1. El método `loginCM` recibe las cabeceras y el body validado, y llama a `LoginHandler.execute`. [LoginController.java · 168-174](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L168-L174)
2. El handler descifra `username` y `password` con RSA y calcula `bulkLoad`. [LoginHandler.java · 196-203](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L196-L203)
3. Lee los intentos fallidos y busca una sesión vigente en la tabla de acceso. [LoginHandler.java · 206-208](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L206-L208)
4. Pide a Cognito iniciar la sesión y luego los atributos del usuario. [LoginHandler.java · 221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L221), [LoginHandler.java · 308](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L308)
5. Cognito devuelve los tokens y los atributos. [CognitoRepository.java · 167-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L167-L175), [CognitoRepository.java · 178-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L178-L192)
6. Lee `lock`, `pwExpired` e `inactive` de la tabla de acceso y la fecha de sincronización del comercio. [LoginHandler.java · 289-300](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L289-L300), [LoginHandler.java · 337-344](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L337-L344)
7. Si toca, envía los datos del usuario a QR Management. [LoginHandler.java · 346-356](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L346-L356)
8. Guarda en Redis la información del usuario. [LoginHandler.java · 312-334](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L312-L334)
9. Cifra los tokens, guarda el login, borra los intentos fallidos y lee el menú y la sesión anterior. [LoginHandler.java · 239-250](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L239-L250)
10. Publica el evento de inicio de sesión exitoso. [LoginHandler.java · 252-255](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L252-L255)
11. Guarda la sesión nueva. [LoginHandler.java · 258](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L258)
12. El controlador arma la respuesta. [LoginController.java · 197-214](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L197-L214)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al iniciar una sesión por token
  A["Llega la petición"] --> B{"¿Cabeceras y body completos?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se descifran usuario y contraseña?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿Bloqueada por intentos?"}
  D -->|Sí| R423["HTTP 423, 03"]
  D -->|No| E{"¿Hay sesión vigente?"}
  E -->|Sí| R412["HTTP 412, 01"]
  E -->|No| F{"¿Cognito acepta las credenciales?"}
  F -->|No| G{"¿El intento bloquea la cuenta?"}
  G -->|Sí| R423B["HTTP 423, 03 o 04"]
  G -->|No| R412B["HTTP 412, 02 u 08"]
  F -->|Sí| H{"¿Tokens legibles y cuenta sin lock?"}
  H -->|"Token ilegible"| R06["HTTP 400, 06"]
  H -->|"lock en S"| R423L["HTTP 423, 08"]
  H -->|Sí| I{"¿Se guarda en Redis?"}
  I -->|No| R500["HTTP 500, 12"]
  I -->|Sí| R200["HTTP 200"]
```

Cada decisión está detallada en el [flujo de Iniciar sesión](login.md#flujo).

### Llamada a Cognito

Las mismas dos llamadas, `initiateAuth` con `USER_PASSWORD_AUTH` y `getUser` con el token de acceso. Sus parámetros están en [Iniciar sesión](login.md#llamada-a-cognito). [CognitoRepository.java · 129-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L129-L175)

### Llamada a QR Management

El mismo `POST` a la propiedad `api.qr-management.connection.url`, con la cabecera `userAgent` y el `UserModel`, cuando el comercio no se ha sincronizado en los días de `security.update-data-core.interval-days`. Ver [Iniciar sesión](login.md#llamada-a-qr-management). [QrManagementConsumerImpl.java · 53-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/consumer/QrManagementConsumerImpl.java#L53-L56)

### Información guardada en la caché

El mismo JSON, con la clave tipo de documento + número + `-` + comercio. Ver [Iniciar sesión](login.md#información-guardada-en-la-caché). [UserInfoRedisRepository.java · 43-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L43-L59)

### Publicación de evento de analítica

El mismo evento `LOGIN` (código `300002`), con `result` en `true` o, en cada intento fallido, en `false`. Ver [Iniciar sesión](login.md#publicación-de-evento-de-analítica). [LoginAnalyticEventFactory.java · 29-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/LoginAnalyticEventFactory.java#L29-L47)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `LoginController.loginCM` | Recibe `POST /token/login` y arma la respuesta | [LoginController.java · 162-215](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LoginController.java#L162-L215) |
| `LoginData` | Body de la petición, con sus validaciones | [LoginData.java · 26-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/LoginData.java#L26-L32) |
| `LoginHandler` | Orquesta el inicio de sesión, el mismo de `POST /login` | [LoginHandler.java · 196-261](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L196-L261) |
| `UserLoginExceptionHandler` | Traduce el rechazo de Cognito a 412 o 423 | [UserLoginExceptionHandler.java · 37-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserLoginExceptionHandler.java#L37-L86) |
| Demás elementos | Servicios, repositorios y tablas compartidos. Ver [Iniciar sesión](login.md#elementos) | [LoginHandler.java · 196-261](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L196-L261) |
