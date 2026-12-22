---
title: Versiones
summary: Qué es la versión vigente de un texto legal, el endpoint que la consulta y dónde se guarda.
---
# Versiones

Qué es una versión para Terms Conditions Data Treatment, qué endpoint la consulta y dónde está guardada.

## Qué es

Una versión es un texto legal que el comercio debe aceptar, como los términos y condiciones. Tiene un identificador, un título, un resumen, la URL de su PDF y un número de versión. Los ejemplos del código usan el identificador `daleTC`. [Version.java · 25-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/model/termsversion/Version.java#L25-L48)

Hay una sola fila por identificador, así que la versión guardada es siempre la vigente. El servicio no guarda versiones anteriores ni tiene un endpoint para crear o cambiar una. [VersionTermDynamoEntity.java · 29-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/VersionTermDynamoEntity.java#L29-L37)

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/version/{id}` | Devuelve la versión vigente de un texto legal | [Consultar versión vigente](consultar-version.md) |

## Dónde se guarda

Cada texto legal es una fila de una tabla de DynamoDB. Ficha en el diccionario de datos: [Tabla de versiones](../../arquitectura/datos.md#tabla-de-versiones).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de versiones | Tabla de DynamoDB `dale-terms_conditions_versions`, con una fila por texto legal. El nombre está fijo en el código | [VersionTermDynamoEntity.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/VersionTermDynamoEntity.java#L24) |
| Clave | `id`, el identificador del texto. No tiene clave de ordenamiento | [VersionTermDynamoEntity.java · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/VersionTermDynamoEntity.java#L29) |
