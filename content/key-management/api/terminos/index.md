---
title: Términos
summary: Rutas que guardan y consultan la aceptación de términos de una llave.
---
# Términos

Estas rutas generan un hash SHA-256 desde el tipo y número de documento. El hash se usa para buscar o guardar la aceptación en DynamoDB.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/key/terms/save` | Guarda la aceptación si no existe | [Ver](guardar.md) |
| GET | `/v1/key/terms` | Consulta si existe aceptación | [Ver](consultar.md) |