---
title: Suspender llave
summary: Envía al servicio de llaves la llave que se suspende, con un GET a la URL de consulta de identidad.
---
# Suspender llave

Envía al servicio de llaves la llave que se suspende. La llamada es un `GET` sin body a la URL de `key.identInquiry.configUrl`: no hay una propiedad propia para suspender.

`PUT /v1/key/suspensionKey`

## Entrada

No lleva cabeceras propias ni parámetros de ruta o de consulta.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `key` | Texto | Sí | La llave. Va en la cabecera `X-RefId` |
| `keyType` | Texto | Sí | Tipo de la llave, como `PHONE`. Va en la cabecera `X-RefType` |
| `ipAddress` | Texto | Sí | Dirección IP de quien hace la operación. Va en la cabecera `X-IPAddr` |
| `userAgent` | Texto | Sí | Navegador o cliente de quien hace la operación. Va en la cabecera `User-Agent` |

El servicio no valida el contenido de ningún campo. Los cuatro son obligatorios porque van en cabeceras: si falta uno, la llamada falla con `Internal Consumer Error`. [SuspensionKeyRequestDto.java · 13-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/dto/SuspensionKeyRequestDto.java#L13-L16)

**Entrada · lo que recibe**

```json
{
  "key": "3001234567",
  "keyType": "PHONE",
  "ipAddress": "0.0.0.0",
  "userAgent": "Mozilla/5.0"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api) y de [Respuesta de los servicios de llaves](../index.md#respuesta-de-los-servicios-de-llaves).

### Respuestas

| HTTP | Cuerpo | Cuándo ocurre |
|---|---|---|
| 200 | La respuesta del servicio de llaves | Respondió con éxito y un cuerpo JSON. Pasan solo los campos que conoce `GeneralKeyResponse` |
| 200 | `X-RqUID` `ERROR`, `MsgDescription` `Service returned error: <código>` | El servicio de llaves respondió con un código de error (400 o mayor) |
| 200 | `X-RqUID` `ERROR`, `MsgDescription` `Connection Timeout` | Se agotó el tiempo de lectura de la llamada |
| 200 | `X-RqUID` `ERROR`, `MsgDescription` `Error parsing response` | La respuesta no se pudo leer como JSON |
| 200 | `X-RqUID` `ERROR`, `MsgDescription` `Internal Consumer Error` | Faltaba `key`, `keyType`, `ipAddress` o `userAgent`, que van en cabeceras; o se agotó el tiempo de conexión, o la respuesta llegó sin cuerpo |
| 400 | — | La petición llegó sin body |

Cómo leer el resultado: Key Management no interpreta la respuesta del servicio de llaves ni guarda nada. Una respuesta sin `X-RqUID` `ERROR` es la del servicio de llaves.

### Ejemplos

**Salida · lo que responde** cuando el servicio de llaves contesta. Valores ficticios: qué campos llena depende de ese servicio.

```json
{
  "X-RqUID": "1768471800000",
  "KeyID": "3001234567",
  "KeyType": "PHONE",
  "xrqUID": "1768471800000"
}
```

**Salida · lo que responde** cuando la llamada falla:

```json
{
  "MessageInformation": {
    "MsgDescription": "Connection Timeout"
  },
  "X-RqUID": "ERROR",
  "xrqUID": "ERROR"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Suspender llave
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant L as Servicio de llaves
  C->>S: PUT /suspensionKey con la llave
  S->>L: GET con las cabeceras de la llave
  alt Respuesta JSON
    L-->>S: Cuerpo de la respuesta
    S-->>C: HTTP 200 con esa respuesta
  else Error, tiempo agotado o cabecera sin valor
    S-->>C: HTTP 200 con X-RqUID ERROR
  end
```

**Paso a paso del diagrama**

1. El cliente envía la llave; el controlador pasa el body al handler. [KeyController.java · 70-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L70-L74)
2. El handler arma las cabeceras de la llave. [SuspensionKeyHandler.java · 17-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/SuspensionKeyHandler.java#L17-L22), [KeyRequestHeadersFactory.java · 61-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L61-L64), [KeyRequestHeadersFactory.java · 66-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L66-L72), [KeyRequestHeadersFactory.java · 74-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L74-L87)
3. El servicio de dominio las pasa al cliente HTTP, que hace un `GET` a `key.identInquiry.configUrl`, sin body. [SuspensionKeyService.java · 15-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/SuspensionKeyService.java#L15-L18), [SuspensionKeyConsumerHttp.java · 22-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuspensionKeyConsumerHttp.java#L22-L31)
4. Si el servicio de llaves responde JSON, lo devuelve con HTTP 200. [KeyServiceHttpSupport.java · 57-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L57-L64)
5. Si la llamada falla, devuelve HTTP 200 con `X-RqUID` `ERROR` y el motivo. [KeyServiceHttpSupport.java · 66-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L66-L98)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de suspender llave
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| H{"¿Las cuatro cabeceras tienen valor?"}
  H -->|No| RICE["X-RqUID ERROR, Internal Consumer Error"]
  H -->|Sí| I["GET al servicio de llaves"]
  I --> J{"¿Cómo terminó la llamada?"}
  J -->|"Código 400 o mayor"| RSE["X-RqUID ERROR, Service returned error"]
  J -->|"Tiempo de lectura agotado"| RTO["X-RqUID ERROR, Connection Timeout"]
  J -->|"Respuesta que no es JSON"| RJS["X-RqUID ERROR, Error parsing response"]
  J -->|"Otro fallo"| RICE2["X-RqUID ERROR, Internal Consumer Error"]
  J -->|"Respuesta JSON"| ROK["HTTP 200 con la respuesta del servicio de llaves"]
```

### Llamada al servicio de llaves

- **Método y URL:** `GET` a la URL de la propiedad `key.identInquiry.configUrl`, sin ruta ni parámetros agregados. [KeyParameters.java · 13-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L13-L14), [SuspensionKeyConsumerHttp.java · 22-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuspensionKeyConsumerHttp.java#L22-L31)
- **Qué lee de la respuesta:** el cuerpo completo, como `GeneralKeyResponse`; si falla, arma la respuesta de error de [Respuesta de los servicios de llaves](../index.md#respuesta-de-los-servicios-de-llaves). [KeyServiceHttpSupport.java · 45-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L45-L98)
- **Tiempo de espera:** los segundos de `key.integration.timeout.seconds` o, si no está configurada o no es válida, 29. [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L20-L46)

Lo que recibe el servicio de llaves:

| Cabecera | Origen |
|---|---|
| `X-RqUID` | Generado: milisegundos desde 1970 en el momento de la llamada |
| `X-ClientDt` | Generado: fecha y hora actuales, `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `User-Agent` | Body: `userAgent` |
| `X-IPAddr` | Body: `ipAddress` |
| `X-API-Key` | Configuración: `key.apikeycore` |
| `Content-Type` | Fijo: `application/json` |
| `X-Apigw-Api-Id` | Configuración: `key.apigw-api-id` |
| `X-RefType` | Body: `keyType` |
| `X-RefId` | Body: `key` |

[KeyRequestHeadersFactory.java · 61-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L61-L64), [KeyRequestHeadersFactory.java · 66-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L66-L72), [KeyRequestHeadersFactory.java · 74-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L74-L87)

No lleva body: el `GET` se envía solo con las cabeceras. El uso de esta propiedad está en [Inconsistencias](../../configuracion/inconsistencias.md).

Deja en el log las cabeceras que envía, con la `X-API-Key`, el body y la respuesta. [KeyServiceHttpSupport.java · 53-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L53-L62)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe la petición y pasa el body al handler | [KeyController.java · 70-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L70-L74) |
| Handler | Arma las cabeceras y delega la llamada | [SuspensionKeyHandler.java · 17-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/SuspensionKeyHandler.java#L17-L22) |
| Armado de cabeceras | Construye las cabeceras de la llave | [KeyRequestHeadersFactory.java · 61-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L61-L64), [KeyRequestHeadersFactory.java · 66-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L66-L72), [KeyRequestHeadersFactory.java · 74-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/KeyRequestHeadersFactory.java#L74-L87) |
| Servicio de dominio | Pasa las cabeceras al cliente por su puerto | [SuspensionKeyService.java · 15-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/service/SuspensionKeyService.java#L15-L18) |
| Cliente externo | Implementa el puerto con `GET` a `key.identInquiry.configUrl` | [SuspensionKeyConsumerHttp.java · 22-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuspensionKeyConsumerHttp.java#L22-L31) |
| Soporte HTTP | Hace la llamada, la deja en el log y convierte los fallos en `X-RqUID` `ERROR` | [KeyServiceHttpSupport.java · 45-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L45-L98) |
| Tiempo de espera | Fija cuánto espera el cliente HTTP para conectar y para leer | [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L20-L46), [MicronautHttpClientTimeoutListener.java · 22-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/httpclient/MicronautHttpClientTimeoutListener.java#L22-L27) |
| Servicio de llaves | Servicio externo. Su URL sale de `key.identInquiry.configUrl` | [KeyParameters.java · 13-14](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/parameter/KeyParameters.java#L13-L14) |
