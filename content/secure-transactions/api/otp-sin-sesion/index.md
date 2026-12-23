---
title: OTP sin sesión
summary: Los endpoints que generan y validan un código OTP con los datos del cliente en el body, sin usuario en sesión, y dónde guardan los intentos.
---
# OTP sin sesión

Qué es el OTP sin sesión para Secure Transactions, qué endpoints lo gestionan y dónde quedan los intentos. Los endpoints son del controlador `OtpController` y no piden cabeceras. [OtpController.java · 20-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/OtpController.java#L20-L27)

## Qué es

Es la misma protección de [OTP con sesión](../otp-con-sesion/index.md), pero para un cliente que no ha entrado al portal. Quien llama envía en el body el documento, la IP y el banco del cliente. El servicio no lee la caché del usuario.

Los intentos se cuentan por cliente. Su identificador es un SHA-256 de una sal, el tipo de documento en minúsculas y el número. La sal es el valor de `cipher.sha.salt` y va antes del dato. Ver [Seguridad y cifrado](../../configuracion/propiedades.md#seguridad-y-cifrado). [GenerateLegalOtpHandler.java · 33-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateLegalOtpHandler.java#L33-L34), [ValidateLegalOtpHandler.java · 37-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L37-L38), [RetriesOtpHandler.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/RetriesOtpHandler.java#L29-L30)

A diferencia de los endpoints con sesión, estos no revisan que los campos lleguen ni que sus valores sean conocidos. Sin `documentType` los tres responden HTTP 500; sin `bankId`, los dos que llaman a ATH.

## Endpoints

Los tres están bajo `/transaction`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/transaction/generate/otp` | Pide a ATH un código para el cliente | [Generar OTP con datos del cliente](generar-otp.md) |
| POST | `/transaction/validate/otp` | Pregunta a ATH si el código es correcto y cuenta los fallos | [Validar OTP con datos del cliente](validar-otp.md) |
| POST | `/transaction/retries` | Dice cuántos intentos fallidos lleva el cliente y si está bloqueado | [Consultar intentos del cliente](consultar-intentos.md) |

## Dónde se guarda

El servicio no guarda el código ni los datos de la transacción: quien llama debe conservar el `transactionId`. Lo único propio que guarda son los intentos.

| Elemento | Qué es | Evidencia |
|---|---|---|
| Intentos fallidos | Fila de la [tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos), por cliente y tipo de transacción. La escribe Validar OTP | [ValidateLegalOtpHandler.java · 36-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateLegalOtpHandler.java#L36-L46) |
| Token de acceso a ATH | Fila de la [tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). La maneja la librería `dale-pasarela-commons` | [AthTokenManager.java · 26-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/lib/token/AthTokenManager.java#L26-L37) |
