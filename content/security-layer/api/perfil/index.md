---
title: Perfil
summary: El endpoint que guarda el género, las fechas de nacimiento y de expedición y el comercio de un usuario.
---
# Perfil

Qué endpoint guarda el perfil de un usuario y dónde queda.

## Qué es

El perfil son cuatro atributos del usuario en Cognito: género, fecha de expedición del documento, fecha de nacimiento y comercio. El endpoint los escribe y después los copia a la información del usuario en la caché.

El mismo handler atiende el proceso que llega por cola. Ver [Actualizar perfil](../../procesos/actualizar-perfil.md).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/customer-profile` | Guarda los datos del perfil en Cognito y en la caché | [Guardar perfil](guardar.md) |

## Dónde se guarda

Fichas en el diccionario de datos: [Usuarios de Cognito](../../arquitectura/datos.md#usuarios-de-cognito) y [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Usuarios de Cognito | El grupo escribe los atributos del perfil con `AdminUpdateUserAttributes`. El pool sale de la propiedad `aws.cognito.user-pool-id` | [CustomerProfileRepositoryCognito.java · 36-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L36-L56), [CustomerProfileHandler.java · 66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L66) |
| Atributos de Cognito | `gender`, `custom:date_expedition_id` y `birthdate` si vienen con valor; `custom:commerce` siempre | [CustomerProfileRepositoryCognito.java · 59-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CustomerProfileRepositoryCognito.java#L59-L85) |
| Caché del usuario | Redis. El grupo lee la entrada con el usuario cifrado y el comercio, o sin comercio si no la encuentra, y la escribe con `gender`, `dateBirth`, `dateExpeditionIdentity` y el comercio si le faltaba. Servidor, puerto y vigencia salen de las propiedades `aws.redis.primary-endpoint`, `aws.redis.port` y `aws.redis.ttl.userCacheTime` | [CustomerProfileHandler.java · 71-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CustomerProfileHandler.java#L71-L91), [UserCacheLibrary.java · 46-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L46-L55), [UserInfoRedisRepository.java · 43-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L43-L59), [RedisParameter.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L28) |
| Clave de la caché al escribir | `userId` + `-` + `commerceId` | [UserInfoRedisRepository.java · 53-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L53-L56) |
