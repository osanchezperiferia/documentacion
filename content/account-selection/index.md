---
title: Account Selection
summary: Qué es el servicio de selección de cuenta y qué cubre esta documentación.
---
# Account Selection

Account Selection es el microservicio que guarda la cuenta bancaria en la que un comercio recibe el dinero de cada producto, como el QR o la pasarela de pagos. La guarda primero como `Pendiente`, la pasa a `Asociada` y la entrega cuando otro servicio la pide, en claro o dentro de un token firmado.

Todo ocurre en la API HTTP: el servicio no lee ni escribe colas y no llama a otros servicios por HTTP. Guarda las cuentas en una tabla de DynamoDB, con el número de cuenta cifrado.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API y la configuración. Todo sale del código de `develop` en el commit de la ficha.
