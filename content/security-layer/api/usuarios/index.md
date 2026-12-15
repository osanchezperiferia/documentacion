---
title: Usuarios
summary: Los 4 endpoints que consultan un usuario, comprueban si existe, leen su caché y cambian su correo o celular.
---
# Usuarios

Qué endpoints consultan y actualizan los datos de un usuario del portal.

## Qué es

Todos están bajo `/v1/security-layer/session/user` y trabajan con los atributos del usuario en Cognito o con su información en la caché. Consultar usuario y Actualizar correo o celular identifican al usuario con el token de acceso; Consultar caché del usuario, con el de identidad.

Comprobar existencia no identifica a nadie: busca los datos que llegan. Tiene una versión pública que exige el client id. Ver [Comprobar usuario](../usuarios-publicos/comprobar-usuario.md).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/security-layer/session/user` | Devuelve los datos del dueño del token, con los datos personales cifrados | [Consultar usuario](consultar-usuario.md) |
| POST | `/v1/security-layer/session/user-exists` | Dice si ya hay usuarios con un nombre, un correo o un celular | [Comprobar existencia](comprobar-existencia.md) |
| GET | `/v1/security-layer/session/user-from-cache` | Devuelve la información del usuario guardada en la caché | [Consultar caché del usuario](consultar-cache.md) |
| PATCH | `/v1/security-layer/session/user` | Cambia el correo, el celular o los dos | [Actualizar correo o celular](actualizar-datos.md) |

## Dónde se guarda

Fichas en el diccionario de datos: [Usuarios de Cognito](../../arquitectura/datos.md#usuarios-de-cognito) y [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Usuarios de Cognito | Consultar usuario lee con `GetUser`. Comprobar existencia lee con `ListUsers` por nombre, correo o celular y, si se pide usuario y correo juntos, con `AdminGetUser`. Actualizar correo o celular lee con `GetUser` y escribe con `AdminUpdateUserAttributes`. El pool sale de la propiedad `aws.cognito.user-pool-id` | [UserHandler.java · 60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserHandler.java#L60), [CognitoRepository.java · 178-221](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoRepository.java#L178-L221), [UserValidateExistsService.java · 46-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserValidateExistsService.java#L46-L97), [UserValidateExistsDaoCognito.java · 45-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L45-L74), [UpdateUserRepositoryCognito.java · 40-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/UpdateUserRepositoryCognito.java#L40-L64) |
| Atributos de Cognito | Actualizar correo o celular escribe todos: `custom:first_name`, `custom:last_name`, `custom:type_document`, `nickname`, `email`, `phone_number`, `gender`, `custom:date_expedition_id`, `birthdate`, `custom:commerce` y `email_verified` en `true` | [UpdateUserRepositoryCognito.java · 75-115](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/UpdateUserRepositoryCognito.java#L75-L115), [CognitoAttributes.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/CognitoAttributes.java#L19-L31) |
| Caché del usuario | Redis. Consultar caché del usuario la lee con el token de identidad. Actualizar correo o celular la lee y la escribe con el correo o el celular nuevos. Servidor, puerto y vigencia salen de las propiedades `aws.redis.primary-endpoint`, `aws.redis.port` y `aws.redis.ttl.userCacheTime` | [UserFromCacheHandler.java · 33-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserFromCacheHandler.java#L33-L35), [UserCacheLibrary.java · 35-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L35-L44), [UpdateUserEmailPhoneHandler.java · 86-107](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L86-L107), [UpdateUserEmailPhoneHandler.java · 123-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateUserEmailPhoneHandler.java#L123-L124), [RedisParameter.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L28) |
| Clave de la caché al escribir | `userId` + `-` + `commerceId` | [UserInfoRedisRepository.java · 53-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/redis/UserInfoRedisRepository.java#L53-L56) |
