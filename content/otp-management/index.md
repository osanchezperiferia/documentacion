---
title: OTP Management
summary: Qué es el servicio que genera y valida los códigos OTP del portal y qué cubre esta documentación.
---
# OTP Management

OTP Management es el microservicio que genera y valida los códigos OTP del portal: códigos de un solo uso que comprueban que una persona es quien dice ser. Pide a ATH que genere y envíe el código. Después le pregunta si el código que escribió la persona es correcto.

El servicio también frena los abusos. Cuenta cuántos códigos pide cada persona y cuántas veces se equivoca, y la bloquea por un tiempo cuando llega al límite. Tras el primer bloqueo por códigos equivocados viene un segundo, con su propia duración.

Ofrece las mismas dos operaciones por dos rutas: una privada y una pública. La pública exige además un identificador de cliente cifrado.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API y la configuración. Todo sale del código de `develop` en el commit de la ficha.
