---
title: Enviar correo con el QR
summary: Arma la notificación con el código QR del comercio del usuario en sesión y la deja en la cola de notificaciones para que se envíe al correo indicado.
---
# Enviar correo con el QR

Arma un correo con el código QR del comercio y lo deja en la cola de notificaciones de SQS. Commerce Management no envía el correo: solo deja el mensaje en la cola. El comercio sale del usuario en sesión, que se busca en la caché con el token `idtoken`; la dirección de destino llega en la cabecera `email`.

`GET /v1/qr/email`

## Entrada

No lleva parámetros de ruta ni body.

### Cabeceras

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `idtoken` | Cabecera | JWT del usuario, cifrado con AES. De él salen el usuario y el comercio para buscar la sesión en la caché. Obligatoria: si falta, Micronaut responde HTTP 400 | `<jwt cifrado>` |
| `email` | Cabecera | Dirección a la que va el correo. No se valida. Obligatoria: si falta, Micronaut responde HTTP 400 | `comercio@ejemplo.com` |

[CommerceQrEmailController.java · 51-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceQrEmailController.java#L51-L58), [CommonConstant.java · 96-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L96-L97)

**Entrada · lo que recibe**

```
GET /v1/qr/email
idtoken: <jwt cifrado>
email: comercio@ejemplo.com
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Cuando todo sale bien responde HTTP 200 **sin cuerpo**. Ese 200 dice que la notificación se intentó dejar en la cola, no que se envió: si falla el envío a la cola, el error solo queda en el log.

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Armó la notificación. También si no pudo dejarla en la cola |
| 400 | — | Falta la cabecera `idtoken` o `email`. Responde Micronaut |
| 500 | — | `idtoken` no se pudo descifrar o no se lee como JWT. Responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del endpoint |
| 412 | `"12"` | La librería de caché no pudo descifrar un dato al buscar la sesión. `message`: `DISABLED CACHE` |
| 500 | — | No hubo conexión con la caché del usuario. Texto plano del manejador general |
| 500 | — | La segunda parte del `idtoken` trae `-` o `_`: el filtro de sesión la lee, pero la librería de Redis no. Texto plano del manejador general. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |
| 500 | — | El usuario no está en la caché del usuario. Texto plano del manejador general |
| 500 | `"12"` | Falló la lectura del comercio en la caché o en la tabla. `message`: `DISABLED CACHE`, `ERROR DATABASE` o `ERROR DATA LIBRARY` |
| 500 | — | El comercio de la sesión no existe en la tabla de comercios. Texto plano del manejador general |
| 400 | `"2"` | Las dos propiedades de la plantilla están vacías. `message`: `YOU MUST ENTER A BODY, TEMPLATE OR EXTERNAL TEMPLATE CODE` |

[CommerceQrEmailHandler.java · 60-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceQrEmailHandler.java#L60-L77), [UserCacheLibrary.java · 35-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cache/UserCacheLibrary.java#L35-L44), [RedisExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RedisExceptionHandler.java#L26-L35), [CommerceProfileDaoLibrary.java · 70-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L70-L74), [DataCommerceExceptionHandler.java · 26-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/DataCommerceExceptionHandler.java#L26-L36), [NotificationModel.java · 64-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/notification/NotificationModel.java#L64-L71), [RequiredValueExceptionHandler.java · 27-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RequiredValueExceptionHandler.java#L27-L36), [GeneralExceptionHandler.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L40)

### Ejemplos

**Salida · lo que responde** cuando falla la lectura del comercio en la caché: HTTP 500.

```json
{
  "statusCode": "12",
  "message": "DISABLED CACHE"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Envío del correo con el QR del comercio a la cola de notificaciones
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant U as Caché del usuario
  participant R as Caché de comercios
  participant T as Tabla de comercios
  participant Q as Cola de notificaciones
  C->>S: GET /v1/qr/email con idtoken y email
  S->>U: Busca la sesión con cognito:username y custom:commerce
  U-->>S: Datos del usuario, o ninguno
  S->>R: Lee el comercio de la sesión por id
  opt El comercio no está en la caché
    R->>T: La librería lo lee de la tabla y lo guarda en la caché
  end
  R-->>S: Perfil del comercio
  S->>S: Arma la notificación con el nombre y el QR del comercio
  S->>Q: Deja la notificación en la cola
  Q-->>S: Aceptada, o falla
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El cliente envía `idtoken` y `email`. Si `idtoken` no se puede descifrar o no es un JWT, la petición no llega aquí: el [filtro de sesión](../index.md#filtro-de-sesión) ya respondió HTTP 500. [CommerceQrEmailController.java · 51-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceQrEmailController.java#L51-L58)
2. La librería de Redis descifra `idtoken`, lee `cognito:username` y `custom:commerce` y busca la clave `<username>-<commerce>`; si no existe, prueba `<username>-`. [CommerceQrEmailHandler.java · 62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceQrEmailHandler.java#L62), [UserFromCacheService.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UserFromCacheService.java#L26-L29), [UserCacheLibrary.java · 35-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cache/UserCacheLibrary.java#L35-L44); `UserDataService.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).
3. Si no encuentra la sesión, recibe vacío y la petición termina en HTTP 500 al pedir el comercio. Si la librería no puede descifrar, responde HTTP 412 con `"12"`; sin conexión, HTTP 500. [CommerceQrEmailHandler.java · 69-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceQrEmailHandler.java#L69-L70), [UserCacheLibrary.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cache/UserCacheLibrary.java#L41-L43), [UserCacheLibrary.java · 57-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cache/UserCacheLibrary.java#L57-L72)
4. Lee el comercio de la sesión con la librería de Redis, por la clave = id del comercio. [CommerceProfileFindService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileFindService.java#L29-L32), [CommerceProfileDaoLibrary.java · 34-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L34-L69) Ficha en el diccionario de datos: [Caché de comercios](../../arquitectura/datos.md#caché-de-comercios).
5. Si no está en la caché, la librería lo lee de `dale-portal_businesses`, lo descifra y lo guarda en la caché con el TTL de `aws.redis.ttl.commerceCacheTime`. Si el comercio no existe en la tabla, la petición termina en HTTP 500. `CommerceDataService.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
6. Recibe el perfil. Si la caché o la tabla fallan, responde HTTP 500 con `statusCode` `"12"`. [CommerceProfileDaoLibrary.java · 70-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L70-L74)
7. Arma la notificación con el `email` de la cabecera, el nombre y la URL del QR del comercio y los datos del usuario (tabla de abajo). [CommerceQrEmailHandler.java · 72-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceQrEmailHandler.java#L72-L74), [NotificationFactory.java · 39-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationFactory.java#L39-L67)
8. Deja la notificación en la cola de la propiedad `aws.sqs.notification-queue`. [EnqueueNotificationService.java · 33-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/notification/EnqueueNotificationService.java#L33-L36), [NotificationProducerPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/queue/NotificationProducerPort.java#L18-L23)
9. Si la cola falla, el servicio escribe el error en el log y sigue. [EnqueueNotificationService.java · 37-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/notification/EnqueueNotificationService.java#L37-L41)
10. Responde HTTP 200 sin cuerpo: el método del controlador no devuelve nada. [CommerceQrEmailController.java · 54-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceQrEmailController.java#L54-L58)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al enviar el correo con el QR
  A["Llega la petición"] --> B{"¿Trae idtoken y email?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿idtoken se descifra y es un JWT?"}
  C -->|No| R500F["HTTP 500 del filtro de sesión"]
  C -->|Sí| D{"¿La librería pudo descifrar y conectar?"}
  D -->|"No descifró"| R412["HTTP 412, statusCode 12"]
  D -->|"Sin conexión, o no puede decodificar idtoken"| R500C["HTTP 500"]
  D -->|Sí| E{"¿Está la sesión del usuario?"}
  E -->|No| R500U["HTTP 500"]
  E -->|Sí| F{"¿Se leyó el comercio sin error de caché o tabla?"}
  F -->|No| R500D["HTTP 500, statusCode 12"]
  F -->|Sí| G{"¿El comercio existe?"}
  G -->|No| R500N["HTTP 500"]
  G -->|Sí| H{"¿Hay plantilla configurada?"}
  H -->|No| R400T["HTTP 400, statusCode 2"]
  H -->|Sí| I["Deja la notificación en la cola"]
  I --> J{"¿La cola la aceptó?"}
  J -->|No| LOG["Escribe el error en el log"]
  LOG --> R200["HTTP 200 sin cuerpo"]
  J -->|Sí| R200
```

### Mensaje a la cola de notificaciones

- **Cola:** la de la propiedad `aws.sqs.notification-queue`, que `application.yml` fija en `dale-link-sqs-notification`. [NotificationProducerPort.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/queue/NotificationProducerPort.java#L22-L23), [application.yml · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L44)
- **Para qué:** pedir el envío de un correo con la plantilla del QR compartido, el nombre del comercio y el enlace a su imagen QR.

El correo va a la dirección de la cabecera `email`, sin compararla con la del usuario de la sesión. Los parámetros `#dale-phone` y `#dale-email` llevan los textos fijos `dalePhone` y `daleEmailWe`, no un teléfono ni un correo. [NotificationFactory.java · 41-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationFactory.java#L41-L46)

Lo que recibe la cola de notificaciones, en el orden del constructor de `NotificationModel`:

| Campo | Origen |
|---|---|
| `userId` | Fijo: texto vacío |
| `ipAddress` | Fijo: texto vacío |
| `notificationType` | Fijo: `EMAIL` |
| `recipients` | Cabecera: `email`, como lista de un elemento |
| `carbonCopyRecipients` | Fijo: nulo |
| `parameters` | `#dale-phone` = `dalePhone`, `#dale-email` = `daleEmailWe`, `#company-name` = nombre del comercio (`businessName`) y `#link-qr` = URL de la imagen QR del comercio (`qrImageUrl`) |
| `template` | Configuración: `qr.email.template-name-shared-qr` |
| `externalTemplateCode` | Configuración: `qr.email.template-code-shared-qr` |
| `subject` | Fijo: `Tu código QR está listo` |
| `body` | Fijo: texto vacío |
| `resend` | Fijo: `false` |
| `typeDocument` | Fijo: `CC`, que pone el adaptador de la caché del usuario |
| `numberDocument` | Caché del usuario: `document` |
| `numberPhone` | Caché del usuario: `phoneNumber` |
| `email` | Cabecera: `email` |
| `typeNotif` | Fijo: `refEnvioQRGou` |
| `sessionId` | Caché del usuario: `sessionId` |
| `sub` | Caché del usuario: `sub` |

[NotificationModel.java · 44-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/notification/NotificationModel.java#L44-L62), [NotificationFactory.java · 23-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationFactory.java#L23-L33), [NotificationFactory.java · 48-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationFactory.java#L48-L66), [UserCacheLibrary.java · 57-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cache/UserCacheLibrary.java#L57-L72), [EmailParameters.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/parameter/EmailParameters.java#L21-L25)

Las dos propiedades de la plantilla no están en `application.yml`: salen de Parameter Store. El modelo exige destinatarios, tipo y asunto, que aquí siempre llegan. Si `template` y `externalTemplateCode` llegan vacíos, exige `body`, que es vacío: la petición responde HTTP 400 con `"2"`. [NotificationModel.java · 64-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/notification/NotificationModel.java#L64-L71), [NotificationState.java · 15-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/NotificationState.java#L15-L18)

**Estructura · lo que envía a la cola.** Micronaut lo convierte a JSON con su configuración, que omite los campos nulos y vacíos; por eso no salen `userId`, `ipAddress`, `carbonCopyRecipients` ni `body`. Los valores son de ejemplo:

```json
{
  "notificationType": "EMAIL",
  "recipients": ["comercio@ejemplo.com"],
  "parameters": {
    "#dale-phone": "dalePhone",
    "#dale-email": "daleEmailWe",
    "#company-name": "Tienda Prueba",
    "#link-qr": "https://ejemplo.com/qr/tienda-prueba.png"
  },
  "template": "<qr.email.template-name-shared-qr>",
  "externalTemplateCode": "<qr.email.template-code-shared-qr>",
  "subject": "Tu código QR está listo",
  "resend": false,
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "numberPhone": "3000000000",
  "email": "comercio@ejemplo.com",
  "typeNotif": "refEnvioQRGou",
  "sessionId": "SES-001",
  "sub": "<sub del usuario>"
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` antes del controlador; si no puede, responde HTTP 500. Ver [filtro de sesión](../index.md#filtro-de-sesión) | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar` |
| Controlador | Recibe el `GET` con `idtoken` y `email` y no devuelve cuerpo | [CommerceQrEmailController.java · 51-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceQrEmailController.java#L51-L58) |
| Handler | Busca la sesión y el comercio, arma la notificación y la envía | [CommerceQrEmailHandler.java · 60-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceQrEmailHandler.java#L60-L77) |
| Caché del usuario | Busca al usuario con la librería de Redis y fija `typeDocument` = `CC` | [UserFromCacheService.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UserFromCacheService.java#L26-L29), [UserCacheLibrary.java · 35-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cache/UserCacheLibrary.java#L35-L72) |
| Perfil del comercio | Lee el comercio con la librería de Redis, que llena la caché desde la tabla si falta | [CommerceProfileFindService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileFindService.java#L29-L32), [CommerceProfileDaoLibrary.java · 34-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L34-L75) |
| Factory | Arma la notificación del QR compartido | [NotificationFactory.java · 39-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationFactory.java#L39-L67) |
| Modelo de notificación | Exige destinatarios, tipo, asunto y una plantilla o un cuerpo | [NotificationModel.java · 44-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/notification/NotificationModel.java#L44-L91) |
| Parámetros de correo | Cargan las propiedades de la plantilla | [EmailParameters.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/parameter/EmailParameters.java#L21-L25) |
| Servicio de dominio | Deja la notificación en la cola y, si falla, solo escribe el error en el log | [EnqueueNotificationService.java · 33-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/notification/EnqueueNotificationService.java#L33-L42) |
| Productor de la cola | Envía la notificación a la cola de `aws.sqs.notification-queue` | [NotificationProducerPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/queue/NotificationProducerPort.java#L18-L23) |
