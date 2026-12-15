---
title: Deshabilitar usuario
summary: El endpoint que deshabilita la cuenta de un usuario en Cognito.
---
# Deshabilitar usuario

Qué endpoint deshabilita la cuenta de un usuario y dónde queda ese estado.

## Qué es

Deshabilitar es una operación administrativa de Cognito: el usuario sigue existiendo, pero no puede iniciar sesión. Lo contrario es [Habilitar usuario](../habilitar/habilitar.md).

El mismo handler atiende el proceso que llega por cola. Ver [Deshabilitar usuario](../../procesos/deshabilitar-usuario.md).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/disable` | Deshabilita la cuenta del usuario | [Deshabilitar usuario](deshabilitar.md) |

## Dónde se guarda

| Elemento | Qué es | Evidencia |
|---|---|---|
| Usuarios de Cognito | El grupo escribe: deshabilita la cuenta con `AdminDisableUser`. El pool sale de la propiedad `aws.cognito.user-pool-id` | [DisableUserCognitoRepository.java · 33-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/DisableUserCognitoRepository.java#L33-L53), [DisableUserHandler.java · 52-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/DisableUserHandler.java#L52-L56) |
