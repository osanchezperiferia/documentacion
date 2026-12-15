---
title: Inconsistencias
summary: Configuraciones y detalles comprobables que no hacen lo que parecen.
---
# Inconsistencias

Una inconsistencia es una configuración o dato presente en el repositorio que no tiene el efecto que su nombre sugiere. Estas diferencias importan porque pueden confundir una prueba local o un cambio de configuración.

| Inconsistencia | Por qué importa | Evidencia |
|---|---|---|
| `aws.params.serviceEndpoint` se valida, pero no se usa para configurar el cliente DynamoDB | Cambiar ese valor no cambia el endpoint que usa DynamoDB. El cliente solo fija la región | [DynamodbConfiguration.java · 30-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/dynamodb/DynamodbConfiguration.java#L30-L39) |
| El cliente S3 usa la región fija `US_EAST_2` | No toma `aws.params.defaultRegion`, aunque DynamoDB y SQS sí la usan | [S3Configuration.java · 17-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/s3/S3Configuration.java#L17-L29) |
| La cola de actualización se usa pero no tiene valor en `application.yml` | El proceso puede fallar al crear el productor si Parameter Store no entrega esa propiedad | [QrCommerceUpdatePort.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L20-L23), [application.yml · 30-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L30-L45) |
| `QrGenerationExceptionHandler` devuelve `null` | El manejador solo registra el error. El código no define la respuesta HTTP final para esa excepción | [QrGenerationExceptionHandler.java · 20-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/QrGenerationExceptionHandler.java#L20-L32) |
