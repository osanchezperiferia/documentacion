---
title: Registrar comercio
summary: Valida los datos de un comercio nuevo, lo guarda en la tabla de comercios, deja los datos del cliente en la cola de perfil de cliente, actualiza la caché y devuelve el id asignado.
---
# Registrar comercio

Crea un comercio nuevo a partir de los datos del formulario de registro. Valida los datos, guarda el comercio en la tabla de comercios con un id nuevo, deja los datos del cliente en la cola de perfil de cliente y escribe el perfil en la caché. Responde solo el id del comercio creado.

`POST /v1/commerce/save`

## Entrada

No lleva cabeceras propias ni parámetros de ruta o de consulta.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | Sí | Usuario dueño del comercio, cifrado con RSA. Se guarda tal como llega. El servicio lo descifra, lo pasa a minúsculas y guarda su hash SHA-256 en `username_hash`. Si no se puede descifrar, responde HTTP 400 con `statusCode` `"10"`. Un valor de solo espacios pasa como presente y el comercio se guarda sin `username_hash`. [ArgumentValidator.java · 44-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L44-L49), [CommerceProfileFactory.java · 32-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileFactory.java#L32-L35) |
| `department` | Texto | Sí | Departamento del comercio. No puede llevar `#`, `-` ni los símbolos de la lista de abajo |
| `municipality` | Texto | Sí | Municipio del comercio. Mismas reglas que `department` |
| `municipalityCode` | Texto | No | Código del municipio. Se guarda en `codDaneMunicipality` sin validarlo |
| `address` | Texto | Sí | Dirección del comercio. No puede llevar `_` ni los símbolos de la lista de abajo |
| `businessName` | Texto | Sí | Nombre del comercio. No puede llevar `#`, `-`, `_` ni los símbolos de la lista de abajo. Se guarda en el atributo `name` |
| `documentType` | Texto | Sí | Tipo de documento: `CC`, `CE`, `PA`, `RC` o `NI`, sin distinguir mayúsculas. Se guarda en `type_document` |
| `documentNumber` | Texto | Sí | Número de documento, de hasta 40 caracteres. Se guarda en `number_document` |
| `phone` | Texto | No | Teléfono del administrador. Se guarda cifrado con RSA en `admin_email`, no en `admin_phone_number` (ver el aviso de abajo) |
| `email` | Texto | No | Correo del administrador. Se acepta, pero no se guarda: el valor de `phone` lo reemplaza |
| `legalName` | Texto | No | Razón social, de hasta 50 caracteres. Se guarda en `legal_name` |
| `bank` | Texto | No | Código del banco: número entero (acepta signo, por ejemplo `-12`) de hasta 4 caracteres. Se guarda en `bank`. [ArgumentValidator.java · 118-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L118-L124), [ArgumentValidator.java · 174-178](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L174-L178) |
| `dateExpeditionIdentity` | Texto | No | Fecha de expedición del documento, con formato `dd/MM/yyyy` y no posterior a hoy. No se guarda en la tabla: solo va en el mensaje a la cola de perfil de cliente |
| `loadType` | Texto | No | Se acepta pero no se usa: el tipo de carga siempre queda `SINGLE` |

Los símbolos que no aceptan `department`, `municipality`, `address` ni `businessName` son estos, además de los que indica cada fila. Solo se revisan esos cuatro campos. [ArgumentValidator.java · 126-143](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L126-L143), [CommerceProfileModel.java · 107-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L107-L117)

```text
| ° ¬ ! " $ % & / ( ) = ? ' \ ¿ ¡ , ; : ´ ¨ + * ~ { [ ^ } ] ` < >
```

La fábrica asigna `adminEmail` dos veces seguidas: primero con `email` y después con `phone`. Gana la segunda, así que el teléfono queda en `admin_email` y `admin_phone_number` queda vacío. [CommerceProfileFactory.java · 70-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileFactory.java#L70-L71)

> **Por validar.** Si guardar el teléfono en `admin_email` y descartar `email` es intencional o un error de la fábrica.

El servicio también fija dos valores que no vienen en el body: `postal_code` = `0000` y `load_type` = `SINGLE`. [CommerceProfileFactory.java · 61-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileFactory.java#L61-L79), [CommonConstant.java · 122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L122), [CommonConstant.java · 153](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L153)

**Entrada · lo que recibe**

```json
{
  "username": "<usuario cifrado con RSA>",
  "department": "CUNDINAMARCA",
  "municipality": "CHIA",
  "municipalityCode": "25175",
  "address": "Calle 10 # 5-20",
  "businessName": "Tienda Prueba",
  "documentType": "CC",
  "documentNumber": "1000000001",
  "phone": "3000000000",
  "email": "admin@ejemplo.com",
  "legalName": "Tienda Prueba SAS",
  "bank": "0023",
  "dateExpeditionIdentity": "15/03/2010"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Guardó el comercio. El cuerpo es solo el id nuevo, como texto |
| 400 | — | La petición llegó sin body. Responde Micronaut |
| 400 | `"10"` | `username` no se pudo descifrar. `message`: el de la librería de cifrado |
| 400 | `"01"` | Falta `username`. `message`: `USERNAME IS REQUIRED` |
| 400 | `"02"` | Falta `department`. `message`: `DEPARTMENT IS REQUIRED` |
| 400 | `"03"` | Falta `municipality`. `message`: `MUNICIPALITY IS REQUIRED` |
| 400 | `"04"` | Falta `address`. `message`: `ADDRESS IS REQUIRED` |
| 400 | `"06"` | Falta `businessName`. `message`: `BUSINESS NAME IS REQUIRED` |
| 412 | `"12"` | `department`, `municipality`, `address` o `businessName` lleva un símbolo no permitido. `message`: `SOME VALUES HAS SPECIAL CHARACTER` |
| 412 | `"14"` | `documentType` falta o no es uno de los cinco permitidos. `message`: `DOCUMENT TYPE IS NOT VALID` |
| 412 | `"15"` | `documentNumber` falta o pasa de 40 caracteres. `message`: `DOCUMENT NUMBER IS NOT VALID` |
| 412 | `"18"` | `legalName` pasa de 50 caracteres. `message`: `LEGAL NAME IS NOT VALID` |
| 412 | `"21"` | `bank` pasa de 4 caracteres o no es un número. `message`: `BANK IS NOT VALID` |
| 400 | `"02"` | `dateExpeditionIdentity` no tiene el formato `dd/MM/yyyy`. `message`: `DATE EXPEDITION IDENTITY IS INVALID` |
| 400 | `"02"` | `dateExpeditionIdentity` es posterior a hoy. `message`: `DATE EXPEDITION IS GREATER THAN THE CURRENT ONE` |
| 500 | — | Falló el cifrado o el guardado en la tabla. Texto plano: `Error, please wait a few minutes before you try again.null`. No se guardó nada |
| 500 | — | Falló el envío a la cola de perfil de cliente. El comercio ya quedó guardado, pero no se actualizó la caché y la respuesta no trae el id |
| 400 | `"10"` | Falló el descifrado de un dato al escribir la caché. El comercio ya quedó guardado y el mensaje ya se envió, pero la respuesta no trae el id |

Las validaciones se hacen en este orden y la primera que falla corta la petición. Primero, el descifrado de `username`. Después, campo por campo: `username` (`01`), `department` (`02` y luego `12`), `municipality` (`03` y luego `12`), `address` (`04` y luego `12`) y `businessName` (`06` y luego `12`). Siguen `documentType` (`14`), `documentNumber` (`15`), `legalName` (`18`) y `bank` (`21`, primero por longitud y luego por número). Al final va la fecha de expedición (`02`). Por eso, `department: "A#B"` sin `municipality` responde HTTP 412 con `12`, no HTTP 400 con `03`. Ninguna de ellas guarda datos. [CommerceProfileModel.java · 107-142](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L107-L142), [CustomerProfileModel.java · 31-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CustomerProfileModel.java#L31-L47), [CommerceProfileExceptionState.java · 16-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommerceProfileExceptionState.java#L16-L36), [CommonState.java · 32-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L32-L35), [CustomerProfileState.java · 15-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CustomerProfileState.java#L15-L16)

El 500 del guardado lleva `null` al final porque la excepción `CommerceException` no tiene mensaje y el manejador general lo concatena. [SaveCommerceHandler.java · 48-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/SaveCommerceHandler.java#L48-L57), [CommerceException.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommerceException.java#L20-L23), [GeneralExceptionHandler.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L40)

### Ejemplos

**Salida · lo que responde** cuando guarda el comercio: HTTP 200 con el id, sin comillas.

```text
0f8e3c2a9b7d4e6f8a1b2c3d4e5f6a7b
```

**Salida · lo que responde** con un símbolo no permitido: HTTP 412.

```json
{
  "statusCode": "12",
  "message": "SOME VALUES HAS SPECIAL CHARACTER"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Registro de un comercio nuevo
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant T as Tabla de comercios
  participant Q as Cola de perfil de cliente
  participant R as Caché del perfil del comercio
  C->>S: POST /v1/commerce/save con los datos del comercio
  S->>S: Descifra username y calcula su hash
  S->>S: Valida los campos del comercio y la fecha de expedición
  alt Algún dato no es válido
    S-->>C: HTTP 400 o 412 con statusCode y message
  else Datos válidos
    S->>S: Cifra con RSA los datos sensibles
    S->>T: putItem con un id nuevo
    S->>Q: Mensaje con los datos del cliente y el id del comercio
    S->>R: Lee el comercio por id, y la librería lo carga desde la tabla si falta
    S->>R: Escribe el perfil armado con los datos recibidos
    S-->>C: HTTP 200 con el id del comercio
  end
```

**Paso a paso del diagrama**

1. El cliente envía los datos; el controlador pasa el body al handler y devuelve lo que este responde. [CommerceController.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceController.java#L18-L22)
2. Si llega `username`, lo descifra con RSA, lo pasa a minúsculas y calcula su hash SHA-256. Si no se puede descifrar, responde HTTP 400 con `statusCode` `"10"`. Si `username` trae solo espacios, no lo descifra ni calcula el hash, y la validación de obligatorio lo deja pasar. [ArgumentValidator.java · 44-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L44-L49), [CommerceProfileFactory.java · 32-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileFactory.java#L32-L39), [RSADecryptionLibrary.java · 32-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L32-L44)
3. Arma el modelo del comercio, cuyo constructor valida los campos, y luego el del cliente, que valida la fecha de expedición. [SaveCommerceHandler.java · 33-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/SaveCommerceHandler.java#L33-L34), [CustomerProfileFactory.java · 28-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CustomerProfileFactory.java#L28-L35), [ArgumentValidator.java · 57-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L57-L83)
4. La primera validación que falla responde HTTP 400 o 412 con su código. [RequiredValueExceptionHandler.java · 27-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RequiredValueExceptionHandler.java#L27-L36), [InvalidValueExceptionHandler.java · 34-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/InvalidValueExceptionHandler.java#L34-L43), [DateFormatExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/DateFormatExceptionHandler.java#L26-L35)
5. Cifra con RSA, sobre el mismo objeto, los datos sensibles que tengan valor. De este body solo llega `adminEmail`, que trae el teléfono. Si la librería devuelve vacíos, reintenta hasta 3 veces, sin espera real entre intentos. [RsaCipherDataCommerceUtil.java · 36-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L36-L72), [RsaCipherDataCommerceUtil.java · 83-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L83-L87)
6. Guarda el comercio con `putItem` y un id nuevo: un UUID sin guiones. Si el cifrado o el guardado fallan, responde HTTP 500. [CommerceProfileRepositoryDynamodb.java · 45-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L45-L52), [CommerceProfileRepositoryDynamodb.java · 175-180](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L175-L180), [SaveCommerceHandler.java · 48-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/SaveCommerceHandler.java#L48-L57) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
7. Pone el id en el modelo del cliente y lo deja en la cola de perfil de cliente. La condición `commerceId != null` siempre se cumple, porque el repositorio siempre genera un id. [SaveCommerceHandler.java · 36-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/SaveCommerceHandler.java#L36-L43), [CustomerProfileService.java · 30-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CustomerProfileService.java#L30-L33)
8. Lee el comercio por id con la librería de Redis. Como acaba de crearse, la librería no lo encuentra en Redis, lo lee de la tabla, lo descifra y lo guarda en la caché. Un error de caché o de tabla aquí se ignora. [UpdateCacheHandler.java · 55-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L72), [CommerceProfileDaoLibrary.java · 34-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L34-L75) Ficha en el diccionario de datos: [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio).
9. Encima escribe un perfil armado con el modelo de la petición. Descifra `username` y `adminEmail` y lo guarda con la clave = id del comercio y el TTL de `aws.redis.ttl.commerceCacheTime`. Ese modelo no tiene id, así que el JSON guardado lleva `"id": null`. [CommerceProfileCacheFactory.java · 51-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileCacheFactory.java#L51-L80), [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79), [SaveCommerceProfileRedisRepository.java · 43-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L43-L60) Ficha en el diccionario de datos: [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio).
10. Responde el id del comercio. [SaveCommerceHandler.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/SaveCommerceHandler.java#L45)

> **Por validar.** Si el perfil en caché debe quedar con `"id": null`, como lo escribe el paso 9, en lugar del id del comercio.

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar un comercio
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿username se descifra?"}
  C -->|No| R400C["HTTP 400, statusCode 10"]
  C -->|Sí| D{"¿Están los campos obligatorios?"}
  D -->|No| R400R["HTTP 400, statusCode 01 a 06"]
  D -->|Sí| E{"¿Formatos y longitudes válidos?"}
  E -->|No| R412["HTTP 412, statusCode 12, 14, 15, 18 o 21"]
  E -->|Sí| F{"¿Fecha de expedición válida?"}
  F -->|No| R400F["HTTP 400, statusCode 02"]
  F -->|Sí| G{"¿Se cifró y guardó en la tabla?"}
  G -->|No| R500G["HTTP 500, nada guardado"]
  G -->|Sí| H{"¿Se envió a la cola de perfil de cliente?"}
  H -->|No| R500Q["HTTP 500, comercio ya guardado"]
  H -->|Sí| I["Actualiza la caché; ignora errores de Redis y de la tabla"]
  I --> J{"¿Se descifraron los datos para la caché?"}
  J -->|No| R400D["HTTP 400, statusCode 10, comercio ya guardado"]
  J -->|Sí| R200["HTTP 200 con el id"]
```

### Mensaje a la cola de perfil de cliente

- **Cola:** la de la propiedad `aws.sqs.customer-profile-queue`. No está en `application.yml`; si no llega de Parameter Store, el código usa `dale-portal-sqs-security-layer-customer-profile`. [CustomerProfileRepository.java · 20-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/repository/CustomerProfileRepository.java#L20-L30)
- **Para qué:** entregar los datos del cliente que no van en la tabla de comercios, junto con el id del comercio creado.

| Campo | Origen |
|---|---|
| `dateExpeditionIdentity` | Body: `dateExpeditionIdentity` |
| `commerceId` | Generado: id del comercio guardado |
| `username` | Body: `username`, cifrado tal como llegó |
| `gender`, `dateBirth` | Siempre nulos en este endpoint |

[CustomerProfileFactory.java · 28-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CustomerProfileFactory.java#L28-L35), [CustomerProfileModel.java · 25-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CustomerProfileModel.java#L25-L29)

**Estructura · lo que envía a la cola.** Micronaut lo convierte a JSON con su configuración, que omite los campos nulos y vacíos. Los valores son de ejemplo:

```json
{
  "dateExpeditionIdentity": "15/03/2010",
  "commerceId": "0f8e3c2a9b7d4e6f8a1b2c3d4e5f6a7b",
  "username": "<usuario cifrado con RSA>"
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /save` y devuelve el id que responde el handler | [CommerceController.java · 18-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceController.java#L18-L22) |
| Handler | Arma los dos modelos, guarda el comercio, envía el mensaje y actualiza la caché | [SaveCommerceHandler.java · 30-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/SaveCommerceHandler.java#L30-L57) |
| Fábrica del comercio | Copia el body al modelo, calcula el hash del usuario y fija el código postal y el tipo de carga | [CommerceProfileFactory.java · 32-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileFactory.java#L32-L79) |
| Modelo del comercio | Su constructor hace las validaciones de los campos | [CommerceProfileModel.java · 76-142](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L76-L142) |
| Validaciones | Reglas de obligatorios, símbolos, tipo y número de documento, tipo de carga, longitudes y fechas | [ArgumentValidator.java · 44-183](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L44-L183) |
| Fábrica y modelo del cliente | Arman y validan los datos que van a la cola | [CustomerProfileFactory.java · 28-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CustomerProfileFactory.java#L28-L35), [CustomerProfileModel.java · 31-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CustomerProfileModel.java#L31-L47) |
| Cifrado | Cifra con RSA los datos sensibles sobre el mismo objeto | [RsaCipherDataCommerceUtil.java · 36-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L36-L72) |
| Repositorio | Genera el id y guarda el comercio con `putItem` | [CommerceProfileRepositoryDynamodb.java · 45-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L45-L80) |
| Tabla de comercios | `dale-portal_businesses`. Ver [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios) | [CommerceProfileTableDynamodb.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L19-L23) |
| Productor de la cola | Envía el modelo del cliente a la cola de perfil de cliente | [CustomerProfileRepository.java · 20-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/repository/CustomerProfileRepository.java#L20-L30) |
| Actualización de caché | Lee el comercio y, si existe, escribe el perfil; solo ignora `DataCommerceException` | [UpdateCacheHandler.java · 55-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UpdateCacheHandler.java#L55-L72) |
| Librería de Redis | `CommerceDataService.getCommerce` lee la caché y, si falta, la tabla | [CommerceProfileDaoLibrary.java · 34-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/dao/CommerceProfileDaoLibrary.java#L34-L75); `CommerceDataService.class` en `dale-portal-lib-redis-utilities-3.6.0-0.18.jar` |
| Guardado en caché | Descifra los datos sensibles y escribe el perfil con TTL | [SaveCommerceProfileCacheService.java · 48-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/SaveCommerceProfileCacheService.java#L48-L79), [SaveCommerceProfileRedisRepository.java · 43-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/redis/SaveCommerceProfileRedisRepository.java#L43-L60) |
| Manejador general | Convierte cualquier otra excepción en HTTP 500 con texto plano | [GeneralExceptionHandler.java · 29-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L40) |
