---
title: Listar sucursales de un comercio
summary: Devuelve todas las sucursales de un comercio, con un resumen de cada una.
---
# Listar sucursales de un comercio

Devuelve todas las sucursales de un comercio, con un resumen de cada una. Sirve para mostrar las sucursales de un comercio sin consultarlas una por una.

`GET /v1/qr/branch-office/commerce/{commerceId}`

## Entrada

No lleva cabeceras propias ni body.

### Parámetros

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `commerceId` | Ruta | Comercio cuyas sucursales se quieren: el `commerceId` con el que se registraron | `MER-001` |

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — (la respuesta es una lista) | La consulta funcionó. Sin sucursales, la lista llega vacía (`[]`) |
| 500 | — | Falló la consulta a la tabla |

Las sucursales registradas sin `cityId` o sin `commerceId` no aparecen en el listado: son las claves de `commerce-index`, y DynamoDB deja fuera de un índice secundario las filas que no tienen sus claves. Tampoco acepta texto vacío en ellas: si llegan como `""` al registrar, el guardado falla con HTTP 500 cuando la sucursal ya quedó en el servicio de registro. [BranchProfileTable.java · 55-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L55-L64)

### Ejemplos

**Salida · lo que responde**

```json
[
  {
    "branchId": "3f2b1c9e-0000-4000-8000-000000000001",
    "branchName": "Sucursal Prueba Norte",
    "bankId": "0023",
    "accountType": "CAHO",
    "accountNumber": "123456789",
    "adminBranchName": "Admin Principal"
  }
]
```

El resumen no trae el `merchantId`, así que desde el listado no se puede [consultar](consultar.md) una sucursal. El `merchantId` solo lo entrega el registro, en `branchInfo.merchantId`: quien llama tiene que guardarlo.

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Listado de las sucursales de un comercio
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de sucursales
  C->>S: GET con el commerceId
  S->>D: Busca el commerceId en commerce-index
  D-->>S: Todas las filas del comercio
  S-->>C: HTTP 200 con un resumen de cada una
```

**Paso a paso del diagrama**

1. El cliente pide las sucursales; el controlador pasa el `commerceId` al handler. [BranchController.java · 44-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L44-L48)
2. El repositorio consulta el índice `commerce-index` con ese valor. [BranchProfileDynamoRepository.java · 57-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L57-L68) Ficha en el diccionario de datos: [Tabla de sucursales](../../arquitectura/datos.md#tabla-de-sucursales).
3. Recorre todas las páginas de resultados: la lista no se pagina ni se filtra por `status`, y sale en el orden del índice, por `cityId`. [BranchProfileDynamoRepository.java · 63-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L63-L67)
4. Devuelve seis campos de cada fila. [BranchSummaryResponseFactory.java · 10-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchSummaryResponseFactory.java#L10-L19)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al listar las sucursales de un comercio
  A["Llega la petición"] --> B["Busca el commerceId en commerce-index, en todas las páginas"]
  B --> C{"¿Falló la consulta?"}
  C -->|Sí| E500["HTTP 500"]
  C -->|No| D{"¿Encontró alguna fila?"}
  D -->|No| R200V["HTTP 200 con la lista vacía"]
  D -->|Sí| R200["HTTP 200 con un resumen de cada una"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y pasa el `commerceId` al handler | [BranchController.java · 44-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L44-L48) |
| Handler | Convierte cada fila en un resumen | [FindBranchesByCommerceIdHandler.java · 22-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchesByCommerceIdHandler.java#L22-L28) |
| Repositorio | Trae todas las filas del comercio, de todas las páginas | [BranchProfileDynamoRepository.java · 57-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L57-L68) |
| Tabla de sucursales | Se lee por el índice `commerce-index`; no se modifica. Ver [Dónde se guardan](index.md#dónde-se-guarda) | [BranchProfileTable.java · 55-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L55-L64) |
