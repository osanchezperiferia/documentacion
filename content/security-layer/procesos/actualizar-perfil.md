---
title: Actualizar perfil
summary: Cómo guarda el servicio el perfil de un usuario al leer la cola de perfiles, en Cognito y en la caché.
order: 2
---
# Actualizar perfil

Guarda el perfil de un usuario cuando llega un mensaje a la cola de perfiles: género, fecha de expedición del documento, fecha de nacimiento y comercio. Los escribe en Cognito y después en la información del usuario en la caché, si la encuentra. Usa el mismo handler que el endpoint [Guardar perfil](../api/perfil/guardar.md). [CustomerProfileListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L38-L42)

## Entrada

La cola es la de la propiedad `aws.sqs.customer-profile-queue`, con la concurrencia de `aws.sqs.concurrency`. Ninguna de las dos tiene valor en `application.yml`: salen de Parameter Store. [CustomerProfileListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L38)

El listener recibe cada mensaje como un `CustomerProfileData`. [CustomerProfileListener.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L40), [CustomerProfileData.java · 24-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/CustomerProfileData.java#L24-L30)

| Campo | Tipo | Qué es |
|---|---|---|
| `username` | Texto | Nombre de usuario en Cognito, cifrado con RSA. Obligatorio |
| `gender` | Texto | `F`, `M` o `I`, sin importar mayúsculas. Si está vacío, no se envía a Cognito |
| `dateExpeditionIdentity` | Texto | Fecha de expedición, `dd/MM/yyyy`, no futura. Si está vacía, no se envía a Cognito |
| `dateBirth` | Texto | Fecha de nacimiento, `dd/MM/yyyy`, no futura. Si está vacía, no se envía a Cognito |
| `commerceId` | Texto | Comercio del usuario. Se escribe siempre en `custom:commerce` |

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

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Actualización del perfil desde la cola
  autonumber
  participant Q as Cola de perfiles
  participant S as Security Layer
  participant G as Cognito
  participant K as Caché Redis
  Q->>S: Mensaje con CustomerProfileData
  S->>S: Descifra username con RSA y valida fechas y género
  S->>G: adminUpdateUserAttributes con el perfil
  S->>K: Busca la información con el comercio
  K-->>S: Información, o vacío
  S->>K: Busca la información sin comercio, si no estaba
  S->>K: Guarda la información con el perfil
```

**Paso a paso del diagrama**

1. El listener recibe el mensaje y llama al handler. [CustomerProfileListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L38-L42)
2. El handler descifra `username` con RSA y arma el modelo, que valida fechas y género. Si algo falla, el proceso se detiene sin cambiar nada. [CustomerProfileHandler.java · 63-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L63-L66), [CustomerProfileModel.java · 31-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/CustomerProfileModel.java#L31-L42)
3. Escribe en Cognito los datos del perfil. Ver [Llamada a Cognito](#llamada-a-cognito). [CustomerProfileService.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/CustomerProfileService.java#L29-L31)
4. Busca en la caché la información del usuario con el `username` cifrado y el comercio. [CustomerProfileHandler.java · 71-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L71-L74)
5. La librería de caché devuelve la información, o nada. [UserCacheLibrary.java · 47-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L47-L55)
6. Si no la encuentra, la busca con el comercio vacío. [CustomerProfileHandler.java · 76-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L76-L78)
7. Si la encuentra, pone el comercio si estaba vacío, y el género y las dos fechas; después la guarda. [CustomerProfileHandler.java · 80-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L80-L90)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al actualizar el perfil desde la cola
  A["Llega el mensaje"] --> B{"¿username se descifra?"}
  B -->|No| X["Se detiene con el error"]
  B -->|Sí| C{"¿Fechas y género válidos?"}
  C -->|No| X
  C -->|Sí| D{"¿Cognito acepta?"}
  D -->|No| X
  D -->|Sí| E{"¿Hay información con el comercio?"}
  E -->|Sí| G["Actualiza y guarda la información"]
  E -->|No| F{"¿Hay información sin comercio?"}
  F -->|Sí| G
  F -->|No| Y["Termina: solo cambió Cognito"]
  G --> Z["Termina"]
```

El listener no captura errores: cualquier error del handler sale del método `receive`. Si falla la caché, Cognito ya quedó actualizado y no se revierte. [CustomerProfileListener.java · 40-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L40-L42)

### Llamada a Cognito

Usa el SDK de AWS. Llama a `adminUpdateUserAttributes` con el `userPoolId` de `aws.cognito.user-pool-id` y el usuario descifrado. Solo envía los atributos que llegan con valor, salvo el comercio, que envía siempre. [CustomerProfileRepositoryCognito.java · 48-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L48-L86)

| Atributo | Origen | Cuándo se envía |
|---|---|---|
| `gender` | `gender` | Si no está vacío |
| `custom:date_expedition_id` | `dateExpeditionIdentity` | Si no está vacío |
| `birthdate` | `dateBirth` | Si no está vacío |
| `custom:commerce` | `commerceId` | Siempre |

### Información actualizada en la caché

Ficha en el diccionario de datos: [Caché del usuario](../arquitectura/datos.md#caché-del-usuario).

La lectura va por la librería `dale-portal-lib-redis-utilities`, con el usuario cifrado y el comercio. La escritura va por Jedis con la clave del `userId` guardado + `-` + comercio y el vencimiento de `aws.redis.ttl.userCacheTime`. [CustomerProfileHandler.java · 71-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L71-L90), [UserInfoRedisRepository.java · 43-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L43-L59)

## Dónde se guarda el estado

Fichas en el diccionario de datos: [Usuarios de Cognito](../arquitectura/datos.md#usuarios-de-cognito) y [Caché del usuario](../arquitectura/datos.md#caché-del-usuario).

No hay tabla de progreso. El perfil queda en los atributos del usuario en Cognito y, si estaba, en la información del usuario en Redis. Ver [Información guardada en la caché](../api/login/login.md#información-guardada-en-la-caché).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `CustomerProfileListener` | Lee la cola de perfiles | [CustomerProfileListener.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L27-L42) |
| `CustomerProfileData` | Mensaje de la cola | [CustomerProfileData.java · 24-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/CustomerProfileData.java#L24-L30) |
| `CustomerProfileHandler` | Descifra el usuario, guarda en Cognito y actualiza la caché | [CustomerProfileHandler.java · 63-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L63-L90) |
| `CustomerProfileModel` | Valida fechas y género | [CustomerProfileModel.java · 31-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/CustomerProfileModel.java#L31-L42) |
| `CustomerProfileRepositoryCognito` | Llama a `adminUpdateUserAttributes` | [CustomerProfileRepositoryCognito.java · 48-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L48-L86) |
| `UserInfoRedisRepository` | Guarda la información en Redis | [UserInfoRedisRepository.java · 43-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L43-L59) |
