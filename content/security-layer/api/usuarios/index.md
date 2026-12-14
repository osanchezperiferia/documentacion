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

| Elemento | Qué es | Evidencia |
|---|---|---|
| | |   | U |
| | |   | C |
