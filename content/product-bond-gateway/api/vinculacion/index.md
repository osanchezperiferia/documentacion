---
title: Vinculación al modelo Gateway
summary: Qué es una solicitud de vinculación al modelo Gateway, el endpoint que la recibe y dónde se guarda.
---
# Vinculación al modelo Gateway

Qué es la solicitud de vinculación para Product Bond Gateway, qué endpoint la recibe y dónde queda guardada.

## Qué es

Una solicitud de vinculación es el formulario con el que un comercio pide un producto del modelo Gateway de la pasarela: el producto, el banco, los medios de pago, la actividad económica y las ventas. Si la empresa es persona jurídica, lleva también su NIT. Puede traer un contacto adicional. El comercio sale del token del usuario, no del body.

Cada comercio puede guardar una sola solicitud: la segunda responde `4105`. Ningún endpoint consulta, cambia ni borra solicitudes. [ProductBondGatewayPersistenceImpl.java · 82-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/ProductBondGatewayPersistenceImpl.java#L82-L95)

## Endpoints

El controlador está en `/bond`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/bond` | Valida y guarda la solicitud, y después pide el producto, envía los correos y deja la analítica | [Solicitar vinculación](solicitar-vinculacion.md) |

## Dónde se guarda

La solicitud es una fila de una tabla de DynamoDB, y el contacto adicional, una fila de otra. Fichas en el diccionario de datos: [Tabla de solicitudes](../../arquitectura/datos.md#tabla-de-solicitudes) y [Tabla de contactos](../../arquitectura/datos.md#tabla-de-contactos).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de solicitudes | `dale-product_bond_gateway`, con una fila por comercio | [ProductBondGatewayDynamoEntity.java · 26-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ProductBondGatewayDynamoEntity.java#L26-L31) |
| Tabla de contactos | `dale-product_bond_gateway_contact`, con el contacto por comercio y documento | [ProductBondGatewayContactDynamoEntity.java · 26-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ProductBondGatewayContactDynamoEntity.java#L26-L33) |
| Clave | `commerceId`, el comercio del token. En la tabla de contactos, con `documentNumber` como clave de ordenamiento | [ProductBondGatewayDynamoEntity.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ProductBondGatewayDynamoEntity.java#L31), [ProductBondGatewayContactDynamoEntity.java · 31-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ProductBondGatewayContactDynamoEntity.java#L31-L33) |
| Condición de escritura | Solo escribe si no existe la fila: no sobrescribe una solicitud anterior | [ProductBondGatewayPersistenceImpl.java · 82-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-bond-gateway/blob/1c3b95feae3138fe5694f430bc6f45ee06424245/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/ProductBondGatewayPersistenceImpl.java#L82-L95) |
