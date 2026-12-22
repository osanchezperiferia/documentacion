---
title: Registro de usuarios
summary: Registrar administradores y usuarios del portal, cambiar su estado, eliminarlos y consultar su perfil.
---
# Registro de usuarios

## Qué es

Estos ocho endpoints manejan el perfil de los usuarios del portal. Dos registran personas: el administrador de un comercio y los demás usuarios. Otros dos cambian el estado de un usuario o lo eliminan. Los cuatro restantes consultan datos del perfil.

Al registrar, el servicio crea a la persona en SDS y en Cognito y guarda su perfil. Los dos registros comparten los mismos pasos y solo cambian en cómo arman el perfil. Si algo falla a mitad de camino, lo creado antes no se deshace. [UnifiedSignUpOrchestrator.java · 35-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UnifiedSignUpOrchestrator.java#L35-L63)

Cambiar el estado o eliminar solo toca el perfil en la tabla: no avisa a SDS ni a Cognito. [UpdateStateHandler.java · 20-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UpdateStateHandler.java#L20-L25), [DeleteUserHandler.java · 20-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/DeleteUserHandler.java#L20-L25)

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/signup/admin` | Registra al administrador de un comercio y el comercio | [Registrar administrador](registrar-administrador.md) |
| POST | `/signup/users` | Registra a un usuario en el comercio de quien lo crea | [Registrar usuario](registrar-usuario.md) |
| POST | `/signup/update/state` | Cambia el estado de un usuario | [Cambiar estado](cambiar-estado.md) |
| POST | `/signup/delete/user` | Elimina el perfil de un usuario | [Eliminar usuario](eliminar-usuario.md) |
| GET | `/signup/query/commerceid/alias` | Da el comercio de un usuario | [Consultar comercio de un usuario](consultar-comercio.md) |
| GET | `/signup/query/identification` | Da el documento de un usuario, cifrado | [Consultar identificación](consultar-identificacion.md) |
| GET | `/signup/query/index` | Lista los usuarios de una sucursal o ciudad de un comercio | [Listar usuarios de una sucursal](listar-por-sucursal.md) |
| GET | `/signup/query/commerceid` | Lista todos los usuarios de un comercio | [Listar usuarios de un comercio](listar-por-comercio.md) |

## Dónde se guarda

En una tabla de DynamoDB, con una fila por usuario. Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
