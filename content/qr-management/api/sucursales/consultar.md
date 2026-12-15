---
title: Consultar sucursal
summary: Devuelve todos los datos guardados de una sucursal a partir de su merchantId.
---
# Consultar sucursal

Devuelve todos los datos guardados de una sucursal, buscándola por su `merchantId`. Solo lee la tabla de sucursales.

`GET /v1/qr/branch-office/{merchantId}`

## Entrada

No lleva cabeceras propias ni body.

### Parámetros

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `merchantId` | Ruta | Identificador que el servicio de registro asignó a la sucursal al registrarla | `MERCH-001` |

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | La sucursal existe. `message`: `Ok` |
| 200 | `"404"` | No hay ninguna sucursal con ese `merchantId`. `message`: `Branch profile not found` |
| 500 | — | Falló la consulta a la tabla |

### Ejemplos

**Salida · lo que responde** cuando la encuentra:

```json
{
  "statusCode": "200",
  "message": "Ok",
  "branchId": "3f2b1c9e-0000-4000-8000-000000000001",
  "merchantId": "MERCH-001",
  "branchName": "Sucursal Prueba Norte",
  "commerceId": "MER-001",
  "cityId": "11001",
  "cityName": "Bogota",
  "daneCode": "11001",
  "address": "Calle 123 # 45-67",
  "bankId": "0023",
  "accountNumber": "123456789",
  "accountType": "CAHO",
  "adminBranchId": "ADM-001",
  "adminBranchName": "Admin Principal",
  "status": "ACTIVE",
  "createdBy": "usuario.prueba",
  "createdAt": "2026-05-26T10:00:00.000",
  "updatedAt": "2026-05-26T10:00:00.000"
}
```

Las fechas van en formato `yyyy-MM-dd'T'HH:mm:ss.SSS`, sin zona horaria: son la hora del servidor al registrar o actualizar.

**Salida · lo que responde** cuando no la encuentra:

```json
{
  "statusCode": "404",
  "message": "Branch profile not found"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de una sucursal por merchantId
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de sucursales
  C->>S: GET con el merchantId
  S->>D: Busca el merchantId en merchant-index
  D-->>S: Filas encontradas, o ninguna
  alt Encontró al menos una
    S-->>C: HTTP 200, statusCode 200 con los datos
  else No encontró ninguna
    S-->>C: HTTP 200, statusCode 404
  end
```

**Paso a paso del diagrama**

1. El cliente pide la sucursal; el controlador pasa el `merchantId` al handler. [BranchController.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L38-L42)
2. El repositorio consulta el índice `merchant-index` con ese valor. [BranchProfileDynamoRepository.java · 102-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L102-L110) Ficha en el diccionario de datos: [Tabla de sucursales](../../arquitectura/datos.md#tabla-de-sucursales).
3. Se queda con la primera fila; si hubiera varias con el mismo `merchantId`, ignora las demás. [BranchProfileDynamoRepository.java · 106-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L106-L109)
4. Responde todos los campos de la fila con `statusCode` `"200"`. [BranchProfileResponseFactory.java · 11-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileResponseFactory.java#L11-L33)
5. Sin filas, responde `statusCode` `"404"`. [BranchProfileResponseFactory.java · 35-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileResponseFactory.java#L35-L40)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar una sucursal
  A["Llega la petición"] --> B["Busca en merchant-index"]
  B --> C{"¿Falló la consulta?"}
  C -->|Sí| E500["HTTP 500"]
  C -->|No| D{"¿Encontró alguna fila?"}
  D -->|No| R404["HTTP 200, statusCode 404"]
  D -->|Sí| R200["HTTP 200, statusCode 200"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y pasa el `merchantId` al handler | [BranchController.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L38-L42) |
| Handler | Devuelve la sucursal encontrada o la respuesta de no encontrada | [FindBranchByMerchantIdHandler.java · 19-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchByMerchantIdHandler.java#L19-L25) |
| Repositorio | Busca por `merchantId` y toma la primera fila | [BranchProfileDynamoRepository.java · 51-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L51-L55) |
| Tabla de sucursales | Se lee por el índice `merchant-index`; no se modifica. Ver [Dónde se guardan](index.md#dónde-se-guarda) | [BranchProfileTable.java · 72-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L72-L76) |
