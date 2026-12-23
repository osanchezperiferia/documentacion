---
title: Piezas del servicio
summary: Las piezas que forman User Management y dónde guarda y lee sus datos.
---
# Piezas del servicio

Esta página abre la caja de User Management y muestra sus piezas: lo que atiende las peticiones, dónde guarda sus datos y de dónde saca su configuración y sus certificados. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de User Management
  accDescr: La API HTTP, su tabla, Redis, sus colas, su configuración y sus certificados
  CLI["Cliente de la API"]
  subgraph APP["User Management · una aplicación Micronaut"]
    API["API HTTP"]
  end
  TAB[("DynamoDB<br/>Tabla de usuarios")]
  RED[("Redis<br/>Bloqueo por intentos")]
  TVOL[("Tabla de datos volátiles<br/>(DynamoDB)")]
  SQS[["SQS<br/>dos colas"]]
  PST["Parameter Store"]
  S3["S3<br/>avc.jks y gou.jks"]
  EXT["Servicios externos<br/>(ver Con quién se comunica)"]
  CLI -->|"1. HTTP/JSON"| API
  API -->|"2. Lee y escribe"| TAB
  API -->|"3. Lee y escribe"| RED
  API -->|"4. HTTP"| EXT
  API -->|"5. Escribe"| SQS
  API -->|"6. Lee los certificados"| S3
  APP -->|"7. Lee al arrancar"| PST
  API -->|"8. Lee y escribe"| TVOL
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Todas las peticiones pasan por el filtro del `traceId`. [TraceIdFilter.java · 14-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/events/TraceIdFilter.java#L14-L28)
2. Diez endpoints leen o escriben los perfiles en la tabla de usuarios. Ver [Datos](datos.md#tabla-de-usuarios). [QueryProfileDynamoRepository.java · 31-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L31-L38), [UserProfileDynamoRepository.java · 33-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L33-L66), [UpdateProfileDynamoRepository.java · 33-91](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L33-L91)
3. La consulta de persona natural lee y suma los intentos fallidos de cada documento. [UserRedis.java · 20-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L20-L61)
4. Los endpoints llaman a los servicios externos por HTTP. Ver [Integraciones](integraciones.md).
5. Los registros dejan sus mensajes en dos colas. [GenerateCommercePort.java · 13-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/GenerateCommercePort.java#L13-L14), [NotificationProducerPort.java · 21-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/port/queue/NotificationProducerPort.java#L21-L22)
6. Al crear cada cliente HTTP con certificado, copia el archivo de S3 al directorio de trabajo, si no existe. [BaseHttpClientConfiguration.java · 47-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/httpclient/BaseHttpClientConfiguration.java#L47-L66), [SslConfig.java · 23-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/httpclient/SslConfig.java#L23-L32)
7. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/bootstrap.yml#L7-L14)
8. La librería `dale-pasarela-commons` guarda el token de ATH en la tabla de datos volátiles y lo reutiliza mientras no vence. `Util.class` y `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`, [AthTokenManager.java · 16-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/lib/token/AthTokenManager.java#L16-L20)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| User Management | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API | [Application.java · 5-8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L5-L8), [build.gradle · 8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L8) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Tres controladores con los 12 endpoints. Ver [API](../api/index.md) | [SignUpController.java · 16-19](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L16-L19), [build.gradle · 23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L23) |
| Tabla de usuarios | DynamoDB | Una fila por usuario del portal. Ver [Datos](datos.md#tabla-de-usuarios) | [Parameters.java · 50-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/parameter/Parameters.java#L50-L51), [UserProfileEntity.java · 13-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/table/UserProfileEntity.java#L13-L21) |
| Tabla de datos volátiles | DynamoDB, dentro de `dale-pasarela-commons` | `dale-volatile_data`: el token de ATH mientras está vigente. Ver [Datos](datos.md#tabla-de-datos-volátiles) | [AthTokenManager.java · 16-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/lib/token/AthTokenManager.java#L16-L20) |
| Cliente de DynamoDB | AWS SDK v2, cliente mejorado | No lo crea el código del servicio: llega de `ConnectionDynamodb`, en la librería `dale-portal-lib-redis-utilities`, con la región de `aws.dynamodb.region` | [UserProfileDynamoRepository.java · 23-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L23-L27), [build.gradle · 42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L42) |
| Bloqueo por intentos | Redis, con Jedis | Un contador y una marca de bloqueo por documento. Ver [Datos](datos.md#bloqueo-por-intentos) | [UserRedis.java · 17-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/cache/UserRedis.java#L17-L61) |
| Colas | SQS, con Micronaut JMS | Dos colas en las que solo escribe. El cliente usa la región de `aws.dynamodb.region` | [SqsConfiguration.java · 10-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/aws/queue/SqsConfiguration.java#L10-L24), [application.yml · 19-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/application.yml#L19-L22) |
| Certificados | S3 y archivos locales `avc.jks` y `gou.jks` | Almacenes de claves de los clientes de ATH y de GOU, con la contraseña de `certificate.password` | [SslConfig.java · 23-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/httpclient/SslConfig.java#L23-L32), [SslConstant.java · 14-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/constant/SslConstant.java#L14-L18), [Parameters.java · 14-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/parameter/Parameters.java#L14-L24) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como las URLs de los servicios externos y el nombre de la tabla | [bootstrap.yml · 7-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/bootstrap.yml#L7-L14), [build.gradle · 60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L60) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. [bootstrap.yml · 4-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/bootstrap.yml#L4-L14)
