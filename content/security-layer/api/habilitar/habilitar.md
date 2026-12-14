---
title: Habilitar usuario
summary: Habilita en Cognito la cuenta de un usuario que estaba deshabilitada.
---
# Habilitar usuario

Habilita en Cognito la cuenta de un usuario con la operación administrativa `adminEnableUser`. Es lo contrario de [Deshabilitar usuario](../deshabilitar/deshabilitar.md): el usuario vuelve a poder iniciar sesión. No cambia la tabla de acceso, así que un `lock` en `S` sigue bloqueando el inicio de sesión. No devuelve cuerpo.

`POST /v1/security-layer/enable`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | Sí | Nombre de usuario en Cognito, cifrado con RSA |

`UsernameData` no tiene anotaciones de validación, aunque el body lleva `@Valid`. Descifrado, el modelo exige que no esté vacío con 400 `"03"`. [EnableUserController.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/EnableUserController.java#L41), [UsernameData.java · 16-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UsernameData.java#L16-L21), [UsernameModel.java · 21-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UsernameModel.java#L21-L22)

No recibe cabeceras propias.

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
| 200 | — | La cuenta quedó habilitada. Sin cuerpo |
| 400 | — | Falta el body. Responde Micronaut |
| 400 | `"01"` | `username` no se descifra con RSA |
| 400 | `"03"` | `username` descifrado está vacío. `message`: `The username must be entered` |
| 500 | — | El usuario no existe en Cognito, u otro error de Cognito. Texto plano |

Cuando el usuario no existe, el servicio lanza `DisableUserException` con el estado `"10"`, la misma excepción de Deshabilitar usuario, que no tiene manejador y responde 500. [EnableUserService.java · 33-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/EnableUserService.java#L33-L39)

### Ejemplos

**Salida · lo que responde** cuando habilita: HTTP 200 sin cuerpo.

**Salida · lo que responde** cuando `username` llega vacío al descifrarlo:

```json
{
  "statusCode": "03",
  "message": "The username must be entered"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Habilitación de un usuario
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  C->>S: POST /enable con el body
  S->>S: Descifra username con RSA y arma el modelo
  S->>G: adminEnableUser con el usuario
  G-->>S: Respuesta vacía, o error
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El controlador recibe el body y llama al handler. [EnableUserController.java · 39-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/EnableUserController.java#L39-L44)
2. El handler descifra `username` con RSA y arma el modelo, que lo exige. [EnableUserHandler.java · 52-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/EnableUserHandler.java#L52-L54)
3. Pide a Cognito habilitar al usuario. Ver [Llamada a Cognito](#llamada-a-cognito). [EnableUserHandler.java · 56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/EnableUserHandler.java#L56), [EnableUserService.java · 33-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/EnableUserService.java#L33-L36)
4. Cognito responde; si el usuario no existe, el servicio lanza el error que termina en 500. [EnableUserService.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/EnableUserService.java#L37-L38)
5. Responde 200 sin cuerpo. [EnableUserController.java · 41-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/EnableUserController.java#L41-L45)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al habilitar un usuario
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿username se descifra?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿Está vacío?"}
  D -->|Sí| R03["HTTP 400, 03"]
  D -->|No| E{"¿Cognito habilita al usuario?"}
  E -->|"No existe u otro error"| R500["HTTP 500, texto plano"]
  E -->|Sí| R200["HTTP 200"]
```

### Llamada a Cognito

Usa el SDK de AWS. Llama a `adminEnableUser` con el `userPoolId` de `aws.cognito.user-pool-id` y el usuario descifrado. No lee nada de la respuesta. [EnableUserCognitoRepository.java · 41-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/EnableUserCognitoRepository.java#L41-L48)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `EnableUserController` | Recibe `POST /enable` | [EnableUserController.java · 22-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/EnableUserController.java#L22-L45) |
| `UsernameData` | Body de la petición | [UsernameData.java · 16-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UsernameData.java#L16-L21) |
| `EnableUserHandler` | Descifra el usuario y llama al servicio | [EnableUserHandler.java · 52-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/EnableUserHandler.java#L52-L56) |
| `UsernameModel` | Exige el usuario | [UsernameModel.java · 21-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UsernameModel.java#L21-L22) |
| `EnableUserService` | Llama al repositorio y traduce el usuario no encontrado | [EnableUserService.java · 33-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/EnableUserService.java#L33-L39) |
| `EnableUserCognitoRepository` | Llama a `adminEnableUser` | [EnableUserCognitoRepository.java · 41-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/EnableUserCognitoRepository.java#L41-L48) |
