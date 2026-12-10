---
title: QR Management
summary: Qué es el servicio de gestión de QR y qué cubre esta documentación.
---
# QR Management

QR Management es el microservicio que gestiona el QR de cobro de los comercios del portal: inscripción del QR, validación del comercio y sus llaves, sucursales, devoluciones y errores de QR que reporta el comercio. También procesa mensajes de colas SQS.

Esta documentación cubre la arquitectura del código, la API, los procesos asíncronos y la operación. Todo sale del código de `develop` en el commit de la ficha.

| Sección | Contenido |
|---|---|
| [Arquitectura](arquitectura/index.md) | Seis páginas: qué hace el servicio y su estilo hexagonal, con quién se comunica, sus piezas, el código, los datos y las integraciones. |
| [API](api/index.md) | Cómo responde la API y sus grupos de endpoints. Sus cinco grupos: sucursales, inscripción del QR, devoluciones, errores de QR y usuario Aval. |
| [Procesos asíncronos](procesos/index.md) | Lo que hace el servicio al leer colas de SQS: la inscripción y la devolución del QR. |
| [Operación](operacion/index.md) | Cómo se configura el servicio: qué lee al arrancar y de dónde sale cada parámetro. |
