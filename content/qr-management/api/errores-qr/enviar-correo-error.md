---
title: Enviar correo de error de QR
summary: Arma dos notificaciones sobre un error de QR, una a soporte y al usuario y otra solo al usuario, y las deja en la cola de notificaciones.
---
# Enviar correo de error de QR

Arma el correo que reporta un error de QR y lo deja en la cola de notificaciones de SQS, **dos veces**: una para soporte y el usuario, y otra solo para el usuario. QR Management no envía el correo: solo deja los mensajes en la cola. El correo y el teléfono del usuario llegan cifrados con RSA en el body; el documento sale de la caché, con la llave que se arma desde el token `idtoken`.

`POST /v1/qr/error/email`

## Entrada

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `idtoken` | Cabecera | JWT del usuario, cifrado con AES. De él salen el usuario y el comercio para buscar la caché. Obligatoria: si falta, Micronaut responde HTTP 400 | `<jwt cifrado>` |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `type` | Texto | Sí | Tipo de error: `ACTIVATION_QR`, `DEVOLUTION_TX_QR` o `ERROR_TYPE`. Otro valor, o ninguno, da HTTP 412 |
| `emailUser` | Texto | Sí | Correo del usuario, cifrado con RSA. Si falta o no se puede descifrar, la petición termina en HTTP 500 |
| `issue` | Texto | No | Asunto del correo |
| `phoneUser` | Texto | No | Teléfono del usuario, cifrado con RSA. Si no se puede descifrar, el correo sale sin él |
| `commerceName` | Texto | No | Nombre del comercio. Va al parámetro `#company-name` |
| `errorCode` | Texto | No | Código del error. Va a `#StatusCode` |
| `errorDescription` | Texto | No | Descripción del error. Va a `#StatusDesc` |

