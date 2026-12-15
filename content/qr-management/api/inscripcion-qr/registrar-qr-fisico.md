---
title: Registrar QR físico
summary: Registra el QR físico de un comercio en un servicio externo con los datos de sus tokens y de la caché, y deja el código 19 en su inscripción.
---
# Registrar QR físico

Registra el QR físico de un comercio en un servicio externo. Saca el comercio, el documento y el banco de los tokens que llegan en las cabeceras y de la caché del comercio. Si el registro sale bien, deja una fila con el código `19` en la tabla de inscripciones.

`POST /v1/qr/physical`

## Entrada

### Cabeceras

Las cuatro cabeceras son obligatorias: si falta alguna, Micronaut responde HTTP 400 sin llegar al controlador. [RegisterQrPhysicalController.java · 56-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrPhysicalController.java#L56-L65)

| Nombre | Dónde | Qué es | Ejemplo |
|---|---|---|---|
| `Authorization` | Cabecera | Token de acceso. No se valida ni se usa para registrar | `Bearer <token>` |
| `accounttoken` | Cabecera | JWT con la cuenta del comercio. De él sale el banco | `<jwt>` |
| `idtoken` | Cabecera | JWT del usuario, cifrado con AES. De él salen el comercio, el documento y el usuario | `<jwt cifrado>` |
| `sessionid` | Cabecera | Sesión del usuario. Se pasa al modelo de la fila, pero la tabla no la guarda | `SES-001` |

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `address` | Texto | No | Dirección donde va el QR. Se envía como `PostalAddress.Address` |
| `city` | Texto | No | Ciudad. Se envía como `PostalAddress.TownName` |
| `daneCode` | Texto | No | Código DANE de la ciudad. Se envía como `PostalAddress.DaneCode` |
| `ipaddress` | Texto | No | IP del cliente, en minúsculas. Se envía como `Client-IP` |
| `userAgent` | Texto | No | Navegador o cliente. Se envía como `User-Agent` |
| `legalname` | Texto | No | Razón social. Se recibe, pero no se usa |

El body lleva `@Valid`, pero sus campos no tienen reglas: el código no valida ninguno. Ignora los campos que no conoce. [QRPhysicalData.java · 19-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/data/QRPhysicalData.java#L19-L42)

**Entrada · lo que recibe**

```
POST /v1/qr/physical
Content-Type: application/json
Authorization: Bearer <token>
accounttoken: <jwt>
idtoken: <jwt cifrado>
sessionid: SES-001

{
  "address": "Calle 123 # 45-67",
  "city": "Bogota",
  "daneCode": "11001",
  "ipaddress": "10.0.0.1",
  "userAgent": "Mozilla/5.0"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). El resultado va en `codeResponse`, que no es el código HTTP de la respuesta. Ojo: el éxito es `"340"`, y `"201"` significa que la llamada falló.

### Respuestas

| HTTP | `codeResponse` / `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | `codeResponse` `"340"` | El servicio externo respondió 200. `description`: el `Reason` que devolvió |
| 200 | `codeResponse` con el código de mensaje del servicio externo | El servicio externo respondió otro código 2xx. `description`: su descripción de mensaje |
| 200 | `codeResponse` `"201"` | El servicio externo respondió un error HTTP, la respuesta no se pudo leer o la llamada falló, por ejemplo por tiempo agotado. `description`: el mensaje del error |
| 500 | — | `idtoken` no se pudo descifrar, o su carga no es JSON. Responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del endpoint, con `{"code":500,"message":...}` |
| 412 | `statusCode` `"01"` | No hubo conexión con la caché. `message`: `DISABLED CACHE` |
| 500 | — | Un token no se pudo leer, le falta un dato, o el comercio no está en la caché. También si falla la escritura de la fila después de registrar el QR |

[AthRegisterQrPhysicalConsumerHttp.java · 71-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L71-L106), [CommonConstant.java · 54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L54), [CommonConstant.java · 164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L164), [CipherExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/CipherExceptionHandler.java#L29-L39), [RedisExceptionHandler.java · 29-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/RedisExceptionHandler.java#L29-L38), [CommonState.java · 17-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/exception/CommonState.java#L17-L19)

### Ejemplos

**Salida · lo que responde** cuando registró el QR. La descripción es de ejemplo:

```json
{
  "codeResponse": "340",
  "description": "Registro exitoso"
}
```

**Salida · lo que responde** cuando la llamada falló. El mensaje es de ejemplo:

```json
{
  "codeResponse": "201",
  "description": "Read Timeout"
}
```

**Salida · lo que responde** sin conexión con la caché: HTTP 412.

```json
{
  "statusCode": "01",
  "message": "DISABLED CACHE"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Registro del QR físico de un comercio
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant R as Caché de comercios
  participant Q as Servicio de QR físico
  participant D as Tabla de inscripciones
  C->>S: POST con el body y las cuatro cabeceras
  S->>S: Descifra idtoken y lee los dos JWT
  S->>R: Busca el perfil del comercio del token
  R-->>S: Perfil del comercio, o ninguno
  S->>Q: POST con la dirección y el documento del comercio
  Q-->>S: Respuesta, o falla
  opt codeResponse 340
    S->>D: Escribe una fila con el código 19
  end
  S-->>C: HTTP 200 con codeResponse y description
```

**Paso a paso del diagrama**

1. El cliente envía el body y las cabeceras; el controlador las pasa a un método privado que lleva `@InboundTrace` y este llama al handler. [RegisterQrPhysicalController.java · 56-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrPhysicalController.java#L56-L77)
2. Descifra `idtoken` con AES. Si no se pudiera, la petición no llega aquí: el [filtro de sesión](../index.md#filtro-de-sesión) ya respondió HTTP 500. Luego lee `idtoken` y `accounttoken` como JWT **sin verificar su firma**, y toma de `accounttoken` el banco (`body.accountBank`). [RegisterQrPhysicalHandler.java · 102-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L102-L109), [RegisterQrPhysicalHandler.java · 166-176](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L166-L176), [AESDecryptionLibrary.java · 30-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L30-L40)
3. Busca en la caché el perfil del comercio con el valor `custom:commerce` del token. Sin conexión con la caché, responde HTTP 412 con `statusCode` `"01"`. [RegisterQrPhysicalHandler.java · 110-111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L110-L111), [CommerceProfileCacheService.java · 37-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/CommerceProfileCacheService.java#L37-L48) Ficha en el diccionario de datos: [Caché de comercios](../../arquitectura/datos.md#caché-de-comercios).
4. Si el comercio no está en la caché, la búsqueda devuelve vacío y la petición termina en HTTP 500 al armar el body. [CommerceProfileRedisDao.java · 40-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/redis/CommerceProfileRedisDao.java#L40-L66), [QRPhysicalGenerateRequestBodyFactory.java · 21-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRPhysicalGenerateRequestBodyFactory.java#L21-L37)
5. Arma las cabeceras y el body, y hace un `POST` al servicio de QR físico. [RegisterQrPhysicalHandler.java · 113-120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L113-L120), [AthRegisterQrPhysicalConsumerHttp.java · 108-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L108-L114)
6. Con 200 devuelve `"340"`; con otro 2xx, el código de mensaje del servicio; con un error o un fallo, `"201"`. [AthRegisterQrPhysicalConsumerHttp.java · 71-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L71-L106)
7. Solo con `"340"`, escribe una fila nueva en la tabla de inscripciones con el código `19`, `stateQrPhysical` `"true"` y el comercio del token. [RegisterQrPhysicalHandler.java · 122-146](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L122-L146), [RegisterQrPhysicalHandler.java · 154-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L154-L164) Ficha en el diccionario de datos: [Tabla de inscripciones](../../arquitectura/datos.md#tabla-de-inscripciones).
8. Responde HTTP 200 con `codeResponse` y `description`. [RegisterQrPhysicalHandler.java · 148-151](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L148-L151)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar el QR físico
  A["Llega la petición"] --> B{"¿Trae body y las cuatro cabeceras?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se pudo descifrar idtoken?"}
  C -->|No| R500F["HTTP 500 del filtro de sesión"]
  C -->|Sí| D{"¿Se pudieron leer los JWT y traen el banco y el comercio?"}
  D -->|No| E500["HTTP 500"]
  D -->|Sí| E{"¿Hay conexión con la caché?"}
  E -->|No| R412R["HTTP 412, statusCode 01"]
  E -->|Sí| F{"¿Está el comercio en la caché?"}
  F -->|No| E500
  F -->|Sí| G["Llama al servicio de QR físico"]
  G --> H{"¿Cómo terminó la llamada?"}
  H -->|"Error HTTP, respuesta ilegible o fallo"| R201["HTTP 200, codeResponse 201"]
  H -->|"Otro 2xx"| ROTRO["HTTP 200, codeResponse del servicio"]
  H -->|200| I["Escribe la fila con el código 19"]
  I --> J{"¿Se escribió?"}
  J -->|No| E500B["HTTP 500, con el QR ya registrado"]
  J -->|Sí| R340["HTTP 200, codeResponse 340"]
```

Al escribir la fila también lee del token el tipo de documento, el `nickname` y el `sub`. Si falta alguno, la petición termina en HTTP 500 aunque el QR ya quedó registrado en el servicio externo, y no queda la fila `19`. [RegisterQrPhysicalHandler.java · 123-140](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L123-L140)

El banco se traduce así: `BBOG` → `0001`, `BPOP` → `0002`, `BOCC` → `0023`, `BAVV` → `0052` y `DALE` → `0097`. Cualquier otro valor deja el banco vacío. [CommonOperation.java · 50-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/validation/CommonOperation.java#L50-L65), [CommonConstant.java · 211-220](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L211-L220)

### Llamada al servicio de QR físico

- **Método y URL:** `POST` a la URL de la propiedad `qr.registration.contacts.api`, sin ruta ni parámetros agregados. [QrRielesParamStore.java · 20-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L20-L21), [AthRegisterQrPhysicalConsumerHttp.java · 108-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L108-L114)
- **Qué lee de la respuesta:** con HTTP 200, `Reason`, que va en `message` con `codeResponse` `"340"`. Con otro código, `MessageInformation.MsgCode` y `MessageInformation.MsgDescription`. [AthRegisterQrPhysicalConsumerHttp.java · 71-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L71-L98)

Lo que recibe el servicio de QR físico:

| Cabecera | Origen |
|---|---|
| `Date` | Generado: fecha actual, `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `Client-IP` | Body: `ipaddress` |
| `X-CompanyId` | Token `accounttoken`: el banco traducido |
| `X-Request-ID` | Generado: UUID nuevo |
| `ORIGIN` | Fijo: `www.avalpaycenter.com` |
| `X-Channel` | Fijo: `AvalPay` |
| `X-API-Key` | Configuración: `qr.apikeycore` |
| `Content-Type` | Fijo: `application/json` |
| `X-Apigw-Api-Id` | Configuración: `qr.generation.requestHeaders.apigw-api-id` |
| `User-Agent` | Body: `userAgent` |

[QRPhysicalRequestHeadersFactory.java · 32-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRPhysicalRequestHeadersFactory.java#L32-L54)

**Estructura · lo que envía al servicio externo**

```json
{
  "PartySystemIdentifier": "USERIDENTIFICATION",
  "PartyIdentifier": "1000000001",
  "DocumentType": "CC",
  "DocumentNumber": "1000000001",
  "PostalAddress": {
    "Address": "Calle 123 # 45-67",
    "DaneCode": "11001",
    "TownName": "Bogota",
    "Country": "CO"
  }
}
```

El documento sale del perfil del comercio en la caché; el tipo `NI` se envía como `NIT` y los demás, en mayúsculas. La dirección sale del body. [QRPhysicalGenerateRequestBodyFactory.java · 21-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRPhysicalGenerateRequestBodyFactory.java#L21-L37)

Deja en el log el perfil completo del comercio que lee de la caché, y las cabeceras, con la `X-API-Key`, y el body que envía, con su respuesta. [CommerceProfileCacheService.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/CommerceProfileCacheService.java#L42), [AthRegisterQrPhysicalConsumerHttp.java · 52-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L52-L53), [AthRegisterQrPhysicalConsumerHttp.java · 75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L75)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` antes del controlador; si no puede, responde HTTP 500. Ver [filtro de sesión](../index.md#filtro-de-sesión) | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar` |
| Controlador | Recibe el `POST` con las cuatro cabeceras y llama a un método privado que lleva `@InboundTrace` con la etiqueta `/qr/physical` | [RegisterQrPhysicalController.java · 56-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrPhysicalController.java#L56-L77) |
| Handler | Descifra y lee los tokens, busca el comercio en la caché, llama al servicio y escribe la fila | [RegisterQrPhysicalHandler.java · 94-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L94-L164) |
| Descifrado | Descifra `idtoken` con la librería interna de cifrado y convierte su error en HTTP 412, aunque con un `idtoken` no vacío ese error no llega: antes responde el filtro de sesión con HTTP 500 | [AESDecryptionLibrary.java · 30-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L30-L40), [CipherExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/CipherExceptionHandler.java#L29-L39) |
| Caché de comercios | Busca el perfil del comercio en Redis. Sin conexión, HTTP 412 | [CommerceProfileCacheService.java · 37-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/CommerceProfileCacheService.java#L37-L48), [CommerceProfileRedisDao.java · 40-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/redis/CommerceProfileRedisDao.java#L40-L66), [RedisExceptionHandler.java · 29-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/RedisExceptionHandler.java#L29-L38) |
| Factory de cabeceras | Arma las cabeceras para el servicio de QR físico | [QRPhysicalRequestHeadersFactory.java · 32-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRPhysicalRequestHeadersFactory.java#L32-L54) |
| Factory de body | Arma el body con el documento de la caché y la dirección del body | [QRPhysicalGenerateRequestBodyFactory.java · 21-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRPhysicalGenerateRequestBodyFactory.java#L21-L37) |
| Servicio de dominio | Pasa la llamada al cliente HTTP | [RegisterQrPhysicalService.java · 31-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RegisterQrPhysicalService.java#L31-L35) |
| Cliente externo | Hace el `POST` y convierte cada resultado en `codeResponse` y `description` | [AthRegisterQrPhysicalConsumerHttp.java · 47-114](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L47-L114) |
| Tabla de inscripciones | Recibe una fila nueva con el código `19`. Ver [Dónde se guarda el estado](../../procesos/inscripcion-qr.md#dónde-se-guarda-el-estado) | [QrTraceRegisterService.java · 31-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L31-L46) |
| Respuesta | `codeResponse` y `description` | [QrRegisterPhysicalDto.java · 14-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/QrRegisterPhysicalDto.java#L14-L20) |
