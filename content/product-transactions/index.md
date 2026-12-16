---
title: Product Transactions
summary: Qué es el servicio de consulta de transacciones por producto y qué cubre esta documentación.
---
# Product Transactions

Product Transactions es el microservicio que consulta las transacciones de un comercio para un producto: la pasarela de pagos, el link de pagos o el QR. Recibe un rango de fechas y una página, busca los datos del usuario y del comercio, pide la cuenta del comercio y consulta las transacciones en ATH. Devuelve la página pedida con el detalle de cada transacción y los datos del pagador, con el teléfono y el correo cifrados. Cada consulta deja un evento de analítica en una cola SQS.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API y la configuración. Todo sale del código de `develop` en el commit de la ficha.
