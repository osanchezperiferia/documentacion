---
title: Sugerencias y notificaciones
summary: Rutas para obtener sugerencias, notificar una llave y recuperar notificaciones fallidas.
---
# Sugerencias y notificaciones

Estas rutas seleccionan una estrategia según el banco. La estrategia obtiene un token, arma la llamada y puede guardar el resultado de una notificación.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/key/suggestionKey` | Solicita sugerencias de llave | [Ver](consultar.md) |
| POST | `/v1/key/notificationKey` | Notifica el estado de una llave | [Ver](notificar.md) |
| GET | `/v1/key/save/notification/failed` | Recupera notificaciones no completadas | [Ver](consultar-notificaciones-fallidas.md) |