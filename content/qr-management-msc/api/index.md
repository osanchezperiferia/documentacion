---
title: Introducción
summary: Grupos de endpoints de QR Management MSC, reglas de sus respuestas, acceso y trazabilidad.
---
# Introducción

La API de QR Management MSC es REST. Esta página reúne sus grupos de endpoints y lo común a todos; lo propio de cada uno está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Generación de QR | Consultar la última traza de generación de un comercio y generar un QR de forma directa | 2 | [Generación de QR](generacion-qr/index.md) |
| Tarjeta de exhibición | Crear URL firmadas para cargar o descargar el PDF de la tarjeta de exhibición | 2 | [Tarjeta de exhibición](tarjeta-exhibicion/index.md) |
| Comprobantes de reversión | Crear URL firmadas para cargar o descargar el PDF del comprobante de reversión | 2 | [Comprobantes de reversión](comprobantes-reversion/index.md) |

Con estos tres grupos quedan documentadas las 6 rutas de los controladores. Micronaut publica además `GET /health`, porque el proyecto incluye `micronaut-management`. [build.gradle · 46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L46)

Lo que hace el servicio al leer la cola de SQS no pasa por la API: está en [Procesos asíncronos](../procesos/index.md).

## Cómo responde la API

Estas reglas valen para todos los endpoints, y sus páginas no las repiten. La Salida de cada endpoint dice cuáles le aplican.

- **HTTP 200 no siempre es éxito:** [Generar QR](generacion-qr/generar.md) responde HTTP 200 aunque el servicio de generación falle, y lo dice en `errorMessage`.
- **URL en texto plano:** los cuatro endpoints de URL firmada devuelven la URL como texto, sin comillas ni JSON, aunque la cabecera `Content-Type` diga `application/json`.
- **Error interno:** HTTP 500 con el texto plano `Error, please wait a few minutes before you try again.`, no JSON. [GeneralExceptionHandler.java · 22-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/GeneralExceptionHandler.java#L22-L30)
- **Errores del servicio:** JSON con `statusCode` y `message`. Si `message` es nulo, no aparece.
- **Campos nulos:** no aparecen en las respuestas. Es lo que hace Micronaut 3 por defecto, y el repositorio no lo cambia.

| Caso | HTTP | `statusCode` | `message` |
|---|---|---|---|
| `idcommerce` vacío en Consultar estado | 412 | `"01"` | No aparece |
| El comercio no tiene trazas | 412 | `"02"` | No aparece |
| El token no trae `custom:commerce` en la tarjeta de exhibición | 412 | `"03"` | `The idCommerce must be entered` |
| S3 no firma la URL de carga | 412 | `"04"` | `CANT SIGN PUT IMG URL` o `CANT SIGN PUT RECEIPTS REV URL` |
| S3 no firma la URL de descarga | 412 | `"05"` | `CANT SIGN GET IMG URL` o `CANT SIGN GET RECEIPTS REV URL` |
| `idtoken` no se descifra | 400 | `"10"` | `FAILURE AES DECRYPTION` |

[QrGenerationStatusExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/QrGenerationStatusExceptionHandler.java#L26-L35), [RequiredValueExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/RequiredValueExceptionHandler.java#L26-L35), [QrTentCardExceptionHandler.java · 34-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/QrTentCardExceptionHandler.java#L34-L43), [ReceiptsRevExceptionHandler.java · 33-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/ReceiptsRevExceptionHandler.java#L33-L42), [CipherExceptionHandler.java · 26-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/CipherExceptionHandler.java#L26-L35)

El código tiene manejadores para otros cuatro casos que ningún endpoint produce: token inválido (400), caché deshabilitada (412, `"12"`), valor inválido (412, `"02"`) y largo de valor (412). Ver [Inconsistencias](../configuracion/inconsistencias.md).

Estos errores los produce Micronaut antes de llegar al controlador:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Petición sin body en Generar QR | 400 | JSON de Micronaut con `Required Body [body] not specified` |
| JSON mal formado en Generar QR | 400 | JSON de Micronaut con un mensaje que empieza por `Invalid JSON` |
| Falta la cabecera `idtoken` en un endpoint de URL firmada | 400 | JSON de Micronaut con `Required Header [idtoken] not specified` |

Por ejemplo, Crear URL de carga de la tarjeta de exhibición sin la cabecera `idtoken`:

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Header [idtoken] not specified",
        "path": "/idToken"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/qr/tentcard",
      "templated": false
    }
  }
}
```

## Autenticación y autorización

Los endpoints no autentican (no comprueban quién llama) ni autorizan (no comprueban si quien llama puede tocar ese dato). El servicio no usa un módulo de seguridad ni filtros que rechacen peticiones. CORS está activado sin lista de orígenes, así que Micronaut acepta llamadas de navegador desde cualquier origen. [application.yml · 4-6](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L4-L6)

- **Generación de QR:** el comercio llega en la cabecera `idcommerce` o en el body, sin token. Quien conozca el identificador puede consultar la traza de cualquier comercio o pedir un QR con cualquier llave.
- **URL firmadas:** el comercio sale del token `idtoken`, cifrado con AES. El servicio lo descifra con `cipher.aes.secret-key` y `cipher.aes.transformation` y lee el atributo `custom:commerce` del JWT sin verificar su firma. [TokenService.java · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/TokenService.java#L26-L39), [TokenService.java · 60-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/TokenService.java#L60-L67)

## Trazabilidad

El filtro de traza le da a cada petición un `traceId`: lo toma de `x-amzn-requestid`, si no llega, de `X-Request-ID`, y si no hay ninguna, genera un UUID. Lo deja en el contexto de log durante la petición. [TraceIdFilter.java · 14-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/events/TraceIdFilter.java#L14-L30)

Tres anotaciones de la librería interna `dale-pasarela-application-log`, que AspectJ teje al compilar, escriben en el log la entrada de la petición (`@InboundTrace`), su paso por handlers y servicios (`@TraceLogging`) y sus llamadas a tablas y servicios externos (`@OutboundTrace`). Cada línea tiene la forma `fecha [nivel] [traceId] clase(línea) - mensaje`. [build.gradle · 37-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/build.gradle#L37-L40), [logback.xml · 8](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/logback.xml#L8)

El `traceId` no vuelve al cliente ni viaja al servicio de generación, que recibe un `X-RqUID` propio. Generar QR deja en el log las cabeceras que envía, incluida `X-API-Key`, y el body completo. Ver [Generar QR](generacion-qr/generar.md#llamada-al-servicio-de-generación-qr).
