---
title: OTP con sesión
summary: Los endpoints que protegen una transacción de un usuario en sesión con un código OTP o un reto, y dónde guardan sus datos.
---
# OTP con sesión

Qué es el OTP con sesión para Secure Transactions, qué endpoints lo gestionan y dónde quedan sus datos. Los endpoints son del controlador `SecureTransactionController`. [SecureTransactionController.java · 48-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/SecureTransactionController.java#L48-L56)

## Qué es

Es la protección de una transacción de un usuario que ya entró al portal. El servicio lo identifica por su token `idtoken` y toma de una caché su documento, su IP, su teléfono y su comercio. Con esos datos pide a ATH un código de un solo uso y después le pregunta si el código escrito es correcto.

El recorrido tiene tres pasos: generar el código, pedir un reto si hace falta y autorizar. Los une el `transactionId` que devuelve el primero. Los intentos fallidos se cuentan por comercio.

El único tipo de transacción que aceptan generar y autorizar es `TransactionAccountAssociation`. [OtpGeneration.java · 55-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/otp/OtpGeneration.java#L55-L60), [OtpAuthorize.java · 30-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/data/authorize/OtpAuthorize.java#L30-L34)

## Endpoints

Los cuatro están bajo `/transaction`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/transaction/risk` | Pide a ATH un código para el usuario y guarda los datos de la transacción | [Generar OTP](generar-otp.md) |
| POST | `/transaction/authorize` | Pregunta a ATH si el código es correcto y cuenta los fallos | [Autorizar OTP](autorizar-otp.md) |
| POST | `/transaction/challenge` | Pide a ATH un reto para una transacción ya generada | [Generar reto](generar-reto.md) |
| GET | `/transaction/authorize-retries` | Dice cuántos intentos fallidos lleva el comercio y si está bloqueado | [Consultar intentos](consultar-intentos.md) |

## Dónde se guarda

El servicio no guarda el código OTP. Usa tres almacenes, siempre a través de las librerías internas.

| Elemento | Qué es | Evidencia |
|---|---|---|
| Datos de la transacción | Fila de la [tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). La crea Generar OTP; la leen Autorizar OTP y Generar reto | [RiskFactory.java · 21-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/factory/RiskFactory.java#L21-L36), [AuthorizeOtpHandler.java · 55-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/AuthorizeOtpHandler.java#L55-L57), [GenerateChallengeHandler.java · 75-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/application/handler/GenerateChallengeHandler.java#L75-L77) |
| Intentos fallidos | Fila de la [tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos), por comercio y tipo de transacción. La escribe Autorizar OTP | [AuthorizeOtpService.java · 78-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/AuthorizeOtpService.java#L78-L81), [GetAuthorizeRetriesService.java · 27-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/domain/service/GetAuthorizeRetriesService.java#L27-L35) |
| Usuario | Llave de Redis que el servicio solo lee. Ver [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario) | [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-backend-secure-transactions/blob/74a3eecd3168f3560e833d644222e701bc72cf28/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31) |
