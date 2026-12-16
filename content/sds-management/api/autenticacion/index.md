---
title: Autenticación
summary: Qué es la autenticación de un usuario en SDS y el endpoint que la hace.
---
# Autenticación

Qué es la autenticación de un usuario para SDS Management y qué endpoint la hace.

## Qué es

Autenticar es preguntarle a SDS si un usuario, identificado por su tipo y número de documento, tiene la contraseña que se envía. SDS Management no guarda nada: solo arma la llamada y traduce la respuesta de SDS a un resultado de éxito o fallo. [UserAuthSDSService.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserAuthSDSService.java#L29-L34)

## Endpoints

El controlador de autenticación tiene un solo endpoint, en `/v1/sds-management/auth`. [AuthorizationController.java · 30-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/AuthorizationController.java#L30-L36)

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/sds-management/auth` | Comprueba en SDS el usuario y su contraseña | [Autenticar usuario](autenticar.md) |
