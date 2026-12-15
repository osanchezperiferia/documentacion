---
title: Guardar perfil
summary: Guarda en Cognito el género, las fechas de nacimiento y de expedición y el comercio de un usuario, y actualiza la caché.
---
# Guardar perfil

Guarda los datos de perfil de un usuario en Cognito: género, fecha de expedición del documento, fecha de nacimiento y comercio. Después actualiza esos datos en la información del usuario en la caché, si la encuentra. Es el mismo handler que usa el proceso [Actualizar perfil](../../procesos/actualizar-perfil.md), que llega por cola. No devuelve cuerpo.

`POST /v1/security-layer/customer-profile`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `Authorization` | Texto | Sí | Se exige, pero el handler no la usa |

Es un `@Header` sin `@Nullable`: si falta, Micronaut responde HTTP 400. El controlador no la pasa al handler. [CustomerProfileController.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CustomerProfileController.java#L36-L38)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | Sí | Nombre de usuario en Cognito, cifrado con RSA |
| `gender` | Texto | No | `F`, `M` o `I`, sin importar mayúsculas |
| `dateExpeditionIdentity` | Texto | No | Fecha de expedición del documento, `dd/MM/yyyy`, no futura |
| `dateBirth` | Texto | No | Fecha de nacimiento, `dd/MM/yyyy`, no futura |
| `commerceId` | Texto | Sí | Comercio del usuario. Se escribe siempre en `custom:commerce` |

`CustomerProfileData` no tiene validaciones y el body no lleva `@Valid`. Las reglas de fechas y género las aplica el modelo del perfil. [CustomerProfileData.java · 24-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/CustomerProfileData.java#L24-L30), [CustomerProfileModel.java · 31-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/CustomerProfileModel.java#L31-L42)

**Entrada · lo que recibe**

```json
{
  "username": "<cc1000000001 cifrado con RSA>",
  "gender": "F",
  "dateExpeditionIdentity": "01/08/2010",
  "dateBirth": "01/02/1990",
  "commerceId": "COM-001"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | El perfil se guardó. Sin cuerpo |
| 400 | — | Falta `Authorization` o el body. Responde Micronaut |
| 400 | `"01"` | `username` no se descifra con RSA |
| 400 | `"02"` | Una fecha no tiene el formato `dd/MM/yyyy` o es futura. `message`: por ejemplo `DATE BIRTH IS INVALID` |
| 400 | `"05"` | `gender` no es `F`, `M` ni `I`. `message`: `Gender is not valid` |
| 500 | `"12"` | La caché no responde o la librería no descifra el usuario. `message`: `DISABLED CACHE` |
| 500 | — | Cognito rechaza la actualización, por ejemplo porque el usuario no existe o falta `commerceId`. Texto plano |

[CustomerProfileHandler.java · 63-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L63-L90), [CustomerProfileState.java · 20-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/exception/CustomerProfileState.java#L20-L24)

### Ejemplos

**Salida · lo que responde** cuando guarda: HTTP 200 sin cuerpo.

**Salida · lo que responde** cuando la fecha de nacimiento es futura:

```json
{
  "statusCode": "02",
  "message": "DATE BIRTH IS GREATER THAN THE CURRENT ONE"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Guardado del perfil de un usuario
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant K as Caché Redis
  C->>S: POST /customer-profile con Authorization y body
  S->>S: Descifra username con RSA y valida fechas y género
  S->>G: adminUpdateUserAttributes con los datos del perfil
  S->>K: Busca la información con el comercio
  K-->>S: Información, o vacío
  S->>K: Busca la información sin comercio, si no estaba
  S->>K: Guarda la información con los datos del perfil
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y el body, y llama al handler solo con el body. [CustomerProfileController.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CustomerProfileController.java#L36-L38)
2. El handler descifra `username` con RSA y arma el modelo, que valida fechas y género. [CustomerProfileHandler.java · 63-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L63-L66), [CustomerProfileModel.java · 31-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/CustomerProfileModel.java#L31-L42)
3. Escribe en Cognito los datos del perfil. Ver [Llamada a Cognito](#llamada-a-cognito). [CustomerProfileService.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/CustomerProfileService.java#L29-L31)
4. Busca en la caché la información del usuario con el `username` cifrado y el comercio. [CustomerProfileHandler.java · 71-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L71-L74)
5. La librería de caché devuelve la información, o nada. [UserCacheLibrary.java · 47-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L47-L55)
6. Si no la encuentra, la busca con el comercio vacío. [CustomerProfileHandler.java · 76-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L76-L78)
7. Si la encuentra, pone el comercio si estaba vacío, y el género y las dos fechas; después la guarda. [CustomerProfileHandler.java · 80-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L80-L90)
8. Responde 200 sin cuerpo. [CustomerProfileController.java · 36-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CustomerProfileController.java#L36-L39)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al guardar el perfil
  A["Llega la petición"] --> B{"¿Trae Authorization y body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿username se descifra?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿Fechas y género válidos?"}
  D -->|"Fecha no válida"| R02["HTTP 400, 02"]
  D -->|"Género no válido"| R05["HTTP 400, 05"]
  D -->|Sí| E{"¿Cognito acepta?"}
  E -->|No| R500["HTTP 500, texto plano"]
  E -->|Sí| F{"¿La caché responde?"}
  F -->|No| R12["HTTP 500, 12"]
  F -->|Sí| G{"¿Hay información del usuario?"}
  G -->|Sí| H["Actualiza la información"]
  G -->|No| R200["HTTP 200"]
  H --> R200
```

Si el usuario no está en la caché, Cognito queda actualizado y la respuesta es 200.

### Llamada a Cognito

Usa el SDK de AWS. Llama a `adminUpdateUserAttributes` con el `userPoolId` de `aws.cognito.user-pool-id` y el usuario descifrado. Solo envía los atributos que llegan con valor, salvo el comercio, que envía siempre. Ningún error de esta llamada tiene manejador: todos terminan en 500. [CustomerProfileRepositoryCognito.java · 48-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L48-L86)

| Atributo | Origen | Cuándo se envía |
|---|---|---|
| `gender` | `gender` | Si no está vacío |
| `custom:date_expedition_id` | `dateExpeditionIdentity` | Si no está vacío |
| `birthdate` | `dateBirth` | Si no está vacío |
| `custom:commerce` | `commerceId` | Siempre |

### Información actualizada en la caché

Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

La lectura va por la librería `dale-portal-lib-redis-utilities`, con el usuario cifrado y el comercio. La escritura va por Jedis con la clave del `userId` guardado + `-` + comercio y el vencimiento de `aws.redis.ttl.userCacheTime`. [CustomerProfileHandler.java · 71-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L71-L90), [UserInfoRedisRepository.java · 43-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L43-L59)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `CustomerProfileController` | Recibe `POST /customer-profile` | [CustomerProfileController.java · 21-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/CustomerProfileController.java#L21-L39) |
| `CustomerProfileData` | Body de la petición | [CustomerProfileData.java · 24-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/CustomerProfileData.java#L24-L30) |
| `CustomerProfileHandler` | Descifra el usuario, guarda en Cognito y actualiza la caché | [CustomerProfileHandler.java · 63-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L63-L90) |
| `CustomerProfileModel` | Valida fechas y género | [CustomerProfileModel.java · 31-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/CustomerProfileModel.java#L31-L42) |
| `CustomerProfileRepositoryCognito` | Llama a `adminUpdateUserAttributes` | [CustomerProfileRepositoryCognito.java · 48-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L48-L86) |
| Manejadores | 400 para fechas y género | [DateFormatExceptionHandler.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/DateFormatExceptionHandler.java#L29-L32), [InvalidSignupExceptionHandler.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/exception/signup/InvalidSignupExceptionHandler.java#L30-L33) |
