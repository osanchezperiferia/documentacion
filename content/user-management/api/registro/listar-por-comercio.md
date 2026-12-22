---
title: Listar usuarios de un comercio
summary: Lista todos los usuarios de un comercio, con su rol, su estado y sus datos.
---
# Listar usuarios de un comercio

Lista todos los usuarios de un comercio, sin importar su rol ni su sucursal. Devuelve su nombre, rol, estado, contacto y documento.

`GET /signup/query/commerceid`

## Entrada

No recibe body.

### Cabeceras

Es obligatoria: si falta, Micronaut responde HTTP 400 sin llegar al controlador. [SignUpController.java · 74-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L74-L77)

| Nombre | Dónde | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|---|
| `commerceId` | Cabecera | Texto | Sí | Id del comercio | `COM-1` |

**Entrada · lo que recibe**

```
GET /signup/query/commerceid
commerceId: COM-1
```

## Salida

No atrapa errores: los suyos salen como HTTP 500 con el JSON de Micronaut. Ver [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Cuándo ocurre |
|---|---|
| 200 | La consulta terminó. Si no hay usuarios, la lista llega vacía |
| 400 | Falta la cabecera `commerceId`. JSON de Micronaut |
| 500 | Falló la consulta a la tabla. Mensaje: `Error scanning users by commerce ID in database` |

[QueryCommerceIdHandler.java · 18-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryCommerceIdHandler.java#L18-L20), [QueryProfileDynamoRepository.java · 212-214](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L212-L214)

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

[IndexResponseDto.java · 11-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/IndexResponseDto.java#L11-L23), [QueryProfileDynamoRepository.java · 196-208](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L196-L208), [UserProfileDynamoRepository.java · 40-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/UserProfileDynamoRepository.java#L40-L64)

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
  accTitle: Listar usuarios de un comercio
  autonumber
  participant C as Cliente
  participant S as User Management
  participant T as Tabla de usuarios
  C->>S: GET con la cabecera
  S->>T: Recorre la tabla y filtra por comercio
  T-->>S: Usuarios del comercio
  S-->>C: HTTP 200 con la lista
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` y el controlador llama al handler. [SignUpController.java · 74-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L74-L77)
2. Recorre la tabla con el filtro `commerceId = :commerceId`. [QueryProfileDynamoRepository.java · 184-193](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L184-L193) Ficha en el diccionario de datos: [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios).
3. Lee todas las páginas del resultado y convierte cada fila. [QueryProfileDynamoRepository.java · 194-210](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L194-L210)
4. Responde la lista. [QueryCommerceIdHandler.java · 20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryCommerceIdHandler.java#L20)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de Listar usuarios de un comercio
  A["Llega la petición"] --> B{"¿Trae la cabecera?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se pudo consultar la tabla?"}
  C -->|No| R500["HTTP 500 de Micronaut"]
  C -->|Sí| D{"¿Hay usuarios?"}
  D -->|No| R0["HTTP 200 con lista vacía"]
  D -->|Sí| R200["HTTP 200 con la lista"]
```

### Recorrido de la tabla

No usa un índice: hace un `scan`. DynamoDB lee la tabla completa y descarta después las filas de otros comercios. El tiempo y el costo crecen con el total de usuarios del portal, no con los del comercio. [QueryProfileDynamoRepository.java · 189-195](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L189-L195)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y llama al handler | [SignUpController.java · 74-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L74-L77) |
| Handler | Pasa el comercio al repositorio | [QueryCommerceIdHandler.java · 13-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/application/handler/QueryCommerceIdHandler.java#L13-L20) |
| Repositorio | Consulta la tabla. Ver [Tabla de usuarios](../../arquitectura/datos.md#tabla-de-usuarios) | [QueryProfileDynamoRepository.java · 179-214](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/repository/QueryProfileDynamoRepository.java#L179-L214) |
| Respuesta | Lista de usuarios | [IndexResponseDto.java · 11-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/response/IndexResponseDto.java#L11-L23) |
