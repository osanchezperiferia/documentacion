---
title: Propiedades
summary: Cada propiedad que lee Product Management, para qué sirve, de dónde sale y qué clases la leen.
---
# Propiedades

Una propiedad es un dato con nombre que el servicio lee al arrancar o al trabajar: el nombre de una cola, una clave, una lista de valores permitidos. Esta página nombra cada una, para qué sirve y de dónde sale, sin sus valores. Las colas están en [Integraciones](../arquitectura/integraciones.md), y la tabla y Redis, en [Datos](../arquitectura/datos.md).

En Origen, "Parameter Store" quiere decir que la propiedad no está en ningún archivo de `src/main/resources`, así que tiene que llegar de fuera.

## Servidor y aplicación

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.application.name` | Nombre del servicio. También arma la ruta propia del servicio en Parameter Store | Archivo del repo (`bootstrap.yml`, `application.yml`) | [bootstrap.yml · 1-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L1-L3), [application.yml · 1-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L1-L3) |
| `micronaut.server.port` | Puerto HTTP. Ningún archivo de `src/` lo fija: vale 8080, el de Micronaut | Valor por defecto de Micronaut | `HttpServerConfiguration.DEFAULT_PORT` de micronaut-http-server |
| `micronaut.router.static-resources.swagger.*`, `.rapidoc.*`, `.swagger-ui.*` | Publican la documentación OpenAPI generada y sus dos visores | Archivo del repo (`application.yml`) | [application.yml · 4-17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L4-L17) |
| `micronaut.endpoints.health.enabled` | Ninguno: Micronaut 3.6.1 lee `endpoints.health.enabled`. El endpoint de salud queda activo por su valor por defecto | Archivo del repo (`application.yml`) | [application.yml · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L18-L20), `HealthEndpoint` de micronaut-management 3.6.1 |
| `api.title`, `api.version`, `api.description` | Datos de `@OpenAPIDefinition`. micronaut-openapi los toma de `openapi.properties` al compilar | Archivo del repo (`openapi.properties`) | [Application.java · 15-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L15-L20), [openapi.properties · 6-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/openapi.properties#L6-L8) |

## AWS

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.config-client.enabled` | Activa la carga de configuración distribuida al arrancar | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 4-5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L4-L5) |
| `aws.client.system-manager.parameterstore.enabled` | Activa Parameter Store | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L10) |
| `aws.client.system-manager.parameterstore.useSecureParameters` | Trae también los parámetros cifrados, descifrados | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L11) |
| `aws.client.system-manager.parameterstore.searchActiveEnvironments` | En `false`: no busca rutas por entorno, solo la común y la del servicio | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L12) |
| `aws.client.system-manager.parameterstore.rootHierarchyPath` | Ruta raíz de los parámetros, armada con `DALE_ENVIRONMENT`. Por defecto, `/dale-pasarela-dev/` | Archivo del repo (`bootstrap.yml`) y variable de entorno | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L13) |
| `aws.params.dynamodb.serviceEndpoint` | Dirección del cliente de DynamoDB de la tabla de productos | Parameter Store | [ParameterStoreImpl.java · 20-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L20-L21), [AwsConfiguration.java · 33-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L33-L43) |
| `aws.params.defaultRegion` | Región de los clientes de DynamoDB y de SQS | Parameter Store | [ParameterStoreImpl.java · 23-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L23-L24), [SqsClientFactory.java · 30-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SqsClientFactory.java#L30-L31) |
| `aws.params.sqs.serviceEndpoint` | Dirección del cliente de SQS de Micronaut JMS | Parameter Store | [SqsClientFactory.java · 27-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SqsClientFactory.java#L27-L28) |
| `micronaut.jms.sqs.enabled` | Enciende el listener de la cola y el cliente de SQS | Archivo del repo (`application.yml`) | [application.yml · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L21-L23), [ProductManagementListener.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L26), [SqsClientFactory.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SqsClientFactory.java#L24) |
| `aws.sqs.queue-name` | Nombre de la cola que lee el servicio. Ver [Integraciones](../arquitectura/integraciones.md#colas) | Archivo del repo (`application.yml`) | [application.yml · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L49), [ProductManagementListener.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L31) |
| `aws.sqs.concurrency` | Cuántos mensajes atiende a la vez el listener: `1-10` | Archivo del repo (`application.yml`) | [application.yml · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L50), [ProductManagementListener.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L31) |

Las librerías internas leen además estas propiedades, comprobadas en los textos `${...}` de sus `.class`. Las de cifrado están en [Seguridad y cifrado](#seguridad-y-cifrado).

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `aws.sqs.analytic-queue` | Cola donde la librería de analítica deja los eventos. Si falta, usa `dale-portal-sqs-analytics-kinesis-sender` | Parameter Store o valor por defecto de la librería | `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.6.0-0.5.jar` |
| `aws.redis.primary-endpoint`, `aws.redis.port` | Conexión a Redis para leer el usuario y el comercio. Ver [Datos](../arquitectura/datos.md) | Parameter Store | `UserCacheJedis.class` y `CommerceCacheJedis.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` |
| `aws.redis.ttl.commerceCacheTime` | Segundos que dura en Redis el comercio que la librería guarda | Parameter Store | `CommerceCacheJedis.class` en la misma librería |
| `aws.dynamodb.region` | Región de la tabla de comercios que lee la librería de Redis | Parameter Store | `ConnectionDynamodb.class` en la misma librería |

La librería de notificaciones lee además dos parámetros directo de Parameter Store, sin pasar por Micronaut: `/<dale.path-parameter-store>/application/region` y `/<dale.path-parameter-store>/lib/sqs/queue-link`. Ver [Integraciones](../arquitectura/integraciones.md#colas). `DaleNotification.class` en `dale-pasarela-commons-1.1.0-6.jar`.

## Clientes HTTP

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.netty.event-loops.*` y `micronaut.http.services.*` | Ninguno: arman dos grupos de hilos y dos clientes HTTP que ningún código usa | Archivo del repo (`application.yml`) | [application.yml · 24-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L24-L45) |

El servicio no tiene clientes HTTP en el código: ver [Inconsistencias](inconsistencias.md).

## Seguridad y cifrado

Todas llegan de fuera del repositorio y ninguna tiene valor en `src/main/resources`.

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `validate-header.application` | Valores permitidos de la cabecera `Application`, separados por comas | Parameter Store | [ParameterStoreImpl.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L26-L27), [ArgumentValidator.java · 53-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L53-L59) |
| `cipher.aes.secret-key`, `cipher.aes.transformation` | Clave y algoritmo con que la librería de cifrado descifra el `idtoken`, en el filtro de sesión y al leer el usuario | Parameter Store | `AESDecryptionService.class` y `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar` |
| `cipher.rsa.private-key`, `cipher.rsa.transformation` | Llave privada y algoritmo con que la librería de Redis descifra los datos del comercio que lee de la tabla de comercios | Parameter Store | `RSADecryptionService.class` en la misma librería; `CommerceDataService.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` |
| `cipher.id-token.session-attributes` | Atributos del token que el filtro de sesión copia en la petición. Vacío por defecto | Valor por defecto de la librería o Parameter Store | `SessionFilterConfiguration.class` y `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar` |

Las pruebas definen también `cipher.rsa.public-key` y `cipher.aes.double-way-secret-key`. Ningún código del servicio ni de las clases de librería que usa las lee. [application-test.yml · 58-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/test/resources/application-test.yml#L58-L68)

## Servicios externos

El servicio no llama servicios HTTP. Las colas a las que escribe, con sus nombres y su evidencia, están en [Integraciones](../arquitectura/integraciones.md).

## Otras

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `dale.send-notification.product-generate-notification` | Productos que, al actualizarse, piden el correo de aviso. Lista separada por comas | Parameter Store | [ProductManagementNotificationService.java · 27-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L27-L28), [ProductManagementNotificationService.java · 63-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L63-L69) |
| `dale.send-notification.status-generate-notification` | Estados que, al actualizarse, piden el correo de aviso. Lista separada por comas | Parameter Store | [ProductManagementNotificationService.java · 30-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L30-L31) |
| `dale.path-parameter-store` | Ruta de Parameter Store bajo la que la librería de notificaciones busca la región y el nombre de la cola | Parameter Store | [ProductManagementNotificationImpl.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L29-L30), [CommonUtil.java · 23-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L23-L24) |
| `portal.url-portal` | Dirección del portal que va en el correo como `url-to-redirect` | Parameter Store | [ProductManagementNotificationIntegrationAdapter.java · 32-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementNotificationIntegrationAdapter.java#L32-L33) |

## Elementos

No hay clases `@ConfigurationProperties`: la configuración se lee con `@Value` en estas clases.

| Elemento | Qué es | Evidencia |
|---|---|---|
| `Application` | Clase principal: arranca Micronaut y declara los datos de OpenAPI | [Application.java · 15-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L15-L26) |
| `ParameterStoreImpl` | Lee la dirección y la región de DynamoDB y los valores permitidos de `Application` | [ParameterStoreImpl.java · 18-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L18-L39) |
| `AwsConfiguration` | Crea el `DynamoDBMapper` con esa dirección y región | [AwsConfiguration.java · 26-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L26-L52) |
| `SqsClientFactory` | Crea el cliente de SQS, si SQS está activo | [SqsClientFactory.java · 21-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SqsClientFactory.java#L21-L39) |
| `ProductManagementNotificationService` | Lee las listas de productos y estados que piden correo | [ProductManagementNotificationService.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L27-L31) |
| `ProductManagementNotificationImpl` | Lee la ruta de Parameter Store de la librería de notificaciones | [ProductManagementNotificationImpl.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L29-L30) |
| `ProductManagementNotificationIntegrationAdapter` | Lee la dirección del portal | [ProductManagementNotificationIntegrationAdapter.java · 32-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementNotificationIntegrationAdapter.java#L32-L33) |
| `CommonUtil` | Lee `dale.path-parameter-store`, pero no la usa | [CommonUtil.java · 23-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L23-L24) |
