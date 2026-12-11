---
title: Introducción
summary: Grupos de endpoints de la API de QR Management, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de QR Management es REST y trabaja con JSON. Esta página reúne sus grupos de endpoints y lo común a todos; lo propio de cada uno está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Sucursales | Registrar, consultar, listar y actualizar las sucursales de un comercio | 5 | [Sucursales](sucursales/index.md) |
| Inscripción del QR | Validar el comercio, registrar y validar sus llaves, consultar en qué paso va la inscripción y registrar el QR físico | 6 | [Inscripción del QR](inscripcion-qr/index.md) |
| Devoluciones | Listar los motivos de devolución, consultar el estado de la última devolución y enviar el correo del comprobante | 3 | [Devoluciones](devoluciones/index.md) |
| Errores de QR | Guardar un error de QR que reporta quien llama y enviar el correo que lo avisa | 2 | [Errores de QR](errores-qr/index.md) |
| Usuario Aval | Consultar los datos de una persona en ATH por su banco y su documento | 1 | [Usuario Aval](usuario-aval/index.md) |

[Descargar colección de Postman](qr-management.postman_collection.json)

Para usarla, en Postman elige **Import** y selecciona el archivo; antes de enviar, cambia la variable de colección `baseUrl` (por defecto `http://localhost:8080`) por la URL del ambiente al que vas a llamar.

Con estos cinco grupos quedan documentadas las 17 rutas de los controladores. Micronaut publica además `GET /health`, que el repositorio activa en su configuración. [application.yml · 7-9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L7-L9)

Lo que hace el servicio al leer colas de SQS no pasa por la API: está en [Procesos asíncronos](../procesos/index.md).

## Cómo responde la API

Estas reglas valen para todos los endpoints, y sus páginas no las repiten. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** algunos endpoints responden HTTP 200 aunque la operación falle o no encuentre el dato, y lo dicen en el cuerpo.
- **Error interno:** HTTP 500 con un texto plano, no JSON, aunque la cabecera `Content-Type` diga `application/json`. Los 500 del [filtro de sesión](#filtro-de-sesión) sí son JSON.
- **Token y caché:** HTTP 412 con `statusCode` `"01"` y `DISABLED CACHE` si no hay conexión con la caché de Redis. El manejador de cifrado convierte en HTTP 412 con `"03"` un `idtoken` que no se descifra, pero con un `idtoken` no vacío ese caso no llega: antes responde el [filtro de sesión](#filtro-de-sesión) con HTTP 500. [CipherExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/CipherExceptionHandler.java#L29-L39), [RedisExceptionHandler.java · 29-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/RedisExceptionHandler.java#L29-L38)
- **Campos nulos o vacíos:** no aparecen en las respuestas, ni los nulos ni los de texto vacío (`""`). Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.

Estos errores los producen Micronaut o los manejadores globales de excepciones, antes o después del código de cada endpoint:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Petición sin body | 400 | JSON de Micronaut con `Required Body [<parámetro>] not specified`; entre corchetes va el nombre del parámetro en el controlador. La petición no llega al controlador |
| Cabecera obligatoria ausente | 400 | JSON de Micronaut. La petición no llega al controlador |
| JSON mal formado | 400 | JSON de Micronaut con un mensaje que empieza por `Invalid JSON` y dice qué encontró y en qué línea y columna |
| `Content-Type` que no es `application/json` | 415 | JSON de Micronaut con `Content Type [text/plain] not allowed. Allowed types: [application/json]` |
| `idtoken` que no se descifra, o descifrado con partes separadas por punto y una carga que no es JSON | 500 | JSON del [filtro de sesión](#filtro-de-sesión): `{"code":500,"message":"Internal Server Error"}` o `{"code":500,"message":"Cannot load the token information"}`. La petición no llega al controlador |
| Token que no es un JWT | 400 o 500 | En el 400, `statusCode` y `message` iguales a `INVALID TOKEN`; si el endpoint no lo maneja, termina en el error interno. [TokenInvalidExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/TokenInvalidExceptionHandler.java#L28-L38) |
| Error interno | 500 | El texto plano `Error, please wait a few minutes before you try again.` [GeneralExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/exception/GeneralExceptionHandler.java#L26-L35) |

Por ejemplo, Actualizar nombre de sucursal sin body. En otros endpoints cambian `href` y el nombre entre corchetes.

**Salida · lo que responde**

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

Los endpoints no autentican (no comprueban quién llama) ni autorizan (no comprueban si quien llama puede tocar ese dato): el servicio no usa un módulo de seguridad, y sus dos filtros, el de traza y el de sesión, no rechazan una petición por no traer token. Quien llegue al servicio puede consultar o modificar los datos de cualquier comercio, sucursal o persona si conoce su identificador; las cabeceras de comercio solo dicen de qué comercio se trata. CORS está activado sin lista de orígenes, así que Micronaut acepta llamadas de navegador desde cualquier origen. [application.yml · 4-6](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L4-L6)

Los endpoints que reciben el token `idtoken`, cifrado con AES, lo descifran y lo leen como JWT para sacar el comercio o el usuario, pero no verifican su firma. [DecodeTokenService.java · 40-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/DecodeTokenService.java#L40-L47)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con la misma clase y las mismas propiedades que usan los endpoints (`cipher.aes.secret-key` y `cipher.aes.transformation`). Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, lee la segunda como JSON, sin verificar la firma. Si no puede, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir. Ningún código del servicio lee esos atributos.

Las dos respuestas llevan `Content-Type: application/json`, y el error va al log. Como el filtro descifra igual que los endpoints, un `idtoken` que no se descifra recibe el 500 del filtro y nunca el 412 `"03"` del endpoint. Comprobado en `SessionFilter.class`, `JwtUtil.class`, `ResponseBuilder.class` y `AESDecryptionService.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`; no se probó con una llamada.

## Trazabilidad

El filtro de traza le da a cada petición un `traceId`: lo toma de `x-amzn-requestid`, si no llega, de `X-Request-ID`, y si no hay ninguna, genera un UUID. Tres anotaciones de la librería interna `dale-pasarela-application-log`, que AspectJ teje al compilar, escriben en el log la entrada de la petición (`@InboundTrace`), su paso por handlers y servicios (`@TraceLogging`) y sus llamadas a tablas y servicios externos (`@OutboundTrace`). Cada línea tiene la forma `fecha [nivel] [traceId] clase(línea) - mensaje`. [TraceIdFilter.java · 15-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/events/TraceIdFilter.java#L15-L30), [build.gradle · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/build.gradle#L37-L40), [logback.xml · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/logback.xml#L8)

Algunos endpoints dejan en el log más que el identificador que reciben: bodies completos, cabeceras con la `X-API-Key`, perfiles leídos de la caché o datos personales sin cifrar. El `traceId` no vuelve al cliente ni viaja al servicio de registro, que recibe un `X-Request-ID` nuevo; para unir las dos trazas, busca la línea `Headers:` que tenga el mismo `traceId`.
