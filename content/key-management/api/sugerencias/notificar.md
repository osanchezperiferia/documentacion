---
title: Notificar llave
summary: Avisa al banco del comercio la llave elegida y guarda si el aviso funcionó.
---
# Notificar llave

Avisa al banco del comercio la llave elegida (`pswd`) y su estado. Después guarda el resultado en la tabla de notificaciones, para poder [consultar las que fallaron](consultar-notificaciones-fallidas.md).

`POST /v1/key/notificationKey`

## Entrada

No lleva cabeceras propias ni parámetros de ruta o de consulta.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `bankId` | Texto | Sí | Código del banco: `0001`, `0002`, `0023`, `0052` o `0097`. Elige la estrategia del banco; con otro valor, la petición falla con HTTP 500 |
| `tokenId` | Texto | Depende | Token de sesión del comercio, usado como `idToken` para consultar la cuenta. Sin él, `0001`, `0002` y `0023` fallan con HTTP 500 |
| `pswd` | Texto | No | La llave que se notifica. Va en `PswdInfo.Pswd` y se guarda en la tabla |
| `pswdStatus` | Texto | No | Estado de la llave. `0001` y `0052` lo traducen: `201` es `ACTIVA` y cualquier otro valor, `INACTIVA`. `0002` y `0023` lo envían tal cual. Se guarda sin traducir |
| `documentType` | Texto | No | Tipo de documento, como `CC`. Va en cabeceras y forma, con `documentNumber`, la clave de la tabla |
| `documentNumber` | Texto | No | Número de documento. Va en cabeceras y forma la clave de la tabla |
| `ipAddress` | Texto | No | Dirección IP de quien notifica. Va en `X-IPAddr` |
| `firstName` | Texto | No | Nombre. Lo usan `0001` y `0002`, en `PersonInfo` |
| `lastName` | Texto | No | Apellido. Lo usan `0001` y `0002`, en `PersonInfo` |

