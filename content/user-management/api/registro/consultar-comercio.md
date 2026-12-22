---
title: Consultar comercio de un usuario
summary: Da el id del comercio al que pertenece un usuario, buscado por su alias.
---
# Consultar comercio de un usuario

Dice a qué comercio pertenece un usuario del portal. Busca al usuario por su alias y devuelve el id del comercio que tiene en su perfil.

`GET /signup/query/commerceid/alias`

## Entrada

No recibe body.

### Cabeceras

Es obligatoria: si falta, Micronaut responde HTTP 400 sin llegar al controlador. [SignUpController.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L43-L46)

| Nombre | Dónde | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|---|
| `alias` | Cabecera | Texto | Sí | Alias del usuario, sin cifrar | `aperez0000` |

**Entrada · lo que recibe**

```
GET /signup/query/commerceid/alias
alias: aperez0000
```

## Salida

No atrapa errores: los suyos salen como HTTP 500 con el JSON de Micronaut. Ver [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Cuándo ocurre |
|---|---|
| 200 | El usuario existe. Si su perfil no tiene comercio, el campo `commerceId` no aparece |
| 400 | Falta la cabecera `alias`. JSON de Micronaut |
| 500 | Ningún usuario tiene ese alias. Mensaje: `Alias creator not found` |
| 500 | Falló la consulta a la tabla. Mensaje: `Error querying user by alias in database` |

[QueryCommerceHandler.java · 20-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryCommerceHandler.java#L20-L25), [QueryProfileDynamoRepository.java · 101-103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L101-L103)

| Campo | Tipo | Qué es |
|---|---|---|
| `commerceId` | Texto | Id del comercio del usuario |

[CommerceResponseDto.java · 8-9](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/CommerceResponseDto.java#L8-L9)

### Ejemplos

**Salida · lo que responde** cuando el usuario existe:

```json
{
  "commerceId": "COM-1"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consultar comercio de un usuario
  autonumber
  participant C as Cliente
  participant S as User Management
  participant T as Tabla de usuarios
  C->>S: GET con la cabecera
  S->>T: Busca al usuario por su alias
  T-->>S: Perfil, o nada
  alt No existe
    S-->>C: HTTP 500
  else Existe
    S-->>C: HTTP 200 con el comercio
  end
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` y el controlador llama al handler. [SignUpController.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L43-L46)
2. Busca la fila por el alias en `alias-index`. [QueryProfileDynamoRepository.java · 92-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L92-L98) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
3. Toma la primera fila que devuelve el índice. [QueryProfileDynamoRepository.java · 98-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L98-L99)
4. Si no hay ninguna, responde HTTP 500. [QueryCommerceHandler.java · 20-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryCommerceHandler.java#L20-L23)
5. Responde el comercio del perfil. [QueryCommerceHandler.java · 25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryCommerceHandler.java#L25)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de Consultar comercio de un usuario
  A["Llega la petición"] --> B{"¿Trae la cabecera?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se pudo consultar la tabla?"}
  C -->|No| R500["HTTP 500 de Micronaut"]
  C -->|Sí| D{"¿Existe el usuario?"}
  D -->|No| R500B["HTTP 500, Alias creator not found"]
  D -->|Sí| R200["HTTP 200 con el comercio"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y llama al handler | [SignUpController.java · 43-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L43-L46) |
| Handler | Busca al usuario y responde su comercio | [QueryCommerceHandler.java · 13-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryCommerceHandler.java#L13-L25) |
| Repositorio | Consulta la tabla. Ver [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios) | [QueryProfileDynamoRepository.java · 88-103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L88-L103) |
| Respuesta | `commerceId` | [CommerceResponseDto.java · 8-9](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/CommerceResponseDto.java#L8-L9) |
