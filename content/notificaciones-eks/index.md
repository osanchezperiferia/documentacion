---
title: Notificaciones EKS
summary: Qué es el servicio que envía las notificaciones del portal a un gateway externo y qué cubre esta documentación.
---
# Notificaciones EKS

Notificaciones EKS es el microservicio que envía avisos a los usuarios de los comercios, como la bienvenida, un cambio de contraseña o un QR listo. Lee cada pedido de una cola, arma la notificación y la entrega a un gateway externo. Si la entrega falla, la vuelve a intentar hasta un límite.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API, el proceso asíncrono y la configuración. Todo sale del código de `develop` en el commit de la ficha.
