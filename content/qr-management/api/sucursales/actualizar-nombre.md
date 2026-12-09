---
title: Actualizar nombre de sucursal
summary: Cambia el nombre de una sucursal.
---
# Actualizar nombre de sucursal

`POST /v1/qr/branch-office/{merchantId}/name`

## Qué hace

Cambia el nombre de una sucursal existente, buscándola por su `merchantId`. Solo cambia la tabla local: no avisa al proveedor.

> **Por validar.** Quién llama a este endpoint.

## Petición

### Cabeceras

No lee cabeceras propias.

### Parámetros

**De ruta.**

| Parámetro | Tipo | Obligatorio | Para qué | Ejemplo |
|---|---|---|---|---|
| `merchantId` | string | Sí | Sucursal que se actualiza. | `MERCHANT-EJEMPLO-01` |

**De consulta.** No tiene.

### Body

| Campo | Tipo | Obligatorio | Validaciones |
|---|---|---|---|
| `branchName` | string | No declarado | Ninguna. Si llega nulo o vacío, se guarda así. |

```json
{
  "branchName": "Sucursal Ejemplo Sur"
}
```

## Respuestas

### Éxito

**HTTP 200**.

```json
{
  "statusCode": "200"
}
```

### Errores

| HTTP | Cuándo ocurre | Mensaje o cuerpo |
|---|---|---|
| 400 | No hay sucursal con ese `merchantId`. | `{"statusCode": "400", "message": "Branch profile not found"}`. |
| 500 | Falla la consulta o la escritura en DynamoDB, o el body no llega. | Texto plano: `Error, please wait a few minutes before you try again.`. |

> **Por validar.** El caso "el body no llega". Si Micronaut acepta la petición sin body, `request.getBranchName()` lanza un error de nulo y se responde 500; si Micronaut la rechaza antes, la respuesta la da el framework. Ver [Errores comunes](../errores.md).

## Recorrido interno

```mermaid
sequenceDiagram
  accTitle: Cambio de nombre de una sucursal
  participant C as BranchController
  participant H as UpdateBranchNameByMerchantIdHandler
  participant R as BranchProfileDynamoRepository
  participant D as DynamoDB
  participant E as BranchProfileExceptionHandler
  C->>H: execute(merchantId, requestDto)
  H->>R: updateBranchNameByMerchantId(merchantId, branchName)
  R->>D: query en merchant-index
  D-->>R: primera fila o vacío
  alt encontrada
    R->>D: updateItem con branchName y updatedAt
    R-->>H: modelo actualizado
    H-->>C: statusCode 200
  else no encontrada
    H->>E: BranchProfileException
    E-->>C: HTTP 400 con ErrorCode
  end
```

1. El controlador pasa el `merchantId` y el body al handler.
2. El repositorio busca la primera fila con ese `merchantId` en `merchant-index`.
3. Si la encuentra, cambia `branchName` y `updatedAt` y llama a `updateItem`.
4. Si no la encuentra, el handler lanza `BranchProfileException` con `BRANCH_NOT_FOUND`.
5. Si todo sale bien, responde `statusCode` `"200"`.

## Efectos

- **Base de datos.** Un `updateItem` sobre la fila encontrada, con el nuevo `branchName` y la fecha en `updatedAt`. La fila se escribe completa a partir de lo leído.
- **Llamadas externas.** Ninguna. El nombre no se actualiza en el proveedor.
- **Publica.** Nada.

[Volver a Sucursales](index.md)
