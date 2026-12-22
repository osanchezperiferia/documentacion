---
title: Validación de cuenta
summary: Qué es la validación de una cuenta con el usuario de idtoken, los endpoints que la hacen y de dónde salen sus datos.
---
# Validación de cuenta

Qué es la validación de cuenta para Account Validation, qué endpoints la hacen y de dónde salen sus datos. Los dos endpoints son del controlador `ValidateAccountController` y piden la cabecera `idtoken`. [ValidateAccountController.java · 45-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L45-L50)

## Qué es

Validar una cuenta es confirmar que existe en su banco y que pertenece al usuario. Para los bancos `BBOG`, `BOCC`, `BAVV` y `BPOP`, el servicio pide a CSC las cuentas del documento del usuario y busca la cuenta con el mismo número y tipo. Para `dale`, pide a DALE el usuario de ese número y comprueba que el número coincida. [ValidateAccountService.java · 56-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L56-L58), [BankType.java · 11-16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/enums/BankType.java#L11-L16)

Si la cuenta existe, el servicio responde un token JWT firmado con el número, el banco y el tipo de la cuenta. Si no, suma un intento fallido para el comercio y el producto; al llegar al límite, el comercio queda bloqueado en ese producto. [ResponseTokenService.java · 30-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ResponseTokenService.java#L30-L39), [ValidationRulesService.java · 31-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L31-L37)

El producto dice para qué se valida la cuenta. Los valores válidos son `QR`, `Link`, `PasarelaWebCheckout`, `PasarelaAPI`, `MicrositioAbierto` y `MicrositioCerrado`, con esas mayúsculas. [Product.java · 11-17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/enums/Product.java#L11-L17)

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/account/validate` | Valida una cuenta en CSC o en DALE con los datos del usuario de `idtoken` y responde un token con la cuenta | [Validar cuenta](validar-cuenta.md) |
| GET | `/account/validate-retries` | Dice cuántos intentos fallidos lleva el comercio del token en un producto y si está bloqueado | [Consultar intentos](consultar-intentos.md) |

## Dónde se guarda

El servicio no guarda las cuentas que valida. Guarda los intentos fallidos en DynamoDB y lee el usuario en Redis, los dos por librerías internas. Ver [Datos](../../arquitectura/datos.md).

Fichas en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos), [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario) y [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). Los certificados están en [Integraciones](../../arquitectura/integraciones.md#certificados).
