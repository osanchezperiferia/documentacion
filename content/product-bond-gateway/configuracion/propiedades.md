---
title: Propiedades
summary: Cada propiedad que lee Product Bond Gateway, para qué sirve, de dónde sale y qué clases la leen.
---
# Propiedades

Una propiedad es un dato con nombre que el servicio lee al arrancar o al trabajar: una dirección, una clave, un tiempo de espera. Esta página nombra cada una, para qué sirve y de dónde sale, sin sus valores. Las propiedades de cada sistema externo están en [Integraciones](../arquitectura/integraciones.md), y las de las tablas y Redis, en [Datos](../arquitectura/datos.md).

En Origen, "Parameter Store" quiere decir que la propiedad no está en ningún archivo de `src/main/resources`, así que tiene que llegar de fuera. Las que leen las librerías internas se comprobaron en sus `.class`.

## Servidor y aplicación

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.application.name` | Nombre del servicio. También arma la ruta propia del servicio en Parameter Store | Archivo del repo (`bootstrap.yml`, `application.yml`) | [bootstrap.yml · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L2-L3), [application.yml · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L2-L3) |
| `micronaut.server.port` | Puerto HTTP. Ningún archivo de `src/main` lo fija: vale 8080, el de Micronaut | Valor por defecto de Micronaut | `HttpServerConfiguration.DEFAULT_PORT` de micronaut-http-server 3.6.0 |
| `micronaut.router.static-resources.swagger.*`, `.rapidoc.*`, `.swagger-ui.*` | Publican el documento OpenAPI y sus vistas en `/swagger/**`, `/rapidoc/**` y `/swagger-ui/**` | Archivo del repo (`application.yml`) | [application.yml · 4-17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L4-L17) |
| `micronaut.endpoints.health.enabled` | Ninguno: Micronaut 3.6.0 lee `endpoints.health.enabled`. El endpoint de salud queda activo por su valor por defecto | Archivo del repo (`application.yml`) | [application.yml · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L18-L20), `HealthEndpoint` de micronaut-management 3.6.0 |

## AWS

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.config-client.enabled` | Activa la carga de configuración distribuida al arrancar | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 4-5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L4-L5) |
| `aws.client.system-manager.parameterstore.enabled` | Activa Parameter Store | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L10) |
| `aws.client.system-manager.parameterstore.useSecureParameters` | Trae también los parámetros cifrados, descifrados | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L11) |
| `aws.client.system-manager.parameterstore.searchActiveEnvironments` | En `false`: no busca rutas por entorno, solo la común y la del servicio | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L12) |
| `aws.client.system-manager.parameterstore.rootHierarchyPath` | Ruta raíz de los parámetros, armada con `DALE_ENVIRONMENT` | Archivo del repo (`bootstrap.yml`) y variable de entorno | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L13) |
| `aws.params.serviceEndpoint` | Endpoint del cliente de DynamoDB de las tablas propias | Parameter Store | [ParameterStoreImpl.java · 20-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L20-L21), [AwsConfiguration.java · 52-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L52-L73) |
| `aws.params.defaultRegion` | Región del cliente de DynamoDB y del de KMS | Parameter Store | [ParameterStoreImpl.java · 23-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L23-L24), [AwsConfiguration.java · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L53), [AwsConfiguration.java · 85-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L85-L93) |
| `aws.params.keyArn` | Llave de KMS con que se cifran y firman las filas | Parameter Store | [ParameterStoreImpl.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L26-L27), [AwsConfiguration.java · 54-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L54-L61) |
| `aws.dynamodb.region` | Región del cliente con que la librería de Redis lee la tabla de comercios | Parameter Store | `ConnectionDynamodb.class` de `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` |
| `micronaut.jms.sqs.enabled` | Activa Micronaut JMS sobre SQS, con el que la librería de analítica escribe en su cola | Archivo del repo (`application.yml`) | [application.yml · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L21-L23) |
| `aws.sqs.analytic-queue` | Cola donde la librería de analítica deja los eventos. Si falta, usa `dale-portal-sqs-analytics-kinesis-sender` | Parameter Store o valor por defecto de la librería | `AnalyticMessageQueue.class` de `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar` |
| `aws.redis.primary-endpoint` | Host de Redis de las dos cachés. Ver [Datos](../arquitectura/datos.md) | Parameter Store | `UserCacheJedis.class` y `CommerceCacheJedis.class` de `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` |
| `aws.redis.port` | Puerto de Redis de las dos cachés. Ver [Datos](../arquitectura/datos.md) | Parameter Store | Las mismas clases |
| `aws.redis.ttl.commerceCacheTime` | Tiempo de vida con que la librería guarda un comercio en la caché. Ver [Datos](../arquitectura/datos.md#caché-de-comercios) | Parameter Store | `CommerceCacheJedis.class` de la misma librería |

### Parámetros que se leen directo

Estos no son propiedades de Micronaut: el código los pide a Parameter Store en cada uso, con la ruta armada a partir de `dale.path-parameter-store`.

| Parámetro | Para qué sirve | Quién lo lee | Evidencia |
|---|---|---|---|
| `/<dale.path-parameter-store>/product-bond-gateway/dale/send-notification/email/<banco>` | Correo del banco, destinatario del primer correo | El servicio | [Constant.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/Constant.java#L29-L30), [NotificationService.java · 118-122](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L118-L122) |
| `/<dale.path-parameter-store>/product-bond-gateway/dale/send-notification/image/<banco>` | Imagen del banco en los dos correos | El servicio | [NotificationService.java · 116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L116) |
| `/<dale.path-parameter-store>/lib/sqs/queue-link` | Nombre de la cola de notificaciones | La librería `dale-pasarela-commons` | `DaleNotification.class` de `dale-pasarela-commons-1.1.0-5.jar` |
| `/<dale.path-parameter-store>/application/region` | Región de la cola de notificaciones | La librería `dale-pasarela-commons` | La misma clase |

## Clientes HTTP

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.http.services.pasarela-product-management.pool.*` | Pool del cliente del servicio de productos: activo, con hasta 100 conexiones | Archivo del repo (`application.yml`) | [application.yml · 29-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L29-L34) |
| `micronaut.http.services.pasarela-product-management.event-loop-group` | Grupo de hilos de Netty del cliente | Archivo del repo (`application.yml`) | [application.yml · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L35) |
| `micronaut.netty.event-loops.netty-pasarela-product-management.*` | Ese grupo: 20 hilos y transporte nativo si está disponible | Archivo del repo (`application.yml`) | [application.yml · 24-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L24-L28) |
| `integration.timeout.seconds` | Tiempo de espera de conexión y de lectura de los clientes HTTP, en segundos. Si falta, no es un entero o no es positivo, se usa la siguiente | Parameter Store, opcional | [IntegrationTimeoutProperties.java · 32-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/IntegrationTimeoutProperties.java#L32-L74) |
| `product.bond.gateway.integration.timeout.default-seconds` | Tiempo de espera por defecto: 29. Si no es mayor que cero, el servicio no arranca | Archivo del repo (`application.yml`) | [application.yml · 36-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L36-L41), [IntegrationTimeoutProperties.java · 35-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/IntegrationTimeoutProperties.java#L35-L38) |

El tiempo de espera se aplica a todos los clientes HTTP de Micronaut al crearlos, y el servicio tiene uno solo. Un valor de `integration.timeout.seconds` mayor que el de por defecto se respeta, con un aviso en el log. [MicronautHttpClientTimeoutListener.java · 18-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/MicronautHttpClientTimeoutListener.java#L18-L33), [IntegrationTimeoutProperties.java · 58-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/IntegrationTimeoutProperties.java#L58-L64)

## Seguridad y cifrado

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `cipher.aes.secret-key` | Llave AES con que se descifra el `idtoken`, en el filtro de sesión y al leer la caché del usuario | Parameter Store | `AESDecryptionService.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.26.jar` |
| `cipher.aes.transformation` | Algoritmo AES de ese descifrado | Parameter Store | La misma clase |
| `cipher.rsa.private-key` | Llave RSA con que se descifran el correo y el celular del contacto, y los datos del comercio leídos de la tabla | Parameter Store | `RSADecryptionService.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.19.jar` y de la 0.26 |
| `cipher.rsa.transformation` | Algoritmo RSA de ese descifrado | Parameter Store | Las mismas clases |
| `cipher.id-token.session-attributes` | Atributos del token que el filtro de sesión copia en la petición | Archivo del repo (`application.yml`) | [application.yml · 42-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L42-L48) |
| `validate-header.application` | Lista, separada por comas, de los valores aceptados en la cabecera `Application` | Parameter Store | [ParameterStoreImpl.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L29-L30), [ArgumentValidator.java · 85-91](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L85-L91) |

## Servicios externos

La dirección del servicio de productos es la propiedad `dale.url-product-management`, que llega de Parameter Store. Su uso, con la evidencia, está en [Integraciones](../arquitectura/integraciones.md#servicios-http).

## Otras

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `dale.path-parameter-store` | Primer tramo de las rutas que el servicio y la librería de correos leen directo de Parameter Store | Parameter Store | [CommonUtil.java · 25-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L25-L26), [NotificationAdapter.java · 31-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L31-L32) |

## Elementos

No hay clases `@ConfigurationProperties`: la configuración se lee con `@Value` en estas clases.

| Elemento | Qué es | Evidencia |
|---|---|---|
| `Application` | Clase principal: arranca Micronaut e importa el paquete de notificaciones de la librería commons | [Application.java · 16-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L16-L29) |
| `ParameterStoreImpl` | Lee `aws.params.serviceEndpoint`, `aws.params.defaultRegion`, `aws.params.keyArn` y `validate-header.application` | [ParameterStoreImpl.java · 20-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L20-L30) |
| `AwsConfiguration` | Crea los clientes de DynamoDB, KMS y SQS, y lee directo Parameter Store | [AwsConfiguration.java · 35-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L35-L101) |
| `CommonUtil` | Lee `dale.path-parameter-store` y arma la ruta de los datos del banco | [CommonUtil.java · 25-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L25-L34) |
| `NotificationAdapter` | Lee `dale.path-parameter-store` y se la pasa a la librería de correos | [NotificationAdapter.java · 31-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L31-L32) |
| `ProductManagementLowLevelClient` | Lee `dale.url-product-management` y usa el cliente `pasarela-product-management` | [ProductManagementLowLevelClient.java · 41-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/pasarela/restclient/ProductManagementLowLevelClient.java#L41-L46) |
| `IntegrationTimeoutProperties` | Calcula al arrancar el tiempo de espera de las integraciones | [IntegrationTimeoutProperties.java · 22-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/IntegrationTimeoutProperties.java#L22-L75) |
| `MicronautHttpClientTimeoutListener` | Pone ese tiempo de espera en los clientes HTTP de Micronaut | [MicronautHttpClientTimeoutListener.java · 18-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/MicronautHttpClientTimeoutListener.java#L18-L33) |
