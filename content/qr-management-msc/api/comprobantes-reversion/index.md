---
title: Comprobantes de reversión
summary: Qué es el comprobante de reversión, los 2 endpoints que crean sus URL firmadas y dónde se guarda.
---
# Comprobantes de reversión

Qué es el comprobante de reversión para este servicio, qué endpoints lo atienden y dónde queda guardado.

## Qué es

El comprobante de reversión es un PDF de un comercio que se guarda en S3. Este servicio no lo crea ni lo lee: entrega URL firmadas para que quien llama lo cargue o lo descargue directamente, sin credenciales de AWS. El comercio sale del atributo `custom:commerce` del token `idtoken`.

## Endpoints

Los dos están bajo `/v1/qr/receipts/revtx`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| PUT | `/v1/qr/receipts/revtx` | Crea una URL firmada para cargar el PDF | [Crear URL de carga](crear-url-de-carga.md) |
| GET | `/v1/qr/receipts/revtx` | Crea una URL firmada para descargar el PDF | [Crear URL de consulta](crear-url-de-consulta.md) |

## Dónde se guarda

Ficha en el diccionario de datos: [Bucket de comprobantes de reversión](../../arquitectura/datos.md#bucket-de-comprobantes-de-reversión).

A diferencia de la tarjeta de exhibición, estos endpoints no guardan trazas ni escriben en tablas.

| Elemento | Qué es | Evidencia |
|---|---|---|
| Bucket de S3 | El de la propiedad `aws.s3.bucket.receipts.revtx`. El PDF lo sube quien llama con la URL de carga | [PutReceiptsRevService.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/PutReceiptsRevService.java#L24-L25) |
| Objeto | `<custom:commerce>.pdf`. Cada carga del mismo comercio usa el mismo nombre de objeto | [SignedUrlS3Dao.java · 70-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L70-L73) |
