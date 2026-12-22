---
title: Introducción
summary: Grupos de endpoints de la API de Terms Conditions Data Treatment, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de Terms Conditions Data Treatment es REST y trabaja con JSON. Esta página reúne sus grupos de endpoints y lo común a todos; lo propio de cada uno está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Versiones | Consultar la versión vigente de un texto legal | 1 | [Versiones](versiones/index.md) |
| Confirmaciones | Guardar que un comercio aceptó una o varias versiones | 1 | [Confirmaciones](confirmaciones/index.md) |

Con estos dos grupos quedan documentadas las 2 rutas de los controladores. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [build.gradle · 48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/build.gradle#L48)

## Cómo responde la API

Estas reglas valen para los dos endpoints, y sus páginas no las repiten.

- **HTTP 200 no siempre es éxito:** los errores que el código prevé también responden HTTP 200. El resultado va en el campo `stateCode`: `2000` es éxito y los demás son errores.
- **Sin mensaje de error:** un error con `stateCode` trae solo ese campo. El motivo queda en el log o en el evento de analítica, no en la respuesta. [CustomExceptionHandler.java · 22-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/CustomExceptionHandler.java#L22-L24)
- **Error no previsto:** HTTP 500 con el JSON de error de Micronaut. El servicio no tiene un manejador general de excepciones.
- **Campos nulos o vacíos:** no aparecen en las respuestas. Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.

Estos son todos los `stateCode` que el servicio puede responder:

| `stateCode` | Qué significa | Evidencia |
|---|---|---|
| `2000` | La operación terminó bien | [Constant.java · 13](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/constant/Constant.java#L13) |
| `4004` | El texto legal consultado no existe | [VersionExceptionHandler.java · 44-46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/VersionExceptionHandler.java#L44-L46) |
| `4100` | Falta un dato obligatorio o la cabecera `Application` no está permitida | [RequiredValueExceptionHandler.java · 47-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L47-L50) |
| `4107` | La versión que se quiere aceptar no es la vigente, o el texto no existe | [TermsConfirmationService.java · 126-137](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L126-L137) |
| `4109` | El token del usuario se descifra, pero no trae una segunda parte separada por punto | [TermsConfirmationService.java · 115-125](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L115-L125) |
| `5005` | Cualquier otro error al guardar la aceptación, si la excepción trae mensaje | [TermsConfirmationService.java · 138-144](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L138-L144) |

Estos errores los producen Micronaut o el filtro de sesión, antes del código de cada endpoint, salvo el último:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Petición `POST` sin body | 400 | JSON de Micronaut con `Required Body [data] not specified`. La petición no llega al controlador |
| JSON mal formado | 400 | JSON de Micronaut con un mensaje que empieza por `Invalid JSON` |
| Campo con un tipo que no corresponde, como texto en `version` | 400 | JSON de Micronaut con un mensaje que empieza por `Failed to convert argument [data]` |
| `POST` con un `Content-Type` que no es `application/json` | 415 | JSON de Micronaut con `Content Type [text/plain] not allowed. Allowed types: [application/json]` |
| Ruta que no existe, como `/version/` sin identificador | 404 | JSON de Micronaut con `Page Not Found` |
| `idtoken` que no se descifra, o cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión) |
| `idtoken` que se descifra, pero cuya segunda parte no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión) |
| Error no previsto en el código del servicio | 500 | JSON de Micronaut con `Internal Server Error` |

Los casos de estas dos tablas se comprobaron con llamadas HTTP a una copia local del servicio, con DynamoDB, Redis y la cola simulados.

Por ejemplo, un `POST /confirmation` sin body:

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_links": {
    "self": {
      "href": "/confirmation",
      "templated": false
    }
  },
  "_embedded": {
    "errors": [
      {
        "message": "Required Body [data] not specified",
        "path": "/data"
      }
    ]
  }
}
```

## Autenticación y autorización

Los endpoints no autentican: no comprueban quién llama. El servicio no usa un módulo de seguridad. Lo único que exigen los dos es la cabecera `Application`, con uno de los valores de la propiedad `validate-header.application`. [ArgumentValidator.java · 45-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L45-L51)

Guardar una aceptación necesita además el `idtoken` del usuario. De él salen el usuario y el comercio, pero nadie verifica la firma del token. Comprobado en `UserDataService.class` y `ExtractAttributesToken.class` de `dale-portal-lib-redis-utilities-3.6.0-0.12.jar`.

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir. Ningún código del servicio lee esos atributos.

El filtro también actúa en la consulta de versiones, que no usa el token: si llega un `idtoken` que no se descifra, la consulta responde HTTP 500. Comprobado en `SessionFilter.class` y `JwtUtil.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.26.jar`, y con llamadas a la copia local.

## Trazabilidad

El servicio no tiene un filtro de traza ni escribe un identificador de petición en el log. La cabecera `x-request-id` solo viaja al evento de analítica, como `requestId`. Cada línea del log tiene la forma `fecha [nivel] clase - mensaje`. [HeadersConstant.java · 18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/constant/HeadersConstant.java#L18), [logback.xml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/resources/logback.xml#L10)

Los controladores escriben en el log el body recibido y la cabecera `Ip-Address`, que no se usa para nada más. [TermsConditionsDataTreatmentController.java · 86-87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentController.java#L86-L87), [TermsConditionsDataTreatmentManagementController.java · 67-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentManagementController.java#L67-L68)
