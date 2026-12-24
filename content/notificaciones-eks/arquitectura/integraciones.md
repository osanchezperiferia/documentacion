---
title: Integraciones
summary: Los sistemas a los que llama Notificaciones EKS, la cola que lee y escribe y de dónde trae su configuración.
---
# Integraciones

Esta página lista todo lo que Notificaciones EKS usa fuera de su propio código: los servicios a los que llama, la cola de la que recibe trabajo y los servicios de AWS. El detalle de cada llamada y de cada mensaje está en la sección enlazada en *Detalle*.

## Servicios HTTP

El valor base de las URL no está en el repositorio: llega de Parameter Store.

| Sistema | Para qué | Método | URL | Detalle |
|---|---|---|---|---|
| Gateway de notificaciones | Entregar el aviso | `POST` | Valor de `dale.notification.send.endpoint`, sin ruta ni parámetros agregados · [NotificationConsumerHttp.java · 45](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L45), [NotificationConsumerHttp.java · 57](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L57) | [Llamada al gateway de notificaciones](../procesos/enviar-notificacion.md#llamada-al-gateway-de-notificaciones) |
| Servicio de token de ATH | Obtener el token de la cabecera `Authorization` | `POST` | Valor del parámetro `/<ruta>/lib/ath/auth-url`, sin cambios. `<ruta>` es `dale.notification.dale-runway` · [AthTokenManager.java · 22](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L22), `AthTokenService.class` en `dale-pasarela-commons-1.1.0-6.jar` | [Llamada al servicio de token](../procesos/enviar-notificacion.md#llamada-al-servicio-de-token) |

## Colas

| Cola | Nombre | Lee o escribe | Para qué | Detalle |
|---|---|---|---|---|
| Cola de notificaciones | `aws.sqs.queue-name`; `application.yml` la fija en `dale-link-sqs-notification` · [application.yml · 23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L23) | Lee | Recibir cada pedido de aviso | [Entrada](../procesos/enviar-notificacion.md#entrada) |
| Cola de notificaciones | La misma · [JmsNotificationProducer.java · 28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/JmsNotificationProducer.java#L28) | Escribe | Reintentar un aviso que falló | [Mensaje a la cola de notificaciones](../procesos/enviar-notificacion.md#mensaje-a-la-cola-de-notificaciones) |

El listener y el productor solo existen si `micronaut.jms.sqs.enabled` es `true`, como fija `application.yml`. [application.yml · 11-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L11-L13), [NotificationListener.java · 35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L35), [JmsNotificationProducer.java · 25](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/JmsNotificationProducer.java#L25)

## Otros

| Integración | Para qué | Cómo se usa | Evidencia |
|---|---|---|---|
| Parameter Store, al arrancar | Traer las propiedades que no están en el repositorio, como la URL del gateway | Micronaut la lee bajo la ruta de `rootHierarchyPath`. Ver [Cómo se carga](../configuracion/index.md) | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L58) |
| Parameter Store, al pedir un token | Traer la URL, las credenciales y el certificado del servicio de token | `dale-pasarela-commons` lee los parámetros en `us-east-2`. Ver [Propiedades](../configuracion/propiedades.md#parámetros-que-lee-la-librería-del-token) | `AthTokenService.class` y `AwsConfiguration.class` en `dale-pasarela-commons-1.1.0-6.jar` |
| S3 | Bajar los certificados de los dos clientes HTTP | Ver [Certificados](datos.md#certificados) | [SslConfig.java · 40-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/SslConfig.java#L40-L44) |

Las tablas de DynamoDB están en [Datos](datos.md).
