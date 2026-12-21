---
title: Procesos asíncronos
summary: Lo que hace Product Management cuando le llega un mensaje a su cola de SQS.
---
# Procesos asíncronos

Lo que hace el servicio cuando le llega un mensaje a su cola de SQS, sin que nadie lo llame por HTTP. El listener está en `application/jms`.

| Proceso | Cola (propiedad) | Estado | Ver |
|---|---|---|---|
| Actualizar productos | `aws.sqs.queue-name` | Activo si `micronaut.jms.sqs.enabled` vale `true`, como en `application.yml` | [Actualizar productos](actualizar-productos.md) |

[ProductManagementListener.java · 23-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L23-L35), [application.yml · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L21-L23)
