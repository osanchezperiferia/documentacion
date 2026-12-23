---
title: Piezas del servicio
summary: Las piezas que forman QR Management y dónde guarda y lee sus datos.
---
# Piezas del servicio

Esta página abre la caja de QR Management y muestra sus piezas: lo que atiende las peticiones y los mensajes, dónde guarda sus datos, qué colas lee y escribe y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de QR Management
  accDescr: La API HTTP y los listeners de colas, sus tablas, su caché, sus colas y su configuración
  CLI["Cliente de la API"]
  QIN["Cola de inscripción<br/>(SQS)"]
  QDEV["Cola de devoluciones<br/>(SQS)"]
  subgraph APP["QR Management · una aplicación Micronaut"]
    API["API HTTP"]
    LIS["Listeners de colas"]
  end
  subgraph DDB["DynamoDB"]
    TSUC[("Tabla de sucursales")]
    TINS[("Tabla de inscripciones")]
    TDEV[("Tabla de devoluciones")]
    TSOP[("Tabla de soporte")]
    TVOL[("Tabla de datos volátiles")]
  end
  RED[("Redis")]
  QGEN["Cola de generación del QR<br/>(SQS)"]
  QNOT["Cola de notificaciones<br/>(SQS)"]
  PST["Parameter Store"]
  EXT["Servicios externos<br/>(ver Con quién se comunica)"]
  CLI -->|"1. HTTP/JSON"| API
  QIN -->|"2. SQS"| LIS
  QDEV -->|"3. SQS"| LIS
  API -->|"4. Lee y escribe"| TSUC
  API -->|"5. Lee y escribe"| TINS
  LIS -->|"6. Escribe"| TINS
  LIS -->|"7. Escribe"| TDEV
  API -->|"8. Lee"| TDEV
  API -->|"9. Escribe"| TSOP
  API -->|"10. Lee y escribe"| RED
  LIS -->|"11. Lee"| RED
  API -->|"12. SQS"| QNOT
  LIS -->|"13. SQS"| QNOT
  LIS -->|"14. SQS"| QGEN
  API -->|"15. HTTP"| EXT
  LIS -->|"16. HTTP"| EXT
  APP -->|"17. Lee al arrancar"| PST
  APP -->|"18. Lee y escribe"| TVOL
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Todas las peticiones pasan por el filtro del `traceId`. [TraceIdFilter.java · 15-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/events/TraceIdFilter.java#L15-L16)
2. El listener de inscripción lee la cola de `aws.sqs.qr-enroll-queue`. [QrEnrollListener.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42)
3. El listener de devoluciones lee la cola de `aws.sqs.qr-devolution-queue`. [GiveBackQrListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L38)
4. Los endpoints de sucursales leen y escriben la tabla de sucursales. [BranchProfileDynamoRepository.java · 43-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L43-L55)
5. Consultar estado de inscripción y Validar llaves leen la tabla de inscripciones; Validar llaves y Registrar QR físico escriben en ella. [QrTraceRegisterDaoDynamodb.java · 38-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrTraceRegisterDaoDynamodb.java#L38-L59), [QrTraceRegisterRepositoryDynamodb.java · 47-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrTraceRegisterRepositoryDynamodb.java#L47-L76), [RegisterQrPhysicalHandler.java · 94-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L94-L164)
6. La inscripción escribe una fila por paso en la tabla de inscripciones. [QrTraceRegisterService.java · 31-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L31-L46)
7. La devolución escribe una fila por paso en la tabla de devoluciones. [QrTraceGiveBackService.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceGiveBackService.java#L32-L45)
8. Consultar estado de devolución lee la tabla de devoluciones. [QrReturnStatusDaoDynamodb.java · 37-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrReturnStatusDaoDynamodb.java#L37-L95)
9. Registrar error de QR escribe en la tabla de soporte. [QrErrorRepositoryDynamodb.java · 31-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrErrorRepositoryDynamodb.java#L31-L50)
10. La API lee las cachés de usuarios y de comercios, y lee y escribe el bloqueo por intentos. [UserProfileRedisDao.java · 39-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/redis/UserProfileRedisDao.java#L39-L58), [CommerceProfileRedisDao.java · 40-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/redis/CommerceProfileRedisDao.java#L40-L66), [UserRedis.java · 29-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L29-L72)
11. Los dos procesos leen las cachés de usuarios y de comercios. [RegisterQrHandler.java · 88-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L88-L89), [RegisterQrHandler.java · 141](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L141), [GiveBackQrHandler.java · 178-185](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L178-L185)
12. Los dos endpoints de correo dejan notificaciones en la cola de `aws.sqs.notification-queue`. [NotificationProducerPort.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/NotificationProducerPort.java#L21), [JmsNotificationProducer.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/email/JmsNotificationProducer.java#L27)
13. La inscripción deja el correo de bienvenida en la misma cola. [RegisterQrHandler.java · 264-267](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L264-L267)
14. La inscripción deja la generación del QR en la cola de `aws.sqs.generate-qr-msc-queue`. [GenerateQRMSCPort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/GenerateQRMSCPort.java#L22-L23)
15. Los endpoints llaman a los servicios externos por HTTP. Ver [Integraciones](integraciones.md).
16. Los procesos también, incluida la suscripción de estado en AppSync. Ver [Integraciones](integraciones.md).
17. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/bootstrap.yml#L6-L13)
18. Consultar usuario Aval y la devolución piden el token de ATH a la librería `dale-pasarela-commons`, que lo guarda en la tabla de datos volátiles y lo reutiliza mientras no vence. `Util.class` y `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`, [AthTokenManager.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/token/AthTokenManager.java#L29-L40)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| QR Management | Micronaut, Java | Una sola aplicación, con un solo punto de entrada, que levanta la API y los listeners | [Application.java · 31-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/Application.java#L31-L35), [build.gradle · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L8) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Nueve controladores con los 17 endpoints. Ver [API](../api/index.md) | [BranchController.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L22), [build.gradle · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L27) |
| Listeners de colas | Micronaut JMS sobre SQS | Dos listeners activos, uno por proceso. Ver [Procesos asíncronos](../procesos/index.md). Un tercero, de creación de comercio, está inactivo | [QrEnrollListener.java · 34-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L34-L42), [GiveBackQrListener.java · 27-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L27-L38), [CommerceListener.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/CommerceListener.java#L22), [build.gradle · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L58) |
| Tabla de sucursales | DynamoDB | Una fila por sucursal. Ver [Datos](datos.md) | [BranchProfileTable.java · 14-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L14-L17) |
| Tabla de inscripciones | DynamoDB | Una fila por paso de la inscripción y por QR físico. Ver [Datos](datos.md) | [QrTraceRegisterDynamodbTable.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L25) |
| Tabla de devoluciones | DynamoDB | Una fila por paso de la devolución. Ver [Datos](datos.md) | [QrTraceGiveBackDynamodbTable.java · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L24) |
| Tabla de soporte | DynamoDB | Una fila por error de QR. Ver [Datos](datos.md) | [QrErrorDynamodbTable.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrErrorDynamodbTable.java#L19) |
| Tabla de datos volátiles | DynamoDB, dentro de `dale-pasarela-commons` | `dale-volatile_data`: el token de ATH mientras está vigente. Ver [Datos](datos.md#tabla-de-datos-volátiles) | [AthTokenManager.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/token/AthTokenManager.java#L29-L40) |
| Cliente de DynamoDB | AWS SDK v2, cliente mejorado | Lo crea la aplicación con la región de `aws.params.defaultRegion` | [DynamodbConfiguration.java · 30-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L30-L42), [build.gradle · 52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L52) |
| Redis | Jedis | Cachés de usuarios y de comercios, y bloqueo por intentos. Se conecta con `aws.redis.primary-endpoint` y `aws.redis.port`. Ver [Datos](datos.md) | [RedisParameter.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L25), [UserProfileRedisDao.java · 43-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/redis/UserProfileRedisDao.java#L43-L44), [build.gradle · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L55) |
| Cola de inscripción | SQS | La lee el listener de inscripción. Propiedad `aws.sqs.qr-enroll-queue` | [QrEnrollListener.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/QrEnrollListener.java#L42) |
| Cola de devoluciones | SQS | La lee el listener de devoluciones. Propiedad `aws.sqs.qr-devolution-queue` | [GiveBackQrListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L38) |
| Cola de generación del QR | SQS | Donde la inscripción deja la generación del QR. Propiedad `aws.sqs.generate-qr-msc-queue`, con un valor por defecto en el código | [GenerateQRMSCPort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/GenerateQRMSCPort.java#L22-L23) |
| Cola de notificaciones | SQS | Donde se dejan los correos. Propiedad `aws.sqs.notification-queue` | [NotificationProducerPort.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/NotificationProducerPort.java#L21), [JmsNotificationProducer.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/email/JmsNotificationProducer.java#L27) |
| Cliente de SQS | AWS SDK v1 | Lo crea la aplicación con la región de `aws.params.defaultRegion` | [SqsConfiguration.java · 26-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/queue/SqsConfiguration.java#L26-L32) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio, como las URLs de los servicios externos y el nombre de la tabla de sucursales | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/bootstrap.yml#L6-L13), [build.gradle · 54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L54) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/bootstrap.yml#L6-L13)
