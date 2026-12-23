---
title: Vinculación
summary: Qué es la notificación de vinculación de un comercio y el endpoint que la recibe.
---
# Vinculación

Qué es una notificación de vinculación para este servicio y qué endpoint la recibe.

## Qué es

Una notificación de vinculación es el aviso de que un comercio quedó vinculado a uno o más productos de pago. Lleva el documento del dueño del comercio, los productos (`LINK` o `PASARELA`), la entidad, el convenio y los medios de pago.

El comercio no llega identificado por su id. El servicio lo busca en Commerce Management con el documento del dueño, y ese id es el que va en el mensaje que publica. [NotifyBondingService.java · 42-55](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L42-L55)

El servicio no guarda la notificación. Si hay que repetirla, quien llama la envía de nuevo, y el servicio publica otro mensaje: no detecta repetidas.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/bonding` | Busca el comercio y publica su vinculación en el tema SNS | [Notificar vinculación](notificar-vinculacion.md) |
