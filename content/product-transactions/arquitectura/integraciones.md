---
title: Integraciones
summary: Los servicios HTTP a los que llama Product Transactions y la cola en la que escribe, con su método, su URL o su nombre y dónde está el detalle.
---
# Integraciones

Esta página lista lo que Product Transactions envía fuera: cada servicio HTTP al que llama y la cola en la que escribe. El servicio no lee colas. Las cabeceras, el cuerpo y lo que lee de cada respuesta están en la sección enlazada en *Detalle*.

## Servicios HTTP

El valor base de cada URL no está en el repositorio: sale de Parameter Store al arrancar (ver [Piezas del servicio](contenedores.md)). La columna *URL* dice qué propiedad da ese valor y qué le agrega el código. Los dos clientes son de Apache HttpClient y usan el pool y el tiempo de espera de [Propiedades](../configuracion/propiedades.md#clientes-http).

| Sistema | Para qué | Método | URL | Detalle |
|---|---|---|---|---|
| Selección de cuenta | Obtener la cuenta del comercio y, de ella, el banco con el que se consulta ATH | `GET` | valor de `qr.account-selection.consumers.api` + el parámetro `?product=QR` · [AccountSelectionConsumer.java · 60-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L60-L61), [AccountSelectionConsumer.java · 112-114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L112-L114) | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md#llamada-al-servicio-de-selección-de-cuenta) |
| ATH | Obtener las transacciones del comercio en un rango de fechas, paginadas | `GET` | valor de `ath.config.url` + los parámetros `StartDt`, `EndDate`, `Page` y `Limit` · [ParameterStoreImpl.java · 20-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/parameterstore/ParameterStoreImpl.java#L20-L21), [ATHLowLevelClient.java · 74-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L74-L89) | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md#llamada-a-ath) |

## Colas

La cola es de SQS y el servicio escribe en ella con Micronaut JMS, a través de la librería interna de analítica.

| Cola | Nombre (propiedad y valor en `application.yml`) | Lee o escribe | Para qué | Detalle |
|---|---|---|---|---|
| Cola de analítica | `aws.sqs.analytic-queue`; no está en `application.yml` y la librería pone por defecto `dale-portal-sqs-analytics-kinesis-sender` · `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar` | Escribe | Dejar un evento `GET_TRX_PRODUCT` con el resultado de cada consulta | [Consultar transacciones por producto](../api/transacciones/consultar-por-producto.md#mensaje-a-la-cola-de-analítica) |

## Otros

| Sistema | Para qué | Medio | Configuración (propiedad) | Detalle |
|---|---|---|---|---|
| Parameter Store | Dar las propiedades que no están en el repositorio | AWS Systems Manager, al arrancar | La ruta depende del ambiente · [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/resources/bootstrap.yml#L6-L13) | [Cómo se carga](../configuracion/index.md) |
| Librería de cifrado | Descifrar `idtoken`, dar el usuario del token y cifrar el teléfono y el correo del pagador | Librería interna | `cipher.*`, ver [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado) | [Filtro de sesión](../api/index.md#filtro-de-sesión), [Llave pública del usuario](datos.md#llave-pública-del-usuario) |
| Librería de Redis | Leer el usuario y el comercio en Redis, y el comercio en DynamoDB si falta | Librería interna | `aws.redis.*` y `aws.dynamodb.region` · [Propiedades](../configuracion/propiedades.md#aws) | [Datos](datos.md) |

La caché y la tabla de comercios están en [Datos](datos.md).
