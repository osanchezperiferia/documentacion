---
title: Verificación de token
summary: El endpoint que verifica que el token de identidad tenga comercio y devuelve tokens nuevos.
---
# Verificación de token

Qué endpoint verifica el token de identidad de un usuario y qué cambia en la caché al hacerlo.

## Qué es

Renueva los tokens con el token de refresco, como [Renovar token](../refresh-token/renovar.md), y exige que el token de identidad nuevo traiga el comercio en `custom:commerce`.

Si la información del usuario estaba en la caché sin comercio, la pasa a la clave con comercio. Así queda la caché después de que el usuario recibe su comercio.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/check-id-token` | Renueva los tokens y exige que el de identidad tenga comercio | [Verificar token de identidad](validar.md) |

## Dónde se guarda

Fichas en el diccionario de datos: [Usuarios de Cognito](../../arquitectura/datos.md#usuarios-de-cognito) y [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Usuarios de Cognito | El grupo lee: renueva los tokens con el refresh token (`InitiateAuth` con `REFRESH_TOKEN_AUTH`) y, solo si la caché del comercio no existe y sí la que no tiene comercio, consulta el usuario con `AdminGetUser`. El cliente sale de la propiedad `aws.cognito.client-id` y el pool, de `aws.cognito.user-pool-id` | [CognitoRepository.java · 87-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L87-L89), [CognitoRepository.java · 123-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L123-L175), [CheckIdTokenHandler.java · 86-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L86-L88), [CheckIdTokenHandler.java · 110-118](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L110-L118) |
| Caché del usuario | Redis. El grupo lee, escribe y borra. Lee la entrada con el usuario cifrado y el comercio del token de identidad; si existe, la escribe con una nueva `updateDate`. Si no, busca la que no tiene comercio, la borra y la escribe de nuevo con el comercio. Servidor, puerto y vigencia salen de las propiedades `aws.redis.primary-endpoint`, `aws.redis.port` y `aws.redis.ttl.userCacheTime` | [CheckIdTokenHandler.java · 102-130](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L102-L130), [UserCacheLibrary.java · 46-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L46-L55), [UserInfoRedisRepository.java · 43-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L43-L81), [RedisParameter.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L28) |
| Clave que borra | Tipo de documento + número + `-`, sin comercio | [CheckIdTokenHandler.java · 119-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/CheckIdTokenHandler.java#L119-L124) |
| Clave al escribir | `userId` + `-` + `commerceId` | [UserInfoRedisRepository.java · 53-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L53-L56) |
