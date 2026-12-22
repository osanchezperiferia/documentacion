---
title: Propiedades
summary: Cada propiedad que lee Payment Methods, para qué sirve, de dónde sale y qué clases la leen.
---
# Propiedades

Una propiedad es un dato con nombre que el servicio lee al arrancar o al trabajar: una ruta, una clave, un tiempo de espera. Esta página nombra cada una, para qué sirve y de dónde sale, sin los valores de los ambientes.

En Origen, "Parameter Store" quiere decir que la propiedad no está en ningún archivo de `src/main/resources`, así que tiene que llegar de fuera. Las que necesita [Listar medios de pago](../api/medios-de-pago/listar.md) son cinco:

- `csc.path-parameter-store`
- `csc.timer-data-volatile`
- `dale.url-user-cache`
- `cipher.aes.secret-key`
- `cipher.aes.transformation`

## Servidor y aplicación

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.application.name` | Nombre del servicio. También arma la ruta propia del servicio en Parameter Store | Archivo del repo (`bootstrap.yml`, `application.yml`) | [bootstrap.yml · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L2-L3), [application.yml · 2-3](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L2-L3) |
| `micronaut.server.port` | Puerto HTTP. Ningún archivo de `src/` lo fija: vale 8080, el de Micronaut | Valor por defecto de Micronaut | `HttpServerConfiguration` de micronaut-http-server 3.6.0 |
| `micronaut.server.ssl.enabled`, `micronaut.server.ssl.buildSelfSigned` | Activan HTTPS con un certificado que el servicio genera al arrancar | Archivo del repo (`application.yml`) | [application.yml · 5-7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L5-L7) |
| `micronaut.server.dual-protocol` | En `true`: atiende HTTP y HTTPS a la vez | Archivo del repo (`application.yml`) | [application.yml · 8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L8) |
| `micronaut.router.static-resources.*` | Rutas en las que se publica la documentación OpenAPI | Archivo del repo (`application.yml`) | [application.yml · 9-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L9-L22) |
| `micronaut.endpoints.health.enabled` | Ninguno: Micronaut 3.6.0 lee `endpoints.health.enabled`. El endpoint de salud queda activo por su valor por defecto | Archivo del repo (`application.yml`) | [application.yml · 23-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L23-L25), `HealthEndpoint` de micronaut-management 3.6.0 |

## AWS

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.config-client.enabled` | Activa la carga de configuración distribuida al arrancar | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 4-5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L4-L5) |
| `aws.client.system-manager.parameterstore.enabled` | Activa Parameter Store | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L10) |
| `aws.client.system-manager.parameterstore.useSecureParameters` | Trae también los parámetros cifrados, descifrados | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L11) |
| `aws.client.system-manager.parameterstore.searchActiveEnvironments` | En `false`: no busca rutas por entorno, solo la común y la del servicio | Archivo del repo (`bootstrap.yml`) | [bootstrap.yml · 12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L12) |
| `aws.client.system-manager.parameterstore.rootHierarchyPath` | Ruta raíz de los parámetros, armada con `DALE_ENVIRONMENT` | Archivo del repo (`bootstrap.yml`) y variable de entorno | [bootstrap.yml · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/bootstrap.yml#L13) |
| `csc.path-parameter-store` | Inicio del nombre del parámetro con la lista de medios de pago. Es distinta de la ruta raíz del arranque. Ver [Datos](../arquitectura/datos.md#lista-de-medios-de-pago) | Parameter Store | [PSPaymentMethodsProviderImpl.java · 23-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L23-L35), [CommonUtil.java · 23-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L23-L24), [TokenUtil.java · 23-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/csc/util/TokenUtil.java#L23-L24) |
| `csc.timer-data-volatile` | Cuántos segundos dura la copia de la lista en DynamoDB. Ver [Datos](../arquitectura/datos.md#tabla-de-datos-volátiles) | Parameter Store | [CommonUtil.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L26-L27), [CommonUtil.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L45) |
| `aws.s3.bucket`, `aws.s3.key` | Bucket y nombre del certificado del cliente de CSC, que hoy no se usa | Parameter Store | [SslConfig.java · 25-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ssl/SslConfig.java#L25-L29) |

## Clientes HTTP

Hoy ninguna consulta hace llamadas HTTP, así que estas propiedades no cambian lo que responde la API. Ver [En el código, sin uso](../arquitectura/integraciones.md#en-el-código-sin-uso).

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `integration.timeout.seconds` | Tiempo de espera de conexión y de lectura, en segundos. Es opcional: si falta o no es un entero positivo, se usa el valor de la fila siguiente | Parameter Store | [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/IntegrationTimeoutProperties.java#L20-L46) |
| `payment.integration.payment-methods.read-timeout` | Tiempo de espera cuando no hay uno válido: 29 s. Si no es mayor que cero, el servicio no arranca | Archivo del repo (`application.yml`) | [application.yml · 45-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L45-L48), [IntegrationTimeoutProperties.java · 22-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/IntegrationTimeoutProperties.java#L22-L27) |
| `micronaut.http.services.portal-user-cache.*` | Pool de hasta 100 conexiones y grupo de hilos del cliente de la caché de usuario | Archivo del repo (`application.yml`) | [application.yml · 31-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L31-L37), [UserCacheLowLevelClient.java · 39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/usercache/restclient/UserCacheLowLevelClient.java#L39) |
| `micronaut.netty.event-loops.netty-portal-user-cache.*` | Ese grupo de hilos: 20 hilos, con transporte nativo si existe | Archivo del repo (`application.yml`) | [application.yml · 26-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L26-L30) |

## Seguridad y cifrado

Llegan de fuera del repositorio y ninguna tiene valor en `src/main/resources`.

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `cipher.aes.secret-key`, `cipher.aes.transformation` | Clave y algoritmo AES con que el [filtro de sesión](../api/index.md#filtro-de-sesión) descifra `idtoken`. Sin ellas, toda consulta con `idtoken` responde HTTP 500 | Parameter Store | `CipherConfiguration.class` y `AesDecryptionService.class` en `commons-dale-security-1.0.1.jar` |
| `cipher.id-token.session-attributes` | Atributos del token que el filtro copia en la petición, además del usuario y el comercio. Es opcional | Parameter Store | `SessionFilterConfiguration.class` y `SessionFilter.class` en el mismo `.jar` |
| `csc.certificate-password` | Contraseña del certificado del cliente de CSC, que hoy no se usa | Parameter Store | [HttpClientCscConfiguration.java · 34-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/HttpClientCscConfiguration.java#L34-L35) |

## Servicios externos

Las direcciones de los servicios externos, que hoy no se llaman, están en [Integraciones](../arquitectura/integraciones.md#en-el-código-sin-uso).

## Otras

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `csc.config.channel`, `csc.config.company-id` | Datos de CSC que lee `ParameterStoreValues`, una clase que nadie usa | Archivo del repo (`application.yml`) | [application.yml · 39-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L39-L42), [ParameterStoreValues.java · 25-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ps/ParameterStoreValues.java#L25-L29) |
| `csc.config.url`, `csc.config.auth-client-id`, `csc.config.secret` | Datos de CSC que lee la misma clase. Hoy no hacen falta | Parameter Store | [ParameterStoreValues.java · 22-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ps/ParameterStoreValues.java#L22-L23), [ParameterStoreValues.java · 31-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ps/ParameterStoreValues.java#L31-L35) |
| `csc.config.grant-type` | Ninguno: ningún código la lee | Archivo del repo (`application.yml`) | [application.yml · 43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L43) |

## Elementos

No hay clases `@ConfigurationProperties` en el código propio: la configuración se lee con `@Value` en estas clases.

| Elemento | Qué es | Evidencia |
|---|---|---|
| `Application` | Clase principal: arranca Micronaut | [Application.java · 21-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L21-L26) |
| `IntegrationTimeoutProperties` | Calcula el tiempo de espera de los clientes HTTP al arrancar | [IntegrationTimeoutProperties.java · 10-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/IntegrationTimeoutProperties.java#L10-L56) |
| `MicronautHttpClientTimeoutListener` | Aplica ese tiempo a la configuración por defecto de los clientes HTTP de Micronaut | [MicronautHttpClientTimeoutListener.java · 10-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/MicronautHttpClientTimeoutListener.java#L10-L25) |
| `HttpClientCscConfiguration` | Configura el cliente de CSC: tiempo de espera y certificado | [HttpClientCscConfiguration.java · 27-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/HttpClientCscConfiguration.java#L27-L75) |
| `PSPaymentMethodsProviderImpl` | Lee el inicio de la ruta de la lista y arma el nombre del parámetro | [PSPaymentMethodsProviderImpl.java · 19-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/PSPaymentMethodsProviderImpl.java#L19-L42) |
| `ParameterKeyConfiguration` | Las rutas fijas de los parámetros que lee el código | [ParameterKeyConfiguration.java · 11-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/ParameterKeyConfiguration.java#L11-L24) |
| `provider.ps.AwsConfiguration` | Crea el cliente de Parameter Store y lee un parámetro | [AwsConfiguration.java · 19-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/ps/AwsConfiguration.java#L19-L41) |
| `aws.AwsConfiguration` | Crea el cliente de S3 | [AwsConfiguration.java · 18-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/aws/AwsConfiguration.java#L18-L28) |
| `SslConfig` | Baja de S3 el certificado de CSC | [SslConfig.java · 19-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ssl/SslConfig.java#L19-L40) |
| `ParameterStoreValues` | Lee los datos de CSC. Nadie la usa | [ParameterStoreValues.java · 17-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ps/ParameterStoreValues.java#L17-L36) |
| `CommonUtil` | Lee la duración de la copia | [CommonUtil.java · 19-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L19-L35) |
