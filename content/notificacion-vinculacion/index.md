---
title: Notificación Vinculación EKS
summary: Qué es el servicio que notifica la vinculación de un comercio y qué cubre esta documentación.
---
# Notificación Vinculación EKS

Notificación Vinculación EKS es el microservicio que recibe el aviso de que un comercio quedó vinculado a uno o más productos de pago. Busca el comercio por el documento de su dueño y publica un mensaje con los datos de la vinculación, sus productos y sus medios de pago. No guarda datos.

Esta documentación cubre cómo correr el servicio en local, la arquitectura del código, la API y la configuración. Todo sale del código de `develop` en el commit de la ficha.
