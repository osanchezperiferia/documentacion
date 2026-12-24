---
title: Consultar estado de inscripción
summary: Devuelve en qué paso va la inscripción del QR de un comercio, a partir de la cabecera idcommerce.
---
# Consultar estado de inscripción

Devuelve en qué paso va la inscripción del QR de un comercio. Solo lee la tabla de inscripciones.

`GET /v1/qr`

## Entrada

No lleva parámetros ni body.

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `idcommerce` | Cabecera | Identificador del comercio, el mismo `idCommerce` de sus filas de inscripción | `MER-001` |

**Entrada · lo que recibe**

```
GET /v1/qr
idcommerce: MER-001
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | El comercio tiene filas de inscripción. Responde `status` y `updateDate` de una de ellas, y `description` si esa fila lo tiene |
| 200 | — | El comercio no tiene filas. Solo responde `description`: `CAN NOT FIND QR REGISTRATION` |
| 412 | `"01"` | Falta la cabecera `idcommerce` o llega vacía. `message`: `INVALID COMMERCE ID` |
| 500 | — | Falló la consulta a la tabla |

Si el comercio tiene varias filas, devuelve la de `status` más alto, comparado como texto, y no la más reciente. Por eso un intento nuevo que se detenga en `02` no tapa una inscripción anterior que llegó a `06`, y un QR físico (`19`) queda por encima de cualquier paso de la inscripción. El significado de cada código está en [Códigos de estado](../../procesos/inscripcion-qr.md#códigos-de-estado). [QrTraceRegisterDaoDynamodb.java · 51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrTraceRegisterDaoDynamodb.java#L51)

Si dos filas tienen el mismo `status`, por ejemplo dos inscripciones que llegaron a `06`, devuelve la más antigua. La consulta a `registry-index` no pide otro orden, así que DynamoDB entrega las filas de menor a mayor `updateDate`, y `Stream.max` conserva la primera de las empatadas. [QrTraceRegisterDaoDynamodb.java · 42-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrTraceRegisterDaoDynamodb.java#L42-L51)

> **Advertencia.** `statusCode` no llega a la respuesta. El código lo lee de `registry-index`, que no lo proyecta. Las dos tablas siguientes dicen qué guarda la fila; para ver el `statusCode` de un `05` hay que leerla en la tabla. Confirmado en AWS con `describe-table` el 2026-12-24, en el ambiente de desarrollo.

En la fila, `description` y `statusCode` solo traen valor en dos pasos.

| `status` | `description` | `statusCode` | Evidencia |
|---|---|---|---|
| `04` | La llave (`key`) que el servicio externo asignó al QR | — | [RegisterQrHandler.java · 192-197](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L192-L197) |
| `05` | El mensaje de error, según la causa (ver la tabla siguiente) | Un código HTTP, como texto, según la causa | [RegisterQrHandler.java · 174-181](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L174-L181) |

En el `05`, `description` y `statusCode` dependen de cómo terminó la llamada al servicio externo:

| Cómo terminó la llamada | `statusCode` | `description` | Evidencia |
|---|---|---|---|
| Respondió un código HTTP de 400 o mayor | Ese código | El mensaje del error HTTP que arma Micronaut, no el cuerpo de la respuesta | [RegisterQrConsumerHttp.java · 58-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L58-L60) |
| Respondió otro código distinto de 201 | Ese código | El `StatusDesc` de la respuesta, o `Unknown error from provider` si no viene | [RegisterQrConsumerHttp.java · 91-105](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L91-L105) |
| Respondió 201 sin `MerchantID`, o con `MerchantID` vacío | `"206"` | `Missing MerchantID in response` | [RegisterQrConsumerHttp.java · 108-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L108-L124) |
| La respuesta no es JSON | `"400"` | El mensaje del error de lectura | [RegisterQrConsumerHttp.java · 62-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L62-L64) |
| Se agotó el tiempo de lectura | `"408"` | El mensaje del error | [RegisterQrConsumerHttp.java · 66-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L66-L70) |
| Cualquier otro fallo, como no poder conectar | `"500"` | El mensaje del error, o `unknown error` si no tiene | [RegisterQrConsumerHttp.java · 66-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L66-L70), [RegisterQrConsumerHttp.java · 134-141](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RegisterQrConsumerHttp.java#L134-L141) |

En todos los casos, si el mensaje contiene `queryCommerce-> Mensaje->` y `AdditionalStatus`, se guarda solo el texto entre los dos. [QRRegistrationErrorMessageTraceFactory.java · 20-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRRegistrationErrorMessageTraceFactory.java#L20-L29)

`updateDate` es un número: el momento en que se escribió la fila, en milisegundos desde 1970.

### Ejemplos

**Salida · lo que responde** cuando la inscripción terminó:

```json
{
  "status": "06",
  "updateDate": 1796896800000
}
```

**Salida · lo que responde** cuando el servicio externo rechazó el registro. El texto de `description` es de ejemplo:

```json
{
  "status": "05",
  "updateDate": 1796896800000,
  "description": "Mensaje de error del servicio externo"
}
```

**Salida · lo que responde** cuando el comercio no tiene inscripción:

```json
{
  "description": "CAN NOT FIND QR REGISTRATION"
}
```

**Salida · lo que responde** sin la cabecera `idcommerce`: HTTP 412.

```json
{
  "statusCode": "01",
  "message": "INVALID COMMERCE ID"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta del estado de inscripción del QR de un comercio
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant D as Tabla de inscripciones
  C->>S: GET con la cabecera idcommerce
  alt Cabecera ausente o vacía
    S-->>C: HTTP 412, statusCode 01
  else Llega el comercio
    S->>D: Busca el idCommerce en registry-index
    D-->>S: Todas las filas del comercio, o ninguna
    alt Encontró filas
      S-->>C: HTTP 200 con la fila de status más alto
    else No encontró ninguna
      S-->>C: HTTP 200 con CAN NOT FIND QR REGISTRATION
    end
  end
```

**Paso a paso del diagrama**

1. El cliente pide el estado; el controlador lee la cabecera `idcommerce` y la pasa al handler, que la pasa al servicio. [RegisterQrController.java · 54-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrController.java#L54-L64), [RetrieveRegisterQrStatusHandler.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RetrieveRegisterQrStatusHandler.java#L30-L33)
2. Si el valor está vacío o no llegó, el servicio lanza un error que el manejador de excepciones convierte en HTTP 412. [RetrieveRegisterQrStatusService.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RetrieveRegisterQrStatusService.java#L38-L42), [QrRegisterStatusExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/QrRegisterStatusExceptionHandler.java#L28-L38)
3. El DAO consulta el índice `registry-index` con el `idCommerce`. [QrTraceRegisterDaoDynamodb.java · 42-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrTraceRegisterDaoDynamodb.java#L42-L48) Ficha en el diccionario de datos: [Tabla de inscripciones](../../arquitectura/datos.md#tabla-de-inscripciones).
4. Lee todas las filas del comercio, de todas las páginas del resultado. [QrTraceRegisterDaoDynamodb.java · 49-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrTraceRegisterDaoDynamodb.java#L49-L50)
5. Se queda con la fila de `status` más alto y responde sus campos. `statusCode` llega vacío del índice y no aparece. [QrTraceRegisterDaoDynamodb.java · 51-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrTraceRegisterDaoDynamodb.java#L51-L57)
6. Sin filas, el servicio responde solo `description` con `CAN NOT FIND QR REGISTRATION`. [RetrieveRegisterQrStatusService.java · 44-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RetrieveRegisterQrStatusService.java#L44-L48)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar el estado de inscripción
  A["Llega la petición"] --> B{"¿Llegó idcommerce con valor?"}
  B -->|No| R412["HTTP 412, statusCode 01"]
  B -->|Sí| C["Busca el idCommerce en registry-index"]
  C --> D{"¿Falló la consulta?"}
  D -->|Sí| E500["HTTP 500"]
  D -->|No| F{"¿Encontró filas?"}
  F -->|No| RNF["HTTP 200, CAN NOT FIND QR REGISTRATION"]
  F -->|Sí| G["Elige la fila de status más alto"]
  G --> H{"¿Qué status tiene?"}
  H -->|"04"| R04["HTTP 200 con status, updateDate y la llave en description"]
  H -->|"05"| R05["HTTP 200 con status, updateDate, y el error en description"]
  H -->|"Otro"| ROTRO["HTTP 200 con status y updateDate"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET`, lee la cabecera `idcommerce` y llama a un método privado que lleva `@InboundTrace` con la etiqueta `/qr` | [RegisterQrController.java · 54-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrController.java#L54-L64) |
| Handler | Pasa el comercio al servicio | [RetrieveRegisterQrStatusHandler.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RetrieveRegisterQrStatusHandler.java#L30-L33) |
| Servicio de dominio | Valida que llegue el comercio, pide su estado al DAO y arma la respuesta cuando no hay filas | [RetrieveRegisterQrStatusService.java · 31-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RetrieveRegisterQrStatusService.java#L31-L48) |
| DAO | Consulta `registry-index` y elige la fila de `status` más alto | [QrTraceRegisterDaoDynamodb.java · 38-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrTraceRegisterDaoDynamodb.java#L38-L59) |
| Tabla de inscripciones | Se lee por el índice `registry-index`; no se modifica. Ver [Dónde se guarda el estado](../../procesos/inscripcion-qr.md#dónde-se-guarda-el-estado) | [QrTraceRegisterDynamodbTable.java · 47-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L47-L62) |
| Manejador de excepciones | Convierte el comercio vacío en HTTP 412 con `statusCode` y `message` | [QrRegisterStatusExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/QrRegisterStatusExceptionHandler.java#L28-L38) |
| Estados de error | Define el código `01`. También define `02` y `03`, que este endpoint no devuelve | [QrRegisterStatusState.java · 16-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/exception/QrRegisterStatusState.java#L16-L18) |
| Respuesta | Define `status`, `updateDate`, `description` y `statusCode`. El último no llega, por la proyección del índice | [QrRegisterStatusDto.java · 16-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/QrRegisterStatusDto.java#L16-L22) |
