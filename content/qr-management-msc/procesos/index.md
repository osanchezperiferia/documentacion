---
title: Procesos asíncronos
summary: Lo que hace QR Management MSC cuando llega un mensaje a la cola de SQS de generación.
---
# Procesos asíncronos

Un proceso asíncrono es trabajo que el servicio hace sin que nadie lo llame por HTTP: empieza cuando llega un mensaje a una cola de SQS. QR Management MSC escucha una cola y, al terminar, deja un mensaje en otra.

| Proceso | Cola (propiedad) | Cola en la que escribe | Estado | Ver |
|---|---|---|---|---|
| Generación de QR | `aws.sqs.qr-generation-queue` | `aws.sqs.qr-commerce-update-queue` | Activo | [Generación de QR](generacion-qr.md) |

El listener solo existe si `micronaut.jms.sqs.enabled` es `true`, como lo fija `application.yml`. Ver [Propiedades](../configuracion/propiedades.md).

## Qué pasa si falla un mensaje

El listener llama al handler y no atrapa errores: solo limpia el `traceId` del log al terminar. [QrGenerationListener.java · 51-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L51-L81)

- **El servicio de generación no devuelve el QR**: el proceso escribe el código `11` y lanza una excepción, que sale del listener. [QrGenerationHandler.java · 171-191](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L171-L191)
- **Falla un paso sin código propio**: no se escribe fila nueva y la generación queda en el último código escrito. Los casos están en [Generación de QR](generacion-qr.md#flujo).

En los dos casos el mensaje se borra de la cola y no se reintenta. Ver el aviso en [Generación de QR](generacion-qr.md#flujo).
