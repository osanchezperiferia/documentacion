---
title: Piezas del servicio
summary: Las piezas que forman Deposit Management, dónde lee y guarda sus datos, a qué cola escribe y de dónde saca la configuración.
---
# Piezas del servicio

Esta página abre la caja de Deposit Management y muestra sus piezas: lo que atiende las peticiones, dónde lee y guarda sus datos, a qué cola escribe, de dónde saca el certificado y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Deposit Management
  accDescr: La API HTTP, el filtro de sesión, Redis, las tres tablas de DynamoDB, la cola de analítica, el certificado de S3 y la configuración
  CLI["Cliente de la API"]
  subgraph APP["Deposit Management · una aplicación Micronaut"]
    FIL["Filtro de sesión"]
    API["API HTTP"]
  end
  RED[("Redis<br/>caché del usuario y del comercio")]
  TCOM[("Tabla de comercios<br/>(DynamoDB)")]
  TINT[("Tabla de intentos<br/>(DynamoDB)")]
  TVOL[("Tabla de datos volátiles<br/>(DynamoDB)")]
  COLA[("Cola de analítica<br/>(SQS)")]
  S3[("Certificado<br/>(S3)")]
  PST["Parameter Store"]
  EXT["DALE<br/>(ver Con quién se comunica)"]
  CLI -->|"1. HTTP/JSON"| FIL
  FIL -->|"2. Con los datos del token"| API
  API -->|"3. Lee"| RED
  API -->|"4. Lee si falta el comercio"| TCOM
  API -->|"5. Lee y escribe"| TINT
  API -->|"6. Lee y escribe la ciudad y el token"| TVOL
  API -->|"7. Escribe eventos"| COLA
  API -->|"8. Baja la primera vez"| S3
  API -->|"9. HTTP"| EXT
  APP -->|"10. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Toda petición pasa primero por el filtro de sesión de la librería interna de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
2. Si la petición trae `idtoken`, el filtro lo descifra y deja en la petición el usuario y el comercio del token. Después la petición llega al controlador. [EnrollmentService.java · 465-476](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L465-L476)
3. La inscripción y la validación de existencia leen en Redis los datos del usuario; la inscripción lee además los del comercio. [EnrollmentService.java · 93-114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L93-L114), [IfRegisteredService.java · 55-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L55-L63)
4. Si el comercio no está en Redis, la librería lo lee de la tabla de comercios y lo guarda en Redis. `CommerceDataService.class` en `dale-portal-lib-redis-utilities-3.6.0-0.12.jar`, [CommerceProfileImpl.java · 31-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L31-L44)
5. La inscripción y la consulta de intentos leen los intentos del comercio; la inscripción suma uno cuando un código falla o se reenvía. [EnrollmentService.java · 478-502](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L478-L502), [EnrollmentService.java · 597-613](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L597-L613)
6. La inscripción guarda la ciudad de DALE del primer comercio que la pide, y la librería guarda el token de DALE. [CommonUtil.java · 50-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L50-L58), `Util.class` y `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`
7. La inscripción envía a la cola de analítica un evento cuando un paso sale bien o falla. Ver [Integraciones](integraciones.md#colas). [EnrollmentAnalyticsEventAdapter.java · 39-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/EnrollmentAnalyticsEventAdapter.java#L39-L102)
8. La primera vez que se crea el cliente HTTP de DALE, baja su certificado de S3 a un archivo local. [HttpClientDaleConfiguration.java · 68-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/dale/HttpClientDaleConfiguration.java#L68-L88), [SslConfig.java · 35-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ssl/SslConfig.java#L35-L39)
9. La API llama a DALE por HTTP. Ver [Integraciones](integraciones.md). [DaleLowLevelClient.java · 47-108](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L47-L108)
10. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L6-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Deposit Management | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API | [Application.java · 16-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L16-L28), [build.gradle · 12-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L12-L14) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Dos controladores con cuatro endpoints. Ver [API](../api/index.md) | [CustomerController.java · 38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L38), [EnrollmentController.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L35), [build.gradle · 28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L28) |
| Filtro de sesión | Librería `dale-portal-lib-encryption-utilities` | Filtro HTTP que Micronaut aplica a todas las rutas. Descifra `idtoken` y guarda el usuario y el comercio en la petición | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`, [build.gradle · 64-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L64-L66) |
| Redis | Jedis, dentro de la librería de Redis | Caché del usuario y del comercio. Se conecta con `aws.redis.primary-endpoint` y `aws.redis.port`. Ver [Datos](datos.md) | [build.gradle · 53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L53), [build.gradle · 68-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L68-L70) |
| Tabla de comercios | DynamoDB, dentro de la librería de Redis | `dale-portal_businesses`: los datos del comercio, cuando no están en Redis. Ver [Datos](datos.md) | [build.gradle · 55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L55), [CommerceProfileImpl.java · 31-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L31-L44) |
| Tabla de intentos | DynamoDB, dentro de `dale-pasarela-commons` | `dale-process_retries`: intentos de código OTP y bloqueo por comercio. Ver [Datos](datos.md) | [Application.java · 22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L22), [EnrollmentService.java · 597-613](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L597-L613) |
| Tabla de datos volátiles | DynamoDB, dentro de `dale-pasarela-commons` | `dale-volatile_data`: la ciudad de DALE y el token de DALE mientras están vigentes. Ver [Datos](datos.md) | [CommonUtil.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L25), [TokenUtil.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L28-L38) |
| Cola de analítica | SQS, con Micronaut JMS y la librería de analítica | Recibe los eventos de la inscripción. Ver [Integraciones](integraciones.md#colas) | [build.gradle · 67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L67), [build.gradle · 71-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L71-L73), [AwsConfiguration.java · 36-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/aws/AwsConfiguration.java#L36-L40) |
| Certificado | S3 | El almacén de llaves con que el cliente de DALE se identifica. Bucket `aws.s3.bucket`, archivo `aws.s3.key` | [SslConfig.java · 25-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/ssl/SslConfig.java#L25-L39) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como la URL de DALE | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L48) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. Además, `dale-pasarela-commons` lee por su cuenta parámetros de una ruta propia, la de `dale.path-parameter-store`. Ver [Propiedades](../configuracion/propiedades.md). [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/bootstrap.yml#L6-L13), [TokenUtil.java · 25-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L25-L26)

El cliente de SQS que crea `AwsConfiguration` es el que usa Micronaut JMS para crear la conexión con la cola, `sqsJmsConnectionFactory`. Comprobado en `SqsConfiguration` de micronaut-jms-sqs. [AwsConfiguration.java · 36-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/aws/AwsConfiguration.java#L36-L40)
