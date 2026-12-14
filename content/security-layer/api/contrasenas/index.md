---
title: Contraseñas
summary: Los 3 endpoints que cambian la contraseña y gestionan su recuperación, y dónde queda el estado del bloqueo.
---
# Contraseñas

Qué endpoints gestionan la contraseña de un usuario del portal y dónde queda guardado el estado de sus intentos.

## Qué es

La contraseña de un usuario vive en Cognito. Estos tres endpoints la cambian de dos formas: conociendo la anterior, o con la recuperación. La recuperación tiene dos pasos: pedir que Cognito envíe el código y fijar la contraseña nueva.

El segundo paso no recibe el código: fija la contraseña con una operación administrativa de Cognito. Ver [Confirmar recuperación](confirmar-recuperacion.md).

## Endpoints

Los tres están bajo `/v1/security-layer/pass`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/pass/change` | Cambia la contraseña de un usuario que conoce la anterior | [Cambiar contraseña](cambiar.md) |
| POST | `/v1/security-layer/pass/forgotpassword` | Pide a Cognito enviar el código de recuperación | [Solicitar recuperación](solicitar-recuperacion.md) |
| POST | `/v1/security-layer/pass/confirmforgotpassword` | Fija la contraseña nueva sin recibir el código | [Confirmar recuperación](confirmar-recuperacion.md) |

## Dónde se guarda

| Elemento | Qué es | Evidencia |
|---|---|---|
| | |   | C |
| | |   | I |
| | |   | T |
| | |   | T |

Los nombres de las tablas están fijos en el código, como constantes.
