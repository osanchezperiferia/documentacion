---
title: Validar llaves
summary: Pide al servicio de llaves el MerchantID de un comercio y trata de guardarlo en su inscripción del QR.
---
# Validar llaves

Pide a un servicio externo de llaves el `MerchantID` de un comercio y trata de guardarlo en una fila de su inscripción del QR. Responde un texto que dice si obtuvo la llave.

`POST /v1/qr/validate-keys`

## Entrada

No lee cabeceras propias. Los datos llegan en el body, y casi todos solo se reenvían como cabeceras al servicio de llaves.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `identificationNumber` | Texto | No | Número de documento. Se envía como `DocumentNumber` |
| `documentType` | Texto | No | Tipo de documento. Se envía como `DocumentType` |
| `commerceId` | Texto | No | Comercio. No se envía: solo sirve para buscar su fila de inscripción |
| `ipAddress` | Texto | No | IP del cliente. Se envía como `Client-IP` |
| `rqId` | Texto | No | Identificador de la petición. Se envía como `X-RqUID` |
| `userAgent` | Texto | No | Navegador o cliente. Se envía como `User-Agent` |
| `email` | Texto | No | Correo. Se envía como `Email` |

El código no valida ningún campo. [ValidateKeyRequestDto.java · 14-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/request/ValidateKeyRequestDto.java#L14-L22)

**Entrada · lo que recibe**

```
POST /v1/qr/validate-keys
Content-Type: application/json

{
  "identificationNumber": "1000000001",
  "documentType": "CC",
  "commerceId": "MER-001",
  "ipAddress": "10.0.0.1",
  "rqId": "7b1e4c2a-0000-4000-8000-000000000001",
  "userAgent": "Mozilla/5.0",
  "email": "prueba@example.com"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). La respuesta no tiene `statusCode`: el resultado va en el texto de `statusKey`.

### Respuestas

| HTTP | `statusKey` | Cuándo ocurre |
|---|---|---|
| 200 | `Key generated in core and saved correctly` | El servicio de llaves devolvió un `MerchantID` con valor. Responde lo mismo aunque no haya encontrado fila donde guardarlo (ver el aviso siguiente) |
| 200 | `Failure to consume keys in Core` | El servicio de llaves no devolvió `MerchantID`, o la llamada falló: error HTTP, respuesta que no es JSON, tiempo agotado o cualquier otro fallo |
| 500 | — | Falló la consulta o la escritura en la tabla de inscripciones |

### Ejemplos

**Salida · lo que responde** cuando obtuvo la llave:

```json
{
  "statusKey": "Key generated in core and saved correctly"
}
```

**Salida · lo que responde** cuando no la obtuvo:

```json
{
  "statusKey": "Failure to consume keys in Core"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Validación de llaves de un comercio
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant K as Servicio de llaves
  participant D as Tabla de inscripciones
  C->>S: POST con el body
  S->>K: GET con las cabeceras armadas del body
  K-->>S: Respuesta con MerchantID, o falla
  alt Sin MerchantID o con fallo
    S-->>C: HTTP 200, Failure to consume keys in Core
  else Con MerchantID
    S->>D: Busca filas del comercio con statusCode 04 y sin description
    D-->>S: Filas encontradas, o ninguna
    opt Encontró alguna
      S->>D: Guarda el MerchantID en description de la primera
    end
    S-->>C: HTTP 200, Key generated in core and saved correctly
  end
```

**Paso a paso del diagrama**

1. El cliente envía el body; el controlador se lo pasa al handler. [RegisterQrController.java · 66-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrController.java#L66-L70)
2. Arma las cabeceras con los datos del body y la configuración, y llama al servicio de llaves con un `GET` sin body. [StatusKeysHandler.java · 26-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/StatusKeysHandler.java#L26-L28), [RequestKeysConsumerHttp.java · 53-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L53-L58)
3. Lee la respuesta como JSON. Si la llamada falla por cualquier motivo, el cliente HTTP no lanza error: devuelve una respuesta sin `MerchantID`. [RequestKeysConsumerHttp.java · 36-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L36-L51), [RequestKeysConsumerHttp.java · 71-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L71-L79)
4. Sin `MerchantID`, o con uno vacío, responde `Failure to consume keys in Core`. [StatusKeysHandler.java · 29-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/StatusKeysHandler.java#L29-L31)
5. Con `MerchantID`, busca en `registry-index` las filas del `commerceId` con `statusCode` `"04"` y sin `description`. [QrTraceRegisterRepositoryDynamodb.java · 51-66](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrTraceRegisterRepositoryDynamodb.java#L51-L66) Ficha en el diccionario de datos: [Tabla de inscripciones](../../arquitectura/datos.md#tabla-de-inscripciones).
6. Se queda con la primera fila que cumpla, si hay alguna. [QrTraceRegisterRepositoryDynamodb.java · 67-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrTraceRegisterRepositoryDynamodb.java#L67-L70)
7. Si la encontró, le pone el `MerchantID` en `description` y la reescribe. [QrTraceRegisterRepositoryDynamodb.java · 72-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrTraceRegisterRepositoryDynamodb.java#L72-L75)
8. Haya guardado o no, responde `Key generated in core and saved correctly`. [StatusKeysHandler.java · 35-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/StatusKeysHandler.java#L35-L36)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al validar las llaves de un comercio
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C["Llama al servicio de llaves"]
  C --> D{"¿Devolvió un MerchantID con valor?"}
  D -->|"No, o la llamada falló"| RF["HTTP 200, Failure to consume keys in Core"]
  D -->|Sí| E["Busca la fila del comercio con statusCode 04 y sin description"]
  E --> F{"¿Falló la consulta?"}
  F -->|Sí| E500A["HTTP 500"]
  F -->|No| G{"¿Encontró alguna fila?"}
  G -->|No| ROKNO["HTTP 200, saved correctly, sin guardar nada"]
  G -->|Sí| H["Guarda el MerchantID en description"]
  H --> I{"¿Se guardó?"}
  I -->|No| E500B["HTTP 500"]
  I -->|Sí| ROK["HTTP 200, saved correctly"]
```

### Llamada al servicio de llaves

- **Método y URL:** `GET` a la URL de la propiedad `qr.consumer.key.api`, sin ruta ni parámetros agregados y sin body. [QrRielesParamStore.java · 17-18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L17-L18), [RequestKeysConsumerHttp.java · 53-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L53-L58)

Lo que recibe el servicio de llaves:

| Cabecera | Origen |
|---|---|
| `Date` | Generado: fecha actual, `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `X-RqUID` | Body: `rqId` |
| `Client-IP` | Body: `ipAddress` |
| `User-Agent` | Body: `userAgent` |
| `DocumentNumber` | Body: `identificationNumber` |
| `DocumentType` | Body: `documentType` |
| `Email` | Body: `email` |
| `X-API-Key` | Configuración: `qr.apikeycore` |
| `X-Apigw-Api-Id` | Configuración: `qr.generation.requestHeaders.apigw-api-id` |

[RequestKeysHeadersFactory.java · 20-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RequestKeysHeadersFactory.java#L20-L37)

De su respuesta, el servicio solo usa `MerchantID`. El modelo también lee `MessageInformation`, `X-Request-ID` y `Status`, pero ninguno cambia el resultado. [RequestKeysResponseDto.java · 16-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/validatekeys/RequestKeysResponseDto.java#L16-L28)

Deja en el log las cabeceras que envía al servicio de llaves, con la `X-API-Key`, y su respuesta. [RequestKeysConsumerHttp.java · 37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L37), [RequestKeysConsumerHttp.java · 67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L67)

### Qué fila actualiza

Con el `MerchantID` en la mano, busca en `registry-index` las filas del comercio cuyo atributo `statusCode` sea `"04"` y que no tengan `description` o la tengan vacía. Si encuentra alguna, guarda el `MerchantID` en `description` de la primera; si no, no guarda nada y responde igual. [QrTraceRegisterRepositoryDynamodb.java · 47-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrTraceRegisterRepositoryDynamodb.java#L47-L76)

El `"04"` es la constante del código de estado *QR registrado*, pero se compara con el atributo `statusCode`, no con `status`. Este servicio nunca escribe `"04"` en `statusCode`: lo deja vacío o, en el paso `05`, pone un código HTTP. Por eso, con las filas que escribe QR Management, la búsqueda no encuentra nada y el `MerchantID` no se guarda. [CommonConstant.java · 178](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L178), [RegisterQrHandler.java · 174-181](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L174-L181), [CommonConstant.java · 232-233](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L232-L233)

Ningún camino del código escribe `"04"` en `statusCode`: la inscripción lo deja vacío salvo en el `05`, donde pone un código HTTP de tres dígitos; el QR físico lo deja vacío, y esta misma actualización solo cambia `description`. Por eso este endpoint nunca guarda el `MerchantID`, aunque responda que sí. [QrTraceRegisterService.java · 31-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceRegisterService.java#L31-L46), [RegisterQrHandler.java · 174-181](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrHandler.java#L174-L181), [RegisterQrPhysicalHandler.java · 141-145](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L141-L145), [QrTraceRegisterRepositoryDynamodb.java · 72-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrTraceRegisterRepositoryDynamodb.java#L72-L74)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST` y pasa el body al handler. Lleva `@InboundTrace` con la etiqueta `/qr/validate-keys`, sin parámetros para el log | [RegisterQrController.java · 66-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrController.java#L66-L70) |
| Handler | Arma las cabeceras, llama al servicio de llaves, decide la respuesta y pide guardar la llave | [StatusKeysHandler.java · 23-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/StatusKeysHandler.java#L23-L38) |
| Factory de cabeceras | Arma las cabeceras para el servicio de llaves | [RequestKeysHeadersFactory.java · 20-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RequestKeysHeadersFactory.java#L20-L37) |
| Puerto | Interfaz para pedir las llaves | [RequestKeysConsumer.java · 6-8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/port/consumer/RequestKeysConsumer.java#L6-L8) |
| Cliente externo | Implementa el puerto: hace el `GET` y convierte cualquier fallo en una respuesta sin `MerchantID` | [RequestKeysConsumerHttp.java · 33-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L33-L79) |
| Tiempo de espera | Usa el mismo cliente HTTP que el resto del servicio, con su tiempo de espera para conectar y leer. Ver [Registrar sucursal](../sucursales/registrar.md#elementos) | [MicronautHttpClientTimeoutListener.java · 24-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/http/MicronautHttpClientTimeoutListener.java#L24-L30) |
| Repositorio | Busca la fila con el filtro de `statusCode` y `description`, y la reescribe con el `MerchantID` | [QrTraceRegisterRepositoryDynamodb.java · 47-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/QrTraceRegisterRepositoryDynamodb.java#L47-L76) |
| Tabla de inscripciones | Se lee por `registry-index` y puede reescribir una fila. Ver [Dónde se guarda el estado](../../procesos/inscripcion-qr.md#dónde-se-guarda-el-estado) | [QrTraceRegisterDynamodbTable.java · 47-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceRegisterDynamodbTable.java#L47-L62) |
| Respuesta | Un solo campo, `statusKey` | [QrReturnKeysDto.java · 6-10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/validatekeys/QrReturnKeysDto.java#L6-L10) |
