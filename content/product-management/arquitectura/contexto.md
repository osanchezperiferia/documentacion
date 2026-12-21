---
title: Con quién se comunica
summary: Por dónde recibe trabajo Product Management y con qué sistemas habla.
---
# Con quién se comunica

Esta página muestra a Product Management como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si uno de esos sistemas falla o cambia, algo de Product Management deja de funcionar.

Vista de contexto, C4 nivel 1. El servicio no llama a ningún servicio HTTP: todo lo que envía fuera va a colas de SQS. Cada cola y propiedad está en [Integraciones](integraciones.md). La tabla, la caché y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Product Management
  accDescr: Por dónde recibe trabajo Product Management y a qué colas envía lo que produce
  CLI["Cliente de la API"]
  QIN["Cola de entrada<br/>actualización de productos"]
  PM(["Product Management"])
  NOT["Colas de salida<br/>notificaciones y analítica"]
  CLI -->|"1. HTTP/JSON"| PM
  QIN -->|"2. SQS"| PM
  PM -->|"3. SQS"| NOT
```

**Paso a paso del diagrama**

1. El cliente de la API llama a los 3 endpoints por HTTP con JSON. Ver [API](../api/index.md). [ProductManagementController.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L45)
2. El servicio lee los mensajes de la cola de actualización de productos y actualiza cada producto que trae. Ver [Procesos asíncronos](../procesos/index.md). [ProductManagementListener.java · 31-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L31-L35)
3. Deja en colas los correos de aviso al comercio y los eventos de analítica de cada registro o cambio. Lo hace a través de dos librerías internas. [ProductManagementNotificationImpl.java · 40-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L40-L48), [AnalyticsEventRequestProductAdapter.java · 93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L93)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Product Management | El microservicio: una sola aplicación Micronaut con la API HTTP y el listener de la cola. Ver [Piezas del servicio](contenedores.md) | [Application.java · 21-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L21-L26) |
| Cliente de la API | Llama a los endpoints por HTTP. Ver [API](../api/index.md) | [ProductManagementController.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L45) |
| Cola de entrada | La cola de actualización de productos, que el servicio lee. Ver [Procesos asíncronos](../procesos/index.md) | [ProductManagementListener.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L31) |
| Colas de salida | La cola de notificaciones y la de analítica, en las que el servicio escribe. Ver [Integraciones](integraciones.md#colas) | [ProductManagementNotificationImpl.java · 40-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L40-L48), [AnalyticsEventRequestProductAdapter.java · 93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L93) |
