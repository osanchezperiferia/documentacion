---
title: Errores de QR
summary: Qué es un error de QR para QR Management, los dos endpoints que lo reportan y dónde se guarda.
---
# Errores de QR

Qué es un error de QR para QR Management, qué endpoints lo reportan y dónde queda guardado.

## Qué es

Un error de QR es un problema que reporta quien llama al servicio, por ejemplo al activar el QR o en una devolución, que son dos de los tipos que acepta el correo. [QrEmailTypeEnum.java · 13-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/enums/QrEmailTypeEnum.java#L13-L16) El servicio no detecta estos errores: los recibe de quien llama, con el código y la descripción que este le envía.

Hay dos formas de reportarlo, cada una con su endpoint: guardarlo en una tabla de soporte, o enviar un correo a soporte y al usuario. Las dos identifican al comercio o al usuario con el token `idtoken`, cifrado con AES, que leen sin verificar su firma.

## Endpoints

Los dos están bajo `/v1/qr/error`.

| Método | Ruta | Qué hace | Ver |
|---|---|---|---|
| POST | `/v1/qr/error` | Guarda el error en la tabla de soporte, con el comercio del token | [Registrar error de QR](registrar-error.md) |
| POST | `/v1/qr/error/email` | Deja en la cola de notificaciones dos correos sobre el error: uno a soporte y al usuario, y otro solo al usuario | [Enviar correo de error de QR](enviar-correo-error.md) |

Son independientes: el correo no lee ni escribe la tabla, y guardar el error no envía correo.

Qué sistema llama a estos endpoints está por validar en [Con quién se comunica](../../arquitectura/contexto.md#diagrama).

> **Por validar.** Si se llama a los dos endpoints por cada error. El código no lo dice. Se resolvería con el equipo del portal.

## Dónde se guarda

Solo [Registrar error de QR](registrar-error.md) guarda algo: una fila por error en una tabla de DynamoDB. [QrErrorRepositoryDynamodb.java · 31-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrErrorRepositoryDynamodb.java#L31-L36)

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de soporte | Tabla de DynamoDB con una fila por error. Su nombre está fijo en el código, en la constante `TABLE_NAME` | [QrErrorDynamodbTable.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrErrorDynamodbTable.java#L19) |
| Clave | `idCommerce`, con `errorDate` como clave de orden: el momento del registro en milisegundos desde 1970 | [QrErrorDynamodbTable.java · 31-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrErrorDynamodbTable.java#L31-L41) |
| Atributos | `errorId`, un UUID sin guiones; y `activityType`, `errorCode`, `errorDescription`, `mailContact`, `phoneContact` y `username`, tal como llegan en el body | [QrErrorDynamodbTable.java · 21-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrErrorDynamodbTable.java#L21-L29), [QRErrorFactory.java · 20-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRErrorFactory.java#L20-L31) |

`errorId` no es parte de la clave. Si un comercio registra dos errores en el mismo milisegundo, el segundo reemplaza al primero.

Ningún endpoint del servicio lee esta tabla.
