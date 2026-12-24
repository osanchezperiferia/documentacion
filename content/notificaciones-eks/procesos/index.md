---
title: Procesos asíncronos
summary: El proceso que Notificaciones EKS corre al leer su cola y qué pasa cuando un mensaje falla.
---
# Procesos asíncronos

Lo que hace el servicio cuando llega un mensaje a su cola, sin responder a quien lo dejó. Hay un solo proceso, que envía avisos. Su listener está en `infraestructure/adapter/jms`.

| Proceso | Cola (propiedad) | Estado | Ver |
|---|---|---|---|
| Enviar notificación | `aws.sqs.queue-name` | Activo | [Enviar notificación](enviar-notificacion.md) |

[NotificationListener.java · 32-61](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L32-L61)

El listener solo existe si `micronaut.jms.sqs.enabled` es `true`, como fija `application.yml`. Lee varios mensajes a la vez, según `aws.sqs.concurrency`, que `application.yml` fija en `1-10`. [NotificationListener.java · 35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L35), [NotificationListener.java · 45](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L45), [application.yml · 11-24](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L11-L24)

## Qué pasa si falla un mensaje

El handler atrapa los errores del envío y los convierte en un resultado. El listener decide con ese resultado. [NotificationDataHandler.java · 51-70](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L51-L70), [NotificationListener.java · 51-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L51-L59)

- **Falla el envío o hay un error inesperado:** el resultado es `FAILED_RETRY`. El mensaje vuelve a la cola, hasta el [máximo de intentos](enviar-notificacion.md#máximo-de-intentos).
- **Falta un dato que se valida, el tipo de aviso no existe o se pasó el máximo:** el resultado es `FAILED`. El mensaje no se reintenta y solo queda en el log.
- **El mensaje no se puede leer:** el error ocurre antes del handler. Micronaut lo escribe en el log y el mensaje no se reintenta.

Cada caso, con su evidencia, está en el [Flujo](enviar-notificacion.md#flujo) de Enviar notificación.
