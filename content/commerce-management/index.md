---
title: Commerce Management
summary: Qué es el servicio de gestión del perfil del comercio y qué cubre esta documentación.
---
# Commerce Management

Commerce Management es el microservicio que guarda y entrega el perfil de cada comercio del portal. Registra el comercio y lo actualiza, maneja su imagen y la imagen de su QR, y valida que su nombre no tenga palabras bloqueadas. También entrega los departamentos y municipios de Colombia y la lista de bancos por tipo de persona. Además, procesa mensajes de cuatro colas SQS: actualizaciones del perfil, datos del administrador, activación del QR y código de comercio.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API, los procesos asíncronos y la configuración. Todo sale del código de `develop` en el commit de la ficha.
