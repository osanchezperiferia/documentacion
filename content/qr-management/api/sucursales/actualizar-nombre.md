---
title: Actualizar nombre de sucursal
summary: Cambia el nombre de una sucursal en la tabla de sucursales.
---
# Actualizar nombre de sucursal

`POST /v1/qr/branch-office/{merchantId}/name`

Cambia el nombre de una sucursal existente, buscándola por su `merchantId`. El cambio queda solo en la tabla de sucursales: el proveedor externo no se entera.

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
| `branchName` | Nombre nuevo de la sucursal. Si llega vacío o nulo, se guarda así. |

```json
{
  "branchName": "Sucursal Ejemplo Sur"
}
```

## Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | El nombre se actualizó. |
| 400 | `"400"` | No hay ninguna sucursal con ese `merchantId`. |
| 500 | No aplica | Falló la lectura o el guardado en la tabla, o la petición llegó sin body. |

### Nombre actualizado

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
  accTitle: Cambio de nombre de una sucursal
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de sucursales
  C->>S: POST /{merchantId}/name
  S->>D: Busca por merchantId
  D-->>S: Sucursal o nada
  alt Encontrada
    S->>D: Guarda el nombre nuevo
    S-->>C: statusCode 200
  else No encontrada
    S-->>C: HTTP 400
  end
```

El servicio busca la sucursal en el índice `merchant-index`. Si la encuentra, cambia el nombre y la fecha de actualización y vuelve a guardar la fila completa.

## Qué cambia

- **Tabla de sucursales.** Se actualizan `branchName` y `updatedAt` de la sucursal.
- **Proveedor externo.** Nada: el nombre no se actualiza en el proveedor.
