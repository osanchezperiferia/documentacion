---
title: Productos
summary: Qué es un producto para Product Management, los 3 endpoints que lo gestionan y dónde se guarda.
---
# Productos

Qué es un producto para Product Management, qué endpoints lo gestionan y dónde queda guardado.

## Qué es

Un producto es una forma de cobro que tiene un comercio: QR, link de pagos, pasarela (web checkout o API) o micrositio (abierto o cerrado). Cada producto tiene un estado y, salvo el QR, un modelo y unos medios de pago. En el modelo agregador, además, un sitio: un comercio puede tener el mismo producto en varios sitios.

| Dato | Valores que acepta la API | Evidencia |
|---|---|---|
| Producto (`product`) | `QR`, `Link`, `PasarelaWebCheckout`, `PasarelaAPI`, `MicrositioAbierto` y `MicrositioCerrado` | [Product.java · 11-17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/util/enums/Product.java#L11-L17) |
| Modelo (`model`) | `Agregador` y `Gateway`. No se envía en `QR` | [Model.java · 11-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/util/enums/Model.java#L11-L13) |
| Estado (`state`) | `Solicitado`, `Vinculado` y `Activo` | [State.java · 11-14](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/util/enums/State.java#L11-L14) |
| Medios de pago (`paymentMethods`) | `Efectivo`, `PSE` y `TC`. No se envía en `QR` | [PaymentMethod.java · 14-17](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/util/enums/PaymentMethod.java#L14-L17) |
| Sitio (`siteId`) | Texto libre. Obligatorio en `Agregador`; en `Gateway` se envía solo al actualizar; no se envía en `QR` | [ProductManagement.java · 69-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/model/ProductManagement.java#L69-L92) |

La API compara los valores tal como llegan: distingue mayúsculas y minúsculas. Por ejemplo, `link` o `agregador` no son válidos. [ArgumentValidator.java · 29-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L29-L51)

## Endpoints

Los tres están bajo `/product`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/product` | Registra un producto nuevo del comercio | [Registrar producto](registrar.md) |
| GET | `/product/list` | Lista todos los productos del comercio | [Listar productos](listar.md) |
| PUT | `/product` | Cambia el estado, el modelo o los medios de pago de un producto, o le asigna el sitio a un producto `Gateway` | [Actualizar producto](actualizar.md) |

Ninguno borra un producto. Solo Actualizar producto borra una fila, al pasar un `Gateway` de la fila sin sitio a la fila con sitio. [ProductManagementService.java · 239-250](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/domain/service/ProductManagementService.java#L239-L250)

## Dónde se guarda

Cada producto es una fila de una tabla de DynamoDB. Ficha en el diccionario de datos: [Tabla de productos](../../arquitectura/datos.md#tabla-de-productos).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de productos | `dale-product_management`, fijo en el código | [ProductManagementDynamoEntity.java · 26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/ProductManagementDynamoEntity.java#L26) |
| Clave de partición | `commerceId`: el comercio del usuario que llama | [ProductManagementDynamoEntity.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/ProductManagementDynamoEntity.java#L31) |
| Clave de ordenamiento | `siteIdProduct`: `<siteId>#<product>`, o `NULL#<product>` si el producto no tiene sitio | [ProductManagementDynamoEntity.java · 33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/ProductManagementDynamoEntity.java#L33), [ProductManagementImpl.java · 206-212](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/management/ProductManagementImpl.java#L206-L212) |

Como la clave junta el sitio y el producto, un comercio tiene como mucho una fila por cada pareja de sitio y producto. Un `QR` y un `Gateway` recién registrado no tienen sitio: hay como mucho una fila `NULL#<product>` por producto.
