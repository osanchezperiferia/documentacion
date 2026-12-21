---
title: Product Management
summary: Qué es el servicio de gestión de productos y qué cubre esta documentación.
---
# Product Management

Product Management es el microservicio que lleva la lista de productos de cobro de cada comercio del portal: QR, link de pagos, pasarela y micrositios. De cada producto guarda el modelo con que opera, su estado y los medios de pago que acepta. Registra, lista y actualiza esos productos por su API. También los actualiza en lote cuando le llega un mensaje por una cola de SQS. Cuando un producto queda en un estado configurado, pide enviar un correo al comercio.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API, el proceso asíncrono y la configuración. Todo sale del código de `develop` en el commit de la ficha.
