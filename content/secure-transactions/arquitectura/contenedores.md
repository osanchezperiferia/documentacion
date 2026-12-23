---
title: Piezas del servicio
summary: Las piezas que forman Secure Transactions, dónde lee y guarda sus datos y de dónde saca la configuración.
---
# Piezas del servicio

Esta página abre la caja de Secure Transactions y muestra sus piezas: lo que atiende las peticiones, dónde lee y guarda sus datos, de dónde saca los certificados y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Secure Transactions
  accDescr: La API HTTP, el filtro de sesión, Redis, las dos tablas de DynamoDB, los certificados de S3 y la configuración
  CLI["Cliente de la API"]
  subgraph APP["Secure Transactions · una aplicación Micronaut"]
    FIL["Filtro de sesión"]
    API["API HTTP"]
  end
  RED[("Redis<br/>caché del usuario")]
  TINT[("Tabla de intentos<br/>(DynamoDB)")]
  TVOL[("Tabla de datos volátiles<br/>(DynamoDB)")]
  S3[("Certificados<br/>(S3)")]
  PST["Parameter Store"]
  EXT["Servicios externos<br/>(ver Con quién se comunica)"]
  CLI -->|"1. HTTP/JSON"| FIL
  FIL -->|"2. Deja pasar"| API
  API -->|"3. Lee"| RED
  API -->|"4. Lee y escribe"| TINT
  API -->|"5. Lee y escribe"| TVOL
  API -->|"6. Baja"| S3
  API -->|"7. HTTP"| EXT
  APP -->|"8. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Toda petición pasa primero por el filtro de sesión de la librería interna de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`
2. Si la petición trae `idtoken`, el filtro lo descifra; si no puede, responde un error. Después la petición llega al controlador. `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`
3. Los endpoints de [OTP con sesión](../api/otp-con-sesion/index.md) leen en Redis al usuario: comercio, documento, IP, teléfono, correo y navegador. [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31), [UserCacheMapper.java · 18-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/mapper/UserCacheMapper.java#L18-L37)
4. Seis endpoints leen los intentos antes de actuar o para responderlos; los dos que validan un código suman un intento cuando falla. [RetriesManager.java · 30-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/retries/RetriesManager.java#L30-L42), [AuthorizeOtpService.java · 78-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/AuthorizeOtpService.java#L78-L81), [ValidateLegalOtpHandler.java · 40-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L40-L43)
5. [Generar OTP](../api/otp-con-sesion/generar-otp.md) guarda aquí los datos de la transacción, que leen los dos pasos siguientes. La librería guarda también el token de acceso a ATH. [VolatileDataDynamodbRepositoryAdapter.java · 28-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/repository/VolatileDataDynamodbRepositoryAdapter.java#L28-L40), [VolatileDataDynamodbDaoAdapter.java · 28-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dao/VolatileDataDynamodbDaoAdapter.java#L28-L42), `Util.class` en `dale-pasarela-commons-1.1.0-6.jar`
6. El cliente que genera y valida códigos baja su certificado de S3 a un archivo local, si aún no existe. La librería baja otros dos. Ver [Certificados](datos.md#certificados). [HttpOtpConfiguration.java · 50-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpOtpConfiguration.java#L50-L71), [SslConfig.java · 32-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/SslConfig.java#L32-L36)
7. La API llama a ATH por HTTP, y la librería al servicio de token. Ver [Integraciones](integraciones.md). [AthRiskConsumerHttp.java · 91-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthRiskConsumerHttp.java#L91-L95), [AthAuthorizeOtpConsumerHttp.java · 96-100](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/AthAuthorizeOtpConsumerHttp.java#L96-L100), [ChallengeRiskHttp.java · 115-126](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/ChallengeRiskHttp.java#L115-L126)
8. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/bootstrap.yml#L6-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Secure Transactions | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API | [Application.java · 14-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/Application.java#L14-L19), [build.gradle · 12-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L12-L14) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Dos controladores con siete endpoints. Ver [API](../api/index.md) | [SecureTransactionController.java · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L50), [OtpController.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L22), [build.gradle · 49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L49) |
| Filtro de sesión | Librería `dale-portal-lib-encryption-utilities` | Filtro HTTP que Micronaut aplica a todas las rutas y que descifra `idtoken` | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`, [build.gradle · 81-83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L81-L83) |
| Redis | Jedis, dentro de la librería de Redis | Caché del usuario. Se conecta con `aws.redis.primary-endpoint` y `aws.redis.port`. Ver [Datos](datos.md) | [build.gradle · 61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L61), [build.gradle · 78-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L78-L80) |
| Tabla de intentos | DynamoDB, dentro de `dale-pasarela-commons` | `dale-process_retries`: intentos fallidos y bloqueo por comercio o cliente. Ver [Datos](datos.md) | [Application.java · 14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/Application.java#L14), [RetriesManager.java · 23-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/retries/RetriesManager.java#L23-L43) |
| Tabla de datos volátiles | DynamoDB, dentro de `dale-pasarela-commons` | `dale-volatile_data`: los datos de cada transacción y el token de acceso a ATH. Ver [Datos](datos.md) | [VolatileDataDynamodbDaoAdapter.java · 20-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dao/VolatileDataDynamodbDaoAdapter.java#L20-L43), [VolatileDataDynamodbRepositoryAdapter.java · 20-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/repository/VolatileDataDynamodbRepositoryAdapter.java#L20-L41) |
| Certificados | S3 | Los almacenes de llaves con que el servicio se identifica ante ATH y el servicio de token | [SslConfig.java · 22-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/SslConfig.java#L22-L37), [AthTokenManager.java · 39-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L39-L48) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como las URLs de ATH | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/build.gradle#L60) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. Además, `dale-pasarela-commons` lee por su cuenta parámetros de una ruta propia, la de `dale.path-parameter-store`. Ver [Propiedades](../configuracion/propiedades.md#parámetros-que-lee-la-librería). [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/resources/bootstrap.yml#L6-L13), [Parameters.java · 11-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/parameter/Parameters.java#L11-L12)

El código define además un cliente propio de DynamoDB, pero ninguna pieza lo usa. Ver [Inconsistencias](../configuracion/inconsistencias.md#configuración). [DynamodbConfiguration.java · 30-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L30-L41)
