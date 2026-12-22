---
title: Validar existencia
summary: Pregunta a DALE si el usuario de idtoken ya tiene producto, con su documento cifrado, su celular y su correo.
---
# Validar existencia

Pregunta a DALE si el usuario del portal ya tiene producto. Sirve para saber si hace falta inscribirlo. El servicio toma el documento, el celular y el correo de la caché del usuario de `idtoken` y no recibe body. Responde solo con un código: `2000` si tiene producto y `4004` si no. Cuando la petición llega al código y no falla, responde HTTP 200.

`POST /customer/existence`

## Entrada

No recibe body.

### Cabeceras

`idtoken` es obligatoria: si falta, Micronaut responde HTTP 400 sin llegar al controlador. El código lee además `x-request-id`; sin ella, la respuesta es HTTP 500. [CustomerController.java · 106-123](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L106-L123), [IfRegisteredHandler.java · 32-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/IfRegisteredHandler.java#L32-L37)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. Con él la librería de Redis encuentra al usuario, y se reenvía a DALE | `<idtoken cifrado>` |
| `x-request-id` | Texto | Sí, aunque Micronaut no la exige | Identificador de la petición. Va a DALE en la cabecera `RequestId` | `9f1c2b7e-1a2b-4c3d-8e9f-0a1b2c3d4e5f` |

[Constant.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L21), [Constant.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L24), [Util.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/Util.java#L34-L42)

**Entrada · lo que recibe**

```
POST /customer/existence
idtoken: <idtoken cifrado>
x-request-id: 9f1c2b7e-1a2b-4c3d-8e9f-0a1b2c3d4e5f
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Las respuestas del código son HTTP 200 con un objeto que solo tiene `stateCode`: `data` siempre llega vacío y no aparece. [IfRegisteredService.java · 83-100](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L83-L100)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | DALE responde `Result.ExistProduct` en `true` |
| 200 | `4004` | DALE responde `Result.ExistProduct` en `false` |
| 200 | `5005` | La respuesta de DALE no trae `Result` |
| 200 | `4104` | Falló el token de DALE |
| 200 | `4109` | No se pudo leer el usuario en Redis: `idtoken` no se descifra o Redis falla |
| 200 | `4117` | No se pudo cifrar el número de documento |
| 500 | Sin `stateCode` | Falta `x-request-id`, la llave del usuario no está en Redis o DALE responde un error HTTP. También un tiempo agotado o un `Result` sin `ExistProduct` |
| 500 | Sin `stateCode` | En la caché del usuario, `phoneNumber` no existe o tiene menos de tres caracteres, o `ipAddress` no existe |
| 500 | Sin `stateCode` | La segunda parte del `idtoken` trae `-` o `_`: el filtro de sesión la lee, pero la librería de Redis no. El servicio no atrapa ese error, así que no responde `4109`. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |

[IfRegisteredService.java · 50-114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L50-L114), [Util.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/Util.java#L34-L42), [IfRegisteredHandler.java · 35-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/IfRegisteredHandler.java#L35-L44)

`ResponsePostExistence` declara `existProduct` y `description`, pero el servicio nunca la llena. La documentación OpenAPI la muestra como respuesta del `2000`. [ResponsePostExistence.java · 21-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponsePostExistence.java#L21-L29), [CustomerController.java · 84-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L84-L87)

### Ejemplos

**Salida · lo que responde** cuando el usuario ya tiene producto:

```json
{
  "stateCode": "2000"
}
```

**Salida · lo que responde** cuando no lo tiene:

```json
{
  "stateCode": "4004"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Validación de si el usuario ya tiene producto en DALE
  autonumber
  participant C as Cliente
  participant F as Filtro de sesión
  participant S as Deposit Management
  participant R as Redis
  participant DA as DALE
  C->>F: POST con idtoken y x-request-id
  F->>S: Petición con el usuario del token
  S->>S: Escribe el evento PRODUCTS en el log
  S->>R: Lee el usuario con idtoken
  R-->>S: Documento, celular, correo, IP y navegador
  S->>S: Cifra el número de documento
  S->>DA: POST /client-validate-existence
  DA-->>S: Result.ExistProduct
  S-->>C: HTTP 200 con stateCode
```

**Paso a paso del diagrama**

1. El cliente envía el `POST` con `idtoken` y `x-request-id`. Si falta `idtoken`, Micronaut responde HTTP 400. [CustomerController.java · 114-123](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L114-L123)
2. El filtro de sesión descifra `idtoken`; si no puede, responde HTTP 500. Ver [Filtro de sesión](../index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
3. `@EventLog` escribe en el log el evento `DEPOSIT`, `PRODUCTS`, `REGISTER` con estado `SUCCESS`. Ver [Trazabilidad](../index.md#trazabilidad). [CustomerController.java · 115-118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L115-L118), [EventLogInterceptor.java · 31-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/events/EventLogInterceptor.java#L31-L42)
4. El servicio pide el usuario a la librería de Redis con `idtoken`. [IfRegisteredService.java · 55-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L55-L56)
5. Recibe el usuario. Si la librería falla, responde `4109`; si la llave no existe, HTTP 500. [IfRegisteredService.java · 57-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L57-L63)
6. Cifra el número de documento con RSA. Si falla, responde `4117`. Después quita los tres primeros caracteres de `phoneNumber`: si no existe o es más corto, la petición termina en HTTP 500. [IfRegisteredService.java · 74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L74), [IfRegisteredService.java · 66-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L66-L75), [IfRegisteredService.java · 101-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L101-L106)
7. Arma las cabeceras para DALE. Si `ipAddress` de la caché o `x-request-id` no existen, la petición termina en HTTP 500. Luego llama a DALE; si el token falla, responde `4104`. [IfRegisteredService.java · 80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L80), [Util.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/Util.java#L34-L42), Ver [Llamada a DALE](#llamada-a-dale). [IfRegisteredService.java · 77-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L77-L81), [IfRegisteredService.java · 107-112](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L107-L112)
8. Recibe la respuesta. Un error HTTP o un tiempo agotado dan HTTP 500. [DaleLowLevelClient.java · 79-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L79-L81)
9. Responde `2000`, `4004` o `5005` según `Result.ExistProduct`. [IfRegisteredService.java · 83-100](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L83-L100)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al validar si el usuario ya tiene producto
  A["Llega la petición"] --> B{"¿Trae idtoken?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿El filtro descifra idtoken?"}
  C -->|No| R500F["HTTP 500 del filtro"]
  C -->|Sí| D{"¿Lee el usuario en Redis?"}
  D -->|Falla la librería| E4109["4109"]
  D -->|No existe la llave, o la librería no puede decodificar idtoken| R500["HTTP 500"]
  D -->|Sí| E{"¿Cifra el documento?"}
  E -->|No| E4117["4117"]
  E -->|Sí| P{"¿phoneNumber tiene tres caracteres o más?"}
  P -->|No| R500
  P -->|Sí| IP{"¿La caché trae ipAddress?"}
  IP -->|No| R500
  IP -->|Sí| F{"¿Trae x-request-id?"}
  F -->|No| R500
  F -->|Sí| G{"¿Obtiene el token?"}
  G -->|No| E4104["4104"]
  G -->|Sí| H{"¿DALE responde sin error HTTP?"}
  H -->|No| R500
  H -->|Sí| I{"¿Trae Result?"}
  I -->|No| E5005["5005"]
  I -->|Sí| J{"¿ExistProduct?"}
  J -->|true| R2000["2000"]
  J -->|false| E4004["4004"]
  J -->|Sin valor| R500
```

### Llamada a DALE

La petición es un `POST` a la URL de `dale.config.url` más `/client-validate-existence`. Usa el cliente HTTP de DALE, con su certificado y su tiempo de espera. Ver [Clientes HTTP](../../configuracion/propiedades.md#clientes-http). [DaleLowLevelClient.java · 71-82](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L71-L82), [IfRegisteredIntegrationHttpAdapter.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/IfRegisteredIntegrationHttpAdapter.java#L28-L32), [ValidateIfRegisteredIntegrationImpl.java · 30-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/ValidateIfRegisteredIntegrationImpl.java#L30-L37)

Lo que recibe DALE:

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/json` |
| `User-Agent` | Caché del usuario: `userAgent`. El filtro del cliente agrega además `Micronaut HTTP Client Dale` |
| `IpAddress` | Caché del usuario: `ipAddress` |
| `Channel` | Fijo: `PC` |
| `RequestId` | Cabecera: `x-request-id` |
| `idtoken` | Cabecera: `idtoken`, tal como llegó |
| `Authorization` | Generado: `Bearer ` y el token de la [llamada al servicio de token de DALE](../inscripcion/inscribir-persona-natural.md#llamada-al-servicio-de-token-de-dale) |

[DaleLowLevelClient.java · 73-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L73-L78), [Util.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/Util.java#L34-L42), [Constant.java · 16-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L16-L25), [DaleClientFilter.java · 25-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/filter/DaleClientFilter.java#L25-L30)

| Campo | Origen |
|---|---|
| `DocumentNumber` | Caché del usuario: el número de `document`, cifrado con RSA y en Base64 |
| `PhoneNumber` | Caché del usuario: `phoneNumber` sin sus tres primeros caracteres |
| `Email` | Caché del usuario: `email` |

[IfRegisteredModel.java · 17-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/model/request/IfRegisteredModel.java#L17-L33), [IfRegisteredService.java · 66-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L66-L75)

`DaleEncrypt` de `dale-pasarela-commons` cifra con la llave pública del módulo `dale.encrypt.modulus` y el exponente `AQAB`, con `RSA/ECB/PKCS1PADDING`. Comprobado en `DaleEncrypt.class` de `dale-pasarela-commons-1.1.0-6.jar`. [DaleEncryptConfiguration.java · 22-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/dale/DaleEncryptConfiguration.java#L22-L29)

**Estructura · lo que envía al servicio externo**. Los valores son de prueba:

```json
{
  "DocumentNumber": "<documento cifrado en Base64>",
  "PhoneNumber": "3001234567",
  "Email": "ana.perez@example.com"
}
```

Lo que lee de la respuesta:

| Campo | Qué hace con él |
|---|---|
| `Result` | Si no viene, responde `5005` |
| `Result.ExistProduct` | `true` da `2000`; `false` da `4004` |

[IfRegisteredService.java · 85-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L85-L99), [ResponseDaleModel.java · 41-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/model/response/ResponseDaleModel.java#L41-L42), [ResultModel.java · 23-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/model/response/ResultModel.java#L23-L24)

`ResultModel` declara también `Description`, `accountNumber`, `phoneNumber`, `emailId` y `existUser`, que el servicio no lee. [ResultModel.java · 26-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/model/response/ResultModel.java#L26-L39)

Ejemplo de lo que lee de la respuesta de DALE, con valores de prueba:

```json
{
  "Result": {
    "ExistProduct": true
  }
}
```

Un error HTTP de DALE o un tiempo agotado no se convierten: suben como excepción y el endpoint responde HTTP 500. [DaleLowLevelClient.java · 79-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L79-L81)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` antes del controlador. Está en la librería de cifrado | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar` |
| Controlador | Recibe el `POST` y llama al handler | [CustomerController.java · 80-123](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L80-L123) |
| Evento de log | Escribe el evento `PRODUCTS` en el log | [EventLogInterceptor.java · 25-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/events/EventLogInterceptor.java#L25-L69) |
| Handler | Lee `x-request-id` y llama al servicio | [IfRegisteredHandler.java · 22-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/IfRegisteredHandler.java#L22-L46) |
| Servicio de existencia | Lee el usuario, cifra el documento, llama a DALE y elige el código | [IfRegisteredService.java · 30-115](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/IfRegisteredService.java#L30-L115), [Util.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/Util.java#L34-L42) |
| Caché del usuario | Lee el usuario con la librería de Redis | [UserCacheImpl.java · 21-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L21-L43) |
| Cifrado del documento | Crea `DaleEncrypt` con el módulo de la llave | [DaleEncryptConfiguration.java · 18-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/provider/dale/DaleEncryptConfiguration.java#L18-L30) |
| Adaptador de DALE | Pasa la consulta al cliente HTTP | [IfRegisteredIntegrationHttpAdapter.java · 19-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/IfRegisteredIntegrationHttpAdapter.java#L19-L33), [ValidateIfRegisteredIntegrationImpl.java · 20-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/ValidateIfRegisteredIntegrationImpl.java#L20-L38) |
| Cliente HTTP de DALE | Hace la llamada a `/client-validate-existence` con el token | [DaleLowLevelClient.java · 71-82](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L71-L82), [TokenUtil.java · 28-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L28-L38) |
| Respuesta | Solo `stateCode` | [GenericDataResponse.java · 17-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/GenericDataResponse.java#L17-L27) |
