---
title: Generación de QR
summary: Operaciones para consultar el avance o generar un QR de forma directa.
---
# Generación de QR

Este grupo permite consultar la última traza de un comercio o pedir un QR de forma directa. El proceso completo que llega por cola está en [Generación de QR](../../procesos/generacion-qr.md).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/qr/qrcode` | Devuelve la última traza guardada para el comercio | [Consultar estado](consultar-estado.md) |
| POST | `/v1/qr/qrcode/create` | Llama al servicio externo y devuelve el QR o su error | [Generar QR](generar.md) |

## Dónde se guarda

La consulta lee la tabla de trazas. La generación directa no guarda una traza. Ver [Datos](../../arquitectura/datos.md).
