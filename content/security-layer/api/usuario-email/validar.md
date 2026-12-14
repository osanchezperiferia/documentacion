---
title: Validar correo del usuario
summary: Responde 200 si el correo que llega es el del usuario en Cognito, y 412 si no lo es.
---
# Validar correo del usuario

Comprueba que el correo que llega es el que tiene en Cognito el usuario que llega. Es una ruta pública: exige el client id de Cognito cifrado con RSA. No devuelve cuerpo: responde 200 si el correo es del usuario y 412 si no lo es.

`POST /v1/security-layer/public/session/user-email-exists`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `clientid` | Texto | Sí | El client id de Cognito, cifrado con RSA. Descifrado, debe ser igual a `aws.cognito.client-id` |

Es un `@Header` sin `@Nullable`: si falta, Micronaut responde HTTP 400. [UserEmailController.java · 50-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserEmailController.java#L50-L52)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | Sí | Nombre de usuario en Cognito, cifrado con RSA |
| `email` | Texto | Sí | Correo que se compara, cifrado con RSA |
| `usernameAndEmail` | Booleano | Sí | Debe ser `true`; si no, la comparación no se hace y responde 412 |
| `phoneNumber` | Texto | No | Si llega, se descifra y se busca, pero no cambia la respuesta |

Es el mismo `UserExistData` de [Comprobar existencia](../usuarios/comprobar-existencia.md). Con `usernameAndEmail` en `true`, el modelo exige `username` y `email` con 400 `"03"`. [UserExistData.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UserExistData.java#L24-L28), [UserExistModel.java · 25-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UserExistModel.java#L25-L33)

**Entrada · lo que recibe**

```json
{
  "username": "<cc1000000001 cifrado con RSA>",
  "email": "<ana.prueba@example.test cifrado con RSA>",
  "usernameAndEmail": true
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | El correo es el del usuario. Sin cuerpo |
| 400 | — | Falta `clientid` o el body. Responde Micronaut |
| 400 | `"01"` | `clientid` o un dato del body no se descifran con RSA |
| 400 | `"14"` | `clientid` descifrado no es igual a `aws.cognito.client-id`. `message`: `INVALID CLIENT ID` |
| 400 | `"03"` | `usernameAndEmail` es `true` y falta `username` o `email` |
| 412 | `"09"` | El correo no es el del usuario, o `usernameAndEmail` no es `true`. `message`: `email o username don´t exist` |
| 412 | `"10"` | El usuario no existe en Cognito. `message`: `USER NOT FOUND` |
| 400 | `"06"` | Cognito responde `NotAuthorizedException`. `message`: `INVALID TOKEN` |
| 500 | — | Otro error de Cognito. Texto plano |

[UserEmailValidateExistsHandler.java · 43-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserEmailValidateExistsHandler.java#L43-L52), [UserEmailExceptionHandler.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserEmailExceptionHandler.java#L29-L32)

### Ejemplos

**Salida · lo que responde** cuando el correo es del usuario: HTTP 200 sin cuerpo.

**Salida · lo que responde** cuando no lo es:

```json
{
  "statusCode": "09",
  "message": "email o username don´t exist"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Validación del correo de un usuario
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  C->>S: POST /public/session/user-email-exists con clientid y body
  S->>S: Descifra clientid y lo compara con aws.cognito.client-id
  S->>S: Descifra con RSA los datos del body
  S->>G: listUsers por correo, celular y usuario
  G-->>S: Listas de usuarios
  S->>G: adminGetUser con el usuario
  G-->>S: Correo del usuario
  S-->>C: HTTP 200, o 412 si el correo no coincide
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y el body, y llama al handler. [UserEmailController.java · 50-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserEmailController.java#L50-L59)
2. El handler descifra `clientid`; si no es igual a `aws.cognito.client-id`, responde 400 `"14"`. [UserEmailValidateExistsHandler.java · 54-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserEmailValidateExistsHandler.java#L54-L62)
3. Descifra con RSA cada dato del body que no sea `null` y arma el modelo. [UserEmailValidateExistsHandler.java · 65-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserEmailValidateExistsHandler.java#L65-L77)
4. El servicio busca en Cognito el correo, el celular y el usuario, como en Comprobar existencia. [UserValidateExistsService.java · 47-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L47-L87)
5. Cognito devuelve una lista por cada búsqueda. [UserValidateExistsDaoCognito.java · 44-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L44-L74)
6. Con `usernameAndEmail` en `true`, pide el usuario con `adminGetUser`. [UserValidateExistsService.java · 89-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L89-L95)
7. Compara el correo de Cognito con el que llegó, sin mayúsculas ni espacios de más. [UserValidateExistsService.java · 96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L96)
8. Si no coincide, responde 412 `"09"`; si coincide, 200 sin cuerpo. [UserEmailValidateExistsHandler.java · 49-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserEmailValidateExistsHandler.java#L49-L51)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al validar el correo del usuario
  A["Llega la petición"] --> B{"¿Trae clientid y body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿clientid es válido?"}
  C -->|"No se descifra"| R01["HTTP 400, 01"]
  C -->|"No coincide"| R14["HTTP 400, 14"]
  C -->|Sí| D{"¿usernameAndEmail es true?"}
  D -->|No| R09["HTTP 412, 09"]
  D -->|Sí| E{"¿Llegan usuario y correo?"}
  E -->|No| R03["HTTP 400, 03"]
  E -->|Sí| F{"¿Cognito encuentra el usuario?"}
  F -->|No| R10["HTTP 412, 10"]
  F -->|Sí| G{"¿El correo coincide?"}
  G -->|No| R09B["HTTP 412, 09"]
  G -->|Sí| R200["HTTP 200"]
```

### Llamada a Cognito

Las mismas operaciones de [Comprobar existencia](../usuarios/comprobar-existencia.md#llamada-a-cognito). Solo la última, `adminGetUser`, decide la respuesta. [UserValidateExistsService.java · 47-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L47-L102)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `UserEmailController` | Recibe `POST /public/session/user-email-exists` | [UserEmailController.java · 48-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserEmailController.java#L48-L60) |
| `UserEmailValidateExistsHandler` | Valida el client id y responde 412 si el correo no coincide | [UserEmailValidateExistsHandler.java · 43-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserEmailValidateExistsHandler.java#L43-L78) |
| `UserValidateExistsService` | Hace las comprobaciones en Cognito | [UserValidateExistsService.java · 47-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L47-L102) |
| `UserEmailExceptionHandler` | Responde 412 con el estado `"09"` | [UserEmailExceptionHandler.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/UserEmailExceptionHandler.java#L29-L32) |
| `ClientIdExceptionHandler` | Responde 400 con el estado `"14"` | [ClientIdExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/ClientIdExceptionHandler.java#L26-L35) |
