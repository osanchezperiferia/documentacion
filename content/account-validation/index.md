---
title: Account Validation
summary: Qué es el servicio que valida que una cuenta bancaria exista y qué cubre esta documentación.
---
# Account Validation

Account Validation es el microservicio que comprueba que una cuenta bancaria exista y corresponda a quien la registra. Recibe el número, el banco y el tipo de la cuenta, y el producto en el que se va a usar. Para los bancos del grupo consulta las cuentas del cliente en CSC; para DALE consulta el usuario dueño del número. Si la cuenta existe, responde un token firmado con los datos de la cuenta.

Cada intento fallido se cuenta por comercio y producto. Al llegar al límite, el servicio bloquea nuevas validaciones de ese producto. También dice cuántos intentos lleva un comercio y si está bloqueado.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API y la configuración. Todo sale del código de `develop` en el commit de la ficha.
