---
title: Procesos asíncronos
summary: Lo que hace Security Layer cuando le llega un mensaje a una cola de SQS.
order: 1
---
# Procesos asíncronos

Lo que hace el servicio cuando le llega un mensaje a una cola de SQS, sin que nadie lo llame por HTTP. Los listeners están en `infraestructure/adapter/queue`.

| Proceso | Cola (propiedad) | Estado | Ver |
|---|---|---|---|
| Actualizar perfil | `aws.sqs.customer-profile-queue` | Activo | [Actualizar perfil](actualizar-perfil.md) |
| Deshabilitar usuario | `aws.sqs.lock-account-queue` | Activo | [Deshabilitar usuario](deshabilitar-usuario.md) |

Los dos listeners solo se crean si `micronaut.jms.sqs.enabled` es `true`, como está en `application.yml`. Las dos colas y `aws.sqs.concurrency` no tienen valor en `application.yml`: salen de Parameter Store. [CustomerProfileListener.java · 27-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L27-L38), [DisableUserListener.java · 27-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L27-L34), [application.yml · 12-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L12-L14), [application.yml · 44-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L44-L47)

## Qué pasa si falla un mensaje

Los dos listeners llaman a su handler y no atrapan errores: cualquier error del handler sale del listener. [CustomerProfileListener.java · 40-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/CustomerProfileListener.java#L40-L42), [DisableUserListener.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L36-L38)

> **Advertencia.** Un mensaje cuyo proceso termina en error se borra de la cola y no se reintenta. Micronaut JMS lo pasa a otro hilo y lo confirma a SQS enseguida, sin esperar el resultado. El error solo queda en el log, como `Failed to process a message`. SQS solo vuelve a entregar un mensaje si el listener no pudo recibirlo, por ejemplo con todos sus hilos ocupados. Por eso, un mensaje que falló tampoco llega a una cola de errores. Comprobado en `AbstractJMSListenerMethodProcessor` de micronaut-jms-core 2.0.0-M1 y `SQSSessionCallbackScheduler` de amazon-sqs-java-messaging-lib 1.0.8.
