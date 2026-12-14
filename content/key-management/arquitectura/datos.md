---
title: Datos
summary: Todo lo que Key Management guarda o lee en DynamoDB, y qué endpoints lo escriben o lo leen.
---
# Datos

Esta página reúne la información que Key Management guarda y consulta: quién aceptó los términos de la llave, el último aviso de llave de cada persona y los registros de trazabilidad. Sirve para saber dónde queda cada dato y qué parte del servicio lo cambia o lo lee.

Todo lo que Key Management guarda o lee: sus tres tablas de DynamoDB, con los endpoints que escriben y leen cada una. Las claves, los índices y los atributos están en la sección enlazada en Detalle. No usa Redis.

| Almacén | Tipo | Qué guarda | Escriben | Leen | Detalle |
|---|---|---|---|---|---|
| Tabla de términos | DynamoDB | Una fila por persona que aceptó, identificada por un hash de su documento | [Guardar aceptación de términos](../api/terminos/guardar.md) | [Guardar aceptación de términos](../api/terminos/guardar.md), [Consultar aceptación de términos](../api/terminos/consultar.md) | [Dónde se guarda](../api/terminos/index.md#dónde-se-guarda) |
| Tabla de notificaciones | DynamoDB | El último aviso de llave de cada persona: la llave, su estado y si el aviso funcionó | [Notificar llave](../api/sugerencias/notificar.md) | [Consultar notificaciones fallidas](../api/sugerencias/consultar-notificaciones-fallidas.md) | [Dónde se guarda](../api/sugerencias/index.md#dónde-se-guarda) |
| Tabla de trazabilidad | DynamoDB | Una fila por llamada, con usuario, banco y nombre | [Guardar trazabilidad](../api/trazabilidad/guardar.md) | Ninguno | [Dónde se guarda](../api/trazabilidad/index.md#dónde-se-guarda) |

Las tres tablas toman su nombre de propiedades de Parameter Store: `key.terms.table-name`, `key.notif.table-name` y `key.traceability.table-name`. [KeyParameters.java · 37-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L37-L44)

El cliente de DynamoDB usa la región de `aws.dynamodb.region`. [DynamodbConfiguration.java · 18-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/aws/dynamo/DynamodbConfiguration.java#L18-L32)
