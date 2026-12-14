---
title: Llaves
summary: Operaciones HTTP para inscribir, consultar y cambiar llaves de un comercio.
---
# Llaves

Estas rutas gestionan la llave y consultan la cuenta de pago cuando el banco no llega en el body. Las operaciones externas usan cabeceras armadas por factories.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/key/enroll` | Inscribe una llave | [Ver](inscribir.md) |
| POST | `/v1/key/identKey` | Consulta por identidad | [Ver](consultar-identidad.md) |
| POST | `/v1/key` | Consulta por llave | [Ver](consultar.md) |
| PUT | `/v1/key/updateKey` | Actualiza una llave | [Ver](actualizar.md) |
| PUT | `/v1/key/deleteKey` | Elimina una llave | [Ver](eliminar.md) |
| PUT | `/v1/key/blockAccount` | Bloquea una cuenta | [Ver](bloquear-cuenta.md) |
| PUT | `/v1/key/suspensionKey` | Suspende una llave | [Ver](suspender.md) |