---
title: Cuenta seleccionada
summary: Qué es la cuenta seleccionada de un comercio, los 5 endpoints que la gestionan y dónde se guarda.
---
# Cuenta seleccionada

Qué es la cuenta seleccionada para Account Selection, qué endpoints la gestionan y dónde queda guardada.

## Qué es

La cuenta seleccionada es la cuenta bancaria en la que un comercio recibe el dinero de un producto. Se identifica por el comercio, el sitio y el medio de pago; el producto va como un dato más de la fila. Lleva el banco, el tipo y el número de la cuenta, y un estado.

Nace en estado `Pendiente` con [Guardar cuenta](guardar-cuenta.md) y pasa a `Asociada` con [Asociar cuenta](asociar-cuenta.md). Ningún endpoint la borra ni la devuelve a `Pendiente`, salvo volver a guardarla. [AccountProduct.java · 45-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L45-L46), [AccountProduct.java · 93-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L93-L99)

Las cuentas de DALE no llegan en un token: llegan con el texto `DALE` en lugar del token y el número en el body. El servicio les pone banco `DALE` y tipo `SDA`. [AccountMapper.java · 39-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/mapper/AccountMapper.java#L39-L43), [AccountDaleConstansEnum.java · 9-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/constant/AccountDaleConstansEnum.java#L9-L11)

## Endpoints

Los cinco están bajo `/account`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/account` | Guarda la cuenta del comercio de la sesión en estado `Pendiente` | [Guardar cuenta](guardar-cuenta.md) |
| PUT | `/account` | Pasa la cuenta guardada a estado `Asociada` y actualiza su número | [Asociar cuenta](asociar-cuenta.md) |
| GET | `/account` | Devuelve la cuenta del comercio de la sesión para un sitio, un medio de pago y un producto, dentro de un token | [Consultar cuenta](consultar-cuenta.md) |
| GET | `/account/commerce` | Devuelve en claro la cuenta del QR del comercio de la cabecera `id` | [Consultar cuenta del QR](consultar-cuenta-qr.md) |
| GET | `/account/commerce/accounts` | Devuelve la cuenta del QR del comercio de la cabecera `id`, como lista de tokens | [Listar cuentas del QR](listar-cuentas-qr.md) |

## Dónde se guarda

Cada cuenta es una fila de una tabla de DynamoDB. Los cinco endpoints solo leen y escriben esa tabla. Ficha en el diccionario de datos: [Tabla de cuentas](../../arquitectura/datos.md#tabla-de-cuentas).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de cuentas | Tabla de DynamoDB `dale-account_product_collect`, con una fila por comercio, sitio y medio de pago | [AccountProductCollectDynamoEntity.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/AccountProductCollectDynamoEntity.java#L26) |
| Clave | `commerceId` y `siteIdpaymentMethod` = `<site o NULL>#<paymentMethod o NULL>` | [AccountProductCollectDynamoEntity.java · 31-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/AccountProductCollectDynamoEntity.java#L31-L33), [AccountIntegrationImpl.java · 210-220](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L210-L220) |
| Número de cuenta | Se guarda cifrado con la llave de KMS de `aws.params.keyArn` | [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81) |
