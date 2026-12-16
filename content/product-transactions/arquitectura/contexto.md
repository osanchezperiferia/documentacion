---
title: Con quién se comunica
summary: Qué recibe Product Transactions y con qué servicios habla, agrupados por plataforma.
---
# Con quién se comunica

Esta página muestra a Product Transactions como una sola caja y, alrededor, por dónde le llega el trabajo y con qué otros sistemas habla para hacerlo. Sirve para saber de quién depende el servicio: si uno de esos sistemas falla o cambia, la consulta de transacciones deja de funcionar.

Vista de contexto, C4 nivel 1. Cada caja agrupa servicios del mismo dueño o plataforma; cada llamada, cola y propiedad está en [Integraciones](integraciones.md). La caché, la tabla y la configuración están en [Piezas del servicio](contenedores.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Con quién se comunica Product Transactions
  accDescr: Por dónde recibe trabajo Product Transactions y con qué servicios habla
  CLI["Cliente de la API"]
  PT(["Product Transactions"])
  SEL["Selección de cuenta<br/>cuenta del comercio"]
  ATH["ATH<br/>transacciones por producto"]
  ANA["Cola de analítica<br/>evento de la consulta"]
  CLI -->|"1. HTTP/JSON"| PT
  PT -->|"2. HTTP"| SEL
  PT -->|"3. HTTP con llave de API"| ATH
  PT -->|"4. SQS"| ANA
```

**Paso a paso del diagrama**

1. El cliente de la API llama al único endpoint por HTTP. Ver [API](../api/index.md). [ProductTransactionsController.java · 27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L27), [ProductTransactionsController.java · 74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L74)
2. Pide la cuenta del comercio al servicio de selección de cuenta y lee de su token el banco de esa cuenta. [AccountSelectionConsumer.java · 70-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L70-L96)
3. Pide a ATH las transacciones del rango de fechas y de la página, con la llave de API que da Parameter Store. [ATHLowLevelClient.java · 47-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L47-L72), [ATHLowLevelClient.java · 110-111](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L110-L111)
4. Deja en la cola de analítica un evento con el resultado de la consulta, por medio de la librería interna de analítica. [AnalyticsEventQueryTransactionsByProductIntegrationAdapter.java · 39-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventQueryTransactionsByProductIntegrationAdapter.java#L39-L63)

Además, el servicio lee los datos del usuario y del comercio en Redis, y la librería de Redis lee el comercio en DynamoDB si no está en la caché. Son almacenes, no servicios: están en [Piezas del servicio](contenedores.md) y en [Datos](datos.md).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Product Transactions | El microservicio: una sola aplicación Micronaut con la API HTTP. Ver [Piezas del servicio](contenedores.md) | [Application.java · 15-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L15-L26) |
| Cliente de la API | Llama al endpoint por HTTP. Ver [API](../api/index.md) | [ProductTransactionsController.java · 74-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L74-L90) |
| Selección de cuenta | Da un token con la cuenta del comercio para el producto QR | [AccountSelectionConsumer.java · 60-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L60-L61), [AccountSelectionConsumer.java · 112-114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L112-L114) |
| ATH | Da las transacciones del comercio, paginadas | [ParameterStoreImpl.java · 20-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/parameterstore/ParameterStoreImpl.java#L20-L21), [ATHLowLevelClient.java · 74-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L74-L89) |
| Cola de analítica | La cola SQS en la que la librería de analítica deja el evento de cada consulta. Ver [Integraciones](integraciones.md#colas) | [AnalyticsService.java · 40-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L40-L69) |
