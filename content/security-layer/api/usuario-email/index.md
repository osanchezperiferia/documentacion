---
title: Validación de correo
summary: El endpoint público que confirma que un correo es el de un usuario.
---
# Validación de correo

Qué endpoint confirma, desde una ruta pública, que un correo pertenece a un usuario.

## Qué es

Es una ruta pública: exige la cabecera `clientid`, como [Comprobar usuario](../usuarios-publicos/comprobar-usuario.md). Responde 200 sin cuerpo si el correo es el del usuario y 412 `"09"` si no lo es.

Solo lee Cognito: no guarda nada.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/public/session/user-email-exists` | Confirma que el correo es el del usuario | [Validar correo del usuario](validar.md) |
