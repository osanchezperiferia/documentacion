---
title: Propiedades
summary: Cada propiedad que lee Terms Conditions Data Treatment, para qué sirve, de dónde sale y qué clases la leen.
---
# Propiedades

Una propiedad es un dato con nombre que el servicio lee para trabajar: una dirección, una clave, una lista de valores permitidos. Esta página nombra cada una, para qué sirve y de dónde sale, sin sus valores. La cola está en [Integraciones](../arquitectura/integraciones.md), y las tablas y Redis, en [Datos](../arquitectura/datos.md).

En Origen, "Parameter Store" quiere decir que la propiedad no está en ningún archivo de `src/main/resources`, así que tiene que llegar de fuera.

## Servidor y aplicación

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.application.name` | Nombre del servicio. También arma la ruta propia del servicio en Parameter Store | Archivo del repo (`bootstrap.yml`, `application.yml`) | [bootstrap.yml · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L2-L3), [application.yml · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L2-L3) |
| `micronaut.server.port` | Puerto HTTP. Ningún archivo de `src/` lo fija: vale 8080, el de Micronaut | Valor por defecto de Micronaut | `HttpServerConfiguration` de micronaut-http-server |
| `micronaut.router.static-resources.*` | Publica los archivos de la documentación OpenAPI en `/swagger/**`, `/rapidoc/**` y `/swagger-ui/**` | Archivo del repo (`application.yml`) | [application.yml · 4-17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L4-L17) |
| `micronaut.endpoints.health.enabled` | Ninguno: Micronaut 3.6.1 lee `endpoints.health.enabled`. El endpoint de salud queda activo por su valor por defecto | Archivo del repo (`application.yml`) | [application.yml · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L18-L20), `HealthEndpoint` de micronaut-management 3.6.1 |
| `api.title`, `api.version`, `api.description` | Título, versión y descripción de la documentación OpenAPI. Las da `openapi.properties` al compilar | Archivo del repo (`openapi.properties`) | [Application.java · 15-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L15-L20), [openapi.properties · 6-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/openapi.properties#L6-L8) |
| `validate-header.application` | Valores permitidos de la cabecera `Application`, separados por coma y sin espacios | Parameter Store | [ParameterStoreImpl.java · 20-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L20-L21), [ArgumentValidator.java · 45-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L45-L51) |

## AWS

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.config-client.enabled` | Activa la carga de configuración distribuida al arrancar | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 4-5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L4-L5) |
| `aws.client.system-manager.parameterstore.enabled` | Activa Parameter Store | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L10) |
| `aws.client.system-manager.parameterstore.useSecureParameters` | Trae también los parámetros cifrados, descifrados | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L11) |
| `aws.client.system-manager.parameterstore.searchActiveEnvironments` | En `false`: no busca rutas por entorno, solo la común y la del servicio | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L12) |
| `aws.client.system-manager.parameterstore.rootHierarchyPath` | Ruta raíz de los parámetros, armada con `DALE_ENVIRONMENT` | Archivo del repo (`bootstrap.yml`) y variable de entorno | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/bootstrap.yml#L13) |
| `aws.params.serviceEndpoint`, `aws.params.defaultRegion` | Endpoint y región del cliente de DynamoDB | Archivo del repo (`application.yml`) | [application.yml · 41-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L41-L43), [ParameterStoreImpl.java · 23-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L23-L27), [DynamoDbConfig.java · 31-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/DynamoDbConfig.java#L31-L41) |
| `micronaut.jms.sqs.enabled` | Enciende Micronaut JMS para SQS y la fábrica del cliente de SQS | Archivo del repo (`application.yml`) | [application.yml · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L21-L23), [SqsClientFactory.java · 23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/queue/SqsClientFactory.java#L23) |
| `aws.sqs.endpoint`, `aws.sqs.region` | Endpoint y región del cliente de SQS | Archivo del repo (`application.yml`) | [application.yml · 44-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L44-L46), [SqsConfiguration.java · 15-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/queue/SqsConfiguration.java#L15-L22) |

Las librerías internas leen además estas propiedades, comprobadas en los textos `${...}` de sus `.class`:

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `aws.sqs.analytic-queue` | Cola donde la librería de analítica deja los eventos. Si falta, usa un nombre fijo de la librería | Parameter Store o valor por defecto de la librería | `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar` |
| `aws.redis.primary-endpoint`, `aws.redis.port` | Conexión a Redis para leer el perfil del usuario. Ver [Datos](../arquitectura/datos.md#caché-del-usuario) | Parameter Store | `UserCacheJedis.class` en `dale-portal-lib-redis-utilities-3.6.0-0.12.jar` |

## Clientes HTTP

El servicio no llama por HTTP a nadie. Estas propiedades existen, pero ningún código las usa: ver [Inconsistencias](inconsistencias.md).

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.http.services.portal-user-cache.*` | Pool, tiempo de lectura y grupo de hilos de un cliente HTTP que ninguna clase declara | Archivo del repo (`application.yml`) | [application.yml · 29-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L29-L36) |
| `micronaut.netty.event-loops.netty-portal-user-cache.*` | Grupo de hilos de ese mismo cliente | Archivo del repo (`application.yml`) | [application.yml · 24-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L24-L28) |

## Seguridad y cifrado

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `jwt-hash` | Clave con que se firma la huella de cada confirmación. Debe estar en Base64 y tener al menos 64 bytes al decodificarla | Parameter Store | [ParameterStoreImpl.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L29-L30), [TermsConfirmationService.java · 148-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L148-L151), `JwtManger.class` en `dale-pasarela-commons` |
| `cipher.aes.secret-key`, `cipher.aes.transformation` | Clave y algoritmo AES con que el filtro de sesión y la librería de Redis descifran `idtoken` | Parameter Store | `AESDecryptionService.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.26.jar` |
| `cipher.rsa.private-key`, `cipher.rsa.transformation` | Llave privada y algoritmo RSA. El servicio no descifra con RSA, pero la librería de Redis no se crea sin las dos: falla `POST /confirmation`, y también las respuestas `4004` y `4100` de la consulta | Parameter Store | `RSADecryptionService.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.26.jar`, `UserDataService.class` en `dale-portal-lib-redis-utilities-3.6.0-0.12.jar` |
| `cipher.id-token.session-attributes` | Atributos del token que el filtro de sesión copia en la petición, además del usuario y el comercio. Ningún código del servicio los lee | Parameter Store, opcional: si falta, queda vacía | `SessionFilterConfiguration.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.26.jar` |

## Servicios externos

El servicio no tiene URLs de servicios externos. La cola en la que escribe está en [Integraciones](../arquitectura/integraciones.md).

## Otras

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.caches.secure.expire-after-write` | Tiempo de vida de una caché en memoria llamada `secure`, que ninguna clase usa | Archivo del repo (`application.yml`) | [application.yml · 37-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/application.yml#L37-L39) |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `ParameterStoreImpl` | Lee con `@Value` los valores de `Application`, el endpoint y la región de DynamoDB y la clave de la huella | [ParameterStoreImpl.java · 16-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L16-L50) |
| `ParameterStoreAdapter` | Entrega esos valores al dominio y a la aplicación por un puerto | [ParameterStoreAdapter.java · 16-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ps/ParameterStoreAdapter.java#L16-L45) |
| `DynamoDbConfig` | Crea el cliente de DynamoDB. Falla si faltan el endpoint o la región | [DynamoDbConfig.java · 28-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/DynamoDbConfig.java#L28-L44) |
| `SqsConfiguration` | Lee el endpoint y la región de SQS con `@ConfigurationProperties` | [SqsConfiguration.java · 15-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/queue/SqsConfiguration.java#L15-L23) |
| `SqsClientFactory` | Crea el cliente de SQS, solo si `micronaut.jms.sqs.enabled` es `true` | [SqsClientFactory.java · 20-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/queue/SqsClientFactory.java#L20-L39) |
