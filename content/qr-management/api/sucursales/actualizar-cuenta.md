---
title: Actualizar cuenta de sucursal
summary: Cambia la cuenta bancaria de una sucursal en la tabla de sucursales.
---
# Actualizar cuenta de sucursal

`POST /v1/qr/branch-office/{merchantId}/account`

Cambia la cuenta de una sucursal guardada (tipo, número y banco), buscándola por su `merchantId`. El cambio queda solo en la tabla de sucursales: no se llama al servicio externo de registro.

## Petición

### Cabeceras

Este endpoint no lee cabeceras. Solo aplica el filtro de [trazabilidad](../index.md#trazabilidad) que tienen todas las rutas.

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
| 400 | No aplica | La petición llegó sin body. |
| 500 | No aplica | Falló la lectura o el guardado en la tabla. |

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

### Petición sin body

La responde Micronaut, no el servicio:

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Body [requestDto] not specified",
        "path": "/requestDto"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/qr/branch-office/MERCHANT-EJEMPLO-01/account",
      "templated": false
    }
  }
}
```

### Error inesperado

El cuerpo es solo este texto, no un objeto JSON:

```text
Error, please wait a few minutes before you try again.
```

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

El servicio busca en el índice `merchant-index` y toma la primera fila que devuelve la búsqueda. A esa fila le cambia `accountType`, `accountNumber`, `bankId` y `updatedAt` (fecha actual, formato `yyyy-MM-dd'T'HH:mm:ss.SSS`) y la vuelve a escribir completa en la tabla.

## Qué cambia

- **Tabla de sucursales.** Se actualizan `accountType`, `accountNumber`, `bankId` y `updatedAt` de la sucursal.
- **Servicio externo de registro.** Nada: no se le envía el cambio. Ese servicio recibió la cuenta original al registrar la sucursal.

> **Por validar.** Si basta con cambiar la cuenta en la tabla para que los pagos lleguen a la cuenta nueva, ya que el servicio externo de registro no recibe el cambio.
