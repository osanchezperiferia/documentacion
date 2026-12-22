---
title: Registrar producto
summary: Registra un producto nuevo del comercio del usuario y deja un evento de analítica.
---
# Registrar producto

Registra un producto nuevo en el comercio del usuario que llama, con su estado, su modelo, sus medios de pago y, si aplica, su sitio. Si ese producto ya existe en el comercio con el mismo sitio, no lo cambia y responde un error. Cada intento que llega a guardar, bien o mal, deja un evento de analítica.

`POST /product`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatoria | Qué es |
|---|---|---|---|
| `Application` | Texto | Sí | Aplicación que llama. Debe ser uno de los valores de `validate-header.application`; si no, responde `4100`. [HeadersModel.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/HeadersModel.java#L31-L39) |
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. Con él se lee el usuario en Redis y, de él, el comercio. Sin él, responde `4109`. [ProductManagementService.java · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L64) |
| `x-request-id` | Texto | No | Identificador de la petición. Solo viaja en el evento de analítica. [HeadersMapper.java · 33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/mapper/HeadersMapper.java#L33) |

El controlador pasa todas las cabeceras a minúsculas y toma el primer valor de cada una; por eso el nombre no distingue mayúsculas. [ProductManagementController.java · 179-185](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L179-L185)

### Body

El producto va dentro de `data`. [GenericDataRequest.java · 20-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/data/GenericDataRequest.java#L20-L23)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `data` | Objeto | Sí | El producto. Sin él, la petición falla con HTTP 500 (ver [Cómo responde la API](../index.md#cómo-responde-la-api)) |
| `data.product` | Texto | Sí | Producto: `QR`, `Link`, `PasarelaWebCheckout`, `PasarelaAPI`, `MicrositioAbierto` o `MicrositioCerrado`. [ProductManagement.java · 61-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L61-L63) |
| `data.state` | Texto | Sí | Estado: `Solicitado`, `Vinculado` o `Activo`. [ProductManagement.java · 65-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L65-L67) |
| `data.model` | Texto | Sí, salvo en `QR` | Modelo: `Agregador` o `Gateway`. En `QR` no se envía. [ProductManagement.java · 72-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L72-L74) |
| `data.paymentMethods` | Lista de textos | Sí, salvo en `QR` | Medios de pago, cada uno `Efectivo`, `PSE` o `TC`. Una lista vacía (`[]`) se acepta. En `QR` no se envía. [ProductManagement.java · 75-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L75-L79) |
| `data.siteId` | Texto | Solo en `Agregador` | Sitio del producto. En `Agregador` es obligatorio y no puede ser vacío. En `Gateway` y en `QR` no se envía, ni vacío. [ProductManagement.java · 81-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L81-L90) |

Todos los valores se comparan tal como llegan, con mayúsculas y minúsculas. En los obligatorios, un campo vacío (`""`) cuenta como ausente; en los que no se envían, un campo vacío cuenta como enviado. Si una regla no se cumple, responde `4100` sin guardar. [ArgumentValidator.java · 23-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L23-L51), [ProductManagement.java · 107-114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L107-L114)

**Entrada · lo que recibe** para un producto del modelo agregador:

```json
{
  "data": {
    "product": "Link",
    "model": "Agregador",
    "state": "Solicitado",
    "paymentMethods": [
      "PSE",
      "TC"
    ],
    "siteId": "1"
  }
}
```

**Entrada · lo que recibe** para un QR:

```json
{
  "data": {
    "product": "QR",
    "state": "Solicitado"
  }
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | El producto se guardó |
| 200 | `4100` | La cabecera `Application` falta o no es una de las permitidas. Se revisa antes que el body |
| 200 | `4100` | `product` o `state` faltan o no son válidos |
| 200 | `4100` | En `QR`: llegó `model`, `paymentMethods` o `siteId` |
| 200 | `4100` | En otro producto: `model` o `paymentMethods` faltan, o alguno no es válido |
| 200 | `4100` | En `Agregador`: falta `siteId`. En `Gateway`: llegó `siteId` |
| 200 | `4109` | No se pudo leer el usuario del `idtoken` en Redis: falta el token, no se pudo leer o el usuario no está |
| 200 | `4109` | La segunda parte del `idtoken` trae `-` o `_`: el filtro de sesión la lee, pero la librería de Redis no. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |
| 200 | `4105` | Ya existe un producto con el mismo comercio, sitio y producto. No se cambia |
| 200 | `5005` | Falló el guardado por otro motivo, como un error de conexión con DynamoDB |
| 400 | — | La petición llegó sin body |
| 500 | — | El body no trae `data` y la cabecera `Application` es válida |

Los `4100` y `4109` no dejan evento de analítica; los `2000`, `4105` y `5005` sí. [ProductManagementService.java · 83-129](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L83-L129)

### Ejemplos

**Salida · lo que responde** cuando se guarda:

```json
{
  "stateCode": "2000"
}
```

En los demás casos con HTTP 200 cambia solo `stateCode`. La respuesta no trae `data`.

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Registro de un producto
  autonumber
  participant C as Cliente
  participant S as Product Management
  participant R as Redis
  participant D as Tabla de productos
  participant A as Cola de analítica
  C->>S: POST /product con el producto
  S->>S: Valida Application y el producto
  alt Algún dato no es válido
    S-->>C: HTTP 200, stateCode 4100
  else Datos válidos
    S->>R: Lee el usuario del idtoken
    alt No se pudo leer
      S-->>C: HTTP 200, stateCode 4109
    else Usuario leído
      S->>D: Guarda la fila si no existe
      alt Se guardó
        S-)A: Evento ADD_PRODUCT con result true
        S-->>C: HTTP 200, stateCode 2000
      else La fila ya existía
        S-)A: Evento con result false y statusCode 4105
        S-->>C: HTTP 200, stateCode 4105
      else Otro error
        S-)A: Evento con result false y statusCode 5005
        S-->>C: HTTP 200, stateCode 5005
      end
    end
  end
```

**Paso a paso del diagrama**

1. El cliente envía el producto; el controlador escribe el body en el log y pasa las cabeceras y `data` al handler. [ProductManagementController.java · 83-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L83-L98)
2. El handler valida primero la cabecera `Application` y después arma el producto, que valida sus campos al crearse. [ProductManagementHandler.java · 42-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/handler/ProductManagementHandler.java#L42-L47), [ProductManagement.java · 59-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L59-L93)
3. Si algo no es válido, el manejador de `BadRequestException` responde `4100`. [BadRequestExceptionHandler.java · 26-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/BadRequestExceptionHandler.java#L26-L31)
4. El servicio escribe en el log las cabeceras, incluido el `idtoken`, y pide el usuario a Redis con ese `idtoken`, a través de la librería. [ProductManagementService.java · 63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L63), [ProductManagementService.java · 64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L64), [UserCacheImpl.java · 32-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L32-L40)
5. Si falla por cualquier motivo, responde `4109`. [ProductManagementService.java · 66-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L66-L79), [ProductManagementService.java · 301-308](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L301-L308)
6. Pone en el producto el `commerceId` del usuario y lo guarda en la tabla, con la condición de que la fila no exista. [ProductManagementService.java · 86-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L86-L87), [ProductManagementImpl.java · 47-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L47-L79)
7. Si se guardó, envía en otro hilo el evento de éxito a la cola de analítica. [ProductManagementService.java · 88-94](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L88-L94)
8. Responde `2000`. [ProductManagementService.java · 95-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L95-L99)
9. Si la fila ya existía, DynamoDB rechaza la condición; envía el evento de fallo con `4105`. [ProductManagementImpl.java · 76-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L76-L78), [ProductManagementService.java · 100-108](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L100-L108)
10. Responde `4105`. [ProductManagementService.java · 109-113](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L109-L113)
11. Con cualquier otro error, envía el evento de fallo con `5005`. [ProductManagementService.java · 114-122](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L114-L122)
12. Responde `5005`. [ProductManagementService.java · 123-127](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L123-L127)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar un producto
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Application es una de las permitidas?"}
  C -->|No| R4100A["stateCode 4100"]
  C -->|Sí| D{"¿Trae data?"}
  D -->|No| R500["HTTP 500 de Micronaut"]
  D -->|Sí| E{"¿product y state son válidos?"}
  E -->|No| R4100B["stateCode 4100"]
  E -->|Sí| F{"¿Es QR?"}
  F -->|Sí| G{"¿Llegó model, paymentMethods o siteId?"}
  G -->|Sí| R4100C["stateCode 4100"]
  G -->|No| U["Lee el usuario en Redis"]
  F -->|No| H{"¿model y paymentMethods son válidos?"}
  H -->|No| R4100D["stateCode 4100"]
  H -->|Sí| I{"¿Modelo?"}
  I -->|Agregador| J{"¿Llegó siteId?"}
  J -->|No| R4100E["stateCode 4100"]
  J -->|Sí| U
  I -->|Gateway| K{"¿Llegó siteId?"}
  K -->|Sí| R4100F["stateCode 4100"]
  K -->|No| U
  U --> L{"¿Se leyó el usuario?"}
  L -->|No| R4109["stateCode 4109"]
  L -->|Sí| M["Guarda la fila si no existe"]
  M --> N{"¿Resultado?"}
  N -->|"Guardada"| R2000["Evento de éxito y stateCode 2000"]
  N -->|"Ya existía"| R4105["Evento de fallo y stateCode 4105"]
  N -->|"Otro error"| R5005["Evento de fallo y stateCode 5005"]
```

### Escritura en la tabla de productos

Guarda una fila con `DynamoDBMapper.save` y una condición: que no existan los atributos `commerceId` ni `product`. La primera impide repetir la clave. La segunda no cambia nada, porque la tabla no tiene un atributo `product`. Ver [Inconsistencias](../../configuracion/inconsistencias.md). [ProductManagementImpl.java · 62-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L62-L75), [Constant.java · 15-17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L15-L17)

| Atributo | Valor |
|---|---|
| `commerceId` | El `commerceId` del usuario en Redis |
| `siteIdProduct` | `<siteId>#<product>` en `Agregador`; `NULL#<product>` en `QR` y en `Gateway` |
| `model` | `data.model`; en `QR`, no se guarda |
| `state` | `data.state` |
| `paymentMethods` | `data.paymentMethods`; en `QR`, no se guarda |

[ProductManagementImpl.java · 51-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L51-L60), [ProductManagementImpl.java · 206-212](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L206-L212). Ficha en el diccionario de datos: [Tabla de productos](../../arquitectura/datos.md#tabla-de-productos).

Solo un rechazo de la condición se convierte en `4105`; cualquier otro error de DynamoDB termina en `5005`. [ProductManagementImpl.java · 76-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L76-L78), [ProductManagementService.java · 114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L114)

### Lectura del usuario en Redis

La librería `dale-portal-lib-redis-utilities` descifra el `idtoken`, saca `cognito:username` y `custom:commerce` y lee la clave `<cognito:username>-<custom:commerce>`. Si no la encuentra, prueba `<cognito:username>-`. De lo que lee, este endpoint usa el `commerceId` y, para la analítica, `document`, `ipAddress`, `sessionId` y `userAgent`. Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario). [UserCacheImpl.java · 32-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L32-L40), [AnalyticsService.java · 56-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L56-L74)

### Mensaje a la cola de analítica

El servicio arma el evento en otro hilo (`@Async`) y lo entrega a `AnalyticMessageService` de la librería `dale-portal-lib-analytics-queuer`. La librería lo envía a la cola de `aws.sqs.analytic-queue`, con Micronaut JMS, como texto JSON. Si el envío falla, solo queda en el log: la respuesta ya no cambia. Ver la cola en [Integraciones](../../arquitectura/integraciones.md#colas). [AnalyticsService.java · 47-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L47-L95), [AnalyticsEventRequestProductAdapter.java · 41-94](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L41-L94)

| Campo | Valor en el éxito | Valor en el fallo |
|---|---|---|
| `version` | `1.0.0` | `1.0.0` |
| `eventCode` | `130001` | `130001` |
| `eventMnemonic` | `ADD_PRODUCT` | `ADD_PRODUCT` |
| `eventName` | `Add new product from Commerce Portal` | `Add new product from Commerce Portal` |
| `timestamp` | Fecha y hora del envío, `yyyy-MM-dd'T'HH:mm:ss.SSSZZ` en GMT-5 | Igual |
| `result` | `true` | `false` |
| `details` | Lista de pares `key` y `value`: `statusCode` (`2000`), `commerceId`, `product`, `model`, `state` y `paymentMethods` | Igual, con `statusCode` `4105` o `5005` |
| `audit.application` | Cabecera `Application`, en mayúsculas | Igual |
| `audit.clientIdType` y `audit.clientId` | Las letras y los números de `document` del usuario, como `CC` y `1000000001`; las letras, en mayúsculas | Igual |
| `audit.ipAddress`, `audit.sessionId` | Del usuario en Redis | Igual |
| `audit.requestId` | Cabecera `x-request-id` | Igual |
| `audit.channel` | `PASARELA` | `PASARELA` |
| `source.userAgent` | Del usuario en Redis | Igual |

[AnalyticConstant.java · 13-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/constant/AnalyticConstant.java#L13-L30), [AnalyticsService.java · 148-182](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L148-L182), [CommonUtil.java · 29-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L29-L44)

En `QR`, los detalles `model` y `paymentMethods` van con `value` nulo. El evento no lleva `advisorId`, `transactionId` ni `source.rsa`: la librería los borra antes de enviar. Los campos nulos o vacíos de `audit` y `source` no se envían. Comprobado en `AnalyticMessageService.class`, `AnalyticMessageData.class`, `Audit.class`, `Source.class` y `Detail.class` de `dale-portal-lib-analytics-queuer-3.6.0-0.5.jar`.

**Estructura · lo que envía a la cola de analítica**

```json
{
  "version": "1.0.0",
  "eventCode": 130001,
  "eventMnemonic": "ADD_PRODUCT",
  "eventName": "Add new product from Commerce Portal",
  "timestamp": "2026-12-21T10:15:30.123-0500",
  "result": true,
  "details": [
    {
      "key": "statusCode",
      "value": "2000"
    },
    {
      "key": "commerceId",
      "value": "COM-001"
    },
    {
      "key": "product",
      "value": "Link"
    },
    {
      "key": "model",
      "value": "Agregador"
    },
    {
      "key": "state",
      "value": "Solicitado"
    },
    {
      "key": "paymentMethods",
      "value": [
        "PSE",
        "TC"
      ]
    }
  ],
  "audit": {
    "application": "MF_PASARELA",
    "sessionId": "sesion-prueba",
    "clientIdType": "CC",
    "clientId": "1000000001",
    "channel": "PASARELA",
    "requestId": "e4eaaaf2-0000-4000-8000-000000000001",
    "ipAddress": "0.0.0.0"
  },
  "source": {
    "userAgent": "Mozilla/5.0"
  }
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `ProductManagementController.saveProduct` | Recibe la petición y pasa las cabeceras y `data` al handler | [ProductManagementController.java · 78-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L78-L98) |
| `ProductManagementHandler.executeSave` | Arma las cabeceras y el producto, que se validan, y llama al servicio | [ProductManagementHandler.java · 42-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/handler/ProductManagementHandler.java#L42-L47) |
| `HeadersModel` | Valida la cabecera `Application` contra `validate-header.application` | [HeadersModel.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/HeadersModel.java#L31-L39), [ParameterStoreImpl.java · 26-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ps/impl/ParameterStoreImpl.java#L26-L27) |
| `ProductManagement` | Valida los campos del producto según el producto y el modelo | [ProductManagement.java · 59-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L59-L93) |
| `ProductManagementService.processSaveProduct` | Lee el usuario, guarda el producto, envía la analítica y decide el `stateCode` | [ProductManagementService.java · 59-129](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L59-L129) |
| `UserCacheImpl` | Lee el usuario de Redis con la librería | [UserCacheImpl.java · 32-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L32-L40) |
| `ProductManagementImpl.saveProduct` | Guarda la fila con la condición de que no exista | [ProductManagementImpl.java · 47-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L47-L79) |
| `AnalyticsService` y `AnalyticsEventRequestProductAdapter` | Arman el evento de analítica y lo entregan a la librería | [AnalyticsService.java · 47-146](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L47-L146), [AnalyticsEventRequestProductAdapter.java · 41-150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L41-L150) |
| `BadRequestExceptionHandler` | Convierte los errores de validación en `4100` | [BadRequestExceptionHandler.java · 26-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/BadRequestExceptionHandler.java#L26-L31) |
