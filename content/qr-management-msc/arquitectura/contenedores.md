---
title: Piezas del servicio
summary: Las piezas que forman QR Management MSC y dónde guarda y lee sus datos.
---
# Piezas del servicio

Esta página abre la caja de QR Management MSC y muestra sus piezas: lo que atiende las peticiones y los mensajes, dónde guarda sus datos, qué colas lee y escribe y de dónde saca su configuración. Sirve para saber qué necesita el servicio para funcionar y dónde queda cada dato.

Vista de contenedores, C4 nivel 2. Los sistemas externos están en [Con quién se comunica](contexto.md).

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de QR Management MSC
  accDescr: La API HTTP y el listener de la cola, su tabla, su caché, sus buckets, sus colas y su configuración
  CLI["Cliente de la API"]
  QIN["Cola de generación del QR<br/>(SQS)"]
  subgraph APP["QR Management MSC · una aplicación Micronaut"]
    API["API HTTP"]
    LIS["Listener de la cola"]
  end
  TTR[("Tabla de trazas<br/>(DynamoDB)")]
  RED[("Redis")]
  S3B[("Buckets de S3")]
  QOUT["Cola de actualización del comercio<br/>(SQS)"]
  PST["Parameter Store"]
  EXT["Servicios externos<br/>(ver Con quién se comunica)"]
  CLI -->|"1. HTTP/JSON"| API
  QIN -->|"2. SQS"| LIS
  API -->|"3. Lee y escribe"| TTR
  LIS -->|"4. Escribe"| TTR
  LIS -->|"5. Lee"| RED
  API -->|"6. Firma URL"| S3B
  LIS -->|"7. SQS"| QOUT
  API -->|"8. HTTP"| EXT
  LIS -->|"9. HTTP"| EXT
  APP -->|"10. Lee al arrancar"| PST
```

**Paso a paso del diagrama**

1. El cliente llama a la API. Todas las peticiones pasan por el filtro del `traceId`. [TraceIdFilter.java · 14-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/events/TraceIdFilter.java#L14-L15)
2. El listener lee la cola de `aws.sqs.qr-generation-queue`. [QrGenerationListener.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45)
3. Consultar estado lee la tabla de trazas, y las dos URL de la tarjeta de exhibición escriben en ella. [QrTraceGenerationDaoDynamodb.java · 36-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L36-L67), [QrPutTentCardHandler.java · 79-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L79-L87)
4. La generación escribe una fila por paso en la tabla de trazas. [QrTraceGenerationService.java · 31-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L31-L45)
5. La generación lee el perfil del comercio en Redis. [QrGenerationHandler.java · 149-150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L149-L150), [CommerceProfileRedisDao.java · 40-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L40-L56)
6. Las cuatro URL firmadas se calculan con el SDK de S3, sin escribir ni leer archivos. [SignedUrlS3Dao.java · 60-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L60-L77)
7. La generación deja el QR en la cola de `aws.sqs.qr-commerce-update-queue`. [QrCommerceUpdatePort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L22-L23)
8. Generar QR llama al servicio de generación por HTTP. Ver [Integraciones](integraciones.md).
9. La generación también, y además al servicio de productos y a AppSync. Ver [Integraciones](integraciones.md).
10. Al arrancar, la aplicación lee su configuración de Parameter Store, bajo una ruta que depende del ambiente. [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L4-L13)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| API HTTP | Micronaut sobre Netty | Los 6 endpoints de los 3 controladores. Ver [API](../api/index.md) | [GenerationQrController.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L29), [QrTentCardController.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/QrTentCardController.java#L26), [ReceiptsRevController.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/ReceiptsRevController.java#L26) |
| Listener de la cola | Micronaut JMS sobre SQS | Lee la cola de generación con hasta 10 consumidores. Ver [Generación de QR](../procesos/generacion-qr.md) | [QrGenerationListener.java · 37-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L37-L45), [application.yml · 34-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L34-L36) |
| Tabla de trazas | DynamoDB | `dale-portal_generations_qr`, una fila por paso. Ver [Datos](datos.md) | [QrTraceGenerationDynamodbTable.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L27) |
| Caché de comercios | Redis | El perfil del comercio, que el servicio solo lee | [CommerceProfileRedisDao.java · 40-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L40-L56) |
| Buckets de S3 | S3 | Los PDF de la tarjeta de exhibición y del comprobante de reversión, en `us-east-2`. El servicio solo firma URL | [S3Configuration.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/s3/S3Configuration.java#L26-L29) |
| Cola de actualización del comercio | SQS | Recibe el QR generado | [QrCommerceUpdatePort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L18-L23) |
| Parameter Store | AWS Systems Manager | Da las propiedades que no están en el repositorio. Ver [Cómo se carga](../configuracion/index.md) | [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L4-L13) |

Cada cliente de AWS toma su región de un lugar distinto: DynamoDB y SQS de `aws.params.defaultRegion`, y S3 la tiene fija en `us-east-2`. [DynamodbConfiguration.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L29-L40), [SqsConfiguration.java · 26-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/queue/SqsConfiguration.java#L26-L32), [S3Configuration.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/s3/S3Configuration.java#L26-L29)
