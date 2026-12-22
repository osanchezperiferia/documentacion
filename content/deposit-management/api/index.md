---
title: Introducción
summary: Los grupos de endpoints de la API de Deposit Management, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de Deposit Management es REST y responde en JSON. Tiene cuatro endpoints, en dos grupos: dos sirven para la inscripción en DALE y dos consultan a DALE datos del cliente. Esta página reúne lo común a toda la API; lo propio de cada endpoint está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Inscripción | Inscribir en DALE a la persona del `idtoken`, paso a paso, y consultar los intentos de código OTP del comercio | 2 | [Inscripción](inscripcion/index.md) |
| Cliente | Consultar en DALE un usuario por su celular y saber si el usuario del `idtoken` ya tiene producto | 2 | [Cliente](cliente/index.md) |

Cada grupo corresponde a un controlador: `EnrollmentController`, con la ruta base `/enrollment`, y `CustomerController`, con `/customer`. Con estos grupos quedan documentadas todas las rutas de los controladores. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [EnrollmentController.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L35), [CustomerController.java · 38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L38), [build.gradle · 51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/build.gradle#L51)

## Cómo responde la API

Estas reglas valen para toda la API. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** el resultado va en el campo `stateCode` del cuerpo. `2000` es éxito; los demás códigos son errores o falta de datos, y también llegan con HTTP 200. [GenericDataResponse.java · 17-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/data/response/GenericDataResponse.java#L17-L27), [RequiredValueExceptionHandler.java · 30-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L30-L40)
- **Campos nulos:** no aparecen en las respuestas. Por eso un error llega solo con `stateCode`, sin `data`. Es lo que hace Micronaut 3 por defecto, porque `application.yml` no cambia la configuración de Jackson. [application.yml · 1-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/application.yml#L1-L42)
- **Documentación OpenAPI:** la de los endpoints no coincide con lo que produce el código. Declara códigos que no ocurren y le faltan otros que sí. Ver [Inconsistencias](../configuracion/inconsistencias.md). [EnrollmentController.java · 44-85](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L44-L85), [CustomerController.java · 50-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L50-L64)

Los manejadores propios de excepciones responden HTTP 200 con un objeto que solo tiene `stateCode`:

| Excepción | `stateCode` | Dónde se lanza |
|---|---|---|
| `RequiredValueException` | `4100` | Un campo obligatorio falta o está fuera de rango, en la validación del body o en los datos que se envían a DALE |
| `AttemptValidationException` | `4120` | La inscripción del comercio está bloqueada por intentos |
| `TermsConditionDataTreatmentAcceptedException` | `4124` | El paso 1 llega sin aceptar los términos o el tratamiento de datos. Además envía un evento de analítica |

[RequiredValueExceptionHandler.java · 23-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L23-L41), [AttemptValidationExceptionHandler.java · 22-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AttemptValidationExceptionHandler.java#L22-L38), [TermsConditionDataTreatmentAcceptedExceptionHandler.java · 27-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/TermsConditionDataTreatmentAcceptedExceptionHandler.java#L27-L78), [CustomExceptionHandler.java · 16-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/model/CustomExceptionHandler.java#L16-L23)

`GlobalExceptionHandler` solo atiende `GlobalException`, y ninguna clase la lanza: sus códigos `4102`, `4103` y `4104` no salen de él. [GlobalExceptionHandler.java · 27-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L27-L34), [GlobalException.java · 11-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/exception/GlobalException.java#L11-L22)

Estos errores los producen Micronaut, Netty o el filtro de sesión, fuera del código que arma el `stateCode`:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Falta una cabecera obligatoria | 400 | JSON de Micronaut con `Required Header [<cabecera>] not specified`. La petición no llega al controlador |
| Falta el body o no es un JSON válido | 400 | JSON de Micronaut con el error de lectura del body |
| Una excepción que ningún manejador convierte, como un error HTTP de DALE en la inscripción, un error de DynamoDB o una llave de usuario que no está en Redis | 500 | JSON de Micronaut con `Internal Server Error` y el mensaje de la excepción |
| Una cabecera que el servicio copia hacia DALE llega vacía, y Netty no acepta una cabecera con valor nulo | 500 | JSON de Micronaut con `Internal Server Error`. Pasa en [Consultar usuario](cliente/consultar-usuario.md) y [Validar existencia](cliente/validar-existencia.md) |
| `idtoken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |

Según el manejo por defecto de Micronaut 3.6.0, la versión que fija el proyecto, y `DefaultHeaders` de netty-codec 4.1.79; no se probó con una llamada. [gradle.properties · 2](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/gradle.properties#L2)

Por ejemplo, la inscripción sin la cabecera `Application`:

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Header [Application] not specified",
        "path": "/application"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/enrollment/natural-person",
      "templated": false
    }
  }
}
```

El cuerpo es el formato de error por defecto de Micronaut 3.

## Autenticación y autorización

El servicio no usa un módulo de seguridad y no comprueba la firma de ningún token. Lo que pide cada endpoint:

- **Inscripción y validación de existencia:** la cabecera `idtoken`, cifrada con AES. Con ella la librería encuentra al usuario en Redis. Quien tenga un `idtoken` válido inscribe y consulta a su propio usuario. [EnrollmentController.java · 102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L102), [CustomerController.java · 120](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L120)
- **Consulta de intentos:** el comercio que el filtro de sesión toma de `idtoken`. El código no pide la cabecera: sin ella, el comercio falta y la respuesta es HTTP 500. [EnrollmentController.java · 123-128](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L123-L128), [EnrollmentService.java · 465-476](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L465-L476)
- **Consulta de usuario:** nada. El celular y los datos de sesión llegan en cabeceras y el servicio los usa tal cual. [UserInfoHandler.java · 31-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/handler/UserInfoHandler.java#L31-L38)

La documentación OpenAPI declara la cabecera `idtoken` como obligatoria en los cuatro endpoints, y `Application` en la inscripción. La consulta de usuario y la de intentos no la leen. [CustomerController.java · 66-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L66-L73), [EnrollmentController.java · 119-122](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L119-L122)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir.

El servicio lee uno de esos atributos: `SessionBean.getCommerceId()` devuelve el `custom:commerce` que dejó el filtro. Lo usa [Consultar intentos OTP](inscripcion/consultar-intentos-otp.md). Comprobado en `SessionFilter.class`, `JwtUtil.class` y `SessionBean.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`; no se probó con una llamada. [EnrollmentService.java · 465-476](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L465-L476)

`application.yml` pone `cipher.id-token.session-attributes` en `nickname`, así que el filtro copia también ese atributo. Ninguna clase del servicio lo lee. [application.yml · 40-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/application.yml#L40-L42)

## Trazabilidad

El servicio escribe en el log, en cada clase, mensajes propios con el nombre del método y algunos datos. El formato de cada línea es `[fecha] [requestId] [deposit-management] clase [nivel] mensaje`. `requestId` sale del contexto del log, y ninguna clase del servicio lo llena. [logback.xml · 3-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/logback.xml#L3-L12), [log.properties · 1](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/resources/log.properties#L1)

[Validar existencia](cliente/validar-existencia.md) escribe además un evento en el log con `@EventLog`: un JSON con `domainName` `DEPOSIT`, `eventName` `PRODUCTS`, `activity` `REGISTER` y `status` `SUCCESS`. Lo escribe antes de ejecutar el endpoint; si el método lanza un error, escribe otro con `ERROR`. [CustomerController.java · 115-118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/CustomerController.java#L115-L118), [EventLogInterceptor.java · 31-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/events/EventLogInterceptor.java#L31-L60)

El log también guarda datos sensibles. El body de la inscripción va completo, con el código OTP. Los modelos de cada paso de DALE van con el nombre, el documento, las fechas, el correo y el celular de la persona. [EnrollmentController.java · 107](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/application/controller/EnrollmentController.java#L107), [EnrollmentService.java · 256](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L256), [EnrollmentService.java · 283](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L283), [EnrollmentService.java · 352](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/domain/service/EnrollmentService.java#L352), [Customer.java · 21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-deposit-management/blob/5fdbccbd5a5aa57068925f7f3a28b92cb2864af2/src/main/java/com/avaldigitallabs/ms/infrastructure/data/Customer.java#L21)
