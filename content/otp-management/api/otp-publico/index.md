---
title: OTP público
summary: Los endpoints de la ruta pública que generan y validan un código OTP con un identificador de cliente cifrado, y dónde guardan los intentos.
---
# OTP público

Qué es el OTP público para OTP Management, qué endpoints lo gestionan y dónde quedan los intentos. Los endpoints son del controlador `OtpDalePublicController`. [OtpDalePublicController.java · 28-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L28-L51)

## Qué es

Es la misma comprobación de [OTP privado](../otp-privado/index.md), con dos diferencias:

- **Pide un identificador de cliente.** Llega cifrado en la cabecera `clientid`. Si no es el que tiene configurado el servicio, responde `14`. [OtpDaleCreateHandler.java · 100-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L100-L109)
- **Al generar no devuelve nada.** La respuesta llega vacía, también cuando ATH no genera el código. [OtpDalePublicController.java · 68-96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L68-L96)

> **Advertencia.** Validar en esta ruta exige la cabecera `rqId`, pero generar en esta ruta no la devuelve. El servicio no ofrece otra forma de consultarla. Ver [Inconsistencias](../../configuracion/inconsistencias.md#respuestas-de-la-api).

## Endpoints

Los dos están bajo `/v1/public/otp-dale-management`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/public/otp-dale-management` | Pide a ATH un código para la persona | [Generar OTP público](generar-otp.md) |
| POST | `/v1/public/otp-dale-management/validate` | Pregunta a ATH si el código es correcto y cuenta los fallos | [Validar OTP público](validar-otp.md) |

## Dónde se guarda

En los mismos almacenes de la ruta privada. Los conteos y los bloqueos son por persona, no por ruta: un bloqueo ganado en una vale en la otra. [OtpDaleCreateHandler.java · 64-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L64-L66), [OtpDaleValidateHandler.java · 55-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L55-L58)

| Elemento | Qué es | Evidencia |
|---|---|---|
| Códigos pedidos | Fila de la [tabla de generaciones](../../arquitectura/datos.md#tabla-de-generaciones), una por persona | [OtpCreateDynamodbRepository.java · 91-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L91-L113) |
| Códigos equivocados y bloqueos | Fila de la [tabla de fallos](../../arquitectura/datos.md#tabla-de-fallos), una por persona | [OtpDaleValidateDynamodbRepository.java · 33-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpDaleValidateDynamodbRepository.java#L33-L40) |
| Registro del código pedido | Fila de la [tabla de registro de OTP](../../arquitectura/datos.md#tabla-de-registro-de-otp), una por persona, celular y proceso | [OtpValidationTempDynamodbRepository.java · 33-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpValidationTempDynamodbRepository.java#L33-L54) |
| Token de acceso a ATH | Fila de la [tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). La maneja la librería `dale-pasarela-commons` | [AthTokenManager.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L19-L31) |
