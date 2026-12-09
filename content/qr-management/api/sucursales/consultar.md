---
title: Consultar sucursal
summary: Devuelve el detalle de una sucursal a partir de su merchantId.
---
# Consultar sucursal

`GET /v1/qr/branch-office/{merchantId}`

Devuelve todos los datos guardados de una sucursal, buscándola por su `merchantId`.

## Petición

### Cabeceras

No lleva cabeceras propias.

### Parámetros

| Parámetro | Dónde | Descripción | Ejemplo |
|---|---|---|---|
| `merchantId` | Ruta | Identificador de la sucursal que asignó el servicio externo al registrarla. | `MERCHANT-EJEMPLO-01` |

### Body

No lleva body.

## Respuestas

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

| HTTP | `statusCode` | Cuándo ocurre | Qué pasa con la sucursal |
|---|---|---|---|
| 200 | `"200"` | La sucursal existe. `message`: `Ok`. | No cambia. |
| 200 | `"404"` | No hay ninguna sucursal con ese `merchantId`. `message`: `Branch profile not found`. | No existe. |
| 500 | No aplica | Falló la consulta a la tabla. | No cambia. |

### Ejemplo de éxito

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

### Ejemplo de sucursal no encontrada

```json
{
  "statusCode": "404",
  "message": "Branch profile not found"
}
```

### Ejemplo de respuesta no exitosa

No aplica: fuera de los dos casos anteriores, solo puede responder el error interno.

## Qué cambia

No cambia nada: solo lee la tabla de sucursales.

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de una sucursal por merchantId
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de sucursales
  C->>S: GET con el merchantId
  S->>D: Busca por merchantId
  D-->>S: Sucursal o nada
  alt Encontrada
    S-->>C: statusCode 200 con los datos
  else No encontrada
    S-->>C: statusCode 404
  end
```

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar una sucursal
  A["Llega la petición"] --> B["Busca por merchantId en merchant-index"]
  B --> C{"¿Falló la consulta?"}
  C -->|Sí| E500["HTTP 500"]
  C -->|No| D{"¿Encontró alguna fila?"}
  D -->|No| R404["HTTP 200, statusCode 404"]
  D -->|Sí| R200["HTTP 200, statusCode 200"]
```

### Pasos

1. Busca el `merchantId` en el índice `merchant-index` de la tabla.
2. Se queda con la primera fila que devuelve la búsqueda. Si hay varias filas con el mismo `merchantId`, devuelve solo esa.
3. Si no hay ninguna, responde `statusCode` `"404"`.

### Lo que se envía al servicio externo

No aplica: este endpoint no llama al servicio externo.

## Código

- Controlador: [BranchController.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L38-L42)
- Handler: [FindBranchByMerchantIdHandler.java · 19-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/FindBranchByMerchantIdHandler.java#L19-L25)
- Repositorio: [BranchProfileDynamoRepository.java · 51-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L51-L55)
- Repositorio: [BranchProfileDynamoRepository.java · 102-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L102-L110)
