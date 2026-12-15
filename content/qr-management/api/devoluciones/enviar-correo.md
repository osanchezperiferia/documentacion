---
title: Enviar correo de devolución
summary: Arma la notificación del comprobante de una devolución con los datos del body y del usuario en caché, y la deja en la cola de notificaciones.
---
# Enviar correo de devolución

Arma el correo con el comprobante de una devolución y lo deja en la cola de notificaciones de SQS. QR Management no envía el correo: solo deja el mensaje en la cola. Los datos del pago llegan en el body; los del usuario salen de la caché, con la llave que se arma desde el token `idtoken`.

`POST /v1/qr/revtx/email`

## Entrada

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `idtoken` | Cabecera | JWT del usuario, cifrado con AES. De él salen el usuario y el comercio para buscar la caché. Obligatoria: si falta, Micronaut responde HTTP 400 | `<jwt cifrado>` |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `email` | Texto | Sí | Dirección a la que va el correo. Si falta, la petición termina en HTTP 500 |
| `payerName` | Texto | No | Nombre del pagador. Va al parámetro `#payerName` |
| `paymentId` | Texto | No | Identificador del pago. Va a `#paymentId` |
| `paymentDate` | Texto | No | Fecha del pago. Va a `#paymentDate` |
| `originBanck` | Texto | No | Banco de origen. Va a `#originBank`; el campo del body se escribe con `ck` |
| `receivingBanck` | Texto | No | Banco que recibe. Va a `#receivingBank` |
| `price` | Texto | No | Valor. Va a `#price` |
| `paymentOk` | Texto | No | Va a `#paymentOk` |
| `paymentFail` | Texto | No | Va a `#paymentFail` |
| `paymentReversed` | Texto | No | Va a `#paymentReversed` |

