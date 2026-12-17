---
title: Activación del QR
summary: Cómo guarda el servicio los datos del QR de un comercio al leer la cola de activación, sus códigos de estado 14, 15 y 16, dónde los guarda y el correo que deja en cola.
---
# Activación del QR

Activar el QR es dejar listo el QR de cobro en el perfil del comercio. El servicio lo hace cuando recibe un mensaje en la cola de activación: guarda los datos del QR y el `merchantId`, refresca la caché, publica cada avance en AppSync y deja en cola el correo de QR activo. [QRCommerceUpdateListener.java · 39-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/QRCommerceUpdateListener.java#L39-L49), [QRCommerceUpdateHandler.java · 102-147](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L102-L147)

## Entrada

La cola es la de la propiedad `aws.sqs.qr-commerce-update`. No está en el repositorio: sale de Parameter Store. El listener atiende de 1 a 10 mensajes a la vez (`aws.sqs.concurrency` = `1-10`) y solo existe si `micronaut.jms.sqs.enabled` está activa. [QRCommerceUpdateListener.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/QRCommerceUpdateListener.java#L24-L27), [QRCommerceUpdateListener.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/QRCommerceUpdateListener.java#L39), [application.yml · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L42-L45)

El listener recibe cada mensaje como un `QRCommerceUpdateData`. Ningún campo llega cifrado. [QRCommerceUpdateData.java · 17-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/QRCommerceUpdateData.java#L17-L29)

| Campo | Tipo | Qué es |
|---|---|---|
| `idCommerce` | Texto | Comercio que se activa. Es la clave de la tabla de comercios, de la caché del comercio y el `idCommerce` de cada fila de generaciones |
| `qrData` | Texto | Datos del QR. Se guardan en `qr_data` del comercio |
| `merchantId` | Texto | Llave del comercio. Se guarda cifrada con RSA en `agreement_id` |
| `idMachine` | Texto | Va como `variables.id` en cada publicación en AppSync |
| `sub` | Texto | Va como `variables.sub` en cada publicación en AppSync |

[QRCommerceUpdateFactory.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/QRCommerceUpdateFactory.java#L18-L22), [QRCommerceUpdateHandler.java · 103-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L103-L110)

El código no valida ningún campo del mensaje: ni el listener, ni la factory, ni el handler. [QRCommerceUpdateData.java · 17-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/QRCommerceUpdateData.java#L17-L29), [QRCommerceUpdateFactory.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/QRCommerceUpdateFactory.java#L18-L22)

Si `qrData` o `merchantId` llegan nulos, el comercio se guarda sin `qr_data` o sin `agreement_id`: el cifrado salta los nulos y `putItem` reemplaza el registro completo. [QRCommerceUpdateService.java · 37-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QRCommerceUpdateService.java#L37-L39), [RsaCipherDataCommerceUtil.java · 46-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L46-L48), [CommerceProfileRepositoryDynamodb.java · 74-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L74-L80)

Si `idMachine` o `sub` llegan nulos, Gson los omite de la publicación en AppSync y el servicio no revisa la respuesta. [SubQrRegisterStatusConsumerHttp.java · 66-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L66-L71)

**Entrada · lo que recibe**

```json
{
  "idCommerce": "a1b2c3d4e5f6",
  "qrData": "<datos del QR>",
  "merchantId": "MERCH-001",
  "idMachine": "SES-001",
  "sub": "<sub del usuario>"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de un mensaje de la cola de activación del QR
  autonumber
  participant Q as Cola de activación
  participant S as Commerce Management
  participant N as Suscripción de estado (AppSync)
  participant G as Tabla de generaciones de QR
  participant D as Tabla de comercios
  participant R as Caché (Redis)
  participant M as Cola de notificaciones
  Q->>S: Mensaje con los datos del QR
  S->>N: Publica 14
  S->>G: Escribe 14
  S->>D: Lee el comercio por id
  S->>D: Guarda qrData y merchantId
  S->>N: Publica 15
  S->>G: Escribe 15
  S->>R: Actualiza la caché del comercio
  S->>N: Publica 16
  S->>G: Escribe 16
  S->>R: Lee la caché de sesión del usuario
  S->>M: Deja en cola el correo de QR activo
```

**Paso a paso del diagrama**

1. Un mensaje de la cola de activación inicia el proceso. [QRCommerceUpdateListener.java · 39-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/QRCommerceUpdateListener.java#L39-L49)
2. Publica el `14` en AppSync, antes de escribir nada. [QRCommerceUpdateHandler.java · 103-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L103-L114), [QRCommerceUpdateHandler.java · 149-156](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L149-L156)
3. Escribe una fila con el `14` en la tabla de generaciones de QR. [QRCommerceUpdateHandler.java · 115-120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L115-L120), [QrGenerationRepositoryDynamodb.java · 34-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/QrGenerationRepositoryDynamodb.java#L34-L48) Ficha en el diccionario de datos: [Tabla de generaciones de QR](../arquitectura/datos.md#tabla-de-generaciones-de-qr).
4. Lee el comercio por `idCommerce` y descifra con RSA sus cinco datos sensibles. Si no existe, lanza `FindCommerceException` con el código `07`. Un dato que no se puede descifrar queda nulo, porque la librería solo lo registra en el log; al guardar, ese atributo se borra. [RsaDecipherDataCommerceUtil.java · 57-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L57-L62), [RSADecryptionLibrary.java · 46-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L46-L49), [QRCommerceUpdateService.java · 33-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QRCommerceUpdateService.java#L33-L36), [QRCommerceUpdateService.java · 43-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QRCommerceUpdateService.java#L43-L47), [CommerceProfileExceptionState.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommerceProfileExceptionState.java#L23) Ficha en el diccionario de datos: [Tabla de comercios](../arquitectura/datos.md#tabla-de-comercios).
5. Pone `qrData` y pone `merchantId` como `agreementId`. Luego cifra los cinco datos sensibles sobre el mismo objeto y reemplaza el registro completo con `putItem`. Un dato que no se pudo cifrar queda nulo y se borra del registro; si el correo y el celular salen vacíos, reintenta hasta 3 veces. Un error de DynamoDB sale del listener y el proceso queda en `14`. [RsaCipherDataCommerceUtil.java · 56-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L56-L69), [CommonConstant.java · 143](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L143), [QRCommerceUpdateService.java · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QRCommerceUpdateService.java#L37-L40), [RsaCipherDataCommerceUtil.java · 36-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L36-L72), [CommerceProfileRepositoryDynamodb.java · 47-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L47-L80)
6. Publica el `15` en AppSync. [QRCommerceUpdateHandler.java · 125-128](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L125-L128)
7. Escribe una fila con el `15`. [QRCommerceUpdateHandler.java · 131-132](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L131-L132)
8. Actualiza la caché del comercio con el objeto ya cifrado; antes de guardar, descifra `username` y los cinco datos sensibles. [QRCommerceUpdateHandler.java · 135](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L135), [UpdateCacheHandler.java · 55-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L72), [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79) Ficha en el diccionario de datos: [Caché del perfil del comercio](../arquitectura/datos.md#caché-del-perfil-del-comercio).
9. Publica el `16` en AppSync. [QRCommerceUpdateHandler.java · 136-139](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L136-L139)
10. Escribe una fila con el `16`. [QRCommerceUpdateHandler.java · 142-143](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L142-L143)
11. Lee la caché de sesión del usuario con el `username` cifrado del comercio y su id; la librería interna de Redis descifra el usuario. Si no hay sesión, no envía el correo y termina sin error. Si la librería no puede descifrar la sesión, lanza `RedisException` con `DISABLED_CACHE`, código `12`, que sale del listener. [UserCacheLibrary.java · 52-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cache/UserCacheLibrary.java#L52-L53), [CommonState.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L21), [QRCommerceUpdateHandler.java · 170-181](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L170-L181), [UserFromCacheService.java · 31-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UserFromCacheService.java#L31-L34), [UserCacheLibrary.java · 46-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cache/UserCacheLibrary.java#L46-L72) Ficha en el diccionario de datos: [Caché de sesión del usuario](../arquitectura/datos.md#caché-de-sesión-del-usuario).
12. Arma el correo de QR activo y lo deja en la cola de notificaciones. Si falla dejarlo en la cola, el error solo va al log. [QRCommerceUpdateHandler.java · 181-191](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L181-L191), [EnqueueNotificationService.java · 33-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/notification/EnqueueNotificationService.java#L33-L42)

### Flujo

```mermaid
flowchart TD
  accTitle: Pasos de la activación del QR y el código que deja cada uno
  A["Llega un mensaje a la cola de activación"] --> P14{"¿Publicó 14 en AppSync?"}
  P14 -->|No| X0["Se detiene sin filas ni cambios"]
  P14 -->|Sí| W14{"¿Escribió la fila 14?"}
  W14 -->|No| Y14["AppSync muestra 14 · Sin filas ni cambios en el comercio"]
  W14 -->|Sí| S14["14 · Empezó la activación"]
  S14 --> B{"¿Existe el comercio?"}
  B -->|No| X14["Se detiene en 14"]
  B -->|Sí| U{"¿Pudo guardar qrData y merchantId en DynamoDB?"}
  U -->|No| X14c["Se detiene en 14 sin cambios en el comercio"]
  U -->|Sí| P15{"¿Publicó 15 en AppSync?"}
  P15 -->|No| X14b["Se detiene en 14 con el comercio ya actualizado"]
  P15 -->|Sí| W15{"¿Escribió la fila 15?"}
  W15 -->|No| Y15["AppSync muestra 15 · La tabla queda en 14 con el comercio actualizado"]
  W15 -->|Sí| S15["15 · Comercio actualizado"]
  S15 --> C{"¿Pudo descifrar los datos para la caché?"}
  C -->|No| X15c["CipherException 10 · Se detiene en 15 sin correo"]
  C -->|Sí| C2["Actualiza la caché; un fallo de conexión solo va al log"]
  C2 --> P16{"¿Publicó 16 en AppSync?"}
  P16 -->|No| X15["Se detiene en 15 sin correo"]
  P16 -->|Sí| W16{"¿Escribió la fila 16?"}
  W16 -->|No| Y16["AppSync muestra 16 · La tabla queda en 15 sin correo"]
  W16 -->|Sí| S16["16 · Caché actualizada"]
  S16 --> R{"¿Pudo leer la caché de sesión?"}
  R -->|No| X16["RedisException 12 · Sale del listener sin correo"]
  R -->|Sí| E{"¿Hay sesión del usuario en la caché?"}
  E -->|No| FIN1["Termina sin correo"]
  E -->|Sí| FIN2["Deja en cola el correo de QR activo"]
```

El proceso no escribe un código de error: si algo falla, el comercio queda en el último código escrito y la excepción sale del listener. Una `AppsyncSubscriptionException` deja estos resultados según el punto en que ocurre:

| Publicación que falla | Qué queda |
|---|---|
| `14` | Nada: ni filas ni cambios en el comercio |
| `15` | Fila `14`. El comercio ya tiene `qrData` y `agreement_id` nuevos, pero la caché no se actualizó y no hay correo |
| `16` | Filas `14` y `15`. Comercio y caché actualizados, sin fila `16` ni correo |

[QRCommerceUpdateHandler.java · 111-146](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L111-L146), [SubQrRegisterStatusConsumerHttp.java · 72-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L72-L85)

Cada fila de la tabla de generaciones se escribe después de publicar su código en AppSync. Si falla ese `putItem`, AppSync ya mostró el código N y la tabla queda en N-1. [QRCommerceUpdateHandler.java · 111-143](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L111-L143), [QrGenerationRepositoryDynamodb.java · 43-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/QrGenerationRepositoryDynamodb.java#L43-L47)

Si falla escribir la caché por conexión con Redis, `UpdateCacheHandler` solo lo registra en el log. El proceso sigue y escribe el `16` aunque la caché no se haya actualizado. [UpdateCacheHandler.java · 69-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L69-L71)

Si la caché no puede descifrar `username` o un dato sensible, lanza `CipherException` con el código `10`. `UpdateCacheHandler` no la atrapa: el proceso se detiene en `15`, sin `16` ni correo. [SaveCommerceProfileCacheService.java · 60-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L60-L79), [UpdateCacheHandler.java · 69-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L69-L71)

Después del `16`, un error al leer la sesión del usuario o al armar el correo sale del listener, pero el `16` ya quedó escrito. Por ejemplo, un correo nulo en la sesión hace fallar `List.of`. [NotificationQrGeneratedFactory.java · 39-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationQrGeneratedFactory.java#L39-L41)

### Publicación en AppSync

Antes del `14` y después de guardar el comercio y la caché, publica el código con la mutación `setQrActivationStatus`.

- **Método y URL:** `POST` a la URL de la propiedad `aws.appsync.subscription.host` más la de `aws.appsync.uri-graphql`, que `application.yml` fija en `/graphql`. [QrSubMutationParamStore.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/parameter/QrSubMutationParamStore.java#L21-L28), [application.yml · 46-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L46-L47), [SubQrRegisterStatusConsumerHttp.java · 59-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L59-L62)
- **Tiempo de espera:** el de `commerce.integration.timeout.seconds`, o `commerce.integration.timeout.default-seconds` = 29 de `application.yml`, para conectar y para leer. [HttpClientCommerceConfiguration.java · 48-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/HttpClientCommerceConfiguration.java#L48-L55), [IntegrationTimeoutProperties.java · 33-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/IntegrationTimeoutProperties.java#L33-L34), [application.yml · 69-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L69-L72)

| Cabecera | Origen |
|---|---|
| `x-api-key` | Configuración: `aws.appsync.subscription.api-key` |
| `Content-Type` | `text/plain; charset=ISO-8859-1`, el que pone por defecto `new StringEntity(String)` de Apache |

El código no pone otra cabecera: el cuerpo es el JSON de Gson dentro de un `StringEntity` sin tipo explícito. [SubQrRegisterStatusConsumerHttp.java · 63-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L63-L66), [CommonConstant.java · 126](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L126)

| Campo | Origen |
|---|---|
| `operationName` | Fijo: `setQrActivationStatus` |
| `query` | La mutación, armada con el nombre y el tipo de entrada `InputQrActivation` |
| `variables.id` | Mensaje: `idMachine` |
| `variables.sub` | Mensaje: `sub` |
| `variables.input.qrStatusActivation` | El código del paso: `14`, `15` o `16` |
| `variables.input.errorDetailActQR` | Fijo: vacío |

[QRCommerceUpdateHandler.java · 103-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L103-L114), [SubscribeQRUpdateFactory.java · 17-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/SubscribeQRUpdateFactory.java#L17-L24), [SubQrRegisterStatusConsumerHttp.java · 88-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L88-L124), [MutationRequest.java · 17-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/MutationRequest.java#L17-L25), [Variables.java · 15-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/sub/mutation/Variables.java#L15-L22), [Input.java · 15-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/sub/mutation/Input.java#L15-L21), [CommonConstant.java · 124-130](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L124-L130)

**Estructura · lo que envía.** Lo convierte a JSON con Gson, que omite los campos nulos. La consulta va en una sola línea, con los espacios del código:

```json
{
  "operationName": "setQrActivationStatus",
  "query": "mutation setQrActivationStatus($id: ID!, $sub: String!, $input: InputQrActivation!) {setQrActivationStatus    (id: $id, sub: $sub, input: $input) {        id sub        states {            auth {                status isValidUser qrStatusActivation errorDetailActQR            }        }    }}",
  "variables": {
    "id": "SES-001",
    "sub": "<sub del usuario>",
    "input": {
      "qrStatusActivation": "14",
      "errorDetailActQR": ""
    }
  }
}
```

**Qué lee de la respuesta:** nada; solo registra la línea de estado en el log, sin revisar el código HTTP. Un tiempo agotado o cualquier otro fallo de la llamada lanza `AppsyncSubscriptionException` con el código `01`, que nadie atrapa en este proceso. [SubQrRegisterStatusConsumerHttp.java · 68-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L68-L85), [AppsyncSubscriptionState.java · 15-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/AppsyncSubscriptionState.java#L15-L16)

### Mensaje a la cola de notificaciones

Después del `16`, si hay sesión del usuario en la caché, deja el correo de QR activo en la cola de notificaciones.

- **Cola:** propiedad `aws.sqs.notification-queue`, que `application.yml` fija en `dale-link-sqs-notification`. [NotificationProducerPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/queue/NotificationProducerPort.java#L18-L23), [application.yml · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L44)

El handler llama a `create(email, urlRedirect, companyName, userCacheModel)` con el correo de la sesión, `qrImageUrl` del comercio, `businessName` del comercio y la sesión, en ese orden. El orden coincide con la firma: `#url-to-redirect` recibe la URL de la imagen del QR y `#company-name`, el nombre del comercio. [QRCommerceUpdateHandler.java · 182-188](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L182-L188), [NotificationQrGeneratedFactory.java · 39-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationQrGeneratedFactory.java#L39-L46)

| Campo | Origen |
|---|---|
| `notificationType` | Fijo: `EMAIL` |
| `recipients` | Caché de sesión: `email` |
| `parameters.#url-to-redirect` | Tabla de comercios: `qrImageUrl` |
| `parameters.#company-name` | Tabla de comercios: `businessName` |
| `parameters.#dale-phone` | Fijo: el texto `dalePhone` |
| `parameters.#dale-email` | Fijo: el texto `daleEmailWe` |
| `template` | Configuración: `qr.email.template-name-activation-qr` |
| `externalTemplateCode` | Configuración: `qr.email.template-code-activation-qr` |
| `subject` | Fijo: `Tu código QR ya está activo` |
| `resend` | Fijo: `false` |
| `typeDocument` | Fijo: `CC`, que pone el adaptador de la caché de sesión |
| `numberDocument` | Caché de sesión: `document` |
| `numberPhone` | Caché de sesión: `phoneNumber` |
| `email` | Caché de sesión: `email` |
| `typeNotif` | Fijo: `refQRActivoGou` |
| `sessionId` | Caché de sesión: `sessionId` |
| `sub` | Caché de sesión: `sub` |

[NotificationQrGeneratedFactory.java · 23-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationQrGeneratedFactory.java#L23-L67), [NotificationModel.java · 23-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/notification/NotificationModel.java#L23-L91), [EmailParameters.java · 27-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/parameter/EmailParameters.java#L27-L31), [UserCacheLibrary.java · 57-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cache/UserCacheLibrary.java#L57-L72)

`userId`, `ipAddress`, `carbonCopyRecipients` y `body` van nulos. [NotificationQrGeneratedFactory.java · 48-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationQrGeneratedFactory.java#L48-L58)

**Estructura · lo que envía.** Los valores son de ejemplo y los campos nulos no se muestran:

```json
{
  "notificationType": "EMAIL",
  "recipients": ["comercio@ejemplo.com"],
  "parameters": {
    "#url-to-redirect": "<URL de la imagen del QR>",
    "#company-name": "Comercio Ejemplo",
    "#dale-phone": "dalePhone",
    "#dale-email": "daleEmailWe"
  },
  "template": "<qr.email.template-name-activation-qr>",
  "externalTemplateCode": "<qr.email.template-code-activation-qr>",
  "subject": "Tu código QR ya está activo",
  "resend": false,
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "numberPhone": "3000000000",
  "email": "comercio@ejemplo.com",
  "typeNotif": "refQRActivoGou",
  "sessionId": "SES-001",
  "sub": "<sub del usuario>"
}
```

## Códigos de estado

| `status` | Qué significa | Evidencia |
|---|---|---|
| `14` | Empezó la activación: ya publicó el `14` y aún no actualiza el comercio | [QRCommerceUpdateHandler.java · 111-120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L111-L120), [CommonConstant.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L30) |
| `15` | Guardó `qrData` y `merchantId` en la tabla de comercios | [QRCommerceUpdateHandler.java · 123-132](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L123-L132), [CommonConstant.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L31) |
| `16` | Pasó por la actualización de la caché. Es el último código de una activación completa | [QRCommerceUpdateHandler.java · 135-143](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L135-L143), [CommonConstant.java · 32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L32) |

Los mismos valores se publican en AppSync con las constantes `STATUS_TRACE_QR_ACTIVATION_*`. [CommonConstant.java · 128-130](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L128-L130)

## Dónde se guarda el estado

Cada código escribe una fila nueva en la tabla de generaciones de QR, sin cambiar las anteriores. Así, un comercio tiene una fila por código y por cada activación. [QrGenerationService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QrGenerationService.java#L29-L32), [QrGenerationRepositoryDynamodb.java · 34-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/QrGenerationRepositoryDynamodb.java#L34-L48) Ficha en el diccionario de datos: [Tabla de generaciones de QR](../arquitectura/datos.md#tabla-de-generaciones-de-qr).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de generaciones de QR | `dale-portal_generations_qr`, nombre fijo en la constante `TABLE_NAME` | [QrGenerationTableDynamodb.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/QrGenerationTableDynamodb.java#L22) |
| Clave | `id`, un UUID nuevo con guiones por cada fila | [QrGenerationTableDynamodb.java · 32-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/QrGenerationTableDynamodb.java#L32-L35), [QrGenerationRepositoryDynamodb.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/QrGenerationRepositoryDynamodb.java#L38) |
| Índice `registry-index` | Clave: `idCommerce`, con `updateDate` como clave de orden. Este proceso no lo consulta | [QrGenerationTableDynamodb.java · 37-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/QrGenerationTableDynamodb.java#L37-L52) |
| Atributos | `idCommerce`; `status`, el código; y `updateDate`, el momento de la escritura en milisegundos desde 1970 | [QrGenerationRepositoryDynamodb.java · 39-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/QrGenerationRepositoryDynamodb.java#L39-L41) |
| Tabla de comercios | Guarda `qr_data` y `agreement_id`, este último cifrado con RSA. Ficha: [Tabla de comercios](../arquitectura/datos.md#tabla-de-comercios) | [QRCommerceUpdateService.java · 37-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QRCommerceUpdateService.java#L37-L39) |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Listener | Escucha la cola de `aws.sqs.qr-commerce-update` y pasa cada mensaje al handler | [QRCommerceUpdateListener.java · 24-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/QRCommerceUpdateListener.java#L24-L49) |
| Handler | Ejecuta la activación, publica y escribe cada código y envía el correo | [QRCommerceUpdateHandler.java · 102-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QRCommerceUpdateHandler.java#L102-L192) |
| Servicio de actualización del QR | Lee el comercio, pone `qrData` y `agreementId` y lo guarda cifrado | [QRCommerceUpdateService.java · 32-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QRCommerceUpdateService.java#L32-L47) |
| Servicio de generaciones | Escribe cada fila en la tabla de generaciones de QR | [QrGenerationService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QrGenerationService.java#L29-L32) |
| Actualización de la caché | Escribe la caché del comercio; los errores de conexión solo van al log | [UpdateCacheHandler.java · 55-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L72) |
| Cliente de AppSync | Publica cada código. Ver [Publicación en AppSync](#publicación-en-appsync) | [SubQrRegisterStatusConsumerHttp.java · 50-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L50-L124) |
| Factory del correo | Arma el correo de QR activo. Ver [Mensaje a la cola de notificaciones](#mensaje-a-la-cola-de-notificaciones) | [NotificationQrGeneratedFactory.java · 39-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/NotificationQrGeneratedFactory.java#L39-L67) |
| Productor de la cola de notificaciones | Deja el correo en la cola; un fallo solo va al log | [EnqueueNotificationService.java · 33-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/notification/EnqueueNotificationService.java#L33-L42), [NotificationProducerPort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/queue/NotificationProducerPort.java#L18-L23) |
| Factory del modelo del QR | Copia `idCommerce`, `qrData` y `merchantId` del mensaje al modelo de actualización, sin validar | [QRCommerceUpdateFactory.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/QRCommerceUpdateFactory.java#L18-L22) |
| Factory de la publicación | Arma el modelo de AppSync con `idMachine`, `sub`, la mutación y el tipo de entrada | [SubscribeQRUpdateFactory.java · 17-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/SubscribeQRUpdateFactory.java#L17-L24) |
| Servicio de publicación | Pasa cada código al cliente de AppSync | [SubscribeQRUpdateService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SubscribeQRUpdateService.java#L29-L32) |
| Descifrado de datos sensibles | Descifra los cinco datos sensibles del comercio leído; uno que no se puede descifrar queda nulo | [RsaDecipherDataCommerceUtil.java · 31-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L31-L65) |
| Cifrado de datos sensibles | Cifra los cinco datos sensibles antes de guardar; reintenta hasta 3 veces si el correo y el celular salen vacíos | [RsaCipherDataCommerceUtil.java · 35-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L35-L72) |
| Lectura de la caché del comercio | Lee el perfil del comercio con la librería interna de Redis | [FindCommerceProfileCacheService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileCacheService.java#L29-L32) |
| Factory de la caché | Copia el modelo del comercio al perfil de caché | [CommerceProfileCacheFactory.java · 51-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileCacheFactory.java#L51-L80) |
| Servicio de guardado en caché | Descifra `username` y los datos sensibles y llama al repositorio; convierte un fallo de conexión en `DataCommerceException` | [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79) |
| Repositorio de la caché | Escribe el perfil en Redis como JSON con `setex` y el TTL de `aws.redis.ttl.commerceCacheTime` | [SaveCommerceProfileRedisRepository.java · 43-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L43-L60) |
| Servicio de la sesión | Pide la sesión del usuario con el `username` del comercio y su id | [UserFromCacheService.java · 31-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UserFromCacheService.java#L31-L34) |
| Adaptador de la caché de sesión | Lee la sesión con la librería interna de Redis; si no puede descifrarla, lanza `RedisException` con el código `12` | [UserCacheLibrary.java · 46-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cache/UserCacheLibrary.java#L46-L72) |

Los datos del QR guardados se consultan con [Consultar datos del QR](../api/perfil-comercio/consultar-datos-qr.md).
