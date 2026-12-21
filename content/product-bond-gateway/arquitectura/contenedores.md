---
title: Piezas del servicio
summary: Las piezas que forman Product Bond Gateway y dónde guarda y lee sus datos.
---
# Piezas del servicio

Esta página abre la caja de Product Bond Gateway y muestra sus piezas: lo que atiende las peticiones, dónde guarda sus datos, qué cachés lee, en qué colas escribe y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de Product Bond Gateway
  accDescr: La API HTTP, sus tablas, sus cachés, sus colas y su configuración
  CLI["Cliente de la API"]
  subgraph APP["Product Bond Gateway · una aplicación Micronaut"]
    API["API HTTP"]
    ASY["Tareas en segundo plano<br/>(@Async)"]
  end
  subgraph DDB["DynamoDB"]
    TSOL[("Tabla de solicitudes")]
    TCON[("Tabla de contactos")]
    TCOM[("Tabla de comercios")]
  end
  KMS["KMS"]
  RED[("Redis")]
  QNOT["Cola de notificaciones<br/>(SQS)"]
  QANA["Cola de analítica<br/>(SQS)"]
  PST["Parameter Store"]
  PRO["Servicio de productos"]
  CLI -->|"1. HTTP/JSON"| API
  API -->|"2. Lee"| RED
  API -->|"3. Escribe"| TSOL
  API -->|"4. Escribe"| TCON
  TSOL -.->|"5. Cifra y firma"| KMS
  API -->|"6. Lanza"| ASY
  ASY -->|"7. HTTP"| PRO
  ASY -->|"8. Lee"| RED
  ASY -->|"9. Lee si no está en Redis"| TCOM
  ASY -->|"10. Lee"| PST
  ASY -->|"11. SQS"| QNOT
  ASY -->|"12. SQS"| QANA
  APP -->|"13. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Todas las peticiones pasan por el filtro de sesión de la librería de cifrado. Ver [Filtro de sesión](../api/index.md#filtro-de-sesión). [ProductBondController.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L32)