Todos los campos son texto y el código no valida ninguno: los copia tal cual a los parámetros del correo. [QRGiveBackEmailData.java · 14-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/data/QRGiveBackEmailData.java#L14-L28), [NotificationFactory.java · 49-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/NotificationFactory.java#L49-L62)

**Entrada · lo que recibe**

```
POST /v1/qr/revtx/email
Content-Type: application/json
idtoken: <jwt cifrado>

{
  "email": "comercio@ejemplo.com",
  "payerName": "Ana Pérez",
  "paymentId": "PAY-001",
  "paymentDate": "2026-12-01",
  "originBanck": "Banco A",
  "receivingBanck": "Banco B",
  "price": "50000",
  "paymentOk": "true",
  "paymentFail": "false",
  "paymentReversed": "true"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Cuando todo sale bien responde HTTP 200 **sin cuerpo**. Ese 200 dice que la notificación se intentó dejar en la cola, no que se envió: si falla el envío a la cola, el error solo queda en el log.

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Armó la notificación. También si no pudo dejarla en la cola |
| 500 | — | `idtoken` no se pudo descifrar, o su carga no es JSON. Responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del endpoint, con `{"code":500,"message":...}` |
| 412 | `"01"` | No hubo conexión con la caché. `message`: `DISABLED CACHE` |
| 412 | `"2"` | Las dos propiedades de la plantilla están vacías. `message`: `YOU MUST ENTER A BODY, TEMPLATE OR EXTERNAL TEMPLATE CODE` |
| 500 | — | `idtoken` no es un JWT, le falta `cognito:username` o `custom:commerce`, el usuario no está en la caché o falta `email` |

[GiveBackTxEmailHandler.java · 66-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackTxEmailHandler.java#L66-L99), [EnqueueNotificationService.java · 33-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/EnqueueNotificationService.java#L33-L42), [NotificationModel.java · 64-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/NotificationModel.java#L64-L72), [RequiredValueExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/RequiredValueExceptionHandler.java#L29-L39)

### Ejemplos

**Salida · lo que responde** sin conexión con la caché: HTTP 412.

```json
{
  "statusCode": "01",
  "message": "DISABLED CACHE"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Envío del correo de una devolución a la cola de notificaciones
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant R as Caché del usuario
  participant Q as Cola de notificaciones
  C->>S: POST con el body y la cabecera idtoken
  S->>S: Descifra idtoken y lee el JWT
  S->>R: Busca el usuario con cognito:username-custom:commerce
  R-->>S: Perfil del usuario, o ninguno
  S->>S: Arma la notificación con el body y el perfil
  S->>Q: Deja la notificación en la cola
  Q-->>S: Aceptada, o falla
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El cliente envía el body y `idtoken`. El controlador lleva `@InboundTrace`, escribe el body completo en el log y llama al handler. [GiveBackTxController.java · 63-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/GiveBackTxController.java#L63-L69)
2. Descifra `idtoken` con AES. Si no se pudiera, la petición no llega aquí: el [filtro de sesión](../index.md#filtro-de-sesión) ya respondió HTTP 500. Luego lo lee como JWT **sin verificar su firma**. Si no es un JWT o le falta `cognito:username` o `custom:commerce`, la petición termina en HTTP 500. [GiveBackTxEmailHandler.java · 75-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackTxEmailHandler.java#L75-L80), [GiveBackTxEmailHandler.java · 92-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackTxEmailHandler.java#L92-L99), [AESDecryptionLibrary.java · 30-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L30-L40)
3. Busca en Redis el perfil del usuario con la llave `<cognito:username>-<custom:commerce>`. Sin conexión, responde HTTP 412 con `statusCode` `"01"`. [GiveBackTxEmailHandler.java · 78-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackTxEmailHandler.java#L78-L84), [UserProfileCacheService.java · 44-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/UserProfileCacheService.java#L44-L53) Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).
4. Si la llave no existe o su JSON no se puede leer, la caché devuelve vacío y la petición termina en HTTP 500 al armar la notificación. [UserProfileRedisDao.java · 39-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/redis/UserProfileRedisDao.java#L39-L58)
5. Arma la notificación: el destinatario es el `email` del body, los parámetros salen del body y el documento, el teléfono, la sesión y el `sub` salen del perfil. [NotificationFactory.java · 49-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/NotificationFactory.java#L49-L84)
6. Deja la notificación en la cola de la propiedad `aws.sqs.notification-queue`. [EnqueueNotificationService.java · 33-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/EnqueueNotificationService.java#L33-L36), [NotificationProducerPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/NotificationProducerPort.java#L18-L23)
7. Si la cola falla, el servicio escribe el error en el log y sigue. [EnqueueNotificationService.java · 37-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/EnqueueNotificationService.java#L37-L41)
8. Responde HTTP 200 sin cuerpo: el método del controlador no devuelve nada. [GiveBackTxController.java · 65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/GiveBackTxController.java#L65)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al enviar el correo de una devolución
  A["Llega la petición"] --> B{"¿Trae body e idtoken?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se pudo descifrar idtoken?"}
  C -->|No| R500F["HTTP 500 del filtro de sesión"]
  C -->|Sí| D{"¿Es un JWT con usuario y comercio?"}
  D -->|No| R500["HTTP 500"]
  D -->|Sí| E{"¿Hay conexión con la caché?"}
  E -->|No| R412R["HTTP 412, statusCode 01"]
  E -->|Sí| F{"¿Está el usuario y el body trae email?"}
  F -->|No| R500
  F -->|Sí| G{"¿Hay plantilla configurada?"}
  G -->|No| R412T["HTTP 412, statusCode 2"]
  G -->|Sí| H["Deja la notificación en la cola"]
  H --> I{"¿La cola la aceptó?"}
  I -->|No| LOG["Escribe el error en el log"]
  LOG --> R200["HTTP 200 sin cuerpo"]
  I -->|Sí| R200
```

### Mensaje a la cola de notificaciones

- **Cola:** la de la propiedad `aws.sqs.notification-queue`, que `application.yml` fija en `dale-link-sqs-notification`. [NotificationProducerPort.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/NotificationProducerPort.java#L21), [application.yml · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L29)
- **Para qué:** pedir el envío de un correo con la plantilla y los parámetros del mensaje.

El correo va a la dirección del body, sin compararla con la del usuario de la caché, y ese `email` también va en el campo `email` del mensaje. Los parámetros `#dale-phone` y `#dale-email` llevan los textos fijos `dalePhone` y `daleEmailWe`, no un teléfono ni un correo. [NotificationFactory.java · 50-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/NotificationFactory.java#L50-L53), [NotificationFactory.java · 79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/NotificationFactory.java#L79)

Lo que recibe la cola de notificaciones:

| Campo | Origen |
|---|---|
| `notificationType` | Fijo: `EMAIL` |
| `recipients` | Body: `email` |
| `parameters` | Body: los nueve campos del pago, más `#dale-phone` y `#dale-email` fijos |
| `template` | Configuración: `qr.email.repayment.template-name` |
| `externalTemplateCode` | Configuración: `qr.email.repayment.template-code` |
| `subject` | Fijo: `SUBJECT` |
| `resend` | Fijo: `false` |
| `typeDocument` | Caché: las dos primeras letras de `userId`, en mayúsculas |
| `numberDocument` | Caché: `userId` desde la tercera letra |
| `numberPhone` | Caché: `phoneNumber` |
| `email` | Body: `email` |
| `typeNotif` | Fijo: `refCompDevolucionGou` |
| `sessionId` | Caché: `sessionId` |
| `sub` | Caché: `sub` |

[NotificationFactory.java · 25-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/NotificationFactory.java#L25-L43), [NotificationFactory.java · 64-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/NotificationFactory.java#L64-L83), [UserInformationCacheModel.java · 45-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/cache/UserInformationCacheModel.java#L45-L51), [EmailParameters.java · 33-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/parameter/EmailParameters.java#L33-L37)

**Estructura · lo que envía a la cola.** Micronaut lo convierte a JSON con su configuración, que omite los campos nulos y vacíos. Los valores son de ejemplo:

```json
{
  "notificationType": "EMAIL",
  "recipients": ["comercio@ejemplo.com"],
  "parameters": {
    "#dale-phone": "dalePhone",
    "#dale-email": "daleEmailWe",
    "#payerName": "Ana Pérez",
    "#paymentId": "PAY-001",
    "#paymentDate": "2026-12-01",
    "#originBank": "Banco A",
    "#receivingBank": "Banco B",
    "#price": "50000",
    "#paymentOk": "true",
    "#paymentFail": "false",
    "#paymentReversed": "true"
  },
  "template": "<qr.email.repayment.template-name>",
  "externalTemplateCode": "<qr.email.repayment.template-code>",
  "subject": "SUBJECT",
  "resend": false,
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "numberPhone": "3000000000",
  "email": "comercio@ejemplo.com",
  "typeNotif": "refCompDevolucionGou",
  "sessionId": "SES-001",
  "sub": "<sub del usuario>"
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` antes del controlador; si no puede, responde HTTP 500. Ver [filtro de sesión](../index.md#filtro-de-sesión) | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar` |
| Controlador | Recibe el `POST` con `idtoken`, lleva `@InboundTrace` con la etiqueta `/qr/revtx` y escribe el body en el log | [GiveBackTxController.java · 63-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/GiveBackTxController.java#L63-L69) |
| Handler | Descifra y lee el token, busca el usuario en la caché y deja la notificación en la cola | [GiveBackTxEmailHandler.java · 66-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackTxEmailHandler.java#L66-L99) |
| Descifrado | Descifra `idtoken` con la librería interna de cifrado y convierte su error en HTTP 412, aunque con un `idtoken` no vacío ese error no llega: antes responde el filtro de sesión con HTTP 500 | [AESDecryptionLibrary.java · 30-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L30-L40), [CipherExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/CipherExceptionHandler.java#L29-L39) |
| Caché del usuario | Busca el perfil del usuario en Redis. Sin conexión, HTTP 412 | [UserProfileCacheService.java · 44-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/UserProfileCacheService.java#L44-L53), [UserProfileRedisDao.java · 39-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/redis/UserProfileRedisDao.java#L39-L58), [RedisExceptionHandler.java · 29-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/RedisExceptionHandler.java#L29-L38) |
| Factory | Arma la notificación del comprobante | [NotificationFactory.java · 49-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/NotificationFactory.java#L49-L84) |
| Modelo de notificación | Exige destinatarios, tipo, asunto y una plantilla o un cuerpo | [NotificationModel.java · 43-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/NotificationModel.java#L43-L72) |
| Servicio de dominio | Deja la notificación en la cola y, si falla, solo escribe el error en el log | [EnqueueNotificationService.java · 33-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/EnqueueNotificationService.java#L33-L42) |
| Productor de la cola | Envía la notificación a la cola de SQS de `aws.sqs.notification-queue` | [NotificationProducerPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/queue/NotificationProducerPort.java#L18-L23) |
