---
title: Introducción
summary: Los grupos de endpoints de la API de Legal Matter, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de Legal Matter es REST y recibe y responde JSON. Tiene tres endpoints, en dos grupos: uno para los términos del portal y otro para los del QR. Todos hacen lo mismo en esencia: registrar que una persona aceptó. Esta página reúne lo común a toda la API; lo propio de cada endpoint está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Términos del portal | Registrar la aceptación de los términos del portal. Los datos de la persona llegan en el body | 2 | [Términos del portal](terminos-portal/index.md) |
| Términos del QR | Registrar la aceptación de los términos del QR. Los datos de la persona salen del token de sesión | 1 | [Términos del QR](terminos-qr/index.md) |

Cada grupo corresponde a un controlador. Con estos grupos quedan documentadas todas las rutas de los controladores. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto y que responde `{"status":"UP"}`. [PortalTermsController.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L31), [QrTermsController.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/QrTermsController.java#L28), [build.gradle · 46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L46)

La documentación OpenAPI, que se genera al compilar, está en `/swagger-ui`. [application.yml · 14-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/application.yml#L14-L24), [build.gradle · 87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L87)

## Cómo responde la API

Estas reglas valen para toda la API. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** hay que mirar `stateCode`. `"200"` quiere decir que la aceptación quedó guardada; `"01"`, que algo falló. [PortalTermsHandler.java · 94-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L94-L95), [PortalTermsHandler.java · 118-122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L118-L122), [QrTermsHandler.java · 109-116](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L109-L116)
- **`message` es el texto del error**, tal como lo da la pieza que falló: el validador, el cifrado, DynamoDB o la cola. En el éxito no llega. Tampoco llega si el error no trae texto. [PortalTermsHandler.java · 121](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L121), [QrTermsHandler.java · 115](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L115), [GenericData.java · 21-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/data/GenericData.java#L21-L30)
- **Dos nombres para el código:** los errores que atrapa el handler usan `stateCode`; el de símbolos no permitidos usa `statusCode`, con HTTP 400. [GenericData.java · 21-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/data/GenericData.java#L21-L30), [ErrorCode.java · 19-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/ErrorCode.java#L19-L26)
- **Errores sin controlar:** los que salen del handler o del controlador responden HTTP 500 con el texto de la excepción, sin JSON. Si la excepción no trae texto, el cuerpo va vacío. [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/GeneralExceptionHandler.java#L24-L27)

Los códigos que puede devolver el servicio:

| Campo y valor | HTTP | `message` | Qué significa | Evidencia |
|---|---|---|---|---|
| `stateCode` `"200"` | 200 | No llega | La aceptación quedó guardada | [Constant.java · 15](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/constant/Constant.java#L15), [PortalTermsHandler.java · 94-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L94-L95), [QrTermsHandler.java · 109-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L109-L110) |
| `stateCode` `"01"` | 200 | `La version del documento no corresponde a la ultima versión  definida` | La versión enviada no es la vigente. Solo en los términos del portal | [ArgumentValidator.java · 18-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/validator/ArgumentValidator.java#L18-L23), [PortalTermsHandler.java · 38-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L38-L39), [PortalTermsHandler.java · 80-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L80-L81) |
| `stateCode` `"01"` | 200 | `El formato de la fecha es incorrecto` | `acceptanceDate` es menor que `1557688987` y no es `0` | [ArgumentValidator.java · 25-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/validator/ArgumentValidator.java#L25-L30), [PortalTermsHandler.java · 40-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L40-L41), [QrTermsHandler.java · 40-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L40-L41) |
| `stateCode` `"01"` | 200 | El texto del error, o no llega | Falló el cifrado, el token, la tabla o la cola | [PortalTermsHandler.java · 96-122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L96-L122), [QrTermsHandler.java · 111-116](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L111-L116) |
| `statusCode` `"01"` | 400 | `CAN NOT SAVE TERMS, ERROR WITH DATA CONTAIN SYMBOLS` | Un dato trae un símbolo no permitido. Solo en los términos del portal | [PortalTermsModel.java · 66-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/model/PortalTermsModel.java#L66-L70), [DataExceptionHandler.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/handler/DataExceptionHandler.java#L30-L38), [TermsExceptionState.java · 15-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/exception/TermsExceptionState.java#L15-L19) |

El doble espacio del primer mensaje está así en el código.

Estos errores los producen Micronaut o el filtro, antes de llegar al controlador:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Falta el body | 400 | JSON de Micronaut con `Required Body [acceptedTermsData] not specified`, o `[qrTermsData]` en el QR |
| Falta una cabecera obligatoria, solo en el QR | 400 | JSON de Micronaut con `Required Header [idtoken] not specified`, o `[ipAddress]` |
| El body no es un JSON válido | 400 | JSON de Micronaut con `Invalid JSON` y el detalle |
| `acceptanceDate` no es un número | 400 | JSON de Micronaut con `Failed to convert argument` y el detalle |
| `Content-Type` distinto de `application/json` | 415 | JSON de Micronaut con `Unsupported Media Type` |
| `idtoken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión) |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene un JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del mismo filtro |

Se comprobaron con llamadas al servicio en una copia local, con DynamoDB y la cola simulados.

Por ejemplo, una petición sin body:

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Body [acceptedTermsData] not specified",
        "path": "/acceptedTermsData"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/terms",
      "templated": false
    }
  }
}
```

Hay dos manejadores que hoy no se usan: `VersionExceptionHandler` y `EncryptionExceptionHandler`. Sus excepciones ocurren dentro del `try` de los handlers, que las convierte antes en `stateCode` `"01"`. [VersionExceptionHandler.java · 29-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/handler/VersionExceptionHandler.java#L29-L38), [EncryptionExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/EncryptionExceptionHandler.java#L26-L35), [PortalTermsHandler.java · 96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L96), [QrTermsHandler.java · 111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L111)

## Autenticación y autorización

El servicio no usa un módulo de seguridad y no comprueba la firma ni el vencimiento de ningún token. Lo que pide cada grupo:

- **Términos del portal:** nada que identifique a quien llama. El servicio confía en los datos del body. [PortalTermsController.java · 58-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L58-L62), [PortalTermsController.java · 92-96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L92-L96)
- **Términos del QR:** la cabecera `idtoken`, un JWT cifrado con AES. El servicio lo descifra y toma de él los datos de la persona, sin verificar la firma. [QrTermsHandler.java · 81-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L81-L87), [QrTermsHandler.java · 123-130](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L123-L130)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene un JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir.

Un texto descifrado con una sola parte también pasa el filtro. En el QR falla después, en el handler, con `stateCode` `"01"`.

Ningún endpoint usa esos atributos. El del QR vuelve a descifrar `idtoken` por su cuenta. Los del portal no lo necesitan, pero si llega y no se puede leer, la petición falla igual. Comprobado en `SessionFilter.class` y `JwtUtil.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`, y con llamadas en una copia local.

## Trazabilidad

Tres anotaciones de la librería interna `dale-pasarela-application-log` escriben en el log. `@InboundTrace` registra la entrada de la petición; `@TraceLogging`, su paso por los handlers y el servicio; y `@OutboundTrace`, el cifrado, el guardado y la analítica. AspectJ las teje al compilar. [build.gradle · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/build.gradle#L37-L40), [PortalTermsController.java · 59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L59), [PortalTermsHandler.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L73), [PortalTermsService.java · 69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L69), [PortalTermsDynamoRepository.java · 57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L57), [AnalyticEventAcceptTermsLibrary.java · 59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/analytic/AnalyticEventAcceptTermsLibrary.java#L59)

El formato de cada línea es `fecha [nivel] clase(línea) - mensaje`. No incluye un identificador de la petición, así que dos peticiones simultáneas no se pueden separar en el log. [logback.xml · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/logback.xml#L8)

No todos los errores quedan en el log. Los handlers los convierten en `stateCode` `"01"` sin escribirlos, así que solo aparecen los que pasan antes por un método anotado:

| Error | ¿Queda en el log? | Evidencia |
|---|---|---|
| Falló el cifrado del documento, el guardado o, en el portal, el evento de éxito | Sí, con el texto `TRACELOGGING FAILED` y el método `savePortalTerms` o `saveQrTerms` | [PortalTermsService.java · 69-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L69-L75), [PortalTermsService.java · 83-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L83-L89) |
| La versión o la fecha no son válidas | No. El motivo solo va en `message` | [PortalTermsHandler.java · 79-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L79-L83), [PortalTermsHandler.java · 96-122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L96-L122), [QrTermsHandler.java · 102-103](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L102-L103), [QrTermsHandler.java · 111-116](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L111-L116) |
| Al token del QR le falta un dato o no es un JWT | No, y la respuesta tampoco trae `message` | [QrTermsHandler.java · 81-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L81-L87), [QrTermsHandler.java · 111-116](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L111-L116), [QrTermsHandler.java · 123-130](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L123-L130) |

En los casos que no quedan, el log del handler termina con `Result: success`, aunque la respuesta sea `"01"`. Comprobado en una copia local.

El log también guarda datos personales:

| Qué guarda | Evidencia |
|---|---|
| En los términos del portal, el nombre, el tipo de documento, la IP, el sistema operativo, el navegador, la huella, `info`, `logs`, la versión y `url`, sin enmascarar. Del número de documento solo muestra los tres últimos caracteres | [PortalTermsController.java · 63-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L63-L87), [LoggerUtil.java · 19-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/utils/LoggerUtil.java#L19-L22) |
| En los términos del QR, `info`, el sistema operativo, el navegador, la huella, `logs`, la versión y `url`, a nivel debug, que `logback.xml` deja activo. No escribe el nombre ni el documento | [QrTermsController.java · 62-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/QrTermsController.java#L62-L78), [logback.xml · 19-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/logback.xml#L19-L21) |
