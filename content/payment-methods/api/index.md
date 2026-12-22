---
title: Introducción
summary: El endpoint de la API de Payment Methods, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de Payment Methods es REST y trabaja con JSON. Tiene un solo endpoint, que dice qué medios de pago hay disponibles. Esta página reúne lo que hay que saber antes de usarlo: cómo responde, qué acceso pide y qué deja en el log.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Medios de pago | Listar los medios de pago disponibles | 1 | [Medios de pago](medios-de-pago/index.md) |

Con este grupo queda documentada la única ruta de los controladores. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [build.gradle · 46](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L46)

El servicio también publica su documentación OpenAPI, generada al compilar, en `/swagger/**`, `/swagger-ui/**` y `/rapidoc/**`. [application.yml · 9-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/application.yml#L9-L22), [build.gradle · 40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/build.gradle#L40)

## Cómo responde la API

- **HTTP 200 no siempre es éxito:** el resultado va en el campo `stateCode` del cuerpo. `2000` es éxito; los demás valores son errores o una lista vacía.
- **Algunos errores sí responden HTTP 500:** los del [filtro de sesión](#filtro-de-sesión) y los de la lectura de la lista. Esas respuestas no traen `stateCode`.
- **Campos nulos o vacíos:** no aparecen en las respuestas. Por eso un error trae solo `stateCode`, sin `data`. Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.

Estos errores los producen el filtro de sesión, Micronaut o los manejadores del servicio:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Falta la cabecera `idtoken` | 200 | `{"stateCode":"4100"}`. La petición no llega al controlador. [UnsatisfiedHeaderRouteExceptionHandler.java · 28-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/UnsatisfiedHeaderRouteExceptionHandler.java#L28-L36) |
| `idtoken` que no se descifra | 500 | `{"code":400,"message":"Invalid idtoken"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idtoken` que se descifra, pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `GlobalException` | 200 | `{"stateCode":"5005"}`, o el código que corresponda a la causa. [GlobalExceptionHandler.java · 32-72](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L32-L72) |
| Cualquier otra excepción | 500 | JSON de error de Micronaut, con el mensaje de la excepción |

Por ejemplo, una petición sin `idtoken`:

**Salida · lo que responde**

```json
{
  "stateCode": "4100"
}
```

El manejador de `GlobalException` también tiene respuestas para errores de llamadas HTTP: `4102`, `4103`, `4104` y `4111`. Hoy no ocurren, porque ninguna consulta hace llamadas HTTP. Ver [Inconsistencias](../configuracion/inconsistencias.md). [GlobalExceptionHandler.java · 36-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/GlobalExceptionHandler.java#L36-L61)

Los casos de esta página se comprobaron con llamadas a una copia local del servicio, con Parameter Store y DynamoDB simulados.

## Autenticación y autorización

El servicio no usa un módulo de seguridad y no comprueba quién llama. Solo pide la cabecera `idtoken`, cifrada con AES, y no verifica la firma del token. [PaymentMethodController.java · 86-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L86-L90)

El endpoint tampoco usa el contenido del token: la lista es la misma para todos. Una cabecera `idtoken` vacía pasa el filtro y llega al servicio. Comprobado con una llamada. [PaymentMethodService.java · 50-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L50-L60)

La documentación OpenAPI del controlador marca como obligatorias también `RequestId` y `Application`, pero el código no las lee ni las exige. [PaymentMethodController.java · 71-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/application/controller/PaymentMethodController.java#L71-L84)

### Filtro de sesión

La librería interna `commons-dale-security` trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la ruta es `/health`, o si `idtoken` no viene o llega vacío, deja pasar la petición sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":400,"message":"Invalid idtoken"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir.

El servicio no lee esos atributos: el único método que lo haría, `getSessionAttribute`, no se llama. Comprobado en `SessionFilter.class`, `JwtUtil.class` y `AesDecryptionService.class` de `commons-dale-security-1.0.1.jar`, y con llamadas al servicio. [PaymentMethodService.java · 120-125](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L120-L125)

## Trazabilidad

Cada línea del log tiene la forma `[fecha] [requestId] [aplicación] clase [nivel] mensaje`. El espacio de `requestId` sale siempre vacío, porque ningún código lo llena. Por eso no se pueden unir las líneas de una misma petición. [logback.xml · 10](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/resources/logback.xml#L10)

El servicio escribe una línea al entrar a cada método y, al final, la respuesta completa. Si algo falla al guardar la copia, escribe también el error. [PaymentMethodService.java · 51-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-payment-methods/blob/8cea59a48e0d4cd4387610b3ee522da938986c8a/src/main/java/com/avaldigitallabs/ms/domain/service/PaymentMethodService.java#L51-L60)
