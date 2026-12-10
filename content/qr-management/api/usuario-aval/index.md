---
title: Usuario Aval
summary: Qué es la consulta de un usuario Aval, el endpoint que la hace y cómo bloquea por intentos fallidos.
---
# Usuario Aval

Qué es la consulta de un usuario Aval para QR Management, qué endpoint la hace y cómo bloquea los documentos con demasiados intentos fallidos.

## Qué es un usuario Aval

Un usuario Aval es una persona que se busca por su banco y su documento en un servicio externo de ATH. Si la encuentra con los datos completos, el servicio devuelve su nombre, fechas, género, correo y teléfono. El correo y el teléfono salen cifrados con la llave pública que manda quien llama. [UserAvalHandler.java · 80-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L80-L124), [AthClientAvalQrConsumerHttp.java · 67-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L67-L97)

El banco va en la cabecera `companyId`, que el código describe como código del banco. [UserAvalController.java · 37-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L37-L41)

> **Por validar.** Qué servicio de ATH es y para qué usa el portal estos datos. El código solo da su URL, en la propiedad `qr.get.client.ath.api`, y sus mensajes lo llaman "servicio ATH". Se resolvería con el equipo dueño de QR Management.

## Endpoint

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| GET | `/v1/qr/useraval` | Busca a la persona en ATH y devuelve sus datos, o el motivo por el que no | [Consultar usuario Aval](consultar-usuario.md) |

> **Por validar.** Qué sistema llama a este endpoint. El código no lo dice. Se resolvería con el equipo del portal.

## Bloqueo por intentos

Cada documento tiene un contador de consultas fallidas en Redis. Cuenta las consultas en las que ATH no devolvió los datos completos; las exitosas no suman ni lo reinician. A la tercera en una hora, el documento queda bloqueado una hora, y mientras tanto el servicio responde que está bloqueado sin consultar ATH. [UserRedis.java · 29-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L29-L72), [UserAvalHandler.java · 87-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L87-L123)

```mermaid
flowchart TD
  accTitle: Cómo cuenta los intentos fallidos de un documento
  A["Consulta fallida de un documento"] --> B["Suma 1 al contador del documento"]
  B --> C{"¿Cuántas lleva?"}
  C -->|1| D["Empieza la hora del contador y responde el motivo"]
  C -->|2| E["Responde el motivo"]
  C -->|3| F["Marca BLOQUEADO por una hora y responde el código 02"]
  C -->|Más de 3| G["HTTP 500"]
```

**Paso a paso del diagrama**

1. El servicio cuenta un intento cuando la respuesta de ATH trae un estado: datos incompletos, error 500 de ATH u otro código. [UserAvalHandler.java · 98-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L98-L102)
2. Con el primer intento, el contador empieza a vencer en una hora. Con el primero y el segundo, la respuesta lleva el motivo que dio ATH. [UserRedis.java · 51-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L51-L57)
3. Con el tercero, marca el documento como `BLOQUEADO` por una hora y responde el código `02`. [UserRedis.java · 58-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L58-L64), [UserAvalHandler.java · 103-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/UserAvalHandler.java#L103-L109)
4. Un cuarto intento solo pasaría si el bloqueo vence antes que el contador, y entonces el servicio lanza un error y responde HTTP 500. [UserRedis.java · 65-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L65-L66)

| Elemento | Qué es | Evidencia |
|---|---|---|
| Contador | Llave `<identificationType><identificationNumber>:count`, un hash con el campo `count`. Vence una hora después del primer intento | [UserRedis.java · 48-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L48-L55) |
| Bloqueo | Llave `<identificationType><identificationNumber>:status` con el valor `BLOQUEADO`. Vence en una hora | [UserRedis.java · 58-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L58-L62) |
| Conexión | Redis de la propiedad `aws.redis.primary-endpoint`, en el puerto de `aws.redis.port`. Es el mismo Redis de las cachés de usuarios y comercios | [UserRedis.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cache/UserRedis.java#L21-L25) |

Las llaves no tienen separador entre el tipo y el número: `CC` y `1000000001` dan `CC1000000001:count`.
