---
title: Consultar estado de devolución
summary: Devuelve la fila más reciente de la tabla de devoluciones de un comercio, con su código de estado.
---
# Consultar estado de devolución

Devuelve el estado de la última devolución de un comercio: la fila más reciente que tiene en la tabla de devoluciones. No recibe la transacción, así que responde con la última fila del comercio, sea de la devolución que sea.

`GET /v1/qr/transaction`

## Entrada

No recibe body.

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `idCommerce` | Cabecera | Identificador del comercio, el mismo `idCommerce` de sus filas de devolución. Obligatoria: si falta, Micronaut responde HTTP 400 | `COM-001` |

El nombre de la cabecera sale del parámetro del controlador, y Micronaut también la acepta como `id-commerce`. Como toda cabecera HTTP, no distingue mayúsculas de minúsculas. [QrReturnStatusController.java · 52-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrReturnStatusController.java#L52-L57)

**Entrada · lo que recibe**

```
GET /v1/qr/transaction
idCommerce: COM-001
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Responde HTTP 200 también cuando no encuentra nada, y lo dice en `description`.

### Respuestas

| HTTP | Cuerpo | Cuándo ocurre |
|---|---|---|
| 200 | La fila más reciente: `status`, `updateDate`, `idCommerce`, `value`, `motive` y, si la tiene, `description` | El comercio tiene filas en la tabla de devoluciones |
| 200 | Solo `description`: `CAN NOT FIND QR RETURN STATUS` | El comercio no tiene filas |
| 500 | — | Falló la consulta a DynamoDB |

[QrReturnStatusService.java · 20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrReturnStatusService.java#L20), [QrReturnStatusService.java · 32-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrReturnStatusService.java#L32-L40), [QrReturnStatusDto.java · 14-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/QrReturnStatusDto.java#L14-L24)

| Campo | Tipo | Qué es |
|---|---|---|
| `status` | Texto | Código de estado: `01` empezó, `02` enviada al servicio externo, `03` hecha y `04` falló. Ver [Códigos de estado](../../procesos/devolucion-qr.md#códigos-de-estado) |
| `updateDate` | Número | Momento en que se escribió la fila, en milisegundos desde 1970 |
| `idCommerce` | Texto | El comercio consultado |
| `value` | Número decimal | Valor de la devolución, tal como llegó en el mensaje de la cola |
| `motive` | Texto | Motivo de la devolución, tal como llegó en el mensaje de la cola |
| `description` | Texto | Descripción del error. Solo la tiene el primer `04`, que nunca es el más reciente (ver [Cómo funciona](#cómo-funciona)) |
| `clientTransactionId` | Texto | Está en la respuesta, pero el servicio lo escribe nulo o vacío, así que no aparece |

> **Por validar.** Si `motive` es el `value` de la [lista de motivos](listar-motivos.md), como `001`. El código solo copia lo que llega en el mensaje de la cola. Se resolvería con el equipo del portal.

### Ejemplos

**Salida · lo que responde** cuando encuentra filas. Los valores son de ejemplo:

```json
{
  "status": "03",
  "updateDate": 1733800000000,
  "idCommerce": "COM-001",
  "value": 50000.0,
  "motive": "001"
}
```

**Salida · lo que responde** cuando el comercio no tiene filas: HTTP 200.

```json
{
  "description": "CAN NOT FIND QR RETURN STATUS"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta del estado de devolución de un comercio
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de devoluciones
  C->>S: GET con la cabecera idCommerce
  S->>D: Busca el idCommerce en transaction-index, de mayor a menor
  D-->>S: Primera página de filas
  S->>S: Elige la fila con el updateDate más alto
  S-->>C: HTTP 200 con esa fila, o con CAN NOT FIND QR RETURN STATUS
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` con `idCommerce`. El controlador lleva `@InboundTrace`, que registra ese valor, y llama al handler. [QrReturnStatusController.java · 52-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrReturnStatusController.java#L52-L57), [QrReturnStatusHandler.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrReturnStatusHandler.java#L29-L32)
2. El DAO consulta el índice `transaction-index` con el `idCommerce`, en orden descendente de su clave de orden. [QrReturnStatusDaoDynamodb.java · 37-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrReturnStatusDaoDynamodb.java#L37-L44), [QrReturnStatusDaoDynamodb.java · 78-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrReturnStatusDaoDynamodb.java#L78-L95)
3. Toma solo la primera página que devuelve DynamoDB. Si no hay página o viene vacía, devuelve nulo. [QrReturnStatusDaoDynamodb.java · 46-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrReturnStatusDaoDynamodb.java#L46-L58)
4. De esa página elige la fila con el `updateDate` más alto y la convierte en la respuesta. [QrReturnStatusDaoDynamodb.java · 60-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrReturnStatusDaoDynamodb.java#L60-L75)
5. Si el DAO devolvió nulo, el servicio responde solo con `description`; si no, con la fila. [QrReturnStatusService.java · 32-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrReturnStatusService.java#L32-L40)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar el estado de devolución
  A["Llega la petición"] --> B{"¿Trae la cabecera idCommerce?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C["Consulta transaction-index"]
  C --> D{"¿Respondió DynamoDB?"}
  D -->|No| R500["HTTP 500"]
  D -->|Sí| E{"¿La primera página trae filas?"}
  E -->|No| RNF["HTTP 200 con CAN NOT FIND QR RETURN STATUS"]
  E -->|Sí| F["Elige la de updateDate más alto"]
  F --> R200["HTTP 200 con esa fila"]
```

Tres cosas que salen de ese recorrido:

- **No muestra la causa de un error.** Cuando una devolución falla, el proceso de la cola escribe un `04` con la descripción y enseguida otro `04` sin ella. La consulta devuelve el segundo, así que `description` no llega. [GiveBackQrHandler.java · 218-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L218-L248)
- **Mira solo la primera página.** El índice ordena por código de estado y luego por fecha (`04#…` antes que `03#…`). Si un comercio tuviera más filas de las que caben en una página de DynamoDB (hasta 1 MB), la más reciente podría quedar fuera. [QrReturnStatusDaoDynamodb.java · 46-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrReturnStatusDaoDynamodb.java#L46-L52), [QrTraceGiveBackService.java · 47-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceGiveBackService.java#L47-L52)
- **El manejador de su error no se usa.** Existe un manejador que respondería HTTP 412 con `CAN NOT FIND QR RETURN STATUS`, pero esta consulta nunca lanza esa excepción: el caso vacío sale como HTTP 200. [QrReturnStatusExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/QrReturnStatusExceptionHandler.java#L28-L38)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` con la cabecera y lleva `@InboundTrace` con la etiqueta `/qr/transaction`. Su descripción en OpenAPI está cruzada con la de la lista de motivos: dice `QR reverse causal motive` | [QrReturnStatusController.java · 38-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrReturnStatusController.java#L38-L57), [CommonConstant.java · 22-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L22-L25) |
| Handler | Pasa el `idCommerce` al servicio | [QrReturnStatusHandler.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrReturnStatusHandler.java#L29-L32) |
| Servicio de dominio | Devuelve la fila o la respuesta de no encontrado | [QrReturnStatusService.java · 32-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrReturnStatusService.java#L32-L40) |
| DAO | Consulta `transaction-index` y elige la fila más reciente de la primera página | [QrReturnStatusDaoDynamodb.java · 37-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrReturnStatusDaoDynamodb.java#L37-L95) |
| Tabla de devoluciones | Ver [Dónde se guarda el estado](../../procesos/devolucion-qr.md#dónde-se-guarda-el-estado) | [QrTraceGiveBackDynamodbTable.java · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L24) |
| Respuesta | Los siete campos de la fila | [QrReturnStatusDto.java · 14-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/QrReturnStatusDto.java#L14-L24) |
