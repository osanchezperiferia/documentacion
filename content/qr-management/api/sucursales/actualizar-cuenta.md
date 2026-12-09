---
title: Actualizar cuenta de sucursal
summary: Cambia la cuenta bancaria de una sucursal.
---
# Actualizar cuenta de sucursal

`POST /v1/qr/branch-office/{merchantId}/account`

## Qué hace

Cambia la cuenta bancaria (tipo, número y banco) de una sucursal existente, buscándola por su `merchantId`. Solo cambia la tabla local: no avisa al proveedor.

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
| `accountType` | string | No declarado | Ninguna. Si falta, llega nulo y se pasa nulo a DynamoDB. |
| `accountNumber` | string | No declarado | Ninguna. Si falta, llega nulo y se pasa nulo a DynamoDB. |
| `bankId` | string | No declarado | Ninguna. Si falta, llega nulo y se pasa nulo a DynamoDB. |

Los tres campos se sobrescriben siempre, aunque no lleguen en el body.

```json
{
  "accountType": "TIPO-CUENTA-EJEMPLO",
  "accountNumber": "0000000002",
  "bankId": "0000"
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

> **Por validar.** El caso "el body no llega", igual que en el cambio de nombre. Ver [Errores comunes](../errores.md).

> **Por validar.** Si un atributo nulo en `updateItem` borra el valor guardado o lo deja como estaba. Depende del modo de actualización por defecto del cliente mejorado de DynamoDB, que el código no fija.

## Recorrido interno

```mermaid
sequenceDiagram
  accTitle: Cambio de cuenta de una sucursal
  participant C as BranchController
  participant H as UpdateBranchAccountByMerchantIdHandler
  participant R as BranchProfileDynamoRepository
  participant D as DynamoDB
  participant E as BranchProfileExceptionHandler
  C->>H: execute(merchantId, requestDto)
  H->>R: updateBranchAccountByMerchantId(merchantId, tipo, número, banco)
  R->>D: query en merchant-index
  D-->>R: primera fila o vacío
  alt encontrada
    R->>D: updateItem con cuenta, banco y updatedAt
    R-->>H: modelo actualizado
    H-->>C: statusCode 200
  else no encontrada
    H->>E: BranchProfileException
    E-->>C: HTTP 400 con ErrorCode
  end
```

1. El controlador pasa el `merchantId` y el body al handler.
2. El repositorio busca la primera fila con ese `merchantId` en `merchant-index`.
3. Si la encuentra, cambia `accountType`, `accountNumber`, `bankId` y `updatedAt`, y llama a `updateItem`.
4. Si no la encuentra, el handler lanza `BranchProfileException` con `BRANCH_NOT_FOUND`.
5. Si todo sale bien, responde `statusCode` `"200"`.

## Efectos

- **Base de datos.** Un `updateItem` sobre la fila encontrada, con la nueva cuenta, el banco y la fecha en `updatedAt`.
- **Llamadas externas.** Ninguna. La cuenta no se actualiza en el proveedor, que recibió la cuenta original al registrar la sucursal.
- **Publica.** Nada.

> **Por validar.** Si cambiar la cuenta solo en la tabla local es suficiente para que los pagos lleguen a la nueva cuenta. El proveedor guardó la cuenta del registro y este endpoint no lo actualiza.

[Volver a Sucursales](index.md)
