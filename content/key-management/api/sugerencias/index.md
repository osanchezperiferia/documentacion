---
title: Sugerencias y notificaciones
summary: Pedir al banco sugerencias de llave, notificarle la llave elegida y consultar las notificaciones que fallaron.
---
# Sugerencias y notificaciones

## Qué es

Estos endpoints hablan con el banco del comercio, no con el servicio de llaves. El banco sale de `bankId`, y cada uno de los cinco (`0001`, `0002`, `0023`, `0052` y `0097`) tiene su estrategia con sus cabeceras, su body y su URL. Antes de cada llamada se pide un token al servicio de autorización del banco.

El resultado de cada notificación se guarda, para consultar después las que fallaron.

## Endpoints

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/key/suggestionKey` | Pide al banco sugerencias de llave | [Consultar sugerencias de llave](consultar.md) |
| POST | `/v1/key/notificationKey` | Avisa al banco la llave elegida y guarda el resultado | [Notificar llave](notificar.md) |
| GET | `/v1/key/save/notification/failed` | Devuelve la última notificación de una persona si falló | [Consultar notificaciones fallidas](consultar-notificaciones-fallidas.md) |

## Dónde se guarda

Ficha en el diccionario de datos: [Tabla de notificaciones](../../arquitectura/datos.md#tabla-de-notificaciones).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de notificaciones | Tabla de DynamoDB con el último aviso de cada persona. Su nombre sale de `key.notif.table-name` | [KeyParameters.java · 40-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L40-L41) |
| Clave | Solo `userName`, sin clave de orden: `documentType` y `documentNumber` pegados. Cada notificación reemplaza la anterior de la misma persona | [SaveKeyResponseEntity.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyResponseEntity.java#L24-L27), [SaveNotificationDynamoRepository.java · 37-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L37-L45) |
| Atributos | `pswd`, `pswdStatus`, `notified` (`true` o `false`, como texto) y `date` | [SaveKeyResponseEntity.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyResponseEntity.java#L18-L22) |

La llave (`pswd`) se guarda sin cifrar.
