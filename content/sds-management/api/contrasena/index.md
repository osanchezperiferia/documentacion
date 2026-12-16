---
title: Contraseña
summary: Qué es el cambio de contraseña en SDS y el endpoint que lo hace.
---
# Contraseña

Qué es el cambio de contraseña para SDS Management y qué endpoint lo hace.

## Qué es

Cambiar la contraseña es pedirle a SDS que reemplace la contraseña actual de un usuario por una nueva. Se envían las dos, cifradas, y SDS decide si la actual es correcta. SDS Management no guarda nada. El mismo cambio llega también por una cola: ver [Cambio de contraseña por cola](../../procesos/cambio-contrasena.md). [UserChangePassSDSService.java · 27-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserChangePassSDSService.java#L27-L31)

## Endpoints

El controlador de contraseña tiene un solo endpoint, bajo `/v1/sds-management/pass`. [PassController.java · 14-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/PassController.java#L14-L19)

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/sds-management/pass/change` | Cambia en SDS la contraseña actual del usuario por la nueva | [Cambiar contraseña](cambiar.md) |
