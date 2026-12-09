---
title: Actualizar nombre de sucursal
summary: Cambia el nombre de una sucursal en la tabla de sucursales.
---
# Actualizar nombre de sucursal

`POST /v1/qr/branch-office/{merchantId}/name`

Cambia el nombre de una sucursal guardada, buscándola por su `merchantId`. El cambio queda solo en la tabla de sucursales.

## Petición

### Cabeceras

No lleva cabeceras propias.

### Parámetros

| Parámetro | Dónde | Descripción | Ejemplo |
|---|---|---|---|
| `merchantId` | Ruta | Identificador de la sucursal que asignó el servicio externo al registrarla. | `MERCHANT-EJEMPLO-01` |

### Body

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `branchName` | Texto | No | Nombre nuevo de la sucursal. |

> **Nota.** El servicio no valida ningún campo: guarda `branchName` tal como llega. Si no llega, envía un valor nulo a la tabla.

```json
{
  "branchName": "Sucursal Ejemplo Sur"
}
```

## Respuestas

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

| HTTP | `statusCode` | Cuándo ocurre | Qué pasa con la sucursal |
|---|---|---|---|
| 200 | `"200"` | El nombre se actualizó. | Se actualiza. |
| 400 | `"400"` | No hay ninguna sucursal con ese `merchantId`. `message`: `Branch profile not found`. | No existe. |
| 400 | No aplica | La petición llegó sin body. | No cambia. |
| 500 | No aplica | Falló la lectura o el guardado en la tabla. | No cambia. |

### Ejemplo de éxito

```json
{
  "statusCode": "200"
}
```

### Ejemplo de sucursal no encontrada

```json
{
  "statusCode": "400",
  "message": "Branch profile not found"
}
```

### Ejemplo de respuesta no exitosa

No aplica: fuera de los casos anteriores, solo puede responder los errores de [Cómo responde la API](../index.md#cómo-responde-la-api).

## Qué cambia

- **Tabla de sucursales.** Actualiza `branchName` y `updatedAt` de la sucursal.
- **Servicio externo de registro.** Nada: no se le envía el cambio.
- **Colas.** No publica mensajes.

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Cambio de nombre de una sucursal
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de sucursales
  C->>S: POST con el merchantId y el nombre nuevo
  S->>D: Busca por merchantId
  D-->>S: Sucursal o nada
  alt Encontrada
    S->>D: Guarda el nombre nuevo
    S-->>C: statusCode 200
  else No encontrada
    S-->>C: HTTP 400
  end
```

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al cambiar el nombre de una sucursal
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C["Busca por merchantId en merchant-index"]
  C --> D{"¿Falló la búsqueda?"}
  D -->|Sí| E500["HTTP 500"]
  D -->|No| F{"¿Encontró la sucursal?"}
  F -->|No| R400["HTTP 400, statusCode 400"]
  F -->|Sí| G["Escribe la fila con el nombre nuevo"]
  G --> H{"¿Se guardó?"}
  H -->|No| E500
  H -->|Sí| R200["HTTP 200, statusCode 200"]
```

### Pasos

1. Busca el `merchantId` en el índice `merchant-index` y toma la primera fila que devuelve la búsqueda.
2. Si no hay ninguna, responde HTTP 400.
3. A esa fila le cambia `branchName` y `updatedAt` (fecha actual, formato `yyyy-MM-dd'T'HH:mm:ss.SSS`).
4. Vuelve a escribir la fila completa en la tabla.

### Lo que se envía al servicio externo

No aplica: este endpoint no llama al servicio externo.

## Por validar

> **Por validar.** Si un `branchName` nulo borra el nombre guardado o lo deja como estaba. Depende del modo de actualización de DynamoDB, que el servicio no fija.

## Código

- Controlador: [BranchController.java · 50-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L50-L56)
- Handler: [UpdateBranchNameByMerchantIdHandler.java · 21-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchNameByMerchantIdHandler.java#L21-L32)
- Repositorio: [BranchProfileDynamoRepository.java · 70-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L70-L82)
- Repositorio: [BranchProfileDynamoRepository.java · 102-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L102-L110)
