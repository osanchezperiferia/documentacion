---
title: Introducción
summary: Los grupos de endpoints de la API de OTP Management, reglas de sus respuestas, datos cifrados, acceso y trazabilidad.
---
# Introducción

La API de OTP Management es REST y recibe y responde JSON. Tiene cuatro endpoints, en dos grupos: uno privado y otro público. Los dos hacen lo mismo: generar un código OTP y validarlo. Esta página reúne lo común a toda la API; lo propio de cada endpoint está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| OTP privado | Generar y validar un código. No pide identificador de cliente | 2 | [OTP privado](otp-privado/index.md) |
| OTP público | Generar y validar un código, con el identificador de cliente cifrado en la cabecera `clientid` | 2 | [OTP público](otp-publico/index.md) |

Cada grupo corresponde a un controlador. Con estos grupos quedan documentadas todas las rutas de los controladores. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto y que responde `{"status":"UP"}`. [OtpDaleController.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDaleController.java#L29), [OtpDalePublicController.java · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L28), [build.gradle · 47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L47)

La documentación OpenAPI, que se genera al compilar, está en `/swagger-ui`. [application.yml · 19-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/application.yml#L19-L29), [build.gradle · 212](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L212)

## Cómo responde la API

Estas reglas valen para toda la API. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito al generar:** si ATH no genera el código, la respuesta también es HTTP 200. En la ruta privada trae `errorMessage` en lugar de `rqId`; en la pública llega vacía. [OtpDaleCreateService.java · 59-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L59-L62), [OtpDalePublicController.java · 70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDalePublicController.java#L70)
- **Errores del negocio:** llegan con HTTP 412 o 400 y un cuerpo con `statusCode` y `message`. Los de bloqueo agregan `timeRemaining`, el tiempo que falta en milisegundos. [ErrorCodeHandler.java · 20-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/ErrorCodeHandler.java#L20-L25), [OtpDaleTimeRemainingExceptionHandler.java · 28-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/OtpDaleTimeRemainingExceptionHandler.java#L28-L38)
- **Errores no previstos:** llegan con HTTP 500 y el mensaje de la excepción como texto, sin formato JSON. Si la excepción no trae mensaje, el cuerpo llega vacío. [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/GeneralExceptionHandler.java#L24-L27)
- **Campos nulos:** no aparecen en las respuestas. Es lo que hace Micronaut 3 por defecto, porque `application.yml` no cambia la configuración de Jackson. [application.yml · 1-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/application.yml#L1-L29)

Los códigos que puede devolver el servicio en `statusCode`:

| `statusCode` | HTTP | `message` | Qué significa | Evidencia |
|---|---|---|---|---|
| `02` | 412 | `The type otp must be entered` | `processOtp` llegó vacío | [OtpDaleCreateHandler.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L43), [OtpDaleCreateHandler.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L74), [ArgumentValidator.java · 17-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/validation/ArgumentValidator.java#L17-L21) |
| `02` | 412 | `OTP ATH CREATE FAILED` | El conteo guardado de la persona es cero o menor | [OtpDaleCreateService.java · 68-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleCreateService.java#L68-L71), [OtpAthState.java · 9](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/exception/OtpAthState.java#L9) |
| `03` | 412 | `OTP ATH VALIDATE FAILED` | El código es equivocado y aún quedan intentos | [OtpDaleValidateService.java · 84-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L84-L86), [OtpAthState.java · 10](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/exception/OtpAthState.java#L10) |
| `04` | 412 | `OTP BLOCKING` | La persona está en el primer bloqueo por códigos equivocados | [OtpDaleValidateService.java · 170-175](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L170-L175), [OtpDaleState.java · 18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/exception/OtpDaleState.java#L18) |
| `05` | 412 | `OTP BLOCKING` | La persona está en el segundo bloqueo por códigos equivocados | [OtpDaleValidateService.java · 177-182](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateService.java#L177-L182), [OtpDaleState.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/exception/OtpDaleState.java#L19) |
| `11` | 412 | `BLOCKADE` | La persona no puede pedir códigos: pidió demasiados o está bloqueada por códigos equivocados | [OtpCreateDynamodbRepository.java · 60-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L60-L67), [OtpDaleValidateGenerationService.java · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/service/dale/OtpDaleValidateGenerationService.java#L55-L56), [OtpState.java · 19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/exception/OtpState.java#L19) |
| `14` | 400 | `INVALID CLIENT ID` | `clientid` no es el configurado. Solo en la ruta pública | [OtpDaleCreateHandler.java · 100-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L100-L109), [OtpDaleState.java · 21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/domain/exception/OtpDaleState.java#L21), [OtpDaleValidateHandler.java · 66-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L66-L75), [ClientIdExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/ClientIdExceptionHandler.java#L26-L35) |
| `16` | 400 | El de la librería: `FAILURE RSA DECRYPTION`, `FAILURE GENERATE KEY RSA DECRYPTION` o `FAILURE SHA ENCODE` | Un dato no se pudo descifrar o no se pudo calcular la huella de la persona | [RSADecryptionLibrary.java · 30-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L30-L39), [SHA256EncryptionLibrary.java · 31-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L31-L39), [CipherExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/CipherExceptionHandler.java#L26-L35), [EncryptionExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/exception/EncryptionExceptionHandler.java#L26-L35) |

Estos errores los producen Micronaut o los filtros, antes de llegar al controlador:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Falta una cabecera obligatoria | 400 | JSON de Micronaut con `Required Header [ipAddress] not specified`, o el nombre de la que falte |
| Falta el body | 400 | JSON de Micronaut con `Required Body [data] not specified` |
| El body no es un JSON válido | 400 | JSON de Micronaut con `Invalid JSON` y el detalle |
| `Content-Type` distinto de `application/json` | 415 | JSON de Micronaut con `Unsupported Media Type` |
| `idtoken` que no se descifra | 500 | `{"code":500,"message":"Internal Server Error"}`, del [filtro de sesión](#filtro-de-sesión) |

Se comprobaron con llamadas al servicio en una copia local, con ATH, DynamoDB y el descifrado RSA simulados.

Por ejemplo, una petición sin la cabecera `ipAddress`:

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Header [ipAddress] not specified",
        "path": "/ipAddress"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/otp-dale-management",
      "templated": false
    }
  }
}
```

## Datos cifrados

Los datos de la persona llegan cifrados con RSA, y el servicio los descifra con la llave privada `cipher.rsa.private-key`. El algoritmo es `RSA/ECB/OAEPWithSHA-1AndMGF1PADDING`, y el texto cifrado va en Base64. [application.yml · 95-96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/application.yml#L95-L96), [RSADecryptionLibrary.java · 30-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L30-L39), `RSADecryptionService.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`

| Operación | Datos que llegan cifrados | Evidencia |
|---|---|---|
| Generar | `identificationType`, `documentNumber`, `phoneNumber` y cada destinatario de `notificationInfo.recipients` | [OtpDaleCreateHandler.java · 87-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L87-L98) |
| Validar | `identificationType`, `documentNumber` y `verificationCode` | [OtpDaleValidateHandler.java · 76-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L76-L80) |
| Las dos, en la ruta pública | La cabecera `clientid` | [OtpDaleCreateHandler.java · 100-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L100-L109), [OtpDaleValidateHandler.java · 66-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleValidateHandler.java#L66-L75) |

Los demás campos llegan en claro. Si un dato que debe llegar cifrado llega en claro, el servicio responde `16`.

## Autenticación y autorización

El servicio no usa un módulo de seguridad y no comprueba la firma de ningún token. Lo que pide cada grupo:

- **OTP privado:** nada que identifique a quien llama. Basta con cifrar los datos con la llave pública que corresponde. [OtpDaleController.java · 71-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDaleController.java#L71-L73)
- **OTP público:** la cabecera `clientid`, cifrada con RSA. El servicio la descifra y la compara con `aws.cognito.client-id`. [OtpDaleCreateHandler.java · 100-109](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L100-L109)

### Filtro de sesión

La librería interna de cifrado trae un filtro HTTP que Micronaut aplica a todas las rutas (`/**`), aunque el código del servicio no lo nombra. Si la petición no trae `idtoken`, o llega vacío, la deja pasar sin tocarla. Si lo trae:

1. Lo descifra con AES, con las propiedades `cipher.aes.secret-key` y `cipher.aes.transformation`. Si no puede, responde HTTP 500 con `{"code":500,"message":"Internal Server Error"}`.
2. Decodifica de Base64 la segunda parte del texto, entre puntos, y la lee como JSON, sin verificar la firma. Si no puede, responde HTTP 500.
3. Copia en la petición, como atributos, `cognito:username`, `custom:commerce` y los que diga `cipher.id-token.session-attributes`, y la deja seguir.

Ningún endpoint de este servicio usa `idtoken` ni esos atributos, así que no hace falta enviarlo. Comprobado en `SessionFilter.class` y `JwtUtil.class` de `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`.

## Trazabilidad

Tres anotaciones de la librería interna `dale-pasarela-application-log` escriben en el log. `@InboundTrace` registra la entrada de la petición; `@TraceLogging`, su paso por los handlers y servicios; y `@OutboundTrace`, las llamadas a ATH y la lectura de la tabla de fallos. AspectJ las teje al compilar. [build.gradle · 38-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/build.gradle#L38-L41), [OtpDaleController.java · 70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/entry/points/controller/OtpDaleController.java#L70), [OtpDaleCreateHandler.java · 54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/application/handler/OtpDaleCreateHandler.java#L54), [OtpAthCreateConsumerHttp.java · 49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L49), [OtpDaleValidateDaoDynamodb.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/dao/OtpDaleValidateDaoDynamodb.java#L39)

`TraceIdFilter` toma el identificador de cada petición de la cabecera `x-amzn-requestid` o de `X-Request-ID`; si no llega ninguna, crea uno. Lo guarda como `traceId`, pero el formato del log no lo escribe. [TraceIdFilter.java · 20-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/configuration/events/TraceIdFilter.java#L20-L29), [logback.xml · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/logback.xml#L8)

Al generar un código para una persona sin bloqueo guardado, el log muestra un `ERROR` que no es una falla: `Error al obtener el tiempo de bloqueo del OTP`. Ver [Inconsistencias](../configuracion/inconsistencias.md#intentos-y-bloqueos). [OtpCreateDynamodbRepository.java · 74-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/repository/OtpCreateDynamodbRepository.java#L74-L89)

El formato de cada línea es `fecha [nivel] clase - mensaje`. [logback.xml · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/logback.xml#L8)

El log también guarda datos sensibles:

| Qué guarda | Evidencia |
|---|---|
| Las respuestas completas de ATH, de éxito y de error | [OtpAthCreateConsumerHttp.java · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L58), [OtpAthCreateConsumerHttp.java · 63-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthCreateConsumerHttp.java#L63-L64), [OtpAthValidateConsumerHttp.java · 57](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L57), [OtpAthValidateConsumerHttp.java · 62-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/java/com/avaldigitallabs/commerceportal/ms/otp/management/infraestructure/adapter/consumer/ath/OtpAthValidateConsumerHttp.java#L62-L63) |
| Las cabeceras y el body que se envían a ATH, con el token, el documento y el código OTP. Los escribe el cliente HTTP de Micronaut, porque su nivel es `trace` | [logback.xml · 18](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-otp-management/blob/f0a5854ed005aa9a4b394729d95b4b271285634b/src/main/resources/logback.xml#L18), `DefaultHttpClient.class` en micronaut-http-client 3.6.0 |
