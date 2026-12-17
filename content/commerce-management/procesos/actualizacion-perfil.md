---
title: Actualización del perfil por cola
summary: Cómo actualiza el servicio el perfil de un comercio cuando le llega un mensaje a la cola de actualización, qué guarda en la tabla y en la caché.
---
# Actualización del perfil por cola

Actualizar el perfil es cambiar los datos de un comercio ya creado, como su dirección, su razón social o su correo de administrador. El servicio lo hace cuando recibe un mensaje en la cola de actualización: valida la dirección de envío, guarda el perfil en la tabla de comercios y refresca la caché del comercio. [UpdateCommerceListener.java · 43-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/UpdateCommerceListener.java#L43-L58), [UpdateCommerceProfileHandler.java · 99-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L99-L113)

## Entrada

La cola es la de la propiedad `aws.sqs.update-commerce-queue`, que `application.yml` fija en `dale-sqs-notificacion-commerce-management`. El listener atiende de 1 a 10 mensajes a la vez (`aws.sqs.concurrency` = `1-10`) y solo existe si `micronaut.jms.sqs.enabled` está activa, como en `application.yml`. [application.yml · 11-13](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L11-L13), [application.yml · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L42-L45), [UpdateCommerceListener.java · 28-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/UpdateCommerceListener.java#L28-L31)

El listener recibe cada mensaje como un `UpdateCommerceProfileData` y pasa por alto los campos que no conoce. Todos los campos llegan en claro: el servicio cifra los sensibles antes de guardarlos. [UpdateCommerceProfileData.java · 20-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/UpdateCommerceProfileData.java#L20-L49)

| Campo | Tipo | Qué es |
|---|---|---|
| `commerceId` | Texto | Id del comercio que se actualiza. Es la clave de la tabla de comercios y de la caché del comercio |
| `shippingAddress` | Texto | Dirección de envío. Obligatoria en la práctica: debe cumplir la expresión regular de la propiedad `regularExpression.address` |
| `personType` | Texto | Tipo de persona. Si llega, debe ser `PJ` o `PN` |
| `address` | Texto | Dirección del comercio |
| `department` | Texto | Departamento |
| `municipality` | Texto | Municipio |
| `municipalityCode` | Texto | Código del municipio; se guarda en el atributo `codDaneMunicipality` |
| `businessName` | Texto | Nombre del comercio; se guarda en el atributo `name` |
| `agreementId` | Texto | Id de convenio. Se guarda cifrado con RSA |
| `bondingEntity` | Texto | Entidad de vinculación. Se guarda cifrada con RSA |
| `adminEmail` | Texto | Correo del administrador. Se guarda cifrado con RSA |
| `adminPhoneNumber` | Texto | Celular del administrador. Se guarda cifrado con RSA |
| `connectionKey` | Texto | Llave de conexión; se guarda como `ath_connection_key`, cifrada con RSA |
| `shippingDpto` | Texto | Departamento de envío |
| `shippingMpio` | Texto | Municipio de envío |
| `shippingCodMpio` | Texto | Código del municipio de envío |

Un campo que no llega, o llega nulo, conserva el valor que ya tenía el comercio. Un texto vacío sí reemplaza el valor anterior. [UpdateCommerceProfileService.java · 165-167](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L165-L167)

**Entrada · lo que recibe**

```json
{
  "commerceId": "a1b2c3d4e5f6",
  "shippingAddress": "Calle 10 # 20-30",
  "personType": "PN",
  "address": "Calle Falsa 123",
  "department": "Departamento Ejemplo",
  "municipality": "Ciudad Ejemplo",
  "municipalityCode": "001",
  "businessName": "Comercio Ejemplo",
  "adminEmail": "admin@ejemplo.com",
  "adminPhoneNumber": "3000000000",
  "connectionKey": "<llave de conexión>",
  "shippingDpto": "Departamento Ejemplo",
  "shippingMpio": "Ciudad Ejemplo",
  "shippingCodMpio": "001"
}
```

## Cómo funciona

Es la misma lógica de [Actualizar perfil](../api/perfil-comercio/actualizar.md), pero sin token de identidad. Por eso no lee la sesión del usuario, no envía eventos de analítica y no envuelve los errores al guardar. [UpdateCommerceProfileHandler.java · 99-136](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L99-L136)

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de un mensaje de la cola de actualización del perfil
  autonumber
  participant Q as Cola de actualización
  participant S as Commerce Management
  participant D as Tabla de comercios
  participant R as Caché del comercio (Redis)
  Q->>S: Mensaje con los datos nuevos del comercio
  S->>S: Valida la dirección de envío y el tipo de persona
  S->>D: Lee el comercio por id
  S->>S: Descifra y combina los datos nuevos con los guardados
  S->>D: Guarda el perfil completo con los datos sensibles cifrados
  S->>R: Lee la caché del comercio
  S->>R: Guarda el perfil descifrado en la caché
```

**Paso a paso del diagrama**

1. Un mensaje de la cola de actualización inicia el proceso. [UpdateCommerceListener.java · 43-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/UpdateCommerceListener.java#L43-L58)
2. Valida `shippingAddress` con la expresión regular de `regularExpression.address`; si no coincide, lanza `AddressValidationException` con el código `12`. Luego valida que `personType`, si llega, sea `PJ` o `PN`; si no, lanza `DataCommerceException` con el código `14`. [UpdateCommerceProfileHandler.java · 100-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L100-L102), [AddressValidationService.java · 22-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AddressValidationService.java#L22-L33), [UpdateCommerceProfileHandler.java · 151-162](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L151-L162), [PersonTypeEnum.java · 11-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/PersonTypeEnum.java#L11-L24)
3. Arma el modelo de actualización con el código postal fijo `0000` y lee el comercio por `commerceId`. [UpdateCommerceProfileFactory.java · 20-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/UpdateCommerceProfileFactory.java#L20-L42), [CommonConstant.java · 122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L122), [CommerceProfileRepositoryDynamodb.java · 90-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L90-L102) Ficha en el diccionario de datos: [Tabla de comercios](../arquitectura/datos.md#tabla-de-comercios).
4. Descifra con RSA `adminEmail`, `adminPhoneNumber`, `agreementId`, `athConnectionKey` y `bondingEntity`. Si el comercio no existe, lanza `FindCommerceException` con el código `07`. Después toma cada dato nuevo que no sea nulo y conserva los demás. [UpdateCommerceProfileService.java · 57-162](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L57-L162), [RsaDecipherDataCommerceUtil.java · 32-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L32-L65), [CommerceProfileExceptionState.java · 23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommerceProfileExceptionState.java#L23)
5. Cifra con RSA esos cinco datos sobre el mismo objeto y reemplaza el registro completo con `putItem`. Un dato que no se pudo cifrar queda nulo y no se guarda. [UpdateCommerceProfileService.java · 50-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L50-L55), [RsaCipherDataCommerceUtil.java · 36-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L36-L72), [CommerceProfileRepositoryDynamodb.java · 47-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L47-L80)
6. Lee la caché del comercio con la librería interna de Redis. Si no está, la librería la llena desde la tabla, así que casi siempre la encuentra. [UpdateCacheHandler.java · 55-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L61), [FindCommerceProfileCacheService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileCacheService.java#L29-L32) Ficha en el diccionario de datos: [Caché del perfil del comercio](../arquitectura/datos.md#caché-del-perfil-del-comercio).
7. Arma el perfil de caché con el objeto ya cifrado, descifra `username` y los cinco datos sensibles y lo guarda con la clave = id del comercio. [UpdateCacheHandler.java · 61-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L61-L68), [CommerceProfileCacheFactory.java · 51-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileCacheFactory.java#L51-L80), [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de la actualización del perfil por cola
  A["Llega un mensaje a la cola de actualización"] --> B{"¿La dirección de envío cumple la expresión regular?"}
  B -->|No| E1["AddressValidationException 12 · No guarda nada"]
  B -->|Sí| C{"¿El tipo de persona es vacío, PJ o PN?"}
  C -->|No| E2["DataCommerceException 14 · No guarda nada"]
  C -->|Sí| D{"¿Existe el comercio?"}
  D -->|No| E3["FindCommerceException 07 · No guarda nada"]
  D -->|Sí| F["Guarda el perfil en la tabla de comercios"]
  F --> G{"¿Pudo escribir la caché?"}
  G -->|No| H["Solo va al log · La tabla queda actualizada"]
  G -->|Sí| FIN["Perfil actualizado en la tabla y en la caché"]
```

Si `shippingAddress` llega nulo, la validación falla con `NullPointerException` y tampoco se guarda nada. [AddressValidationService.java · 26-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AddressValidationService.java#L26-L28)

Si falla la caché por conexión con Redis, `UpdateCacheHandler` atrapa la `DataCommerceException` y solo la registra en el log. La tabla ya quedó actualizada, pero la caché puede conservar los datos anteriores. Cualquier otro error sale del listener sin más pasos. [UpdateCacheHandler.java · 69-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L69-L71)

## Dónde se guarda el estado

El proceso no escribe códigos de estado. Lo que cambia es el registro del comercio y su caché.

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de comercios | `dale-portal_businesses`, con clave `id`. El proceso reemplaza el registro completo con `putItem`. Ficha: [Tabla de comercios](../arquitectura/datos.md#tabla-de-comercios) | [CommerceProfileTableDynamodb.java · 22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L22), [CommerceProfileRepositoryDynamodb.java · 74-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L74-L80) |
| Código postal | Siempre queda en `0000`: el modelo de actualización lo trae fijo y nunca es nulo | [UpdateCommerceProfileFactory.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/UpdateCommerceProfileFactory.java#L28), [UpdateCommerceProfileService.java · 79-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L79-L81) |
| Caché del perfil del comercio | Clave = id del comercio, con los datos descifrados. Ficha: [Caché del perfil del comercio](../arquitectura/datos.md#caché-del-perfil-del-comercio) | [SaveCommerceProfileCacheService.java · 48-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L58) |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Listener | Escucha la cola de `aws.sqs.update-commerce-queue` y pasa cada mensaje al handler | [UpdateCommerceListener.java · 28-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/queue/UpdateCommerceListener.java#L28-L58) |
| Handler | Valida, actualiza la tabla y refresca la caché, sin token de identidad | [UpdateCommerceProfileHandler.java · 99-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCommerceProfileHandler.java#L99-L113) |
| Validación de la dirección | Aplica la expresión regular de `regularExpression.address` | [AddressValidationService.java · 22-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AddressValidationService.java#L22-L33) |
| Tipos de persona | Valores aceptados: `PJ` y `PN` | [PersonTypeEnum.java · 11-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/PersonTypeEnum.java#L11-L24) |
| Factory de actualización | Convierte el mensaje en el modelo de actualización | [UpdateCommerceProfileFactory.java · 20-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/UpdateCommerceProfileFactory.java#L20-L42) |
| Servicio de actualización | Lee, descifra, combina, cifra y guarda el perfil | [UpdateCommerceProfileService.java · 50-173](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateCommerceProfileService.java#L50-L173) |
| Repositorio de comercios | Lee y escribe en la tabla de comercios | [CommerceProfileRepositoryDynamodb.java · 47-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L47-L102) |
| Actualización de la caché | Escribe la caché del comercio si la encuentra; los errores de conexión solo van al log | [UpdateCacheHandler.java · 55-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L72) |

La misma actualización por HTTP está en [Actualizar perfil](../api/perfil-comercio/actualizar.md).
