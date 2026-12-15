---
title: Renovar token
summary: Pide a Cognito tokens nuevos con el token de refresco y actualiza la fecha de la información del usuario en la caché.
---
# Renovar token

Renueva la sesión de un usuario antes de que venza. Con el token de refresco que entregó [Iniciar sesión](../login/login.md), pide a Cognito un token de acceso y un token de identidad nuevos. Los devuelve cifrados con AES: el de acceso en el cuerpo y el de identidad en la cabecera `idtoken`. También actualiza la fecha de la información del usuario en la caché, si la encuentra.

`POST /v1/security-layer/refresh-token`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `Authorization` | Texto | Sí | `Bearer` seguido de un espacio y el token de refresco cifrado con AES |

Es un `@Header` sin `@Nullable`: si falta, Micronaut responde HTTP 400. [RefreshTokenController.java · 68-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/RefreshTokenController.java#L68-L69)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | Sí | Nombre de usuario en Cognito, cifrado con RSA |

El método recibe `username` como un parámetro sin anotación. En un `POST` con cuerpo JSON, Micronaut lo toma de la propiedad `username` del cuerpo y, si falta, responde 400. [RefreshTokenController.java · 66-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/RefreshTokenController.java#L66-L69)

**Entrada · lo que recibe**

```json
{
  "username": "<cc1000000001 cifrado con RSA>"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Cognito entregó tokens nuevos. El token de acceso va en el cuerpo y el de identidad en `idtoken` |
| 400 | — | Falta `Authorization` o `username`. Responde Micronaut |
| 400 | `"01"` | `username` no se descifra con RSA, o el token de refresco no se descifra con AES |
| 401 | `"09"` | Cognito dice que el token de refresco venció o no es válido. `message`: `REFRESH TOKEN HAS EXPIRED` |
| 400 | `"10"` | Cognito responde `NotAuthorizedException` por otra razón. `message`: `USER NOT FOUND` |
| 412 | `"10"` | El usuario no existe en Cognito al buscar su comercio. `message`: `USER NOT FOUND` |
| 400 | `"06"` | Cognito responde `NotAuthorizedException` al buscar el usuario. `message`: `INVALID TOKEN` |
| 500 | `"12"` | La caché no responde o la librería no descifra el usuario. `message`: `DISABLED CACHE` |
| 500 | — | `Authorization` sin segunda parte, u otro error sin manejador. Texto plano |

El manejador de `RefreshTokenException` responde 401 solo con el estado `"09"`; con cualquier otro, 400. [RefreshTokenExceptionHandler.java · 26-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/RefreshTokenExceptionHandler.java#L26-L42), [RefreshTokenService.java · 42-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/RefreshTokenService.java#L42-L54)

### Ejemplos

**Salida · lo que responde** cuando renueva. La cabecera `idtoken` lleva el token de identidad cifrado con AES y el cuerpo, el de acceso: [RefreshTokenController.java · 79-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/RefreshTokenController.java#L79-L81)

```text
<token de acceso cifrado con AES>
```

**Salida · lo que responde** cuando el token de refresco venció:

```json
{
  "statusCode": "09",
  "message": "REFRESH TOKEN HAS EXPIRED"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Renovación de los tokens
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant K as Caché Redis
  C->>S: POST /refresh-token con Authorization y username
  S->>S: Descifra username con RSA y el token de refresco con AES
  S->>G: initiateAuth con REFRESH_TOKEN_AUTH
  G-->>S: Token de acceso y token de identidad nuevos
  S->>S: Cifra los dos tokens con AES
  S->>G: adminGetUser con el usuario
  G-->>S: Comercio del usuario
  S->>K: Busca la información del usuario
  K-->>S: Información, o vacío
  S->>K: Guarda la información con la fecha actualizada
  S-->>C: HTTP 200 con los tokens
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y `username`, y llama al handler. [RefreshTokenController.java · 68-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/RefreshTokenController.java#L68-L72)
2. El handler toma la segunda parte de `Authorization`, descifra `username` con RSA, lo pasa a minúsculas y arma el modelo. [RefreshTokenHandler.java · 70-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/RefreshTokenHandler.java#L70-L80)
3. Descifra el token de refresco con AES y pide tokens nuevos a Cognito. Ver [Llamada a Cognito](#llamada-a-cognito). [RefreshTokenHandler.java · 81-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/RefreshTokenHandler.java#L81-L83)
4. Cognito devuelve el token de acceso y el de identidad. [CognitoRepository.java · 167-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L167-L175)
5. Cifra los dos tokens con AES. [RefreshTokenHandler.java · 84-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/RefreshTokenHandler.java#L84-L85)
6. Pide a Cognito el usuario con `adminGetUser` para saber su comercio. [RefreshTokenHandler.java · 91-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/RefreshTokenHandler.java#L91-L92)
7. Cognito devuelve sus atributos; si no existe, responde 412 `"10"`. [CognitoRepository.java · 201-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L201-L221)
8. Busca la información del usuario en la caché con el `username` cifrado y el comercio, por medio de la librería `dale-portal-lib-redis-utilities`. [RefreshTokenHandler.java · 93-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/RefreshTokenHandler.java#L93-L94), [UserCacheLibrary.java · 47-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L47-L55)
9. La librería devuelve la información, o nada. [UserCacheLibrary.java · 57-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L57-L78)
10. Si la encuentra, pone la hora actual en `updateDate` y la vuelve a guardar. [RefreshTokenHandler.java · 95-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/RefreshTokenHandler.java#L95-L98)
11. Responde 200 con los tokens. [RefreshTokenController.java · 79-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/RefreshTokenController.java#L79-L81)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al renovar los tokens
  A["Llega la petición"] --> B{"¿Trae Authorization y username?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Authorization tiene segunda parte?"}
  C -->|No| R500["HTTP 500, texto plano"]
  C -->|Sí| D{"¿Se descifran usuario y token?"}
  D -->|No| R01["HTTP 400, 01"]
  D -->|Sí| E{"¿Cognito renueva?"}
  E -->|"Token vencido o no válido"| R09["HTTP 401, 09"]
  E -->|"Otro rechazo"| R10["HTTP 400, 10"]
  E -->|Sí| F{"¿Cognito encuentra el usuario?"}
  F -->|No| R412["HTTP 412, 10 o 400, 06"]
  F -->|Sí| G{"¿La caché responde?"}
  G -->|No| R12["HTTP 500, 12"]
  G -->|Sí| H{"¿Está la información del usuario?"}
  H -->|Sí| I["Actualiza updateDate"]
  H -->|No| R200["HTTP 200"]
  I --> R200
```

Si el usuario no está en la caché, la renovación responde 200 igual y la caché queda sin cambios.

### Llamada a Cognito

Usa el SDK de AWS (`CognitoIdentityProviderClient`), no una URL. [CognitoConfiguration.java · 20-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/cognito/CognitoConfiguration.java#L20-L26)

| Operación | Parámetros | Qué lee | Si Cognito la rechaza |
|---|---|---|---|
| `initiateAuth` | `clientId`, `authFlow` `REFRESH_TOKEN_AUTH`, `REFRESH_TOKEN` descifrado, `SECRET_HASH` con el usuario y `clientMetadata` con valores vacíos | `accessToken`, `idToken` y `expiresIn` | `NotAuthorizedException` → 401 `"09"` o 400 `"10"` |
| `adminGetUser` | `userPoolId` y el usuario descifrado | El comercio | `UserNotFoundException` → 412 `"10"`; `NotAuthorizedException` → 400 `"06"` |

[CognitoRepository.java · 123-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L123-L175), [CognitoRepository.java · 201-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L201-L221)

### Información actualizada en la caché

Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

Solo cambia `updateDate`; el resto de la información queda igual. La guarda con `SETEX` y la clave tipo de documento + número + `-` + comercio, con el vencimiento de `aws.redis.ttl.userCacheTime`. [RefreshTokenHandler.java · 95-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/RefreshTokenHandler.java#L95-L98), [UserInfoRedisRepository.java · 43-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L43-L59)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `RefreshTokenController` | Recibe `POST /refresh-token` y arma la respuesta | [RefreshTokenController.java · 65-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/RefreshTokenController.java#L65-L82) |
| `RefreshTokenHandler` | Orquesta la renovación y la actualización de la caché | [RefreshTokenHandler.java · 70-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/RefreshTokenHandler.java#L70-L99) |
| `RefreshTokenService` | Llama a Cognito y traduce su rechazo | [RefreshTokenService.java · 42-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/RefreshTokenService.java#L42-L54) |
| `CognitoRepository` | Llama a `initiateAuth` y `adminGetUser` | [CognitoRepository.java · 123-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L123-L221) |
| `UserCacheLibrary` | Lee la información del usuario con la librería de Redis | [UserCacheLibrary.java · 47-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L47-L78) |
| `SaveUserInfoCacheService` | Guarda la información en Redis | [SaveUserInfoCacheService.java · 35-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SaveUserInfoCacheService.java#L35-L41) |
| `RefreshTokenExceptionHandler` | Responde 401 o 400 según el estado | [RefreshTokenExceptionHandler.java · 26-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/RefreshTokenExceptionHandler.java#L26-L42) |
