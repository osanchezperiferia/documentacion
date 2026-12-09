---
title: Consultar sucursal
summary: Consulta una sucursal por su merchantId.
---
# Consultar sucursal

`GET /v1/qr/branch-office/{merchantId}`

## Qué hace

Devuelve el detalle de una sucursal buscándola por su `merchantId`.

> **Por validar.** Quién llama a este endpoint.

## Petición

### Cabeceras

No lee cabeceras propias.

### Parámetros

**De ruta.**

| Parámetro | Tipo | Obligatorio | Para qué | Ejemplo |
|---|---|---|---|---|
| `merchantId` | string | Sí | Identificador que el proveedor asignó a la sucursal al registrarla. | `MERCHANT-EJEMPLO-01` |

**De consulta.** No tiene.

### Body

No tiene.

## Respuestas

El endpoint responde **HTTP 200 también cuando la sucursal no existe**. El resultado está en `statusCode`.

### Éxito

**HTTP 200 con `statusCode` `"200"`**.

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

### Errores

| HTTP | Cuándo ocurre | Mensaje o cuerpo |
|---|---|---|
| 200 | No hay sucursal con ese `merchantId`. | `{"statusCode": "404", "message": "Branch profile not found"}`. |
| 500 | Falla la consulta a DynamoDB. | Texto plano: `Error, please wait a few minutes before you try again.`. |

## Recorrido interno

```mermaid
sequenceDiagram
  accTitle: Consulta de una sucursal por merchantId
  participant C as BranchController
  participant H as FindBranchByMerchantIdHandler
  participant R as BranchProfileDynamoRepository
  participant D as DynamoDB
  participant F as BranchProfileResponseFactory
  C->>H: execute(merchantId)
  H->>R: findByMerchantId(merchantId)
  R->>D: query en merchant-index
  D-->>R: filas
  R-->>H: primera fila o vacío
  alt encontrada
    H->>F: buildFromModel(model)
  else no encontrada
    H->>F: buildNotFound()
  end
  H-->>C: BranchProfileResponseDto
```

1. El controlador pasa el `merchantId` al handler.
2. El repositorio consulta el índice `merchant-index` y se queda con la primera fila.
3. Si la encuentra, el handler la convierte en la respuesta completa; si no, arma la respuesta `404` dentro del cuerpo.

Si dos filas comparten `merchantId` (por ejemplo, por un registro repetido), devuelve solo una, y el código no fija cuál.

## Efectos

- **Base de datos.** Solo lectura: un `query` en `merchant-index`.
- **Llamadas externas.** Ninguna.
- **Publica.** Nada.

[Volver a Sucursales](index.md)
