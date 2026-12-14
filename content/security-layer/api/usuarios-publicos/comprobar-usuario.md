---
title: Comprobar usuario
summary: Versión pública de Comprobar existencia. Exige el client id de Cognito cifrado y responde las mismas cuatro comprobaciones.
---
# Comprobar usuario

Dice si ya hay usuarios en Cognito con el nombre de usuario, el correo o el celular que llegan, y si el correo es el del usuario. Hace lo mismo que [Comprobar existencia](../usuarios/comprobar-existencia.md), pero es una ruta pública: exige que quien llama envíe el client id de Cognito cifrado con RSA.

`POST /v1/security-layer/public/session/user-exists`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `clientid` | Texto | Sí | El client id de Cognito, cifrado con RSA. Descifrado, debe ser igual a `aws.cognito.client-id` |

Es un `@Header` sin `@Nullable`: si falta, Micronaut responde HTTP 400. El handler también revisa que no sea `null`, pero ese caso no llega a ocurrir. [UserPublicController.java · 50-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserPublicController.java#L50-L52), [UserValidateExistsHandler.java · 48-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserValidateExistsHandler.java#L48-L57)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | No | Nombre de usuario en Cognito, cifrado con RSA. Obligatorio si `usernameAndEmail` es `true` |
| `email` | Texto | No | Correo, cifrado con RSA. Obligatorio si `usernameAndEmail` es `true` |
| `phoneNumber` | Texto | No | Celular de 10 dígitos sin indicativo, cifrado con RSA |
| `usernameAndEmail` | Booleano | No | Si es `true`, compara el correo con el del usuario. Por defecto `false` |

`UserExistData` no tiene validaciones, aunque el body lleva `@Valid`. [UserExistData.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UserExistData.java#L24-L28), [UserExistModel.java · 25-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UserExistModel.java#L25-L33)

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
| 200 | — | Devuelve las cuatro comprobaciones |
| 400 | — | Falta `clientid` o el body. Responde Micronaut |
| 400 | `"01"` | `clientid` o un dato del body no se descifran con RSA |
| 400 | `"14"` | `clientid` descifrado no es igual a `aws.cognito.client-id`. `message`: `INVALID CLIENT ID` |
| 400 | `"03"` | `usernameAndEmail` es `true` y falta `username` o `email` |
| 412 | `"10"` | `usernameAndEmail` es `true` y el usuario no existe en Cognito. `message`: `USER NOT FOUND` |
| 400 | `"06"` | `usernameAndEmail` es `true` y Cognito responde `NotAuthorizedException`. `message`: `INVALID TOKEN` |
| 500 | — | Otro error de Cognito. Texto plano |

[ClientIdExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/ClientIdExceptionHandler.java#L26-L35), [UserValidateExistsService.java · 89-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L89-L102)

### Ejemplos

**Salida · lo que responde**

```json
{
  "emailExist": true,
  "usernameExist": true,
  "phoneNumberExist": false,
  "usernameAndEmailExist": true
}
```

Cada campo está explicado en [Comprobar existencia](../usuarios/comprobar-existencia.md#ejemplos). [ExistDto.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dto/ExistDto.java#L18-L23)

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
  accTitle: Comprobación pública de un usuario
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  C->>S: POST /public/session/user-exists con clientid y body
  S->>S: Descifra clientid y lo compara con aws.cognito.client-id
  S->>S: Descifra con RSA los datos del body
  S->>G: listUsers por correo, celular y usuario
  G-->>S: Listas de usuarios
  S->>G: adminGetUser, si usernameAndEmail es true
  G-->>S: Correo del usuario
  S-->>C: HTTP 200 con las cuatro comprobaciones
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y el body, y llama al handler con el `clientid`. [UserPublicController.java · 50-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserPublicController.java#L50-L59)
2. El handler descifra `clientid` con RSA; si no es igual a `aws.cognito.client-id`, responde 400 `"14"`. [UserValidateExistsHandler.java · 48-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserValidateExistsHandler.java#L48-L57)
3. Descifra con RSA cada dato del body que no sea `null`. [UserValidateExistsHandler.java · 59-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserValidateExistsHandler.java#L59-L71)
4. Busca en Cognito usuarios con el correo, el celular con `+57` y el nombre de usuario que llegaron. [UserValidateExistsService.java · 47-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L47-L87)
5. Cognito devuelve una lista por cada búsqueda. [UserValidateExistsDaoCognito.java · 44-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L44-L74)
6. Si `usernameAndEmail` es `true`, pide el usuario con `adminGetUser`. [UserValidateExistsService.java · 89-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L89-L95)
7. Compara el correo de Cognito con el que llegó. [UserValidateExistsService.java · 96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L96)
8. Responde 200 con las cuatro comprobaciones. [UserPublicController.java · 59-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserPublicController.java#L59-L71)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al comprobar un usuario por la ruta pública
  A["Llega la petición"] --> B{"¿Trae clientid y body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿clientid se descifra?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿Es igual a aws.cognito.client-id?"}
  D -->|No| R14["HTTP 400, 14"]
  D -->|Sí| E{"¿Se descifran los datos?"}
  E -->|No| R01B["HTTP 400, 01"]
  E -->|Sí| F{"¿usernameAndEmail es true?"}
  F -->|No| R200["HTTP 200"]
  F -->|Sí| G{"¿Llegan usuario y correo, y Cognito encuentra el usuario?"}
  G -->|"Falta un dato"| R03["HTTP 400, 03"]
  G -->|"No existe"| R10["HTTP 412, 10"]
  G -->|Sí| R200
```

### Llamada a Cognito

Las mismas operaciones de [Comprobar existencia](../usuarios/comprobar-existencia.md#llamada-a-cognito): tres `listUsers` con los filtros `email`, `phone_number` y `username`, y `adminGetUser` si se pide comparar el correo. [UserValidateExistsDaoCognito.java · 44-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L44-L74)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `UserPublicController` | Recibe `POST /public/session/user-exists` | [UserPublicController.java · 48-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserPublicController.java#L48-L72) |
| `UserValidateExistsHandler` | Valida el client id, descifra los datos y llama al servicio | [UserValidateExistsHandler.java · 41-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserValidateExistsHandler.java#L41-L71) |
| `UserValidateExistsService` | Hace las cuatro comprobaciones | [UserValidateExistsService.java · 47-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L47-L102) |
| `ClientIdExceptionHandler` | Responde 400 con el estado `"14"` | [ClientIdExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/ClientIdExceptionHandler.java#L26-L35) |
