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
| | |   | E |
