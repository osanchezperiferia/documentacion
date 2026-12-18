---
title: Cliente
summary: Los dos endpoints que consultan a DALE datos del cliente: un usuario por su celular y si el usuario de idtoken ya tiene producto.
---
# Cliente

Qué consultan a DALE los endpoints de cliente de Deposit Management y de dónde salen sus datos. Los dos son del controlador `CustomerController`, con la ruta base `/customer`. Ninguno guarda nada. [CustomerController.java · 37-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L37-L39)

## Qué es

Consultar un usuario es pedir a DALE el nombre, la cuenta y la fecha de expedición del documento de la persona que tiene un celular. El celular llega en una cabecera de la petición, y la consulta no usa la caché del usuario. [UserInfoHandler.java · 31-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/UserInfoHandler.java#L31-L38)

Validar la existencia es preguntar a DALE si el usuario del portal ya tiene producto. El servicio arma la pregunta con el documento, el celular y el correo de la caché del usuario de `idtoken`. [IfRegisteredService.java · 50-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L50-L81)

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/customer/user-info` | Pide a DALE los datos del usuario que tiene el celular de la cabecera `Mobile` | [Consultar usuario](consultar-usuario.md) |
| POST | `/customer/existence` | Pregunta a DALE si el usuario de `idtoken` ya tiene producto | [Validar existencia](validar-existencia.md) |

## Dónde se guarda

Estos endpoints no guardan nada. [Validar existencia](validar-existencia.md) lee el usuario en Redis con la librería interna, y la librería del token lee y guarda el token de DALE en DynamoDB. Ver [Datos](../../arquitectura/datos.md).

Fichas en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario) y [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
