---
title: Consultar estado
summary: Devuelve la última traza de generación QR guardada para un comercio.
---
# Consultar estado

Devuelve la última traza de generación QR de un comercio. El comercio llega en una cabecera y la consulta usa el índice de la tabla de trazas.

`GET /v1/qr/qrcode`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idcommerce` | Texto | Sí | Identificador del comercio cuya última traza se consulta |

No lleva parámetros de ruta, consulta ni body.

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Hay una traza. Devuelve su estado, fecha, descripción y banco |
| 412 | `01` | `idcommerce` está vacío o no tiene texto |
| 412 | `02` | No hay filas para el comercio |
| 500 | — | Ocurre una excepción no controlada |

### Ejemplos

**Salida · lo que responde** cuando hay traza:

```json
{
  "status": "10",
  "updateDate": 1792780200000,
  "description": null,
  "bankId": "0097"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta del último estado QR
  autonumber
  participant C as Cliente
  participant S as QR Management MSC
  participant D as Tabla de trazas
  C->>S: GET con idcommerce
  S->>S: Valida idcommerce
  alt Vacío
    S-->>C: HTTP 412, código 01
  else Con valor
    S->>D: Consulta generate-index
    alt Sin fila
      S-->>C: HTTP 412, código 02
    else Con fila
      S-->>C: HTTP 200, estado
    end
  end
```

**Paso a paso del diagrama**

1. El controlador toma `idcommerce` de las cabeceras y llama al handler. [GenerationQrController.java · 51-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L51-L61)
2. El servicio rechaza un valor vacío con el estado `01`. [RetrieveGenerationQrStatusService.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/RetrieveGenerationQrStatusService.java#L32-L45)
3. El DAO consulta `generate-index`, en orden descendente y con límite uno. [QrTraceGenerationDaoDynamodb.java · 69-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L69-L86)
4. Si no encuentra una fila, el servicio devuelve el estado `02`. [RetrieveGenerationQrStatusService.java · 47-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/RetrieveGenerationQrStatusService.java#L47-L50)
5. Si encuentra una fila, devuelve sus cuatro campos. [QrTraceGenerationDaoDynamodb.java · 59-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L59-L66)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar el estado QR
  A["Llega idcommerce"] --> B{"¿Tiene texto?"}
  B -->|No| C["HTTP 412, código 01"]
  B -->|Sí| D["Consulta generate-index"]
  D --> E{"¿Hay una fila?"}
  E -->|No| F["HTTP 412, código 02"]
  E -->|Sí| G["HTTP 200 con el estado"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe la ruta y toma `idcommerce` | [GenerationQrController.java · 51-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L51-L61) |
| Handler | Entrega el comercio al servicio | [RetrieveGenerationQrStatusHandler.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/RetrieveGenerationQrStatusHandler.java#L30-L33) |
| Servicio | Valida el valor y controla ausencia de traza | [RetrieveGenerationQrStatusService.java · 32-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/RetrieveGenerationQrStatusService.java#L32-L50) |
| DAO | Consulta DynamoDB por el índice de generación | [QrTraceGenerationDaoDynamodb.java · 36-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L36-L86) |
