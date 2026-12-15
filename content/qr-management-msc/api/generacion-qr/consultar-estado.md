---
title: Consultar estado
summary: Devuelve la última traza de generación QR guardada para un comercio.
---
# Consultar estado

Devuelve la última traza guardada para un comercio en la tabla de trazas de generación QR. Sirve para saber en qué paso va la generación que inició la cola o cuál fue la última URL de tarjeta de exhibición que se pidió. El comercio llega en la cabecera `idcommerce`, y el servicio busca la traza más reciente por el índice `generate-index`.

Solo lee la tabla: no llama a otros servicios ni cambia datos.

`GET /v1/qr/qrcode`

## Entrada

No lleva parámetros de ruta o consulta ni body.

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idcommerce` | Texto | Sí | Identificador del comercio cuya última traza se consulta |

El controlador lee la cabecera a mano, así que Micronaut no la exige: si falta, la validación del servicio responde con el código `01`. [GenerationQrController.java · 52-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L52-L57)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Hay al menos una traza del comercio. Devuelve la más reciente |
| 412 | `"01"` | `idcommerce` no llega, está vacío o solo tiene espacios. La respuesta no trae `message` |
| 412 | `"02"` | El comercio no tiene trazas. La respuesta no trae `message` |
| 500 | — | Falla la consulta a la tabla. Responde el manejador general |

Las respuestas 412 no traen `message` porque la excepción se crea sin mensaje y Micronaut omite los campos nulos. Los textos de `QrGenerationStatusState` (`INVALID COMMERCE ID` y `CAN NOT FIND QR GENERATION`) no llegan al cliente. Ver [Inconsistencias](../../configuracion/inconsistencias.md). [QrGenerationStatusExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/QrGenerationStatusExceptionHandler.java#L26-L35), [QrGenerationStatusException.java · 19-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/exception/QrGenerationStatusException.java#L19-L22), [QrGenerationStatusState.java · 16-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/exception/QrGenerationStatusState.java#L16-L17)

| Campo | Tipo | Qué es |
|---|---|---|
| `status` | Texto | Código del último paso. Ver la tabla de estados |
| `updateDate` | Número | Momento de la traza, en milisegundos desde 1970 |
| `description` | Texto | Motivo del error. Solo aparece en el estado `11` |
| `bankId` | Texto | Banco del mensaje de la cola. Solo aparece en el estado `11` |

[QrGenerationStatusDto.java · 14-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/dto/QrGenerationStatusDto.java#L14-L22)

| `status` | Qué significa | Quién lo escribe |
|---|---|---|
| `08` | Llegó el mensaje de la cola y empezó la generación | [Generación de QR](../../procesos/generacion-qr.md) |
| `09` | Se va a llamar al servicio de generación | [Generación de QR](../../procesos/generacion-qr.md) |
| `10` | El servicio de generación entregó el QR | [Generación de QR](../../procesos/generacion-qr.md) |
| `11` | La generación falló | [Generación de QR](../../procesos/generacion-qr.md) |
| `12` | Se encoló la actualización del comercio | [Generación de QR](../../procesos/generacion-qr.md) |
| `13` | Falló el encolado de la actualización del comercio | [Generación de QR](../../procesos/generacion-qr.md) |
| `17` | Se creó una URL de consulta de la tarjeta de exhibición | [Crear URL de consulta](../tarjeta-exhibicion/crear-url-de-consulta.md) |
| `18` | Se creó una URL de carga de la tarjeta de exhibición | [Crear URL de carga](../tarjeta-exhibicion/crear-url-de-carga.md) |

[CommonConstant.java · 90-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/constants/CommonConstant.java#L90-L97)

### Ejemplos

**Salida · lo que responde** cuando la última traza es un éxito:

```json
{
  "status": "10",
  "updateDate": 1792780200000
}
```

**Salida · lo que responde** cuando la última traza es un error de generación:

```json
{
  "status": "11",
  "updateDate": 1792780200000,
  "description": "<StatusDesc del servicio de generación>",
  "bankId": "0097"
}
```

**Salida · lo que responde** cuando el comercio no tiene trazas:

```json
{
  "statusCode": "02"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta del último estado de generación QR
  autonumber
  participant C as Cliente
  participant S as QR Management MSC
  participant D as Tabla de trazas
  C->>S: GET /v1/qr/qrcode con idcommerce
  S->>S: Valida que idcommerce tenga texto
  alt Sin texto
    S-->>C: HTTP 412 con statusCode 01
  else Con texto
    S->>D: Query a generate-index, orden descendente, límite 1
    D-->>S: Página de resultados
    alt Sin filas
      S-->>C: HTTP 412 con statusCode 02
    else Con una fila
      S-->>C: HTTP 200 con la traza
    end
  end
```

**Paso a paso del diagrama**

1. El controlador lee la cabecera `idcommerce` y llama al handler. [GenerationQrController.java · 52-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L52-L62)
2. El servicio comprueba que el comercio tenga texto. [RetrieveGenerationQrStatusService.java · 41-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/RetrieveGenerationQrStatusService.java#L41-L45)
3. Sin texto, lanza la excepción con el estado `01`, y el manejador responde 412. [RetrieveGenerationQrStatusService.java · 42-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/RetrieveGenerationQrStatusService.java#L42-L44), [QrGenerationStatusExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/QrGenerationStatusExceptionHandler.java#L26-L35)
4. El DAO consulta el índice `generate-index` por `idCommerce`, de la fecha más reciente a la más antigua. [QrTraceGenerationDaoDynamodb.java · 69-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L69-L87)
5. Lee la primera página de resultados. [QrTraceGenerationDaoDynamodb.java · 43-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L43-L57)
6. Sin filas, el servicio lanza la excepción con el estado `02`. [RetrieveGenerationQrStatusService.java · 47-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/RetrieveGenerationQrStatusService.java#L47-L51)
7. Con una fila, devuelve sus cuatro campos. [QrTraceGenerationDaoDynamodb.java · 59-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L59-L66)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar el estado de generación QR
  A["Llega la petición"] --> B{"¿idcommerce tiene texto?"}
  B -->|No| B1["HTTP 412, statusCode 01"]
  B -->|Sí| C["Query a generate-index"]
  C --> D{"¿La consulta funcionó?"}
  D -->|No| D1["HTTP 500"]
  D -->|Sí| E{"¿Hay una página con filas?"}
  E -->|No| E1["HTTP 412, statusCode 02"]
  E -->|Sí| F["HTTP 200 con status y updateDate"]
  F --> G{"¿La traza trae descripción y banco?"}
  G -->|Sí| H["También devuelve description y bankId"]
  G -->|No| I["Los omite"]
```

### Consulta a la tabla de trazas

Ficha en el diccionario de datos: [Tabla de trazas](../../arquitectura/datos.md#tabla-de-trazas).

- **Tabla e índice:** `dale-portal_generations_qr`, índice `generate-index`. [QrTraceGenerationDynamodbTable.java · 27-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L27-L31)
- **Condición:** `idCommerce` igual al valor de la cabecera. Es la llave de partición del índice. [QrTraceGenerationDaoDynamodb.java · 79-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L79-L86), [QrTraceGenerationDynamodbTable.java · 47-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L47-L51)
- **Orden y límite:** `scanIndexForward` en `false`, así que empieza por el `updateDate` más alto, y `limit` 1. [QrTraceGenerationDaoDynamodb.java · 81-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L81-L84), [QrTraceGenerationDynamodbTable.java · 63-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L63-L67)
- **Lectura:** eventual, con `consistentRead` en `false`. Una traza recién escrita puede tardar en aparecer. [QrTraceGenerationDaoDynamodb.java · 84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L84)
- **Qué lee:** `status`, `updateDate`, `description` y `bankId` del primer elemento. [QrTraceGenerationDaoDynamodb.java · 59-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L59-L66)

> **Por validar.** El código lee `status`, `description` y `bankId` desde el índice, pero el repositorio no define qué atributos proyecta `generate-index`. Si el índice solo proyecta las llaves, esos campos llegan vacíos y no aparecen en la respuesta.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `GenerationQrController` | Recibe `GET /v1/qr/qrcode`, lee `idcommerce` y registra la entrada | [GenerationQrController.java · 52-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/GenerationQrController.java#L52-L62) |
| `RetrieveGenerationQrStatusHandler` | Pasa el comercio al servicio | [RetrieveGenerationQrStatusHandler.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/RetrieveGenerationQrStatusHandler.java#L30-L33) |
| `RetrieveGenerationQrStatusService` | Valida el comercio y la existencia de la traza | [RetrieveGenerationQrStatusService.java · 32-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/RetrieveGenerationQrStatusService.java#L32-L51) |
| `QrTraceGenerationDaoDynamodb` | Consulta el índice y arma la respuesta | [QrTraceGenerationDaoDynamodb.java · 36-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/QrTraceGenerationDaoDynamodb.java#L36-L87) |
| `QrTraceGenerationDynamodbTable` | Define la tabla, sus llaves y el índice | [QrTraceGenerationDynamodbTable.java · 25-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L25-L51) |
| `QrGenerationStatusDto` | Respuesta con los cuatro campos | [QrGenerationStatusDto.java · 14-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/dto/QrGenerationStatusDto.java#L14-L22) |
| `QrGenerationStatusException` | Lleva el estado `01` o `02`, sin mensaje | [QrGenerationStatusException.java · 19-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/exception/QrGenerationStatusException.java#L19-L22) |
| `QrGenerationStatusExceptionHandler` | Responde 412 con el código del estado | [QrGenerationStatusExceptionHandler.java · 20-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/QrGenerationStatusExceptionHandler.java#L20-L36) |
| `GeneralExceptionHandler` | Responde 500 ante una excepción sin manejador propio | [GeneralExceptionHandler.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/GeneralExceptionHandler.java#L19-L31) |
