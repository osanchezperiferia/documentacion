---
title: Listar sucursales de un comercio
summary: Devuelve todas las sucursales de un comercio, con un resumen de cada una.
---
# Listar sucursales de un comercio

`GET /v1/qr/branch-office/commerce/{commerceId}`

Devuelve todas las sucursales de un comercio, con un resumen de cada una.

## Petición

### Cabeceras

No lleva cabeceras propias.

### Parámetros

| Parámetro | Dónde | Descripción | Ejemplo |
|---|---|---|---|
| `commerceId` | Ruta | Comercio cuyas sucursales se quieren listar: el `commerceId` con el que se registraron. | `COMERCIO-EJEMPLO-01` |

### Body

No lleva body.

## Respuestas

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

| HTTP | `statusCode` | Cuándo ocurre | Qué pasa con la sucursal |
|---|---|---|---|
| 200 | No aplica: la respuesta es una lista | La consulta funcionó. Si el comercio no tiene sucursales, la lista llega vacía (`[]`). | No cambia. |
| 500 | No aplica | Falló la consulta a la tabla. | No cambia. |

### Ejemplo de éxito

```json
[
  {
    "branchId": "00000000-0000-0000-0000-000000000001",
    "branchName": "Sucursal Ejemplo Norte",
    "bankId": "0000",
    "accountType": "TIPO-CUENTA-EJEMPLO",
    "accountNumber": "0000000000",
    "adminBranchName": "Administrador Ejemplo"
  }
]
```

El resumen no incluye el `merchantId`. Para ver todos los datos de una sucursal, usa [Consultar sucursal](consultar.md).

### Ejemplo de sucursal no encontrada

No aplica: si el comercio no tiene sucursales, la respuesta es una lista vacía (`[]`).

### Ejemplo de respuesta no exitosa

No aplica: fuera del caso de éxito, solo puede responder el error interno.

## Qué cambia

No cambia nada: solo lee la tabla de sucursales.

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Listado de las sucursales de un comercio
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de sucursales
  C->>S: GET con el commerceId
  S->>D: Busca por commerceId
  D-->>S: Todas las sucursales del comercio
  S-->>C: Lista con un resumen de cada una
```

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al listar las sucursales de un comercio
  A["Llega la petición"] --> B["Busca por commerceId en commerce-index"]
  B --> C{"¿Falló la consulta?"}
  C -->|Sí| E500["HTTP 500"]
  C -->|No| R200["HTTP 200 con la lista, vacía si no hay sucursales"]
```

### Pasos

1. Busca el `commerceId` en el índice `commerce-index` de la tabla.
2. Recorre todas las páginas de resultados: la lista no está paginada.
3. No filtra por `status`: incluye todas las filas del comercio, en el orden del índice, cuya clave de orden es `cityId`.
4. Devuelve un resumen de cada fila.

### Lo que se envía al servicio externo

No aplica: este endpoint no llama al servicio externo.

## Código

- Controlador: [BranchController.java · 44-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L44-L48)
- Handler: [FindBranchesByCommerceIdHandler.java · 22-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchesByCommerceIdHandler.java#L22-L28)
- Repositorio: [BranchProfileDynamoRepository.java · 57-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L57-L68)
