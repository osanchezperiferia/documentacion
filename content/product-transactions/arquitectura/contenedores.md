---
title: Piezas del servicio
summary: Las piezas que forman Product Transactions y dónde lee sus datos.
---
# Piezas del servicio

Esta página abre la caja de Product Transactions y muestra sus piezas: lo que atiende las peticiones, dónde lee sus datos, en qué cola escribe y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Product Transactions
  accDescr: La API HTTP, el filtro de sesión, Redis, la tabla de comercios, la cola de analítica y la configuración
  CLI["Cliente de la API"]
  subgraph APP["Product Transactions · una aplicación Micronaut"]
    FIL["Filtro de sesión"]
    API["API HTTP"]
  end
  RED[("Redis")]
  TCOM[("Tabla de comercios<br/>(DynamoDB)")]
  QANA["Cola de analítica<br/>(SQS)"]
  PST["Parameter Store"]
  EXT["Servicios externos<br/>(ver Con quién se comunica)"]
  CLI -->|"1. HTTP/JSON"| FIL
  FIL -->|"2. Con los datos del token"| API
  API -->|"3. Lee"| RED
  API -->|"4. Escribe el comercio que no estaba"| RED
  API -->|"5. Lee si falta en Redis"| TCOM
  API -->|"6. HTTP"| EXT
  API -->|"7. SQS"| QANA
  APP -->|"8. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Toda petición pasa primero por el filtro de sesión de la librería interna de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`, [ProductTransactionsController.java · 27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L27)
2. El filtro descifra `idtoken` y deja en la petición el usuario y el comercio del token. Después la petición llega al controlador. [ProductTransactionService.java · 268-274](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L268-L274)
3. La API lee en Redis los datos del usuario, los del comercio y la llave pública con la que cifra el teléfono y el correo. [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31), [CommerceProfileImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L27-L31), [ResponseMapper.java · 175-178](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L175-L178)
4. Si el comercio no está en Redis, la librería lo guarda ahí después de leerlo en DynamoDB. Ver [Caché de comercios](datos.md#caché-de-comercios). `CommerceCacheJedis.class` y `CommerceDataService.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar`
5. La librería lee el comercio en la tabla de comercios cuando no lo encuentra en Redis. Ver [Tabla de comercios](datos.md#tabla-de-comercios). `CommerceDatabaseDynamodb.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar`, [CommerceProfileImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L27-L31)
6. La API llama al servicio de selección de cuenta y a ATH por HTTP. Ver [Integraciones](integraciones.md). [AccountSelectionConsumer.java · 68-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L68-L96), [ATHLowLevelClient.java · 47-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L47-L72)
7. La API deja el evento de analítica en la cola de `aws.sqs.analytic-queue`, con la librería de analítica. Ver [Integraciones](integraciones.md#colas). [AnalyticsEventQueryTransactionsByProductIntegrationAdapter.java · 39-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventQueryTransactionsByProductIntegrationAdapter.java#L39-L63)
8. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/resources/bootstrap.yml#L6-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Product Transactions | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API | [Application.java · 15-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L15-L26), [build.gradle · 14-16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L14-L16) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Un controlador con un endpoint. Ver [API](../api/index.md) | [ProductTransactionsController.java · 27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L27), [build.gradle · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L30) |
| Filtro de sesión | Librería `dale-portal-lib-encryption-utilities` | Filtro HTTP que Micronaut aplica a todas las rutas. Descifra `idtoken` y guarda el usuario en la petición | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`, [build.gradle · 78-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L78-L80) |
| Redis | Jedis, dentro de las librerías internas | Caché del usuario, caché de comercios y llave pública del usuario. Se conecta con `aws.redis.primary-endpoint` y `aws.redis.port`. Ver [Datos](datos.md) | [build.gradle · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L64), [build.gradle · 81-83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L81-L83) |
| Tabla de comercios | DynamoDB, dentro de la librería de Redis | Perfil de cada comercio. Solo se lee cuando el comercio falta en Redis. Ver [Datos](datos.md) | [CommerceProfileImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L27-L31) |
| Cola de analítica | SQS | Donde la librería de analítica deja el evento de cada consulta. Propiedad `aws.sqs.analytic-queue`, con un valor por defecto en la librería | `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar` |
| Cliente de SQS | AWS SDK v1 | Lo crea la aplicación con el endpoint y la región de `micronaut.sqs.*` | [SqsClientFactory.java · 20-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/queue/SqsClientFactory.java#L20-L38), [application.yml · 24-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/resources/application.yml#L24-L26) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como las URLs de ATH y de selección de cuenta | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/build.gradle#L55) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/resources/bootstrap.yml#L6-L13)

El código crea además un cliente de S3 y una clase que lee un certificado de un bucket, pero ninguna pieza que corre los usa. Ver [Inconsistencias](../configuracion/inconsistencias.md). [AwsConfiguration.java · 18-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L18-L28), [SslConfig.java · 19-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SslConfig.java#L19-L40)
