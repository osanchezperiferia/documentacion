---
title: Procesos asíncronos
summary: Lo que hace QR Management cuando le llega un mensaje a una cola de SQS.
---
# Procesos asíncronos

Lo que hace el servicio cuando le llega un mensaje a una cola de SQS, sin que nadie lo llame por HTTP. Los listeners están en `infraestructure/adapter/queue`.

| Proceso | Cola (propiedad) | Estado | Ver |
|---|---|---|---|
| Inscripción del QR | `aws.sqs.qr-enroll-queue` | Activo | [Inscripción del QR](inscripcion-qr.md) |
| Devolución del QR | `aws.sqs.qr-devolution-queue` | Activo | [Devolución del QR](devolucion-qr.md) |
| Creación de comercio | `aws.sqs.qr-register-commerce` | Inactivo | Sin página |

> **Por validar.** Qué sistema deja los mensajes en cada cola. El código del servicio no lo dice. Lo sabría el equipo dueño de QR Management.

La creación de comercio está inactiva: `CommerceListener` tiene su `@Queue` comentado, así que no escucha ninguna cola. [CommerceListener.java · 22-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/CommerceListener.java#L22-L25)
