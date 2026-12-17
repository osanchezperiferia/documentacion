---
title: Correo del QR
summary: Qué hace el grupo Correo del QR, su endpoint y a qué cola deja el correo.
---
# Correo del QR

Qué hace el grupo Correo del QR, qué endpoint tiene y a dónde deja el correo.

## Qué es

El comercio puede pedir que le envíen su código QR a un correo. El servicio no envía el correo: arma el mensaje con los datos del comercio y lo deja en la cola de notificaciones.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/qr/email` | Deja en la cola de notificaciones el correo con el QR del comercio para la dirección de la cabecera `email` | [Enviar correo con el QR](enviar-correo.md) |

## Dónde se guarda

No guarda nada. Lee el usuario de la [caché de sesión del usuario](../../arquitectura/datos.md#caché-de-sesión-del-usuario), lee el comercio de la [caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio) y escribe en la cola de notificaciones: ver [Integraciones](../../arquitectura/integraciones.md#colas).

Ficha en el diccionario de datos: [Caché de sesión del usuario](../../arquitectura/datos.md#caché-de-sesión-del-usuario), [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio).
