---
title: Registro
summary: Qué es el registro de un usuario en SDS y el endpoint que lo hace.
---
# Registro

Qué es el registro de un usuario para SDS Management y qué endpoint lo hace.

## Qué es

Registrar es dejar a un usuario en SDS con una contraseña. Primero se consulta si el usuario ya existe: si no existe, se crea con su nombre y su contraseña; si ya existe, solo se le asigna la contraseña nueva. SDS Management no guarda nada. El mismo registro llega también por una cola: ver [Registro de usuario por cola](../../procesos/registro-usuario.md). [UserSDSService.java · 30-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L30-L51)

## Endpoints

El controlador de registro tiene un solo endpoint, en `/v1/sds-management/register`. [RegisterController.java · 14-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/entry/point/controller/RegisterController.java#L14-L20)

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/sds-management/register` | Registra al usuario en SDS o, si ya existe, le asigna la contraseña | [Registrar usuario](registrar.md) |
