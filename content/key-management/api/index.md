---
title: Introducción
summary: Grupos de endpoints de la API de Key Management, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de Key Management es REST y trabaja con JSON. Esta página reúne sus grupos de endpoints y lo común a todos; lo propio de cada uno está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Llaves | Inscribir, consultar, actualizar, eliminar, bloquear y suspender la llave de un comercio en el servicio de llaves | 7 | [Llaves](llaves/index.md) |
| Sugerencias y notificaciones | Pedir al banco sugerencias de llave, notificarle la llave elegida y consultar las notificaciones que fallaron | 3 | [Sugerencias y notificaciones](sugerencias/index.md) |
| Términos | Guardar y consultar si una persona aceptó los términos de la llave | 2 | [Términos](terminos/index.md) |
| Trazabilidad | Guardar un registro de quién hizo una operación | 1 | [Trazabilidad](trazabilidad/index.md) |

Con estos cuatro grupos quedan documentadas las 13 rutas de los controladores. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [build.gradle · 52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L52)

## Cómo responde la API

Estas reglas valen para todos los endpoints, y sus páginas no las repiten. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** los endpoints de llaves, sugerencias, notificación y trazabilidad responden HTTP 200 aunque la operación falle, y lo dicen en el cuerpo.
- **Sin validaciones:** los controladores marcan el body con `@Valid`, pero ningún campo tiene reglas. Un campo que falta llega nulo y el servicio sigue. [EnrollmentRequestDto.java · 8-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/dto/EnrollmentRequestDto.java#L8-L23)
- **Campos nulos o vacíos:** no aparecen en las respuestas, ni los nulos ni los de texto vacío (`""`). Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.
- **Error interno:** no hay manejadores de excepciones propios. Cualquier excepción no controlada termina en HTTP 500 con el JSON de error de Micronaut.

### Respuesta de los servicios de llaves

Los siete endpoints de [Llaves](llaves/index.md) devuelven la respuesta del servicio de llaves, leída como `GeneralKeyResponse`. Solo pasan los campos que ese modelo conoce; los demás se descartan. [GeneralKeyResponse.java · 12-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/model/response/keyresponse/GeneralKeyResponse.java#L12-L47)

`X-RqUID` sale dos veces: como `X-RqUID` y como `xrqUID`, con el mismo valor. El campo tiene `@JsonProperty("X-RqUID")`, pero Jackson también publica el getter `getXRqUID()` que genera Lombok. Comprobado con Jackson 2.13.3; no se probó con una llamada.

Si la llamada falla, la respuesta sigue siendo HTTP 200 con `X-RqUID` igual a `ERROR` y el motivo en `MessageInformation.MsgDescription`. [KeyServiceHttpSupport.java · 66-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L66-L98)

| `MsgDescription` | Cuándo ocurre |
|---|---|
| `Service returned error: <código>` | El servicio de llaves respondió con un código de error (400 o mayor) |
| `Connection Timeout` | Se agotó el tiempo de lectura |
| `Error parsing response` | La respuesta no se pudo leer como JSON |
| `Internal Consumer Error` | Otro fallo: se agotó el tiempo de conexión, la respuesta llegó sin cuerpo o falta un dato que va en una cabecera |

Una cabecera sin valor hace fallar la llamada antes de enviarla, porque Netty no acepta valores nulos. Por eso los campos del body que van en cabeceras son obligatorios en la práctica. [KeyServiceHttpSupport.java · 111-128](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L111-L128)

**Salida · lo que responde** cuando la llamada falla:

```json
{
  "MessageInformation": {
    "MsgDescription": "Service returned error: 404"
  },
  "X-RqUID": "ERROR",
  "xrqUID": "ERROR"
}
```

### Errores de Micronaut

Estos errores los produce Micronaut, antes o después del código de cada endpoint:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Petición sin body | 400 | JSON de Micronaut con `Required Body [body] not specified`. La petición no llega al controlador |
| Cabecera obligatoria ausente | 400 | JSON de Micronaut con `Required Header [<nombre>] not specified`. La petición no llega al controlador |
| JSON mal formado | 400 | JSON de Micronaut con un mensaje que empieza por `Invalid JSON` |
| `Content-Type` que no es `application/json` | 415 | JSON de Micronaut |
| `idToken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idToken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| Excepción no controlada | 500 | JSON de Micronaut con `Internal Server Error` y, en `_embedded.errors`, `Internal Server Error: <mensaje de la excepción>` |

Por ejemplo, Inscribir llave sin body. En otros endpoints cambia `href`.

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Body [body] not specified",
        "path": "/body"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/key/enroll",
      "templated": false
    }
  }
}
```

## Autenticación y autorización

Los endpoints no autentican (no comprueban quién llama) ni autorizan (no comprueban si quien llama puede tocar ese dato). El servicio no usa un módulo de seguridad. CORS está activado sin lista de orígenes, así que Micronaut acepta llamadas de navegador desde cualquier origen. [application.yml · 6-7](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/application.yml#L6-L7)

Cinco endpoints de llaves reciben la cabecera `idToken`. Key Management no la lee: la reenvía al servicio de cuentas de pago para saber la cuenta y el banco del comercio. [AccountRequestHeadersFactory.java · 15-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/factory/AccountRequestHeadersFactory.java#L15-L23)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae la cabecera `idtoken`, o llega vacía, la deja pasar sin tocarla. Los nombres de cabecera no distinguen mayúsculas, así que la cabecera `idToken` de los endpoints sí cuenta. Si la trae:

1. La descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir. Ningún código del servicio lee esos atributos.

Comprobado en `SessionFilter.class`, `JwtUtil.class`, `SessionFilterConfiguration.class` y `AESDecryptionService.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`; no se probó con una llamada.

> **Por validar.** El código del servicio no declara `cipher.aes.secret-key` ni `cipher.aes.transformation`, que el filtro necesita. Falta confirmar que existen en Parameter Store y que el `idToken` que llega está cifrado con esa clave.

## Trazabilidad

El filtro de traza le da a cada petición un `traceId`: lo toma de `x-amzn-requestid`, si no llega, de `X-Request-ID`, y si no hay ninguna, genera un UUID. Tres anotaciones de la librería interna `dale-pasarela-application-log`, que AspectJ teje al compilar, escriben en el log la entrada de la petición (`@InboundTrace`), su paso por handlers y servicios (`@TraceLogging`) y sus llamadas a tablas y servicios externos (`@OutboundTrace`). Cada línea tiene la forma `fecha [nivel] [traceId] clase(línea) - mensaje`. [TraceIdFilter.java · 14-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/configuration/events/TraceIdFilter.java#L14-L29), [build.gradle · 34-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/build.gradle#L34-L37), [logback.xml · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/resources/logback.xml#L8)

Algunos endpoints dejan en el log más que lo que reciben: las cabeceras que envían al servicio de llaves, con la `X-API-Key`, y el cuerpo de las respuestas externas. El `traceId` no vuelve al cliente ni viaja a los servicios externos. [KeyServiceHttpSupport.java · 101-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/domain/utils/KeyServiceHttpSupport.java#L101-L109)
