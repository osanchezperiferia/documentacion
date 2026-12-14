---
title: Usuarios públicos
summary: El endpoint público que comprueba si existe un usuario, con el client id de Cognito cifrado.
---
# Usuarios públicos

Qué endpoint comprueba la existencia de un usuario desde una ruta pública.

## Qué es

Las rutas bajo `/v1/security-layer/public` exigen la cabecera `clientid`: el client id de Cognito cifrado con RSA. El servicio la descifra y la compara con `aws.cognito.client-id`; si no es igual, responde 400 `"14"`.

Este endpoint hace las mismas búsquedas que [Comprobar existencia](../usuarios/comprobar-existencia.md). Solo lee Cognito: no guarda nada.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/public/session/user-exists` | Dice si ya hay usuarios con un nombre, un correo o un celular | [Comprobar usuario](comprobar-usuario.md) |
