---
title: Product Bond Gateway
summary: Qué es el servicio de vinculación al modelo Gateway y qué cubre esta documentación.
---
# Product Bond Gateway

Product Bond Gateway es el microservicio que recibe la solicitud de un comercio para vincularse a un producto del modelo Gateway de la pasarela de pagos. Valida el formulario y guarda la solicitud y el contacto adicional en DynamoDB. Después pide el producto en estado `Solicitado`, envía un correo al banco y otro al comercio, y deja un evento de analítica. No lee colas.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API y la configuración. Todo sale del código de `develop` en el commit de la ficha.
