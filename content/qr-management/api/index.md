---
title: Introducción
summary: Grupos de endpoints de la API de QR Management, recorrido de una petición por el código, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de QR Management es REST y trabaja con JSON. Esta página reúne lo común a los endpoints documentados; lo propio de cada uno está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Sucursales | Registrar, consultar, listar y actualizar las sucursales de un comercio | 5 | [Sucursales](sucursales/index.md) |
| Inscripción del QR | Validar el comercio, registrar y validar sus llaves, consultar en qué paso va la inscripción y registrar el QR físico | 6 | [Inscripción del QR](inscripcion-qr/index.md) |
| Devoluciones | Listar los motivos de devolución, consultar el estado de la última devolución y enviar el correo del comprobante | 3 | [Devoluciones](devoluciones/index.md) |
| Errores de QR | Guardar un error de QR que reporta quien llama y enviar el correo que lo avisa | 2 | [Errores de QR](errores-qr/index.md) |
| Usuario Aval | Consultar los datos de una persona en ATH por su banco y su documento | 1 | [Usuario Aval](usuario-aval/index.md) |

Con estos cinco grupos quedan documentadas las 17 rutas de los controladores. Micronaut publica además `GET /health`, que el repositorio activa en su configuración. [application.yml · 7-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L7-L9)

El servicio también escucha colas de SQS, con tres listeners en `infraestructure/adapter/queue`. Ese trabajo no pasa por la API y no se documenta en esta sección.

## Cómo recorre una petición el código

El código está ordenado por capas, y una petición las atraviesa en este orden:

