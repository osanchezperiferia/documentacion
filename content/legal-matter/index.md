---
title: Legal Matter
summary: Qué es el servicio que registra la aceptación de términos y condiciones y qué cubre esta documentación.
---
# Legal Matter

Legal Matter es el microservicio que registra que una persona aceptó los términos y condiciones del portal o los del QR. Comprueba los datos, cifra el número de documento y guarda cada aceptación en una tabla. De las aceptaciones del portal también deja un evento de analítica en una cola.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API y la configuración. Todo sale del código de `develop` en el commit de la ficha.
