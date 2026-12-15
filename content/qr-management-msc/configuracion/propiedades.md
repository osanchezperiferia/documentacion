---
title: Propiedades
summary: Propiedades que el servicio lee y para qué las usa.
---
# Propiedades

Esta página enumera las propiedades que el código lee. Los valores de ambiente no se muestran; las propiedades externas llegan desde Parameter Store.

## Servidor y aplicación

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `micronaut.application.name` | Nombra la aplicación | `application.yml` | [application.yml · 1-3](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L1-L3) |
| `micronaut.endpoints.health.enabled` | Publica salud | `application.yml` | [application.yml · 7-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L7-L9) |
| `qr.integration.timeout.default-seconds` | Da el timeout por defecto para HTTP | `application.yml` | [application.yml · 39-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L39-L44) |
| `qr.management.msc.integration.timeout.seconds` | Reemplaza el timeout por defecto si es un entero positivo válido | Parameter Store | [IntegrationTimeoutProperties.java · 19-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/http/IntegrationTimeoutProperties.java#L19-L51) |
| `qr.integration.pool.enabled` | Activa el pool del cliente Apache | `application.yml` | [HttpClientQrConfiguration.java · 27-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/http/HttpClientQrConfiguration.java#L27-L58) |
| `qr.integration.pool.max-connections` | Fija el máximo de conexiones del pool Apache | `application.yml` | [HttpClientQrConfiguration.java · 27-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/http/HttpClientQrConfiguration.java#L27-L58) |

## AWS

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `aws.params.serviceEndpoint` | Se valida al crear el cliente DynamoDB | `application.yml` | [ConfigProperties.java · 16-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/ConfigProperties.java#L16-L24) |
| `aws.params.defaultRegion` | Da región a DynamoDB y SQS | `application.yml` | [DynamodbConfiguration.java · 30-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L30-L39), [SqsConfiguration.java · 23-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/queue/SqsConfiguration.java#L23-L32) |
| `aws.sqs.qr-generation-queue` | Nombra la cola que escucha el servicio | `application.yml` | [QrGenerationListener.java · 45-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45-L51) |
| `aws.sqs.concurrency` | Fija la concurrencia del listener | `application.yml` | [QrGenerationListener.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45) |
| `aws.sqs.qr-commerce-update-queue` | Nombra la cola donde publica la actualización | Parameter Store | [QrCommerceUpdatePort.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L20-L23) |
| `aws.s3.bucket` | Bucket de tarjeta de exhibición | Parameter Store | [QrGetTentCardService.java · 23-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrGetTentCardService.java#L23-L29) |
| `aws.s3.bucket.receipts.revtx` | Bucket de comprobantes de reversión | Parameter Store | [GetReceiptsRevService.java · 22-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/GetReceiptsRevService.java#L22-L28) |
| `aws.redis.primary-endpoint` | Host de Redis | Parameter Store | [RedisParameter.java · 19-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/parameter/RedisParameter.java#L19-L25) |
| `aws.redis.port` | Puerto de Redis | Parameter Store | [RedisParameter.java · 19-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/parameter/RedisParameter.java#L19-L25) |

## Servicios externos

Las propiedades de URL, API key y cabeceras externas están descritas en [Integraciones](../arquitectura/integraciones.md).

## Otras

| Propiedad | Para qué sirve | Origen | Evidencia |
|---|---|---|---|
| `qr.tent.card.expirationMinutes` | Vencimiento de URL de tarjeta | Parameter Store | [QrGetTentCardService.java · 25-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrGetTentCardService.java#L25-L29) |
| `qr.receipts.revtx.expirationMinutes` | Vencimiento de URL de comprobante | Parameter Store | [GetReceiptsRevService.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/GetReceiptsRevService.java#L24-L28) |
| `commons.path-error-event-logs` | Ruta usada por la librería de eventos de error | Parameter Store | [ErrorEventLogManager.java · 25-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/lib/erroreventlog/ErrorEventLogManager.java#L25-L28) |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Parámetros de generación | Lee URL, API key y valores de cabecera | [GenerateQrParams.java · 9-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/GenerateQrParams.java#L9-L21) |
| Parámetros AppSync | Lee host, ruta y API key | [QrSubMutationParamStore.java · 19-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/QrSubMutationParamStore.java#L19-L28) |
| Timeout HTTP | Resuelve el timeout efectivo | [IntegrationTimeoutProperties.java · 12-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/http/IntegrationTimeoutProperties.java#L12-L60) |
