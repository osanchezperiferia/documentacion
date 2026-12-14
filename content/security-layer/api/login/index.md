---
title: Inicio de sesión
summary: Los 2 endpoints que inician la sesión de un usuario y devuelven sus tokens, su estado y su menú, y dónde queda la sesión.
---
# Inicio de sesión

Qué endpoints inician la sesión de un usuario del portal y dónde queda guardado lo que deja cada inicio.

## Qué es

Iniciar sesión valida el usuario y la contraseña en Cognito y devuelve los tokens cifrados con AES, el estado del usuario y su menú. También lleva la cuenta de los intentos fallidos y bloquea al usuario cuando llegan al máximo.

Las dos rutas usan el mismo handler y responden igual. Ver [Iniciar sesión por token](token-login.md).

## Endpoints

Los dos reciben las mismas cabeceras y el mismo body.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/login` | Inicia la sesión y devuelve los tokens en cabeceras | [Iniciar sesión](login.md) |
| POST | `/v1/security-layer/token/login` | Inicia la sesión con el mismo handler | [Iniciar sesión por token](token-login.md) |

## Dónde se guarda

| Elemento | Qué es | Evidencia |
|---|---|---|
| | |   | T |
| | |   | I |
| | |   | S |
| | |   | C |
| | |   | M |
| | |   | C |

Los nombres de las tablas están fijos en el código, como constantes.
