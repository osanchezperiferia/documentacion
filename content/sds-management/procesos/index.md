---
title: Procesos asíncronos
summary: Lo que hace SDS Management cuando le llega un mensaje a una de sus dos colas de SQS.
---
# Procesos asíncronos

Lo que hace el servicio cuando le llega un mensaje a una cola de SQS, sin que nadie lo llame por HTTP. Cada proceso hace lo mismo que un endpoint de la API, con los mismos datos, pero no responde a nadie. Los listeners están en `infraestructure/adapter/queue` y solo se activan con `micronaut.jms.sqs.enabled` en `true`, como está en `application.yml`. [application.yml · 10-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L10-L12), [UserSDSListener.java · 27-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L27-L29)

| Proceso | Cola (propiedad) | Estado | Endpoint equivalente | Ver |
|---|---|---|---|---|
| Registro de usuario | `aws.sqs.user-sds-queue` | Activo | [Registrar usuario](../api/registro/registrar.md) | [Registro de usuario por cola](registro-usuario.md) |
| Cambio de contraseña | `aws.sqs.change-pass-sds-queue` | Activo | [Cambiar contraseña](../api/contrasena/cambiar.md) | [Cambio de contraseña por cola](cambio-contrasena.md) |

Los dos listeners leen con la concurrencia de `aws.sqs.concurrency`, que `application.yml` fija en `1-10`: entre 1 y 10 mensajes a la vez por cola. [application.yml · 46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L46), [UserSDSListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L38), [ChangePassSDSListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L38)

El servicio no escribe en ninguna cola. `aws.sqs.update-commerce-queue` está en `application.yml`, pero ningún código la usa. [application.yml · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L45)

## Qué pasa si falla un mensaje

El listener llama al handler y descarta lo que devuelve: un resultado con `success` en `false` no se guarda, no se publica y no se reintenta. Queda solo en el log de las anotaciones de traza. Un error del procesamiento, como un fallo del token o de la llamada a SDS, sale del listener sin que el servicio lo atrape. [UserSDSListener.java · 40-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L40-L42), [ChangePassSDSListener.java · 40-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L40-L42)

> **Advertencia.** Un mensaje cuyo proceso termina en error se borra de la cola y no se reintenta. Micronaut JMS lo pasa a otro hilo y lo confirma a SQS enseguida, sin esperar el resultado. El error solo queda en el log, como `Failed to process a message`. SQS solo vuelve a entregar un mensaje si el listener no pudo recibirlo, por ejemplo con todos sus hilos ocupados. Por eso, un mensaje que falló tampoco llega a una cola de errores. Comprobado en `AbstractJMSListenerMethodProcessor` de micronaut-jms-core 2.0.0-M1 y `SQSSessionCallbackScheduler` de amazon-sqs-java-messaging-lib 1.0.8.
