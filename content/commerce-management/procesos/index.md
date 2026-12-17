---
title: Procesos asíncronos
summary: Lo que hace Commerce Management cuando le llega un mensaje a una de sus cuatro colas de SQS.
---
# Procesos asíncronos

Lo que hace el servicio cuando le llega un mensaje a una cola de SQS, sin que nadie lo llame por HTTP. Los listeners están en `infraestructure/adapter/queue`; todos atienden de 1 a 10 mensajes a la vez y solo existen si `micronaut.jms.sqs.enabled` está activa. [application.yml · 11-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L11-L13), [application.yml · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L42-L45)

| Proceso | Cola (propiedad) | Estado | Ver |
|---|---|---|---|
| Actualización del perfil por cola | `aws.sqs.update-commerce-queue` | Activo | [Actualización del perfil por cola](actualizacion-perfil.md) |
| Correo del administrador | `aws.sqs.adminemail-commerce-queue` | Activo | [Correo del administrador](correo-administrador.md) |
| Activación del QR | `aws.sqs.qr-commerce-update` | Activo | [Activación del QR](activacion-qr.md) |
| Merchant del comercio | `aws.sqs.save-merchant-queue` | Activo | [Merchant del comercio](merchant-comercio.md) |

Solo la cola de actualización del perfil tiene nombre en `application.yml` (`dale-sqs-notificacion-commerce-management`); las otras tres salen de Parameter Store. [UpdateCommerceListener.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/UpdateCommerceListener.java#L43), [AdminEmailListener.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/AdminEmailListener.java#L39), [QRCommerceUpdateListener.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/QRCommerceUpdateListener.java#L39), [SaveCommerceDataListener.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/SaveCommerceDataListener.java#L21)
