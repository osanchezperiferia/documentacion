---
title: Cerrar sesión
summary: Cierra la sesión del usuario dueño del token de acceso, en Cognito, en la tabla de acceso y en la caché.
---
# Cerrar sesión

Cierra la sesión del usuario que envía su token de acceso. Invalida en Cognito todos sus tokens, deja en cero el vencimiento de su login en la tabla de acceso y borra su información de la caché de Redis. No devuelve cuerpo.

`POST /v1/security-layer/logout`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `Authorization` | Texto | Sí | `Bearer` seguido de un espacio y el token de acceso cifrado con AES, como lo entregó [Iniciar sesión](../login/login.md) |

Es un `@Header` sin `@Nullable`: si falta, Micronaut responde HTTP 400. [LogoutController.java · 76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LogoutController.java#L76)

El handler toma lo que va después del primer espacio. Si no hay segunda parte, responde 400 `"06"`. [LogoutTokenHandler.java · 45-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTokenHandler.java#L45-L57)

No recibe body ni parámetros.

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | La sesión se cerró. Sin cuerpo |
| 400 | — | Falta la cabecera `Authorization`. Responde Micronaut |
| 400 | `"01"` | El token no se descifra con AES |
| 400 | `"06"` | `Authorization` no trae segunda parte, o Cognito rechaza el token en `getUser` o en `globalSignOut`. `message`: `INVALID TOKEN` |
| 500 | `"12"` | No hay conexión con la caché de Redis al borrar. `message`: `DISABLED CACHE` |
| 500 | — | Otro error sin manejador, por ejemplo de DynamoDB. Texto plano |

El método del controlador es `void`, así que el éxito es un 200 sin cuerpo. [LogoutController.java · 69-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LogoutController.java#L69-L78)

### Ejemplos

**Salida · lo que responde** cuando el token ya no es válido:

```json
{
  "statusCode": "06",
  "message": "INVALID TOKEN"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Cierre de sesión con el token de acceso
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant L as Tabla de acceso
  participant K as Caché Redis
  C->>S: POST /logout con Authorization
  S->>S: Toma la segunda parte y la descifra con AES
  S->>G: getUser con el token de acceso
  G-->>S: Atributos del usuario
  S->>G: globalSignOut con el token de acceso
  S->>L: Busca la fila del usuario por username-index
  S->>L: Guarda la fila con expirationDate en 0
  S->>K: Borra la información del usuario
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y llama al handler. [LogoutController.java · 76-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LogoutController.java#L76-L77)
2. El handler separa `Authorization` por el espacio, toma la segunda parte y la descifra con AES. [LogoutTokenHandler.java · 45-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTokenHandler.java#L45-L51)
3. Pide a Cognito los atributos del usuario con el token de acceso. [LogoutTokenHandler.java · 60-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTokenHandler.java#L60-L61), [CognitoRepository.java · 178-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L178-L192)
4. Cognito devuelve el usuario, su documento y su comercio. [CognitoRepository.java · 223-267](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L223-L267)
5. Pide a Cognito invalidar todos los tokens del usuario. [LogoutTokenCognitoRepository.java · 34-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/LogoutTokenCognitoRepository.java#L34-L41)
6. Busca en la tabla de acceso la fila del usuario, con su nombre en SHA-256. [LogoutStoreService.java · 46-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/LogoutStoreService.java#L46-L49)
7. Guarda la fila con `expirationDate` en `0`, así [Iniciar sesión](../login/login.md) ya no la ve vigente. [LoginStoreRepositoryDynamodb.java · 46-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/LoginStoreRepositoryDynamodb.java#L46-L52)
8. Borra de Redis la clave tipo de documento + número + `-` + comercio. [LogoutTemplateHandler.java · 48-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTemplateHandler.java#L48-L57)
9. Responde 200 sin cuerpo. [LogoutController.java · 76-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LogoutController.java#L76-L78)

Los pasos 3 a 8 son el mismo `doLogout` que usa [Cerrar sesión por usuario](logoff.md). [LogoutTemplateHandler.java · 31-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTemplateHandler.java#L31-L37)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al cerrar una sesión con el token
  A["Llega la petición"] --> B{"¿Trae Authorization?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Tiene segunda parte?"}
  C -->|No| R06["HTTP 400, 06"]
  C -->|Sí| D{"¿Se descifra con AES?"}
  D -->|No| R01["HTTP 400, 01"]
  D -->|Sí| E{"¿Cognito acepta el token en getUser?"}
  E -->|No| R06B["HTTP 400, 06"]
  E -->|Sí| F{"¿Cognito acepta el globalSignOut?"}
  F -->|No| R06C["HTTP 400, 06"]
  F -->|Sí| G{"¿Se actualiza la tabla de acceso?"}
  G -->|No| R500["HTTP 500, texto plano"]
  G -->|Sí| H{"¿Se borra en Redis?"}
  H -->|No| R12["HTTP 500, 12"]
  H -->|Sí| R200["HTTP 200"]
```

Si falla un paso, los anteriores no se deshacen. Por ejemplo, si Redis no responde, Cognito ya invalidó los tokens y la tabla ya tiene el vencimiento en cero.

### Llamada a Cognito

Usa el SDK de AWS (`CognitoIdentityProviderClient`), no una URL. [CognitoConfiguration.java · 20-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/cognito/CognitoConfiguration.java#L20-L26)

| Operación | Parámetros | Qué lee | Si Cognito la rechaza |
|---|---|---|---|
| `getUser` | `accessToken`: el token descifrado | Nombre de usuario y atributos | `NotAuthorizedException` → 400 `"06"` |
| `globalSignOut` | `accessToken`: el token descifrado | Nada | `NotAuthorizedException` → 400 `"06"` |

[CognitoRepository.java · 178-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L178-L192), [LogoutTokenCognitoRepository.java · 34-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/LogoutTokenCognitoRepository.java#L34-L41)

### Caché borrada

Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

La clave que borra es el tipo de documento tal como lo devuelve Cognito, más el número, `-` y el comercio. [Iniciar sesión](../login/login.md#información-guardada-en-la-caché) guarda la clave con el tipo de documento en minúsculas, así que las dos solo coinciden si Cognito lo guarda en minúsculas. [LogoutTemplateHandler.java · 48-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTemplateHandler.java#L48-L57), [LoginHandler.java · 316-318](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LoginHandler.java#L316-L318)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `LogoutController.logout` | Recibe `POST /logout` | [LogoutController.java · 69-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LogoutController.java#L69-L78) |
| `LogoutTokenHandler` | Descifra el token y llama a `doLogout` | [LogoutTokenHandler.java · 45-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTokenHandler.java#L45-L67) |
| `LogoutTemplateHandler` | Pasos comunes: usuario, cierre en Cognito, tabla de acceso y caché | [LogoutTemplateHandler.java · 31-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTemplateHandler.java#L31-L57) |
| `LogoutTokenCognitoRepository` | Llama a `globalSignOut` | [LogoutTokenCognitoRepository.java · 34-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/LogoutTokenCognitoRepository.java#L34-L41) |
| `LogoutStoreService` | Pone en cero el vencimiento del login | [LogoutStoreService.java · 46-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/LogoutStoreService.java#L46-L50) |
| `DeleteUserInfoCacheService` | Borra la clave en Redis | [DeleteUserInfoCacheService.java · 34-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/DeleteUserInfoCacheService.java#L34-L41) |
| `TokenExceptionHandler` | Responde 400 con el estado del token | [TokenExceptionHandler.java · 27-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/TokenExceptionHandler.java#L27-L35) |
| Tabla `dale-portal_logins` | Tabla de acceso, consultada por `username-index`. Ver [Datos](../../arquitectura/datos.md) | [LoginStoreDynamodbTable.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/LoginStoreDynamodbTable.java#L24-L25) |
