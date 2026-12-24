---
title: Enviar notificación
summary: Cómo procesa el servicio un pedido de aviso al leer la cola de notificaciones, qué envía al gateway y cuándo lo reintenta.
---
# Enviar notificación

Este proceso entrega un aviso, como la bienvenida al portal o un QR listo. Empieza cuando llega un mensaje a la cola de notificaciones. El servicio completa el aviso según su tipo, revisa que tenga lo necesario, consigue un token y lo envía a un gateway externo. Si falla, deja el mensaje otra vez en la cola, hasta un número máximo de intentos. [NotificationListener.java · 45-60](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L45-L60), [NotificationDataHandler.java · 40-71](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L40-L71)

## Entrada

La cola es la de la propiedad `aws.sqs.queue-name`, que `application.yml` fija en `dale-link-sqs-notification`. [application.yml · 23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L23)

### Body

El listener recibe cada mensaje como un `NotificationMessage`, en JSON, y pasa por alto los campos que no conoce. [NotificationListener.java · 46](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L46), [NotificationMessage.java · 27-73](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/data/NotificationMessage.java#L27-L73)

En la tabla, "Sin plantilla externa" quiere decir que ni el mensaje ni la plantilla traen un código de plantilla externa.

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `typeNotif` | Texto | No | Tipo de aviso. Fija el asunto, la plantilla del gateway y los datos que se envían. Ver [Tipos de aviso](#tipos-de-aviso). Si llega con otro valor, el aviso falla. Si no llega, el aviso se envía sin asunto ni plantilla |
| `recipients` | Lista de textos | Sí | Destinatarios. Tiene que traer al menos uno, pero no se envían al gateway: el correo sale de `email` |
| `typeDocument` | Texto | Sí | Tipo de documento de la persona. Va al gateway |
| `numberDocument` | Texto | Sí | Número de documento de la persona. Va al gateway |
| `email` | Texto | No | Correo al que va el aviso. El código no revisa que llegue |
| `numberPhone` | Texto | No | Teléfono de la persona. Va al gateway |
| `parameters` | Mapa de texto a texto | Sí, si `typeNotif` llega con un valor distinto de `refRegistroGou` | Datos del aviso, como el nombre del comercio. Las claves empiezan por `#` |
| `notificationType` | Texto | Sin plantilla externa | Canal: `EMAIL` o `SMS`. Otro valor hace que el mensaje no se pueda leer. Puede venir de la plantilla |
| `subject` | Texto | Sin plantilla externa | Asunto. Se revisa que exista, pero no se envía: el asunto que se envía depende de `typeNotif`. Puede venir de la plantilla |
| `body` | Texto | Sin plantilla externa y sin `template` | Texto del aviso. Se revisa que exista, pero no se envía al gateway |
| `template` | Texto | No | Nombre de la plantilla que se busca en la tabla de plantillas. Si llega, `body` no se usa |
| `externalTemplateCode` | Texto | No | Código de una plantilla externa. Si llega, no se busca `template` ni se revisan `notificationType`, `subject` y `body` |
| `attempt` | Número entero | No | Intentos ya hechos. Si no llega, vale 0 |
| `userId` | Texto | No | Usuario. Si llega vacío, se usa `dale.notification.send.user-id`. No se envía al gateway |
| `ipAddress` | Texto | No | Dirección IP. No se envía al gateway: la cabecera usa una de la configuración |
| `copyRecipients` | Lista de textos | No | No se usa. Solo se copia al reintentar |
| `resend` | Verdadero o falso | No | No se usa para decidir. El servicio lo escribe al reintentar |
| `sessionId` | Texto | No | No se usa. Solo se copia al reintentar |
| `sub` | Texto | No | No se usa. Solo se copia al reintentar |

[NotificationMessage.java · 36-72](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/data/NotificationMessage.java#L36-L72), [Notification.java · 62-128](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L62-L128), [RequestBodyFactory.java · 27-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestBodyFactory.java#L27-L58), [NotificationDataHandler.java · 73-90](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L73-L90), [RequestHeadersFactory.java · 37-39](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestHeadersFactory.java#L37-L39)

La única parte que llega cifrada es `parameters.#psw`, en el aviso `refEnvioPJAvalpay`. El servicio la descifra con RSA mediante la librería interna de cifrado. [AvalPayCatalogueStrategy.java · 27-39](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/AvalPayCatalogueStrategy.java#L27-L39)

**Entrada · lo que recibe**

```json
{
  "typeNotif": "refEnvioQRGou",
  "notificationType": "EMAIL",
  "recipients": [
    "comercio@ejemplo.com"
  ],
  "subject": "QR listo",
  "body": "Tu QR está listo",
  "typeDocument": "CC",
  "numberDocument": "1000000000",
  "numberPhone": "3000000000",
  "email": "comercio@ejemplo.com",
  "parameters": {
    "#company-name": "Tienda de prueba",
    "#link-qr": "https://ejemplo.com/qr"
  }
}
```

### Tipos de aviso

`typeNotif` tiene que ser uno de estos siete valores, escrito igual. El asunto, la plantilla y el `XferId` están fijos en el código.

| `typeNotif` | Asunto | Plantilla del gateway | `XferId` |
|---|---|---|---|
| `refRegistroGou` | Bienvenido al Portal de comercios AvalPay | `Correo_Registro_GOU` | `refRegistroGou` |
| `refEnvioPJAvalpay` | Bienvenido al Portal de comercios AvalPay | `EnvioPJ` | `refEnvioPJAvalpay` |
| `refActualziacionPassGou` | Cambiaste tu contraseña en portal de comercios AvalPay | `Correo_Actualizacion_Password_Gou` | `refActualziacionPassGou` |
| `refCompDevolucionGou` | Resultado de tu devolución | `CompDevolucionExit_GOU` | `refCompDevolucionGou` |
| `refQRActivoGou` | Tu código QR ya está activo | `ActivarQR_GOU` | `refEnvioQRGou` |
| `refEnvioQRGou` | Tu código QR está listo | `EnvioQR_GOU` | `refEnvioQRGou` |
| `refReporteErroresGou` | Ha ocurrido un error | `TransaccionError_GOU` | `refCompDevolucionGou` |

[NotificationTypeConfig.java · 14-65](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/NotificationTypeConfig.java#L14-L65), [CommonConstant.java · 15-35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/CommonConstant.java#L15-L35)

> **Por validar.** Si es intencional que dos avisos usen el `XferId` de otro: `refQRActivoGou` envía el de `refEnvioQRGou`, y `refReporteErroresGou`, el de `refCompDevolucionGou`. [NotificationTypeConfig.java · 38-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/NotificationTypeConfig.java#L38-L54)

Cada tipo toma de `parameters` sus propios datos y los envía en `CatalogueInfo`:

| `typeNotif` | Dato que envía | Clave en `parameters` | Evidencia |
|---|---|---|---|
| `refRegistroGou` | Ninguno: no envía `CatalogueInfo` | — | [RequestBodyFactory.java · 53-56](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestBodyFactory.java#L53-L56) |
| `refEnvioPJAvalpay` | `usuario` | `#user` | [AvalPayCatalogueStrategy.java · 35-38](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/AvalPayCatalogueStrategy.java#L35-L38) |
| `refEnvioPJAvalpay` | `constrasena`, escrito así en el código | `#psw`, descifrado | [AvalPayCatalogueStrategy.java · 28-38](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/AvalPayCatalogueStrategy.java#L28-L38), [CommonConstant.java · 54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/CommonConstant.java#L54) |
| `refActualziacionPassGou` | `FirstName` | Primera palabra de `#company-name` | [UpdatePassCatalogueStrategy.java · 21-30](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/UpdatePassCatalogueStrategy.java#L21-L30) |
| `refActualziacionPassGou` | `LastName` | Segunda palabra de `#company-name` | [UpdatePassCatalogueStrategy.java · 21-30](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/UpdatePassCatalogueStrategy.java#L21-L30) |
| `refCompDevolucionGou` | `payerName` | `#payerName` | [DevolutionCatalogueStrategy.java · 20-37](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/DevolutionCatalogueStrategy.java#L20-L37) |
| `refCompDevolucionGou` | `PaymentId` | `#paymentId` | [DevolutionCatalogueStrategy.java · 20-37](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/DevolutionCatalogueStrategy.java#L20-L37) |
| `refCompDevolucionGou` | `PaymentDate` | `#paymentDate` | [DevolutionCatalogueStrategy.java · 20-37](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/DevolutionCatalogueStrategy.java#L20-L37) |
| `refCompDevolucionGou` | `OriginBank` | `#originBank` | [DevolutionCatalogueStrategy.java · 20-37](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/DevolutionCatalogueStrategy.java#L20-L37) |
| `refCompDevolucionGou` | `ReceivingBank` | `#receivingBank` | [DevolutionCatalogueStrategy.java · 20-37](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/DevolutionCatalogueStrategy.java#L20-L37) |
| `refCompDevolucionGou` | `Price` | `#price` | [DevolutionCatalogueStrategy.java · 20-37](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/DevolutionCatalogueStrategy.java#L20-L37) |
| `refQRActivoGou` | `company-name` | `#company-name` | [ActiveQrCatalogueStrategy.java · 20-23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/ActiveQrCatalogueStrategy.java#L20-L23) |
| `refEnvioQRGou` | `company-name` | `#company-name` | [ReadyQrCatalogueStrategy.java · 20-29](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/ReadyQrCatalogueStrategy.java#L20-L29) |
| `refEnvioQRGou` | `link-qr` | `#link-qr` | [ReadyQrCatalogueStrategy.java · 20-29](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/ReadyQrCatalogueStrategy.java#L20-L29) |
| `refReporteErroresGou` | `company-name` | `#company-name` | [ErrorCatalogueStrategy.java · 20-31](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/ErrorCatalogueStrategy.java#L20-L31) |
| `refReporteErroresGou` | `StatusCode` | `#StatusCode` | [ErrorCatalogueStrategy.java · 20-31](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/ErrorCatalogueStrategy.java#L20-L31) |
| `refReporteErroresGou` | `StatusDesc` | `#StatusDesc` | [ErrorCatalogueStrategy.java · 20-31](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/ErrorCatalogueStrategy.java#L20-L31) |

Los nombres de los datos y de las claves están en [CommonConstant.java · 53-78](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/CommonConstant.java#L53-L78).

Si falta una clave que no es `#psw`, el aviso se envía igual: el dato va solo con su nombre, sin valor. Lo mismo pasa si `#psw` llega pero no se puede descifrar; el error queda en el log.

Si falta `#psw`, en cambio, el descifrado lanza un `NullPointerException`, que el catálogo no atrapa. El aviso no se envía y el intento termina en `FAILED_RETRY`. [NotificationDataHandler.java · 65-70](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L65-L70), [AvalPayCatalogueStrategy.java · 28-33](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/AvalPayCatalogueStrategy.java#L28-L33)

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de un mensaje de la cola de notificaciones
  autonumber
  participant Q as Cola de notificaciones
  participant S as Notificaciones EKS
  participant P as Tabla de plantillas
  participant V as Tabla de datos volátiles
  participant T as Servicio de token de ATH
  participant G as Gateway de notificaciones
  Q->>S: Mensaje con el pedido de aviso
  S->>S: Cuenta el intento y revisa el máximo
  S->>S: Completa asunto, plantilla y XferId según typeNotif
  opt El mensaje nombra una plantilla y no trae código externo
    S->>P: Busca la plantilla
    P-->>S: Texto, asunto y canal, o código externo
  end
  S->>S: Reemplaza los parámetros en el texto y valida
  S->>V: Busca un token vigente
  V-->>S: Token, si lo hay
  opt No hay token vigente
    S->>T: Pide un token
    T-->>S: Token y duración
    S->>V: Guarda el token
  end
  S->>S: Arma las cabeceras y el body
  S->>G: POST con el aviso
  G-->>S: HTTP 204, u otra respuesta si falla
  opt El intento falló y se puede reintentar
    S->>Q: Deja el mensaje otra vez, con el intento contado
  end
```

**Paso a paso del diagrama**

1. Un mensaje de la cola inicia el proceso. El mensaje completo se escribe en el log. [NotificationListener.java · 45-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L45-L49)
2. Suma uno a `attempt`. Si pasa de `dale.notification.send.max-attempts`, el aviso termina en `FAILED` y no se envía. [NotificationDataHandler.java · 42-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L42-L49)
3. Pone el `userId` por defecto si falta y busca el tipo de aviso. Un `typeNotif` desconocido termina en `FAILED`. [NotificationDataHandler.java · 75-79](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L75-L79), [Notification.java · 62-74](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L62-L74)
4. Busca la plantilla por su nombre. Ver [Plantilla](#plantilla). [NotificationDataHandler.java · 81-84](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L81-L84) Ficha en el diccionario de datos: [Tabla de plantillas](../arquitectura/datos.md#tabla-de-plantillas).
5. Toma de la plantilla el texto, el asunto y el canal, o solo el código externo. Sin fila, sigue sin plantilla. [Notification.java · 98-108](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L98-L108), [TemplateDynamoAdapter.java · 36-43](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/TemplateDynamoAdapter.java#L36-L43)
6. Reemplaza cada clave de `parameters` en el texto y revisa los datos obligatorios. Si falta uno, termina en `FAILED`. [Notification.java · 76-96](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L76-L96), [Notification.java · 110-120](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L110-L120)
7. Antes de armar las cabeceras, la librería busca un token guardado. [RequestHeadersFactory.java · 44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestHeadersFactory.java#L44), [AthTokenManager.java · 19-23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L19-L23) Ficha en el diccionario de datos: [Tabla de datos volátiles](../arquitectura/datos.md#tabla-de-datos-volátiles).
8. Recibe el token solo si no ha vencido. `VolatileData.class` en `dale-pasarela-commons-1.1.0-6.jar`
9. Sin token vigente, la librería pide uno. Ver [Llamada al servicio de token](#llamada-al-servicio-de-token).
10. Recibe el token. Si la petición falla, el intento termina en `FAILED_RETRY`. [AthTokenManager.java · 25-27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L25-L27), [NotificationDataHandler.java · 65-70](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L65-L70)
11. Guarda el token hasta que venza. `Util.class` en `dale-pasarela-commons-1.1.0-6.jar`
12. Arma las cabeceras y el body. Un dato obligatorio que falta aquí, como `typeDocument`, termina en `FAILED_RETRY`. [NotificationDataHandler.java · 55-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L55-L58), [RequestBodyFactory.java · 27-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestBodyFactory.java#L27-L58)
13. Envía el aviso y escribe en el log las cabeceras y el body. Ver [Llamada al gateway de notificaciones](#llamada-al-gateway-de-notificaciones). [NotificationConsumerHttp.java · 56-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L56-L59)
14. Solo HTTP 204 es un envío exitoso. Cualquier otra respuesta termina en `FAILED_RETRY`. [NotificationConsumerHttp.java · 65-69](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L65-L69), [NotificationService.java · 41-47](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/service/NotificationService.java#L41-L47)
15. Con `FAILED_RETRY`, deja el mensaje otra vez en la cola, sin espera. Ver [Mensaje a la cola de notificaciones](#mensaje-a-la-cola-de-notificaciones). [NotificationListener.java · 56-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L56-L59)

> **Importante.** El log guarda datos sensibles. El paso 13 escribe la cabecera `Authorization` con el token y el body completo, que en `refEnvioPJAvalpay` lleva la contraseña ya descifrada. Los pasos 1 y 15 escriben los datos personales del mensaje. [NotificationConsumerHttp.java · 56](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L56), [NotificationListener.java · 47](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L47), [NotificationListener.java · 53](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L53), [AvalPayCatalogueStrategy.java · 35-38](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/AvalPayCatalogueStrategy.java#L35-L38)

### Flujo

Primero revisa el mensaje y completa el aviso:

```mermaid
flowchart TD
  accTitle: Decisiones al preparar una notificación
  A["Llega un mensaje a la cola"] --> R{"¿Se puede leer?"}
  R -->|No| LOG["Queda en el log y no se procesa"]
  R -->|Sí| B{"¿Pasó el máximo de intentos?"}
  B -->|Sí| F1["FAILED · No se envía más"]
  B -->|No| C{"¿typeNotif está vacío o es conocido?"}
  C -->|No| F2["FAILED · Tipo desconocido"]
  C -->|Sí| D{"¿Trae template y no trae externalTemplateCode?"}
  D -->|No| SIG["Aviso completo: sigue al envío"]
  D -->|Sí| P{"¿Respondió la tabla de plantillas?"}
  P -->|Sí| SIG
  P -->|No| RET["FAILED_RETRY · Vuelve a la cola"]
```

Después lo valida y lo envía:

```mermaid
flowchart TD
  accTitle: Decisiones al enviar una notificación y resultado de cada salida
  A["Aviso completo"] --> X{"¿Se pudieron reemplazar los parámetros?"}
  X -->|No| RET["FAILED_RETRY · Vuelve a la cola"]
  X -->|Sí| V{"¿Están los datos obligatorios?"}
  V -->|No| F3["FAILED · Falta un dato"]
  V -->|Sí| T{"¿Hay token de ATH y se armó el body?"}
  T -->|No| RET
  T -->|Sí| H{"¿El gateway respondió HTTP 204?"}
  H -->|No| RET
  H -->|Sí| OK["SUCCESS · Aviso entregado"]
```

Con un código de plantilla externa no hay parámetros que reemplazar, así que esa decisión siempre sale bien. [Notification.java · 110-113](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L110-L113)

Qué deja cada error:

| Qué falla | Resultado | Mensaje en `result` | Evidencia |
|---|---|---|---|
| Se pasó del máximo de intentos | `FAILED` | Ninguno | [NotificationDataHandler.java · 45-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L45-L49) |
| `typeNotif` no es uno de los siete | `FAILED` | `Invalid notification type code: ` y el valor | [Notification.java · 67-68](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L67-L68) |
| `recipients` falta o está vacío | `FAILED` | `The recipients are mandatory` | [Notification.java · 77-79](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L77-L79) |
| Sin canal y sin plantilla externa | `FAILED` | `The notification type (channel) is mandatory` | [Notification.java · 85-88](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L85-L88) |
| Sin asunto y sin plantilla externa | `FAILED` | `The notification does not have a subject` | [Notification.java · 89-91](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L89-L91) |
| Sin texto, sin `parameters` y sin plantilla externa | `FAILED` | `The notification does not have a message body` | [Notification.java · 92-94](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L92-L94) |
| Sin texto, pero con `parameters` y sin plantilla externa | `FAILED_RETRY` | Ninguno: es un `NullPointerException` | [Notification.java · 115-118](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L115-L118) |
| Un valor de `parameters` es nulo, sin plantilla externa | `FAILED_RETRY` | Ninguno: es un `NullPointerException` | [Notification.java · 116-118](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L116-L118) |
| Falta `parameters` en un tipo que lo necesita | `FAILED_RETRY` | Ninguno: es un `NullPointerException` | [RequestBodyFactory.java · 53-56](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestBodyFactory.java#L53-L56) |
| Falta `#psw` en `refEnvioPJAvalpay` | `FAILED_RETRY` | Ninguno: es un `NullPointerException` | [AvalPayCatalogueStrategy.java · 28-33](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/impl/AvalPayCatalogueStrategy.java#L28-L33) |
| Falta `typeDocument` o `numberDocument` | `FAILED_RETRY` | Ninguno: es un `NullPointerException` | [RequestBodyFactory.java · 34](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestBodyFactory.java#L34) |
| Falla la tabla de plantillas | `FAILED_RETRY` | El mensaje del error | [NotificationDataHandler.java · 65-70](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L65-L70) |
| No se obtiene el token de ATH | `FAILED_RETRY` | `CAN NOT GENERATE ATH TOKEN` | [AthTokenManager.java · 25-27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L25-L27), [NotificationState.java · 9](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/exception/NotificationState.java#L9) |
| El gateway no responde HTTP 204 | `FAILED_RETRY` | Ver [Llamada al gateway de notificaciones](#llamada-al-gateway-de-notificaciones) | [NotificationService.java · 50-63](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/service/NotificationService.java#L50-L63) |

`Notification` tiene una validación más, `Notification configuration missing`. No se alcanza en este proceso, porque el tipo siempre se configura antes. [Notification.java · 81-83](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L81-L83), [NotificationDataHandler.java · 79](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L79)

Los `NullPointerException` fallan igual en cada intento, así que el mensaje da todas las vueltas hasta llegar al máximo.

El primer rombo del primer diagrama ocurre antes del código del servicio. Si el mensaje no es un JSON válido, o `notificationType` no es `EMAIL` ni `SMS`, Micronaut escribe `Failed to process a message` en el log. El error no llega a la cola, así que el mensaje no se reintenta. Lo mismo pasa si falla dejar el reintento en la cola. Comprobado en `AbstractJMSListenerMethodProcessor` de micronaut-jms-core 2.0.0-M1.

### Plantilla

Solo se busca si el mensaje trae `template` y no trae `externalTemplateCode`. [Notification.java · 122-124](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L122-L124)

| Lo que hay en la tabla | Qué hace |
|---|---|
| La fila trae `external_template_code` | Guarda ese código y no toma nada más de la fila |
| La fila no trae código externo | Toma `body` y `notification_type`, aunque estén vacíos, y `subject` solo si tiene valor |
| No hay fila con ese nombre | Escribe un aviso en el log y sigue sin texto. No usa el `body` del mensaje |

[Notification.java · 98-108](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L98-L108), [TemplateDynamoAdapter.java · 31-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/TemplateDynamoAdapter.java#L31-L44), [NotificationDataHandler.java · 81-87](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L81-L87)

El texto, el asunto y el canal de la plantilla solo sirven para la validación: no van en el body del gateway. [RequestBodyFactory.java · 31-51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestBodyFactory.java#L31-L51)

Ficha en el diccionario de datos: [Tabla de plantillas](../arquitectura/datos.md#tabla-de-plantillas).

### Llamada al servicio de token

El gateway recibe un token de acceso en la cabecera `Authorization`. Lo consigue la librería `dale-pasarela-commons`, no el código propio. Primero busca uno vigente en la [tabla de datos volátiles](../arquitectura/datos.md#tabla-de-datos-volátiles). Si no lo hay, lo pide y lo guarda. Comprobado en `Util.class` y `AthTokenService.class` de `dale-pasarela-commons-1.1.0-6.jar`. [AthTokenManager.java · 18-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L18-L28)

- **Método y URL:** `POST` a la URL del parámetro `/<ruta>/lib/ath/auth-url`, sin cambios. `<ruta>` es el valor de `dale.notification.dale-runway`. [RequestHeadersFactory.java · 44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestHeadersFactory.java#L44), [NotificationConfiguration.java · 46-47](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/NotificationConfiguration.java#L46-L47)
- **Certificado:** el que baja de S3 con `/<ruta>/lib/ath/s3/key`. Ver [Certificados](../arquitectura/datos.md#certificados).

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/x-www-form-urlencoded` |
| `Accept` | Fijo: `application/json` |

El body va como formulario:

| Campo | Origen |
|---|---|
| `client_id` | Parámetro `/<ruta>/lib/ath/client-id` |
| `client_secret` | Parámetro `/<ruta>/lib/ath/client-secret` |
| `scope` | Parámetro `/<ruta>/lib/ath/scope` |
| `grant_type` | Parámetro `/<ruta>/lib/ath/grant-type` |

**Estructura · lo que envía**

```text
client_id=<client-id>&client_secret=<client-secret>&scope=<scope>&grant_type=<grant-type>
```

**Qué lee de la respuesta:**

| Campo | Para qué |
|---|---|
| `access_token` | Va en `Authorization`, después del tipo y un espacio |
| `token_type` | Va al inicio de `Authorization` |
| `expires_in` | Segundos que se guarda el token para reusarlo |

Si la librería no puede obtener el token, el intento termina en `FAILED_RETRY` con `CAN NOT GENERATE ATH TOKEN`. [AthTokenManager.java · 22-27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L22-L27), [NotificationState.java · 9](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/exception/NotificationState.java#L9)

### Llamada al gateway de notificaciones

Entrega el aviso.

- **Método y URL:** `POST` a la URL de la propiedad `dale.notification.send.endpoint`, sin ruta ni parámetros agregados. [NotificationConsumerHttp.java · 45](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L45), [NotificationConsumerHttp.java · 57](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L57)
- **Certificado:** el de `aws.s3.bucket` y `aws.s3.key`. Ver [Certificados](../arquitectura/datos.md#certificados). [HttpClientNotificationConfiguration.java · 41-61](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/HttpClientNotificationConfiguration.java#L41-L61)
- **Tiempo máximo de espera de la respuesta:** 10 segundos, el de Micronaut. El código no lo cambia. `HttpClientConfiguration` de micronaut-http-client-core 3.6.0, [HttpClientNotificationConfiguration.java · 29-38](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/HttpClientNotificationConfiguration.java#L29-L38)

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/json`, puesto por Micronaut |
| `X-RqUID` | Generado: fecha y hora actual, `yyyyMMddHHmmss` |
| `X-NextDt` | Generado: fecha y hora actual, `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `X-Channel` | Fijo: `GOU` |
| `X-Name` | Fijo: `GOU` |
| `X-CompanyId` | Fijo: `0001` |
| `X-GovIssueIdentType` | Mensaje: `typeDocument`, tal como llega |
| `X-IdentSerialNum` | Mensaje: `numberDocument`, tal como llega |
| `X-IPAddr` | Configuración: `dale.notification.send.ip-address` |
| `X-SessKey` | Fijo: el valor de la constante `LATINIA` |
| `X-Version` | Fijo: `V1.0` |
| `X-Language` | Fijo: `es_CO` |
| `X-IBM-Client-Id` | Configuración: `dale.notification.headers.ibm-client-id` |
| `Authorization` | Generado: el tipo y el token que da la librería de ATH |

[RequestHeadersFactory.java · 23-47](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestHeadersFactory.java#L23-L47), [CommonConstant.java · 8-12](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/CommonConstant.java#L8-L12), [CommonConstant.java · 36-51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/CommonConstant.java#L36-L51)

| Campo | Origen |
|---|---|
| `CustId.SPName` | Fijo: `BBOG` |
| `CustId.CustPermId` | `0001`, `typeDocument` en mayúsculas y `numberDocument`, unidos y sin espacios alrededor |
| `PhoneNum[].Phone` | Mensaje: `numberPhone` |
| `MsgEmail.EmailFromInfo.EmailAddr` | Fijo: vacío |
| `MsgEmail.EmailToBccInfo.EmailAddr` | Fijo: vacío |
| `MsgEmail.EmailToCcInfo.EmailAddr` | Fijo: vacío |
| `MsgEmail.EmailToInfo.EmailAddr` | Mensaje: `email` |
| `MsgEmail.MsgPrivate` | Fijo: vacío |
| `MsgEmail.MsgPublic` | La plantilla del gateway, según `typeNotif` |
| `MsgEmail.MsgTemplate` | La plantilla del gateway, según `typeNotif` |
| `MsgEmail.Subject` | El asunto, según `typeNotif` |
| `SecretList.SecretId` | Fijo: el valor de la constante `SEC_ID_BIENVENIDA`. Solo va si llega `typeNotif` |
| `SecretList.Secret` | Fijo: el valor de la constante `LATINIA` |
| `XferId` | Según `typeNotif` |
| `CatalogueInfo[].AdditionalData[]` | Un `Name` y un `Value` por dato, según `typeNotif`. Ver [Tipos de aviso](#tipos-de-aviso) |

[RequestBodyFactory.java · 27-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestBodyFactory.java#L27-L58), [NotificationRequest.java · 20-39](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notificationrespmodel/NotificationRequest.java#L20-L39), [AbstractCatalogueStrategy.java · 11-22](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/AbstractCatalogueStrategy.java#L11-L22), [Notification.java · 70-73](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L70-L73)

**Estructura · lo que envía.** Es el JSON del mensaje de ejemplo. Los campos nulos no se envían:

```json
{
  "CustId": {
    "SPName": "BBOG",
    "CustPermId": "0001CC1000000000"
  },
  "PhoneNum": [
    {
      "Phone": "3000000000"
    }
  ],
  "MsgEmail": {
    "EmailFromInfo": {
      "EmailAddr": ""
    },
    "EmailToBccInfo": {
      "EmailAddr": ""
    },
    "EmailToCcInfo": {
      "EmailAddr": ""
    },
    "EmailToInfo": {
      "EmailAddr": "comercio@ejemplo.com"
    },
    "MsgPrivate": "",
    "MsgPublic": "EnvioQR_GOU",
    "MsgTemplate": "EnvioQR_GOU",
    "Subject": "Tu código QR está listo"
  },
  "SecretList": {
    "SecretId": "<valor de SEC_ID_BIENVENIDA>",
    "Secret": "<valor de LATINIA>"
  },
  "XferId": "refEnvioQRGou",
  "CatalogueInfo": [
    {
      "AdditionalData": [
        {
          "Name": "company-name",
          "Value": "Tienda de prueba"
        }
      ]
    },
    {
      "AdditionalData": [
        {
          "Name": "link-qr",
          "Value": "https://ejemplo.com/qr"
        }
      ]
    }
  ]
}
```

**Qué lee de la respuesta:** primero el código HTTP. Con 204, el aviso quedó entregado y no lee nada más. Con cualquier otro, también un 200, lo toma como error y busca el motivo en el JSON:

| Respuesta del gateway | Motivo que guarda en `result` | `resend` |
|---|---|---|
| Un JSON con `MsgRsHdr.Status.StatusDesc` | Ese texto | `true` si el código es 500 o más; si no, `false` |
| Un JSON sin ese dato, pero con `errorResult.message` | Ese texto | `true` si el código es 500 o más; si no, `false` |
| Un JSON sin ninguno de los dos | `Unknown Gateway Error` | `true` si el código es 500 o más; si no, `false` |
| Sin cuerpo, o con uno que no es JSON | `Unknown Error` | `false` |
| No responde en el tiempo máximo | `Connection Timeout` | `true` |
| Otro error, como no poder conectarse | El mensaje del error | `false` |

[NotificationConsumerHttp.java · 61-124](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L61-L124), [NotificationService.java · 50-82](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/service/NotificationService.java#L50-L82)

`resend` no cambia lo que pasa después: todos estos casos se reintentan, también los errores 4xx. El listener solo mira el resultado, que siempre es `FAILED_RETRY`. [NotificationService.java · 57-60](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/service/NotificationService.java#L57-L60), [NotificationListener.java · 56](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L56)

> **Importante.** Un aviso puede llegar repetido. Si el gateway lo recibe pero tarda más de 10 segundos, o responde un código distinto de 204, el servicio lo vuelve a enviar. [NotificationConsumerHttp.java · 65-76](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L65-L76)

### Mensaje a la cola de notificaciones

Cuando el intento termina en `FAILED_RETRY`, el servicio deja el aviso otra vez en la misma cola que lee: `aws.sqs.queue-name`, que `application.yml` fija en `dale-link-sqs-notification`. Así lo reintenta más tarde. [NotificationListener.java · 56-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L56-L59), [JmsNotificationProducer.java · 28-29](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/JmsNotificationProducer.java#L28-L29), [application.yml · 23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L23)

El body es el mismo `NotificationMessage` de la [Entrada](#body), con estos cambios:

| Campo | Qué lleva en el reintento |
|---|---|
| `attempt` | Los intentos ya hechos |
| `userId` | El de la configuración, si no había llegado |
| `resend` | Lo que calculó la llamada al gateway. Si el intento falló antes de esa llamada, conserva el valor que traía el mensaje, y no va si no traía ninguno |
| `notificationType` | El de la plantilla, si se usó |
| `subject` | El de la plantilla, si se usó y tenía valor |
| `externalTemplateCode` | El de la plantilla, si lo tenía. En el siguiente intento ya no se busca la plantilla |

[NotificationMessageMapper.java · 39-47](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/data/NotificationMessageMapper.java#L39-L47), [Notification.java · 98-108](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L98-L108), [NotificationDataHandler.java · 42-43](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L42-L43), [NotificationDataHandler.java · 75-77](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L75-L77)

El motivo del fallo no va en el mensaje: solo queda en el log. Los campos nulos no se envían. [NotificationMessage.java · 31](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/data/NotificationMessage.java#L31)

**Estructura · lo que envía**

```json
{
  "userId": "<usuario por defecto>",
  "notificationType": "EMAIL",
  "recipients": [
    "comercio@ejemplo.com"
  ],
  "parameters": {
    "#company-name": "Tienda de prueba",
    "#link-qr": "https://ejemplo.com/qr"
  },
  "subject": "QR listo",
  "body": "Tu QR está listo",
  "attempt": 1,
  "resend": true,
  "typeDocument": "CC",
  "numberDocument": "1000000000",
  "numberPhone": "3000000000",
  "email": "comercio@ejemplo.com",
  "typeNotif": "refEnvioQRGou"
}
```

### Máximo de intentos

`dale.notification.send.max-attempts` dice cuántas veces se intenta un aviso. Con 3, el aviso se intenta tres veces. Después del tercer fallo vuelve a la cola una vez más; al leerlo, el servicio ve que pasó el máximo y lo descarta. [NotificationDataHandler.java · 42-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L42-L49), [NotificationConfiguration.java · 37-38](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/NotificationConfiguration.java#L37-L38)

Entre un intento y otro no hay espera: el mensaje se puede leer apenas llega a la cola. [JmsNotificationProducer.java · 24-30](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/JmsNotificationProducer.java#L24-L30)

## Códigos de estado

El resultado de cada intento es uno de tres valores. No se guarda en ninguna tabla ni se avisa a nadie: solo se escribe en el log. [NotificationListener.java · 53-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L53-L54)

| Resultado | Qué significa | Evidencia |
|---|---|---|
| `SUCCESS` | El gateway respondió HTTP 204 | [NotificationService.java · 41-45](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/service/NotificationService.java#L41-L45) |
| `FAILED` | Falta un dato, el tipo no existe o se pasó del máximo. No se reintenta | [NotificationDataHandler.java · 45-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L45-L49), [NotificationDataHandler.java · 59-63](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L59-L63) |
| `FAILED_RETRY` | Falló el envío o hubo un error inesperado. Vuelve a la cola | [NotificationService.java · 57-60](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/service/NotificationService.java#L57-L60), [NotificationDataHandler.java · 65-70](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L65-L70) |

Los valores, y cuál se reintenta, están definidos en [NotificationStatusEnum.java · 18-27](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/enums/NotificationStatusEnum.java#L18-L27).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `NotificationListener` | Escucha la cola, llama al handler y pide el reintento | [NotificationListener.java · 32-61](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationListener.java#L32-L61) |
| `NotificationMessage` | El mensaje de la cola, de entrada y de reintento | [NotificationMessage.java · 27-73](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/data/NotificationMessage.java#L27-L73) |
| `NotificationMessageMapper` | Pasa el mensaje a la clase del dominio y al revés | [NotificationMessageMapper.java · 22-48](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/data/NotificationMessageMapper.java#L22-L48) |
| `NotificationDataHandler` | Ordena los pasos y convierte cada error en un resultado | [NotificationDataHandler.java · 28-91](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/handler/NotificationDataHandler.java#L28-L91) |
| `Notification` | La notificación, con la configuración por tipo, la plantilla y las validaciones | [Notification.java · 26-129](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/Notification.java#L26-L129) |
| `NotificationTypeConfig` | Los siete tipos de aviso | [NotificationTypeConfig.java · 12-66](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/model/notification/NotificationTypeConfig.java#L12-L66) |
| `RequestHeadersFactory` | Arma las cabeceras, con el token | [RequestHeadersFactory.java · 16-48](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestHeadersFactory.java#L16-L48) |
| `RequestBodyFactory` | Arma el body y elige el catálogo del tipo de aviso | [RequestBodyFactory.java · 16-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/factory/RequestBodyFactory.java#L16-L59) |
| Catálogos | Seis clases, una por tipo de aviso con datos propios: `ActiveQr`, `AvalPay`, `Devolution`, `Error`, `ReadyQr` y `UpdatePass`, todas terminadas en `CatalogueStrategy` | [AbstractCatalogueStrategy.java · 9-23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/AbstractCatalogueStrategy.java#L9-L23), [CatalogueBuilderStrategy.java · 8-12](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/application/strategy/CatalogueBuilderStrategy.java#L8-L12) |
| `NotificationService` | Llama al gateway y decide si el envío fue exitoso | [NotificationService.java · 24-83](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/domain/service/NotificationService.java#L24-L83) |
| `NotificationConsumerHttp` | Cliente del gateway. Ver [Llamada al gateway de notificaciones](#llamada-al-gateway-de-notificaciones) | [NotificationConsumerHttp.java · 37-125](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/consumer/NotificationConsumerHttp.java#L37-L125) |
| `AthTokenManager` | Pide el token a la librería. Ver [Llamada al servicio de token](#llamada-al-servicio-de-token) | [AthTokenManager.java · 14-29](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/lib/token/AthTokenManager.java#L14-L29) |
| `TemplateDynamoAdapter` y `TemplateDynamoRepository` | Leen la tabla de plantillas. Ver [Plantilla](#plantilla) | [TemplateDynamoAdapter.java · 24-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/TemplateDynamoAdapter.java#L24-L54), [TemplateDynamoRepository.java · 24-40](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/TemplateDynamoRepository.java#L24-L40) |
| `NotificationProducerAdapter` y `JmsNotificationProducer` | Dejan el reintento en la cola | [NotificationProducerAdapter.java · 23-36](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/NotificationProducerAdapter.java#L23-L36), [JmsNotificationProducer.java · 24-30](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/jms/JmsNotificationProducer.java#L24-L30) |
| Cola de notificaciones | La que lee y en la que reintenta | [application.yml · 23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/resources/application.yml#L23) |
| Tabla de plantillas | Tabla de DynamoDB que solo lee | [NotificationTemplateDynamoEntity.java · 22-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-MS-notificaciones-eks-backend/blob/44eb76bad72cf8c9cd10db4bcad9852e009782cc/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/persistence/model/NotificationTemplateDynamoEntity.java#L22-L44) |
| Tabla de datos volátiles | Tabla de DynamoDB de la librería, con el token | `VolatileDynamoModel.class` en `dale-pasarela-commons-1.1.0-6.jar` |

Ningún endpoint consulta el resultado de un aviso.
