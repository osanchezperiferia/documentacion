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
| | |   | E |