El servicio no valida el contenido de ningún campo. [NotificationKeyRequestDto.java · 13-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/dto/NotificationKeyRequestDto.java#L13-L21)

**Entrada · lo que recibe**

```json
{
  "bankId": "0001",
  "documentType": "CC",
  "documentNumber": "1000000001",
  "ipAddress": "0.0.0.0",
  "tokenId": "<idToken del comercio>",
  "firstName": "Ana",
  "lastName": "Prueba",
  "pswd": "3001234567",
  "pswdStatus": "201"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | `"200"` | El banco respondió 204, o 2xx sin `MsgRsHdr.Status.StatusCode`. Se guarda con `notified` `true` |
| 200 | El `StatusCode` del banco | La respuesta trae `MsgRsHdr.Status.StatusCode` con valor; `errorMessage` lleva `StatusDesc`. Se guarda con `notified` `false` |
| 200 | `httpCode` del cuerpo, o el código HTTP | El banco respondió 206 o un código fuera de 2xx con un cuerpo que no es su formato. `errorMessage`: `httpMessage` o `Service returned error: <código>`. Se guarda con `false` |
| 200 | `"ERROR"` | El banco respondió 2xx con un cuerpo que no es JSON (`Error parsing request/response`), hubo un fallo de red o tiempo agotado (el mensaje del error), u otro fallo (`Internal Consumer Error`). Se guarda con `false` |
| 400 | — | La petición llegó sin body |
| 500 | — | `bankId` no es uno de los cinco bancos |
| 500 | — | `tokenId` llegó y falló la consulta de la cuenta de pago |
| 500 | — | El banco es `0001`, `0002` o `0023` y no llegó `tokenId` |
| 500 | — | Falló la creación del cliente Apache |
| 500 | — | Falló el guardado en la tabla. El banco ya recibió el aviso |

Cómo leer el resultado: el aviso funcionó solo si `code` es `"200"`. Cualquier otro valor queda guardado como notificación fallida.

### Ejemplos

**Salida · lo que responde** cuando el aviso funciona:

```json
{
  "code": "200"
}
```

**Salida · lo que responde** cuando el banco rechaza el aviso. Valores ficticios:

```json
{
  "code": "400",
  "errorMessage": "Service returned error: 400"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Notificación de la llave al banco
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant P as Servicio de cuentas de pago
  participant A as Autorización del banco
  participant B as Servicio del banco
  participant T as Tabla de notificaciones
  C->>S: POST /notificationKey con la llave y el banco
  alt bankId desconocido
    S-->>C: HTTP 500
  else Banco conocido
    opt Llega tokenId
      S->>P: GET con tokenId como idToken
      P-->>S: Token con la cuenta
    end
    S->>A: POST con el client_id y el client_secret del banco
    A-->>S: Token de acceso, o el texto del error
    S->>B: PUT con las cabeceras y el body del banco
    B-->>S: Respuesta
    alt Sin error
      S->>T: Guarda con notified true
      S-->>C: HTTP 200, code 200
    else Con error
      S->>T: Guarda con notified false
      S-->>C: HTTP 200, code del error
    end
  end
```

**Paso a paso del diagrama**

1. El cliente envía el body; el controlador lo pasa al handler. [SuggestionController.java · 30-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L30-L34)
2. El handler elige la estrategia del banco por `bankId`; si no existe, responde HTTP 500. [BankSuggestionStrategyResolver.java · 19-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/BankSuggestionStrategyResolver.java#L19-L22)
3. Si `tokenId` no está en blanco, consulta la cuenta de pago con él. [NotificationKeyHandler.java · 64-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/NotificationKeyHandler.java#L64-L69)
4. El servicio de cuentas de pago responde un token, y el servicio de dominio lee de él la cuenta. [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L42)
5. Arma las cabeceras comunes; al pedir `Authorization`, la estrategia llama al servicio de autorización del banco. [NotificationRequestHeadersFactory.java · 17-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/NotificationRequestHeadersFactory.java#L17-L35), [AuthTokenConsumerHttp.java · 37-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L37-L51)
6. El banco responde el token de acceso. Si la llamada falla, el cliente devuelve el texto del error, que viaja igual en `Authorization`. [AuthTokenConsumerHttp.java · 51-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L51-L80)
7. La estrategia agrega sus cabeceras y arma el body; los bancos que envían la cuenta fallan con HTTP 500 si no la hay. El cliente Apache hace un `PUT` a la URL del banco. [NotificationRequestHeadersFactory.java · 32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/NotificationRequestHeadersFactory.java#L32), [NotificationKeyHandler.java · 35-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/NotificationKeyHandler.java#L35-L48), [NotificationKeyConsumerHttp.java · 45-57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/NotificationKeyConsumerHttp.java#L45-L57)
8. El banco responde y el cliente traduce la respuesta. El servicio de dominio deja `errorCode` y `errorMessage` si hay `StatusCode`. [NotificationKeyConsumerHttp.java · 57-107](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/NotificationKeyConsumerHttp.java#L57-L107), [NotificationKeyService.java · 18-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/NotificationKeyService.java#L18-L44)
9. Si no hay error, el handler guarda la notificación con `notified` en `true`. [NotificationKeyHandler.java · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/NotificationKeyHandler.java#L58), [SaveNotificationDynamoRepository.java · 33-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L33-L52)
10. Responde HTTP 200 con `code` `200`. [NotificationKeyHandler.java · 59-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/NotificationKeyHandler.java#L59-L61)
11. Si hay error, guarda la notificación con `notified` en `false`. [NotificationKeyHandler.java · 51-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/NotificationKeyHandler.java#L51-L52), [SaveNotificationDynamoRepository.java · 33-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L33-L52)
12. Responde HTTP 200 con el código del error en `code` y su mensaje en `errorMessage`. [NotificationKeyHandler.java · 53-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/NotificationKeyHandler.java#L53-L56)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al notificar una llave
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿bankId es uno de los cinco bancos?"}
  C -->|No| R500B["HTTP 500"]
  C -->|Sí| D{"¿Llega tokenId?"}
  D -->|Sí| E["Consulta la cuenta de pago"]
  E --> E2{"¿Se leyó la cuenta?"}
  E2 -->|No| R500A["HTTP 500"]
  E2 -->|Sí| F["Pide el token al banco"]
  D -->|No| F
  F --> G{"¿El body necesita la cuenta y no la hay?"}
  G -->|Sí| R500C["HTTP 500"]
  G -->|No| H["PUT al servicio del banco"]
  H --> I{"¿Cómo terminó la llamada?"}
  I -->|"204"| OK["Sin error"]
  I -->|"206 o fuera de 2xx"| P{"¿El cuerpo trae su formato?"}
  P -->|Sí| ERR["Error con StatusCode del banco"]
  P -->|No| ERR2["Error con httpCode o el código HTTP"]
  I -->|"2xx que no es JSON, fallo de red u otro fallo"| ERR3["Error con code ERROR"]
  I -->|"2xx con JSON"| Q{"¿Trae StatusCode?"}
  Q -->|Sí| ERR
  Q -->|No| OK
  OK --> S1["Guarda notified true"]
  ERR --> S2["Guarda notified false"]
  ERR2 --> S2
  ERR3 --> S2
  S1 --> W{"¿Se guardó?"}
  S2 --> W
  W -->|No| R500D["HTTP 500"]
  W -->|Sí| R200["HTTP 200 con code"]
```

### Llamada al servicio de cuentas de pago

Solo se hace si `tokenId` llega con valor. La usan `0001`, `0002` y `0023`.

- **Método y URL:** `GET` a la URL de la propiedad `api.account.configUrl`, con el parámetro `?product=QR` agregado. [AccountParameters.java · 11-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/AccountParameters.java#L11-L12), [PaymentAccountConsumerHttp.java · 70-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L70-L79)
- **Qué lee de la respuesta:** `data.token`, un JWT que decodifica con `JwtManger` de la librería `dale-pasarela-commons` y la clave de `jwt.key.sha512`. Del contenido toma `accountNumber` y `accountType`. [PaymentAccountService.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/PaymentAccountService.java#L27-L42), [PaymentAccountModel.java · 13-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/response/account/PaymentAccountModel.java#L13-L18)
- **Body:** no lleva.
- **Errores:** cualquier fallo de la llamada o del token termina en HTTP 500. [PaymentAccountConsumerHttp.java · 51-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/portal/PaymentAccountConsumerHttp.java#L51-L67)

Lo que recibe el servicio de cuentas de pago:

| Cabecera | Origen |
|---|---|
| `Application` | Fijo: `MF_PASARELA_PBG` |
| `idToken` | Body: `tokenId` |

[AccountRequestHeadersFactory.java · 15-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/AccountRequestHeadersFactory.java#L15-L23)

### Llamada al servicio de autorización del banco

Se hace en cada petición, antes de la llamada al banco: el token no se guarda entre peticiones.

- **Método y URL:** `POST` a la URL de la propiedad `key.authorization.endpoint-<banco>` del banco elegido (`bbog`, `bpop`, `bocc`, `bavv` o `dale`). [KeyParameters.java · 61-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L61-L74), [AuthTokenConsumerHttp.java · 38-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L38-L64)
- **Qué lee de la respuesta:** `token_type` y `access_token`, y arma `Authorization` como `token_type access_token`. [TokenResponse.java · 15-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/response/token/TokenResponse.java#L15-L25)
- **Cliente:** Apache HttpClient con el certificado de `gou.jks`, TLSv1.3, sin verificar el nombre del servidor y confiando en cualquier certificado. Ver [Inconsistencias](../../configuracion/inconsistencias.md). [HttpClientKeyConfiguration.java · 106-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/HttpClientKeyConfiguration.java#L106-L164)

Lo que recibe el servicio de autorización:

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/x-www-form-urlencoded` |
| `Accept` | Fijo: `application/json` |

**Estructura · lo que envía al servicio externo**

```text
grant_type=client_credentials&client_id=<key.client.id-banco>&client_secret=<key.client.secret-banco>&scope=scope_1
```

Las propiedades del banco usan sufijos cortos: `avv`, `bog`, `pop`, `occ` y `dale`. [KeyParameters.java · 85-113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L85-L113)

Si el servicio de autorización falla, el texto que devuelve no es un token, pero igual se envía como `Authorization` al banco. [AuthTokenConsumerHttp.java · 57-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L57-L80)

| Resultado | Valor de `Authorization` |
|---|---|
| Respuesta 2xx con JSON | `token_type access_token` |
| Código fuera de 2xx | El cuerpo de la respuesta, tal cual |
| Tiempo agotado o fallo de red | `Internal Consumer Error` |
| Respuesta 2xx que no es JSON | `Error parsing response` |

Deja en el log la URL, el código y el cuerpo de la respuesta, con el token. [AuthTokenConsumerHttp.java · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L55)

### Llamada al servicio del banco

- **Método y URL:** `PUT` a la misma URL de las sugerencias, `key.suggestion.<banco>.url`, sin ruta ni parámetros agregados. [KeyParameters.java · 46-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L46-L59), [NotificationKeyConsumerHttp.java · 120-127](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/NotificationKeyConsumerHttp.java#L120-L127)
- **Qué lee de la respuesta:** con 204, nada. Con otro código, `MsgRsHdr.Status.StatusCode` y `StatusDesc`; si no puede, `httpCode` y `httpMessage`. [NotificationKeyConsumerHttp.java · 57-107](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/NotificationKeyConsumerHttp.java#L57-L107)
- **Tiempo de espera:** el de `key.integration.timeout.seconds` o 29 segundos. [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L20-L46)

Las cabeceras comunes son las mismas de [Consultar sugerencias](consultar.md#llamada-al-servicio-de-sugerencias-del-banco). [NotificationRequestHeadersFactory.java · 17-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/NotificationRequestHeadersFactory.java#L17-L35)

Lo que cambia por banco:

| Banco | Cabeceras que agrega o cambia | Body | Evidencia |
|---|---|---|---|
| `0001` | `X-Name`: `SPI` | `PswdInfo` con el estado traducido, `PersonInfo` y `DepAcctId` con la cuenta | [BbogStrategy.java · 68-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BbogStrategy.java#L68-L85) |
| `0002` | `X-Name`: `ADL` | `PswdInfo` con el estado sin traducir y `PswdFavorite` `N`, `PersonInfo` y `DepAcctId` con la cuenta y `BankInfo.BankId` | [BpopStrategy.java · 75-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BpopStrategy.java#L75-L102) |
| `0023` | `X-CustIdentNum` y `X-CustIdentType` del body | `PswdInfo` con el estado sin traducir, `DepAcctId` con el tipo traducido y `BankAcctStatus` con `REGISTRADO` y la fecha actual más `Z` | [BoccStrategy.java · 94-116](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BoccStrategy.java#L94-L116) |
| `0052` | `X-NextDt`: fecha actual; `X-CustLoginId`: `documentNumber` | Solo `PswdInfo` con el estado traducido | [BavvStrategy.java · 77-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/BavvStrategy.java#L77-L87) |
| `0097` | Ninguna | El texto `null`: su estrategia no arma body | [DaleStrategy.java · 67-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/impl/DaleStrategy.java#L67-L73) |

`PswdInfo` lleva `PswdType` `4` y `Pswd` con la llave. [AbstractBankSuggestionStrategy.java · 28-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/AbstractBankSuggestionStrategy.java#L28-L34)

**Estructura · lo que envía al servicio externo** para el banco `0001`:

```json
{
  "PswdInfo": {
    "PswdType": "4",
    "Pswd": "3001234567",
    "PswdStatus": "ACTIVA"
  },
  "DepAcctId": {
    "AcctType": "CAHO",
    "AcctId": "123456789"
  },
  "PersonInfo": {
    "PersonType": "PN",
    "PersonName": {
      "FirstName": "Ana",
      "LastName": "Prueba"
    }
  }
}
```

Deja en el log la URL, las cabeceras con `Authorization`, el body con la llave y la respuesta. [NotificationKeyConsumerHttp.java · 53-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/NotificationKeyConsumerHttp.java#L53-L66)

### Escritura en la tabla de notificaciones

Ficha en el diccionario de datos: [Tabla de notificaciones](../../arquitectura/datos.md#tabla-de-notificaciones).

Guarda una fila por persona, con `putItem`. La clave es solo `userName`, así que cada notificación reemplaza la anterior de la misma persona. [SaveNotificationDynamoRepository.java · 33-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L33-L52), [SaveKeyResponseEntity.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyResponseEntity.java#L24-L27)

| Atributo | Valor |
|---|---|
| `userName` | `documentType` y `documentNumber` pegados, como `CC1000000001` |
| `pswd` | Body: `pswd` |
| `pswdStatus` | Body: `pswdStatus`, sin traducir |
| `notified` | `true` si el aviso funcionó; `false` si no |
| `date` | Fecha y hora del guardado, `yyyy-MM-dd'T'HH:mm:ss.SSS` |

La tabla es la de `key.notif.table-name`. Ver [Dónde se guarda](index.md#dónde-se-guarda). [KeyParameters.java · 40-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L40-L41)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /notificationKey` y pasa el body al handler | [SuggestionController.java · 30-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/SuggestionController.java#L30-L34) |
| Handler | Elige la estrategia, consulta la cuenta, delega la llamada y guarda el resultado | [NotificationKeyHandler.java · 35-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/NotificationKeyHandler.java#L35-L69) |
| Selector de estrategia | Relaciona cada código de banco con su estrategia | [BankSuggestionStrategyResolver.java · 14-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/strategy/BankSuggestionStrategyResolver.java#L14-L22) |
| Armado de cabeceras | Construye las cabeceras comunes y llama a la estrategia | [NotificationRequestHeadersFactory.java · 17-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/NotificationRequestHeadersFactory.java#L17-L35) |
| Cliente de autorización | Pide el token de acceso al banco | [AuthTokenConsumerHttp.java · 38-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/AuthTokenConsumerHttp.java#L38-L81) |
| Servicio de dominio | Llama al cliente por su puerto y deja el error si lo hay | [NotificationKeyService.java · 18-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/NotificationKeyService.java#L18-L44) |
| Cliente externo | Hace el `PUT` con Apache HttpClient y traduce cada resultado | [NotificationKeyConsumerHttp.java · 45-127](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/NotificationKeyConsumerHttp.java#L45-L127) |
| Repositorio | Guarda el resultado con `putItem`; si falla, lanza el error que termina en HTTP 500 | [SaveNotificationDynamoRepository.java · 33-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveNotificationDynamoRepository.java#L33-L52) |
| Tabla de notificaciones | Una fila por persona con el último aviso | [SaveKeyResponseEntity.java · 15-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/table/SaveKeyResponseEntity.java#L15-L33) |
| Servicio del banco | Servicio externo de cada banco. Su URL sale de `key.suggestion.<banco>.url` | [KeyParameters.java · 46-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L46-L59) |
