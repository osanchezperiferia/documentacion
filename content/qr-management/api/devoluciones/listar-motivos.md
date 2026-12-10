---
title: Listar motivos de devolución
summary: Devuelve la lista de motivos de devolución que tiene la configuración del servicio, cada uno con un código por posición.
---
# Listar motivos de devolución

Devuelve la lista de motivos por los que se puede pedir una devolución. Los motivos no están en una tabla: salen de una propiedad de configuración, y el código de cada uno se arma con su posición en la lista.

`GET /v1/qr/transaction/motive`

## Entrada

No recibe cabeceras propias, parámetros ni body.

**Entrada · lo que recibe**

```
GET /v1/qr/transaction/motive
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Responde siempre HTTP 200 con una lista JSON.

### Respuestas

| HTTP | Cuerpo | Cuándo ocurre |
|---|---|---|
| 200 | Lista de motivos, cada uno con `label` y `value` | Siempre |

| Campo | Tipo | Qué es |
|---|---|---|
| `label` | Texto | El texto del motivo, tal como está en la propiedad |
| `value` | Texto | `00` seguido de la posición del motivo en la lista, empezando en 1 |

[MotiveQrService.java · 21-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/MotiveQrService.java#L21-L29), [MotiveQrModel.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/MotiveQrModel.java#L18-L22)

### Ejemplos

**Salida · lo que responde.** Los textos son de ejemplo: los reales están en la configuración de cada ambiente.

```json
[
  { "label": "Producto no entregado", "value": "001" },
  { "label": "Cobro duplicado", "value": "002" },
  { "label": "Valor incorrecto", "value": "003" }
]
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Lista de motivos de devolución
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant P as Configuración
  P-->>S: Propiedad reverse-causal, al crear el servicio
  C->>S: GET /v1/qr/transaction/motive
  S->>S: Separa la propiedad por comas y numera cada parte
  S-->>C: HTTP 200 con la lista de label y value
```

**Paso a paso del diagrama**

1. Micronaut inyecta en el servicio la propiedad `reverse-causal`: un texto con los motivos separados por comas. No está en el repositorio, así que viene de la configuración externa del ambiente. [MotiveQrService.java · 21-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/MotiveQrService.java#L21-L22)
2. El cliente envía el `GET`. El controlador lleva `@InboundTrace` y llama al handler, que llama al servicio. [MotiveQrController.java · 52-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/MotiveQrController.java#L52-L57), [MotiveQrHandler.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/MotiveQrHandler.java#L30-L33)
3. El servicio separa el texto por comas. Cada parte es un `label`, y su `value` es `00` más su posición. [MotiveQrService.java · 24-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/MotiveQrService.java#L24-L29)
4. Responde HTTP 200 con la lista, en el mismo orden de la propiedad.

### Flujo

```mermaid
flowchart TD
  accTitle: Cómo se arma cada motivo de la lista
  A["Llega la petición"] --> B["Separa reverse-causal por comas"]
  B --> C["Toma la siguiente parte"]
  C --> D{"¿Su posición es menor que 10?"}
  D -->|Sí| E["value de 3 dígitos: 001 a 009"]
  D -->|No| F["value de 4 dígitos: 0010, 0011…"]
  E --> G{"¿Quedan partes?"}
  F --> G
  G -->|Sí| C
  G -->|No| H["HTTP 200 con la lista"]
```

Dos cosas que salen de ese recorrido:

- **El código depende del orden.** Si se cambia el orden de la propiedad o se quita un motivo, los motivos que siguen cambian de `value`.
- **No recorta espacios.** Si la propiedad tiene un espacio después de la coma, el `label` empieza con ese espacio. [MotiveQrService.java · 25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/MotiveQrService.java#L25)

Con más de nueve motivos, desde el décimo el `value` pasa a tener cuatro dígitos (`0010`), porque el código antepone `00` a la posición. [MotiveQrService.java · 26-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/MotiveQrService.java#L26-L28)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y lleva `@InboundTrace` con la etiqueta `/qr/transaction/motive`. Su descripción en OpenAPI está cruzada con la de la consulta del estado: dice `Find QR return status` | [MotiveQrController.java · 38-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/MotiveQrController.java#L38-L57), [CommonConstant.java · 22-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L22-L25) |
| Handler | Pasa la llamada al servicio | [MotiveQrHandler.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/MotiveQrHandler.java#L30-L33) |
| Servicio de dominio | Lee la propiedad `reverse-causal` y arma la lista | [MotiveQrService.java · 21-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/MotiveQrService.java#L21-L29) |
| Respuesta | `label` y `value` por motivo | [MotiveQrModel.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/MotiveQrModel.java#L18-L22) |
