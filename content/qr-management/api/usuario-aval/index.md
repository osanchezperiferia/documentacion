---
title: Usuario Aval
summary: Qué es la consulta de un usuario Aval, el endpoint que la hace y qué guarda en Redis.
---
# Usuario Aval

Qué es la consulta de un usuario Aval para QR Management, qué endpoint la hace y qué guarda en Redis.

## Qué es

Un usuario Aval es una persona que se busca por su banco y su documento en un servicio externo de ATH. Si la encuentra con los datos completos, el servicio devuelve su nombre, fechas, género, correo y teléfono. El correo y el teléfono salen cifrados con la llave pública que manda quien llama. [UserAvalHandler.java · 80-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L80-L124), [AthClientAvalQrConsumerHttp.java · 67-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L67-L97)

El banco va en la cabecera `companyId`, que el código describe como código del banco. [UserAvalController.java · 37-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L37-L41)

> **Por validar.** Qué servicio de ATH es y para qué usa el portal estos datos. El código solo da su URL, en la propiedad `qr.get.client.ath.api`, y sus mensajes lo llaman "servicio ATH". Se resolvería con el equipo dueño de QR Management.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/qr/useraval` | Busca a la persona en ATH y devuelve sus datos, o el motivo por el que no | [Consultar usuario Aval](consultar-usuario.md) |

Qué sistema llama a este endpoint está por validar en [Con quién se comunica](../../arquitectura/contexto.md#diagrama).

## Dónde se guarda

En Redis, un contador de consultas fallidas y una marca de bloqueo por documento, que vencen en una hora. Ver [Bloqueo por intentos](consultar-usuario.md#bloqueo-por-intentos).
