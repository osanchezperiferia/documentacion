---
title: Verificar token de identidad
summary: Renueva los tokens, exige que el token de identidad traiga comercio y deja en la caché la información del usuario con ese comercio.
---
# Verificar token de identidad

Renueva los tokens del usuario, como [Renovar token](../refresh-token/renovar.md), y además exige que el token de identidad nuevo traiga el atributo `custom:commerce`. Se usa cuando el usuario ya tiene comercio: si la caché tenía su información guardada sin comercio, la mueve a la clave con comercio. Devuelve los tokens cifrados con AES.

`POST /v1/security-layer/check-id-token`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `Authorization` | Texto | Sí | `Bearer` seguido de un espacio y el token de refresco cifrado con AES |

Es un `@Header` sin `@Nullable`: si falta, Micronaut responde HTTP 400. [CheckIdTokenController.java · 67-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CheckIdTokenController.java#L67-L68)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | Sí | Nombre de usuario en Cognito, cifrado con RSA |

El método recibe `username` como un parámetro sin anotación. En un `POST` con cuerpo JSON, Micronaut lo toma de la propiedad `username` del cuerpo y, si falta, responde 400. [CheckIdTokenController.java · 65-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CheckIdTokenController.java#L65-L68)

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
| 200 | — | Tokens nuevos con comercio. El de acceso va en el cuerpo y el de identidad en `idtoken` |
| 400 | — | Falta `Authorization` o `username`. Responde Micronaut |
| 400 | `"01"` | `username` no se descifra con RSA, o el token de refresco no se descifra con AES |
| 401 | `"09"` | Cognito dice que el token de refresco venció o no es válido. `message`: `REFRESH TOKEN HAS EXPIRED` |
| 400 | `"10"` | Cognito responde `NotAuthorizedException` por otra razón. `message`: `USER NOT FOUND` |
| 400 | `"15"` | El token de identidad nuevo no trae `custom:commerce` o no se puede leer. `message`: `COMMERCE NOT FOUND IN ID TOKEN` |
| 412 | `"10"` | El usuario no existe en Cognito al mover la caché. `message`: `USER NOT FOUND` |
| 400 | `"06"` | Cognito responde `NotAuthorizedException` al buscar el usuario. `message`: `INVALID TOKEN` |
| 500 | `"12"` | La caché no responde o la librería no descifra el usuario. `message`: `DISABLED CACHE` |
| 500 | — | `Authorization` sin segunda parte, u otro error sin manejador. Texto plano |

[CheckIdTokenHandler.java · 75-130](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L75-L130), [CheckIdTokenService.java · 30-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/CheckIdTokenService.java#L30-L41)

### Ejemplos

**Salida · lo que responde** cuando verifica. La cabecera `idtoken` lleva el token de identidad cifrado con AES y el cuerpo, el de acceso: [CheckIdTokenController.java · 77-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CheckIdTokenController.java#L77-L79)

```text
<token de acceso cifrado con AES>
```

**Salida · lo que responde** cuando el token no trae comercio:

```json
{
  "statusCode": "15",
  "message": "COMMERCE NOT FOUND IN ID TOKEN"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Verificación del token de identidad
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant K as Caché Redis
  C->>S: POST /check-id-token con Authorization y username
  S->>S: Descifra username con RSA y el token de refresco con AES
  S->>G: initiateAuth con REFRESH_TOKEN_AUTH
  G-->>S: Token de acceso y token de identidad nuevos
  S->>S: Revisa custom:commerce en el token de identidad
  S->>K: Busca la información con el comercio
  K-->>S: Información, o vacío
  S->>K: Busca la información sin comercio, si no estaba
  S->>G: adminGetUser con el usuario
  G-->>S: Documento y comercio
  S->>K: Borra la clave sin comercio
  S->>K: Guarda la información con el comercio
  S-->>C: HTTP 200 con los tokens
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y `username`, y llama al handler. [CheckIdTokenController.java · 67-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CheckIdTokenController.java#L67-L71)
2. El handler toma la segunda parte de `Authorization`, descifra `username` con RSA y lo pasa a minúsculas; después descifra el token de refresco con AES. [CheckIdTokenHandler.java · 75-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L75-L88)
3. Pide tokens nuevos a Cognito con el token de refresco. Ver [Llamada a Cognito](#llamada-a-cognito). [CheckIdTokenHandler.java · 86-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L86-L88)
4. Cognito devuelve el token de acceso y el de identidad. [CognitoRepository.java · 167-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L167-L175)
5. Cifra el token de acceso y lee `custom:commerce` del de identidad; si no está, responde 400 `"15"`. [CheckIdTokenHandler.java · 89-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L89-L92), [CheckIdTokenService.java · 30-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/CheckIdTokenService.java#L30-L41)
6. Busca en la caché la información del usuario con el `username` cifrado y el comercio. [CheckIdTokenHandler.java · 106-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L106-L109)
7. La librería de caché devuelve la información, o nada. Si la encuentra, actualiza `updateDate` y la guarda. [CheckIdTokenHandler.java · 110-112](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L110-L112)
8. Si no la encuentra, la busca con el comercio vacío. [CheckIdTokenHandler.java · 113-115](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L113-L115)
9. Si la encuentra sin comercio, pide a Cognito el usuario con `adminGetUser`. [CheckIdTokenHandler.java · 116-118](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L116-L118)
10. Cognito devuelve el documento y el comercio. [CognitoRepository.java · 201-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L201-L221)
11. Borra la clave tipo de documento + número + `-`, la que no tiene comercio. [CheckIdTokenHandler.java · 119-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L119-L124)
12. Guarda la información con el comercio de Cognito y la fecha actual, en la clave con comercio. [CheckIdTokenHandler.java · 125-127](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L125-L127)
13. Responde 200 con los tokens. [CheckIdTokenController.java · 77-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CheckIdTokenController.java#L77-L79)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al verificar el token de identidad
  A["Llega la petición"] --> B{"¿Trae Authorization y username?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se descifran usuario y token?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿Cognito renueva?"}
  D -->|"Token vencido o no válido"| R09["HTTP 401, 09"]
  D -->|"Otro rechazo"| R10["HTTP 400, 10"]
  D -->|Sí| E{"¿El token de identidad trae comercio?"}
  E -->|No| R15["HTTP 400, 15"]
  E -->|Sí| F{"¿Hay caché con el comercio?"}
  F -->|Sí| G["Actualiza updateDate"]
  F -->|No| H{"¿Hay caché sin comercio?"}
  H -->|No| R200["HTTP 200"]
  H -->|Sí| I{"¿Cognito encuentra el usuario?"}
  I -->|No| R412["HTTP 412, 10 o 400, 06"]
  I -->|Sí| J["Borra la clave sin comercio y guarda con comercio"]
  G --> R200
  J --> R200
```

Si la caché no responde en cualquiera de esos pasos, responde 500 `"12"`. [SaveUserInfoCacheService.java · 35-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SaveUserInfoCacheService.java#L35-L41), [DeleteUserInfoCacheService.java · 34-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/DeleteUserInfoCacheService.java#L34-L41)

### Llamada a Cognito

Usa el SDK de AWS (`CognitoIdentityProviderClient`), no una URL. [CognitoConfiguration.java · 20-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/cognito/CognitoConfiguration.java#L20-L26)

| Operación | Parámetros | Qué lee | Si Cognito la rechaza |
|---|---|---|---|
| `initiateAuth` | `clientId`, `authFlow` `REFRESH_TOKEN_AUTH`, `REFRESH_TOKEN` descifrado, `SECRET_HASH` con el usuario y `clientMetadata` con valores vacíos | `accessToken`, `idToken` y `expiresIn` | `NotAuthorizedException` → 401 `"09"` o 400 `"10"` |
| `adminGetUser` | `userPoolId` y el usuario descifrado | Documento y comercio | `UserNotFoundException` → 412 `"10"`; `NotAuthorizedException` → 400 `"06"` |

[CognitoRepository.java · 123-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L123-L175), [CognitoRepository.java · 201-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L201-L221), [RefreshTokenService.java · 42-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/RefreshTokenService.java#L42-L54)

### Información movida en la caché

Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

La lectura va por la librería `dale-portal-lib-redis-utilities` con el usuario cifrado y el comercio. El borrado y la escritura van por Jedis: borra la clave tipo de documento + número + `-`, con el tipo como lo devuelve Cognito, y guarda con la clave del `userId` guardado + `-` + comercio. [UserCacheLibrary.java · 47-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L47-L55), [CheckIdTokenHandler.java · 119-127](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L119-L127), [UserInfoRedisRepository.java · 43-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L43-L59)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `CheckIdTokenController` | Recibe `POST /check-id-token` y arma la respuesta | [CheckIdTokenController.java · 64-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CheckIdTokenController.java#L64-L80) |
| `CheckIdTokenHandler` | Orquesta la renovación, la revisión del comercio y la caché | [CheckIdTokenHandler.java · 75-135](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L75-L135) |
| `CheckIdTokenService` | Exige `custom:commerce` en el token de identidad | [CheckIdTokenService.java · 30-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/CheckIdTokenService.java#L30-L41) |
| `RefreshTokenService` | Llama a Cognito y traduce su rechazo | [RefreshTokenService.java · 42-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/RefreshTokenService.java#L42-L54) |
| `UserCacheLibrary` | Lee la información con la librería de Redis | [UserCacheLibrary.java · 47-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L47-L78) |
| `SaveUserInfoCacheService` y `DeleteUserInfoCacheService` | Guardan y borran claves en Redis | [SaveUserInfoCacheService.java · 35-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SaveUserInfoCacheService.java#L35-L41), [DeleteUserInfoCacheService.java · 34-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/DeleteUserInfoCacheService.java#L34-L41) |
| `RefreshTokenExceptionHandler` y `TokenExceptionHandler` | Responden 401 o 400 | [RefreshTokenExceptionHandler.java · 26-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/RefreshTokenExceptionHandler.java#L26-L42), [TokenExceptionHandler.java · 27-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/TokenExceptionHandler.java#L27-L35) |
