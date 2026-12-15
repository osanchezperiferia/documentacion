---
title: Datos
summary: Qué guarda QR Management MSC y qué datos consulta durante la generación de un QR.
---
# Datos

Esta página reúne los datos que el servicio guarda y consulta. Permite saber dónde queda el avance de una generación y qué información necesita el proceso antes de generar el QR.

| Almacén | Tipo | Qué guarda | Escriben | Leen | Detalle |
|---|---|---|---|---|---|
| `dale-portal_generations_qr` | DynamoDB | Una fila por avance, con identificador, comercio, estado, fecha, descripción y banco | [Generación de QR](../procesos/generacion-qr.md) y los endpoints de URL de tarjeta | [Consultar estado](../api/generacion-qr/consultar-estado.md) | [Proceso de generación](../procesos/generacion-qr.md#dónde-se-guarda-el-estado) |
| Perfil de comercio | Redis | Perfil serializado del comercio, usado para leer el tipo de carga, documento, asesor y banco | — | [Generación de QR](../procesos/generacion-qr.md) | [Proceso de generación](../procesos/generacion-qr.md#entrada) |
| Objetos de tarjeta de exhibición | S3 | Objetos PDF identificados por el id del comercio | El servicio no carga el objeto | [URL de carga](../api/tarjeta-exhibicion/crear-url-de-carga.md) y [URL de consulta](../api/tarjeta-exhibicion/crear-url-de-consulta.md) generan URL | [Tarjeta de exhibición](../api/tarjeta-exhibicion/index.md) |
| Objetos de comprobante de reversión | S3 | Objetos PDF identificados por el id del comercio | El servicio no carga el objeto | [URL de carga](../api/comprobantes-reversion/crear-url-de-carga.md) y [URL de consulta](../api/comprobantes-reversion/crear-url-de-consulta.md) generan URL | [Comprobantes de reversión](../api/comprobantes-reversion/index.md) |

La tabla tiene clave de partición `id`. Su índice `generate-index` usa `idCommerce` como partición y `updateDate` como orden. [QrTraceGenerationDynamodbTable.java · 27-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L27-L65)
