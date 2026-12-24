---
title: Con quién se comunica
summary: Qué pone a trabajar a Notificaciones EKS y con qué sistemas habla.
---
# Con quién se comunica

Esta página muestra a Notificaciones EKS como una sola caja y, alrededor, qué lo pone a trabajar y con quién habla. Sirve para saber de quién depende el servicio. Si el gateway o el servicio de token fallan, los avisos no salen y se reintentan.

Vista de contexto, C4 nivel 1. El detalle de cada llamada está en [Integraciones](integraciones.md). Las tablas, la cola y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Notificaciones EKS
  accDescr: Por dónde recibe trabajo Notificaciones EKS y a qué sistemas llama
  COL["Cola de notificaciones"]
  CLI["Cliente de la API"]
  NOT(["Notificaciones EKS"])
  TOK["Servicio de token<br/>de ATH"]
  GAT["Gateway de<br/>notificaciones"]
  COL -->|"1. SQS: pedido de aviso"| NOT
  CLI -->|"2. HTTP: GET /health"| NOT
  NOT -->|"3. HTTPS: pide el token"| TOK
  NOT -->|"4. HTTPS/JSON: envía el aviso"| GAT
  NOT -->|"5. SQS: reintento"| COL
```

**Paso a paso del diagrama**

1. Cada mensaje de la cola pide enviar un aviso. Ver [Enviar notificación](../procesos/enviar-notificacion.md). [NotificationListener.java · 45-51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L45-L51)
2. El único endpoint es el de salud, que publica Micronaut. Ver [API](../api/index.md). [build.gradle · 59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L59)
3. Una librería interna pide a ATH el token de acceso, si no tiene uno vigente. [AthTokenManager.java · 18-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L18-L28)
4. Envía el aviso con un `POST`. [NotificationConsumerHttp.java · 52-69](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L52-L69)
5. Si el envío falla, deja el mensaje otra vez en la misma cola. [NotificationListener.java · 56-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L56-L59)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Notificaciones EKS | El microservicio: una sola aplicación Micronaut con un listener. Ver [Piezas del servicio](contenedores.md) | [Application.java · 13-18](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/Application.java#L13-L18) |
| Cola de notificaciones | De donde salen los pedidos y a donde vuelven los que fallan. Ver [Integraciones](integraciones.md#colas) | [NotificationListener.java · 45](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L45), [JmsNotificationProducer.java · 28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/JmsNotificationProducer.java#L28) |
| Cliente de la API | Pide `GET /health` para saber si el servicio está arriba. Ver [API](../api/index.md) | [build.gradle · 59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/build.gradle#L59) |
| Servicio de token de ATH | Da el token que va en la cabecera `Authorization`. Ver [Llamada al servicio de token](../procesos/enviar-notificacion.md#llamada-al-servicio-de-token) | [AthTokenManager.java · 22-23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L22-L23) |
| Gateway de notificaciones | Recibe el aviso. Ver [Llamada al gateway de notificaciones](../procesos/enviar-notificacion.md#llamada-al-gateway-de-notificaciones) | [NotificationConsumerHttp.java · 44-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L44-L59) |
