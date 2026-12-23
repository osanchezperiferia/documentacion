---
title: OTP privado
summary: Los endpoints de la ruta privada que generan y validan un código OTP, y dónde guardan los intentos y los bloqueos.
---
# OTP privado

Qué es el OTP privado para OTP Management, qué endpoints lo gestionan y dónde quedan los intentos. Los endpoints son del controlador `OtpDaleController`. [OtpDaleController.java · 29-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDaleController.java#L29-L52)

## Qué es

Es la comprobación de identidad con un código de un solo uso. Quien llama envía el documento y el contacto de la persona, y el servicio pide a ATH el código. Al validar, envía el código que escribió la persona.

Al generar, la respuesta trae un `rqId`. Es el identificador del código en ATH, y hace falta para validarlo. El servicio no lo guarda: quien llama debe conservarlo.

A diferencia del [OTP público](../otp-publico/index.md), esta ruta no pide `clientid` y sí devuelve el `rqId`. El resto del trabajo es el mismo, porque los dos usan los mismos handlers. [OtpDaleController.java · 89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDaleController.java#L89), [OtpDalePublicController.java · 95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L95)

## Endpoints

Los dos están bajo `/v1/otp-dale-management`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/otp-dale-management` | Pide a ATH un código para la persona | [Generar OTP](generar-otp.md) |
| POST | `/v1/otp-dale-management/validate` | Pregunta a ATH si el código es correcto y cuenta los fallos | [Validar OTP](validar-otp.md) |

## Dónde se guarda

El servicio no guarda el código. Guarda los conteos y los bloqueos de cada persona, que son los mismos para las dos rutas.

| Elemento | Qué es | Evidencia |
|---|---|---|
| Códigos pedidos | Fila de la [tabla de generaciones](../../arquitectura/datos.md#tabla-de-generaciones), una por persona | [OtpCreateDynamodbRepository.java · 91-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L91-L113) |
| Códigos equivocados y bloqueos | Fila de la [tabla de fallos](../../arquitectura/datos.md#tabla-de-fallos), una por persona | [OtpDaleValidateDynamodbRepository.java · 33-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpDaleValidateDynamodbRepository.java#L33-L40) |
| Registro del código pedido | Fila de la [tabla de registro de OTP](../../arquitectura/datos.md#tabla-de-registro-de-otp), una por persona, celular y proceso | [OtpValidationTempDynamodbRepository.java · 33-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpValidationTempDynamodbRepository.java#L33-L54) |
| Token de acceso a ATH | Fila de la [tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles). La maneja la librería `dale-pasarela-commons` | [AthTokenManager.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/lib/token/AthTokenManager.java#L19-L31) |
