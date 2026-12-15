---
title: Piezas del servicio
summary: Qué piezas se ejecutan, dónde guarda datos, qué cola escucha y de dónde toma la configuración.
---
# Piezas del servicio

Esta página muestra las piezas que se ejecutan dentro y alrededor del servicio. Permite ver qué parte recibe HTTP, cuál procesa mensajes y qué almacenes usa para guardar o consultar información.

Vista de contenedores, C4 nivel 2.

## Diagrama

```mermaid
flowchart LR
  accTitle: Piezas de QR Management MSC
  API["API HTTP"]
  L["Listener SQS"]
  APP["Aplicación Micronaut"]
  D["DynamoDB<br/>trazas de generación"]
  R["Redis<br/>perfil de comercio"]
  S3["S3<br/>URL firmadas"]
  PS["Parameter Store"]
  QI["Cola de generación"]
  QO["Cola de actualización"]
  API -->|"1. Petición"| APP
  QI -->|"2. Mensaje"| L
  L -->|"3. Caso de uso"| APP
  APP -->|"4. Escribe y consulta"| D
  APP -->|"5. Lee"| R
  APP -->|"6. Firma URL"| S3
  PS -->|"7. Propiedades"| APP
  APP -->|"8. Mensaje"| QO
```

**Paso a paso del diagrama**

1. Tres controladores publican seis endpoints. [GenerationQrController.java · 29-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L29-L70)
2. El listener se conecta a la cola indicada por la propiedad. [QrGenerationListener.java · 37-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L37-L51)
3. El listener delega en `QrGenerationHandler`. [QrGenerationListener.java · 76-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L76-L80)
4. El servicio inserta trazas y consulta el último estado en DynamoDB. [QrTraceGenerationRepositoryDynamodb.java · 35-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/repository/dynamodb/QrTraceGenerationRepositoryDynamodb.java#L35-L42), [QrTraceGenerationDaoDynamodb.java · 36-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L36-L66)
5. La generación asíncrona lee el perfil del comercio desde Redis. [QrGenerationHandler.java · 149-150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L149-L150)
6. Cuatro endpoints piden URL firmadas GET o PUT en S3. [SignedUrlS3Dao.java · 41-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L41-L76)
7. Parameter Store se habilita al arrancar. [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/bootstrap.yml#L4-L13)
8. Al terminar la generación, el servicio envía el QR a una cola. [QrCommerceUpdatePort.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L20-L23)

## Elementos

| Elemento | Tecnología | Qué es | Evidencia |
|---|---|---|---|
| API HTTP | Micronaut | Expone las operaciones síncronas | [GenerationQrController.java · 29-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L29-L70) |
| Listener | Micronaut JMS y SQS | Recibe la generación asíncrona | [QrGenerationListener.java · 37-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L37-L51) |
| Tabla de trazas | DynamoDB | Guarda una fila por avance de generación | [QrTraceGenerationDynamodbTable.java · 27-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L27-L71) |
| Caché de comercio | Redis | Da el perfil del comercio al proceso asíncrono | [CommerceProfileRedisDao.java · 41-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L41-L55) |
| URL firmadas | S3 | Genera URL temporales para objetos PDF | [SignedUrlS3Dao.java · 60-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L60-L76) |
