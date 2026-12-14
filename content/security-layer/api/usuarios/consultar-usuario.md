---
title: Consultar usuario
summary: Devuelve los datos del usuario dueño del token de acceso, con los datos personales cifrados para él.
---
# Consultar usuario

Devuelve los datos del usuario dueño del token de acceso, como los tiene Cognito. Antes de devolverlos cifra los datos personales con la librería de cifrado en tránsito: correo, celular, documento, usuario, género, fecha de nacimiento y fecha de expedición. El nombre, el apellido, el tipo de documento y el comercio van en claro.

`GET /v1/security-layer/session/user`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `Authorization` | Texto | Sí | `Bearer` seguido de un espacio y el token de acceso cifrado con AES |

Es un `@Header` sin `@Nullable`: si falta, Micronaut responde HTTP 400. [UserController.java · 68-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L68-L70)

No recibe body ni parámetros.

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Devuelve los datos del usuario |
| 400 | — | Falta `Authorization`. Responde Micronaut |
| 400 | `"06"` | `Authorization` no trae segunda parte, o Cognito rechaza el token. `message`: `INVALID TOKEN` |
| 400 | `"01"` | El token no se descifra con AES |
| 500 | — | La librería de cifrado en tránsito falla, u otro error sin manejador. Texto plano |

[UserHandler.java · 55-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserHandler.java#L55-L66), [CognitoRepository.java · 178-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L178-L192)

### Ejemplos

**Salida · lo que responde**

```json
{
  "username": "<cifrado en tránsito>",
  "typeDocument": "CC",
  "numberDocument": "<cifrado en tránsito>",
  "firstName": "Ana",
  "lastName": "Prueba",
  "email": "<cifrado en tránsito>",
  "phoneNumber": "<cifrado en tránsito>",
  "gender": "<cifrado en tránsito>",
  "birthDate": "<cifrado en tránsito>",
  "dateExpeditionId": "<cifrado en tránsito>",
  "commerceId": "COM-001"
}
```

| Campo | Qué es |
|---|---|
| `username` | Nombre de usuario en Cognito, cifrado |
| `typeDocument` | Atributo `custom:type_document` |
| `numberDocument` | Atributo `nickname`, cifrado |
| `firstName`, `lastName` | Atributos `custom:first_name` y `custom:last_name` |
| `email`, `phoneNumber` | Atributos `email` y `phone_number`, cifrados |
| `gender`, `birthDate` | Atributos `gender` y `birthdate`, cifrados |
| `dateExpeditionId` | Atributo `custom:date_expedition_id`, cifrado |
| `commerceId` | Atributo `custom:commerce` |

Un atributo que Cognito no tiene llega como texto vacío antes de cifrarse. [UserModel.java · 22-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UserModel.java#L22-L32), [CognitoRepository.java · 223-267](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L223-L267)

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta del usuario dueño del token
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant E as Librería de cifrado
  C->>S: GET /session/user con Authorization
  S->>S: Toma la segunda parte y la descifra con AES
  S->>G: getUser con el token de acceso
  G-->>S: Nombre de usuario y atributos
  S->>E: Cifra siete datos con el usuario y el comercio
  E-->>S: Datos cifrados
  S-->>C: HTTP 200 con los datos
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y llama al handler. [UserController.java · 70-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L70-L71)
2. El handler toma la segunda parte de `Authorization` y la descifra con AES; si no hay segunda parte, responde 400 `"06"`. [UserHandler.java · 55-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserHandler.java#L55-L65)
3. Pide a Cognito el usuario con el token de acceso. [UserHandler.java · 60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserHandler.java#L60), [CognitoRepository.java · 178-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L178-L192)
4. Cognito devuelve el nombre de usuario y sus atributos; si rechaza el token, responde 400 `"06"`. [CognitoRepository.java · 188-191](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L188-L191)
5. Pide a la librería `dale-portal-lib-encryption-utilities` cifrar correo, celular, documento, usuario, género, nacimiento y expedición, con el usuario y el comercio. [UserHandler.java · 68-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserHandler.java#L68-L99), [RSAEncryptionTransitLibrary.java · 46-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cipher/RSAEncryptionTransitLibrary.java#L46-L51)
6. La librería devuelve los siete datos cifrados y el handler los pone en el usuario. [UserHandler.java · 73-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserHandler.java#L73-L79)
7. Responde 200 con el usuario. [UserController.java · 97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L97)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar el usuario
  A["Llega la petición"] --> B{"¿Trae Authorization?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Tiene segunda parte?"}
  C -->|No| R06["HTTP 400, 06"]
  C -->|Sí| D{"¿Se descifra con AES?"}
  D -->|No| R01["HTTP 400, 01"]
  D -->|Sí| E{"¿Cognito acepta el token?"}
  E -->|No| R06B["HTTP 400, 06"]
  E -->|Sí| F{"¿La librería cifra los datos?"}
  F -->|No| R500["HTTP 500, texto plano"]
  F -->|Sí| R200["HTTP 200 con los datos"]
```

### Llamada a Cognito

Usa el SDK de AWS. Llama a `getUser` con el token de acceso descifrado y lee el nombre de usuario y los atributos `email`, `nickname`, `phone_number`, `gender`, `birthdate`, `custom:first_name`, `custom:last_name`, `custom:date_expedition_id`, `custom:type_document` y `custom:commerce`. Si Cognito responde `NotAuthorizedException`, responde 400 `"06"`. [CognitoRepository.java · 178-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L178-L192), [CognitoAttributes.java · 19-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoAttributes.java#L19-L30)

### Cifrado en tránsito

El cifrado lo hace `RSAEncryptionTransitService`, de la librería interna `dale-portal-lib-encryption-utilities`, con el nombre de usuario y el comercio. El repositorio no muestra con qué llave cifra la librería. [RSAEncryptionTransitLibrary.java · 21-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cipher/RSAEncryptionTransitLibrary.java#L21-L51)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `UserController.getUser` | Recibe `GET /session/user` | [UserController.java · 67-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L67-L98) |
| `UserHandler` | Descifra el token, pide el usuario y cifra sus datos | [UserHandler.java · 55-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserHandler.java#L55-L100) |
| `UserService` | Pide el usuario a Cognito con el token | [UserService.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserService.java#L36-L38) |
| `RSAEncryptionTransitLibrary` | Adaptador de la librería de cifrado en tránsito | [RSAEncryptionTransitLibrary.java · 21-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cipher/RSAEncryptionTransitLibrary.java#L21-L51) |
| `UserModel` | Respuesta con los datos del usuario | [UserModel.java · 22-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UserModel.java#L22-L32) |
