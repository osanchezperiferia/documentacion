---
title: Completar primer ingreso
summary: Marca en el perfil de un usuario que ya completó su primer ingreso.
---
# Completar primer ingreso

Marca que un usuario del portal ya completó su primer ingreso. Lo busca por su alias y guarda el cambio en su perfil. Desde ese momento, [Validar primer ingreso](validar.md) responde `200` para ese usuario.

`POST /user/check-login`

## Entrada

No recibe body.

### Cabeceras

Es obligatoria: si falta, Micronaut responde HTTP 400 sin llegar al controlador. [AliasController.java · 28-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/AliasController.java#L28-L31)

| Nombre | Dónde | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|---|
| `alias` | Cabecera | Texto | Sí | Alias del usuario, sin cifrar | `aperez0000` |

**Entrada · lo que recibe**

```
POST /user/check-login
alias: aperez0000
```

## Salida

Siempre responde HTTP 200, salvo los errores de Micronaut. El resultado va en `code`. Ver [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | El perfil quedó marcado. También si ya lo estaba |
| 200 | `"500"` | El usuario no existe o falló la tabla. La respuesta no dice cuál: el motivo queda en el log |
| 400 | — | Falta la cabecera `alias`. JSON de Micronaut |

[CheckedFirstLoginHandler.java · 17-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/CheckedFirstLoginHandler.java#L17-L24), [UpdateProfileDynamoRepository.java · 45-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L45-L63)

| Campo | Tipo | Qué es |
|---|---|---|
| `code` | Texto | Resultado de la operación |

[FirstLoginResponseDto.java · 8-9](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/FirstLoginResponseDto.java#L8-L9)

### Ejemplos

**Salida · lo que responde** cuando termina bien:

```json
{
  "code": "200"
}
```

**Salida · lo que responde** cuando el usuario no existe:

```json
{
  "code": "500"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Marca del primer ingreso como completado
  autonumber
  participant C as Cliente
  participant S as User Management
  participant T as Tabla de usuarios
  C->>S: POST con el alias
  S->>T: Busca al usuario por su alias
  T-->>S: Perfil, o nada
  alt No existe
    S-->>C: HTTP 200 con code 500
  else Existe
    S->>T: Guarda firstLogin en false
    S-->>C: HTTP 200 con code 200
  end
```

**Paso a paso del diagrama**

1. El cliente envía el `POST` y el controlador llama al handler. [AliasController.java · 28-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/AliasController.java#L28-L31)
2. Busca la fila por el alias en `alias-index`. [UpdateProfileDynamoRepository.java · 37-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L37-L43) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
3. Toma la primera fila que devuelve el índice. [UpdateProfileDynamoRepository.java · 40-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L40-L43)
4. Si no hay ninguna, responde `500`. [UpdateProfileDynamoRepository.java · 45-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L45-L46), [CheckedFirstLoginHandler.java · 22-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/CheckedFirstLoginHandler.java#L22-L24)
5. Pone `firstLogin` en `false`, cambia `updatedAt` y reescribe la fila. [UpdateProfileDynamoRepository.java · 49-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L49-L54) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
6. Responde `200`. [CheckedFirstLoginHandler.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/CheckedFirstLoginHandler.java#L20)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al completar el primer ingreso
  A["Llega la petición"] --> B{"¿Trae la cabecera?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿La consulta encontró al usuario?"}
  C -->|"No, o falló"| R5["code 500"]
  C -->|Sí| D{"¿La tabla aceptó el cambio?"}
  D -->|No| R5
  D -->|Sí| R2["code 200"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST` y llama al handler | [AliasController.java · 28-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/AliasController.java#L28-L31) |
| Handler | Llama al repositorio y convierte cualquier error en `500` | [CheckedFirstLoginHandler.java · 13-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/CheckedFirstLoginHandler.java#L13-L24) |
| Repositorio | Busca la fila y la reescribe. Ver [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios) | [UpdateProfileDynamoRepository.java · 33-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UpdateProfileDynamoRepository.java#L33-L63) |
| Respuesta | `code` | [FirstLoginResponseDto.java · 8-9](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/FirstLoginResponseDto.java#L8-L9) |
