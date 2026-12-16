---
title: SDS Management
summary: Qué es el servicio de gestión de usuarios en SDS y qué cubre esta documentación.
---
# SDS Management

SDS Management es el microservicio que lleva los usuarios del portal al servicio externo SDS. Registra a un usuario en SDS o, si ya existe, le asigna una contraseña nueva. También cambia la contraseña de un usuario y lo autentica con su contraseña. Recibe ese trabajo por su API HTTP y por dos colas SQS, y no guarda datos propios.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API, los procesos asíncronos y la configuración. Todo sale del código de `develop` en el commit de la ficha.
