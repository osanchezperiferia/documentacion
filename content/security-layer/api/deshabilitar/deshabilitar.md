---
title: Deshabilitar usuario
summary: Deshabilita en Cognito la cuenta de un usuario, que ya no podrá iniciar sesión.
---
# Deshabilitar usuario

Deshabilita en Cognito la cuenta de un usuario con la operación administrativa `adminDisableUser`. Un usuario deshabilitado no puede iniciar sesión: Cognito lo rechaza y [Iniciar sesión](../login/login.md) responde con el estado `"08"`. Es el mismo handler que usa el proceso [Deshabilitar usuario](../../procesos/deshabilitar-usuario.md), que llega por cola. No devuelve cuerpo.

`POST /v1/security-layer/disable`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | Sí | Nombre de usuario en Cognito, cifrado con RSA |

`UsernameData` no tiene anotaciones de validación, aunque el body lleva `@Valid`. Descifrado, el modelo exige que no esté vacío con 400 `"03"`. [DisableUserController.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/DisableUserController.java#L44), [UsernameData.java · 16-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UsernameData.java#L16-L21), [UsernameModel.java · 21-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UsernameModel.java#L21-L22)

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
| 200 | — | La cuenta quedó deshabilitada. Sin cuerpo |
| 400 | — | Falta el body. Responde Micronaut |
| 400 | `"01"` | `username` no se descifra con RSA |
| 400 | `"03"` | `username` descifrado está vacío. `message`: `The username must be entered` |
| 500 | — | El usuario no existe en Cognito, u otro error de Cognito. Texto plano |

Cuando el usuario no existe, el servicio lanza `DisableUserException` con el estado `"10"`, pero esa excepción no tiene manejador y responde 500. [DisableUserService.java · 33-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/DisableUserService.java#L33-L39)

### Ejemplos

**Salida · lo que responde** cuando deshabilita: HTTP 200 sin cuerpo.

**Salida · lo que responde** cuando `username` no se descifra:

```json
{
  "statusCode": "01",
  "message": "<mensaje de la librería de cifrado>"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Deshabilitación de un usuario
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  C->>S: POST /disable con el body
  S->>S: Descifra username con RSA y arma el modelo
  S->>G: adminDisableUser con el usuario
  G-->>S: Respuesta vacía, o error
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El controlador recibe el body y llama al handler. [DisableUserController.java · 41-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/DisableUserController.java#L41-L47)
2. El handler descifra `username` con RSA y arma el modelo, que lo exige. [DisableUserHandler.java · 52-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/DisableUserHandler.java#L52-L54)
3. Pide a Cognito deshabilitar al usuario. Ver [Llamada a Cognito](#llamada-a-cognito). [DisableUserHandler.java · 56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/DisableUserHandler.java#L56), [DisableUserService.java · 33-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/DisableUserService.java#L33-L36)
4. Cognito responde; si el usuario no existe, el servicio lanza el error que termina en 500. [DisableUserService.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/DisableUserService.java#L37-L38)
5. Responde 200 sin cuerpo. [DisableUserController.java · 44-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/DisableUserController.java#L44-L48)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al deshabilitar un usuario
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿username se descifra?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿Está vacío?"}
  D -->|Sí| R03["HTTP 400, 03"]
  D -->|No| E{"¿Cognito deshabilita al usuario?"}
  E -->|"No existe u otro error"| R500["HTTP 500, texto plano"]
  E -->|Sí| R200["HTTP 200"]
```

### Llamada a Cognito

Usa el SDK de AWS. Llama a `adminDisableUser` con el `userPoolId` de `aws.cognito.user-pool-id` y el usuario descifrado. No lee nada de la respuesta. [DisableUserCognitoRepository.java · 46-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/DisableUserCognitoRepository.java#L46-L52)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `DisableUserController` | Recibe `POST /disable` | [DisableUserController.java · 24-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/DisableUserController.java#L24-L48) |
| `UsernameData` | Body de la petición | [UsernameData.java · 16-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UsernameData.java#L16-L21) |
| `DisableUserHandler` | Descifra el usuario y llama al servicio | [DisableUserHandler.java · 52-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/DisableUserHandler.java#L52-L56) |
| `UsernameModel` | Exige el usuario | [UsernameModel.java · 21-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UsernameModel.java#L21-L22) |
| `DisableUserService` | Llama al repositorio y traduce el usuario no encontrado | [DisableUserService.java · 33-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/DisableUserService.java#L33-L39) |
| `DisableUserCognitoRepository` | Llama a `adminDisableUser` | [DisableUserCognitoRepository.java · 46-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/DisableUserCognitoRepository.java#L46-L52) |
