---
title: Actualizar cuenta de sucursal
summary: Cambia la cuenta bancaria de una sucursal en la tabla de sucursales.
---
# Actualizar cuenta de sucursal

`POST /v1/qr/branch-office/{merchantId}/account`

Cambia la cuenta bancaria de una sucursal guardada (tipo, número y banco), buscándola por su `merchantId`. El cambio queda solo en la tabla de sucursales.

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
| `accountType` | Texto | No | Tipo de la cuenta bancaria nueva. |
| `accountNumber` | Texto | No | Número de la cuenta bancaria nueva. |
| `bankId` | Texto | No | Banco de la cuenta nueva. |

> **Nota.** El servicio no valida ningún campo: guarda los tres tal como llegan y los sobrescribe siempre. Si alguno no llega, envía un valor nulo a la tabla.

```json
{
  "accountType": "TIPO-CUENTA-EJEMPLO",
  "accountNumber": "0000000002",
  "bankId": "0000"
}
```

## Respuestas

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

| HTTP | `statusCode` | Cuándo ocurre | Qué pasa con la sucursal |
|---|---|---|---|
| 200 | `"200"` | La cuenta se actualizó. | Se actualiza. |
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

- **Tabla de sucursales.** Actualiza `accountType`, `accountNumber`, `bankId` y `updatedAt` de la sucursal.
- **Servicio externo de registro.** Nada: no se le envía el cambio. Ese servicio conserva la cuenta que recibió al registrar la sucursal.
- **Colas.** No publica mensajes.

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Cambio de cuenta de una sucursal
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de sucursales
  C->>S: POST con el merchantId y la cuenta nueva
  S->>D: Busca por merchantId
  D-->>S: Sucursal o nada
  alt Encontrada
    S->>D: Guarda la cuenta nueva
    S-->>C: statusCode 200
  else No encontrada
    S-->>C: HTTP 400
  end
```

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al cambiar la cuenta de una sucursal
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C["Busca por merchantId en merchant-index"]
  C --> D{"¿Falló la búsqueda?"}
  D -->|Sí| E500["HTTP 500"]
  D -->|No| F{"¿Encontró la sucursal?"}
  F -->|No| R400["HTTP 400, statusCode 400"]
  F -->|Sí| G["Escribe la fila con la cuenta nueva"]
  G --> H{"¿Se guardó?"}
  H -->|No| E500
  H -->|Sí| R200["HTTP 200, statusCode 200"]
```

### Pasos

1. Busca el `merchantId` en el índice `merchant-index` y toma la primera fila que devuelve la búsqueda.
2. Si no hay ninguna, responde HTTP 400.
3. A esa fila le cambia `accountType`, `accountNumber`, `bankId` y `updatedAt` (fecha actual, formato `yyyy-MM-dd'T'HH:mm:ss.SSS`).
4. Vuelve a escribir la fila completa en la tabla.

### Lo que se envía al servicio externo

No aplica: este endpoint no llama al servicio externo.

## Por validar

> **Por validar.** Si un campo nulo borra el valor guardado o lo deja como estaba. Depende del modo de actualización de DynamoDB, que el servicio no fija.

> **Por validar.** Si basta con cambiar la cuenta en la tabla para que los pagos lleguen a la cuenta nueva. El servicio externo de registro no recibe el cambio, así que podría seguir usando la cuenta original.

## Código

- Controlador: [BranchController.java · 58-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L58-L64)
- Handler: [UpdateBranchAccountByMerchantIdHandler.java · 21-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UpdateBranchAccountByMerchantIdHandler.java#L21-L37)
- Repositorio: [BranchProfileDynamoRepository.java · 84-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L84-L100)
- Repositorio: [BranchProfileDynamoRepository.java · 102-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L102-L110)
