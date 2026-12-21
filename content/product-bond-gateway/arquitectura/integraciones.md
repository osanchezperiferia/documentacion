---
title: Integraciones
summary: El servicio HTTP al que llama Product Bond Gateway y las colas en las que escribe, con su método, su URL o su nombre y dónde está el detalle.
---
# Integraciones

Esta página lista lo que Product Bond Gateway envía fuera: el servicio HTTP al que llama y las colas en las que escribe. El servicio no lee colas. Las cabeceras, el cuerpo y lo que lee de cada respuesta están en la sección enlazada en *Detalle*.

## Servicios HTTP

El valor de la URL no está en el repositorio: sale de Parameter Store al arrancar (ver [Piezas del servicio](contenedores.md)). La columna *URL* dice qué propiedad da ese valor y qué le agrega el código.

| Sistema | Para qué | Método | URL | Detalle |
|---|---|---|---|---|
| Servicio de productos | Registrar el producto pedido en estado `Solicitado`, con el modelo `Gateway` y los medios de pago | `POST` | valor de `dale.url-product-management` + nada: el código no agrega ruta ni parámetros · [ProductManagementLowLevelClient.java · 41-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L41-L46), [ProductManagementLowLevelClient.java · 64-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L64-L71) | [Solicitar vinculación](../api/vinculacion/solicitar-vinculacion.md#llamada-al-servicio-de-productos) |

El cliente se llama `pasarela-product-management`. `application.yml` le da un pool de hasta 100 conexiones y un grupo de 20 hilos de Netty, y el servicio le fija el tiempo de espera de conexión y de lectura. [application.yml · 24-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L24-L35), [MicronautHttpClientTimeoutListener.java · 18-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/MicronautHttpClientTimeoutListener.java#L18-L33)

## Colas

Las dos son colas de SQS y el servicio solo escribe en ellas, siempre a través de una librería interna.

| Cola | Nombre (propiedad y valor) | Lee o escribe | Para qué | Detalle |
|---|---|---|---|---|
| Cola de notificaciones | No sale de una propiedad de Micronaut: la librería `dale-pasarela-commons` lee el nombre del parámetro `/<dale.path-parameter-store>/lib/sqs/queue-link` y la región de `/<dale.path-parameter-store>/application/region` · [NotificationAdapter.java · 31-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L31-L32), [NotificationAdapter.java · 52-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L52-L61) | Escribe | Pedir dos correos tras guardar la solicitud: uno al banco, con la plantilla `174`, y otro al comercio, con la plantilla `166` | [Solicitar vinculación](../api/vinculacion/solicitar-vinculacion.md#mensaje-a-la-cola-de-notificaciones) |
| Cola de analítica | `aws.sqs.analytic-queue`; no está en `application.yml` y la librería pone por defecto `dale-portal-sqs-analytics-kinesis-sender` · [AnalyticsEventRequestGatewayAdapter.java · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L64), [AnalyticsEventRequestGatewayAdapter.java · 92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L92) | Escribe | Dejar el resultado de cada solicitud: éxito con todos sus datos, o fallo con el código | [Solicitar vinculación](../api/vinculacion/solicitar-vinculacion.md#mensaje-a-la-cola-de-analítica) |

El nombre de la cola de analítica y su valor por defecto están en `AnalyticMessageQueue.class` de `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar`, que la escribe con Micronaut JMS. La cola de notificaciones la escribe `DaleNotification.class` de `dale-pasarela-commons-1.1.0-5.jar`, con un `SqsClient` del AWS SDK v2.

`AwsConfiguration` crea además un cliente `AmazonSQS` del AWS SDK v1 que ningún código usa. [AwsConfiguration.java · 79-83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L79-L83)

## Otros

| Sistema | Para qué | Medio | Configuración (propiedad) | Detalle |
|---|---|---|---|---|
| Parameter Store, datos del banco | Leer el correo y la imagen del banco para los correos | Lectura directa con el AWS SDK v2, en cada correo | `dale.path-parameter-store` arma la ruta · [CommonUtil.java · 25-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L25-L34) | [Datos del banco](datos.md#datos-del-banco) |
| Parameter Store, configuración | Dar las propiedades que no están en el repositorio | AWS Systems Manager, al arrancar | La ruta depende del ambiente · [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L6-L13) | [Cómo se carga](../configuracion/index.md) |
| KMS | Dar las llaves con que el `DynamoDBMapper` cifra y firma las filas | AWS SDK v1 (`AWSKMSAsync`) | `aws.params.keyArn` y `aws.params.defaultRegion` · [AwsConfiguration.java · 60-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L60-L61), [AwsConfiguration.java · 85-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L85-L93) | [Datos](datos.md) |

Las tablas de DynamoDB y Redis están en [Datos](datos.md).
