---
title: Consultar usuario
summary: Pide a DALE los datos del usuario que tiene un celular y responde su nombre, su número de cuenta y la fecha de expedición del documento.
---
# Consultar usuario

Pide a DALE los datos de la persona que tiene un celular y responde su nombre, su número de cuenta y la fecha de expedición de su documento. Sirve para mostrar a quién pertenece un número antes de usarlo. El celular y los datos de la sesión llegan en cabeceras; el endpoint no usa `idtoken` ni la caché del usuario. Cuando la petición llega al código y no falla, responde HTTP 200 y el resultado va en `stateCode`.

`GET /customer/user-info`

> **Importante.** Este endpoint pide el token de DALE con `Util.daleFinalVersionTokenResponse`, que no está en ninguna versión disponible de `dale-pasarela-commons`. Con esas versiones el proyecto no compila. Ver [Inconsistencias](../../configuracion/inconsistencias.md). [TokenUtil.java · 40-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L40-L50)

## Entrada

No recibe body.

### Cabeceras

El código no declara cabeceras obligatorias: lee cuatro de la petición y, si falta alguna, la respuesta es HTTP 500. La documentación OpenAPI declara `idtoken`, que el endpoint no lee. [CustomerController.java · 66-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L66-L78), [UserInfoHandler.java · 31-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/UserInfoHandler.java#L31-L38)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `Mobile` | Texto | Sí, aunque Micronaut no la exige | Celular que se consulta. El servicio le quita el prefijo `+57` si lo trae | `+573001234567` |
| `x-request-id` | Texto | Sí, aunque Micronaut no la exige | Identificador de la petición. Va a DALE en la cabecera `TransactionId` | `9f1c2b7e-1a2b-4c3d-8e9f-0a1b2c3d4e5f` |
| `SessionId` | Texto | Sí, aunque Micronaut no la exige | Sesión del usuario. Va a DALE en la cabecera `SessionId` | `348b19cd-1153-444c-b233-d5ced3877926` |
| `IpAddress` | Texto | Sí, aunque Micronaut no la exige | Dirección IP del usuario. Va a DALE en la cabecera `IpAddress` | `10.0.0.1` |

[Constant.java · 16](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L16), [Constant.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L21), [Constant.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L31), [Constant.java · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L56), [UserInfoService.java · 49-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/UserInfoService.java#L49-L57)

**Entrada · lo que recibe**

```
GET /customer/user-info
Mobile: +573001234567
x-request-id: 9f1c2b7e-1a2b-4c3d-8e9f-0a1b2c3d4e5f
SessionId: 348b19cd-1153-444c-b233-d5ced3877926
IpAddress: 10.0.0.1
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Las respuestas del código son HTTP 200 con un objeto que tiene `stateCode` y, solo en el éxito, `data`. [GenericDataResponse.java · 17-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/GenericDataResponse.java#L17-L27)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | DALE devuelve el usuario con `succeeded` en `true` |
| 200 | `4004` | DALE devuelve el usuario con `succeeded` en `false`, o un error con código `MUS004` |
| 200 | `5005` | DALE responde con `message`, o con un error de otro código |
| 200 | `4103` | DALE responde un error HTTP sin un cuerpo legible, el tiempo se agota, o la respuesta no trae los campos que el servicio lee |
| 500 | Sin `stateCode` | Falta una de las cuatro cabeceras, o falla el token de DALE |

[UserInfoService.java · 59-114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/UserInfoService.java#L59-L114)

Una cabecera que falta da HTTP 500 por dos caminos. Sin `Mobile`, falla al quitar el prefijo. Sin las otras tres, Netty no acepta una cabecera con valor nulo al armar la llamada a DALE. [UserInfoService.java · 49-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/UserInfoService.java#L49-L57), [Util.java · 44-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/Util.java#L44-L59)

Un error al pedir el token ocurre al armar la petición, antes de la cadena que convierte los errores en `4103`. Por eso da HTTP 500. [DaleLowLevelClient.java · 85-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L85-L89), [TokenUtil.java · 40-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L40-L50)

Cuando el `stateCode` es `2000`, `data` trae los campos que DALE envió; los que no vienen no aparecen:

| Campo | Tipo | Qué es |
|---|---|---|
| `accountNumber` | Texto | `accountNumber` de DALE |
| `firstName` | Texto | `firstName` de DALE |
| `secondName` | Texto | `secondName` de DALE |
| `lastName` | Texto | `firstSurname` de DALE |
| `secondLastName` | Texto | `secondSurname` de DALE |
| `issueDate` | Texto | `expeditionDate` de DALE |

[UserInfoService.java · 72-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/UserInfoService.java#L72-L84), [ResponseGetUser.java · 22-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseGetUser.java#L22-L43)

### Ejemplos

**Salida · lo que responde** cuando DALE encuentra el usuario. Los valores son de ejemplo:

```json
{
  "stateCode": "2000",
  "data": {
    "accountNumber": "3001234567",
    "firstName": "Ana",
    "secondName": "María",
    "lastName": "Pérez",
    "secondLastName": "Gómez",
    "issueDate": "2010-03-15"
  }
}
```

**Salida · lo que responde** cuando DALE no encuentra el usuario:

```json
{
  "stateCode": "4004"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de un usuario en DALE por su celular
  autonumber
  participant C as Cliente
  participant S as Deposit Management
  participant T as Servicio de token
  participant DA as DALE
  C->>S: GET con Mobile, x-request-id, SessionId e IpAddress
  S->>S: Quita +57 del celular y arma las cabeceras
  S->>T: Pide el token de la consulta de usuario
  T-->>S: Token
  S->>DA: POST /user-info con el celular
  DA-->>S: Usuario, mensaje o error
  S-->>C: HTTP 200 con stateCode y data
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` con las cuatro cabeceras. El filtro de sesión deja pasar la petición sin `idtoken`. [CustomerController.java · 74-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L74-L78)
2. El handler lee las cabeceras y el servicio arma el cuerpo y las cabeceras de DALE. Si falta una cabecera, responde HTTP 500. [UserInfoHandler.java · 31-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/UserInfoHandler.java#L31-L38), [UserInfoService.java · 49-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/UserInfoService.java#L49-L57)
3. El cliente HTTP pide el token con `TokenUtil.getTokenCertificate`. [DaleLowLevelClient.java · 89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L89)
4. Si el token falla, responde HTTP 500. [TokenUtil.java · 40-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L40-L50)
5. Llama a DALE. Ver [Llamada a DALE](#llamada-a-dale). [DaleLowLevelClient.java · 84-97](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L84-L97)
6. Recibe la respuesta, o el cuerpo de un error HTTP si se puede leer. Sin cuerpo legible, o con el tiempo agotado, responde `4103`. [DaleLowLevelClient.java · 90-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L90-L96), [UserInfoService.java · 106-114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/UserInfoService.java#L106-L114)
7. Elige el código según los campos de la respuesta y responde HTTP 200. [UserInfoService.java · 59-105](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/UserInfoService.java#L59-L105)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar un usuario en DALE
  A["Llega la petición"] --> B{"¿Trae las cuatro cabeceras?"}
  B -->|No| R500["HTTP 500"]
  B -->|Sí| C{"¿Obtiene el token?"}
  C -->|No| R500
  C -->|Sí| D{"¿DALE responde un cuerpo legible?"}
  D -->|No| E4103["4103"]
  D -->|Sí| E{"¿Trae message?"}
  E -->|Sí| E5005["5005"]
  E -->|No| F{"¿Trae BkToCstmrStmt?"}
  F -->|Sí| G{"¿succeeded?"}
  G -->|true| R2000["2000 con los datos"]
  G -->|false| E4004["4004"]
  G -->|Sin valor| E4103
  F -->|No| H{"¿error.code?"}
  H -->|MUS004| E4004
  H -->|Otro| E5005
  H -->|Sin error| E4103
```

### Llamada a DALE

La petición es un `POST` a la URL de `dale.config.url` más `/user-info`. Usa el cliente HTTP de DALE, con su certificado y su tiempo de espera. Ver [Clientes HTTP](../../configuracion/propiedades.md#clientes-http). [DaleLowLevelClient.java · 84-97](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L84-L97), [UserInfoIntegrationHttpAdapter.java · 29-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/UserInfoIntegrationHttpAdapter.java#L29-L33), [ValidateUserInfoIntegrationImpl.java · 30-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/ValidateUserInfoIntegrationImpl.java#L30-L37)

Lo que recibe DALE:

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/json` |
| `TransactionId` | Cabecera: `x-request-id` |
| `ChannelId` | Fijo: `GOU` |
| `SessionId` | Cabecera: `SessionId` |
| `Timestamp` | Generado: fecha y hora actuales, `yyyy-MM-dd HH:mm:ss.SSSXXX`, en la zona del servidor |
| `IpAddress` | Cabecera: `IpAddress` |
| `Application` | Fijo: `Postman-UserService` |
| `ApiVersion` | Fijo: `1` |
| `User-Agent` | Fijo: `Micronaut HTTP Client Dale`, que agrega el filtro del cliente |
| `Authorization` | Generado: `Bearer ` y el token de `TokenUtil.getTokenCertificate` |

[Util.java · 44-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/Util.java#L44-L59), [Constant.java · 29-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L29-L41), [DaleLowLevelClient.java · 86-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L86-L89), [DaleClientFilter.java · 25-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/filter/DaleClientFilter.java#L25-L30)

El token lo pide `Util.daleFinalVersionTokenResponse(<ruta>, <cabeceras>)`, con las cabeceras de la tabla salvo las tres últimas. No se puede saber a qué servicio llama ni con qué datos: ese método no está en los `.jar` disponibles. [TokenUtil.java · 40-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L40-L50)

El celular, sin `+57`, va en `value`.

**Estructura · lo que envía al servicio externo**

```json
{
  "BkToCstmrStmt": {
    "SplmtryData": {
      "Envlp": {
        "key": "PHONE",
        "value": "3001234567"
      }
    }
  }
}
```

[GetUserInfoModel.java · 17-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/model/request/GetUserInfoModel.java#L17-L56), [Constant.java · 71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L71)

Lo que lee de la respuesta, en este orden:

| Campo | Qué hace con él |
|---|---|
| `message` | Si viene, responde `5005` |
| `BkToCstmrStmt.SplmtryData.Envlp.succeeded` | `true` da `2000`; `false` da `4004` |
| `BkToCstmrStmt.SplmtryData.Envlp.accountNumber`, `firstName`, `secondName`, `firstSurname`, `secondSurname`, `expeditionDate` | Van a `data` |
| `error.code` | `MUS004` da `4004`; otro código da `5005` |

[UserInfoService.java · 63-103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/UserInfoService.java#L63-L103), [ResponseDaleModel.java · 21-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/model/response/ResponseDaleModel.java#L21-L49), [UserResultModel.java · 36-85](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/model/response/UserResultModel.java#L36-L85), [ErrorModel.java · 21-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/model/response/ErrorModel.java#L21-L37)

Un error HTTP de DALE no se pierde: si su cuerpo se puede leer, se trata como una respuesta normal. `EnvlpModel` declara también `email`, `phoneNumber`, `departmentId` y `cityId`, que el servicio no lee. [DaleLowLevelClient.java · 92-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L92-L96), [UserResultModel.java · 56-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/model/response/UserResultModel.java#L56-L81)

Ejemplo de lo que lee de la respuesta de DALE, con valores de prueba:

```json
{
  "BkToCstmrStmt": {
    "SplmtryData": {
      "Envlp": {
        "succeeded": true,
        "accountNumber": "3001234567",
        "firstName": "Ana",
        "secondName": "María",
        "firstSurname": "Pérez",
        "secondSurname": "Gómez",
        "expeditionDate": "2010-03-15"
      }
    }
  }
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET` y pasa la petición al handler | [CustomerController.java · 50-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L50-L78) |
| Handler | Lee las cuatro cabeceras y llama al servicio | [UserInfoHandler.java · 21-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/UserInfoHandler.java#L21-L41) |
| Servicio de usuario | Arma la consulta, llama a DALE y elige el código | [UserInfoService.java · 29-115](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/UserInfoService.java#L29-L115), [Util.java · 44-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/util/Util.java#L44-L59) |
| Adaptador de DALE | Pasa la consulta al cliente HTTP | [UserInfoIntegrationHttpAdapter.java · 19-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/dale/UserInfoIntegrationHttpAdapter.java#L19-L34), [ValidateUserInfoIntegrationImpl.java · 20-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/ValidateUserInfoIntegrationImpl.java#L20-L38) |
| Cliente HTTP de DALE | Hace la llamada a `/user-info` con el token | [DaleLowLevelClient.java · 84-97](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/restclient/DaleLowLevelClient.java#L84-L97), [TokenUtil.java · 40-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dale/util/TokenUtil.java#L40-L50) |
| Respuesta | `stateCode` y `data` con los datos del usuario | [GenericDataResponse.java · 17-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/GenericDataResponse.java#L17-L27), [ResponseGetUser.java · 18-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseGetUser.java#L18-L43) |
