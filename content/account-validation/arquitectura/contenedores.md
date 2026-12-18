---
title: Piezas del servicio
summary: Las piezas que forman Account Validation, dónde lee y guarda sus datos y de dónde saca la configuración.
---
# Piezas del servicio

Esta página abre la caja de Account Validation y muestra sus piezas: lo que atiende las peticiones, dónde lee y guarda sus datos, de dónde saca los certificados y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Account Validation
  accDescr: La API HTTP, el filtro de sesión, Redis, las dos tablas de DynamoDB, los certificados de S3 y la configuración
  CLI["Cliente de la API"]
  subgraph APP["Account Validation · una aplicación Micronaut"]
    FIL["Filtro de sesión"]
    API["API HTTP"]
  end
  RED[("Redis<br/>caché del usuario")]
  TINT[("Tabla de intentos<br/>(DynamoDB)")]
  TTOK[("Tabla de datos volátiles<br/>(DynamoDB)")]
  S3[("Certificados<br/>(S3)")]
  PST["Parameter Store"]
  EXT["Servicios externos<br/>(ver Con quién se comunica)"]
  CLI -->|"1. HTTP/JSON"| FIL
  FIL -->|"2. Con los datos del token"| API
  API -->|"3. Lee"| RED
  API -->|"4. Lee y escribe"| TINT
  API -->|"5. Lee y escribe el token de CSC"| TTOK
  API -->|"6. Baja la primera vez"| S3
  API -->|"7. HTTP"| EXT
  APP -->|"8. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Toda petición pasa primero por el filtro de sesión de la librería interna de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
2. Si la petición trae `idtoken`, el filtro lo descifra y deja en la petición el usuario y el comercio del token. Después la petición llega al controlador. [ValidateRetriesService.java · 95-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L95-L102)
3. [Validar cuenta](../api/validacion-cuenta/validar-cuenta.md) lee en Redis los datos del usuario: su comercio, su documento, su IP, su sesión y su navegador. [UserContextService.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UserContextService.java#L29-L35), [UserCacheImpl.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/portal/redis/usercache/impl/UserCacheImpl.java#L31-L39)
4. Los tres endpoints leen los intentos del comercio en la tabla de intentos; las dos validaciones suman un intento cuando fallan. [ValidationRulesService.java · 23-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L23-L37), [ValidateRetriesService.java · 67-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L67-L89)
5. La librería `dale-pasarela-commons` guarda el token de CSC en la tabla de datos volátiles y lo reutiliza mientras no vence. `Util.class` y `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`
6. La primera vez que se crea cada cliente HTTP, baja su certificado de S3 a un archivo local. [HttpClientCscConfiguration.java · 76-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/csc/HttpClientCscConfiguration.java#L76-L96), [SslConfig.java · 37-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SslConfig.java#L37-L47)
7. La API llama a CSC o a DALE por HTTP. Ver [Integraciones](integraciones.md). [CscLowLevelClient.java · 50-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/restclient/CscLowLevelClient.java#L50-L57), [DepositDaleConsumer.java · 49-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L49-L57)
8. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/bootstrap.yml#L6-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Account Validation | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API | [Application.java · 16-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L16-L28), [build.gradle · 13-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L13-L15) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Dos controladores con tres endpoints. Ver [API](../api/index.md) | [ValidateAccountController.java · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L45), [AccountValidateController.java · 17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L17), [build.gradle · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L29) |
| Filtro de sesión | Librería `dale-portal-lib-encryption-utilities` | Filtro HTTP que Micronaut aplica a todas las rutas. Descifra `idtoken` y guarda el usuario y el comercio en la petición | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`, [build.gradle · 75-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L75-L77) |
| Filtro de traza | Filtro HTTP propio | Pone en el log un `traceId` por petición. Ver [Trazabilidad](../api/index.md#trazabilidad) | [TraceIdFilter.java · 14-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/events/TraceIdFilter.java#L14-L35) |
| Redis | Jedis, dentro de la librería de Redis | Caché del usuario. Se conecta con `aws.redis.primary-endpoint` y `aws.redis.port`. Ver [Datos](datos.md) | [build.gradle · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L63), [build.gradle · 78-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L78-L81) |
| Tabla de intentos | DynamoDB, dentro de `dale-pasarela-commons` | `dale-process_retries`: intentos fallidos y bloqueo por comercio y producto. Ver [Datos](datos.md) | [Application.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L22), [ValidationRulesService.java · 23-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L23-L37) |
| Tabla de datos volátiles | DynamoDB, dentro de `dale-pasarela-commons` | `dale-volatile_data`: el token de CSC mientras está vigente. Ver [Datos](datos.md) | [TokenUtil.java · 29-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L29-L45) |
| Certificados | S3 | Los almacenes de llaves con que los clientes de CSC y de DALE se identifican. Bucket `aws.s3.bucket`, archivos `aws.s3.key` y `aws.s3.key-dale` | [SslConfig.java · 24-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SslConfig.java#L24-L47) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como las URLs de CSC y de DALE | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/build.gradle#L58) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. Además, `dale-pasarela-commons` lee por su cuenta parámetros de una ruta propia, la de `csc.config.path-parameter-store`. Ver [Propiedades](../configuracion/propiedades.md). [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/resources/bootstrap.yml#L6-L13), [TokenUtil.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L26-L27)

El código crea además un cliente de SQS y un servicio de analítica, pero ninguna pieza los usa. Ver [Inconsistencias](../configuracion/inconsistencias.md). [AwsConfiguration.java · 20-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/aws/AwsConfiguration.java#L20-L31), [AnalyticsEventAdapter.java · 26-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAdapter.java#L26-L36)
