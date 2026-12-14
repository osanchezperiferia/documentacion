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

| Elemento | Qué es | Evidencia |
|---|---|---|
| | |   | C |
