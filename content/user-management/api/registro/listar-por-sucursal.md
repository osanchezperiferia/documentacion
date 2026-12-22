---
title: Listar usuarios de una sucursal
summary: Lista los usuarios de un comercio que cubren una sucursal o una ciudad.
---
# Listar usuarios de una sucursal

Lista los usuarios de un comercio que tienen asignada una sucursal. También sirve para una ciudad, porque busca por el alcance guardado en el perfil. Devuelve su nombre, rol, estado, contacto y documento.

`GET /signup/query/index`

## Entrada

No recibe body.

### Cabeceras

Las dos son obligatorias: si falta alguna, Micronaut responde HTTP 400 sin llegar al controlador. [SignUpController.java · 68-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L68-L71)

| Nombre | Dónde | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|---|
| `commerceId` | Cabecera | Texto | Sí | Id del comercio | `COM-1` |
| `branchId` | Cabecera | Texto | Sí | Alcance que se busca, con su prefijo: `BRANCH#<sucursal>` o `CITY#<municipio>` | `BRANCH#B1` |

**Entrada · lo que recibe**

```
GET /signup/query/index
commerceId: COM-1
branchId: BRANCH#B1
```

## Salida

No atrapa errores: los suyos salen como HTTP 500 con el JSON de Micronaut. Ver [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Cuándo ocurre |
|---|---|
| 200 | La consulta terminó. Si no hay usuarios, la lista llega vacía |
| 400 | Falta una de las dos cabeceras. JSON de Micronaut |
| 500 | Falló la consulta a la tabla. Mensaje: `Error querying users by scope index in database` |

[QueryIndexHandler.java · 18-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryIndexHandler.java#L18-L22), [QueryProfileDynamoRepository.java · 173-175](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L173-L175)

La respuesta es una lista. Cada elemento trae:

| Campo | Tipo | Qué es |
|---|---|---|
| `firstName` | Texto | Nombres |
| `lastName` | Texto | Apellidos |
| `roleCode` | Texto | Rol |
| `branchId` | Texto | Alcance guardado en `scopeId`: `BRANCH#<sucursal>` o `CITY#<municipio>`. No aparece en administradores ni en `SUPERUSER` |
| `branchName` | Texto | Nombre de la sucursal. Hoy no aparece: el registro no lo guarda. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |
| `cityId` | Texto | `CITY#<municipio>` |
| `status` | Texto | Estado |
| `email` | Texto | Correo, sin cifrar |
| `phoneNumber` | Texto | Teléfono, sin cifrar |
| `documentType` | Texto | Tipo de documento, sin cifrar |
| `documentNumber` | Texto | Número de documento, sin cifrar |

[IndexResponseDto.java · 11-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/IndexResponseDto.java#L11-L23), [QueryProfileDynamoRepository.java · 157-169](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L157-L169), [UserProfileDynamoRepository.java · 40-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L40-L64)

### Ejemplos

**Salida · lo que responde** cuando hay usuarios:

```json
[
  {
    "firstName": "Ana",
    "lastName": "Perez Gomez",
    "roleCode": "SELLER",
    "branchId": "BRANCH#B1",
    "cityId": "CITY#11001",
    "status": "ACTIVE",
    "email": "ana@example.com",
    "phoneNumber": "3000000001",
    "documentType": "CC",
    "documentNumber": "1000000001"
  }
]
```

**Salida · lo que responde** cuando no hay ninguno:

```json
[]
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Listar usuarios de una sucursal
  autonumber
  participant C as Cliente
  participant S as User Management
  participant T as Tabla de usuarios
  C->>S: GET con las dos cabeceras
  S->>T: Busca por comercio y alcance
  T-->>S: Usuarios encontrados
  S-->>C: HTTP 200 con la lista
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` y el controlador llama al handler. [SignUpController.java · 68-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L68-L71)
2. Une `commerceId`, `#` y `branchId` y busca esa clave en `scope-index`. [QueryIndexHandler.java · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryIndexHandler.java#L20-L22), [QueryProfileDynamoRepository.java · 150-154](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L150-L154) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
3. Lee todas las páginas del resultado y convierte cada fila. [QueryProfileDynamoRepository.java · 155-171](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L155-L171)
4. Responde la lista, ordenada por `roleCode`, que es la clave de ordenamiento del índice. [UserProfileEntity.java · 64-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/table/UserProfileEntity.java#L64-L66)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de Listar usuarios de una sucursal
  A["Llega la petición"] --> B{"¿Trae las dos cabeceras?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se pudo consultar la tabla?"}
  C -->|No| R500["HTTP 500 de Micronaut"]
  C -->|Sí| D{"¿Hay usuarios?"}
  D -->|No| R0["HTTP 200 con lista vacía"]
  D -->|Sí| R200["HTTP 200 con la lista"]
```

### Prefijo de la sucursal

El perfil guarda la clave del índice con el alcance completo, por ejemplo `COM-1#BRANCH#B1`. El endpoint no agrega el prefijo: con `branchId` en `B1` busca `COM-1#B1` y no encuentra a nadie. [UserProfileDynamoRepository.java · 37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L37), [ProfileBodyFactory.java · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/factory/ProfileBodyFactory.java#L51), [QueryIndexHandler.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryIndexHandler.java#L20)

Ver [Inconsistencias](../../configuracion/inconsistencias.md#registro-y-datos).

Con el texto `null` en `branchId`, la búsqueda devuelve a los administradores y a los `SUPERUSER`, que no tienen alcance. [UserProfileDynamoRepository.java · 37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L37)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y llama al handler | [SignUpController.java · 68-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L68-L71) |
| Handler | Arma la clave de búsqueda y la pasa al repositorio | [QueryIndexHandler.java · 13-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryIndexHandler.java#L13-L22) |
| Repositorio | Consulta la tabla. Ver [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios) | [QueryProfileDynamoRepository.java · 146-175](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L146-L175) |
| Respuesta | Lista de usuarios | [IndexResponseDto.java · 11-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/IndexResponseDto.java#L11-L23) |
