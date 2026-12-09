---
title: Consultar sucursal
summary: Devuelve el detalle de una sucursal a partir de su merchantId.
---
# Consultar sucursal

`GET /v1/qr/branch-office/{merchantId}`

Devuelve todos los datos de una sucursal, buscándola por el `merchantId` que le asignó el proveedor al registrarla.

## Petición

### Cabeceras

Ninguna es obligatoria. El servicio usa estas para identificar la petición en los logs:

| Cabecera | Descripción |
|---|---|
| `x-amzn-requestid` | Identificador de la petición. |
| `X-Request-ID` | Se usa si no llega `x-amzn-requestid`. Si no llega ninguna de las dos, el servicio genera un identificador. |

### Parámetros

Solo tiene un parámetro de ruta; no lleva parámetros de consulta ni body.

| Parámetro de ruta | Descripción | Ejemplo |
|---|---|---|
| `merchantId` | Identificador de la sucursal ante el proveedor. | `MERCHANT-EJEMPLO-01` |

## Respuestas

Este endpoint responde **HTTP 200 aunque la sucursal no exista**. El resultado real está en el campo `statusCode` del cuerpo.

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | La sucursal existe. |
| 200 | `"404"` | No hay ninguna sucursal con ese `merchantId`. |
| 500 | No aplica | Falló la consulta a la tabla. |

### Sucursal encontrada

```json
{
  "statusCode": "200",
  "message": "Ok",
  "branchId": "00000000-0000-0000-0000-000000000001",
  "merchantId": "MERCHANT-EJEMPLO-01",
  "branchName": "Sucursal Ejemplo Norte",
  "commerceId": "COMERCIO-EJEMPLO-01",
  "cityId": "00000",
  "cityName": "Ciudad Ejemplo",
  "daneCode": "00000",
  "address": "Calle 00 # 00-00",
  "bankId": "0000",
  "accountNumber": "0000000000",
  "accountType": "TIPO-CUENTA-EJEMPLO",
  "adminBranchId": "ADMIN-EJEMPLO-01",
  "adminBranchName": "Administrador Ejemplo",
  "status": "ACTIVE",
  "createdBy": "usuario.ejemplo",
  "createdAt": "2000-01-01T00:00:00.000",
  "updatedAt": "2000-01-01T00:00:00.000"
}
```

Las fechas usan el formato `yyyy-MM-dd'T'HH:mm:ss.SSS`, sin zona horaria.

### Sucursal no encontrada

```json
{
  "statusCode": "404",
  "message": "Branch profile not found"
}
```

### Error inesperado

El cuerpo es texto plano, no JSON:

```text
Error, please wait a few minutes before you try again.
```

## Cómo funciona

```mermaid
sequenceDiagram
  accTitle: Consulta de una sucursal por merchantId
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de sucursales
  C->>S: GET /{merchantId}
  S->>D: Busca por merchantId
  D-->>S: Sucursal o nada
  alt Encontrada
    S-->>C: statusCode 200 con los datos
  else No encontrada
    S-->>C: statusCode 404
  end
```

El servicio busca la sucursal en el índice `merchant-index` de la tabla y devuelve la primera que encuentra. Si hay dos filas con el mismo `merchantId`, por ejemplo por un registro repetido, devuelve solo una, sin un criterio fijo.

## Qué cambia

Nada. Solo lee la tabla de sucursales.
