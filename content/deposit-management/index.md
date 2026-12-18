---
title: Deposit Management
summary: Qué es el servicio que inscribe en DALE a una persona natural y qué cubre esta documentación.
---
# Deposit Management

Deposit Management es el microservicio que inscribe en DALE a una persona natural, el usuario del portal que lo pide. La inscripción va en tres pasos: aceptar los términos, validar el correo con un código OTP y validar el celular con otro código. En cada paso el servicio llama a DALE con los datos del usuario y de su comercio que encuentra en caché.

Cada código OTP equivocado o reenviado suma un intento para el comercio. Al llegar al límite, el servicio bloquea la inscripción. Otro endpoint dice cuántos intentos lleva el comercio y si está bloqueado.

Además consulta en DALE los datos de un usuario por su celular y pregunta a DALE si el usuario del portal ya tiene producto.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API y la configuración. Todo sale del código de `develop` en el commit de la ficha.
