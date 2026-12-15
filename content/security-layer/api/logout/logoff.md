---
title: Cerrar sesión por usuario
summary: Cierra la sesión de un usuario por su nombre, sin su token. Lo usa un cliente que conoce el client id de Cognito.
---
# Cerrar sesión por usuario

Cierra la sesión de un usuario sin necesitar su token. Quien llama prueba que es un cliente autorizado enviando el client id de Cognito cifrado con RSA. Después hace el mismo cierre que [Cerrar sesión](logout.md): Cognito, tabla de acceso y caché. No devuelve cuerpo.

`POST /v1/security-layer/logoff`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `clientid` | Texto | Sí | El client id de Cognito, cifrado con RSA. Descifrado, debe ser igual a la propiedad `aws.cognito.client-id` |

Es un `@Header` sin `@Nullable`: si falta, Micronaut responde HTTP 400. [LogoutController.java · 93-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LogoutController.java#L93-L94)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | Sí | Nombre de usuario en Cognito, cifrado con RSA |

`UsernameData` no tiene validaciones y el body no lleva `@Valid`: el único control de `username` es su descifrado con RSA. [UsernameData.java · 16-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UsernameData.java#L16-L21), [LogoutUsernameHandler.java · 51-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutUsernameHandler.java#L51-L53)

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
| 200 | — | La sesión se cerró. Sin cuerpo |
| 400 | — | Falta la cabecera `clientid` o el body. Responde Micronaut |
| 400 | `"01"` | `clientid` o `username` no se descifran con RSA |
| 400 | `"06"` | Cognito responde `NotAuthorizedException` al buscar el usuario. `message`: `INVALID TOKEN` |
| 412 | `"10"` | El usuario no existe en Cognito. `message`: `USER NOT FOUND` |
| 500 | `"12"` | No hay conexión con la caché de Redis al borrar. `message`: `DISABLED CACHE` |
| 500 | `"13"` | Cognito rechaza el cierre de sesión. `message`: `CANNOT LOGOUT` |
| 500 | `"14"` | `clientid` descifrado no es igual a `aws.cognito.client-id`. `message`: `INVALID CLIENT ID` |
| 500 | — | Otro error sin manejador, por ejemplo de DynamoDB. Texto plano |

Los estados `"13"` y `"14"` salen con `UserLogoutException`, que su manejador responde con HTTP 500. [UserLogoutExceptionHandler.java · 27-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserLogoutExceptionHandler.java#L27-L34)

### Ejemplos

**Salida · lo que responde** cuando el client id no coincide:

```json
{
  "statusCode": "14",
  "message": "INVALID CLIENT ID"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Cierre de sesión por nombre de usuario
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant L as Tabla de acceso
  participant K as Caché Redis
  C->>S: POST /logoff con clientid y body
  S->>S: Descifra clientid con RSA y lo compara con aws.cognito.client-id
  S->>S: Descifra username con RSA
  S->>G: adminGetUser con el usuario
  G-->>S: Atributos del usuario
  S->>G: adminUserGlobalSignOut con el usuario
  S->>L: Busca la fila del usuario por username-index
  S->>L: Guarda la fila con expirationDate en 0
  S->>K: Borra la información del usuario
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y el body, y llama al handler. [LogoutController.java · 93-96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LogoutController.java#L93-L96)
2. Descifra `clientid` con RSA. Si no es igual a `aws.cognito.client-id`, responde 500 `"14"`. [LogoutUsernameHandler.java · 58-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutUsernameHandler.java#L58-L62)
3. Descifra `username` con RSA. [LogoutUsernameHandler.java · 53-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutUsernameHandler.java#L53-L55)
4. Pide a Cognito el usuario con `adminGetUser` y el user pool de `aws.cognito.user-pool-id`. [CognitoRepository.java · 201-210](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L201-L210)
5. Cognito devuelve el usuario, su documento y su comercio; si no existe, responde 412 `"10"`. [CognitoRepository.java · 211-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L211-L221)
6. Pide a Cognito invalidar todos los tokens del usuario. [LogoutUsernameCognitoRepository.java · 38-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/LogoutUsernameCognitoRepository.java#L38-L47)
7. Busca en la tabla de acceso la fila del usuario, con su nombre en SHA-256. [LogoutStoreService.java · 46-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/LogoutStoreService.java#L46-L49)
8. Guarda la fila con `expirationDate` en `0`. [LoginStoreRepositoryDynamodb.java · 46-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/dynamodb/LoginStoreRepositoryDynamodb.java#L46-L52)
9. Borra de Redis la clave tipo de documento + número + `-` + comercio. [LogoutTemplateHandler.java · 48-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTemplateHandler.java#L48-L57)
10. Responde 200 sin cuerpo. [LogoutController.java · 93-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LogoutController.java#L93-L97)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al cerrar una sesión por usuario
  A["Llega la petición"] --> B{"¿Trae clientid y body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿clientid se descifra?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿Es igual a aws.cognito.client-id?"}
  D -->|No| R14["HTTP 500, 14"]
  D -->|Sí| E{"¿username se descifra?"}
  E -->|No| R01B["HTTP 400, 01"]
  E -->|Sí| F{"¿Cognito encuentra el usuario?"}
  F -->|"No existe"| R10["HTTP 412, 10"]
  F -->|"No autorizado"| R06["HTTP 400, 06"]
  F -->|Sí| G{"¿Cognito cierra la sesión?"}
  G -->|No| R13["HTTP 500, 13"]
  G -->|Sí| H{"¿Se actualiza la tabla de acceso?"}
  H -->|No| R500["HTTP 500, texto plano"]
  H -->|Sí| I{"¿Se borra en Redis?"}
  I -->|No| R12["HTTP 500, 12"]
  I -->|Sí| R200["HTTP 200"]
```

Si falla un paso, los anteriores no se deshacen.

### Llamada a Cognito

Usa el SDK de AWS (`CognitoIdentityProviderClient`), no una URL. Las dos operaciones son administrativas y usan el user pool de `aws.cognito.user-pool-id`. [LogoutUsernameCognitoRepository.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/LogoutUsernameCognitoRepository.java#L25-L26)

| Operación | Parámetros | Qué lee | Si Cognito la rechaza |
|---|---|---|---|
| `adminGetUser` | `userPoolId` y `username` descifrado | Nombre de usuario y atributos | `UserNotFoundException` → 412 `"10"`; `NotAuthorizedException` → 400 `"06"` |
| `adminUserGlobalSignOut` | `userPoolId` y `username` descifrado | Nada | Cualquier `SdkException` → 500 `"13"` |

[CognitoRepository.java · 201-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L201-L221), [LogoutUsernameCognitoRepository.java · 38-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/LogoutUsernameCognitoRepository.java#L38-L47)

### Caché borrada

Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

La clave es la misma que borra [Cerrar sesión](logout.md#caché-borrada): el tipo de documento como lo devuelve Cognito, el número, `-` y el comercio. [LogoutTemplateHandler.java · 48-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTemplateHandler.java#L48-L57)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `LogoutController.logOutWithUsername` | Recibe `POST /logoff` | [LogoutController.java · 90-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/LogoutController.java#L90-L97) |
| `UsernameData` | Body con `username` | [UsernameData.java · 16-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UsernameData.java#L16-L21) |
| `LogoutUsernameHandler` | Valida el client id, descifra el usuario y llama a `doLogout` | [LogoutUsernameHandler.java · 51-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutUsernameHandler.java#L51-L73) |
| `LogoutTemplateHandler` | Pasos comunes: usuario, cierre en Cognito, tabla de acceso y caché | [LogoutTemplateHandler.java · 31-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/LogoutTemplateHandler.java#L31-L57) |
| `LogoutUsernameCognitoRepository` | Llama a `adminUserGlobalSignOut` | [LogoutUsernameCognitoRepository.java · 38-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/LogoutUsernameCognitoRepository.java#L38-L47) |
| `UserLogoutExceptionHandler` | Responde 500 con los estados `"13"` y `"14"` | [UserLogoutExceptionHandler.java · 27-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserLogoutExceptionHandler.java#L27-L34) |
| `UserStateExceptionHandler` | Responde 412 con el estado `"10"` | [UserStateExceptionHandler.java · 27-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserStateExceptionHandler.java#L27-L35) |
| Tabla `dale-portal_logins` | Tabla de acceso. Ver [Datos](../../arquitectura/datos.md) | [LoginStoreDynamodbTable.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/LoginStoreDynamodbTable.java#L24-L25) |
