---
title: Eliminar usuario
summary: Elimina de la tabla el perfil de un usuario del portal, buscado por su alias.
---
# Eliminar usuario

Elimina el perfil de un usuario del portal. Busca al usuario por su alias y borra su fila de la tabla, sin guardar copia. Solo borra el perfil: no lo elimina de SDS ni de Cognito.

`POST /signup/delete/user`

## Entrada

### Body

Ningún campo tiene validación. [SignUpRequestDto.java · 9-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/request/SignUpRequestDto.java#L9-L43)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `aliasRequest` | Texto | Sí. Sin él, `code` es `400` | Alias del usuario, sin cifrar |

El mismo modelo acepta los campos de los registros, que este endpoint no usa.

**Entrada · lo que recibe**

```json
{
  "aliasRequest": "aperez0000"
}
```

## Salida

Siempre responde HTTP 200, salvo los errores de Micronaut. El resultado va en `code`. Ver [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | El perfil se eliminó. `message`: `Delete Success` |
| 200 | `"400"` | Ningún usuario tiene ese alias. `message`: `Delete FailedNo user was found to delete with the alias: <alias>` |
| 200 | `"400"` | Falló la tabla. `message`: `Delete FailedError deleting the profile from the database` |
| 200 | `"400"` | Falta `aliasRequest`. `message`: `Delete Failed` y el mensaje del error del AWS SDK |
| 400 | — | La petición no trae body o el JSON está mal formado. JSON de Micronaut |

[DeleteUserHandler.java · 20-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/DeleteUserHandler.java#L20-L41), [UserProfileDynamoRepository.java · 87-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L87-L88), [UserProfileDynamoRepository.java · 102-107](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L102-L107)

El texto `Delete Failed` y el motivo van pegados, sin espacio. [DeleteUserHandler.java · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/DeleteUserHandler.java#L29), [DeleteUserHandler.java · 33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/DeleteUserHandler.java#L33)

| Campo | Tipo | Qué es |
|---|---|---|
| `code` | Texto | Resultado de la operación |
| `message` | Texto | Descripción del resultado |

[SignUpResponseDto.java · 8-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/SignUpResponseDto.java#L8-L11)

### Ejemplos

**Salida · lo que responde** cuando termina bien:

```json
{
  "code": "200",
  "message": "Delete Success"
}
```

**Salida · lo que responde** cuando el alias no existe:

```json
{
  "code": "400",
  "message": "Delete FailedNo user was found to delete with the alias: aperez0000"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Eliminar usuario en la tabla de usuarios
  autonumber
  participant C as Cliente
  participant S as User Management
  participant T as Tabla de usuarios
  C->>S: POST con el alias
  S->>T: Busca al usuario por su alias
  T-->>S: Perfil, o nada
  alt No existe
    S-->>C: HTTP 200 con code 400
  else Existe
    S->>T: Borra la fila
    S-->>C: HTTP 200 con code 200
  end
```

**Paso a paso del diagrama**

1. El cliente envía el `POST` y el controlador llama al handler. [SignUpController.java · 56-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L56-L59)
2. Busca la fila por el alias en `alias-index`. [UserProfileDynamoRepository.java · 79-85](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L79-L85) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
3. Toma la primera fila que devuelve el índice. [UserProfileDynamoRepository.java · 79-85](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L79-L85)
4. Si no hay ninguna, responde `code` `400`. [UserProfileDynamoRepository.java · 87-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L87-L88), [DeleteUserHandler.java · 27-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/DeleteUserHandler.java#L27-L29)
5. Borra la fila con su `pk` y su `sk`. [UserProfileDynamoRepository.java · 91-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L91-L98) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
6. Responde `code` `200`. [DeleteUserHandler.java · 24-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/DeleteUserHandler.java#L24-L25)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de Eliminar usuario
  A["Llega la petición"] --> B{"¿Trae un JSON válido?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se pudo buscar el alias?"}
  C -->|No| E1["code 400 con el motivo"]
  C -->|Sí| D{"¿Existe el usuario?"}
  D -->|No| E2["code 400, alias no encontrado"]
  D -->|Sí| F{"¿La tabla aceptó el cambio?"}
  F -->|No| E1
  F -->|Sí| R200["code 200"]
```

El borrado es definitivo: el código no marca la fila como inactiva ni la copia. [UserProfileDynamoRepository.java · 93-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L93-L98)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST` y llama al handler | [SignUpController.java · 56-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L56-L59) |
| Handler | Llama al repositorio y convierte cualquier error en `code` `400` | [DeleteUserHandler.java · 15-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/DeleteUserHandler.java#L15-L41) |
| Repositorio | Busca la fila y la borra. Ver [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios) | [UserProfileDynamoRepository.java · 75-107](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L75-L107) |
| Respuesta | `code` y `message` | [SignUpResponseDto.java · 8-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/SignUpResponseDto.java#L8-L11) |
