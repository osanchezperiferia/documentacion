---
title: Comprobar existencia
summary: Dice si ya hay usuarios en Cognito con un nombre de usuario, un correo o un celular, y si un usuario tiene un correo dado.
---
# Comprobar existencia

Dice si ya hay usuarios en Cognito con el nombre de usuario, el correo o el celular que llegan, cada uno por aparte. Si se pide, también dice si el correo que llega es el del usuario. Los tres datos llegan cifrados con RSA y cualquiera puede faltar. Es la versión sin `clientid` de [Comprobar usuario](../usuarios-publicos/comprobar-usuario.md).

`POST /v1/security-layer/session/user-exists`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | No | Nombre de usuario en Cognito, cifrado con RSA. Obligatorio si `usernameAndEmail` es `true` |
| `email` | Texto | No | Correo, cifrado con RSA. Obligatorio si `usernameAndEmail` es `true` |
| `phoneNumber` | Texto | No | Celular de 10 dígitos sin indicativo, cifrado con RSA |
| `usernameAndEmail` | Booleano | No | Si es `true`, compara el correo con el del usuario. Por defecto `false` |

`UserExistData` no tiene validaciones, aunque el body lleva `@Valid`. Si `usernameAndEmail` es `true`, el modelo exige `username` y `email` con 400 `"03"`. [UserExistData.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UserExistData.java#L24-L28), [UserExistModel.java · 25-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UserExistModel.java#L25-L33)

No recibe cabeceras: el controlador pasa `null` como `clientid`, así que no se valida. [UserController.java · 110-111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L110-L111)

**Entrada · lo que recibe**

```json
{
  "username": "<cc1000000001 cifrado con RSA>",
  "email": "<ana.prueba@example.test cifrado con RSA>",
  "phoneNumber": "<3000000000 cifrado con RSA>",
  "usernameAndEmail": true
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Devuelve las cuatro respuestas |
| 400 | — | Falta el body. Responde Micronaut |
| 400 | `"01"` | Un dato no se descifra con RSA |
| 400 | `"03"` | `usernameAndEmail` es `true` y falta `username` o `email`. `message`: `User must be entered` o `Email must be entered` |
| 412 | `"10"` | `usernameAndEmail` es `true` y el usuario no existe en Cognito. `message`: `USER NOT FOUND` |
| 400 | `"06"` | `usernameAndEmail` es `true` y Cognito responde `NotAuthorizedException`. `message`: `INVALID TOKEN` |
| 500 | — | Otro error de Cognito. Texto plano |

El servicio espera `UserNotFoundException` de Cognito para responder `false`, pero `adminGetUser` ya la convirtió en el estado `"10"`, que responde 412. [UserValidateExistsService.java · 89-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L89-L102), [CognitoRepository.java · 218-219](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L218-L219)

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

| Campo | Qué es |
|---|---|
| `emailExist` | Hay al menos un usuario con ese correo. `false` si no llegó |
| `usernameExist` | Hay un usuario con ese nombre. `false` si no llegó |
| `phoneNumberExist` | Hay un usuario con `+57` + ese celular. `false` si no llegó o está en la lista de exclusión |
| `usernameAndEmailExist` | El correo del usuario es igual al que llegó, sin mayúsculas ni espacios de más. `false` si `usernameAndEmail` no es `true` |

[ExistDto.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dto/ExistDto.java#L18-L23), [UserValidateExistsService.java · 47-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L47-L102)

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Comprobación de existencia de un usuario
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  C->>S: POST /session/user-exists con el body
  S->>S: Descifra con RSA los datos que llegan
  S->>G: listUsers filtrando por email
  G-->>S: Lista de usuarios
  S->>G: listUsers filtrando por phone_number
  G-->>S: Lista de usuarios
  S->>G: listUsers filtrando por username
  G-->>S: Lista de usuarios
  S->>G: adminGetUser, si usernameAndEmail es true
  G-->>S: Correo del usuario
  S-->>C: HTTP 200 con las cuatro respuestas
```

**Paso a paso del diagrama**

1. El controlador recibe el body y llama al handler con `clientid` en `null`. [UserController.java · 108-111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L108-L111)
2. El handler descifra con RSA cada dato que no sea `null` y arma el modelo. [UserValidateExistsHandler.java · 41-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserValidateExistsHandler.java#L41-L71)
3. Si llegó correo, busca usuarios con ese `email`. [UserValidateExistsService.java · 62-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L62-L67)
4. Cognito devuelve la lista. [UserValidateExistsDaoCognito.java · 55-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L55-L63)
5. Si llegó celular y no está en `user.exist.excludeNumberPhone.list` con la lista activa, busca `phone_number` igual a `+57` + celular. [UserValidateExistsService.java · 69-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L69-L79)
6. Cognito devuelve la lista. [UserValidateExistsDaoCognito.java · 66-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L66-L74)
7. Si llegó usuario, busca usuarios con ese `username`. [UserValidateExistsService.java · 81-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L81-L87)
8. Cognito devuelve la lista. [UserValidateExistsDaoCognito.java · 44-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L44-L52)
9. Si `usernameAndEmail` es `true`, pide el usuario con `adminGetUser`. [UserValidateExistsService.java · 89-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L89-L95)
10. Compara el correo de Cognito con el que llegó. [UserValidateExistsService.java · 96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L96)
11. Responde 200 con las cuatro respuestas. [UserController.java · 123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L123)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al comprobar existencia
  A["Llega la petición"] --> B{"¿Se descifran los datos?"}
  B -->|No| R01["HTTP 400, 01"]
  B -->|Sí| C{"¿usernameAndEmail es true sin usuario o correo?"}
  C -->|Sí| R03["HTTP 400, 03"]
  C -->|No| D["Busca correo, celular y usuario en Cognito"]
  D --> E{"¿usernameAndEmail es true?"}
  E -->|No| R200["HTTP 200"]
  E -->|Sí| F{"¿Cognito encuentra el usuario?"}
  F -->|No| R10["HTTP 412, 10"]
  F -->|Sí| G["Compara el correo"]
  G --> R200
```

### Llamada a Cognito

Usa el SDK de AWS. Todas las operaciones usan el `userPoolId` de `aws.cognito.user-pool-id`. [UserValidateExistsDaoCognito.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L36-L38)

| Operación | Filtro o parámetro | Qué lee |
|---|---|---|
| `listUsers` | `email = "<correo>"` | Si la lista trae algún usuario |
| `listUsers` | `phone_number = "+57<celular>"` | Si la lista trae algún usuario |
| `listUsers` | `username = "<usuario>"` | Si la lista trae algún usuario |
| `adminGetUser` | `username` | El correo del usuario |

Las propiedades `user.exist.excludeNumberPhone.enable` y `user.exist.excludeNumberPhone.list` no están en `application.yml`; vienen de Parameter Store. [UserValidateExistsService.java · 26-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L26-L30)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `UserController.exist` | Recibe `POST /session/user-exists` | [UserController.java · 108-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L108-L124) |
| `UserExistData` | Body de la petición | [UserExistData.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UserExistData.java#L24-L28) |
| `UserValidateExistsHandler` | Descifra los datos y llama al servicio | [UserValidateExistsHandler.java · 41-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserValidateExistsHandler.java#L41-L71) |
| `UserExistModel` | Exige usuario y correo si se pide compararlos | [UserExistModel.java · 25-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UserExistModel.java#L25-L33) |
| `UserValidateExistsService` | Hace las cuatro comprobaciones | [UserValidateExistsService.java · 47-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L47-L102) |
| `UserValidateExistsDaoCognito` | Llama a `listUsers` | [UserValidateExistsDaoCognito.java · 44-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L44-L74) |
| `ExistDto` | Respuesta con las cuatro comprobaciones | [ExistDto.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dto/ExistDto.java#L18-L23) |
