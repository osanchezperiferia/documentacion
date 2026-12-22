---
title: Confirmaciones
summary: Qué es la confirmación de un texto legal, el endpoint que la guarda y dónde queda.
---
# Confirmaciones

Qué es una confirmación para Terms Conditions Data Treatment, qué endpoint la guarda y dónde queda.

## Qué es

Una confirmación es la constancia de que un comercio aceptó una versión de un texto legal. Se identifica por el comercio y el texto: `commerceId` y `termsId`. Guarda además el número de versión, la fecha y una huella firmada, con los datos del usuario y del navegador desde el que aceptó. [ConfirmationTermsDynamoEntity.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ConfirmationTermsDynamoEntity.java#L30-L38)

Hay una sola confirmación por comercio y texto. Si el comercio acepta una versión nueva, reemplaza la anterior: el servicio no guarda historial. [ConfirmationTermsDynamoEntity.java · 30-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ConfirmationTermsDynamoEntity.java#L30-L32), [TermsConditionsPersistenceImpl.java · 81-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L81-L90)

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/confirmation` | Guarda que el comercio del usuario aceptó una o varias versiones | [Guardar confirmación](guardar-confirmacion.md) |

Ningún endpoint consulta ni borra confirmaciones.

## Dónde se guarda

Cada confirmación es una fila de una tabla de DynamoDB. Ficha en el diccionario de datos: [Tabla de confirmaciones](../../arquitectura/datos.md#tabla-de-confirmaciones).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de confirmaciones | Tabla de DynamoDB `dale-terms_conditions_confirmation`. El nombre está fijo en el código | [ConfirmationTermsDynamoEntity.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ConfirmationTermsDynamoEntity.java#L25) |
| Clave | `commerceId` como partición y `termsId` como ordenamiento | [ConfirmationTermsDynamoEntity.java · 30-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ConfirmationTermsDynamoEntity.java#L30-L32) |
