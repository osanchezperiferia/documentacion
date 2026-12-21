---
title: Piezas del servicio
summary: Las piezas que forman Product Management y dónde guarda y lee sus datos.
---
# Piezas del servicio

Esta página abre la caja de Product Management y muestra sus piezas. Están lo que atiende las peticiones y los mensajes, dónde guarda sus datos, qué colas lee y escribe y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Por dónde le llega el trabajo está en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Product Management
  accDescr: La API HTTP y el listener de la cola, su tabla, la caché, las colas y la configuración
  CLI["Cliente de la API"]
  QIN["Cola de actualización<br/>de productos (SQS)"]
  subgraph APP["Product Management · una aplicación Micronaut"]
    API["API HTTP"]
    LIS["Listener de la cola"]
  end
  TPR[("Tabla de productos<br/>(DynamoDB)")]
  RED[("Redis<br/>usuarios y comercios")]
  TCO[("Tabla de comercios<br/>(DynamoDB)")]
  QNOT["Cola de notificaciones<br/>(SQS)"]
  QANA["Cola de analítica<br/>(SQS)"]
  PST["Parameter Store"]
  CLI -->|"1. HTTP/JSON"| API
  QIN -->|"2. SQS"| LIS
  API -->|"3. Lee y escribe"| TPR
  LIS -->|"4. Lee y escribe"| TPR
  API -->|"5. Lee y escribe"| RED
  API -->|"6. Lee si falta en Redis"| TCO
  API -->|"7. SQS"| QNOT
  LIS -->|"8. SQS"| QNOT
  API -->|"9. SQS"| QANA
  LIS -->|"10. SQS"| QANA
  APP -->|"11. Lee al arrancar y al notificar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Todas las peticiones pasan por el filtro de sesión de la librería de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). [ProductManagementController.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L45)
2. El listener lee la cola de `aws.sqs.queue-name`. [ProductManagementListener.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L31)
3. Los tres endpoints leen y escriben la tabla de productos. [ProductManagementImpl.java · 47-196](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L47-L196)
4. El proceso de la cola lee, borra y escribe filas en la misma tabla. [ProductManagementService.java · 228-248](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L228-L248)
5. La API lee el usuario de Redis en cada petición. Para el correo lee también el comercio y, si no estaba, lo guarda. [UserCacheImpl.java · 32-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L32-L40), [CommerceProfileImpl.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L28-L32)
6. Si el comercio no está en Redis, la librería lo busca en la tabla de comercios. [CommerceProfileImpl.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L28-L32)
7. Actualizar producto deja el correo de aviso en la cola de notificaciones. [ProductManagementService.java · 181-182](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L181-L182)
8. El proceso de la cola también, si el mensaje trae `adminEmail`. [ProductManagementService.java · 270-276](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L270-L276)
9. Registrar y Actualizar producto dejan un evento de analítica. [ProductManagementService.java · 86-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L86-L92), [ProductManagementService.java · 183-189](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L183-L189)
10. El proceso de la cola deja uno por producto. [ProductManagementService.java · 263-269](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L263-L269)
11. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. La librería de notificaciones vuelve a leer dos parámetros cada vez que envía un correo. [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/resources/bootstrap.yml#L4-L13), [ProductManagementNotificationImpl.java · 44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L44)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Product Management | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API y el listener | [Application.java · 21-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L21-L26), [build.gradle · 14-16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L14-L16) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Un controlador con los 3 endpoints. Ver [API](../api/index.md) | [ProductManagementController.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L45), [build.gradle · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L49) |
| Listener de la cola | Micronaut JMS sobre SQS | Un listener, activo si `micronaut.jms.sqs.enabled` vale `true`. Ver [Procesos asíncronos](../procesos/index.md) | [ProductManagementListener.java · 23-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L23-L35), [build.gradle · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L56) |
| Tabla de productos | DynamoDB | Una fila por producto de un comercio. Ver [Datos](datos.md) | [ProductManagementDynamoEntity.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/ProductManagementDynamoEntity.java#L26) |
| Cliente de DynamoDB | AWS SDK v1, `DynamoDBMapper` | Lo crea la aplicación con la dirección de `aws.params.dynamodb.serviceEndpoint` y la región de `aws.params.defaultRegion` | [AwsConfiguration.java · 30-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L30-L45), [ParameterStoreImpl.java · 20-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L20-L24) |
| Redis | Librería `dale-portal-lib-redis-utilities` (Jedis) | Caché del usuario y caché de comercios. Ver [Datos](datos.md) | [UserCacheImpl.java · 26-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L26-L40), [CommerceProfileImpl.java · 22-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L22-L32) |
| Tabla de comercios | DynamoDB, desde la librería de Redis | Donde la librería busca el comercio que no está en Redis. Ver [Datos](datos.md) | [CommerceProfileImpl.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L28-L32) |
| Cola de actualización de productos | SQS | La lee el listener. Propiedad `aws.sqs.queue-name` | [ProductManagementListener.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L31), [application.yml · 47-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/resources/application.yml#L47-L50) |
| Cola de notificaciones | SQS, desde `dale-pasarela-commons` | Donde se dejan los correos. Su nombre lo lee la librería de Parameter Store | [ProductManagementNotificationImpl.java · 40-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L40-L48) |
| Cola de analítica | SQS, desde `dale-portal-lib-analytics-queuer` | Donde se dejan los eventos de analítica. Propiedad `aws.sqs.analytic-queue` | [AnalyticsEventRequestProductAdapter.java · 93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L93) |
| Cliente de SQS | AWS SDK v1 | Lo crea la aplicación con la dirección de `aws.params.sqs.serviceEndpoint` y la región de `aws.params.defaultRegion`, si SQS está activo | [SqsClientFactory.java · 21-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SqsClientFactory.java#L21-L39) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/resources/bootstrap.yml#L4-L13), [build.gradle · 54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/build.gradle#L54) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/0444dee3be92b7c7e9f7feb8f072c47f86db9e5a/src/main/resources/bootstrap.yml#L4-L13)
