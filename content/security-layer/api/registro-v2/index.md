---
title: Registro v2
summary: Los 2 endpoints de registro que reciben los datos personales cifrados, en un campo o por separado.
---
# Registro v2

Qué endpoints crean usuarios con la segunda versión del registro y en qué se diferencian.

## Qué es

La segunda versión crea el usuario en Cognito y su fila en la tabla de acceso, como [Registro](../registro/index.md). Cambia la forma de recibir los datos: el registro de persona natural los recibe juntos, cifrados con RSA en el campo `information`.

El registro de persona jurídica recibe los campos por separado, no valida OTP ni envía mensaje a la cola. Ver [Registrar persona jurídica](registrar-juridica.md).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/signupv2` | Crea un usuario a partir de los datos cifrados en `information` | [Registrar usuario v2](registrar.md) |
| POST | `/v1/security-layer/signupv2/legal` | Crea un usuario de persona jurídica | [Registrar persona jurídica](registrar-juridica.md) |

## Dónde se guarda

| Elemento | Qué es | Evidencia |
|---|---|---|
| | |   | U |
| | |   | T |
