---
title: Procesos asíncronos
summary: Lo que hace QR Management MSC cuando llega un mensaje a la cola de SQS de generación.
---
# Procesos asíncronos

Un proceso asíncrono es trabajo que el servicio hace sin que nadie lo llame por HTTP: empieza cuando llega un mensaje a una cola de SQS. QR Management MSC escucha una cola y, al terminar, deja un mensaje en otra.

| Proceso | Cola que lee | Cola en la que escribe | Ver |
|---|---|---|---|
| Generación de QR | `aws.sqs.qr-generation-queue` | `aws.sqs.qr-commerce-update-queue` | [Generación de QR](generacion-qr.md) |

El listener solo existe si `micronaut.jms.sqs.enabled` es `true`, como lo fija `application.yml`. Ver [Propiedades](../configuracion/propiedades.md).
