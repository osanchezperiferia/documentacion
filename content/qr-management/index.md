---
title: QR Management
summary: Qué es el servicio de gestión de QR y qué cubre esta documentación.
---
# QR Management

QR Management es el microservicio que gestiona el QR de cobro de los comercios del portal: inscripción del QR, validación del comercio y sus llaves, sucursales, devoluciones y errores de QR que reporta el comercio. También procesa mensajes de colas SQS.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API, los procesos asíncronos y la configuración. Todo sale del código de `develop` en el commit de la ficha.

| Sección | Contenido |
|---|---|
| [Primeros pasos](primeros-pasos/correr-en-local.md) | Qué hace falta para correr el servicio en un equipo de desarrollo, incluidas las librerías internas. |
| [Arquitectura](arquitectura/index.md) | Seis páginas: qué hace el servicio y su estilo hexagonal, con quién se comunica, sus piezas, el código, los datos y las integraciones. |
| [API](api/index.md) | Cómo responde la API y sus grupos de endpoints. Sus cinco grupos: sucursales, inscripción del QR, devoluciones, errores de QR y usuario Aval. |
| [Procesos asíncronos](procesos/index.md) | Lo que hace el servicio al leer colas de SQS: la inscripción y la devolución del QR. |
| [Configuración](configuracion/index.md) | Cómo se carga la configuración, sus archivos y variables, cada propiedad y sus inconsistencias. |
