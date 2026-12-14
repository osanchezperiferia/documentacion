---
title: Cierre de sesión
summary: Los 2 endpoints que cierran la sesión de un usuario, por su token o por su nombre de usuario.
---
# Cierre de sesión

Qué endpoints cierran la sesión de un usuario y qué borran o cambian al hacerlo.

## Qué es

Cerrar la sesión invalida en Cognito todos los tokens del usuario, marca vencida su fila en la tabla de acceso y borra su información de la caché.

La diferencia está en cómo se identifica al usuario: el primero usa el token de acceso y el segundo, el nombre de usuario cifrado con RSA.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/security-layer/logout` | Cierra la sesión del dueño del token de acceso | [Cerrar sesión](logout.md) |
| POST | `/v1/security-layer/logoff` | Cierra la sesión de un nombre de usuario | [Cerrar sesión por usuario](logoff.md) |

## Dónde se guarda

| Elemento | Qué es | Evidencia |
|---|---|---|
| | |   | T |
| | |   | C |
