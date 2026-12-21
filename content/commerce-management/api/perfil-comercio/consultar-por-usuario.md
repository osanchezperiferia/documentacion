---
title: Consultar perfil del comercio por usuario
summary: Busca en la tabla de comercios el comercio de un usuario a partir de su tipo y número de documento, con el hash SHA-256 del usuario.
---
# Consultar perfil del comercio por usuario

Devuelve el perfil del comercio de un usuario a partir de su tipo y número de documento. Con ellos arma el usuario, calcula su hash SHA-256 y busca el comercio directo en la tabla de comercios, sin pasar por la caché.

`POST /v1/commerce-profile/find`

## Entrada

No lleva cabeceras propias ni parámetros de ruta o de consulta.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentType` | Texto | Sí | Tipo de documento, como `CC`. Se pasa a minúsculas. Nulo, la petición falla con HTTP 500; vacío, con `statusCode` `"09"` |
| `documentNumber` | Texto | Sí | Número de documento. Se usa tal como llega, sin pasarlo a minúsculas |

[FindCommerceData.java · 22-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/FindCommerceData.java#L22-L25), [FindCommerceProfileFactory.java · 19-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/FindCommerceProfileFactory.java#L19-L24), [FindCommerceModel.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/FindCommerceModel.java#L28-L38)

El usuario que se busca es `documentType` en minúsculas seguido de `documentNumber`, como `cc1000000001`. [Crear perfil del comercio](crear.md) calcula el hash sobre el usuario completo en minúsculas. Por eso un `documentNumber` con letras mayúsculas no encuentra el comercio. [FindCommerceModel.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/FindCommerceModel.java#L36-L38), [CommerceProfileFactory.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileFactory.java#L37-L38)

**Entrada · lo que recibe**

```json
{
  "documentType": "CC",
  "documentNumber": "1000000001"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Encontró el comercio. El cuerpo es el perfil |
| 400 | — | La petición llegó sin body. Respuesta de Micronaut |
| 500 | — | `documentType` llegó nulo. Texto del manejador general |
| 400 | `"09"` | `documentType` vacío. `message`: `DOCUMENT TYPE IS REQUIRED` |
| 400 | `"09"` | `documentNumber` nulo o vacío. `message`: `DOCUMENT NUMBER IS REQUIRED` |
| 400 | `"10"` | Falló el cálculo del hash. `message`: `FAILURE SHA ENCODE` |
| 400 | `"07"` | No hay un comercio con ese hash de usuario. `message`: `ID COMMERCE PROFILE NOT EXIST` |
| 400 o 412 | El de la validación | La fila guardada no pasa las validaciones del comercio, como `username` o `department` vacíos (400) o un símbolo no permitido (412) |
| 500 | — | Falló la consulta a la tabla. Texto del manejador general |

[RequiredValueExceptionHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RequiredValueExceptionHandler.java#L30-L35), [CipherExceptionHandler.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/CipherExceptionHandler.java#L29-L34), [FindCommerceExceptionHandler.java · 38-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/FindCommerceExceptionHandler.java#L38-L45), [InvalidValueExceptionHandler.java · 37-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/InvalidValueExceptionHandler.java#L37-L42), [GeneralExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L39), [CommerceProfileExceptionState.java · 23-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommerceProfileExceptionState.java#L23-L26), [SHA256EncryptionLibrary.java · 33-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L33-L43)

### Ejemplos

**Salida · lo que responde** cuando encuentra el comercio:

```json
{
  "id": "5f0c2a9e8b7d4c1fa3e2b1c0d9e8f7a6",
  "username": "Q2lmcmFkb1JTQURlUHJ1ZWJh",
  "department": "Cundinamarca",
  "municipality": "Bogota",
  "municipalityCode": "11001",
  "address": "Calle 123 45 67",
  "postalCode": "0000",
  "businessName": "Tienda Prueba",
  "agreementId": "CONV-0001",
  "bondingEntity": "ENT-0001",
  "athConnectionKey": "CLAVE-PRUEBA",
  "adminEmail": "admin.prueba@example.com",
  "adminPhoneNumber": "3000000001",
  "qrData": "000201010211...",
  "qrImageUrl": "qr-prueba.png"
}
```

Solo trae estos 15 campos. A diferencia de la [consulta por id](consultar-por-id.md), no trae la dirección de envío, el tipo de persona ni los datos del documento y del negocio. [FindCommerceProfileService.java · 62-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileService.java#L62-L80)

`username` sale tal como está guardado en la tabla, cifrado con RSA. `adminEmail`, `adminPhoneNumber`, `agreementId`, `athConnectionKey` y `bondingEntity` salen descifrados; uno que no se pueda descifrar sale vacío, sin error. [RsaDecipherDataCommerceUtil.java · 32-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L32-L65)

**Salida · lo que responde** si no encuentra el comercio:

```json
{
  "statusCode": "07",
  "message": "ID COMMERCE PROFILE NOT EXIST"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta del perfil de un comercio por usuario
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant T as Tabla de comercios
  C->>S: POST /find con tipo y número de documento
  S->>S: Arma el usuario y calcula su SHA-256
  S->>T: Consulta el índice username_hash-index
  T-->>S: Primera fila o nada
  alt No hay fila
    S-->>C: HTTP 400, statusCode 07
  else Hay fila
    S->>S: Descifra los datos sensibles
    S-->>C: HTTP 200 con el perfil
  end
```

**Paso a paso del diagrama**

1. El controlador recibe el body y lo pasa al handler. [CommerceProfileController.java · 196-199](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L196-L199)
2. Arma el usuario (`documentType` en minúsculas más `documentNumber`), valida que ninguno esté vacío y calcula el SHA-256. [FindCommerceProfileByUsernameHandler.java · 54-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindCommerceProfileByUsernameHandler.java#L54-L62), [FindCommerceModel.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/FindCommerceModel.java#L28-L38)
3. Consulta el índice `username_hash-index` de `dale-portal_businesses` con ese hash. [FindCommerceProfileService.java · 49-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileService.java#L49-L55), [CommerceProfileRepositoryDynamodb.java · 146-163](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L146-L163) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
4. Toma la primera fila. Al convertirla, valida de nuevo los campos del comercio (obligatorios y símbolos). [CommerceProfileRepositoryDynamodb.java · 104-138](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L104-L138), [CommerceProfileModel.java · 199-209](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L199-L209)

La proyección de `username_hash-index` está por validar: el código no la declara y, si falta un atributo, llega vacío. Ver [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).

5. Si no hay fila, responde HTTP 400 con `statusCode` `"07"`. [FindCommerceProfileService.java · 82-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileService.java#L82-L86)
6. Si hay fila, descifra con RSA correo, teléfono, convenio, clave ATH y entidad. [RsaDecipherDataCommerceUtil.java · 32-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L32-L65)
7. Copia los 15 campos al DTO y responde. Deja la respuesta completa en el log, con los datos ya descifrados. [FindCommerceProfileService.java · 62-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileService.java#L62-L80), [CommerceProfileController.java · 198-201](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L198-L201)

Si varias filas tienen el mismo hash de usuario, responde la primera que devuelve el índice. [CommerceProfileRepositoryDynamodb.java · 157-162](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L157-L162)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar el perfil de un comercio por usuario
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿documentType es nulo?"}
  C -->|Sí| R500N["HTTP 500"]
  C -->|No| D{"¿Tipo y número con valor?"}
  D -->|No| R400R["HTTP 400, statusCode 09"]
  D -->|Sí| E{"¿Se calculó el SHA-256?"}
  E -->|No| R400H["HTTP 400, statusCode 10"]
  E -->|Sí| F{"¿Respondió la tabla?"}
  F -->|No| R500T["HTTP 500"]
  F -->|Sí| G{"¿Hay fila?"}
  G -->|No| R400N["HTTP 400, statusCode 07"]
  G -->|Sí| H{"¿La fila pasa las validaciones?"}
  H -->|No| R4XX["HTTP 400 o 412 de la validación"]
  H -->|Sí| R200["HTTP 200 con el perfil"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /find` y deja la respuesta en el log | [CommerceProfileController.java · 185-202](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L185-L202) |
| Handler | Arma el usuario, calcula el hash y pide el comercio | [FindCommerceProfileByUsernameHandler.java · 54-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindCommerceProfileByUsernameHandler.java#L54-L63) |
| Armado de la consulta | Pasa `documentType` a minúsculas y arma el modelo | [FindCommerceProfileFactory.java · 19-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/FindCommerceProfileFactory.java#L19-L24) |
| Modelo de la consulta | Exige tipo y número y une los dos en el usuario | [FindCommerceModel.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/FindCommerceModel.java#L28-L38) |
| Hash | SHA-256 del usuario; su falla responde `statusCode` `"10"` | [SHA256EncryptionLibrary.java · 33-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L33-L43) |
| Servicio de consulta | Busca por hash, descifra, exige que exista y arma el DTO | [FindCommerceProfileService.java · 49-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindCommerceProfileService.java#L49-L86) |
| Repositorio | Consulta el índice y toma la primera fila | [CommerceProfileRepositoryDynamodb.java · 146-163](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L146-L163) |
| Tabla de comercios | `dale-portal_businesses`, con el índice `username_hash-index` sobre `username_hash` | [CommerceProfileTableDynamodb.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L22-L23), [CommerceProfileTableDynamodb.java · 80-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L80-L81) |
| Manejador de no encontrado | Responde HTTP 400 con `statusCode` y `message` del estado | [FindCommerceExceptionHandler.java · 38-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/FindCommerceExceptionHandler.java#L38-L45) |
