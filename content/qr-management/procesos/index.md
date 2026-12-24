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

La creación de comercio está inactiva: `CommerceListener` tiene su `@Queue` comentado, así que no escucha ninguna cola. [CommerceListener.java · 22-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/CommerceListener.java#L22-L25)

## Qué pasa si falla un mensaje

Los dos listeners llaman a su handler y no atrapan errores. [QrEnrollListener.java · 48-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L48-L57), [GiveBackQrListener.java · 40-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L40-L42)

- **Inscripción del QR**: el error sale del listener si no encuentra la cuenta de pago (`02`), si el servicio externo no registra el QR (`05`) o si falla el envío a la cola de generación (`07`). También sale cualquier fallo entre pasos que no tienen código propio. [RegisterQrHandler.java · 174-190](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L174-L190), [RegisterQrHandler.java · 224-246](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L224-L246), [RegisterQrHandler.java · 268-279](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L268-L279)
- **Devolución del QR**: sale del listener un error anterior al envío, como no encontrar la cuenta de pago. Desde que arma el body, el handler atrapa el error y escribe `04`: el mensaje termina sin error, salvo que falle esa escritura. [GiveBackQrHandler.java · 187-193](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L187-L193), [GiveBackQrHandler.java · 243-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L243-L248)

> **Advertencia.** Un mensaje cuyo proceso termina en error se borra de la cola y no se reintenta. Micronaut JMS lo pasa a otro hilo y lo confirma a SQS enseguida, sin esperar el resultado. El error solo queda en el log, como `Failed to process a message`. SQS solo vuelve a entregar un mensaje si el listener no pudo recibirlo, por ejemplo con todos sus hilos ocupados. Por eso, un mensaje que falló tampoco llega a una cola de errores. Comprobado en `AbstractJMSListenerMethodProcessor` de micronaut-jms-core 2.0.0-M1 y `SQSSessionCallbackScheduler` de amazon-sqs-java-messaging-lib 1.0.8.
