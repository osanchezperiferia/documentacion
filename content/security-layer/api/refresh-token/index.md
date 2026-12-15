---
title: Renovación de token
summary: El endpoint que renueva los tokens de acceso y de identidad con el token de refresco.
---
# Renovación de token

Qué endpoint renueva los tokens de un usuario y qué cambia en la caché al hacerlo.

## Qué es

Los tokens de Cognito vencen. Con el token de refresco, que [Iniciar sesión](../login/login.md) entrega cifrado, este endpoint pide a Cognito tokens nuevos y los devuelve cifrados con AES.

También marca en la caché la hora de la renovación, si encuentra la información del usuario.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/refresh-token` | Renueva el token de acceso y el de identidad | [Renovar token](renovar.md) |

## Dónde se guarda

Fichas en el diccionario de datos: [Usuarios de Cognito](../../arquitectura/datos.md#usuarios-de-cognito) y [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Usuarios de Cognito | El grupo lee: renueva los tokens con el refresh token (`InitiateAuth` con `REFRESH_TOKEN_AUTH`) y consulta el usuario con `AdminGetUser`. El cliente sale de la propiedad `aws.cognito.client-id` y el pool, de `aws.cognito.user-pool-id` | [CognitoRepository.java · 87-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L87-L89), [CognitoRepository.java · 123-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L123-L175), [CognitoRepository.java · 200-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L200-L221), [RefreshTokenHandler.java · 81-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/RefreshTokenHandler.java#L81-L92) |
| Caché del usuario | Redis. El grupo la lee con el usuario cifrado y el comercio de Cognito y, si la encuentra, la escribe con una nueva `updateDate`. Servidor, puerto y vigencia salen de las propiedades `aws.redis.primary-endpoint`, `aws.redis.port` y `aws.redis.ttl.userCacheTime` | [RefreshTokenHandler.java · 91-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/RefreshTokenHandler.java#L91-L98), [UserCacheLibrary.java · 46-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L46-L55), [UserInfoRedisRepository.java · 43-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L43-L59), [RedisParameter.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L28) |
| Clave de la caché al escribir | `userId` + `-` + `commerceId` de la entrada que se leyó | [UserInfoRedisRepository.java · 53-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L53-L56) |
