---
title: Con quién se comunica
summary: Qué recibe Product Bond Gateway y con qué servicios y colas habla.
---
# Con quién se comunica

Esta página muestra a Product Bond Gateway como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si uno de esos sistemas falla o cambia, algo de Product Bond Gateway deja de funcionar.

Vista de contexto, C4 nivel 1. Cada llamada, cola y propiedad está en [Integraciones](integraciones.md). Las tablas, las cachés y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Product Bond Gateway
  accDescr: Por dónde recibe trabajo Product Bond Gateway y con qué servicios y colas habla
  CLI["Cliente de la API"]
  PBG(["Product Bond Gateway"])
  PRO["Servicio de productos<br/>(product-management)"]
  QNOT["Cola de notificaciones"]
  QANA["Cola de analítica"]
  CLI -->|"1. HTTP/JSON"| PBG
  PBG -->|"2. HTTP"| PRO
  PBG -->|"3. SQS, con la librería commons"| QNOT
  PBG -->|"4. SQS, con la librería de analítica"| QANA
```

**Paso a paso del diagrama**

1. El cliente de la API llama al único endpoint, `POST /bond`, por HTTP con JSON. Ver [API](../api/index.md). [ProductBondController.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L32), [ProductBondController.java · 55-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L55-L62)
2. Tras guardar la solicitud, el servicio pide el producto del comercio en estado `Solicitado` con un `POST`. [ProductManagementService.java · 40-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L40-L61), [ProductManagementLowLevelClient.java · 64-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L64-L79)
3. Deja dos correos en la cola de notificaciones, uno para el banco y otro para el comercio. [NotificationAdapter.java · 38-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L38-L61)
4. Deja un evento de analítica con el resultado de la solicitud. [AnalyticsEventRequestGatewayAdapter.java · 39-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L39-L93)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Product Bond Gateway | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 16-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L16-L29) |
| Cliente de la API | Llama al endpoint por HTTP. Ver [API](../api/index.md) | [ProductBondController.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L32) |
| Servicio de productos | Recibe el producto del comercio en estado `Solicitado`. Su URL sale de `dale.url-product-management` | [ProductManagementLowLevelClient.java · 41-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L41-L46) |
| Cola de notificaciones | Recibe los dos correos. La librería `dale-pasarela-commons` lee su nombre de Parameter Store. Ver [Integraciones](integraciones.md#colas) | [NotificationAdapter.java · 52-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L52-L61) |
| Cola de analítica | Recibe el evento de la solicitud. Su nombre sale de `aws.sqs.analytic-queue`, con un valor por defecto en la librería. Ver [Integraciones](integraciones.md#colas) | [AnalyticsEventRequestGatewayAdapter.java · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L64) |
