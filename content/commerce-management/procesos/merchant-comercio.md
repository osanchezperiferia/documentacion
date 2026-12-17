---
title: Merchant del comercio
summary: Cómo guarda el servicio el merchantId de un comercio al leer la cola de merchant, cifrado como agreement_id en la tabla de comercios y en la caché.
---
# Merchant del comercio

El servicio guarda el `merchantId` de un comercio cuando recibe un mensaje en la cola de merchant. Lo cifra, lo escribe como `agreement_id` en la tabla de comercios y refresca la caché del comercio. [SaveCommerceDataListener.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/SaveCommerceDataListener.java#L21-L25), [UpdateCommerceHandler.java · 20-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceHandler.java#L20-L40)

## Entrada

La cola es la de la propiedad `aws.sqs.save-merchant-queue`. No está en el repositorio: sale de Parameter Store. El listener atiende de 1 a 10 mensajes a la vez (`aws.sqs.concurrency` = `1-10`) y solo existe si `micronaut.jms.sqs.enabled` está activa. [SaveCommerceDataListener.java · 14-17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/SaveCommerceDataListener.java#L14-L17), [SaveCommerceDataListener.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/SaveCommerceDataListener.java#L21), [application.yml · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L42-L45)

El listener recibe cada mensaje como un `SaveCommerceData` y lo registra en el log de entrada con `@InboundTrace`. Los dos campos llegan en claro. [SaveCommerceDataListener.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/SaveCommerceDataListener.java#L21-L25), [SaveCommerceData.java · 6-15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/SaveCommerceData.java#L6-L15)

| Campo | Tipo | Qué es |
|---|---|---|
| `commerceId` | Texto | Id del comercio. Obligatorio: si llega nulo, el proceso termina sin hacer nada. Es la clave de la tabla de comercios y de la caché del comercio |
| `merchantId` | Texto | Llave del comercio. Se guarda cifrada con RSA en `agreement_id` |

**Entrada · lo que recibe**

```json
{
  "commerceId": "a1b2c3d4e5f6",
  "merchantId": "MERCH-001"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de un mensaje de la cola de merchant
  autonumber
  participant Q as Cola de merchant
  participant S as Commerce Management
  participant D as Tabla de comercios
  participant R as Caché del comercio (Redis)
  Q->>S: Mensaje con commerceId y merchantId
  S->>S: Valida que llegue commerceId
  S->>D: Lee el comercio por id
  S->>S: Cifra merchantId con RSA
  S->>D: Reescribe el comercio con el nuevo agreement_id
  S->>R: Lee la caché del comercio
  S->>R: Guarda el perfil descifrado en la caché
```

**Paso a paso del diagrama**

1. Un mensaje de la cola de merchant inicia el proceso. [SaveCommerceDataListener.java · 21-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/SaveCommerceDataListener.java#L21-L25)
2. Si el mensaje o `commerceId` llegan nulos, escribe un error en el log y termina sin error. [UpdateCommerceHandler.java · 22-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceHandler.java#L22-L25)
3. Lee el comercio por `commerceId`. Si no existe, escribe un error en el log y termina sin error. El modelo que devuelve el repositorio no se descifra: trae los datos sensibles tal como están guardados, cifrados. [UpdateCommerceHandler.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceHandler.java#L27-L32), [CommerceProfileRepositoryDynamodb.java · 88-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L88-L102) Ficha en el diccionario de datos: [Tabla de comercios](../arquitectura/datos.md#tabla-de-comercios).
4. Cifra `merchantId` con RSA y lo pone como `agreementId`. Si el cifrado falla, el adaptador escribe el error en el log y devuelve nulo. Si `merchantId` llega nulo, el cifrado lanza `NullPointerException` y no se guarda nada. [UpdateCommerceHandler.java · 34-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceHandler.java#L34-L35), [RSAEncryptionLibrary.java · 40-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L40-L49)
5. Reescribe el comercio con `updateItem`, con todos los atributos que leyó. Los demás datos sensibles vuelven tal como estaban, ya cifrados, sin cifrarse otra vez. [UpdateCommerceHandler.java · 37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceHandler.java#L37), [CommerceProfileRepositoryDynamodb.java · 216-226](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L216-L226), [CommerceProfileRepositoryDynamodb.java · 175-210](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L175-L210)
6. Lee la caché del comercio con la librería interna de Redis. Si no está, la librería la llena desde la tabla, así que casi siempre la encuentra. [UpdateCommerceHandler.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceHandler.java#L39), [UpdateCacheHandler.java · 55-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L61) Ficha en el diccionario de datos: [Caché del perfil del comercio](../arquitectura/datos.md#caché-del-perfil-del-comercio).
7. Arma el perfil de caché con el modelo cifrado, descifra `username` y los cinco datos sensibles y lo guarda con la clave = id del comercio. [UpdateCacheHandler.java · 61-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L61-L68), [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones del proceso de merchant del comercio
  A["Llega un mensaje a la cola de merchant"] --> B{"¿Llega commerceId?"}
  B -->|No| X1["Log de error · Termina sin cambios"]
  B -->|Sí| C{"¿Existe el comercio?"}
  C -->|No| X2["Log de error · Termina sin cambios"]
  C -->|Sí| M{"¿Llega merchantId?"}
  M -->|No| X4["NullPointerException · No guarda nada"]
  M -->|Sí| D{"¿Se pudo cifrar merchantId?"}
  D -->|No| X3["agreement_id queda nulo"]
  D -->|Sí| U["agreement_id con el merchantId cifrado"]
  X3 --> W["Reescribe el comercio con updateItem"]
  U --> W
  W --> G{"¿Pudo escribir la caché?"}
  G -->|"No, por conexión"| H["Solo va al log · La tabla queda actualizada"]
  G -->|"No, por descifrado"| X5["CipherException 10 · Sale del listener · La tabla queda actualizada"]
  G -->|Sí| FIN["Merchant guardado en la tabla y en la caché"]
```

Si `merchantId` llega nulo, la librería de cifrado falla con `NullPointerException` al leer sus bytes. El adaptador solo atrapa `CipherException`, así que el error sale del listener sin guardar nada. [UpdateCommerceHandler.java · 34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceHandler.java#L34), [RSAEncryptionLibrary.java · 42-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L42-L48)

Como `agreementId` va nulo a `updateItem` cuando el cifrado falla, el `agreement_id` anterior del comercio se borra. [UpdateCommerceHandler.java · 34-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceHandler.java#L34-L37)

Si falla la caché por conexión con Redis, `UpdateCacheHandler` atrapa la `DataCommerceException` y solo la registra en el log. La tabla ya quedó actualizada, pero la caché puede conservar el valor anterior. [UpdateCacheHandler.java · 69-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L69-L71)

Si la caché no puede descifrar `username` o un dato sensible, lanza `CipherException` con el código `10`. `UpdateCacheHandler` no la atrapa: sale del listener después del `updateItem`, con la tabla ya actualizada. [SaveCommerceProfileCacheService.java · 60-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L60-L79), [RSADecryptionLibrary.java · 34-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L34-L43), [UpdateCacheHandler.java · 69-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L69-L71)

## Dónde se guarda el estado

El proceso no escribe códigos de estado. Lo que cambia es `agreement_id` en el registro del comercio y en su caché.

Ficha en el diccionario de datos: [Tabla de comercios](../arquitectura/datos.md#tabla-de-comercios), [Caché del perfil del comercio](../arquitectura/datos.md#caché-del-perfil-del-comercio).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de comercios | `dale-portal_businesses`, con clave `id`. Ficha: [Tabla de comercios](../arquitectura/datos.md#tabla-de-comercios) | [CommerceProfileTableDynamodb.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L22) |
| Atributo `agreement_id` | Guarda el `merchantId` cifrado con RSA. La [activación del QR](activacion-qr.md) escribe el mismo atributo | [CommerceProfileTableDynamodb.java · 161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L161) |
| Caché del perfil del comercio | Clave = id del comercio, con `agreementId` descifrado. Ficha: [Caché del perfil del comercio](../arquitectura/datos.md#caché-del-perfil-del-comercio) | [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79) |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Listener | Escucha la cola de `aws.sqs.save-merchant-queue` y pasa cada mensaje al handler | [SaveCommerceDataListener.java · 14-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/SaveCommerceDataListener.java#L14-L25) |
| Handler | Valida, cifra el `merchantId`, reescribe el comercio y refresca la caché | [UpdateCommerceHandler.java · 20-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceHandler.java#L20-L40) |
| Cifrado RSA de un valor | Cifra el `merchantId`; si falla, devuelve nulo | [RSAEncryptionLibrary.java · 40-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L40-L49) |
| Repositorio de comercios | Lee por id y reescribe con `updateItem` | [CommerceProfileRepositoryDynamodb.java · 88-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L88-L102), [CommerceProfileRepositoryDynamodb.java · 216-226](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L216-L226) |
| Actualización de la caché | Escribe la caché del comercio; los errores de conexión solo van al log | [UpdateCacheHandler.java · 55-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L72) |
| Lectura de la caché del comercio | Lee el perfil del comercio con la librería interna de Redis | [FindCommerceProfileCacheService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileCacheService.java#L29-L32) |
| Factory de la caché | Copia el modelo del comercio al perfil de caché | [CommerceProfileCacheFactory.java · 51-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileCacheFactory.java#L51-L80) |
| Servicio de guardado en caché | Descifra `username` y los datos sensibles y llama al repositorio; convierte un fallo de conexión en `DataCommerceException` | [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79) |
| Repositorio de la caché | Escribe el perfil en Redis como JSON con `setex` y el TTL de `aws.redis.ttl.commerceCacheTime` | [SaveCommerceProfileRedisRepository.java · 43-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L43-L60) |

Los datos guardados se consultan con [Consultar perfil por id](../api/perfil-comercio/consultar-por-id.md).
