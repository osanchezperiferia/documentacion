---
title: Integraciones
summary: Las colas que Product Management lee o escribe y los demás sistemas que usa, con su nombre y dónde está el detalle.
---
# Integraciones

Esta página lista lo que Product Management envía fuera y lo que recibe de colas: cada cola que lee o escribe y cada sistema que usa a través de sus librerías. El cuerpo de cada mensaje está en la sección enlazada en *Detalle*.

El servicio no llama a ningún servicio HTTP: no tiene clientes HTTP en el código. `application.yml` declara dos, `portal-user-cache` y `portal-commerce-profile`, pero ninguna clase los usa (ver [Inconsistencias](../configuracion/inconsistencias.md)). [application.yml · 32-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L32-L45)

## Colas

Todas son colas de SQS. El servicio lee la suya con Micronaut JMS y escribe en las otras dos a través de librerías internas.

| Cola | Nombre (propiedad y valor en `application.yml`) | Lee o escribe | Para qué | Detalle |
|---|---|---|---|---|
| Cola de actualización de productos | `aws.sqs.queue-name`; en `application.yml`, `dale-sqs-notificacion-product-management` · [ProductManagementListener.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/application/jms/ProductManagementListener.java#L31), [application.yml · 47-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/application.yml#L47-L50) | Lee | Cada mensaje trae los productos de un comercio que hay que actualizar | [Actualizar productos](../procesos/actualizar-productos.md#entrada) |
| Cola de notificaciones | No es una propiedad: la librería `dale-pasarela-commons` lee el nombre de Parameter Store, en `/<dale.path-parameter-store>/lib/sqs/queue-link` · [ProductManagementNotificationImpl.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L29-L30), [ProductManagementNotificationImpl.java · 44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L44) | Escribe | Pedir el correo de aviso al comercio con la plantilla `180` cuando un producto queda en un estado configurado | [Actualizar producto](../api/productos/actualizar.md#mensaje-a-la-cola-de-notificaciones), [Actualizar productos](../procesos/actualizar-productos.md#mensaje-a-la-cola-de-notificaciones) |
| Cola de analítica | `aws.sqs.analytic-queue`; no está en `application.yml` y la librería `dale-portal-lib-analytics-queuer` pone por defecto `dale-portal-sqs-analytics-kinesis-sender` · [AnalyticsEventRequestProductAdapter.java · 93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventRequestProductAdapter.java#L93) | Escribe | Dejar un evento por cada registro o cambio de producto, con su resultado | [Registrar producto](../api/productos/registrar.md#mensaje-a-la-cola-de-analítica), [Actualizar producto](../api/productos/actualizar.md#mensaje-a-la-cola-de-analítica), [Actualizar productos](../procesos/actualizar-productos.md#mensaje-a-la-cola-de-analítica) |

El valor por defecto de la cola de analítica está en `AnalyticMessageQueue.class` de `dale-portal-lib-analytics-queuer-3.6.0-0.5.jar`. Esa clase es un `@JMSProducer` de Micronaut, así que usa la misma conexión de SQS que el listener.

La librería de notificaciones no usa Micronaut JMS. Lee de Parameter Store la región en `/<ruta>/application/region` y el nombre de la cola en `/<ruta>/lib/sqs/queue-link`, donde `<ruta>` es el valor de `dale.path-parameter-store`. Crea su propio cliente de SQS v2, busca la URL de la cola por su nombre y envía el JSON del mensaje. Comprobado en `DaleNotification.class` de `dale-pasarela-commons-1.1.0-6.jar`. [ProductManagementNotificationImpl.java · 40-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L40-L48)

## Otros

| Sistema | Para qué | Medio | Configuración (propiedad) | Detalle |
|---|---|---|---|---|
| Parameter Store | Dar las propiedades que no están en el repositorio | AWS Systems Manager, al arrancar | La ruta depende del ambiente · [bootstrap.yml · 4-13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/resources/bootstrap.yml#L4-L13) | [Cómo se carga](../configuracion/index.md) |
| Parameter Store, desde la librería de notificaciones | Dar la región y el nombre de la cola de notificaciones en cada envío | AWS Systems Manager, sin pasar por Micronaut | `dale.path-parameter-store` · [ProductManagementNotificationImpl.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-management/blob/2d96632f5eb44f97e1f29545a11b3e41d31f6033/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/notification/impl/ProductManagementNotificationImpl.java#L29-L30) | [Actualizar producto](../api/productos/actualizar.md#mensaje-a-la-cola-de-notificaciones) |

La tabla de productos, las cachés de Redis y la tabla de comercios están en [Datos](datos.md).
