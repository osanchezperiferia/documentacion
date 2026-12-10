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
| Inscripción del QR | Consultar en qué paso va la inscripción del QR de un comercio y validar sus llaves | 2 | [Inscripción del QR](inscripcion-qr/index.md) |

Faltan otras 10 rutas, repartidas en 8 controladores. Micronaut publica además `GET /health`, que el repositorio activa en su configuración. [application.yml · 7-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L7-L9)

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
| Adaptador | `infraestructure/adapter` | Implementa los puertos: los clientes HTTP de servicios externos y el acceso a las tablas de DynamoDB |
| Manejador de excepciones | `application/handler/exception` | Convierte un error en la respuesta HTTP que recibe el cliente. Hay uno por tipo de error, y cada página de endpoint dice en su Salida qué respuestas producen |

## Cómo responde la API

Estas reglas valen para todos los endpoints documentados, y sus páginas no las repiten.

- **HTTP 200 no siempre es éxito:** algunos endpoints responden HTTP 200 aunque la operación falle o no encuentre el dato, y lo dicen en el cuerpo, en `statusCode` y `message` o en `description`. Otros sí responden un código HTTP de error, como el 400 de las actualizaciones de sucursal o el 412 de la consulta del estado de inscripción. La tabla de Salida de cada endpoint dice qué responde en cada caso.
- **Error interno:** HTTP 500 con el texto plano `Error, please wait a few minutes before you try again.` El cuerpo no es JSON, aunque la cabecera `Content-Type` diga `application/json`. Lo arma el manejador general de excepciones. [GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35)
- **Petición sin body:** en los endpoints que reciben body, Micronaut responde HTTP 400 con `Required Body [requestDto] not specified`, sin que la petición llegue al controlador.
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

**Salida · lo que responde:** HTTP 400. En otros endpoints solo cambia `href`.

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

Los endpoints documentados no autentican (no comprueban quién llama) ni autorizan (no comprueban si quien llama puede tocar ese dato). El servicio no usa un módulo de seguridad y su único filtro es el de traza. Quien llegue al servicio puede consultar, listar o modificar cualquier sucursal si conoce su `merchantId` o su `commerceId`, consultar el estado de inscripción de cualquier comercio o pedir su llave con Validar llaves. La cabecera `idcommerce` de esa consulta solo dice de qué comercio se trata; el servicio no comprueba que pertenezca a quien llama.

Otros endpoints del servicio sí reciben tokens en cabeceras, como `Authorization` o `idtoken`; lo que hacen con ellos irá en sus páginas. [RegisterQrPhysicalController.java · 57-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/RegisterQrPhysicalController.java#L57-L63)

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

Registrar deja en el log el body completo que recibe, las cabeceras y el body que envía al servicio de registro (incluida la `X-API-Key`) y la respuesta de ese servicio. [RegisterBranchConsumerHttp.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L44), [RegisterBranchConsumerHttp.java · 81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L81)

Validar llaves deja en el log las cabeceras que envía al servicio de llaves, también con la `X-API-Key`, y el cuerpo de su respuesta. [RequestKeysConsumerHttp.java · 37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L37), [RequestKeysConsumerHttp.java · 67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/RequestKeysConsumerHttp.java#L67)

Los demás endpoints documentados solo registran el identificador que reciben: el `merchantId`, el `commerceId` o el comercio de la cabecera `idcommerce`.

El `traceId` no vuelve al cliente ni viaja al servicio de registro, que recibe un `X-Request-ID` nuevo. Para unir las dos trazas, busca la línea `Headers:` que tenga el mismo `traceId`: en ella está ese `X-Request-ID`.
