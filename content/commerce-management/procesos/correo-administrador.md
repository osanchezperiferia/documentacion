---
title: Correo del administrador
summary: Cómo guarda el servicio el correo y el celular del administrador de un comercio al leer su cola, incluido el registro temporal cuando el comercio aún no existe.
---
# Correo del administrador

El servicio guarda el correo y el celular del administrador de un comercio cuando recibe un mensaje en la cola del correo del administrador. Busca el comercio por su usuario. Si lo encuentra, actualiza esos dos datos; si no, crea un registro temporal con ellos. [AdminEmailListener.java · 39-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/AdminEmailListener.java#L39-L49), [AdminEmailHandler.java · 81-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/AdminEmailHandler.java#L81-L88)

## Entrada

La cola es la de la propiedad `aws.sqs.adminemail-commerce-queue`. No está en el repositorio: sale de Parameter Store. El listener atiende de 1 a 10 mensajes a la vez (`aws.sqs.concurrency` = `1-10`) y solo existe si `micronaut.jms.sqs.enabled` está activa. [AdminEmailListener.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/AdminEmailListener.java#L24-L27), [AdminEmailListener.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/AdminEmailListener.java#L39), [application.yml · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L42-L45)

El listener recibe cada mensaje como un `AdminEmailData`. Los tres campos llegan en claro. [AdminEmailData.java · 17-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/AdminEmailData.java#L17-L27)

| Campo | Tipo | Qué es |
|---|---|---|
| `username` | Texto | Usuario dueño del comercio. Obligatorio: el servicio lo pasa a minúsculas y busca el comercio por su hash SHA-256 |
| `adminEmail` | Texto | Correo del administrador. Se guarda cifrado con RSA |
| `adminPhoneNumber` | Texto | Celular del administrador. Se guarda cifrado con RSA. Si el comercio no existe, es obligatorio en la práctica (ver [Flujo](#flujo)) |

`AdminEmailFactory` y `AdminPhoneNumberFactory` solo copian `username` con el correo y con el celular, en dos modelos. No validan formato, longitud ni que los datos lleguen. [AdminEmailFactory.java · 18-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/AdminEmailFactory.java#L18-L21), [AdminPhoneNumberFactory.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/AdminPhoneNumberFactory.java#L18-L22)

**Entrada · lo que recibe**

```json
{
  "username": "CC1000000001",
  "adminEmail": "admin@ejemplo.com",
  "adminPhoneNumber": "3000000000"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de un mensaje de la cola del correo del administrador
  autonumber
  participant Q as Cola del correo del administrador
  participant S as Commerce Management
  participant D as Tabla de comercios
  participant R as Caché de comercios (Redis)
  Q->>S: Mensaje con usuario, correo y celular
  S->>S: Calcula el hash SHA-256 del usuario en minúsculas
  S->>D: Busca el comercio por username_hash-index
  S->>D: Si no existe, crea un registro temporal
  S->>D: Si existe, guarda el correo y el celular cifrados
  S->>R: Si existía, lee la caché del comercio
  S->>R: Guarda el perfil descifrado en la caché
```

**Paso a paso del diagrama**

1. Un mensaje de la cola del correo del administrador inicia el proceso. [AdminEmailListener.java · 39-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/AdminEmailListener.java#L39-L49)
2. Pasa `username` a minúsculas y calcula su hash SHA-256 con la librería interna de cifrado. Si `username` llega nulo, `toLowerCase` lanza `NullPointerException` y no guarda nada. Si el hash falla, lanza `CipherException` con el código `10`. [AdminEmailService.java · 63-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AdminEmailService.java#L63-L64), [SHA256EncryptionLibrary.java · 31-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L31-L43)
3. Consulta el índice `username_hash-index` de la tabla de comercios, toma el primer registro y descifra con RSA sus cinco datos sensibles. Un dato que no se puede descifrar queda nulo, porque la librería solo lo registra en el log; al guardar, ese atributo se borra. [RsaDecipherDataCommerceUtil.java · 57-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L57-L62), [RSADecryptionLibrary.java · 46-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L46-L49), [AdminEmailService.java · 65-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AdminEmailService.java#L65-L67), [CommerceProfileRepositoryDynamodb.java · 146-163](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L146-L163) Ficha en el diccionario de datos: [Tabla de comercios](../arquitectura/datos.md#tabla-de-comercios).

La proyección de `username_hash-index` está por validar: el código no la declara y, si falta un atributo, llega vacío. Ver [Tabla de comercios](../arquitectura/datos.md#tabla-de-comercios). El servicio reescribe el registro completo con lo que lee del índice.

4. Si no existe, cifra con RSA el correo y el celular que no estén vacíos y crea un registro temporal con `putItem`. Su contenido está en [Registro temporal](#registro-temporal). [AdminEmailService.java · 68-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AdminEmailService.java#L68-L85), [CommerceProfileRepositoryDynamodb.java · 54-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L54-L72)
5. Si existe, pone el correo y el celular del mensaje, cifra los cinco datos sensibles sobre el mismo objeto y reemplaza el registro completo con `putItem`. Si el mensaje no trae correo o celular, el registro queda sin ese dato. Un dato que no se pudo cifrar queda nulo y se borra del registro. Si el correo y el celular salen vacíos, reintenta el cifrado hasta 3 veces (`MAX_RETRY_CIPHER`). [RsaCipherDataCommerceUtil.java · 56-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L56-L69), [CommonConstant.java · 143](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L143), [AdminEmailService.java · 86-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AdminEmailService.java#L86-L90), [RsaCipherDataCommerceUtil.java · 36-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L36-L72), [CommerceProfileRepositoryDynamodb.java · 47-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L47-L80)
6. Solo si el comercio existía, lee la caché del comercio. Si no está, la librería interna de Redis la llena desde la tabla, así que casi siempre la encuentra. [AdminEmailService.java · 91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AdminEmailService.java#L91), [AdminEmailHandler.java · 85-96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/AdminEmailHandler.java#L85-L96), [FindCommerceProfileCacheService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileCacheService.java#L29-L32) Ficha en el diccionario de datos: [Caché de comercios](../arquitectura/datos.md#caché-de-comercios).
7. Arma el perfil de caché con el objeto ya cifrado, descifra `username` y los cinco datos sensibles y lo guarda con la clave = id del comercio. [AdminEmailHandler.java · 96-104](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/AdminEmailHandler.java#L96-L104), [CommerceProfileCacheFactory.java · 51-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileCacheFactory.java#L51-L80), [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones del proceso del correo del administrador
  A["Llega un mensaje a la cola del correo del administrador"] --> U0{"¿Llega username?"}
  U0 -->|No| E3["NullPointerException · No guarda nada"]
  U0 -->|Sí| H0{"¿Se pudo calcular el hash?"}
  H0 -->|No| E4["CipherException 10 · No guarda nada"]
  H0 -->|Sí| B["Busca el comercio por el hash del usuario"]
  B --> C{"¿Existe el comercio?"}
  C -->|No| D{"¿Hay celular cifrado?"}
  D -->|No| E1["NullPointerException · No crea el registro"]
  D -->|Sí| T["Crea el registro temporal · No toca la caché"]
  C -->|Sí| U["Guarda correo y celular cifrados en el registro"]
  U --> TMP{"¿El registro es temporal, con username = TEMPORARY?"}
  TMP -->|Sí| E5["Falla al descifrar TEMPORARY para la caché · El error sale del listener · La tabla queda actualizada"]
  TMP -->|No| G{"¿Pudo leer y escribir la caché?"}
  G -->|No| E2["El error sale del listener · La tabla queda actualizada"]
  G -->|Sí| FIN["Datos del administrador en la tabla y en la caché"]
```

En la rama "no existe", el servicio devuelve un `Optional` vacío, porque lo arma con el comercio que buscó y no encontró. Por eso el registro temporal nunca se escribe en la caché. [AdminEmailService.java · 91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AdminEmailService.java#L91), [AdminEmailHandler.java · 87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/AdminEmailHandler.java#L87)

Si el celular no llega o no se pudo cifrar, el registro temporal recibe un celular nulo y `isBlank()` lanza `NullPointerException`: no se crea nada. El reemplazo por `111333` solo aplica a un celular cifrado en blanco. [AdminEmailService.java · 75-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AdminEmailService.java#L75-L85), [CommerceProfileRepositoryDynamodb.java · 62-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L62-L63)

Un registro temporal guarda `username` = `TEMPORARY` en claro. Si llega otro mensaje del mismo usuario, la búsqueda lo encuentra y el proceso guarda la tabla. Después la caché intenta descifrar `TEMPORARY` con RSA y falla, y nadie atrapa el error. [CommerceProfileRepositoryDynamodb.java · 65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L65), [AdminEmailService.java · 86-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AdminEmailService.java#L86-L91)

Si el registro no está en Redis, falla primero la librería `dale-portal-lib-redis-utilities` 3.6.0-0.18 al llenar la caché desde la tabla (`CommerceDataService.class`): su error no es una `DataException`, así que el adaptador no lo convierte. [CommerceProfileDaoLibrary.java · 36-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L36-L74)

Si está en Redis, `SaveCommerceProfileCacheService` lanza `CipherException` con el código `10` al descifrar `username`. [SaveCommerceProfileCacheService.java · 61-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L61-L62), [RSADecryptionLibrary.java · 34-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L34-L43), [CommonState.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L28)

A diferencia de los otros procesos, `AdminEmailHandler` no atrapa los errores de la caché. Un fallo de conexión con Redis sale del listener después de guardar en la tabla. [AdminEmailHandler.java · 90-105](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/AdminEmailHandler.java#L90-L105), [SaveCommerceProfileCacheService.java · 52-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L52-L57)

## Dónde se guarda el estado

El proceso no escribe códigos de estado. Lo que cambia es el registro del comercio y, si existía, su caché.

Ficha en el diccionario de datos: [Tabla de comercios](../arquitectura/datos.md#tabla-de-comercios), [Caché de comercios](../arquitectura/datos.md#caché-de-comercios).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de comercios | `dale-portal_businesses`, con clave `id`. El proceso reemplaza el registro completo con `putItem` | [CommerceProfileTableDynamodb.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L22), [CommerceProfileRepositoryDynamodb.java · 74-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L74-L80) |
| Índice `username_hash-index` | Clave: `username_hash`. Lo usa la búsqueda por usuario | [CommerceProfileTableDynamodb.java · 80-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L80-L85) |
| Caché de comercios | Clave = id del comercio, con los datos descifrados. Ficha: [Caché de comercios](../arquitectura/datos.md#caché-de-comercios) | [SaveCommerceProfileCacheService.java · 48-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L58) |

### Registro temporal

Cuando el comercio no existe, crea este registro en la tabla de comercios. [CommerceProfileRepositoryDynamodb.java · 31-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L31-L32), [CommerceProfileRepositoryDynamodb.java · 54-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L54-L72) Ficha en el diccionario de datos: [Tabla de comercios](../arquitectura/datos.md#tabla-de-comercios).

| Atributo | Valor |
|---|---|
| `id` | UUID nuevo sin guiones |
| `username_hash` | El hash SHA-256 del usuario en minúsculas |
| `admin_email` | El correo cifrado con RSA |
| `admin_phone_number` | El celular cifrado con RSA |
| `name`, `username`, `department`, `municipality`, `codDaneMunicipality`, `address` | Fijo: `TEMPORARY` |
| `postal_code` | Fijo: `111333` |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Listener | Escucha la cola de `aws.sqs.adminemail-commerce-queue` y pasa cada mensaje al handler | [AdminEmailListener.java · 24-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/AdminEmailListener.java#L24-L49) |
| Handler | Llama al servicio y, si el comercio existía, actualiza la caché | [AdminEmailHandler.java · 81-105](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/AdminEmailHandler.java#L81-L105) |
| Factories | Copian el usuario con el correo y con el celular, sin validar | [AdminEmailFactory.java · 18-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/AdminEmailFactory.java#L18-L21), [AdminPhoneNumberFactory.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/AdminPhoneNumberFactory.java#L18-L22) |
| Servicio del correo del administrador | Busca por hash del usuario, crea el registro temporal o actualiza el existente | [AdminEmailService.java · 60-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AdminEmailService.java#L60-L92) |
| Cifrado SHA-256 | Calcula el hash del usuario con la librería interna de cifrado | [SHA256EncryptionLibrary.java · 31-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L31-L43) |
| Repositorio de comercios | Busca por `username_hash-index` y escribe con `putItem` | [CommerceProfileRepositoryDynamodb.java · 47-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L47-L80), [CommerceProfileRepositoryDynamodb.java · 146-163](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L146-L163) |
| Descifrado de datos sensibles | Descifra los cinco datos sensibles del comercio encontrado; uno que no se puede descifrar queda nulo | [RsaDecipherDataCommerceUtil.java · 31-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L31-L65) |
| Cifrado de datos sensibles | Cifra el correo y el celular del registro temporal, o los cinco datos del registro existente; reintenta hasta 3 veces si el correo y el celular salen vacíos | [RsaCipherDataCommerceUtil.java · 35-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L35-L77) |
| Lectura de la caché del comercio | Lee el perfil del comercio con la librería interna de Redis | [FindCommerceProfileCacheService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileCacheService.java#L29-L32) |
| Factory de la caché | Copia el modelo del comercio al perfil de caché | [CommerceProfileCacheFactory.java · 51-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileCacheFactory.java#L51-L80) |
| Servicio de guardado en caché | Descifra `username` y los datos sensibles y llama al repositorio; convierte un fallo de conexión en `DataCommerceException` | [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79) |
| Repositorio de la caché | Escribe el perfil en Redis como JSON con `setex` y el TTL de `aws.redis.ttl.commerceCacheTime` | [SaveCommerceProfileRedisRepository.java · 43-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L43-L60) |

Los datos guardados se consultan con [Consultar perfil por usuario](../api/perfil-comercio/consultar-por-usuario.md).
