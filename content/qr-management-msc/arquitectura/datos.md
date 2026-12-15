---
title: Datos
summary: Todo lo que QR Management MSC guarda o lee en DynamoDB, Redis y S3, y qué endpoints y procesos lo escriben o lo leen.
---
# Datos

Esta página reúne la información que QR Management MSC guarda y consulta: el avance de cada generación del QR, el perfil del comercio que tiene a mano y los dos documentos PDF del comercio. Sirve para saber dónde queda cada dato y qué parte del servicio lo cambia o lo lee.

Todo lo que QR Management MSC guarda o lee: una tabla de DynamoDB, un uso de Redis y dos buckets de S3, con los endpoints y procesos que escriben y leen cada uno. Las claves, los índices y los atributos están en la sección enlazada en Detalle.

| Almacén | Tipo | Qué guarda | Escriben | Leen | Detalle |
|---|---|---|---|---|---|
| Tabla de trazas | DynamoDB | Una fila por paso de la generación del QR y una por cada URL de tarjeta de exhibición | [Generación de QR](../procesos/generacion-qr.md), [Crear URL de carga](../api/tarjeta-exhibicion/crear-url-de-carga.md), [Crear URL de consulta](../api/tarjeta-exhibicion/crear-url-de-consulta.md) | [Consultar estado](../api/generacion-qr/consultar-estado.md) | [Dónde se guarda el estado](../procesos/generacion-qr.md#dónde-se-guarda-el-estado) |
| Caché de comercios | Redis | El perfil del comercio, que el servicio busca por su `idCommerce` | Ninguno: el servicio no la escribe | [Generación de QR](../procesos/generacion-qr.md) | [Lectura del perfil del comercio en Redis](../procesos/generacion-qr.md#lectura-del-perfil-del-comercio-en-redis) |
| Bucket de tarjetas de exhibición | S3 | Un PDF por comercio, `<custom:commerce>.pdf` | Quien llama, con la URL de [Crear URL de carga](../api/tarjeta-exhibicion/crear-url-de-carga.md) | Quien llama, con la URL de [Crear URL de consulta](../api/tarjeta-exhibicion/crear-url-de-consulta.md) | [Dónde se guarda](../api/tarjeta-exhibicion/index.md#dónde-se-guarda) |
| Bucket de comprobantes de reversión | S3 | Un PDF por comercio, `<custom:commerce>.pdf` | Quien llama, con la URL de [Crear URL de carga](../api/comprobantes-reversion/crear-url-de-carga.md) | Quien llama, con la URL de [Crear URL de consulta](../api/comprobantes-reversion/crear-url-de-consulta.md) | [Dónde se guarda](../api/comprobantes-reversion/index.md#dónde-se-guarda) |

La caché solo se lee: el código la consulta con `get` y nunca escribe en ella. Abre una conexión de Jedis en cada consulta, con `aws.redis.primary-endpoint` y `aws.redis.port`. [CommerceProfileRedisDao.java · 40-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L40-L56), [RedisParameter.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L25)

La tabla tiene su nombre fijo en el código, en la constante `TABLE_NAME`. Los buckets salen de `aws.s3.bucket` y `aws.s3.bucket.receipts.revtx`. [QrTraceGenerationDynamodbTable.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L27), [QrPutTentCardService.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrPutTentCardService.java#L25-L26), [PutReceiptsRevService.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/PutReceiptsRevService.java#L24-L25)

El código tiene una segunda lectura de Redis, la del perfil del usuario, pero ningún endpoint ni proceso la usa. [UserProfileCacheService.java · 20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/UserProfileCacheService.java#L20)
