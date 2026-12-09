---
title: Validaciones
summary: Validan el comercio contra el servicio externo y piden o generan sus llaves en el core.
---
# Validaciones

Validan el comercio contra el servicio externo y piden o generan sus llaves en el core.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/qr/validate-keys` | Pide las llaves al core y, si llegan, actualiza el registro del comercio. |  |
| POST | `/v1/qr/validate-merchant` | Valida un comercio (merchant) contra el servicio externo. |  |
| POST | `/v1/qr/ValidateCommerce` | Valida si un comercio ya existe. |  |
| POST | `/v1/qr/register-keys` | Busca la cuenta del comercio y pide generar sus llaves. |  |

> **En desarrollo.** Las páginas de cada endpoint aún no están escritas.
