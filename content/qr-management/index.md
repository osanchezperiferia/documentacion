---
title: QR Management
summary: Qué es el servicio de gestión de QR y qué cubre esta documentación.
---
# QR Management

QR Management es el microservicio que gestiona el QR de cobro de los comercios del portal: inscripción del QR, validación del comercio y sus llaves, sucursales, devoluciones y errores de QR que reporta el comercio. También procesa mensajes de colas SQS.

Esta documentación cubre la arquitectura del código, la API y los procesos asíncronos. Todo sale del código de `develop` en el commit de la ficha.

| Sección | Contenido |
|---|---|
| [Arquitectura](arquitectura/index.md) | Seis páginas: la visión general (qué hace el servicio, con qué está construido, su estilo hexagonal y dónde no lo cumple), con quién se comunica (quién usa el servicio y con qué sistemas habla), las piezas del servicio (la aplicación, sus tablas, su caché, sus colas y su configuración), la organización del código (los anillos hexagonales y cómo los recorre una petición), los datos (qué guarda y lee y quién lo hace) y las integraciones (cada sistema externo y cola, su propiedad y quién lo usa). |
| [API](api/index.md) | Cómo responde la API y sus grupos de endpoints. Sus cinco grupos: sucursales, inscripción del QR, devoluciones, errores de QR y usuario Aval. |
| [Procesos asíncronos](procesos/index.md) | Lo que hace el servicio al leer colas de SQS: la inscripción y la devolución del QR. |
