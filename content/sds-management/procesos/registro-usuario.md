---
title: Registro de usuario por cola
summary: Cómo registra el servicio un usuario en SDS, o le asigna la contraseña, al leer la cola de registro.
---
# Registro de usuario por cola

Hace lo mismo que el endpoint [Registrar usuario](../api/registro/registrar.md), pero a partir de un mensaje de la cola de registro de usuarios. Consulta al usuario en SDS y, si no existe, lo registra; si ya existe, le asigna la contraseña. No responde a nadie y no guarda nada. [UserSDSListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L38-L42)

## Entrada

La cola es la de la propiedad `aws.sqs.user-sds-queue`. Ni `application.yml` ni el código le dan un valor: sale de Parameter Store. [UserSDSListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L38), [application.yml · 41-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L41-L46)

El listener recibe cada mensaje como un `UserSDSData`, la misma clase del body de Registrar usuario. [UserSDSListener.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L40), [UserSDSData.java · 19-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/data/UserSDSData.java#L19-L34)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `documentType` | Texto | Sí | Tipo de documento del usuario. Va a SDS en mayúsculas en la cabecera `X-GovIssueIdentType`. Si llega nulo, el proceso falla. [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73) |
| `documentNumber` | Texto | Sí | Número de documento. Va a SDS en la cabecera `X-IdentSerialNum` y entra en el cifrado de la contraseña. Si llega nulo, el proceso falla. [RequestHeadersFactory.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L74) |
| `pass` | Texto | Sí | Contraseña cifrada con RSA. Si llega nula o vacía, se envía sin `Secret`. [UserSDSHandler.java · 31-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L31-L34) |
| `userAgent` | Texto | Sí | Navegador o cliente del usuario. Entra en el cifrado y va a SDS como `DeviceAdmin.Serial` o `Device.Serial`. [BodySDSRequestFactory.java · 28-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L28-L32) |
| `ipAddress` | Texto | Sí | Dirección IP del usuario. Va a SDS en la cabecera `X-IPAddr`. Si llega nula, el proceso falla. [RequestHeadersFactory.java · 75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L75) |
| `firstName`, `lastName` | Texto | No | Forman `CustName.LegalName`, separados por un espacio. El que falte va como el texto `null`. [BodySDSRequestFactory.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L21) |
| `email`, `numberPhone`, `username`, `bank`, `commercialAdvisor` | Texto | No | Se aceptan pero no se usan. [UserSDSData.java · 19-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/data/UserSDSData.java#L19-L34) |
| `bulkLoad` | Booleano | No | Se acepta pero no se usa. [UserSDSData.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/data/UserSDSData.java#L31) |

El servicio no valida el contenido de ningún campo. Que falle el proceso quiere decir que no se llama a SDS y el error sale del listener (ver [Qué pasa si falla un mensaje](index.md#qué-pasa-si-falla-un-mensaje)).

**Entrada · lo que recibe**

```json
{
  "documentType": "CC",
  "documentNumber": "1000000001",
  "firstName": "Ana",
  "lastName": "Prueba",
  "email": "ana.prueba@example.com",
  "numberPhone": "3000000000",
  "username": "ana.prueba",
  "pass": "<contraseña cifrada con RSA, en Base64>",
  "userAgent": "Mozilla/5.0",
  "ipAddress": "0.0.0.0"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de un mensaje de la cola de registro de usuarios
  accDescr: Del listener a SDS, con la consulta del usuario y el registro o la asignación de contraseña
  autonumber
  participant Q as Cola de registro de usuarios
  participant L as Listener
  participant H as Handler
  participant T as Librería del token
  participant S as Servicio de dominio
  participant SDS as SDS
  Q->>L: Mensaje con los datos del usuario
  L->>H: UserSDSData
  H->>H: Cifra la contraseña
  H->>T: Pide el token
  T-->>H: Token
  H->>S: Cabeceras y dos bodies
  S->>SDS: GET consulta de usuario
  SDS-->>S: Respuesta
  alt Trae CustName
    S->>SDS: POST asignación de contraseña
  else StatusCode 117
    S->>SDS: POST registro de usuario
  end
  S-->>L: SdsProcessResult, que se descarta
```

**Paso a paso del diagrama**

1. Un mensaje de la cola de registro inicia el proceso. [UserSDSListener.java · 38-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L38-L40)
2. El listener pasa el mensaje al mismo handler que usa el endpoint. [UserSDSListener.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L41)
3. El handler toma la fecha de compensación y cifra la contraseña: la descifra con RSA y la vuelve a cifrar con el cifrado de ATH. Si el descifrado o el cifrado falla, el proceso termina con el error `"01"`. [UserSDSHandler.java · 28-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L28-L34), [ATHAESEncryptionLibrary.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/ATHAESEncryptionLibrary.java#L32-L45)
4. Al armar las cabeceras, pide el token a la librería. [RequestHeadersFactory.java · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L56)
5. La librería devuelve el token. Si falla, el proceso termina con el error `"01"`. Ficha en el diccionario de datos: [Tabla de datos volátiles](../arquitectura/datos.md#tabla-de-datos-volátiles). [TokenManagerUtil.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L30-L38)
6. El handler arma las cabeceras y los dos bodies, y llama al servicio de dominio. Si `documentType` llega nulo, el proceso falla aquí. [UserSDSHandler.java · 36-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L36-L40), [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73)
7. El servicio de dominio consulta al usuario en SDS. Si otra cabecera es nula, el proceso falla aquí. [UserSDSService.java · 35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L35), [UserSDSConsumerHttp.java · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L55-L56)
8. SDS responde. Si no hay una respuesta que se pueda leer, el proceso termina con el error `"01"`. [SdsHttpClientExecutor.java · 37-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L37-L61)
9. Si la respuesta trae `CustName`, asigna la contraseña. Si esa llamada falla sin respuesta, termina con el error `"06"`. [UserSDSService.java · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L37-L40)
10. Si trae `StatusCode` `"117"`, registra al usuario. Si esa llamada falla sin respuesta, termina con el error `"03"`. [UserSDSService.java · 43-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L43-L46)
11. El servicio de dominio devuelve el resultado, igual que al endpoint, y el listener lo descarta. [UserSDSService.java · 49-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L49-L50), [UserSDSListener.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L41)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al procesar un mensaje de registro
  A["Llega el mensaje"] --> B{"¿La contraseña, si llegó, se descifró y se cifró para SDS?"}
  B -->|No| E1["Termina con error, sin llamar a SDS"]
  B -->|Sí| C{"¿Se obtuvo el token?"}
  C -->|No| E2["Termina con error 01"]
  C -->|Sí| D{"¿documentType, documentNumber e ipAddress tienen valor?"}
  D -->|No| E3["Termina con error, sin llamar a SDS"]
  D -->|Sí| F["Consulta el usuario"]
  F --> G{"¿Hay una respuesta que se pueda leer?"}
  G -->|No| E4["Termina con error 01"]
  G -->|Sí| H{"¿Trae CustName?"}
  H -->|Sí| I["Asigna la contraseña"]
  I --> I2{"¿Hay una respuesta que se pueda leer?"}
  I2 -->|No| E5["Termina con error 06"]
  I2 -->|Sí| R1["Resultado UPDATE, se descarta"]
  H -->|No| J{"¿StatusCode es 117?"}
  J -->|No| R2["Resultado NONE, se descarta"]
  J -->|Sí| K["Registra el usuario"]
  K --> K2{"¿Hay una respuesta que se pueda leer?"}
  K2 -->|No| E6["Termina con error 03"]
  K2 -->|Sí| R3["Resultado REGISTER, se descarta"]
```

### Llamada a SDS, consulta de usuario

- **Método y URL:** `GET` al valor de `domain.consumers.host` con el de `domain.resource.uri.get-user` agregado como ruta, sin body ni parámetros. [UserSDSParameterStore.java · 38-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/parameter/UserSDSParameterStore.java#L38-L40), [UserSDSConsumerHttp.java · 34-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L34-L38), [UserSDSConsumerHttp.java · 69-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L69-L71)
- **Qué lee de la respuesta:** si trae `CustName` y, si no, `MsgRsHdr.Status.StatusCode`. [SdsResponseEvaluator.java · 60-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L60-L66)

Lo que recibe SDS, sin body:

| Cabecera | Origen |
|---|---|
| `X-IBM-Client-Id` | Configuración: `sds.ath.client-id` |
| `Authorization` | Generado: `<tipo> <token>` de la librería del token |
| `X-RqUID` | Generado: UUID nuevo |
| `X-Channel` | Fijo: `GOU` |
| `X-CompanyId` | Fijo: `0097` |
| `X-NextDt` | Generado: fecha de compensación, `yyyy-MM-dd'T'HH:mm:ss.SSS'Z'` con la hora local del servidor |
| `X-Language` | Fijo: `es_CO` |
| `X-Version` | Configuración: `sds.version` |
| `X-Name` | Fijo: `GOU` |
| `Content-Type` | Fijo: `application/json` |
| `X-GovIssueIdentType` | Mensaje: `documentType`, en mayúsculas |
| `X-IdentSerialNum` | Mensaje: `documentNumber` |
| `X-IPAddr` | Mensaje: `ipAddress` |
| `X-LegalName` | Fijo: `PasarelaAvalPay` |

[RequestHeadersFactory.java · 36-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L36-L43), [RequestHeadersFactory.java · 55-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L76), [CommonConstant.java · 51-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L51-L68)

No lleva `X-SessKey`. Las cabeceras se arman una sola vez, así que el registro y la asignación de contraseña llevan el mismo `X-RqUID` y la misma fecha de compensación. [UserSDSHandler.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L36), [CommonConstant.java · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L55)

### Llamada a SDS, registro de usuario

- **Método y URL:** `POST` a la misma URL de la consulta: `domain.consumers.host` + `domain.resource.uri.get-user`. [UserSDSConsumerHttp.java · 41-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L41-L45)
- **Qué lee de la respuesta:** `MsgRsHdr.Status.StatusCode` y `MsgRsHdr.Status.StatusDesc`. [SdsResponseEvaluator.java · 11-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L11-L22)

Lo que recibe SDS: las mismas cabeceras de la consulta, con los mismos valores.

| Cabecera | Origen |
|---|---|
| `X-IBM-Client-Id` | Configuración: `sds.ath.client-id` |
| `Authorization` | Generado: `<tipo> <token>` de la librería del token |
| `X-RqUID` | Generado: UUID nuevo |
| `X-Channel` | Fijo: `GOU` |
| `X-CompanyId` | Fijo: `0097` |
| `X-NextDt` | Generado: fecha de compensación, `yyyy-MM-dd'T'HH:mm:ss.SSS'Z'` con la hora local del servidor |
| `X-Language` | Fijo: `es_CO` |
| `X-Version` | Configuración: `sds.version` |
| `X-Name` | Fijo: `GOU` |
| `Content-Type` | Fijo: `application/json` |
| `X-GovIssueIdentType` | Mensaje: `documentType`, en mayúsculas |
| `X-IdentSerialNum` | Mensaje: `documentNumber` |
| `X-IPAddr` | Mensaje: `ipAddress` |
| `X-LegalName` | Fijo: `PasarelaAvalPay` |

[RequestHeadersFactory.java · 36-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L36-L43), [RequestHeadersFactory.java · 55-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L76), [CommonConstant.java · 51-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L51-L68)

**Estructura · lo que envía al servicio externo** para registrar:

```json
{
  "CustName": {
    "LegalName": "Ana Prueba"
  },
  "DeviceAdmin": {
    "Serial": "Mozilla/5.0",
    "Name": ""
  },
  "RefInfo": {
    "RefType": "CLAVE_UNIVERSAL",
    "RefId": "NO"
  },
  "SecretList": {
    "SecretId": "password",
    "Secret": "<contraseña cifrada para SDS>"
  }
}
```

`CustName.LegalName` une `firstName` y `lastName` con un espacio. `DeviceAdmin.Name` siempre va, vacío. `RefInfo` y `SecretId` son fijos. [BodySDSRequestFactory.java · 17-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L17-L39), [SdsDeviceAdmin.java · 21-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/request/sds/common/SdsDeviceAdmin.java#L21-L23), [CommonConstant.java · 28-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L28-L30)

### Llamada a SDS, asignación de contraseña

- **Método y URL:** `POST` al valor de `domain.consumers.host` con el de `domain.resource.uri.password-user` agregado como ruta. [UserSDSParameterStore.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/parameter/UserSDSParameterStore.java#L41-L43), [UserSDSConsumerHttp.java · 48-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L48-L52)
- **Qué lee de la respuesta:** `MsgRsHdr`, y de él `Status.StatusCode` y `Status.StatusDesc`. [SdsResponseEvaluator.java · 24-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L24-L38)

Lo que recibe SDS: las mismas cabeceras de la consulta, con los mismos valores.

| Cabecera | Origen |
|---|---|
| `X-IBM-Client-Id` | Configuración: `sds.ath.client-id` |
| `Authorization` | Generado: `<tipo> <token>` de la librería del token |
| `X-RqUID` | Generado: UUID nuevo |
| `X-Channel` | Fijo: `GOU` |
| `X-CompanyId` | Fijo: `0097` |
| `X-NextDt` | Generado: fecha de compensación, `yyyy-MM-dd'T'HH:mm:ss.SSS'Z'` con la hora local del servidor |
| `X-Language` | Fijo: `es_CO` |
| `X-Version` | Configuración: `sds.version` |
| `X-Name` | Fijo: `GOU` |
| `Content-Type` | Fijo: `application/json` |
| `X-GovIssueIdentType` | Mensaje: `documentType`, en mayúsculas |
| `X-IdentSerialNum` | Mensaje: `documentNumber` |
| `X-IPAddr` | Mensaje: `ipAddress` |
| `X-LegalName` | Fijo: `PasarelaAvalPay` |

[RequestHeadersFactory.java · 36-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L36-L43), [RequestHeadersFactory.java · 55-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L76), [CommonConstant.java · 51-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L51-L68)

**Estructura · lo que envía al servicio externo** para asignar la contraseña:

```json
{
  "SecretList": {
    "SecretId": "password",
    "Secret": "<contraseña cifrada para SDS>"
  },
  "Device": {
    "Serial": "Mozilla/5.0"
  }
}
```

[BodySDSRequestFactory.java · 41-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L41-L55)

Las tres llamadas usan el tiempo de espera de todas las llamadas a SDS (ver [Autenticar usuario](../api/autenticacion/autenticar.md#llamada-a-sds-autenticación)).

Deja en el log el mensaje recibido, con la contraseña cifrada con RSA, por `@InboundTrace`. También deja la URL, las cabeceras con el token, el body que envía y cada respuesta de SDS. [UserSDSListener.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L39), [UserSDSConsumerHttp.java · 73-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L73-L79), [SdsHttpClientExecutor.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L41)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Listener | Lee la cola de `aws.sqs.user-sds-queue`, con la concurrencia de `aws.sqs.concurrency`, y pasa el mensaje al handler | [UserSDSListener.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L27-L42) |
| Handler | El mismo del endpoint: cifra la contraseña, arma cabeceras y bodies y llama al servicio de dominio | [UserSDSHandler.java · 27-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserSDSHandler.java#L27-L41) |
| Servicio de dominio | Consulta, decide si registra o asigna la contraseña y evalúa el resultado | [UserSDSService.java · 30-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserSDSService.java#L30-L51) |
| Cliente externo | Hace las tres llamadas a SDS | [UserSDSConsumerHttp.java · 34-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserSDSConsumerHttp.java#L34-L79) |
| Activación | El listener solo existe si `micronaut.jms.sqs.enabled` está definida | [UserSDSListener.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/UserSDSListener.java#L29), [application.yml · 10-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L10-L12) |
