---
title: Con quién se comunica
summary: Qué recibe Notificación Vinculación EKS, a qué servicio llama y dónde publica el resultado.
---
# Con quién se comunica

Esta página muestra a Notificación Vinculación EKS como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla. Sirve para saber de quién depende: si Commerce Management falla, no se puede avisar la vinculación; si falla el tema SNS, el aviso se pierde.

Vista de contexto, C4 nivel 1. Cada llamada y cada propiedad está en [Integraciones](integraciones.md). La configuración está en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Notificación Vinculación EKS
  accDescr: Por dónde recibe trabajo Notificación Vinculación EKS y con qué sistemas habla
  CLI["Cliente de la API"]
  NV(["Notificación Vinculación EKS"])
  COM["Commerce Management<br/>consulta del comercio"]
  SNS["Tema SNS<br/>de vinculaciones"]
  CLI -->|"1. HTTP/JSON"| NV
  NV -->|"2. HTTP/JSON"| COM
  NV -->|"3. SNS"| SNS
```

**Paso a paso del diagrama**

1. El cliente de la API envía la notificación de vinculación. Ver [API](../api/index.md). [BondingNotificationController.java · 32-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L32-L49)
2. El servicio busca el comercio por el documento de su dueño. [CommerceHttpClient.java · 19-24](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/CommerceHttpClient.java#L19-L24), [QueryCommerceAdapter.java · 64-68](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L64-L68)
3. Si lo encuentra, publica los datos de la vinculación en el tema. [SnsProducerAdapter.java · 46-55](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L46-L55)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Notificación Vinculación EKS | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 13-18](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/Application.java#L13-L18) |
| Cliente de la API | Llama al endpoint por HTTP. Ver [API](../api/index.md) | [BondingNotificationController.java · 37](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L37) |
| Commerce Management | Devuelve el id, el correo del administrador y el nombre del comercio | [CommerceResponse.java · 20-26](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/data/CommerceResponse.java#L20-L26) |
| Tema SNS de vinculaciones | Recibe un mensaje por cada vinculación notificada | [SnsConfiguration.java · 20-27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/aws/SnsConfiguration.java#L20-L27) |
