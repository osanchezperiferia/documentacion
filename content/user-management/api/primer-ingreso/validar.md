---
title: Validar primer ingreso
summary: Dice si a un usuario le falta completar su primer ingreso, buscándolo por su alias o por su documento.
---
# Validar primer ingreso

Dice si un usuario del portal todavía tiene pendiente su primer ingreso. Lo busca por su alias o por su documento, según lo que diga `incomeType`. Devuelve también su alias y su rol.

`GET /user/validate-first-login`

## Entrada

No recibe body.

### Cabeceras

Las dos son obligatorias: si falta alguna, Micronaut responde HTTP 400 sin llegar al controlador. [AliasController.java · 22-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/AliasController.java#L22-L25)

| Nombre | Dónde | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|---|
| `alias` | Cabecera | Texto | Sí | Alias del usuario o, si `incomeType` no es `USER`, su número de documento | `aperez0000` |
| `incomeType` | Cabecera | Texto | Sí | `USER`, en mayúsculas o minúsculas, para buscar por alias. Cualquier otro valor se toma como tipo de documento | `USER` |

[ValidateFirstLoginHandler.java · 20-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateFirstLoginHandler.java#L20-L33)

**Entrada · lo que recibe** para buscar por alias:

```
GET /user/validate-first-login
alias: aperez0000
incomeType: USER
```

**Entrada · lo que recibe** para buscar por documento:

```
GET /user/validate-first-login
alias: 1000000001
incomeType: CC
```

## Salida

Siempre responde HTTP 200, salvo los errores de Micronaut. El resultado va en `code`. Ver [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | `"400"` | El primer ingreso está pendiente. Trae `alias` y `rol` |
| 200 | `"200"` | El primer ingreso ya se completó, o el perfil no tiene ese dato. Trae `alias` y `rol` |
| 200 | `"500"` | El usuario no existe o falló la consulta a la tabla. No trae más campos |
| 400 | — | Falta una de las dos cabeceras. JSON de Micronaut |

[ValidateFirstLoginHandler.java · 20-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateFirstLoginHandler.java#L20-L60), [CommonConstant.java · 28-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/CommonConstant.java#L28-L30)

El `400` no es un error: quiere decir que el usuario existe y no ha completado su primer ingreso. [ValidateFirstLoginHandler.java · 47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateFirstLoginHandler.java#L47)

| Campo | Tipo | Qué es |
|---|---|---|
| `code` | Texto | Resultado de la validación |
| `alias` | Texto | Alias del usuario |
| `rol` | Texto | Rol del usuario |

[FirstLoginResponseDto.java · 8-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/FirstLoginResponseDto.java#L8-L11)

### Ejemplos

**Salida · lo que responde** cuando el primer ingreso está pendiente:

```json
{
  "code": "400",
  "alias": "aperez0000",
  "rol": "SELLER"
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
  accTitle: Validación del primer ingreso
  autonumber
  participant C as Cliente
  participant S as User Management
  participant T as Tabla de usuarios
  C->>S: GET con alias e incomeType
  alt incomeType es USER
    S->>T: Busca por alias
  else Es un tipo de documento
    S->>T: Busca por tipo y número de documento
  end
  T-->>S: Perfil, o nada
  alt No existe
    S-->>C: HTTP 200 con code 500
  else Existe
    S-->>C: HTTP 200 con code 400 o 200, alias y rol
  end
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` y el controlador llama al handler. [AliasController.java · 22-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/AliasController.java#L22-L25)
2. Con `USER`, busca la fila por el alias en `alias-index`. [ValidateFirstLoginHandler.java · 22-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateFirstLoginHandler.java#L22-L24), [QueryProfileDynamoRepository.java · 43-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L43-L56) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
3. Con otro valor, une `incomeType`, `#` y `alias` y busca esa clave en `document-index`. [ValidateFirstLoginHandler.java · 30-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateFirstLoginHandler.java#L30-L33), [QueryProfileDynamoRepository.java · 66-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L66-L80) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
4. Toma la primera fila que devuelve el índice. [QueryProfileDynamoRepository.java · 48-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L48-L51), [QueryProfileDynamoRepository.java · 72-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L72-L75)
5. Si no hay ninguna, responde `500`. [ValidateFirstLoginHandler.java · 25-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateFirstLoginHandler.java#L25-L27), [ValidateFirstLoginHandler.java · 34-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateFirstLoginHandler.java#L34-L36)
6. Si la hay, responde `400` con `firstLogin` en `true` y `200` en otro caso. [ValidateFirstLoginHandler.java · 45-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateFirstLoginHandler.java#L45-L53)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al validar el primer ingreso
  A["Llega la petición"] --> B{"¿Trae las dos cabeceras?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿incomeType es USER?"}
  C -->|Sí| D["Busca por alias"]
  C -->|No| E["Busca por documento"]
  D --> F{"¿La consulta encontró al usuario?"}
  E --> F
  F -->|"No, o falló"| R5["code 500"]
  F -->|Sí| G{"¿firstLogin es true?"}
  G -->|Sí| R4["code 400, pendiente"]
  G -->|No| R2["code 200, completado"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y llama al handler | [AliasController.java · 22-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/AliasController.java#L22-L25) |
| Handler | Elige cómo buscar y convierte el dato en `code`. Atrapa cualquier error y responde `500` | [ValidateFirstLoginHandler.java · 15-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/ValidateFirstLoginHandler.java#L15-L60) |
| Repositorio | Busca en los dos índices. Ver [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios) | [QueryProfileDynamoRepository.java · 41-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L41-L84) |
| Respuesta | `code`, `alias` y `rol` | [FirstLoginResponseDto.java · 8-11](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/FirstLoginResponseDto.java#L8-L11) |
