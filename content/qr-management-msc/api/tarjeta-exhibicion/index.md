---
title: Tarjeta de exhibición
summary: URL temporales para cargar o consultar la tarjeta de exhibición de un comercio.
---
# Tarjeta de exhibición

Este grupo crea URL temporales para un PDF identificado por el comercio del token. Una URL permite cargar el archivo y la otra permite consultarlo. El servicio no carga ni descarga el archivo.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| PUT | `/v1/qr/tentcard` | Crea una URL firmada para cargar el PDF | [Crear URL de carga](crear-url-de-carga.md) |
| GET | `/v1/qr/tentcard` | Crea una URL firmada para consultar el PDF | [Crear URL de consulta](crear-url-de-consulta.md) |

## Dónde se guarda

El servicio no guarda el PDF. Usa `aws.s3.bucket` como bucket y el comercio como clave, con extensión `.pdf`. [SignedUrlS3Dao.java · 60-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L60-L76)
