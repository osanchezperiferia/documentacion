---
title: Payment Methods
summary: Qué es el servicio de medios de pago y qué cubre esta documentación.
---
# Payment Methods

Payment Methods es el microservicio que dice con qué medios de pago se puede pagar, por ejemplo una tarjeta o PSE. Tiene un solo endpoint: lee la lista en Parameter Store, guarda una copia en DynamoDB y la responde.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API y la configuración. Todo sale del código de `develop` en el commit de la ficha.
