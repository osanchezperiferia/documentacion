---
title: Validación pública
summary: Qué es la validación de una cuenta con los datos del cliente en el body, el endpoint que la hace y de dónde salen sus datos.
---
# Validación pública

Qué es la validación pública para Account Validation, qué endpoint la hace y de dónde salen sus datos. El endpoint es del controlador `AccountValidateController` y no pide `idtoken`. [AccountValidateController.java · 16-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L16-L28)

## Qué es

Es la misma validación de [Validación de cuenta](../validacion-cuenta/index.md), pero sin usuario en sesión. Quien llama envía en el body la cuenta y los datos del cliente: documento, IP, navegador, sesión e identificador de la petición. El servicio no lee Redis. [PublicAccountService.java · 32-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L32-L51)

El comercio al que se cuentan los intentos no llega en el body: el servicio lo calcula con un SHA-256 del tipo de documento, en minúsculas, seguido del número. Así, los intentos son por cliente y producto. [AccountValidateHandler.java · 20-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/AccountValidateHandler.java#L20-L29)

A diferencia de la validación con `idtoken`, el servicio no revisa que el banco, el tipo de cuenta ni el producto sean valores conocidos. Ver [Validar cuenta con datos del cliente](validar-cuenta-banco.md#entrada).

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/account/validate-bank` | Valida una cuenta en CSC o en DALE con los datos del cliente del body y responde un token con la cuenta | [Validar cuenta con datos del cliente](validar-cuenta-banco.md) |

## Dónde se guarda

El servicio no guarda las cuentas que valida. Guarda los intentos fallidos en DynamoDB, por la librería `dale-pasarela-commons`. Ver [Datos](../../arquitectura/datos.md).

Fichas en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos) y [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). Los certificados están en [Integraciones](../../arquitectura/integraciones.md#certificados).
