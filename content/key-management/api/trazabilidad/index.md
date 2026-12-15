---
title: Trazabilidad
summary: Guardar un registro de quién hizo una operación.
---
# Trazabilidad

## Qué es

Este endpoint guarda un registro con el usuario, el banco y el nombre de quien hizo una operación. Cada llamada crea una fila nueva; ningún endpoint las lee.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/key/traceability/save` | Guarda un registro de trazabilidad | [Guardar trazabilidad](guardar.md) |

## Dónde se guarda

Ficha en el diccionario de datos: [Tabla de trazabilidad](../../arquitectura/datos.md#tabla-de-trazabilidad).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de trazabilidad | Tabla de DynamoDB con una fila por llamada. Su nombre sale de `key.traceability.table-name` | [KeyParameters.java · 43-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L43-L44) |
| Clave | `id`, un UUID que genera el servicio al guardar | [TraceabilityEntity.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/TraceabilityEntity.java#L26-L29) |
| Índice `username-index` | Clave: `userName`. Está declarado en la entidad, pero ningún código lo consulta | [TraceabilityEntity.java · 17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/TraceabilityEntity.java#L17), [TraceabilityEntity.java · 31-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/TraceabilityEntity.java#L31-L34) |
| Atributos | `bankId`, `firstName`, `lastName` y `date` | [TraceabilityEntity.java · 19-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/TraceabilityEntity.java#L19-L24) |
