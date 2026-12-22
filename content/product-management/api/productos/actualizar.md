---
title: Actualizar producto
summary: Cambia un producto que ya existe en el comercio del usuario, avisa al comercio por correo si queda en un estado configurado y deja un evento de analítica.
---
# Actualizar producto

Cambia un producto que ya existe en el comercio del usuario que llama: su estado, su modelo o sus medios de pago. En el modelo gateway hace algo distinto: le asigna un sitio al producto, que se registró sin él. Si el producto y su nuevo estado están en la lista configurada, pide un correo de aviso al comercio. Cada intento que llega a guardar deja un evento de analítica.

`PUT /product`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatoria | Qué es |
|---|---|---|---|
| `Application` | Texto | Sí | Aplicación que llama. Debe ser uno de los valores de `validate-header.application`; si no, responde `4100`. [HeadersModel.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/HeadersModel.java#L31-L39) |
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. Con él se lee el usuario en Redis y, de él, el comercio. Sin él, responde `4109`. [ProductManagementService.java · 158](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L158) |
| `x-request-id` | Texto | No | Identificador de la petición. Solo viaja en el evento de analítica. [HeadersMapper.java · 33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/mapper/HeadersMapper.java#L33) |

El controlador pasa todas las cabeceras a minúsculas y toma el primer valor de cada una; por eso el nombre no distingue mayúsculas. [ProductManagementController.java · 179-185](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L179-L185)

### Body

El producto va dentro de `data`, con las mismas reglas de [Registrar producto](registrar.md#body), salvo una: en `Gateway`, `siteId` es obligatorio. [ProductManagement.java · 85-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L85-L87)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `data` | Objeto | Sí | El producto. Sin él, la petición falla con HTTP 500 (ver [Cómo responde la API](../index.md#cómo-responde-la-api)) |
| `data.product` | Texto | Sí | Producto que se cambia: `QR`, `Link`, `PasarelaWebCheckout`, `PasarelaAPI`, `MicrositioAbierto` o `MicrositioCerrado` |
| `data.state` | Texto | Sí | Nuevo estado: `Solicitado`, `Vinculado` o `Activo` |
| `data.model` | Texto | Sí, salvo en `QR` | `Agregador` o `Gateway`. Decide cómo se actualiza (ver [Cómo funciona](#cómo-funciona)). En `QR` no se envía |
| `data.paymentMethods` | Lista de textos | Sí, salvo en `QR` | Nuevos medios de pago, cada uno `Efectivo`, `PSE` o `TC`. Una lista vacía se acepta. En `QR` no se envía |
| `data.siteId` | Texto | Sí, salvo en `QR` | En `Agregador`, el sitio del producto que se cambia. En `Gateway`, el sitio que se le asigna. En `QR` no se envía |

Si una regla no se cumple, responde `4100` sin cambiar nada. [ProductManagement.java · 59-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L59-L93)

**Entrada · lo que recibe** para un producto del modelo agregador:

```json
{
  "data": {
    "product": "Link",
    "model": "Agregador",
    "state": "Activo",
    "paymentMethods": [
      "PSE",
      "TC"
    ],
    "siteId": "1"
  }
}
```

**Entrada · lo que recibe** para asignar el sitio a un producto gateway:

```json
{
  "data": {
    "product": "PasarelaAPI",
    "model": "Gateway",
    "state": "Activo",
    "paymentMethods": [
      "PSE"
    ],
    "siteId": "SITE-001"
  }
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | El producto se actualizó. El correo, si aplica, se pide después, en otro hilo |
| 200 | `4100` | La cabecera `Application` falta o no es una de las permitidas. Se revisa antes que el body |
| 200 | `4100` | Un campo falta o no es válido, con las reglas de [Registrar producto](registrar.md#salida), o falta `siteId` en `Gateway` |
| 200 | `4109` | No se pudo leer el usuario del `idtoken` en Redis: falta el token, no se pudo leer o el usuario no está |
| 200 | `4109` | La segunda parte del `idtoken` trae `-` o `_`: el filtro de sesión la lee, pero la librería de Redis no. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |
| 200 | `4105` | En `QR` y `Agregador`: no existe la fila del producto con ese sitio en el comercio |
| 200 | `4105` | En `Gateway`: no existe la fila del producto sin sitio, falló su lectura o su borrado, o ya existía la fila con el sitio nuevo |
| 200 | `5005` | Falló la escritura por otro motivo, como un error de conexión con DynamoDB |
| 400 | — | La petición llegó sin body |
| 500 | — | El body no trae `data` y la cabecera `Application` es válida |

Los `4100` y `4109` no dejan evento de analítica; los `2000`, `4105` y `5005` sí. Un error al pedir el correo no cambia la respuesta: se pide en otro hilo. [ProductManagementService.java · 178-228](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L178-L228), [ProductManagementNotificationService.java · 42-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L42-L50)

> **Advertencia.** En `Gateway`, si la fila con el sitio nuevo ya existía, la respuesta es `4105`, pero la fila sin sitio ya se borró. El producto queda solo en la fila que ya existía, sin los cambios del body. Un error de conexión al escribir la fila nueva da `5005` y también deja borrada la fila sin sitio. [ProductManagementService.java · 239-250](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L239-L250)

Después de una actualización `Gateway` correcta, la fila sin sitio ya no existe. Una segunda actualización `Gateway` del mismo producto responde `4105`, aunque cambie el sitio, porque busca otra vez la fila sin sitio. Para cambiar la fila con sitio hay que enviar `Agregador`, que actualiza `<siteId>#<product>` y guarda el modelo `Agregador`. [ProductManagementService.java · 230-237](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L230-L237)

> **Por validar.** Si es intencional que, en `Gateway`, la fila nueva tome el modelo de la fila sin sitio y no el `model` del body, y que el producto no se pueda volver a actualizar como `Gateway`.

### Ejemplos

**Salida · lo que responde** cuando se actualiza:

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
  accTitle: Actualización de un producto
  autonumber
  participant C as Cliente
  participant S as Product Management
  participant R as Redis
  participant D as Tabla de productos
  participant N as Cola de notificaciones
  participant A as Cola de analítica
  C->>S: PUT /product con el producto
  S->>S: Valida Application y el producto
  alt Algún dato no es válido
    S-->>C: HTTP 200, stateCode 4100
  else Datos válidos
    S->>R: Lee el usuario del idtoken
    alt No se pudo leer
      S-->>C: HTTP 200, stateCode 4109
    else Usuario leído
      alt Modelo Gateway
        S->>D: Lee la fila NULL#35;product
        S->>D: Borra la fila NULL#35;product
        S->>D: Guarda la fila siteId#35;product si no existe
      else QR o Agregador
        S->>D: Reescribe la fila si existe
      end
      alt Se escribió
        S-)N: Correo de aviso, si el producto y el estado están configurados
        S-)A: Evento UPDATE_PRODUCT con result true
        S-->>C: HTTP 200, stateCode 2000
      else Fila inexistente, ya existente o error de lectura o borrado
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

1. El cliente envía el producto; el controlador pasa las cabeceras y `data` al handler. [ProductManagementController.java · 158-177](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L158-L177)
2. El handler valida la cabecera `Application` y arma el producto en modo actualización, que valida sus campos. [ProductManagementHandler.java · 54-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/handler/ProductManagementHandler.java#L54-L59)
3. Si algo no es válido, responde `4100`. [BadRequestExceptionHandler.java · 26-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/BadRequestExceptionHandler.java#L26-L31)
4. El servicio pide el usuario a Redis con el `idtoken`. [ProductManagementService.java · 158](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L158)
5. Si falla por cualquier motivo, responde `4109`. [ProductManagementService.java · 160-173](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L160-L173)
6. Pone el `commerceId` del usuario. Si el modelo es `Gateway`, lee la fila `NULL#<product>` del comercio. [ProductManagementService.java · 181-182](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L181-L182), [ProductManagementService.java · 239-245](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L239-L245)
7. Borra esa fila. [ProductManagementService.java · 246](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L246), [ProductManagementImpl.java · 180-196](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L180-L196)
8. Guarda la fila `<siteId>#<product>` con el modelo de la fila borrada, con la condición de que no exista. [ProductManagementService.java · 247-249](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L247-L249)
9. En `QR` y `Agregador`, reescribe la fila `<siteId>#<product>`, o `NULL#QR`, con la condición de que exista. [ProductManagementService.java · 235](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L235), [ProductManagementImpl.java · 113-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L113-L151)
10. Si se escribió, pide el correo en otro hilo; solo sale si el producto y el estado están en la configuración. [ProductManagementService.java · 183-184](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L183-L184), [ProductManagementNotificationService.java · 63-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L63-L69)
11. Envía en otro hilo el evento de éxito a la cola de analítica. [ProductManagementService.java · 185-191](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L185-L191)
12. Responde `2000`. [ProductManagementService.java · 192-196](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L192-L196)
13. Si la fila no existía, ya existía, o falló su lectura o su borrado, envía el evento de fallo con `4105`. [ProductManagementService.java · 198-206](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L198-L206)
14. Responde `4105`. [ProductManagementService.java · 207-211](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L207-L211)
15. Con cualquier otro error, envía el evento de fallo con `5005`. [ProductManagementService.java · 213-221](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L213-L221)
16. Responde `5005`. [ProductManagementService.java · 222-226](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L222-L226)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al actualizar un producto
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Application es una de las permitidas?"}
  C -->|No| R4100A["stateCode 4100"]
  C -->|Sí| D{"¿Trae data?"}
  D -->|No| R500["HTTP 500 de Micronaut"]
  D -->|Sí| E{"¿Los campos cumplen las reglas?"}
  E -->|No| R4100B["stateCode 4100"]
  E -->|Sí| U["Lee el usuario en Redis"]
  U --> F{"¿Se leyó el usuario?"}
  F -->|No| R4109["stateCode 4109"]
  F -->|Sí| G{"¿model es Gateway?"}
  G -->|Sí| H{"¿Existe la fila NULL#35;product?"}
  H -->|"No, o falló la lectura"| R4105A["Evento de fallo y stateCode 4105"]
  H -->|Sí| I["Borra la fila NULL#35;product"]
  I --> I2{"¿Se borró?"}
  I2 -->|No| R4105B["Evento de fallo y stateCode 4105"]
  I2 -->|Sí| J{"¿Ya existe la fila siteId#35;product?"}
  J -->|Sí| R4105C["Evento de fallo y stateCode 4105; la fila NULL#35;product ya se borró"]
  J -->|No| K["Guarda la fila siteId#35;product"]
  G -->|No| L{"¿Existe la fila del producto?"}
  L -->|No| R4105D["Evento de fallo y stateCode 4105"]
  L -->|Sí| M["Reescribe la fila"]
  K --> N{"¿Se escribió?"}
  M --> N
  N -->|"Otro error"| R5005["Evento de fallo y stateCode 5005"]
  N -->|Sí| O{"¿Producto y estado configurados para avisar?"}
  O -->|Sí| P["Pide el correo en otro hilo"]
  O -->|No| Q["Sin correo"]
  P --> R2000["Evento de éxito y stateCode 2000"]
  Q --> R2000
```

### Escritura en la tabla de productos

En `QR` y `Agregador` reescribe la fila completa con `DynamoDBMapper.save` y `SaveBehavior.PUT`. La condición es que `commerceId` y `siteIdProduct` ya tengan los valores de la clave, es decir, que la fila exista. [ProductManagementImpl.java · 113-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L113-L151)

| Atributo | Valor |
|---|---|
| `commerceId` | El `commerceId` del usuario en Redis |
| `siteIdProduct` | `<siteId>#<product>`; en `QR`, `NULL#QR` |
| `model` | `data.model`; en `QR`, queda sin valor |
| `state` | `data.state` |
| `paymentMethods` | `data.paymentMethods`; en `QR`, queda sin valor |

En `Gateway` hace tres operaciones seguidas, sin transacción. [ProductManagementService.java · 239-250](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L239-L250)

1. **Lectura:** `load` de la fila `commerceId` + `NULL#<product>`. Si no existe, el código falla al leerla y lo convierte en `4105`. [ProductManagementImpl.java · 153-178](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L153-L178)
2. **Borrado:** `delete` de esa fila, sin condición. [ProductManagementImpl.java · 180-196](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L180-L196)
3. **Escritura:** la misma de [Registrar producto](registrar.md#escritura-en-la-tabla-de-productos), con `siteIdProduct` = `<siteId>#<product>` y `model` = el de la fila leída. `state` y `paymentMethods` salen del body. [ProductManagementImpl.java · 47-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L47-L79)

Solo un rechazo de la condición, o un error en la lectura o el borrado del `Gateway`, se convierte en `4105`. Cualquier otro error de escritura termina en `5005`. Ficha en el diccionario de datos: [Tabla de productos](../../arquitectura/datos.md#tabla-de-productos).

### Lectura del usuario en Redis

Igual que en [Registrar producto](registrar.md#lectura-del-usuario-en-redis). Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

### Mensaje a la cola de notificaciones

Se pide solo si el producto está en la lista `dale.send-notification.product-generate-notification` y el estado nuevo en `dale.send-notification.status-generate-notification`. Las dos son listas separadas por comas, y la comparación es exacta. Todo pasa en otro hilo (`@Async`), después de responder: un error solo queda en el log. [ProductManagementNotificationService.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L27-L31), [ProductManagementNotificationService.java · 42-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L42-L69)

1. Lee otra vez el usuario de Redis con el `idtoken`, para tomar `email`, `userId` e `ipAddress`. [ProductManagementNotificationIntegrationAdapter.java · 50-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementNotificationIntegrationAdapter.java#L50-L58)
2. Pide el comercio a `CommerceDataService`, que lo busca en la [caché de comercios](../../arquitectura/datos.md#caché-de-comercios). Si no está, lo lee de la [tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios) y lo guarda en la caché. Toma `businessName`. [ProductManagementNotificationIntegrationAdapter.java · 54-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementNotificationIntegrationAdapter.java#L54-L61), [CommerceProfileImpl.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L28-L32)
3. Arma el mensaje y lo entrega a `DaleNotification` de la librería `dale-pasarela-commons`. [ProductManagementNotificationImpl.java · 34-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L34-L69)
4. La librería lee de Parameter Store la región en `/<dale.path-parameter-store>/application/region` y el nombre de la cola en `/<dale.path-parameter-store>/lib/sqs/queue-link`. Busca la URL de la cola y envía el mensaje como texto JSON. Comprobado en `DaleNotification.class` de `dale-pasarela-commons-1.1.0-6.jar`. [ProductManagementNotificationImpl.java · 40-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L40-L48)

| Campo | Valor |
|---|---|
| `userId` | `userId` del usuario en Redis |
| `ipAddress` | `ipAddress` del usuario en Redis |
| `recipients` | Una lista con el `email` del usuario en Redis |
| `parameters.display-product-link` | `flex` si el producto es `Link`, sin distinguir mayúsculas; si no, `none` |
| `parameters.display-product-pasarela` | `flex` si el producto es `PasarelaAPI`, sin distinguir mayúsculas; si no, `none` |
| `parameters.url-to-redirect` | Propiedad `portal.url-portal` |
| `parameters.company-name` | `businessName` del comercio |
| `externalTemplateCode` | Fijo: `180` |

[ProductManagementNotificationIntegrationAdapter.java · 32-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementNotificationIntegrationAdapter.java#L32-L33), [ProductManagementNotificationIntegrationAdapter.java · 84-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementNotificationIntegrationAdapter.java#L84-L98), [ProductManagementNotificationImpl.java · 32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L32), [ProductManagementNotificationImpl.java · 60-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L60-L67)

Los campos nulos no se envían: `NotificationData` lleva `@JsonInclude(NON_NULL)`. Por eso no van `copyRecipients`, `notificationType`, `template`, `subject` ni `body`. Comprobado en `NotificationData.class` de la misma librería. El orden de `parameters` puede variar: es un `HashMap`.

**Estructura · lo que envía a la cola de notificaciones**

```json
{
  "userId": "usuario-prueba",
  "ipAddress": "0.0.0.0",
  "recipients": [
    "comercio@example.com"
  ],
  "parameters": {
    "display-product-link": "none",
    "display-product-pasarela": "flex",
    "url-to-redirect": "https://portal.example.com",
    "company-name": "Comercio Prueba"
  },
  "externalTemplateCode": "180"
}
```

### Mensaje a la cola de analítica

El mismo de [Registrar producto](registrar.md#mensaje-a-la-cola-de-analítica), con estos cambios. [AnalyticConstant.java · 15-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/constant/AnalyticConstant.java#L15-L21), [AnalyticsEventRequestProductAdapter.java · 96-150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L96-L150)

| Campo | Valor en el éxito | Valor en el fallo |
|---|---|---|
| `eventCode` | `130002` | `130002` |
| `eventMnemonic` | `UPDATE_PRODUCT` | `ADD_PRODUCT`: el adaptador fija ese mnemónico en todos los fallos |
| `eventName` | `Update product from Commerce Portal` | `Update product from Commerce Portal` |
| `details` | `statusCode` `2000` y los datos del producto. En `Gateway`, `model` es el de la fila borrada | Igual, con `statusCode` `4105` o `5005` |

El mnemónico `ADD_PRODUCT` en los fallos está en [Inconsistencias](../../configuracion/inconsistencias.md). [AnalyticsEventRequestProductAdapter.java · 108](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L108), [AnalyticsEventRequestProductAdapter.java · 135](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L135)

**Estructura · lo que envía a la cola de analítica** cuando la actualización falla:

```json
{
  "version": "1.0.0",
  "eventCode": 130002,
  "eventMnemonic": "ADD_PRODUCT",
  "eventName": "Update product from Commerce Portal",
  "timestamp": "2026-12-21T10:15:30.123-0500",
  "result": false,
  "details": [
    {
      "key": "statusCode",
      "value": "4105"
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
      "value": "Activo"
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
| `ProductManagementController.updateProduct` | Recibe la petición y pasa las cabeceras y `data` al handler | [ProductManagementController.java · 158-177](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L158-L177) |
| `ProductManagementHandler.executeUpdate` | Arma las cabeceras y el producto en modo actualización, y llama al servicio | [ProductManagementHandler.java · 54-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/handler/ProductManagementHandler.java#L54-L59) |
| `ProductManagement` | Valida los campos; en actualización, pide `siteId` en `Gateway` | [ProductManagement.java · 59-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L59-L93) |
| `ProductManagementService.processUpdateProduct` | Lee el usuario, escribe la tabla, pide el correo, envía la analítica y decide el `stateCode` | [ProductManagementService.java · 154-250](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L154-L250) |
| `ProductManagementImpl` | Lee, borra, guarda y reescribe las filas | [ProductManagementImpl.java · 47-196](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L47-L196) |
| `ProductManagementNotificationService` | Decide si se avisa, según el producto y el estado | [ProductManagementNotificationService.java · 42-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L42-L69) |
| `ProductManagementNotificationIntegrationAdapter` | Lee el usuario y el comercio, y arma los parámetros del correo | [ProductManagementNotificationIntegrationAdapter.java · 50-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementNotificationIntegrationAdapter.java#L50-L98) |
| `ProductManagementNotificationImpl` | Arma el mensaje y lo entrega a la librería de notificaciones | [ProductManagementNotificationImpl.java · 34-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L34-L69) |
| `CommerceProfileImpl` | Pide el comercio a la librería de Redis | [CommerceProfileImpl.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L28-L32) |
| `AnalyticsService` y `AnalyticsEventRequestProductAdapter` | Arman el evento de analítica y lo entregan a la librería | [AnalyticsService.java · 47-146](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L47-L146), [AnalyticsEventRequestProductAdapter.java · 41-150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L41-L150) |
| `BadRequestExceptionHandler` | Convierte los errores de validación en `4100` | [BadRequestExceptionHandler.java · 26-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/BadRequestExceptionHandler.java#L26-L31) |
