---
title: Comprobantes de reversión
summary: URL temporales para cargar o consultar el comprobante de reversión de un comercio.
---
# Comprobantes de reversión

Este grupo crea URL temporales para un PDF identificado por el comercio del token. Una URL permite cargar el comprobante y la otra permite consultarlo. El servicio no carga ni descarga el archivo.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| PUT | `/v1/qr/receipts/revtx` | Crea una URL firmada para cargar el comprobante | [Crear URL de carga](crear-url-de-carga.md) |
| GET | `/v1/qr/receipts/revtx` | Crea una URL firmada para consultar el comprobante | [Crear URL de consulta](crear-url-de-consulta.md) |

## Dónde se guarda

El servicio no guarda el comprobante. Usa `aws.s3.bucket.receipts.revtx` como bucket y el comercio como clave, con extensión `.pdf`. [GetReceiptsRevService.java · 24-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/GetReceiptsRevService.java#L24-L46)
