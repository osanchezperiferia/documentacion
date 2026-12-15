---
title: Habilitar usuario
summary: El endpoint que vuelve a habilitar la cuenta de un usuario en Cognito.
---
# Habilitar usuario

Qué endpoint habilita la cuenta de un usuario y dónde queda ese estado.

## Qué es

Habilitar es la operación administrativa de Cognito contraria a [Deshabilitar usuario](../deshabilitar/deshabilitar.md). No cambia la tabla de acceso: si la fila del usuario tiene `lock` en `S`, el inicio de sesión sigue bloqueado.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/enable` | Habilita la cuenta del usuario | [Habilitar usuario](habilitar.md) |

## Dónde se guarda

| Elemento | Qué es | Evidencia |
|---|---|---|
| Usuarios de Cognito | El grupo escribe: habilita la cuenta con `AdminEnableUser`. El pool sale de la propiedad `aws.cognito.user-pool-id` | [EnableUserCognitoRepository.java · 21-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/EnableUserCognitoRepository.java#L21-L22), [EnableUserCognitoRepository.java · 40-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/EnableUserCognitoRepository.java#L40-L49), [EnableUserHandler.java · 52-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/EnableUserHandler.java#L52-L56) |
