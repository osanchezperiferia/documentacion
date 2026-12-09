---
title: Actualizar cuenta de sucursal
summary: Cambia la cuenta bancaria de una sucursal en la tabla de sucursales.
---
# Actualizar cuenta de sucursal

`POST /v1/qr/branch-office/{merchantId}/account`

Cambia la cuenta bancaria de una sucursal existente (tipo, número y banco), buscándola por su `merchantId`. El cambio queda solo en la tabla de sucursales: el proveedor externo no se entera.

## Petición

### Cabeceras

Ninguna es obligatoria. El servicio usa estas para identificar la petición en los logs:

| Cabecera | Descripción |
|---|---|
| `x-amzn-requestid` | Identificador de la petición. |
| `X-Request-ID` | Se usa si no llega `x-amzn-requestid`. Si no llega ninguna de las dos, el servicio genera un identificador. |

### Parámetros

Solo tiene un parámetro de ruta; no lleva parámetros de consulta.

| Parámetro de ruta | Descripción | Ejemplo |
|---|---|---|
| `merchantId` | Sucursal que se quiere actualizar. | `MERCHANT-EJEMPLO-01` |

### Body

| Campo | Descripción |
|---|---|
| `accountType` | Tipo de la cuenta nueva. |
| `accountNumber` | Número de la cuenta nueva. |
| `bankId` | Banco de la cuenta nueva. |

Los tres campos se sobrescriben siempre. Si alguno no llega en el body, se envía nulo a la tabla.

> **Por validar.** Si un campo nulo borra el valor guardado o lo deja como estaba. Depende del modo de actualización de DynamoDB, que el servicio no fija.

```json
{
  "accountType": "TIPO-CUENTA-EJEMPLO",
  "accountNumber": "0000000002",
  "bankId": "0000"
}
```

## Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | La cuenta se actualizó. |
| 400 | `"400"` | No hay ninguna sucursal con ese `merchantId`. |
| 500 | No aplica | Falló la lectura o el guardado en la tabla, o la petición llegó sin body. |

### Cuenta actualizada

```json
{
  "statusCode": "200"
}
```

### Sucursal no encontrada

```json
{
  "statusCode": "400",
  "message": "Branch profile not found"
}
```

### Error inesperado

El cuerpo es texto plano, no JSON:

```text
Error, please wait a few minutes before you try again.
```

> **Por validar.** Qué pasa si la petición llega sin body. Si Micronaut la deja pasar, el servicio responde 500; si la rechaza antes, la respuesta la da el framework.

## Cómo funciona

```mermaid
sequenceDiagram
  accTitle: Cambio de cuenta de una sucursal
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de sucursales
  C->>S: POST /{merchantId}/account
  S->>D: Busca por merchantId
  D-->>S: Sucursal o nada
  alt Encontrada
    S->>D: Guarda la cuenta nueva
    S-->>C: statusCode 200
  else No encontrada
    S-->>C: HTTP 400
  end
```

El servicio busca la sucursal en el índice `merchant-index`. Si la encuentra, cambia el tipo de cuenta, el número, el banco y la fecha de actualización.

## Qué cambia

- **Tabla de sucursales.** Se actualizan `accountType`, `accountNumber`, `bankId` y `updatedAt` de la sucursal.
- **Proveedor externo.** Nada: el proveedor conserva la cuenta con la que se registró la sucursal.

> **Por validar.** Si basta con cambiar la cuenta en la tabla para que los pagos lleguen a la cuenta nueva, ya que el proveedor sigue teniendo la cuenta original.
