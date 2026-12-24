---
title: Actualizar productos
summary: Cómo actualiza el servicio varios productos de un comercio al leer un mensaje de su cola, y qué correos y eventos de analítica deja.
---
# Actualizar productos

Cada mensaje de esta cola trae un comercio y una lista de productos suyos con sus nuevos datos. El servicio actualiza cada producto en la tabla de productos, como lo haría [Actualizar producto](../api/productos/actualizar.md), pero sin validar los datos ni leer el usuario. Si el mensaje trae el correo del administrador, le pide un aviso por cada producto que quede en un estado configurado. Cada producto deja un evento de analítica. [ProductManagementListener.java · 31-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L31-L35), [ProductManagementService.java · 252-299](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L252-L299)

## Entrada

La cola es la de la propiedad `aws.sqs.queue-name`, que `application.yml` fija en `dale-sqs-notificacion-product-management`. El listener atiende entre 1 y 10 mensajes a la vez, según `aws.sqs.concurrency` (`1-10`). [application.yml · 47-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L47-L50), [ProductManagementListener.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L31)

El listener recibe cada mensaje como un `ProductManagementMessage`, leído del texto JSON con Jackson, y se lo pasa al servicio. [ProductManagementListener.java · 33-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L33-L35), [ProductManagementMessage.java · 13-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagementMessage.java#L13-L21)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `commerceId` | Texto | Sí | Comercio de los productos. Reemplaza el `commerceId` de cada producto de la lista |
| `adminEmail` | Texto | No | Correo al que va el aviso. Sin él, no se pide ningún correo |
| `businessName` | Texto | No | Nombre del comercio que va en el correo, en `company-name` |
| `bondingEntity` | Texto | No | Se acepta pero no se usa |
| `agreementId` | Texto | No | Se acepta pero no se usa |
| `products` | Lista de objetos | Sí | Los productos que se actualizan. Sin ella, el proceso falla antes de actualizar nada |
| `products[].product` | Texto | Sí | Producto que se actualiza |
| `products[].model` | Texto | No | Si es `Gateway`, se actualiza como en [Actualizar producto](../api/productos/actualizar.md#escritura-en-la-tabla-de-productos) con `Gateway`. Con cualquier otro valor, o sin él, se reescribe la fila |
| `products[].siteId` | Texto | No | Sitio del producto. Sin él, la fila es `NULL#<product>` |
| `products[].state` | Texto | No | Nuevo estado |
| `products[].paymentMethods` | Lista de textos | No | Nuevos medios de pago |
| `products[].commerceId` | Texto | No | Se reemplaza por el `commerceId` del mensaje |

[ProductManagementService.java · 256-264](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L256-L264), [ProductManagement.java · 52-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L52-L57)

Los datos de los productos no se validan: Jackson los lee sin pasar por el constructor que valida en la API. Un estado o un medio de pago que la API rechazaría se guarda tal como llega. Los obligatorios lo son porque, sin ellos, falla la clave de la fila o la lectura de la lista. [ProductManagement.java · 30-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L30-L35), [ProductManagement.java · 59-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L59-L93)

> **Por validar.** Si es intencional que la cola acepte productos, estados y medios de pago sin validar.

**Entrada · lo que recibe**

```json
{
  "commerceId": "COM-001",
  "adminEmail": "comercio@example.com",
  "businessName": "Comercio Prueba",
  "bondingEntity": "0001",
  "agreementId": "123456",
  "products": [
    {
      "product": "Link",
      "model": "Agregador",
      "siteId": "1",
      "state": "Activo",
      "paymentMethods": [
        "PSE",
        "TC"
      ]
    },
    {
      "product": "QR",
      "state": "Activo"
    }
  ]
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Actualización de productos desde la cola
  autonumber
  participant Q as Cola de actualización
  participant S as Product Management
  participant D as Tabla de productos
  participant N as Cola de notificaciones
  participant A as Cola de analítica
  Q->>S: Mensaje con el comercio y sus productos
  loop Cada producto, en paralelo
    S->>S: Pone el commerceId del mensaje
    alt Modelo Gateway
      S->>D: Lee y borra NULL#35;product, guarda siteId#35;product si no existe
    else Otro modelo
      S->>D: Reescribe la fila si existe
    end
    alt Se escribió
      S-)A: Evento UPDATE_PRODUCT con result true
      opt El mensaje trae adminEmail
        S-)N: Correo de aviso, si el producto y el estado están configurados
      end
    else Rechazo de DynamoDB o error al leer o borrar
      S-)A: Evento de fallo
    else Otro error
      S->>S: El error sale del listener
    end
  end
```

**Paso a paso del diagrama**

1. El listener recibe el mensaje y lo pasa al servicio. [ProductManagementListener.java · 33-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L33-L35)
2. El servicio recorre los productos con un `parallelStream`, así que los procesa a la vez y sin orden fijo. A cada uno le pone el `commerceId` del mensaje. [ProductManagementService.java · 256-262](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L256-L262)
3. Si el modelo es `Gateway`, lee la fila `NULL#<product>`, la borra y guarda `<siteId>#<product>` con la condición de que no exista. [ProductManagementService.java · 239-250](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L239-L250)
4. Con otro modelo, reescribe la fila `<siteId>#<product>`, o `NULL#<product>`, con la condición de que exista. [ProductManagementService.java · 230-237](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L230-L237), [ProductManagementImpl.java · 113-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L113-L151)
5. Si se escribió, envía en otro hilo el evento de éxito. [ProductManagementService.java · 265-271](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L265-L271)
6. Si el mensaje trae `adminEmail`, pide el correo en otro hilo; solo sale si el producto y el estado están en la configuración. [ProductManagementService.java · 272-278](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L272-L278), [ProductManagementNotificationService.java · 52-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L52-L69)
7. Si DynamoDB rechazó la condición, o falló la lectura o el borrado del `Gateway`, envía el evento de fallo y sigue con el siguiente producto. [ProductManagementService.java · 279-287](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L279-L287)
8. Cualquier otro error, como un fallo de conexión al escribir, no se captura: sale del listener y los productos que faltaban pueden quedar sin procesar. [ProductManagementService.java · 259-298](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L259-L298)

> **Advertencia.** Un mensaje cuyo proceso termina en error se borra de la cola y no se reintenta. Micronaut JMS lo pasa a otro hilo y lo confirma a SQS enseguida, sin esperar el resultado. El error solo queda en el log, como `Failed to process a message`. Los productos que faltaban no se procesan después. SQS solo vuelve a entregar un mensaje si el listener no pudo recibirlo, por ejemplo con todos sus hilos ocupados. Por eso, un mensaje que falló tampoco llega a una cola de errores. Comprobado en `AbstractJMSListenerMethodProcessor` de micronaut-jms-core 2.0.0-M1 y `SQSSessionCallbackScheduler` de amazon-sqs-java-messaging-lib 1.0.8.

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al actualizar los productos de un mensaje
  A["Llega el mensaje"] --> B{"¿Trae products?"}
  B -->|No| E1["Falla; no actualiza nada"]
  B -->|Sí| C["Por cada producto: pone el commerceId del mensaje"]
  C --> D{"¿model es Gateway?"}
  D -->|Sí| G{"¿Existe y se borró la fila NULL#35;product?"}
  G -->|No| F1["Evento de fallo"]
  G -->|Sí| H{"¿Ya existe la fila siteId#35;product?"}
  H -->|Sí| F2["Evento de fallo; la fila NULL#35;product ya se borró"]
  H -->|No| W["Guarda la fila siteId#35;product"]
  D -->|No| I{"¿Existe la fila del producto?"}
  I -->|No| F3["Evento de fallo"]
  I -->|Sí| W2["Reescribe la fila"]
  W --> J{"¿Se escribió?"}
  W2 --> J
  J -->|"Otro error"| E2["El error sale del listener"]
  J -->|Sí| K["Evento de éxito"]
  K --> L{"¿Trae adminEmail?"}
  L -->|No| FIN["Siguiente producto"]
  L -->|Sí| M{"¿Producto y estado configurados para avisar?"}
  M -->|No| FIN
  M -->|Sí| N["Pide el correo en otro hilo"]
  N --> FIN
```

### Escritura en la tabla de productos

La misma de [Actualizar producto](../api/productos/actualizar.md#escritura-en-la-tabla-de-productos), con los datos del mensaje y sin validar. Hay dos diferencias. Un producto `QR` con `model` o `paymentMethods` los guarda. Un `Gateway` sin `siteId` borra la fila `NULL#<product>` y la vuelve a guardar con el modelo que tenía. Ficha en el diccionario de datos: [Tabla de productos](../arquitectura/datos.md#tabla-de-productos). [ProductManagementImpl.java · 47-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L47-L79), [ProductManagementImpl.java · 206-212](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L206-L212)

### Mensaje a la cola de notificaciones

El mismo de [Actualizar producto](../api/productos/actualizar.md#mensaje-a-la-cola-de-notificaciones), con la misma condición de producto y estado, pero sin leer Redis. El destinatario es el `adminEmail` del mensaje y `company-name` es su `businessName`. No lleva `userId` ni `ipAddress`. [ProductManagementNotificationIntegrationAdapter.java · 67-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementNotificationIntegrationAdapter.java#L67-L73), [ProductManagementNotificationImpl.java · 54-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L54-L59)

**Estructura · lo que envía a la cola de notificaciones**

```json
{
  "recipients": [
    "comercio@example.com"
  ],
  "parameters": {
    "display-product-link": "flex",
    "display-product-pasarela": "none",
    "url-to-redirect": "https://portal.example.com",
    "company-name": "Comercio Prueba"
  },
  "externalTemplateCode": "180"
}
```

El catch de `NotificationException` del proceso nunca se usa. El correo se pide en otro hilo, así que su error no vuelve al recorrido de los productos. [ProductManagementService.java · 288-296](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L288-L296), [ProductManagementNotificationService.java · 52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L52)

### Mensaje a la cola de analítica

Va a la misma cola que en [Registrar producto](../api/productos/registrar.md#mensaje-a-la-cola-de-analítica), pero sin usuario ni cabeceras. Por eso cambian `details`, `audit` y `source`. [AnalyticsService.java · 78-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L78-L90), [AnalyticsService.java · 130-142](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L130-L142), [AnalyticsEventRequestProductAdapter.java · 75-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L75-L92)

| Campo | Valor en el éxito | Valor en el fallo |
|---|---|---|
| `eventCode` | `130002` | `130002` |
| `eventMnemonic` | `UPDATE_PRODUCT` | `ADD_PRODUCT` |
| `eventName` | `Update product from Commerce Portal` | `Update product from Commerce Portal` |
| `result` | `true` | `false` |
| `details` | `statusCode` (`2000`), `product`, `model`, `state` y `paymentMethods`; sin `commerceId` | Solo `statusCode`, con valor `2000` |
| `audit.application` | Fijo: `dale-sqs-notificacion-product-management` | Igual |
| Demás campos de `audit` | `sessionId`, `clientIdType`, `clientId`, `channel`, `requestId` e `ipAddress` con el texto `"null"` | Igual |
| `source` | Vacío: `{}` | Igual |

[Constant.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L18), [AnalyticsService.java · 183-213](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L183-L213)

El texto `"null"` sale del valor por defecto de esos campos en la clase `Audit` de la librería, porque el adaptador solo llena `application`. Comprobado en `Audit.class` de `dale-portal-lib-analytics-queuer-3.6.0-0.5.jar`.

El evento de fallo no dice qué producto falló ni por qué: no lleva los datos del producto, y su `statusCode` es `2000`. Ver [Inconsistencias](../configuracion/inconsistencias.md).

**Estructura · lo que envía a la cola de analítica** cuando un producto se actualiza:

```json
{
  "version": "1.0.0",
  "eventCode": 130002,
  "eventMnemonic": "UPDATE_PRODUCT",
  "eventName": "Update product from Commerce Portal",
  "timestamp": "2026-12-21T10:15:30.123-0500",
  "result": true,
  "details": [
    {
      "key": "statusCode",
      "value": "2000"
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
    "application": "dale-sqs-notificacion-product-management",
    "sessionId": "null",
    "clientIdType": "null",
    "clientId": "null",
    "channel": "null",
    "requestId": "null",
    "ipAddress": "null"
  },
  "source": {}
}
```

## Dónde se guarda el estado

El proceso deja el nuevo estado, el modelo y los medios de pago de cada producto en la tabla de productos, la misma de la API. No guarda nada del mensaje ni de su resultado.

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de productos | `dale-product_management`, fijo en el código | [ProductManagementDynamoEntity.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/ProductManagementDynamoEntity.java#L26) |
| Clave de partición | `commerceId`: el `commerceId` del mensaje | [ProductManagementDynamoEntity.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/ProductManagementDynamoEntity.java#L31), [ProductManagementService.java · 262](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L262) |
| Clave de ordenamiento | `siteIdProduct`: `<siteId>#<product>`, o `NULL#<product>` si el producto llega sin `siteId` | [ProductManagementDynamoEntity.java · 33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/ProductManagementDynamoEntity.java#L33), [ProductManagementImpl.java · 206-212](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L206-L212) |

Ficha en el diccionario de datos: [Tabla de productos](../arquitectura/datos.md#tabla-de-productos).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `ProductManagementListener` | Lee la cola y pasa cada mensaje al servicio | [ProductManagementListener.java · 23-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L23-L35) |
| `ProductManagementMessage` | El mensaje: comercio, correo, nombre y productos | [ProductManagementMessage.java · 13-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagementMessage.java#L13-L21) |
| `ProductManagementService.processUpdateProducts` | Recorre los productos, los escribe, pide el correo y envía la analítica | [ProductManagementService.java · 252-299](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L252-L299) |
| `ProductManagementImpl` | Lee, borra, guarda y reescribe las filas | [ProductManagementImpl.java · 47-196](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L47-L196) |
| `ProductManagementNotificationService` | Decide si se avisa, según el producto y el estado | [ProductManagementNotificationService.java · 52-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementNotificationService.java#L52-L69) |
| `ProductManagementNotificationIntegrationAdapter` | Arma los parámetros del correo con el correo y el nombre del mensaje | [ProductManagementNotificationIntegrationAdapter.java · 67-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/ProductManagementNotificationIntegrationAdapter.java#L67-L98) |
| `ProductManagementNotificationImpl` | Arma el mensaje y lo entrega a la librería de notificaciones | [ProductManagementNotificationImpl.java · 34-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L34-L69) |
| `AnalyticsService` y `AnalyticsEventRequestProductAdapter` | Arman el evento sin usuario y lo entregan a la librería | [AnalyticsService.java · 78-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L78-L90), [AnalyticsEventRequestProductAdapter.java · 75-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L75-L92) |
| `SqsClientFactory` | Crea el cliente de SQS que usa la conexión de Micronaut JMS | [SqsClientFactory.java · 21-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/SqsClientFactory.java#L21-L39) |
| Tabla de productos | Donde el proceso escribe cada producto. Ver [Datos](../arquitectura/datos.md) | [ProductManagementDynamoEntity.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/ProductManagementDynamoEntity.java#L26) |
| Cola de notificaciones | Donde se deja el correo de aviso; su nombre lo lee la librería de Parameter Store. Ver [Integraciones](../arquitectura/integraciones.md#colas) | [ProductManagementNotificationImpl.java · 40-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L40-L48) |
| Cola de analítica | Donde se deja un evento por producto, en la cola de `aws.sqs.analytic-queue`. Ver [Integraciones](../arquitectura/integraciones.md#colas) | [AnalyticsEventRequestProductAdapter.java · 93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L93) |

Los productos que deja el proceso se consultan con [Listar productos](../api/productos/listar.md).
