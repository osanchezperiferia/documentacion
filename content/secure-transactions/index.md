---
title: Secure Transactions
summary: Qué es el servicio que genera y valida los códigos OTP de una transacción y qué cubre esta documentación.
---
# Secure Transactions

Secure Transactions es el microservicio que protege una transacción con un código OTP: un código de un solo uso que se envía por SMS a la persona. Pide a ATH que genere el código, y después le pregunta si el código que escribió la persona es correcto. También puede pedir a ATH un reto para una transacción que ya tiene su código.

Cada validación fallida se cuenta por comercio o por documento. Al llegar al límite, el servicio deja de generar códigos nuevos. También dice cuántos intentos fallidos hay y si están bloqueados.

El servicio atiende dos casos: con un usuario en sesión, que identifica por su token, y sin sesión, con los datos del cliente en el body.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API y la configuración. Todo sale del código de `develop` en el commit de la ficha.
