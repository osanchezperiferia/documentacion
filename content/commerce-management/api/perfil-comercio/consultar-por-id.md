---
title: Consultar perfil del comercio por id
summary: Devuelve el perfil completo de un comercio, leído primero de la caché y, si no está, de la tabla de comercios.
---
# Consultar perfil del comercio por id

Devuelve el perfil de un comercio a partir de su `id`, con los datos sensibles descifrados. Lo busca primero en la caché del perfil y, si no está, en la tabla de comercios; en ese caso lo deja en la caché para las siguientes consultas.

`GET /v1/commerce-profile/{id}`

## Entrada

No lleva cabeceras propias ni body.

### Parámetros

| Parámetro | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `id` | Texto, en la ruta | Sí | `id` del comercio, como el que responde [Crear perfil del comercio](crear.md). No se valida su formato |

[CommerceProfileController.java · 179-183](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L179-L183)

**Entrada · lo que recibe**

```text
GET /v1/commerce-profile/5f0c2a9e8b7d4c1fa3e2b1c0d9e8f7a6
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Encontró el comercio. El cuerpo es el perfil |
| 500 | — | No existe un comercio con ese `id`. La librería falla al descifrar un comercio nulo (`NullPointerException`). Texto del manejador general |
| 500 | `"12"` | La librería no pudo leer la caché. `message`: `DISABLED CACHE` |
| 500 | `"12"` | La librería no pudo leer la tabla. `message`: `ERROR DATABASE` |
| 500 | `"12"` | La librería falló con otro mensaje. `message`: `ERROR DATA LIBRARY` |

[CommerceProfileDaoLibrary.java · 70-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L70-L74), [DataCommerceExceptionHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/DataCommerceExceptionHandler.java#L30-L35), [DataCommerceException.java · 21-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/DataCommerceException.java#L21-L24), [CommonState.java · 21-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L21-L23), [GeneralExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L39)

Cómo leer el resultado: un comercio inexistente no responde 400 ni un `statusCode` propio, sino HTTP 500 con texto plano. El código tiene el caso `"07"` (`ID COMMERCE PROFILE NOT EXIST`), pero este endpoint no llega a usarlo.

### Ejemplos

**Salida · lo que responde** cuando encuentra el comercio:

```json
{
  "id": "5f0c2a9e8b7d4c1fa3e2b1c0d9e8f7a6",
  "username": "CC1000000001",
  "department": "Cundinamarca",
  "municipality": "Bogota",
  "municipalityCode": "11001",
  "address": "Calle 123 45 67",
  "postalCode": "0000",
  "businessName": "Tienda Prueba",
  "agreementId": "CONV-0001",
  "bondingEntity": "ENT-0001",
  "adminEmail": "admin.prueba@example.com",
  "adminPhoneNumber": "3000000001",
  "athConnectionKey": "CLAVE-PRUEBA",
  "qrData": "000201010211...",
  "qrImageUrl": "qr-prueba.png",
  "shippingAddress": "Carrera 7 80 20",
  "personType": "PN",
  "shippingDpto": "Cundinamarca",
  "shippingMpio": "Bogota",
  "shippingCodMpio": "11001",
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "loadType": "SINGLE",
  "legalName": "Tienda Prueba SAS",
  "verificationCode": "7",
  "bussinessAdvisor": "Asesor Prueba",
  "bank": "0023"
}
```

| Campo | Qué es |
|---|---|
| `id` | `id` del comercio |
| `username` | Usuario dueño del comercio, descifrado |
| `department`, `municipality`, `municipalityCode`, `address`, `postalCode` | Ubicación del comercio |
| `businessName` | Nombre del comercio |
| `agreementId`, `bondingEntity`, `athConnectionKey` | Convenio, entidad y clave de conexión ATH, descifrados |
| `adminEmail`, `adminPhoneNumber` | Correo y teléfono del administrador, descifrados |
| `qrData`, `qrImageUrl` | Datos del QR y nombre de su imagen |
| `shippingAddress`, `personType`, `shippingDpto`, `shippingMpio`, `shippingCodMpio` | Dirección de envío y tipo de persona |
| `typeDocument`, `numberDocument`, `loadType`, `legalName`, `verificationCode`, `bussinessAdvisor`, `bank` | Documento y datos del negocio |

No incluye la imagen del comercio (`image_url`): el DTO de respuesta no tiene ese campo. Los campos sin valor siguen la regla de [Cómo responde la API](../index.md#cómo-responde-la-api). [CommerceProfile.java · 21-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dto/CommerceProfile.java#L21-L50), [CommerceProfileDaoLibrary.java · 41-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L41-L69)

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta del perfil de un comercio por id
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant L as Librería de datos del comercio
  participant R as Caché del perfil del comercio
  participant T as Tabla de comercios
  C->>S: GET /v1/commerce-profile/{id}
  S->>L: getCommerce(id)
  L->>R: Lee la clave id
  alt Está en la caché
    R-->>L: Perfil ya descifrado
  else No está
    L->>T: Lee la fila por id
    T-->>L: Fila o nada
    L->>R: Guarda el perfil descifrado con vencimiento
  end
  L-->>S: Comercio
  S-->>C: HTTP 200 con el perfil
```