| Capa | Carpeta | Qué hace |
|---|---|---|
| Filtro | `infraestructure/configuration/events` | Marca la petición con su `traceId` (ver [Trazabilidad](#trazabilidad)) |
| Controlador | `infraestructure/entry/points/controller` | Recibe la petición HTTP y se la pasa al handler |
| Handler | `application/handler` | Ejecuta el caso de uso: arma los datos, llama al dominio o al repositorio y decide la respuesta |
| Factory | `application/factory` | Arma cabeceras, bodies, filas y respuestas a partir de otros datos |
| Servicio de dominio | `domain/service` | Lógica de negocio, como validar la entrada. No todos los casos de uso pasan por esta capa |
| Puerto | `domain/port` | Interfaz con la que el código habla con lo externo, sin depender de cómo se implementa |
| Adaptador | `infraestructure/adapter` | Implementa los puertos: los clientes HTTP de servicios externos, el acceso a las tablas de DynamoDB y a Redis, el descifrado de tokens y el envío de notificaciones a la cola de SQS |
| Manejador de excepciones | `application/handler/exception` | Convierte un error en la respuesta HTTP que recibe el cliente. Hay uno por tipo de error, y cada página de endpoint dice en su Salida qué respuestas producen |

## Cómo responde la API

Estas reglas valen para todos los endpoints documentados, y sus páginas no las repiten.

- **HTTP 200 no siempre es éxito:** algunos endpoints responden HTTP 200 aunque la operación falle o no encuentre el dato, y lo dicen en el cuerpo, en `statusCode` y `message` o en `description`. Otros sí responden un código HTTP de error, como el 400 de las actualizaciones de sucursal, el 412 de la consulta del estado de inscripción, el 412 de Consultar usuario Aval o el código que devuelve el servicio de llaves en Registrar llaves de la cuenta. La tabla de Salida de cada endpoint dice qué responde en cada caso.
- **Error interno:** HTTP 500 con el texto plano `Error, please wait a few minutes before you try again.` El cuerpo no es JSON, aunque la cabecera `Content-Type` diga `application/json`. Lo arma el manejador general de excepciones. La excepción es Consultar usuario Aval, que atrapa sus errores y responde un JSON propio. [GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35), [UserAvalController.java · 65-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/UserAvalController.java#L65-L75)
- **Sin cuerpo:** Enviar correo de devolución, Registrar error de QR y Enviar correo de error de QR responden HTTP 200 sin cuerpo cuando terminan bien: sus métodos no devuelven nada. [GiveBackTxController.java · 65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/GiveBackTxController.java#L65), [QrErrorController.java · 55-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/QrErrorController.java#L55-L67)
- **Petición sin body:** en los endpoints que reciben body, Micronaut responde HTTP 400 con `Required Body [requestDto] not specified`, sin que la petición llegue al controlador. Entre corchetes va el nombre del parámetro en el controlador: en Core Comercios y Registrar llaves de la cuenta es `body`; en Registrar QR físico, `qrData`; en Enviar correo de devolución, `qrGiveBackEmailData`; en Registrar error de QR, `qrErrorData`, y en Enviar correo de error de QR, `qrEmailErrorData`.
- **Cabecera obligatoria ausente:** Registrar llaves de la cuenta, Registrar QR físico, Consultar estado de devolución, Enviar correo de devolución, los dos endpoints de Errores de QR y Consultar usuario Aval declaran cabeceras obligatorias. Si falta una, Micronaut responde HTTP 400 sin que la petición llegue al controlador.
- **Token que no se descifra o caché caída:** HTTP 412 con `statusCode` y `message`: `"03"` y el mensaje de la librería de cifrado si no se puede descifrar un token, o `"01"` y `DISABLED CACHE` si no hay conexión con la caché de Redis. Lo usan Registrar QR físico, Enviar correo de devolución y los dos endpoints de Errores de QR; Registrar error de QR no lee la caché, así que solo puede dar el `"03"`. [CipherExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/CipherExceptionHandler.java#L29-L39), [RedisExceptionHandler.java · 29-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/RedisExceptionHandler.java#L29-L38)
- **Token que no es un JWT:** Registrar error de QR responde HTTP 400 con `statusCode` y `message` iguales a `INVALID TOKEN`. Los demás endpoints que leen el token terminan en HTTP 500. [TokenInvalidExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/TokenInvalidExceptionHandler.java#L28-L38)
- **JSON mal formado:** HTTP 400. El mensaje empieza por `Invalid JSON` y dice qué encontró Micronaut y en qué línea y columna.
- **Body que no es JSON:** si el `Content-Type` no es `application/json`, responde HTTP 415 con `Content Type [text/plain] not allowed. Allowed types: [application/json]`.
- **Campos nulos o vacíos:** no aparecen en las respuestas, ni los nulos ni los de texto vacío (`""`). Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.

### Ejemplos

Cada caso muestra la petición que llega y lo que responde el servicio.

#### HTTP 200 con un error

Consultar una sucursal que no existe.

**Entrada · lo que recibe**

```
GET /v1/qr/branch-office/MERCH-999
```

**Salida · lo que responde:** HTTP 200, con el error dentro del cuerpo.

```json
{
  "statusCode": "404",
  "message": "Branch profile not found"
}
```

#### Error interno

Registrar una sucursal con una `address` sin espacio. El resto del body es igual al del ejemplo de [Registrar](sucursales/registrar.md).

**Entrada · lo que recibe**

```
POST /v1/qr/branch-office/register
Content-Type: application/json

{ "address": "Calle", ... }
```

**Salida · lo que responde:** HTTP 500 con la cabecera `Content-Type: application/json`, pero el cuerpo es este texto, no JSON.

```
Error, please wait a few minutes before you try again.
```

#### Petición sin body

Actualizar nombre sin enviar body.

**Entrada · lo que recibe**

```
POST /v1/qr/branch-office/MERCH-001/name
Content-Type: application/json
```

**Salida · lo que responde:** HTTP 400. En otros endpoints cambian `href` y el nombre entre corchetes.

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Body [requestDto] not specified",
        "path": "/requestDto"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/qr/branch-office/MERCH-001/name",
      "templated": false
    }
  }
}
```

#### JSON mal formado

Actualizar nombre con un body al que le falta la llave de cierre.

**Entrada · lo que recibe**

```
POST /v1/qr/branch-office/MERCH-001/name
Content-Type: application/json

{"branchName": "Prueba"
```

**Salida · lo que responde:** HTTP 400. Micronaut señala la línea 1, columna 24, donde se acaba el texto.

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Invalid JSON: Unexpected end-of-input\n at [Source: UNKNOWN; line: 1, column: 24]"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/qr/branch-office/MERCH-001/name",
      "templated": false
    }
  }
}
```

#### Body que no es JSON

Actualizar nombre enviando texto plano.

**Entrada · lo que recibe**

```
POST /v1/qr/branch-office/MERCH-001/name
Content-Type: text/plain

hola
```

**Salida · lo que responde:** HTTP 415.

```json
{
  "message": "Unsupported Media Type",
  "_embedded": {
    "errors": [
      {
        "message": "Content Type [text/plain] not allowed. Allowed types: [application/json]"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/qr/branch-office/MERCH-001/name",
      "templated": false
    }
  }
}
```

## Autenticación y autorización

Los endpoints documentados no autentican (no comprueban quién llama) ni autorizan (no comprueban si quien llama puede tocar ese dato). El servicio no usa un módulo de seguridad y su único filtro es el de traza. Quien llegue al servicio puede consultar, listar o modificar cualquier sucursal si conoce su `merchantId` o su `commerceId`; consultar el estado de inscripción o de devolución de cualquier comercio, validarlo o pedir y registrar sus llaves; y consultar en ATH los datos personales de cualquier persona si conoce su banco y su documento. Lo único que limita esa consulta es el [bloqueo por intentos](usuario-aval/index.md#bloqueo-por-intentos), que solo cuenta las consultas fallidas. Las cabeceras `idcommerce` e `idCommerce` de esas consultas solo dicen de qué comercio se trata; el servicio no comprueba que pertenezca a quien llama.

Cuatro endpoints reciben el token `idtoken`, cifrado con AES: Registrar QR físico, Enviar correo de devolución y los dos de Errores de QR. Todos lo descifran y lo leen como JWT para sacar el comercio o el usuario, pero ninguno verifica su firma. Registrar QR físico recibe además `Authorization`, `accounttoken` y `sessionid`, y tampoco revisa `Authorization`. Ver [Registrar QR físico](inscripcion-qr/registrar-qr-fisico.md). [RegisterQrPhysicalHandler.java · 166-176](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterQrPhysicalHandler.java#L166-L176), [GiveBackTxEmailHandler.java · 92-99](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackTxEmailHandler.java#L92-L99), [DecodeTokenService.java · 40-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/DecodeTokenService.java#L40-L47), [QrEmailErrorHandler.java · 85-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrEmailErrorHandler.java#L85-L92)

CORS está activado sin lista de orígenes, así que Micronaut acepta llamadas de navegador desde cualquier origen. [application.yml · 4-6](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L4-L6)

> **Por validar.** Si hay algo delante del servicio que controle el acceso. El repositorio no lo dice; lo sabría el equipo dueño de QR Management.

## Trazabilidad

El filtro de traza le da a cada petición un `traceId`, y tres anotaciones escriben en el log su entrada, su paso por cada capa y sus llamadas a tablas y servicios externos. Las clases escriben además sus propios mensajes, como la línea `Headers:` del registro. Cada línea tiene la forma `fecha [nivel] [traceId] clase(línea) - mensaje`. [logback.xml · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/logback.xml#L8)

| Elemento | Qué hace | Evidencia |
|---|---|---|
| Filtro de traza | Toma el `traceId` de `x-amzn-requestid`; si no llega, de `X-Request-ID`, y si no hay ninguna de las dos, genera un UUID. Ese valor sale en cada línea de log de la petición | [TraceIdFilter.java · 15-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/events/TraceIdFilter.java#L15-L30) |
| `@InboundTrace` | Va en los métodos del controlador o en un método privado al que llaman. Escribe `INBOUND START` con los parámetros que indica y una etiqueta propia en lugar de la ruta HTTP (por ejemplo, `/branch/register`); `INBOUND FINISH` al terminar, sin la respuesta, e `INBOUND FAILED` si hay un error | [BranchController.java · 32-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L64) |
| `@TraceLogging` | Va en los handlers y en el servicio de dominio. Escribe `TRACELOGGING START`, `FINISH` o `FAILED` | [RegisterBranchHandler.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L31), [RegisterBranchService.java · 17](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RegisterBranchService.java#L17) |
| `@OutboundTrace` | Va en los clientes HTTP y en las clases que leen o escriben las tablas. Escribe `OUTBOUND START`, `FINISH` o `FAILED` con el nombre del recurso al que se llama | [RegisterBranchConsumerHttp.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L40), [BranchProfileDynamoRepository.java · 44-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L44-L85), [QrTraceRegisterDaoDynamodb.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/dao/dynamodb/QrTraceRegisterDaoDynamodb.java#L39) |

Las tres anotaciones vienen de la librería interna `dale-pasarela-application-log`, y AspectJ las teje en el código al compilar. [build.gradle · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L37-L40)

Algunos endpoints dejan en el log más datos que el identificador que reciben:

| Endpoint | Qué deja en el log | Evidencia |
|---|---|---|
| Registrar sucursal | El body que recibe, las cabeceras y el body que envía al servicio de registro, con la `X-API-Key`, y su respuesta | [RegisterBranchConsumerHttp.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L44), [RegisterBranchConsumerHttp.java · 81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L81) |
| Validar llaves | Las cabeceras que envía al servicio de llaves, con la `X-API-Key`, y su respuesta | [RequestKeysConsumerHttp.java · 37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L37), [RequestKeysConsumerHttp.java · 67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L67) |
| Validar comercio en Core Rieles | El body que recibe, las cabeceras que envía, con la `X-API-Key`, y la respuesta | [ValidateMerchantConsumerHttp.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L41), [ValidateMerchantConsumerHttp.java · 53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateMerchantConsumerHttp.java#L53) |
| Validar comercio en Core Comercios | El body que recibe, las cabeceras que envía, con la `X-API-Key`, la respuesta y la URL del servicio de poblamiento | [ValidateQrHttp.java · 68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L68), [ValidateQrHttp.java · 75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L75), [ValidateQrHttp.java · 181](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/ValidateQrHttp.java#L181) |
| Registrar llaves de la cuenta | El body que recibe, la respuesta del servicio de cuentas, con el número de cuenta, y las cabeceras que envía al servicio de llaves, con la `X-API-Key` | [AccountCommerceConsumerHttp.java · 72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AccountCommerceConsumerHttp.java#L72), [GenerateKeysConsumerHttp.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/GenerateKeysConsumerHttp.java#L38), [GenerateKeysConsumerHttp.java · 65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/GenerateKeysConsumerHttp.java#L65) |
| Registrar QR físico | El perfil completo del comercio que lee de la caché, y las cabeceras, con la `X-API-Key`, y el body que envía, con su respuesta | [CommerceProfileCacheService.java · 42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/CommerceProfileCacheService.java#L42), [AthRegisterQrPhysicalConsumerHttp.java · 52-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L52-L53), [AthRegisterQrPhysicalConsumerHttp.java · 75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthRegisterQrPhysicalConsumerHttp.java#L75) |
| Enviar correo de devolución | El body completo, con el correo y los datos del pago; la llave de la caché, con el usuario y el comercio; y el perfil completo del usuario que lee de la caché | [GiveBackTxController.java · 67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/GiveBackTxController.java#L67), [GiveBackTxEmailHandler.java · 81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackTxEmailHandler.java#L81), [GiveBackTxEmailHandler.java · 84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackTxEmailHandler.java#L84) |
| Enviar correo de error de QR | El `idtoken` cifrado y el perfil completo del usuario que lee de la caché | [QrEmailErrorHandler.java · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrEmailErrorHandler.java#L55), [QrEmailErrorHandler.java · 65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/QrEmailErrorHandler.java#L65) |
| Consultar usuario Aval | Las cabeceras que envía a ATH, con el token de `Authorization`, y la respuesta completa de ATH, con el correo, el teléfono y las direcciones sin cifrar. No lleva `@InboundTrace` | [AthClientAvalQrConsumerHttp.java · 72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L72), [AthClientAvalQrConsumerHttp.java · 80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L80), [AthClientAvalQrConsumerHttp.java · 85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthClientAvalQrConsumerHttp.java#L85) |

Los demás solo registran el identificador que reciben: el `merchantId`, el `commerceId` o el comercio de la cabecera `idcommerce` o `idCommerce`. Listar motivos de devolución y Registrar error de QR no registran ningún dato de la petición.

El `traceId` no vuelve al cliente ni viaja al servicio de registro, que recibe un `X-Request-ID` nuevo. Para unir las dos trazas, busca la línea `Headers:` que tenga el mismo `traceId`: en ella está ese `X-Request-ID`.
