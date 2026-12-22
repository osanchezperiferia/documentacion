---
title: Cambiar estado
summary: Cambia el estado de un usuario del portal, buscado por su alias.
---
# Cambiar estado

Cambia el estado que tiene un usuario del portal en su perfil. Busca al usuario por su alias y guarda el texto que llega. Solo cambia el perfil: no avisa a SDS ni a Cognito.

`POST /signup/update/state`

## Entrada

### Body

Ningún campo tiene validación. [SignUpRequestDto.java · 9-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/request/SignUpRequestDto.java#L9-L43)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `aliasRequest` | Texto | Sí. Sin él, `code` es `400` | Alias del usuario, sin cifrar |
| `status` | Texto | No. Si falta, el estado se borra del perfil | Estado nuevo. Se guarda tal como llega |

El mismo modelo acepta los campos de los registros, que este endpoint no usa.

**Entrada · lo que recibe**

```json
{
  "aliasRequest": "aperez0000",
  "status": "<estado>"
}
```

## Salida

Siempre responde HTTP 200, salvo los errores de Micronaut. El resultado va en `code`. Ver [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | El estado cambió. `message`: `Update Success` |
| 200 | `"400"` | Ningún usuario tiene ese alias. `message`: `Update FailedNo user was found with the alias: <alias>` |
| 200 | `"400"` | Falló la tabla o falta el alias. `message`: `Update Failed` y el mensaje del error |
| 400 | — | La petición no trae body o el JSON está mal formado. JSON de Micronaut |

[UpdateStateHandler.java · 20-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UpdateStateHandler.java#L20-L41), [UpdateProfileDynamoRepository.java · 80-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L80-L81)

El texto `Update Failed` y el motivo van pegados, sin espacio. [UpdateStateHandler.java · 29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UpdateStateHandler.java#L29), [UpdateStateHandler.java · 33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UpdateStateHandler.java#L33)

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
  "message": "Update Success"
}
```

**Salida · lo que responde** cuando el alias no existe:

```json
{
  "code": "400",
  "message": "Update FailedNo user was found with the alias: aperez0000"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Cambiar estado en la tabla de usuarios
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
    S->>T: Guarda la fila con el estado nuevo
    S-->>C: HTTP 200 con code 200
  end
```

**Paso a paso del diagrama**

1. El cliente envía el `POST` y el controlador llama al handler. [SignUpController.java · 50-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L50-L53)
2. Busca la fila por el alias en `alias-index`. [UpdateProfileDynamoRepository.java · 71-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L71-L78) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
3. Toma la primera fila que devuelve el índice. [UpdateProfileDynamoRepository.java · 71-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L71-L78)
4. Si no hay ninguna, responde `code` `400`. [UpdateProfileDynamoRepository.java · 80-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L80-L81), [UpdateStateHandler.java · 27-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UpdateStateHandler.java#L27-L29)
5. Cambia `status` y `updatedAt` y reescribe la fila. [UpdateProfileDynamoRepository.java · 84-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L84-L89) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
6. Responde `code` `200`. [UpdateStateHandler.java · 24-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UpdateStateHandler.java#L24-L25)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de Cambiar estado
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

El registro guarda el estado `ACTIVE`; aquí se acepta cualquier texto. [ProfileBodyFactory.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/ProfileBodyFactory.java#L26), [UpdateProfileDynamoRepository.java · 86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L86)

> **Por validar.** Qué valores de `status` son válidos. El código solo escribe `ACTIVE` y no compara el estado en ninguna operación.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST` y llama al handler | [SignUpController.java · 50-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L50-L53) |
| Handler | Llama al repositorio y convierte cualquier error en `code` `400` | [UpdateStateHandler.java · 15-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/UpdateStateHandler.java#L15-L41) |
| Repositorio | Busca la fila y la reescribe con el estado nuevo. Ver [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios) | [UpdateProfileDynamoRepository.java · 67-91](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L67-L91) |
| Respuesta | `code` y `message` | [SignUpResponseDto.java · 8-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/SignUpResponseDto.java#L8-L11) |
