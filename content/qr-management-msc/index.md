---
title: QR Management MSC
summary: Qué es el servicio de generación de QR y qué cubre esta documentación.
---
# QR Management MSC

QR Management MSC es el microservicio que genera el QR de cobro de los comercios del portal. Lee cada pedido de generación de una cola SQS, pide el QR al servicio de generación, informa el estado de cada paso y deja el QR en otra cola para que se guarde en el comercio. Por HTTP responde en qué paso va la generación de un comercio y puede pedir un QR al momento. También entrega URL temporales para cargar y consultar dos documentos PDF del comercio: la tarjeta de exhibición y el comprobante de reversión.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API, el proceso asíncrono y la configuración. Todo sale del código de `develop` en el commit de la ficha.
