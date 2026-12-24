---
title: Scheduler
summary: Qué es el servicio que inactiva, bloquea y vence la contraseña de los usuarios del portal, y qué cubre esta documentación.
---
# Scheduler

Scheduler es el microservicio que revisa a los usuarios del portal con un horario fijo. Marca como inactivos o bloqueados a los que llevan muchos días sin entrar, y como vencida la contraseña que lleva muchos días sin cambiarse. Nadie lo llama para que trabaje: lo hace solo, cuando llega la hora de cada tarea.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API, los procesos asíncronos y la configuración. Todo sale del código de `develop` en el commit de la ficha.
