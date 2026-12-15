---
title: Procesos asíncronos
summary: Lo que hace QR Management MSC cuando llega un mensaje a la cola SQS de generación.
---
# Procesos asíncronos

El servicio procesa mensajes de SQS sin recibir una petición HTTP. Tiene un listener activo.

| Proceso | Cola | Estado | Ver |
|---|---|---|---|
| Generación de QR | `aws.sqs.qr-generation-queue` | Activo | [Generación de QR](generacion-qr.md) |
