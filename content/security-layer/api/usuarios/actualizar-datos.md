---
title: Actualizar correo o celular
summary: Cambia en Cognito el correo, el celular o los dos del usuario dueño del token, y actualiza la caché.
---
# Actualizar correo o celular

Cambia el correo, el celular o los dos del usuario dueño del token de acceso. Escribe los atributos en Cognito y marca el correo como verificado. Si cambia el correo, deja un mensaje en la cola de correo del administrador. También actualiza la información del usuario en la caché y publica un evento de analítica por cada dato cambiado. No devuelve cuerpo.

`PATCH /v1/security-layer/session/user`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `Authorization` | Texto | Sí | `Bearer` seguido de un espacio y el token de acceso cifrado con AES |
| `idtoken` | Texto | Sí | El token de identidad cifrado. Con él se lee la información del usuario en la caché |

Las dos son `@Header` sin `@Nullable`: si falta una, Micronaut responde HTTP 400. [UserController.java · 157-160](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L157-L160)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `email` | Texto | No | Correo nuevo, en claro. Si no llega, el correo no cambia |
| `numberPhone` | Texto | No | Celular nuevo de 10 dígitos sin indicativo, en claro. Si no llega, el celular no cambia |

Los dos llegan sin cifrar. `UpdateUserEmailData` no tiene validaciones y el body no lleva `@Valid`. Un `email` vacío responde 400 `"03"`; el celular debe tener 10 dígitos. [UpdateUserEmailData.java · 24-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UpdateUserEmailData.java#L24-L26), [UpdateUserEmailModel.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UpdateUserEmailModel.java#L22-L23), [UpdateUserPhoneModel.java · 35-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UpdateUserPhoneModel.java#L35-L46)

**Entrada · lo que recibe**

```json
{
  "email": "ana.nueva@example.test",
  "numberPhone": "3000000001"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Los datos se actualizaron. Sin cuerpo |
| 400 | — | Falta una cabecera o el body. Responde Micronaut |
| 400 | `"01"` | El token de acceso no se descifra con AES |
| 400 | `"06"` | Cognito rechaza el token en `getUser`, o rechaza la actualización. `message`: `INVALID TOKEN` |
| 400 | `"03"` | `email` o `numberPhone` llegan vacíos |
| 400 | `"02"` | `numberPhone` tiene algo distinto de dígitos |
| 400 | `"04"` | `numberPhone` no tiene 10 dígitos |
| 500 | — | `idtoken` no se descifra, o su carga no es JSON. Responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del endpoint |
| 500 | — | `Authorization` sin segunda parte, el usuario no está en la caché, o falla la cola. Texto plano |
| 500 | — | La segunda parte del `idtoken` trae `-` o `_`, y la librería de Redis no puede decodificarla. Texto plano. No se cambia nada. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |

Si el usuario no está en la caché, Cognito ya quedó actualizado y la respuesta es 500: el servicio de la caché recibe `null` y falla al leer su clave. [UpdateUserEmailPhoneHandler.java · 121-128](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L121-L128), [UserInfoRedisRepository.java · 43-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L43-L56)

### Ejemplos

**Salida · lo que responde** cuando actualiza: HTTP 200 sin cuerpo.

**Salida · lo que responde** cuando el celular no tiene 10 dígitos:

```json
{
  "statusCode": "04",
  "message": "The phone number cannot be shorter than 10"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Actualización del correo o el celular
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant K as Caché Redis
  participant Q as Cola de correo del administrador
  participant A as Analítica
  C->>S: PATCH /session/user con cabeceras y body
  S->>S: Toma la segunda parte de Authorization y la descifra con AES
  S->>G: getUser con el token de acceso
  G-->>S: Usuario y atributos actuales
  S->>K: Lee la información del usuario con el idtoken
  K-->>S: Información, o vacío
  S->>Q: Envía usuario y correo nuevo, si cambia el correo
  S->>G: adminUpdateUserAttributes con todos los atributos
  S->>A: Publica un evento por cada dato cambiado
  S->>K: Guarda la información actualizada
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El controlador recibe las cabeceras y el body, y llama al handler. [UserController.java · 157-161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L157-L161)
2. El handler toma la segunda parte de `Authorization` y la descifra con AES. [UpdateUserEmailPhoneHandler.java · 77-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L77-L80)
3. Pide a Cognito el usuario con el token de acceso. [UpdateUserEmailPhoneHandler.java · 81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L81)
4. Cognito devuelve el usuario y todos sus atributos actuales. [CognitoRepository.java · 178-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L178-L192)
5. Lee la información del usuario en la caché con el `idtoken`. Si la caché falla, sigue sin ella. [UpdateUserEmailPhoneHandler.java · 86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L86), [UpdateUserEmailPhoneHandler.java · 191-197](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L191-L197)
6. La caché devuelve la información, o nada. [UserCacheLibrary.java · 36-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L36-L44)
7. Si llega `email`, lo valida y lo pone en el usuario y en la información de la caché, y envía el mensaje a la cola. [UpdateUserEmailPhoneHandler.java · 88-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L88-L99)
8. Si llega `numberPhone`, lo valida y lo pone con `+57` en el usuario, y sin indicativo en la caché. Después escribe en Cognito todos los atributos. [UpdateUserEmailPhoneHandler.java · 101-112](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L101-L112)
9. Publica el evento de correo o de celular cambiado, o los dos. [UpdateUserEmailPhoneHandler.java · 119-120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L119-L120)
10. Guarda la información en la caché; si Redis no responde, solo queda en el log. [UpdateUserEmailPhoneHandler.java · 121-128](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L121-L128)
11. Responde 200 sin cuerpo. [UserController.java · 157-162](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L157-L162)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al actualizar correo o celular
  A["Llega la petición"] --> B{"¿Trae cabeceras y body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| FS{"¿idtoken se descifra?"}
  FS -->|No| R500F["HTTP 500 del filtro de sesión"]
  FS -->|Sí| C{"¿El token de acceso se descifra?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| D{"¿Cognito acepta el token?"}
  D -->|No| R06["HTTP 400, 06"]
  D -->|Sí| T{"¿La librería decodifica idtoken?"}
  T -->|No| R500T["HTTP 500, texto plano"]
  T -->|Sí| E{"¿Llega email?"}
  E -->|Sí| F{"¿Es válido?"}
  F -->|No| R03["HTTP 400, 03"]
  F -->|Sí| G["Envía el mensaje a la cola"]
  E -->|No| H
  G --> H{"¿Llega numberPhone válido?"}
  H -->|"Llega y no es válido"| R04["HTTP 400, 02, 03 o 04"]
  H -->|"Es válido o no llega"| I{"¿Cognito actualiza?"}
  I -->|No| R06B["HTTP 400, 06"]
  I -->|Sí| J{"¿Hay información en la caché?"}
  J -->|No| R500["HTTP 500, texto plano"]
  J -->|Sí| R200["HTTP 200"]
```

El mensaje a la cola sale antes de actualizar Cognito y no se deshace si Cognito rechaza el cambio.

### Llamada a Cognito

Usa el SDK de AWS. Llama a `getUser` con el token de acceso y después a `adminUpdateUserAttributes` con el `userPoolId` de `aws.cognito.user-pool-id`. Envía todos los atributos del usuario, no solo los que cambian, y `email_verified` en `true`. [UpdateUserRepositoryCognito.java · 47-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/UpdateUserRepositoryCognito.java#L47-L114)

| Atributo | Valor |
|---|---|
| `custom:first_name`, `custom:last_name`, `custom:type_document`, `nickname` | Los que ya tiene en Cognito |
| `email` | El nuevo, o el que ya tiene |
| `phone_number` | `+57` + el nuevo, o el que ya tiene |
| `gender`, `custom:date_expedition_id`, `birthdate`, `custom:commerce` | Los que ya tiene en Cognito |
| `email_verified` | `true` |

Si Cognito responde `InvalidLambdaResponseException`, repite la llamada una vez. Si responde `NotAuthorizedException`, publica los eventos de fallo y responde 400 `"06"`. [UpdateUserRepositoryCognito.java · 55-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/UpdateUserRepositoryCognito.java#L55-L73), [UpdateUserEmailPhoneHandler.java · 111-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L111-L117)

### Mensaje a la cola de correo del administrador

Solo si cambia el correo. La cola es el valor de `aws.sqs.adminemail-commerce-queue`, que por defecto es `dale-portal-sqs-security-layer-adminemail-2-commerce`. [AdminEmailPort.java · 18-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/AdminEmailPort.java#L18-L24), [UpdateUserEmailPhoneHandler.java · 186-189](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L186-L189)

**Estructura · lo que envía**

```json
{
  "username": "cc1000000001",
  "adminEmail": "ana.nueva@example.test",
  "adminPhoneNumber": null
}
```

### Publicación de evento de analítica

Usa la librería interna `dale-portal-lib-analytics-queuer`, como [Iniciar sesión](../login/login.md#publicación-de-evento-de-analítica). Los eventos son `USER_UPDATE_EMAIL` (código `300006`) y `USER_UPDATE_PHONE` (código `300007`). Los datos de auditoría salen de la caché; si el usuario no está en la caché, el evento va sin código ni auditoría. [UserAnalyticEventFactory.java · 38-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/factory/UserAnalyticEventFactory.java#L38-L90), [application.yml · 76-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L76-L81)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `UserController.updateUserEmailPhone` | Recibe `PATCH /session/user` | [UserController.java · 155-162](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L155-L162) |
| `UpdateUserEmailData` | Body de la petición | [UpdateUserEmailData.java · 24-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UpdateUserEmailData.java#L24-L26) |
| `UpdateUserEmailPhoneHandler` | Orquesta la actualización | [UpdateUserEmailPhoneHandler.java · 77-198](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L77-L198) |
| `UpdateUserEmailModel` y `UpdateUserPhoneModel` | Validan el correo y el celular | [UpdateUserEmailModel.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UpdateUserEmailModel.java#L22-L23), [UpdateUserPhoneModel.java · 35-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UpdateUserPhoneModel.java#L35-L46) |
| `UpdateUserRepositoryCognito` | Llama a `adminUpdateUserAttributes` | [UpdateUserRepositoryCognito.java · 47-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/UpdateUserRepositoryCognito.java#L47-L114) |
| `AdminEmailPort` | Productor de la cola de correo del administrador | [AdminEmailPort.java · 18-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/port/queue/AdminEmailPort.java#L18-L24) |
| `SaveUserInfoCacheService` | Guarda la información en Redis | [SaveUserInfoCacheService.java · 35-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/SaveUserInfoCacheService.java#L35-L41) |
