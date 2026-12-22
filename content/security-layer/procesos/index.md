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

> **Por validar.** Qué pasa con un mensaje cuyo procesamiento termina en error. El servicio no configura reintentos del mensaje ni una cola de errores, así que depende de cómo confirma Micronaut JMS el mensaje a SQS. Falta comprobar si el mensaje se borra o vuelve a la cola.