**Paso a paso del diagrama**

1. El controlador recibe el `id` de la ruta y lo pasa al handler. [CommerceProfileController.java · 179-183](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L179-L183), [FindCommerceProfileByIdHandler.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindCommerceProfileByIdHandler.java#L29-L31)
2. El servicio pide el comercio a la librería `dale-portal-lib-redis-utilities` (`CommerceDataService.getCommerce`). [CommerceProfileFindService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileFindService.java#L29-L32), [CommerceProfileDaoLibrary.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L36-L38)
3. La librería lee la caché con clave = `id`. Ficha en el diccionario de datos: [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio).
4. Si está, devuelve el perfil guardado, que ya está descifrado.
5. Si no está, lee la fila de `dale-portal_businesses` por `id`. Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
6. Si la fila no existe, la librería falla con `NullPointerException` y la petición responde HTTP 500. Si existe, descifra con RSA `username`, `adminEmail`, `adminPhoneNumber`, `agreementId`, `athConnectionKey` y `bondingEntity`.
7. Guarda el perfil descifrado en la caché, con clave = `id` y vencimiento `aws.redis.ttl.commerceCacheTime`. Ficha en el diccionario de datos: [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio).
8. Devuelve el comercio; el servicio lo copia campo por campo al DTO. Un error de la librería se convierte en `statusCode` `"12"`. [CommerceProfileDaoLibrary.java · 39-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L39-L74)
9. Responde el perfil. [CommerceProfileController.java · 180-182](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L180-L182)

Los pasos 3 a 7 ocurren dentro de la librería, revisada en su versión compilada: no están en el código del servicio.

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar el perfil de un comercio por id
  A["Llega la petición"] --> B{"¿La caché responde?"}
  B -->|No| R500C["HTTP 500, statusCode 12, DISABLED CACHE"]
  B -->|Sí| C{"¿Está la clave id?"}
  C -->|Sí| R200["HTTP 200 con el perfil"]
  C -->|No| D{"¿La tabla responde?"}
  D -->|No| R500D["HTTP 500, statusCode 12, ERROR DATABASE"]
  D -->|Sí| E{"¿Existe la fila?"}
  E -->|No| R500N["HTTP 500, texto del manejador general"]
  E -->|Sí| F["Descifra y guarda en la caché"]
  F --> R200
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` con el `id` en la ruta | [CommerceProfileController.java · 165-183](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L165-L183) |
| Handler | Pasa el `id` al servicio | [FindCommerceProfileByIdHandler.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindCommerceProfileByIdHandler.java#L29-L31) |
| Servicio de consulta | Pide el comercio al puerto `CommerceProfileDao` | [CommerceProfileFindService.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileFindService.java#L29-L32) |
| Adaptador de la librería | Llama a `CommerceDataService`, copia el resultado al DTO y convierte sus errores en `DataCommerceException` | [CommerceProfileDaoLibrary.java · 34-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L34-L75) |
| DTO de respuesta | Campos que devuelve el endpoint | [CommerceProfile.java · 21-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dto/CommerceProfile.java#L21-L50) |
| Manejador de errores de datos | Responde HTTP 500 con `statusCode` y `message` | [DataCommerceExceptionHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/DataCommerceExceptionHandler.java#L30-L35) |
