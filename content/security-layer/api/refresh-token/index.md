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

| Elemento | Qué es | Evidencia |
|---|---|---|
| | |   | C |
