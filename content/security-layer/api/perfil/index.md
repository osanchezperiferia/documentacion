---
title: Perfil
summary: El endpoint que guarda el género, las fechas de nacimiento y de expedición y el comercio de un usuario.
---
# Perfil

Qué endpoint guarda el perfil de un usuario y dónde queda.

## Qué es

El perfil son cuatro atributos del usuario en Cognito: género, fecha de expedición del documento, fecha de nacimiento y comercio. El endpoint los escribe y después los copia a la información del usuario en la caché.

El mismo handler atiende el proceso que llega por cola. Ver [Actualizar perfil](../../procesos/actualizar-perfil.md).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/customer-profile` | Guarda los datos del perfil en Cognito y en la caché | [Guardar perfil](guardar.md) |

## Dónde se guarda

| Elemento | Qué es | Evidencia |
|---|---|---|
| | |   | P |
| | |   | C |
