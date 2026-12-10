---
title: QR Management
summary: Qué es el servicio de gestión de QR y qué cubre esta documentación.
---
# QR Management

QR Management es el microservicio que gestiona el QR de cobro de los comercios del portal: inscripción del QR, validación del comercio y sus llaves, sucursales, devoluciones y errores de QR que reporta el comercio. También procesa mensajes de colas SQS.

Esta documentación cubre, por ahora, la API del servicio. Todo sale del código de `develop` en el commit de la ficha.

| Sección | Contenido |
|---|---|
| [API](api/index.md) | Cómo responde la API y sus grupos de endpoints. Hoy, las sucursales (registrar, consultar, listar y actualizar) y, de la inscripción del QR, la consulta del estado y la validación de llaves. |
