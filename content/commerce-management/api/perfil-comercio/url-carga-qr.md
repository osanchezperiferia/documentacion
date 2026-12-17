---
title: URL de carga del QR
summary: Devuelve una URL prefirmada para subir la imagen QR del comercio al bucket de imágenes QR y registra el producto de pasarela en la API de productos.
---
# URL de carga del QR

Devuelve una URL temporal para subir la imagen QR del comercio del usuario al bucket de imágenes QR. Antes de responder, pide a la API de productos registrar el producto de pasarela del comercio. Si esa llamada no sale bien, no entrega la URL.

`GET /v1/commerce-profile/qr-image/presigned-url`

## Entrada

No lleva parámetros de ruta ni de consulta, ni body.

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token de sesión del usuario, cifrado con AES. De él se toma `custom:commerce`, el id del comercio. Se reenvía tal como llegó a la API de productos. Ver [Autenticación y autorización](../index.md#autenticación-y-autorización) |
| `pretty` | Booleano | Sí | `true`, `yes`, `y` u `on`, sin importar mayúsculas, firman el nombre `<id del comercio>-pretty.png`. Cualquier otro valor firma `<id del comercio>.png` y nunca responde 400. La conversión la hace Micronaut 3.6.0 |

[CommerceProfileController.java · 282-286](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L282-L286), [UploadQrImageHandler.java · 42-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadQrImageHandler.java#L42-L51), [CommonConstant.java · 133](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L133), [CommonConstant.java · 140](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L140), [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/gradle.properties#L11)

El servicio no revisa que el token traiga `custom:commerce`. Sin él, el nombre queda `.png` o `-pretty.png`. [TokenService.java · 35-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L35-L37)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Se firmó la URL y la API de productos respondió `stateCode` `2000` o `4105`. El cuerpo es el texto de la URL prefirmada |
| 400 | — | Falta la cabecera `idtoken` o `pretty`. Respuesta de Micronaut |
| 400 | `"13"` | La API de productos respondió un HTTP distinto de 200, otro `stateCode`, un cuerpo que no es JSON, o la llamada falló o se agotó su tiempo. `message`: `PRODUCT UPDATE ERROR`. La URL ya se firmó, pero no se entrega |
| 400 | `"INVALID TOKEN"` | El `idtoken` descifrado no es un JWT válido; por ejemplo, no tiene partes separadas por punto y el filtro lo dejó pasar. `message`: `INVALID TOKEN`. El `statusCode` lleva el mensaje, no el código `"11"` |
| 500 | — | S3 rechazó la firma de la URL. No se llama a la API de productos. Responde un error 500 propio de Micronaut, sin el cuerpo del servicio ni el `statusCode` `"06"`. Ver el aviso de abajo |
| 500 | — | `idtoken` no se pudo descifrar, o ya descifrado tiene dos o más partes separadas por punto y la segunda no es JSON. Lo responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del controlador |
| 500 | — | La API de productos respondió 200 con el cuerpo vacío o `null`, u ocurrió otro error no previsto. Texto plano `Error, please wait a few minutes before you try again.` seguido del mensaje de la excepción |

[UpdateProductExceptionHandler.java · 27-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UpdateProductExceptionHandler.java#L27-L35), [GeneralExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L39), [CommonState.java · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L24), [CommonState.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L31)

El `"INVALID TOKEN"` sale de `TokenService`: si no puede leer el JWT, lanza `TokenInvalidException` con el código y el mensaje de `INVALID_TOKEN`. El constructor los recibe como usuario y estado, y el manejador responde el estado en `statusCode` y en `message`. [TokenService.java · 30-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L30-L34), [TokenService.java · 66-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L66-L72), [TokenInvalidException.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/TokenInvalidException.java#L19-L23), [TokenInvalidExceptionHandler.java · 28-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/TokenInvalidExceptionHandler.java#L28-L33), [CommonState.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L29)

La excepción de firma (`ImageException`) tiene dos manejadores con las mismas anotaciones y sin `@Primary`, `@Replaces` ni `@Order`: `ImageExceptionHandler` (HTTP 400) y `UploadImageExceptionHandler` (HTTP 500). Con Micronaut 3.6.0, al buscar el manejador encuentra dos candidatos iguales y lanza `NonUniqueBeanException`, así que no gana ninguno. El cliente recibe un error 500 propio de Micronaut, sin el cuerpo del servicio ni el `statusCode` `"06"`. [ImageExceptionHandler.java · 21-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ImageExceptionHandler.java#L21-L24), [ImageExceptionHandler.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ImageExceptionHandler.java#L36), [UploadImageExceptionHandler.java · 21-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UploadImageExceptionHandler.java#L21-L24), [UploadImageExceptionHandler.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UploadImageExceptionHandler.java#L36), [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/gradle.properties#L11)

Con HTTP 200 y cuerpo vacío, Gson devuelve nulo y `Optional.of(null)` lanza una `NullPointerException` que el cliente no captura. [UpdateProductConsumerHttp.java · 77-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L77-L82), [UpdateProductConsumerHttp.java · 130-145](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L130-L145)

### Ejemplos

**Salida · lo que responde** cuando todo sale bien (texto, sin comillas):

```text
https://bucket-qr-de-prueba.s3.amazonaws.com/0a1b2c3d4e5f-pretty.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=600&X-Amz-Signature=0000
```

**Salida · lo que responde** si la API de productos no acepta el registro:

```json
{
  "statusCode": "13",
  "message": "PRODUCT UPDATE ERROR"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Preparación de la carga de la imagen QR
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant B as Bucket de imágenes QR
  participant P as API de productos
  C->>S: GET /qr-image/presigned-url con idtoken y pretty
  S->>S: Descifra idtoken, lee custom:commerce y arma el nombre
  S->>B: Firma una URL PUT image/png para el nombre
  alt Falla la firma
    S-->>C: HTTP 500 de Micronaut, sin statusCode 06
  else Firmada
    S->>P: POST del producto con el idtoken cifrado
    P-->>S: HTTP y stateCode
    alt HTTP 200 con stateCode 2000 o 4105
      S-->>C: HTTP 200 con la URL prefirmada
    else HTTP 200 con cuerpo vacío
      S-->>C: HTTP 500 general
    else Cualquier otro resultado
      S-->>C: HTTP 400, statusCode 13
    end
  end
```

**Paso a paso del diagrama**

1. El controlador recibe las dos cabeceras y las pasa al handler. [CommerceProfileController.java · 268-287](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L268-L287)
2. Descifra el `idtoken` con AES, lee `custom:commerce` y arma el nombre: `<id>-pretty.png` si `pretty` llega como `true`, `yes`, `y` u `on`, o `<id>.png` si no. [UploadQrImageHandler.java · 44-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadQrImageHandler.java#L44-L53)
3. Firma una URL `PUT` con tipo de contenido `image/png` para ese nombre en el bucket de la propiedad `aws.s3.bucket.qr`. Vence a los `commerce.image.expirationMinutes` minutos. [UploadQrImageService.java · 26-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UploadQrImageService.java#L26-L44), [SignedUrlS3Repository.java · 55-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/s3/SignedUrlS3Repository.java#L55-L68), [CommonConstant.java · 132](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L132) Ficha en el diccionario de datos: [Bucket de imágenes QR](../../arquitectura/datos.md#bucket-de-imágenes-qr).
4. Si S3 rechaza la firma (`AmazonServiceException`), lanza `ImageException` con `"06"` y no llama a la API de productos. El cliente recibe el error 500 propio de Micronaut (ver el aviso de Respuestas). A diferencia de [Subir imagen del comercio](subir-imagen.md), no envía evento de analítica. [UploadQrImageService.java · 45-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UploadQrImageService.java#L45-L51)
5. Con la URL firmada, llama a la API de productos con el `idtoken` cifrado que llegó (ver [Llamada a la API de productos](#llamada-a-la-api-de-productos)). [UploadQrImageHandler.java · 58-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadQrImageHandler.java#L58-L60), [UpdateQrProductService.java · 44-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateQrProductService.java#L44-L58)
6. Lee el HTTP y, con 200, el `stateCode` del cuerpo. [UpdateProductConsumerHttp.java · 76-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L76-L88)
7. Con `stateCode` `2000` o `4105`, responde la URL prefirmada como texto. [UpdateQrProductService.java · 83-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateQrProductService.java#L83-L87), [UploadQrImageHandler.java · 62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadQrImageHandler.java#L62)
8. Con HTTP 200 y cuerpo vacío, falla con `NullPointerException` y responde HTTP 500. [UpdateProductConsumerHttp.java · 78-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L78-L82)
9. En cualquier otro caso responde HTTP 400 `"13"`. [UpdateQrProductService.java · 78-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateQrProductService.java#L78-L91)

`aws.s3.bucket.qr` y `commerce.image.expirationMinutes` no están en el repositorio: salen de Parameter Store.

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al preparar la carga de la imagen QR
  A["Llega la petición"] --> B{"¿Trae idtoken y pretty?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| F{"¿El filtro descifra idtoken y lee su carga?"}
  F -->|No| R500F["HTTP 500 del filtro de sesión"]
  F -->|Sí| TK{"¿Es un JWT válido?"}
  TK -->|No| R400T["HTTP 400, statusCode INVALID TOKEN"]
  TK -->|Sí| N{"¿pretty es true, yes, y u on?"}
  N -->|Sí| N1["Nombre id-pretty.png"]
  N -->|No| N2["Nombre id.png"]
  N1 --> G{"¿S3 firmó la URL?"}
  N2 --> G
  G -->|No| R06["HTTP 500 de Micronaut"]
  G -->|Sí| P{"¿La API de productos respondió HTTP 200?"}
  P -->|"No, falló o se agotó el tiempo"| R13A["HTTP 400, statusCode 13"]
  P -->|Sí| J{"¿Cómo es el cuerpo?"}
  J -->|"Vacío o null"| R500["HTTP 500 general"]
  J -->|"No es JSON"| R13B["HTTP 400, statusCode 13"]
  J -->|JSON| K{"¿stateCode es 2000 o 4105?"}
  K -->|No| R13C["HTTP 400, statusCode 13"]
  K -->|Sí| OK["HTTP 200 con la URL"]
```

### Llamada a la API de productos

- **Método y URL:** `POST` a `${api.pasarela.product.host}` + `${api.pasarela.product.uri.payment}`, que en `application.yml` es `/product`. El host no está en el repositorio: sale de Parameter Store. [UpdateProductConsumerHttp.java · 48-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L48-L52), [UpdateProductConsumerHttp.java · 109-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L109-L124), [application.yml · 48-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L48-L52)
- **Qué lee de la respuesta:** solo con HTTP 200, el campo `stateCode` del JSON. Acepta `2000` y `4105`. [UpdateProductResponse.java · 15-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/response/UpdateProductResponse.java#L15-L20), [CommonConstant.java · 58-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L58-L61)
- **Si falla:** otro HTTP, un error de conexión o de lectura, un tiempo agotado o un cuerpo que no es JSON se tratan como respuesta vacía, y el servicio responde HTTP 400 `"13"`. [UpdateProductConsumerHttp.java · 83-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L83-L106), [UpdateQrProductService.java · 78-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateQrProductService.java#L78-L81)
- **Tiempo de espera:** conexión y lectura con `commerce.integration.timeout.seconds` o, si falta o no es válido, `commerce.integration.timeout.default-seconds` (29 en `application.yml`). El cliente Apache se crea en cada llamada, con un pool de `commerce.integration.pool.max-connections` si `commerce.integration.pool.enabled` es `true`. [HttpClientCommerceConfiguration.java · 39-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/HttpClientCommerceConfiguration.java#L39-L74), [IntegrationTimeoutProperties.java · 32-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/IntegrationTimeoutProperties.java#L32-L65), [application.yml · 69-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L69-L75)

| Cabecera | Origen |
|---|---|
| `Application` | Fijo: `MS_PASARELA_PBG` |
| `idtoken` | El `idtoken` de la petición, cifrado, tal como llegó |
| `Content-Type` | Fijo: `application/json; charset=UTF-8`, del cuerpo |

[UpdateQrProductService.java · 71-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateQrProductService.java#L71-L76), [CommonConstant.java · 113](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L113), [CommonConstant.java · 139](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L139), [RequestHeaders.java · 15-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/request/RequestHeaders.java#L15-L19)

**Estructura · lo que envía al servicio externo**

```json
{
  "data": {
    "product": "PasarelaAPI",
    "model": "Gateway",
    "state": "Solicitado",
    "paymentMethods": ["TC"]
  }
}
```

Todos los valores son fijos. Gson usa los nombres de los campos de `UpdateProductRequestBody` y `Data`, sin anotaciones. [UpdateQrProductService.java · 60-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateQrProductService.java#L60-L69), [CommonConstant.java · 135-138](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L135-L138), [Data.java · 16-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/product/Data.java#L16-L24), [UpdateProductRequestBody.java · 15-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/product/UpdateProductRequestBody.java#L15-L21)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /qr-image/presigned-url` con `idtoken` y `pretty` | [CommerceProfileController.java · 268-287](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L268-L287) |
| Handler | Arma el nombre, firma la URL y, si la tiene, llama a la API de productos | [UploadQrImageHandler.java · 42-63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadQrImageHandler.java#L42-L63) |
| Lectura del token | Lee el claim `custom:commerce` del JWT | [TokenService.java · 27-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L27-L44) |
| Firma de la URL | Firma una URL `PUT` `image/png` en `aws.s3.bucket.qr` | [UploadQrImageService.java · 40-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UploadQrImageService.java#L40-L52) |
| Repositorio S3 | Genera la URL prefirmada con el cliente de S3 en `us-east-1` | [SignedUrlS3Repository.java · 55-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/s3/SignedUrlS3Repository.java#L55-L76), [S3Configuration.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/S3Configuration.java#L26-L29) |
| Registro del producto | Arma cabeceras y body fijos y valida el `stateCode` | [UpdateQrProductService.java · 44-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UpdateQrProductService.java#L44-L91) |
| Cliente externo | Implementa el puerto `UpdateProductConsumer`: hace el `POST` con Apache HttpClient y convierte los fallos en respuesta vacía | [UpdateProductConsumerHttp.java · 60-107](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L60-L107) |
| Respuesta de productos | `UpdateProductResponse`, con un solo campo, `stateCode` | [UpdateProductResponse.java · 15-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/response/UpdateProductResponse.java#L15-L20) |
| Tiempo de espera | Segundos de conexión y lectura del cliente Apache | [HttpClientCommerceConfiguration.java · 48-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/HttpClientCommerceConfiguration.java#L48-L74) |
| Bucket de imágenes QR | Donde se sube la imagen. Ver [Bucket de imágenes QR](../../arquitectura/datos.md#bucket-de-imágenes-qr) | [UploadQrImageService.java · 26-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UploadQrImageService.java#L26-L27) |
| API de productos | Servicio externo que registra el producto. Su URL sale de `api.pasarela.product.host` y `api.pasarela.product.uri.payment` | [UpdateProductConsumerHttp.java · 48-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/consumer/product/UpdateProductConsumerHttp.java#L48-L52) |