[QREmailErrorData.java · 14-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/data/QREmailErrorData.java#L14-L25), [QrEmailErrorHandler.java · 70-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrEmailErrorHandler.java#L70-L84), [QrEmailErrorService.java · 50-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrEmailErrorService.java#L50-L53)

Cada `type` se traduce a un texto para el parámetro `type` del correo:

| `type` | Texto en el correo |
|---|---|
| `ACTIVATION_QR` | `Activación-QR` |
| `DEVOLUTION_TX_QR` | `Devolución-Tx-QR` |
| `ERROR_TYPE` | `Error Mapeo en Test` |

[QrEmailTypeEnum.java · 13-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/enums/QrEmailTypeEnum.java#L13-L34)

El servicio descifra `emailUser` y `phoneUser` con la llave privada de `cipher.rsa.private-key`, que lee `RSADecryptionService` de la librería de cifrado.

**Entrada · lo que recibe**

```
POST /v1/qr/error/email
Content-Type: application/json
idtoken: <jwt cifrado>

{
  "issue": "Error al activar el QR",
  "type": "ACTIVATION_QR",
  "emailUser": "<correo cifrado con RSA>",
  "phoneUser": "<teléfono cifrado con RSA>",
  "commerceName": "Comercio Ejemplo",
  "errorCode": "E-001",
  "errorDescription": "No se pudo generar el QR"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Cuando deja las dos notificaciones en la cola responde HTTP 200 **sin cuerpo**.

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Dejó las dos notificaciones en la cola |
| 500 | — | `idtoken` no se pudo descifrar, o su carga no es JSON. Responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del endpoint, con `{"code":500,"message":...}` |
| 412 | `"01"` | No hubo conexión con la caché. `message`: `DISABLED CACHE` |
| 412 | `"03"` | `type` falta o no es uno de los tres. `message`: `The type does not have a valid value ` seguido del valor recibido |
| 500 | — | `idtoken` no es un JWT o le falta `cognito:username` o `custom:commerce`; el usuario no está en la caché; `emailUser` falta o no se descifra; o falla la cola |

El `"03"` solo sale con el `type` inválido: un `idtoken` que no se descifra lo corta antes el filtro de sesión con HTTP 500. [CipherExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/CipherExceptionHandler.java#L29-L39), [ArgumentValidator.java · 37-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/validation/ArgumentValidator.java#L37-L41), [RequiredValueExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/RequiredValueExceptionHandler.java#L29-L39)

### Ejemplos

**Salida · lo que responde** con un `type` inválido: HTTP 412.

```json
{
  "statusCode": "03",
  "message": "The type does not have a valid value ACTIVACION"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Envío de los correos de un error de QR a la cola de notificaciones
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant R as Caché del usuario
  participant Q as Cola de notificaciones
  C->>S: POST con el body y la cabecera idtoken
  S->>S: Descifra idtoken y lee el JWT
  S->>R: Busca el usuario con cognito:username-custom:commerce
  R-->>S: Perfil del usuario, o ninguno
  S->>S: Valida type y descifra emailUser y phoneUser
  S->>Q: Notificación a soporte y al usuario
  S->>Q: Notificación solo al usuario
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El cliente envía el body e `idtoken`. El controlador lleva `@InboundTrace` y llama al handler. [QrErrorController.java · 60-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrErrorController.java#L60-L67)
2. Descifra `idtoken` con AES. Si no se pudiera, la petición no llega aquí: el [filtro de sesión](../index.md#filtro-de-sesión) ya respondió HTTP 500. Luego lo lee como JWT **sin verificar su firma**. Si no es un JWT o le falta `cognito:username` o `custom:commerce`, la petición termina en HTTP 500. [QrEmailErrorHandler.java · 54-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrEmailErrorHandler.java#L54-L62), [QrEmailErrorHandler.java · 85-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrEmailErrorHandler.java#L85-L92)
3. Busca en Redis el perfil del usuario con la llave `<cognito:username>-<custom:commerce>`. Sin conexión, responde HTTP 412 con `statusCode` `"01"`. [QrEmailErrorHandler.java · 60-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrEmailErrorHandler.java#L60-L65), [UserProfileCacheService.java · 44-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/UserProfileCacheService.java#L44-L53) Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).
4. Redis devuelve el perfil, o nada si la llave no existe o su JSON no se puede leer. Sin perfil, la petición sigue y termina en HTTP 500 al armar la notificación. [UserProfileRedisDao.java · 39-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/redis/UserProfileRedisDao.java#L39-L58)
5. Valida `type`; si no es uno de los tres, responde HTTP 412 con `statusCode` `"03"`. Luego descifra con RSA `emailUser` y `phoneUser`: si un valor falta o no se descifra, queda nulo y el error solo va al log. [QrEmailErrorHandler.java · 70-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrEmailErrorHandler.java#L70-L84), [QrEmailErrorService.java · 52-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrEmailErrorService.java#L52-L53), [RsaEncryption.java · 31-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/RsaEncryption.java#L31-L41)
6. Arma los parámetros del correo y deja en la cola la primera notificación, para el correo de soporte de la configuración y el del usuario. Si `emailUser` quedó nulo, la petición termina en HTTP 500 antes de enviar nada. [QrEmailErrorService.java · 54-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrEmailErrorService.java#L54-L61)
7. Deja en la cola la segunda notificación, solo para el usuario. Si la cola falla en cualquiera de los dos envíos, la petición termina en HTTP 500, aunque el primero ya haya salido. [QrEmailErrorService.java · 62-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrEmailErrorService.java#L62-L68), [NotifyQrErrorProducerAdapter.java · 31-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/email/NotifyQrErrorProducerAdapter.java#L31-L41)
8. Responde HTTP 200 sin cuerpo: el método del controlador no devuelve nada. [QrErrorController.java · 65-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrErrorController.java#L65-L67)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al enviar el correo de un error de QR
  A["Llega la petición"] --> B{"¿Trae body e idtoken?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se pudo descifrar idtoken?"}
  C -->|No| R500F["HTTP 500 del filtro de sesión"]
  C -->|Sí| D{"¿Es un JWT con usuario y comercio?"}
  D -->|No| R500["HTTP 500"]
  D -->|Sí| E{"¿Hay conexión con la caché?"}
  E -->|No| R412R["HTTP 412, statusCode 01"]
  E -->|Sí| F{"¿type es uno de los tres?"}
  F -->|No| R412T["HTTP 412, statusCode 03 con el type"]
  F -->|Sí| G{"¿Está el usuario y emailUser se descifra?"}
  G -->|No| R500
  G -->|Sí| H["Primera notificación: soporte y usuario"]
  H --> I["Segunda notificación: solo usuario"]
  I --> J{"¿La cola aceptó las dos?"}
  J -->|No| R500B["HTTP 500"]
  J -->|Sí| R200["HTTP 200 sin cuerpo"]
```

### Mensaje a la cola de notificaciones

- **Cola:** la de la propiedad `aws.sqs.notification-queue`, que `application.yml` fija en `dale-link-sqs-notification`. [JmsNotificationProducer.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/email/JmsNotificationProducer.java#L27), [application.yml · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L29)
- **Para qué:** pedir el envío de un correo con la plantilla y los parámetros del mensaje.

El usuario va como destinatario en los dos mensajes.

Los parámetros del correo:

| Parámetro | Origen |
|---|---|
| `#company-name` | Body: `commerceName` |
| `type` | Body: el texto de `type` |
| `#StatusCode` | Body: `errorCode` |
| `#StatusDesc` | Body: `errorDescription` |
| `date` | Generado: fecha y hora de Bogotá, `yyyy/MM/dd h:mm a` |
| `emailUser` | Body: `emailUser`, ya descifrado |
| `phoneUser` | Body: `phoneUser`, ya descifrado |
| `footer` | Configuración: `qr.email.footer`, con `#year#` cambiado por el año actual |

[QrEmailErrorService.java · 71-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrEmailErrorService.java#L71-L94), [QrEmailParamsEnum.java · 13-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/enums/QrEmailParamsEnum.java#L13-L21)

Lo que recibe la cola de notificaciones en cada mensaje:

| Campo | Origen |
|---|---|
| `recipients` | Primer mensaje: `qr.email.error.support-email` y `emailUser`. Segundo: solo `emailUser` |
| `parameters` | Los de la tabla anterior |
| `template` | Configuración: `qr.email.error.template-name` |
| `externalTemplateCode` | Configuración: `qr.email.error.template-code` |
| `subject` | Body: `issue` |
| `typeDocument` | Caché: las dos primeras letras de `userId`, en mayúsculas |
| `numberDocument` | Caché: `userId` desde la tercera letra |
| `numberPhone` | Caché: `phoneNumber` |
| `email` | Caché: `email`. Es el correo del perfil, no el `emailUser` del body |
| `typeNotif` | Fijo: `refReporteErroresGou` |

[NotifyQrErrorProducerAdapter.java · 43-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/email/NotifyQrErrorProducerAdapter.java#L43-L63), [EmailParameters.java · 21-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/aws/parameter/EmailParameters.java#L21-L31), [CommonConstant.java · 241](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L241)

**Estructura · lo que envía a la cola** en el primer mensaje. El mensaje omite los campos nulos. Los valores son de ejemplo:

```json
{
  "recipients": ["<qr.email.error.support-email>", "usuario@ejemplo.com"],
  "parameters": {
    "#company-name": "Comercio Ejemplo",
    "type": "Activación-QR",
    "#StatusCode": "E-001",
    "#StatusDesc": "No se pudo generar el QR",
    "date": "2026/12/10 3:45 PM",
    "emailUser": "usuario@ejemplo.com",
    "phoneUser": "3000000000",
    "footer": "<qr.email.footer con el año>"
  },
  "template": "<qr.email.error.template-name>",
  "externalTemplateCode": "<qr.email.error.template-code>",
  "subject": "Error al activar el QR",
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "numberPhone": "3000000000",
  "email": "usuario@ejemplo.com",
  "typeNotif": "refReporteErroresGou"
}
```

[NotificationMessage.java · 25-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/email/NotificationMessage.java#L25-L56)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` antes del controlador; si no puede, responde HTTP 500. Ver [filtro de sesión](../index.md#filtro-de-sesión) | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar` |
| Controlador | Recibe el `POST` con `idtoken` y lleva `@InboundTrace` con la etiqueta `/qr/error/email` | [QrErrorController.java · 60-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrErrorController.java#L60-L67) |
| Handler | Descifra y lee el token, busca el usuario en la caché y valida `type`. Lleva `@OutboundTrace`, que escribe en el log el `idtoken` cifrado | [QrEmailErrorHandler.java · 54-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrEmailErrorHandler.java#L54-L92) |
| Descifrado AES | Descifra `idtoken` y convierte su error en HTTP 412, aunque con un `idtoken` no vacío ese error no llega: antes responde el filtro de sesión con HTTP 500 | [AESDecryptionLibrary.java · 30-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L30-L40), [CipherExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/CipherExceptionHandler.java#L29-L39) |
| Caché del usuario | Busca el perfil del usuario en Redis. Sin conexión, HTTP 412 | [UserProfileCacheService.java · 44-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/UserProfileCacheService.java#L44-L53), [RedisExceptionHandler.java · 29-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/RedisExceptionHandler.java#L29-L38) |
| Servicio de dominio | Descifra el correo y el teléfono, arma los parámetros y pide las dos notificaciones | [QrEmailErrorService.java · 50-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrEmailErrorService.java#L50-L94) |
| Descifrado RSA | Descifra `emailUser` y `phoneUser` y devuelve nulo si no puede | [RsaEncryption.java · 31-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/RsaEncryption.java#L31-L41) |
| Productor de la cola | Arma cada mensaje y lo envía a la cola de SQS de `aws.sqs.notification-queue` | [NotifyQrErrorProducerAdapter.java · 31-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/email/NotifyQrErrorProducerAdapter.java#L31-L63), [JmsNotificationProducer.java · 23-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/email/JmsNotificationProducer.java#L23-L29) |
