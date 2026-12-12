---
title: QR Management
summary: Qué es el servicio de gestión de QR y qué cubre esta documentación.
---
# QR Management

QR Management es el microservicio que gestiona el QR de cobro de los comercios del portal: inscripción del QR, validación del comercio y sus llaves, sucursales, devoluciones y errores de QR que reporta el comercio. También procesa mensajes de colas SQS.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API, los procesos asíncronos y la configuración. Todo sale del código de `develop` en el commit de la ficha.
