---
title: Tarjeta de exhibición
summary: Qué es la tarjeta de exhibición, los 2 endpoints que crean sus URL firmadas y dónde se guarda.
---
# Tarjeta de exhibición

Qué es la tarjeta de exhibición para este servicio, qué endpoints la atienden y dónde queda guardada.

## Qué es

La tarjeta de exhibición es el PDF que el comercio muestra a sus clientes con su código QR. Este servicio no la crea ni la guarda: entrega URL firmadas de S3 para que quien llama la cargue o la descargue directamente, sin credenciales de AWS. El comercio sale del atributo `custom:commerce` del token `idtoken`.

## Endpoints

Los dos están bajo `/v1/qr/tentcard`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| PUT | `/v1/qr/tentcard` | Crea una URL firmada para cargar el PDF y guarda la traza `18` | [Crear URL de carga](crear-url-de-carga.md) |
| GET | `/v1/qr/tentcard` | Crea una URL firmada para descargar el PDF y guarda la traza `17` | [Crear URL de consulta](crear-url-de-consulta.md) |

## Dónde se guarda

Fichas en el diccionario de datos: [Bucket de tarjetas de exhibición](../../arquitectura/datos.md#bucket-de-tarjetas-de-exhibición) y [Tabla de trazas](../../arquitectura/datos.md#tabla-de-trazas).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Bucket de S3 | El de la propiedad `aws.s3.bucket`. El PDF lo sube quien llama con la URL de carga | [QrPutTentCardService.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrPutTentCardService.java#L25-L26) |
| Objeto | `<custom:commerce>.pdf`. Cada carga del mismo comercio usa el mismo nombre de objeto | [SignedUrlS3Dao.java · 70-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L70-L73) |
| Tabla de trazas | Cada URL creada deja una fila en `dale-portal_generations_qr`, con estado `17` o `18`. Ver [Generación de QR](../generacion-qr/index.md#dónde-se-guarda) | [QrPutTentCardHandler.java · 79-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L79-L87) |
