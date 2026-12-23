---
title: Introducción
summary: Grupos de endpoints de la API de User Management, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de User Management es REST y trabaja con JSON. Esta página reúne sus grupos de endpoints y lo común a todos; lo propio de cada uno está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Registro de usuarios | Registrar administradores y usuarios, cambiar su estado, eliminarlos y consultar su perfil | 8 | [Registro de usuarios](registro/index.md) |
| Primer ingreso | Saber si a un usuario le falta completar su primer ingreso y marcarlo como completado | 2 | [Primer ingreso](primer-ingreso/index.md) |
| Información de persona | Buscar los datos de una persona natural en ATH o de una jurídica en GOU | 2 | [Información de persona](informacion-persona/index.md) |

Con estos tres grupos quedan documentadas las 12 rutas de los controladores. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [build.gradle · 56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L56)

## Cómo responde la API

Estas reglas valen para todos los endpoints, y sus páginas no las repiten. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** los registros, el cambio de estado, el borrado, los dos de primer ingreso y la consulta de persona jurídica responden HTTP 200 aunque fallen. Lo dicen en el cuerpo.
- **Sin validaciones:** ningún campo del body tiene reglas. Un campo que falta llega nulo y el servicio sigue. [SignUpRequestDto.java · 9-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/model/dto/request/SignUpRequestDto.java#L9-L43)
- **Campos nulos o vacíos:** no aparecen en las respuestas, ni los nulos ni los de texto vacío (`""`). Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.
- **Nombres de cabecera:** las cabeceras que el código declara sin nombre propio se aceptan de dos formas, por ejemplo `commerceId` y `commerce-id`. No distinguen mayúsculas. [SignUpController.java · 70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/SignUpController.java#L70), [AliasController.java · 24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/AliasController.java#L24), [UserInformationController.java · 34-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/entry/points/controller/UserInformationController.java#L34-L36)
- **Errores:** no hay manejadores de excepciones propios. Cualquier excepción no controlada termina en HTTP 500 con el JSON de error de Micronaut.

El comportamiento de esta sección se comprobó llamando a los endpoints en una copia local del servicio. En ella, la tabla, Redis, las colas y los servicios externos eran simulados.

### Errores de Micronaut

Estos errores los produce Micronaut, antes o después del código de cada endpoint:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Petición sin body | 400 | JSON de Micronaut con `Required Body [requestDto] not specified`. La petición no llega al controlador |
| Cabecera obligatoria ausente | 400 | JSON de Micronaut con `Required Header [<nombre>] not specified`. La petición no llega al controlador |
| JSON mal formado | 400 | JSON de Micronaut con un mensaje que empieza por `Invalid JSON` |
| `idtoken` que no se descifra, o que se descifra pero cuya segunda parte no es Base64 válido | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| `idtoken` que se descifra, pero cuya segunda parte es Base64 y no contiene JSON | 500 | `{"code":500,"message":"Cannot load the token information"}`, del [filtro de sesión](#filtro-de-sesión). La petición no llega al controlador |
| Excepción no controlada | 500 | JSON de Micronaut con `Internal Server Error` y, en `_embedded.errors`, `Internal Server Error: <mensaje de la excepción>` |

Por ejemplo, Registrar usuario con un creador que no existe. En otros endpoints cambian `href` y el mensaje.

**Salida · lo que responde**

```json
{
  "message": "Internal Server Error",
  "_links": {
    "self": {
      "href": "/signup/users",
      "templated": false
    }
  },
  "_embedded": {
    "errors": [
      {
        "message": "Internal Server Error: Alias creator not found"
      }
    ]
  }
}
```

## Autenticación y autorización

Los endpoints no autentican (no comprueban quién llama) ni autorizan (no comprueban si quien llama puede tocar ese dato). El servicio no usa un módulo de seguridad. CORS está activado sin lista de orígenes, así que Micronaut acepta llamadas de navegador desde cualquier origen. [application.yml · 6-7](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/application.yml#L6-L7)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae la cabecera `idtoken`, o llega vacía, la deja pasar sin tocarla. Ningún endpoint la pide. Si la trae:

1. La descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Si el texto descifrado tiene al menos dos partes separadas por punto, decodifica la segunda de Base64 y la lee como JSON, sin verificar la firma. Si no es Base64 válido, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`. Si no contiene JSON, responde HTTP 500 con `{"code":500,"message":"Cannot load the token information"}`.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir. Ningún código del servicio lee esos atributos.

Comprobado en `SessionFilter.class`, `JwtUtil.class`, `SessionFilterConfiguration.class` y `AESDecryptionService.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`.

El código del servicio no declara `cipher.aes.secret-key` ni `cipher.aes.transformation`: las dos llegan de Parameter Store. Ver [Propiedades](../configuracion/propiedades.md#seguridad-y-cifrado).

## Trazabilidad

El filtro de traza le da a cada petición un `traceId`: lo toma de `x-amzn-requestid`, si no llega, de `rqId`, y si no hay ninguna, genera un UUID. [TraceIdFilter.java · 14-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/configuration/events/TraceIdFilter.java#L14-L28)

Tres anotaciones de la librería interna `dale-pasarela-application-log`, que AspectJ teje al compilar, escriben en el log. `@InboundTrace` escribe la entrada de la petición; `@TraceLogging`, su paso por handlers y servicios; y `@OutboundTrace`, sus llamadas a tablas y servicios externos. Cada línea tiene la forma `fecha [nivel] [traceId] clase(línea) - mensaje`. [build.gradle · 34-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/build.gradle#L34-L37), [logback.xml · 8](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/resources/logback.xml#L8)

El log guarda datos sensibles: la contraseña inicial sin cifrar, las cabeceras que van a ATH y a GOU, con su token, y el cuerpo de sus respuestas. El `traceId` no vuelve al cliente ni viaja a los servicios externos. [PassContextService.java · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/domain/service/PassContextService.java#L58), [NaturalPersonConsumerHttp.java · 47-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/naturalPerson/NaturalPersonConsumerHttp.java#L47-L55), [LegalPersonConsumerHttp.java · 45-53](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-user-management/blob/d895b035350a52985beba3b58712c0bf1968b96b/src/main/java/com/avaldigitallabs/commerceportal/ms/user/management/infraestructure/adapter/consumer/legalPerson/LegalPersonConsumerHttp.java#L45-L53)
