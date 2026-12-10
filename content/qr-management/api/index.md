---
title: Introducción
summary: Grupos de endpoints de la API de QR Management, cómo recorre una petición el código, las reglas de sus respuestas, el acceso y la trazabilidad.
---
# Introducción

Qué grupos de endpoints tiene la API de QR Management, cómo pasa una petición por el código, las reglas que comparten sus respuestas, quién puede llamarla y cómo se sigue en el log. Es una API REST que recibe y devuelve JSON.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Sucursales | Registrar, consultar, listar y actualizar las sucursales de un comercio | 5 | [Sucursales](sucursales/index.md) |

Por ahora solo está documentado Sucursales. El servicio tiene otras 12 rutas, en 8 controladores más, que aún no tienen página.

## Cómo recorre una petición el código

El código está ordenado por capas. Una petición pasa por ellas en este orden:

| Capa | Carpeta | Qué hace |
|---|---|---|
| Filtro | `infraestructure/configuration/events` | Marca la petición con su `traceId` (ver [Trazabilidad](#trazabilidad)) |
| Controlador | `infraestructure/entry/points/controller` | Recibe la petición HTTP y se la pasa al handler |
| Handler | `application/handler` | Ejecuta el caso de uso: arma los datos, llama al dominio o al repositorio y decide la respuesta |
| Factory | `application/factory` | Arma cabeceras, bodies, filas y respuestas a partir de otros datos |
| Servicio de dominio | `domain/service` | Operación de negocio. En Sucursales solo la usa el registro, y solo delega en el cliente HTTP |
| Puerto | `domain/port` | Interfaz con la que el código habla con lo externo, sin depender de cómo se implementa |
| Adaptador | `infraestructure/adapter` | Implementa los puertos: el cliente HTTP del servicio de registro y el repositorio de DynamoDB |
| Manejador de excepciones | `application/handler/exception` | Convierte un error en la respuesta HTTP que recibe el cliente |

## Cómo responde la API

Estas reglas valen para todos los endpoints documentados. Cada página de endpoint remite aquí y no las repite.

- **HTTP 200 no siempre es éxito.** Muchos endpoints responden HTTP 200 aunque la operación falle. El resultado real va en el campo `statusCode` del cuerpo, junto con `message`.
- **Error interno.** Responde HTTP 500 con el texto plano `Error, please wait a few minutes before you try again.`, no con JSON, aunque la cabecera `Content-Type` dice `application/json`. Lo arma el manejador general de excepciones. [GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35)
- **Petición sin body.** En los endpoints que exigen body, responde HTTP 400 con el error de Micronaut `Required Body [...] not specified`. La petición no llega al controlador.
- **JSON mal formado.** Responde HTTP 400 con el error de Micronaut `Invalid JSON: ...`, con la forma del ejemplo de abajo pero sin `path`.
- **Body que no es JSON.** Con un `Content-Type` distinto de `application/json`, responde HTTP 415 con `Content Type [...] not allowed. Allowed types: [application/json]`.
- **Campos nulos o vacíos.** Los campos nulos y los de texto vacío (`""`) no aparecen en las respuestas. Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.

**Salida · lo que responde** cuando falta el body (`path` y `href` cambian según el endpoint):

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

## Autenticación y autorización

El código no autentica (no comprueba quién llama) ni autoriza (no comprueba si puede operar sobre ese dato). No usa un módulo de seguridad, su único filtro es el de traza y los endpoints de Sucursales no reciben cabeceras. Quien llegue al servicio puede consultar, listar o modificar cualquier sucursal con su `merchantId` o su `commerceId`.

> **Por validar.** Si algo delante del servicio controla el acceso; el repositorio no lo dice. Lo sabría el equipo dueño de QR Management.

## Trazabilidad

Tres piezas escriben el log de una petición. Cada línea tiene la forma `fecha [nivel] [traceId] clase(línea) - mensaje`.

| Elemento | Qué hace | Evidencia |
|---|---|---|
| Filtro de traza | Toma el valor de `x-amzn-requestid`; si no llega, el de `X-Request-ID`; sin ninguna de las dos, genera un UUID. Lo guarda como `traceId`, que sale en cada línea de log de la petición | [TraceIdFilter.java · 15-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/events/TraceIdFilter.java#L15-L30), [logback.xml · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/logback.xml#L8) |
| `@InboundTrace` | En cada método del controlador. Escribe `INBOUND START` con la ruta y los parámetros que indica, `INBOUND FINISH` al terminar, sin la respuesta, e `INBOUND FAILED` si hay un error | [BranchController.java · 32-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L64) |
| `@TraceLogging` y `@OutboundTrace` | El primero, en los handlers y el servicio de dominio: escribe `TRACELOGGING START`, `FINISH` o `FAILED`. El segundo, en el cliente HTTP y el repositorio: escribe `OUTBOUND START`, `FINISH` o `FAILED` con el nombre del recurso que se llama | [BranchProfileDynamoRepository.java · 44-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L44-L85) |

Las tres anotaciones vienen de la librería interna `dale-pasarela-application-log`, que se inserta al compilar con AspectJ. [build.gradle · 38-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L38-L41)

Qué datos quedan en el log:

- **Registrar** registra el body completo que recibe, las cabeceras y el body que envía al servicio de registro (incluida la `X-API-Key`) y la respuesta de ese servicio. [RegisterBranchConsumerHttp.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L44), [RegisterBranchConsumerHttp.java · 81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L81)
- **Los demás endpoints** registran solo el `merchantId` o el `commerceId`.

El `traceId` no se devuelve al cliente ni se envía al servicio de registro, que recibe un `X-Request-ID` nuevo. Para unir las dos, busca la línea `Headers:` con el mismo `traceId`: trae ese `X-Request-ID`.
