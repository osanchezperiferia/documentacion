---
title: Generación de QR
summary: Cómo genera el servicio el QR de un comercio al leer la cola de generación, sus códigos de estado y dónde los guarda.
---
# Generación de QR

Generar el QR es pedir al servicio externo de generación el contenido del código QR de un comercio ya inscrito. El servicio lo hace cuando recibe un mensaje de la cola de generación. Avisa cada paso por una suscripción de AppSync, llama al servicio de generación, registra el producto QR del comercio y deja el QR en la cola de actualización del comercio. Cada paso deja una traza con su código en la tabla de trazas. [QrGenerationListener.java · 45-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45-L81), [QrGenerationHandler.java · 137-226](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L137-L226)

## Entrada

La cola es la de la propiedad `aws.sqs.qr-generation-queue`, que `application.yml` fija en `dale-portal-sqs-generations-qr`. La lee con hasta 10 consumidores a la vez, según `aws.sqs.concurrency` (`"1-10"`). El listener solo existe si `micronaut.jms.sqs.enabled` es `true`. [application.yml · 34-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L34-L36), [application.yml · 10-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L10-L12), [QrGenerationListener.java · 37-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L37-L45)

El listener recibe cada mensaje como un `QrGenerationMessage`. Micronaut lee el texto del mensaje como JSON. [QrGenerationListener.java · 51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L51), [QrGenerationMessage.java · 16-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/data/QrGenerationMessage.java#L16-L32)

| Campo | Tipo | Qué es |
|---|---|---|
| `idCommerce` | Texto | Comercio cuyo QR se genera. Obligatorio: sin él no se escribe ninguna traza. Es la clave de la caché del comercio y el `idCommerce` de cada traza |
| `merchantId` | Texto | Llave del comercio en el sistema de pagos. Va como `keyInfo.key` del body de generación, en la cabecera `X-KeyAcctId` y en la cola de actualización |
| `bankId` | Texto | Banco. Va en la cabecera `X-CompanyId` y en la traza `11` |
| `ipAddress` | Texto | Va en la cabecera `X-IPAddr` |
| `userAgent` | Texto | Va en la cabecera `User-Agent` |
| `idMachine` | Texto | Identificador de la sesión en AppSync. Va como `variables.id` y en la cola de actualización |
| `sub` | Texto | Usuario de la sesión en AppSync. Va como `variables.sub` y en la cola de actualización |
| `accessToken` | Texto | Token de acceso. Si llega junto con `idToken`, el servicio registra el producto QR |
| `idToken` | Texto | Token de identidad. Va en la cabecera `idtoken` del servicio de productos |
| `documentType` | Texto | Tipo de documento. Solo va al log y a la analítica, que nunca se envía |
| `documentNumber` | Texto | Número de documento. Solo va al log |

[QrGenerationHandler.java · 153-159](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L153-L159), [QrGenerationHandler.java · 203-213](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L203-L213), [QrGenerationHandler.java · 233-237](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L233-L237), [QrGenerationHandler.java · 216-224](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L216-L224), [QrRequestHeadersFactory.java · 60-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrRequestHeadersFactory.java#L60-L67), [QrGenerationListener.java · 57-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L57-L73)

Ningún campo llega cifrado. El listener crea un `traceId` nuevo para cada mensaje y registra en el log un evento de inicio y, si el proceso lanza una excepción, uno de error. [QrGenerationListener.java · 53-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L53-L54), [EventLogInterceptor.java · 32-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/events/EventLogInterceptor.java#L32-L44)

**Entrada · lo que recibe**

```json
{
  "documentType": "CC",
  "documentNumber": "1000000001",
  "idCommerce": "MER-001",
  "ipAddress": "0.0.0.0",
  "idMachine": "SES-001",
  "sub": "<sub del usuario>",
  "idToken": "<token de identidad>",
  "accessToken": "<token de acceso>",
  "bankId": "0097",
  "userAgent": "Cliente de prueba",
  "merchantId": "MERCH-001"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de un mensaje de la cola de generación
  autonumber
  participant Q as Cola de generación
  participant S as QR Management MSC
  participant D as Tabla de trazas
  participant R as Caché (Redis)
  participant N as Suscripción de estado
  participant G as Servicio de generación QR
  participant E as Log de eventos de error
  participant P as Servicio de productos
  participant U as Cola de actualización
  Q->>S: Mensaje con el comercio y su llave
  S->>D: Escribe 08
  S->>R: Lee el perfil del comercio
  S->>N: Publica 08
  S->>D: Escribe 09
  S->>N: Publica 09
  S->>G: Pide el QR
  alt Sin QR
    S->>E: Registra el error, si el comercio es de carga masiva
    S->>D: Escribe 11 con el motivo
    S->>N: Publica 11 y se detiene
  else Con QR
    S->>D: Escribe 10
    S->>N: Publica 10
    S->>P: Registra el producto QR, si llegan los dos tokens
    S->>U: Deja el QR en la cola
    S->>D: Escribe 12, o 13 si falló
    S->>N: Publica 12 o 13
  end
```

**Paso a paso del diagrama**

1. Un mensaje de la cola de generación inicia el proceso. [QrGenerationListener.java · 45-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45-L76)
2. Escribe `08`. Si `idCommerce` no llega, la traza no se puede crear y el proceso se detiene sin filas. [QrGenerationHandler.java · 139-147](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L139-L147), [QrTraceGenerationModel.java · 31-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/QrTraceGenerationModel.java#L31-L41)
3. Lee el perfil del comercio en Redis con `idCommerce` como clave. Si Redis no responde, se detiene en `08`. Si la clave no existe o su JSON no se lee, sigue sin perfil. [QrGenerationHandler.java · 149-150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L149-L150), [CommerceProfileCacheService.java · 36-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/CommerceProfileCacheService.java#L36-L46), [CommerceProfileRedisDao.java · 40-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L40-L56)
4. Publica el `08` en la suscripción de estado. Si falla, se detiene en `08`. [QrGenerationHandler.java · 152-161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L152-L161)
5. Arma el body y las cabeceras, escribe `09`. Ver [Flujo](#flujo) para lo que pasa si falla desde aquí hasta el paso 7. [QrGenerationHandler.java · 233-243](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L233-L243)
6. Publica el `09`. [QrGenerationHandler.java · 244-247](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L244-L247)
7. Pide el QR al servicio de generación. El cliente convierte cualquier fallo de la llamada en un mensaje de error, así que los pasos 8 a 10 también cubren tiempos agotados y respuestas sin JSON. [QrGenerationHandler.java · 249](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L249), [AthQrGenerationConsumer.java · 46-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L46-L85)
8. Sin QR, registra el error si el perfil del comercio tiene la carga `MASSIVE`. [QrGenerationHandler.java · 171-180](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L171-L180)
9. Escribe `11` con el motivo y el banco. [QrGenerationHandler.java · 181-185](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L181-L185)
10. Publica el `11` con el mensaje de error y se detiene. [QrGenerationHandler.java · 186-190](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L186-L190)
11. Con QR, escribe `10`. [QrGenerationHandler.java · 192-196](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L192-L196)
12. Publica el `10`. [QrGenerationHandler.java · 197-200](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L197-L200)
13. Si `accessToken` e `idToken` tienen texto, registra el producto QR. Ignora la respuesta. [QrGenerationHandler.java · 203-214](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L203-L214)
14. Deja el QR y los datos de la sesión en la cola de actualización del comercio. [QrGenerationHandler.java · 216-225](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L216-L225), [QrGenerationHandler.java · 322-326](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L322-L326)
15. Escribe `12`. Si falló algo del paso 14 en adelante, escribe `13`. [QrGenerationHandler.java · 327-331](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L327-L331), [QrGenerationHandler.java · 336-341](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L336-L341)
16. Publica el `12` o el `13`. Si falla publicar el `12`, escribe y publica `13`, así que el comercio queda con un `12` y un `13`. [QrGenerationHandler.java · 332-345](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L332-L345)

### Flujo

```mermaid
flowchart TD
  accTitle: Pasos de la generación del QR y el código que deja cada uno
  A["Llega un mensaje a la cola de generación"] --> B{"¿Llega idCommerce?"}
  B -->|No| X0["Se detiene sin filas"]
  B -->|Sí| S08["08 · Empezó la generación"]
  S08 --> C{"¿Responde Redis y se publica el 08?"}
  C -->|No| X1["Se detiene en 08"]
  C -->|Sí| S09["09 · Va a pedir el QR"]
  S09 --> D{"¿Se escribió y publicó el 09?"}
  D -->|"No, falló la tabla"| S11a["11 · Motivo: el error de la tabla"]
  D -->|"No, falló AppSync"| X2["Se detiene en 09 por un error nulo"]
  D -->|Sí| G{"¿El servicio devolvió el QR?"}
  G -->|No| P{"¿Hay perfil con tipo de carga?"}
  P -->|No| X3["Se detiene en 09 por un error nulo"]
  P -->|Sí| M{"¿Es MASSIVE?"}
  M -->|Sí| EV["Registra el evento de error"]
  M -->|No| S11b["11 · Motivo: el mensaje del servicio"]
  EV --> S11b
  G -->|Sí| S10["10 · QR generado"]
  S10 --> T{"¿Llegan accessToken e idToken?"}
  T -->|Sí| PR["Registra el producto QR"]
  T -->|No| Q["Deja el QR en la cola de actualización"]
  PR --> Q
  Q --> K{"¿Se encoló, se escribió y se publicó el 12?"}
  K -->|Sí| S12["12 · Generación completa"]
  K -->|No| S13["13 · Falló la actualización del comercio"]
```

Si algo falla entre dos pasos que no tienen código propio, no se escribe fila nueva: la generación queda en el último código escrito. Después de un `11`, el proceso lanza una excepción, así que el listener termina con error aunque el `11` quedó escrito. [QrGenerationHandler.java · 186-190](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L186-L190), [QrGenerationHandler.java · 262-267](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L262-L267)

Tres casos terminan en un error nulo (`NullPointerException`) en lugar del `11`:

- **AppSync falla al publicar el `09`:** la excepción no tiene mensaje, y `QRGenerationErrorMessageTraceFactory` falla al buscar el motivo en un texto nulo. [SubQrRegisterStatusConsumerHttp.java · 78-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L78-L81), [QRGenerationErrorMessageTraceFactory.java · 20-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QRGenerationErrorMessageTraceFactory.java#L20-L29)
- **No hay perfil del comercio, o no tiene `loadType`:** el handler pregunta por el tipo de carga sin comprobar que exista. [QrGenerationHandler.java · 172](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L172)
- **El servicio de generación responde sin `StatusDesc`:** el motivo es nulo y falla la misma búsqueda. [QrGenerationHandler.java · 184](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L184)

En los tres, la última traza es `09`. Ver [Inconsistencias](../configuracion/inconsistencias.md).

> **Advertencia.** Un mensaje cuyo proceso termina en error se borra de la cola y no se reintenta. Micronaut JMS lo pasa a otro hilo y lo confirma a SQS enseguida, sin esperar el resultado. El error solo queda en el log, como `Failed to process a message`. La generación queda en el último código escrito y no se retoma sola. SQS solo vuelve a entregar un mensaje si el listener no pudo recibirlo, por ejemplo con todos sus hilos ocupados. Por eso, un mensaje que falló tampoco llega a una cola de errores. Comprobado en `AbstractJMSListenerMethodProcessor` de micronaut-jms-core 2.0.0-M1 y `SQSSessionCallbackScheduler` de amazon-sqs-java-messaging-lib 1.0.8.

### Lectura del perfil del comercio en Redis

Ficha en el diccionario de datos: [Caché de comercios](../arquitectura/datos.md#caché-de-comercios).

- **Conexión:** abre una conexión nueva con Jedis al host de `aws.redis.primary-endpoint` y al puerto de `aws.redis.port`, y la cierra al terminar. [CommerceProfileRedisDao.java · 40-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L40-L44), [RedisParameter.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/parameter/RedisParameter.java#L21-L25)
- **Clave:** el valor de `idCommerce`, sin prefijo. [CommerceProfileRedisDao.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L44)
- **Qué lee:** un JSON con el perfil del comercio. El proceso solo usa `loadType`, `typeDocument`, `numberDocument`, `bussinessAdvisor` y `bank`, y solo cuando no hay QR. [CommerceProfileModel.java · 22-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/CommerceProfileModel.java#L22-L44), [QrGenerationHandler.java · 172-179](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L172-L179)
- **Errores:** sin conexión, lanza `RedisException` y el proceso se detiene en `08`. Una clave inexistente o un JSON que no se lee dan un perfil nulo. [CommerceProfileRedisDao.java · 45-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L45-L55), [CommerceProfileCacheService.java · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/CommerceProfileCacheService.java#L42-L45)

### Llamada al servicio de generación QR

Es la misma llamada de [Generar QR](../api/generacion-qr/generar.md#llamada-al-servicio-de-generación-qr), con dos diferencias: los datos salen del mensaje y la llave es `merchantId` con el tipo fijo `5`. [QrGenerationHandler.java · 233-237](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L233-L237), [QrGenerationRequestBodyFactory.java · 18-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrGenerationRequestBodyFactory.java#L18-L20)

- **Método y URL:** `POST` al valor de `qr.generation.api`, sin ruta agregada. [AthQrGenerationConsumer.java · 91-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L91-L98)

| Cabecera | Origen |
|---|---|
| `X-ClientDt` | Fecha y hora actuales, con el formato `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `X-camera-reference` | Configuración: `qr.generation.camara-reference` |
| `X-IPAddr` | Mensaje: `ipAddress` |
| `X-CompanyId` | Mensaje: `bankId` |
| `X-RqUID` | Milisegundos actuales |
| `X-Origin` | Fijo: `www.avalpaycenter.com` |
| `X-Channel` | Fijo: `AvalPay` |
| `User-Agent` | Mensaje: `userAgent` |
| `X-API-Key` | Configuración: `qr.apikeycore` |
| `Content-Type` | Fijo: `application/json` |
| `X-KeyAcctId` | Mensaje: `merchantId` |
| `X-Apigw-Api-Id` | Configuración: `qr.generation.requestHeaders.apigw-api-id`. No se envía si vale `-` |

[QrRequestHeadersFactory.java · 33-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrRequestHeadersFactory.java#L33-L67)

**Estructura · lo que envía.** Micronaut lo convierte a JSON con Jackson, que omite los campos nulos y nombra los campos a partir de sus getters. Los valores son de ejemplo:

```json
{
  "qrcodeInfo": {
    "qrtype": "STATIC",
    "purposeOfTransaction": "00",
    "qrchannel": "APP",
    "qrterminal": "000",
    "partyType": "COMMERCE",
    "merchantCategoryCode": "5411",
    "transactionID": "1792780200000",
    "incTaxIndicator": {
      "condition": "01",
      "percentage": "0"
    },
    "ivaTaxIndicator": {
      "base": "0",
      "condition": "01",
      "percentage": "0"
    },
    "curAmt": {
      "amt": 0,
      "curCode": "COP"
    },
    "keyInfo": {
      "key": "MERCH-001",
      "type": "5"
    }
  }
}
```

**Qué lee de la respuesta:** con HTTP 201, `MsgRsHdr.Status.AdditionalStatus.AdditionalInformation.QRCodeImage`. Con otro código, `StatusDesc`. Un error HTTP, un tiempo agotado o un JSON que no se lee dan un mensaje de error en lugar del QR. [AthQrGenerationConsumer.java · 100-131](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L100-L131)

El motivo que se guarda en la traza `11` es el texto entre `StatusDesc:` y `AdditionalStatus` del mensaje de error; si no los encuentra, es el mensaje completo. [QRGenerationErrorMessageTraceFactory.java · 16-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QRGenerationErrorMessageTraceFactory.java#L16-L29)

### Llamada al servicio de productos

Solo ocurre si `accessToken` e `idToken` tienen texto.

- **Método y URL:** `PUT` al valor de `qr.product-registration.consumers.api`, sin ruta agregada. [ProductManagementRegisterProductConsumerHttp.java · 42-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L42-L43), [ProductManagementRegisterProductConsumerHttp.java · 96-112](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L96-L112)
- **Cliente y tiempo de espera:** cliente Apache con los tiempos de `qr.management.msc.integration.timeout.seconds` o `qr.integration.timeout.default-seconds`. Ver [Propiedades](../configuracion/propiedades.md#clientes-http). [HttpClientQrConfiguration.java · 36-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/http/HttpClientQrConfiguration.java#L36-L60)

| Cabecera | Origen |
|---|---|
| `Authorization` | `Bearer ` más el `accessToken` del mensaje |
| `Application` | Configuración: `qr.product-registration.consumers.application` |
| `idtoken` | Mensaje: `idToken` |
| `Content-Type` | Fijo: `application/json` |

[ProductManagementRequestHeadersFactory.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/ProductManagementRequestHeadersFactory.java#L23-L35)

**Estructura · lo que envía.** Lo convierte a JSON con Gson, que omite los campos nulos:

```json
{
  "data": {
    "product": "QR",
    "state": "Activo"
  }
}
```

[ProductManagementRequestBodyFactory.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/ProductManagementRequestBodyFactory.java#L18-L22), [ProductManagementRegisterProductConsumerHttp.java · 107-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L107-L109), [CommonConstant.java · 103-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/constants/CommonConstant.java#L103-L106)

**Qué lee de la respuesta:** solo el código HTTP. Si no es 201, devuelve el cuerpo como texto; si la llamada falla por red o por tiempo agotado, devuelve texto vacío. El handler no usa ese resultado: la generación sigue igual. Escribe en el log las cabeceras que envía, con los dos tokens. [ProductManagementRegisterProductConsumerHttp.java · 55-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L55-L86), [QrGenerationHandler.java · 205-213](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L205-L213)

### Mensaje a la cola de actualización del comercio

Deja el QR en la cola de la propiedad `aws.sqs.qr-commerce-update-queue`, que no está en ningún archivo del repositorio. [QrCommerceUpdatePort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L18-L23)

| Campo | Tipo | Origen |
|---|---|---|
| `idCommerce` | Texto | Mensaje: `idCommerce` |
| `qrData` | Texto | Respuesta del servicio de generación: `QRCodeImage` |
| `idMachine` | Texto | Mensaje: `idMachine` |
| `sub` | Texto | Mensaje: `sub` |
| `merchantId` | Texto | Mensaje: `merchantId` |

[QrCommerceUpdateFactory.java · 27-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrCommerceUpdateFactory.java#L27-L30), [QrCommerceUpdateModel.java · 22-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/QrCommerceUpdateModel.java#L22-L29)

**Estructura · lo que envía.** Micronaut lo convierte a JSON con su configuración, que omite los campos nulos y vacíos. Los valores son de ejemplo:

```json
{
  "idCommerce": "MER-001",
  "qrData": "<contenido del QR>",
  "idMachine": "SES-001",
  "sub": "<sub del usuario>",
  "merchantId": "MERCH-001"
}
```

Si el envío falla, escribe `13` y publica `13` con `errorDetailActQR` igual a `"13"`. [QrGenerationHandler.java · 336-345](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L336-L345)

### Publicación en AppSync

Después de cada código, publica el estado con la mutación `setQrActivationStatus`.

- **Método y URL:** `POST` a la URL de la propiedad `aws.appsync.subscription.host` más la de `aws.appsync.uri-graphql`, que `application.yml` fija en `/graphql`. [QrSubMutationParamStore.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/QrSubMutationParamStore.java#L21-L28), [application.yml · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L37-L38), [SubQrRegisterStatusConsumerHttp.java · 55-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L55-L61)
- **Cliente y tiempo de espera:** el mismo cliente Apache del servicio de productos. [SubQrRegisterStatusConsumerHttp.java · 64-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L64-L69)

| Cabecera | Origen |
|---|---|
| `x-api-key` | Configuración: `aws.appsync.subscription.api-key` |

El código no pone otra cabecera: el cuerpo va como texto, sin `Content-Type` propio. [SubQrRegisterStatusConsumerHttp.java · 58-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L58-L61)

| Campo | Origen |
|---|---|
| `operationName` | Fijo: `setQrActivationStatus` |
| `query` | La mutación, armada con el nombre y el tipo de entrada `InputQrActivation` |
| `variables.id` | Mensaje: `idMachine` |
| `variables.sub` | Mensaje: `sub` |
| `variables.input.qrStatusActivation` | El código de estado del paso |
| `variables.input.errorDetailActQR` | Vacío, salvo en el `11` que sigue a un QR no generado, que lleva el mensaje de error, y en el `13`, que lleva `"13"` |

[QrGenerationHandler.java · 152-161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L152-L161), [QrGenerationHandler.java · 359-367](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L359-L367), [SubQrRegisterStatusConsumerHttp.java · 85-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L85-L124), [CommonConstant.java · 99-101](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/constants/CommonConstant.java#L99-L101)

**Estructura · lo que envía.** Lo convierte a JSON con Gson, que omite los campos nulos. La consulta va en una sola línea; aquí se parte para leerla:

```json
{
  "operationName": "setQrActivationStatus",
  "query": "mutation setQrActivationStatus($id: ID!, $sub: String!, $input: InputQrActivation!) {setQrActivationStatus    (id: $id, sub: $sub, input: $input) {        id sub        states {            auth {                status isValidUser qrStatusActivation errorDetailActQR            }        }    }}",
  "variables": {
    "id": "SES-001",
    "sub": "<sub del usuario>",
    "input": {
      "qrStatusActivation": "10",
      "errorDetailActQR": ""
    }
  }
}
```

**Qué lee de la respuesta:** nada; cierra la respuesta sin leerla. Si la llamada falla, lanza `AppsyncSubscriptionException`. Después del `12`, lo atrapa el bloque que escribe `13`; en los demás pasos detiene la generación en el último código escrito. [SubQrRegisterStatusConsumerHttp.java · 63-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L63-L82), [QrGenerationHandler.java · 336-346](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L336-L346)

### Registro en el log de eventos de error

Si el servicio de generación no devuelve el QR y el perfil del comercio en la caché tiene el tipo de carga `MASSIVE`, registra el error con la librería interna `dale-portal-lib-error-event-logs`. Envía el tipo y el número de documento, el asesor y el banco del perfil del comercio, el mensaje de error, el módulo fijo `QR_GENERATION` y la fecha, con la ruta de la propiedad `commons.path-error-event-logs`. Lo que hace la librería con el evento está en [Integraciones](../arquitectura/integraciones.md#otros). Un fallo al registrarlo solo va al log. [QrGenerationHandler.java · 172-180](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L172-L180), [ErrorEventLogService.java · 32-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/ErrorEventLogService.java#L32-L53), [ErrorEventLogManager.java · 40-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/lib/erroreventlog/ErrorEventLogManager.java#L40-L69)

### Analítica

Si falla algo entre el `09` y la llamada al servicio de generación, el handler intenta enviar un evento de analítica. No llega a enviarlo: el usuario de la analítica es siempre nulo, el servicio falla al leerlo y el error solo va al log. Ver [Inconsistencias](../configuracion/inconsistencias.md). [QrGenerationHandler.java · 250-256](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L250-L256), [QrGenerationHandler.java · 278-289](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L278-L289), [AnalyticsService.java · 41-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/AnalyticsService.java#L41-L87)

## Códigos de estado

| `status` | Qué significa | Evidencia |
|---|---|---|
| `08` | Empezó la generación | [QrGenerationHandler.java · 139-147](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L139-L147) |
| `09` | Va a pedir el QR al servicio de generación | [QrGenerationHandler.java · 239-243](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L239-L243) |
| `10` | El servicio de generación devolvió el QR | [QrGenerationHandler.java · 192-196](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L192-L196) |
| `11` | Falló la generación; el proceso se detiene. Es el único código con `description` y `bankId` | [QrGenerationHandler.java · 181-185](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L181-L185), [QrGenerationHandler.java · 257-261](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L257-L261) |
| `12` | Dejó el QR en la cola de actualización. Es el último paso de una generación completa | [QrGenerationHandler.java · 327-331](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L327-L331) |
| `13` | Falló dejar el QR en la cola, escribir el `12` o publicarlo | [QrGenerationHandler.java · 336-341](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L336-L341) |

Los códigos están definidos en [CommonConstant.java · 90-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/constants/CommonConstant.java#L90-L95). La misma tabla guarda los códigos `17` y `18` de la [Tarjeta de exhibición](../api/tarjeta-exhibicion/index.md).

## Dónde se guarda el estado

Ficha en el diccionario de datos: [Tabla de trazas](../arquitectura/datos.md#tabla-de-trazas).

Cada paso escribe una fila nueva en una tabla de DynamoDB, sin cambiar las anteriores. Así, un comercio tiene una fila por paso y por cada mensaje procesado. [QrGenerationHandler.java · 349-357](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L349-L357), [QrTraceGenerationService.java · 31-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L31-L45), [QrTraceGenerationRepositoryDynamodb.java · 35-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/repository/dynamodb/QrTraceGenerationRepositoryDynamodb.java#L35-L42)

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de trazas | Tabla de DynamoDB `dale-portal_generations_qr`. Su nombre está fijo en el código | [QrTraceGenerationDynamodbTable.java · 27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L27) |
| Clave | `id`, un UUID nuevo por cada fila, como llave de partición, e `idCommerce` como llave de orden | [QrTraceGenerationDynamodbTable.java · 42-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L42-L51), [QrTraceGenerationService.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L39) |
| Índice `generate-index` | Clave: `idCommerce`, con `updateDate` como clave de orden. Lo usa [Consultar estado](../api/generacion-qr/consultar-estado.md) | [QrTraceGenerationDynamodbTable.java · 47-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L47-L48), [QrTraceGenerationDynamodbTable.java · 63-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L63-L64) |
| Atributos | `status`; `updateDate`, el momento de la escritura en milisegundos desde 1970; y `description` y `bankId`, que solo se llenan en el `11` | [QrTraceGenerationDynamodbTable.java · 35-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L35-L40), [QrGenerationHandler.java · 349-357](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L349-L357) |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `QrGenerationListener` | Escucha la cola de la propiedad `aws.sqs.qr-generation-queue` y pasa cada mensaje al handler | [QrGenerationListener.java · 36-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L36-L81) |
| `QrGenerationMessage` | Mensaje que recibe | [QrGenerationMessage.java · 16-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/data/QrGenerationMessage.java#L16-L32) |
| `QrGenerationHandler` | Ejecuta la generación paso a paso y escribe el código de cada paso | [QrGenerationHandler.java · 137-226](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L137-L226) |
| `CommerceProfileCacheService` y `CommerceProfileRedisDao` | Leen el perfil del comercio en Redis. Ver [Lectura del perfil del comercio en Redis](#lectura-del-perfil-del-comercio-en-redis) | [CommerceProfileCacheService.java · 36-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/CommerceProfileCacheService.java#L36-L46), [CommerceProfileRedisDao.java · 40-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/CommerceProfileRedisDao.java#L40-L56) |
| `AthQrGenerationConsumer` | Pide el QR y convierte cualquier fallo de la llamada en un mensaje de error | [AthQrGenerationConsumer.java · 46-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L46-L85) |
| `QRGenerationErrorMessageTraceFactory` | Saca el motivo de la traza `11` del mensaje de error | [QRGenerationErrorMessageTraceFactory.java · 20-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QRGenerationErrorMessageTraceFactory.java#L20-L29) |
| `ProductManagementRegisterProductConsumerHttp` | Registra el producto QR. Ver [Llamada al servicio de productos](#llamada-al-servicio-de-productos) | [ProductManagementRegisterProductConsumerHttp.java · 50-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L50-L86) |
| `QrCommerceUpdatePort` | Deja el QR en la cola de actualización. Ver [Mensaje a la cola de actualización del comercio](#mensaje-a-la-cola-de-actualización-del-comercio) | [QrCommerceUpdatePort.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L18-L23) |
| `SubQrRegisterStatusConsumerHttp` | Publica el estado de cada paso. Ver [Publicación en AppSync](#publicación-en-appsync) | [SubQrRegisterStatusConsumerHttp.java · 46-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L46-L124) |
| `ErrorEventLogService` y `ErrorEventLogManager` | Registran el evento de error de los comercios de carga masiva | [ErrorEventLogService.java · 32-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/ErrorEventLogService.java#L32-L53), [ErrorEventLogManager.java · 40-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/lib/erroreventlog/ErrorEventLogManager.java#L40-L69) |
| `AnalyticsService` | Arma el evento de analítica, que nunca se envía | [AnalyticsService.java · 41-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/AnalyticsService.java#L41-L87) |
| `QrTraceGenerationService` | Escribe cada fila nueva en la tabla de trazas | [QrTraceGenerationService.java · 31-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L31-L45) |
| `EventLogInterceptor` | Escribe en el log el evento de inicio y, si hay excepción, el de error del listener | [EventLogInterceptor.java · 32-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/events/EventLogInterceptor.java#L32-L44) |
| `QrGenerationExceptionHandler` | Manejador HTTP de `QrGenerationException`. No interviene en este proceso, que no es una petición HTTP | [QrGenerationExceptionHandler.java · 23-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/QrGenerationExceptionHandler.java#L23-L31) |
