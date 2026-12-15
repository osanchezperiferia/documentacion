---
title: Actualizar nombre de sucursal
summary: Cambia el nombre de una sucursal en la tabla de sucursales.
---
# Actualizar nombre de sucursal

Cambia el nombre de una sucursal guardada, buscándola por su `merchantId`. El cambio queda solo en la tabla de sucursales: el servicio de registro no lo recibe.

`POST /v1/qr/branch-office/{merchantId}/name`

## Entrada

No lleva cabeceras propias.

### Parámetros

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `merchantId` | Ruta | Identificador que el servicio de registro asignó a la sucursal al registrarla | `MERCH-001` |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `branchName` | Texto | No | Nombre nuevo de la sucursal. Se guarda tal como llega, sin validar |

Si `branchName` no llega, la sucursal se queda sin nombre: el servicio actualiza la fila con `updateItem` del SDK de DynamoDB, que por defecto borra los atributos nulos. [BranchProfileDynamoRepository.java · 76-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L76-L78)

**Entrada · lo que recibe**

```json
{
  "branchName": "Sucursal Prueba Sur"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | El nombre se actualizó |
| 400 | `"400"` | No hay ninguna sucursal con ese `merchantId`. `message`: `Branch profile not found`. Nada cambia |
| 400 | — | La petición llegó sin body |
| 500 | — | Falló la búsqueda o el guardado en la tabla |

### Ejemplos

**Salida · lo que responde**

```json
{
  "statusCode": "200"
}
```

**Salida · lo que responde** cuando no encuentra la sucursal:

```json
{
  "statusCode": "400",
  "message": "Branch profile not found"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Cambio de nombre de una sucursal
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de sucursales
  C->>S: POST con el merchantId y el nombre nuevo
  S->>D: Busca el merchantId en merchant-index
  D-->>S: Filas encontradas, o ninguna
  alt Encontró al menos una
    S->>D: Actualiza la fila con el nombre nuevo
    S-->>C: HTTP 200, statusCode 200
  else No encontró ninguna
    S-->>C: HTTP 400, statusCode 400
  end
```

**Paso a paso del diagrama**

1. El cliente envía el nombre nuevo; el controlador pasa el `merchantId` y el body al handler. [BranchController.java · 50-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L50-L56)
2. El repositorio consulta el índice `merchant-index`. [BranchProfileDynamoRepository.java · 102-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L102-L110) Ficha en el diccionario de datos: [Tabla de sucursales](../../arquitectura/datos.md#tabla-de-sucursales).
3. Se queda con la primera fila que devuelve la consulta. [BranchProfileDynamoRepository.java · 106-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L106-L109)
4. Le cambia `branchName` y `updatedAt` (fecha actual) y actualiza la fila con todos sus atributos: los que tienen valor se escriben y los nulos se borran. [BranchProfileDynamoRepository.java · 70-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L70-L82)
5. Responde `statusCode` `"200"`. [UpdateBranchNameByMerchantIdHandler.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L29-L31)
6. Sin filas, el handler lanza un error que se responde como HTTP 400. [BranchProfileExceptionHandler.java · 20-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L20-L30)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al cambiar el nombre de una sucursal
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C["Busca en merchant-index"]
  C --> D{"¿Falló la búsqueda?"}
  D -->|Sí| E500["HTTP 500"]
  D -->|No| F{"¿Encontró la sucursal?"}
  F -->|No| R400["HTTP 400, statusCode 400"]
  F -->|Sí| G["Actualiza la fila con el nombre nuevo; los campos nulos se borran"]
  G --> H{"¿Se guardó?"}
  H -->|No| E500
  H -->|Sí| R200["HTTP 200, statusCode 200"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST` y pasa el `merchantId` y el body al handler | [BranchController.java · 50-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L50-L56) |
| Handler | Pide el cambio y, si no hay sucursal, lanza el error de no encontrada | [UpdateBranchNameByMerchantIdHandler.java · 21-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L21-L32) |
| Manejo del error | Convierte el error de no encontrada en HTTP 400 con `statusCode` y `message` | [BranchProfileExceptionHandler.java · 20-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/BranchProfileExceptionHandler.java#L20-L30) |
| Repositorio | Busca la fila, cambia el nombre y la fecha, y la actualiza con todos sus atributos; los nulos se borran | [BranchProfileDynamoRepository.java · 70-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L70-L82) |
| Tabla de sucursales | Cambian `branchName` y `updatedAt` de una fila. Ver [Dónde se guardan](index.md#dónde-se-guarda) | [BranchProfileTable.java · 72-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L72-L76) |