2. La API lee la caché del usuario solo cuando la validación falla, para armar el evento de analítica del error. [RequiredValueExceptionHandler.java · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L51), [NotRequiredValueExceptionHandler.java · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/NotRequiredValueExceptionHandler.java#L51)
3. Guarda la solicitud en la tabla de solicitudes, solo si el comercio no tiene una. [ProductBondGatewayPersistenceImpl.java · 37-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/ProductBondGatewayPersistenceImpl.java#L37-L58)
4. Si llega el contacto adicional, lo guarda en la tabla de contactos. [ProductBondService.java · 105-112](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L105-L112), [ProductBondGatewayPersistenceImpl.java · 60-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/ProductBondGatewayPersistenceImpl.java#L60-L80)
5. El `DynamoDBMapper` firma cada fila y cifra los atributos con la llave de KMS de `aws.params.keyArn`. En la tabla de solicitudes no cifra ningún atributo; en la de contactos, cifra el correo y el celular. [AwsConfiguration.java · 60-76](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L60-L76), [ProductBondGatewayDynamoEntity.java · 31-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ProductBondGatewayDynamoEntity.java#L31-L47), [ProductBondGatewayContactDynamoEntity.java · 31-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ProductBondGatewayContactDynamoEntity.java#L31-L43)
6. Con la respuesta lista, la API lanza dos tareas en segundo plano y responde sin esperarlas. La segunda lanza a su vez los correos y la analítica, cada uno en su propia tarea. [ProductBondService.java · 72-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L72-L77), [ProductBondService.java · 88-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L88-L99)
7. Una tarea pide el producto al servicio de productos. [ProductManagementService.java · 32-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L32-L61)
8. Otra lee la caché del usuario, y la de comercios para los correos. [ProductBondService.java · 88-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L88-L99), [NotificationService.java · 134-136](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L134-L136)
9. Si el comercio no está en Redis, la librería lo lee de la tabla de comercios y lo deja en Redis. Ver [Datos](datos.md#caché-de-comercios).
10. Lee en Parameter Store el correo y la imagen del banco, y la región y el nombre de la cola de notificaciones. [CommonUtil.java · 31-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L31-L34), [NotificationAdapter.java · 52-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L52-L61)
11. Deja dos correos en la cola de notificaciones. [NotificationAdapter.java · 38-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L38-L50)
12. Deja el evento de analítica, de éxito o de fallo. [AnalyticsService.java · 41-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L41-L106)
13. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L6-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| Product Bond Gateway | Micronaut, Java | Una sola aplicación, con un solo punto de entrada | [Application.java · 16-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/Application.java#L16-L29), [build.gradle · 13-15](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L13-L15) |
| API HTTP | Servidor HTTP de Micronaut (Netty) | Un controlador con un endpoint. Ver [API](../api/index.md) | [ProductBondController.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/application/controller/ProductBondController.java#L32), [build.gradle · 45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/build.gradle#L45) |
| Tareas en segundo plano | `@Async` de Micronaut | Guardar el producto, enviar los correos y la analítica. Corren en otro hilo, después de responder | [ProductManagementService.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L32), [ProductBondService.java · 80-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/ProductBondService.java#L80-L99), [NotificationService.java · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/domain/service/NotificationService.java#L51) |
| Tabla de solicitudes | DynamoDB | Una fila por comercio con su solicitud. Nombre fijo `dale-product_bond_gateway`. Ver [Datos](datos.md) | [ProductBondGatewayDynamoEntity.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ProductBondGatewayDynamoEntity.java#L26) |
| Tabla de contactos | DynamoDB | El contacto adicional de la solicitud. Nombre fijo `dale-product_bond_gateway_contact`. Ver [Datos](datos.md) | [ProductBondGatewayContactDynamoEntity.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ProductBondGatewayContactDynamoEntity.java#L26) |
| Tabla de comercios | DynamoDB | `dale-portal_businesses`. Solo la lee la librería de Redis cuando el comercio no está en la caché. Ver [Datos](datos.md) | [CommerceProfileImpl.java · 27-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L27-L30) |
| Cliente de DynamoDB | AWS SDK v1, `DynamoDBMapper` | Lo crea la aplicación con `aws.params.serviceEndpoint` y `aws.params.defaultRegion`, guarda con `PUT` y cifra con la llave de `aws.params.keyArn` | [AwsConfiguration.java · 49-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L49-L77) |
| KMS | AWS KMS | Da las llaves de cifrado y firma de las tablas | [AwsConfiguration.java · 85-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L85-L93) |
| Redis | Jedis, en la librería `dale-portal-lib-redis-utilities` | Cachés del usuario y de comercios. Se conecta con `aws.redis.primary-endpoint` y `aws.redis.port`. Ver [Datos](datos.md) | [UserCacheImpl.java · 21-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L21-L31), [CommerceProfileImpl.java · 21-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L21-L30) |
| Cola de notificaciones | SQS | Donde se dejan los correos. Su nombre lo lee la librería de Parameter Store | [NotificationAdapter.java · 52-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/notification/NotificationAdapter.java#L52-L61) |
| Cola de analítica | SQS | Donde se dejan los eventos de analítica. Propiedad `aws.sqs.analytic-queue` | [AnalyticsEventRequestGatewayAdapter.java · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventRequestGatewayAdapter.java#L64), [application.yml · 21-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/application.yml#L21-L23) |
| Parameter Store | AWS Systems Manager | De donde salen las propiedades que no están en el repositorio y los datos de cada banco | [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L6-L13), [AwsConfiguration.java · 95-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L95-L101) |

Las propiedades que no están en los archivos de `src/main/resources` salen de Parameter Store, que el servicio activa en `bootstrap.yml`. [bootstrap.yml · 6-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/resources/bootstrap.yml#L6-L13)
