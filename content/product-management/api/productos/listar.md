---
title: Listar productos
summary: Devuelve todos los productos del comercio del usuario, con su sitio, modelo, estado y medios de pago.
---
# Listar productos

Devuelve todos los productos del comercio del usuario que llama: cada uno con su sitio, su modelo, su estado y sus medios de pago. No recibe filtros ni pagina: entrega todas las filas del comercio. Solo lee; no deja eventos de analítica.

`GET /product/list`

## Entrada

No lleva parámetros de ruta ni de consulta, ni body.

### Cabeceras

| Cabecera | Tipo | Obligatoria | Qué es |
|---|---|---|---|
| `Application` | Texto | Sí | Aplicación que llama. Debe ser uno de los valores de `validate-header.application`; si no, responde `4100`. [HeadersModel.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/HeadersModel.java#L31-L39) |
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. Con él se lee el usuario en Redis y, de él, el comercio. Sin él, responde `4109`. [ProductManagementService.java · 135](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L135) |

El controlador pasa todas las cabeceras a minúsculas; por eso el nombre no distingue mayúsculas. `x-request-id` se lee, pero este endpoint no la usa. [ProductManagementController.java · 123-133](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L123-L133), [ProductManagementController.java · 179-185](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L179-L185)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | El comercio tiene productos. `data` trae la lista |
| 200 | `4004` | El comercio no tiene productos. Sin `data` |
| 200 | `4100` | La cabecera `Application` falta o no es una de las permitidas |
| 200 | `4109` | No se pudo leer el usuario del `idtoken` en Redis: falta el token, no se pudo leer o el usuario no está |
| 200 | `4109` | La segunda parte del `idtoken` trae `-` o `_`: el filtro de sesión la lee, pero la librería de Redis no. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |
| 200 | `5005` | Falló la consulta a DynamoDB o cualquier otro paso |

[ProductManagementService.java · 310-329](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L310-L329)

`data` es la lista de productos. Cada uno trae:

| Campo | Tipo | Siempre presente | Qué es |
|---|---|---|---|
| `siteId` | Texto | No | Sitio del producto. No aparece si la fila no tiene sitio: `QR` y `Gateway` sin sitio asignado |
| `product` | Texto | Sí | Producto |
| `model` | Texto | No | Modelo. No aparece en `QR` |
| `state` | Texto | Sí | Estado |
| `paymentMethods` | Lista de textos | No | Medios de pago. No aparece en `QR` ni si la lista está vacía |

El `commerceId` no se devuelve: el código no lo copia de la fila. Los productos llegan en el orden de la clave `siteIdProduct` de DynamoDB. [ProductManagementImpl.java · 92-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L92-L106)

### Ejemplos

**Salida · lo que responde** con productos:

```json
{
  "stateCode": "2000",
  "data": [
    {
      "siteId": "1",
      "product": "Link",
      "model": "Agregador",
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

**Salida · lo que responde** sin productos:

```json
{
  "stateCode": "4004"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Listado de los productos de un comercio
  autonumber
  participant C as Cliente
  participant S as Product Management
  participant R as Redis
  participant D as Tabla de productos
  C->>S: GET /product/list
  S->>S: Valida Application
  alt No es válida
    S-->>C: HTTP 200, stateCode 4100
  else Válida
    S->>R: Lee el usuario del idtoken
    alt No se pudo leer
      S-->>C: HTTP 200, stateCode 4109
    else Usuario leído
      S->>D: Consulta las filas del commerceId
      alt Hay filas
        S-->>C: HTTP 200, stateCode 2000 con data
      else No hay filas
        S-->>C: HTTP 200, stateCode 4004
      else Error
        S-->>C: HTTP 200, stateCode 5005
      end
    end
  end
```

**Paso a paso del diagrama**

1. El cliente pide la lista; el controlador pasa las cabeceras al handler. [ProductManagementController.java · 123-133](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L123-L133)
2. El handler valida la cabecera `Application`. [ProductManagementHandler.java · 49-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/handler/ProductManagementHandler.java#L49-L52)
3. Si no es válida, responde `4100`. [BadRequestExceptionHandler.java · 26-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/BadRequestExceptionHandler.java#L26-L31)
4. El servicio pide el usuario a Redis con el `idtoken`. [ProductManagementService.java · 135](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L135)
5. Si falla por cualquier motivo, responde `4109`. [ProductManagementService.java · 137-150](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L137-L150)
6. Consulta en la tabla todas las filas con el `commerceId` del usuario. [ProductManagementService.java · 314-315](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L314-L315), [ProductManagementImpl.java · 81-111](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L81-L111)
7. Si hay filas, responde `2000` con la lista. [ProductManagementService.java · 316-318](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L316-L318)
8. Si no hay, responde `4004`. [ProductManagementService.java · 319-322](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L319-L322)
9. Si la consulta falla, responde `5005`. [ProductManagementService.java · 323-326](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L323-L326)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al listar los productos
  A["Llega la petición"] --> B{"¿Application es una de las permitidas?"}
  B -->|No| R4100["stateCode 4100"]
  B -->|Sí| C["Lee el usuario en Redis"]
  C --> D{"¿Se leyó el usuario?"}
  D -->|No| R4109["stateCode 4109"]
  D -->|Sí| E["Consulta las filas del comercio"]
  E --> F{"¿Resultado?"}
  F -->|"Error"| R5005["stateCode 5005"]
  F -->|"Sin filas"| R4004["stateCode 4004"]
  F -->|"Con filas"| G["Parte siteIdProduct en siteId y product"]
  G --> R2000["stateCode 2000 con data"]
```

### Consulta a la tabla de productos

Hace un `query` con `DynamoDBMapper` por la clave de partición `commerceId`, sin condición sobre la clave de ordenamiento. El mapper trae todas las páginas de resultados. De cada fila, parte `siteIdProduct` por `#`: la primera parte es el `siteId`, y `NULL` se convierte en un sitio vacío; la segunda es el `product`. [ProductManagementImpl.java · 86-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L86-L106), [ProductManagementImpl.java · 198-204](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L198-L204)

Ficha en el diccionario de datos: [Tabla de productos](../../arquitectura/datos.md#tabla-de-productos).

### Lectura del usuario en Redis

Igual que en [Registrar producto](registrar.md#lectura-del-usuario-en-redis). Este endpoint solo usa el `commerceId` del usuario. Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario). [ProductManagementService.java · 315](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L315)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `ProductManagementController.productList` | Recibe la petición y pasa las cabeceras al handler | [ProductManagementController.java · 123-133](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/controller/ProductManagementController.java#L123-L133) |
| `ProductManagementHandler.list` | Valida las cabeceras y llama al servicio | [ProductManagementHandler.java · 49-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/handler/ProductManagementHandler.java#L49-L52) |
| `ProductManagementService.processListProduct` | Lee el usuario, pide la lista y decide el `stateCode` | [ProductManagementService.java · 131-152](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L131-L152), [ProductManagementService.java · 310-329](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L310-L329) |
| `UserCacheImpl` | Lee el usuario de Redis con la librería | [UserCacheImpl.java · 32-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L32-L40) |
| `ProductManagementImpl.listProduct` | Consulta las filas del comercio y las convierte en productos | [ProductManagementImpl.java · 81-111](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L81-L111) |
| `BadRequestExceptionHandler` | Convierte el error de la cabecera en `4100` | [BadRequestExceptionHandler.java · 26-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/BadRequestExceptionHandler.java#L26-L31) |
