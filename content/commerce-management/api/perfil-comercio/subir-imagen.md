---
title: Subir imagen del comercio
summary: Devuelve una URL prefirmada para subir la imagen del comercio al bucket, borra la imagen anterior y guarda el nombre nuevo en la tabla de comercios.
---
# Subir imagen del comercio

Prepara la carga de la imagen (logo) del comercio del usuario que hace la petición. Borra la imagen anterior, guarda el nombre de la nueva en el perfil del comercio y devuelve una URL temporal con la que se sube el archivo al bucket. El servicio no recibe el archivo: solo entrega la URL.

`POST /v1/commerce-profile/upload-image`

## Entrada

No lleva parámetros de ruta ni de consulta.

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token de sesión del usuario, cifrado con AES. De él se toma `cognito:username` para buscar el comercio. Ver [Autenticación y autorización](../index.md#autenticación-y-autorización) |

[CommerceProfileController.java · 218-222](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L218-L222), [UploadImageHandler.java · 76-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L76-L78)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `imageName` | Texto | Sí | Nombre del archivo en el bucket, como `logo-comercio.png`. Se usa tal como llega: el servicio no le agrega prefijo ni revisa su extensión. Nulo o vacío responde HTTP 400 `"08"` |

[ImageData.java · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/ImageData.java#L22-L24), [ImageModel.java · 25-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/ImageModel.java#L25-L28)

**Entrada · lo que recibe**

```json
{
  "imageName": "logo-comercio-prueba.png"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Se firmó la URL y se guardó el nombre nuevo. El cuerpo es el texto de la URL prefirmada |
| 400 | — | Falta la cabecera `idtoken` o la petición llegó sin body. Respuesta de Micronaut |
| 400 | `"04"` | No hay un comercio para el `cognito:username` del token. `message`: `USERNAME DOES NOT EXIST`. Envía el evento de analítica de fallo |
| 400 | `"08"` | `imageName` llegó nulo o vacío. `message`: `IMAGE NAME IS REQUIRED`. Para entonces la imagen anterior ya se borró del bucket |
| 400 | `"INVALID TOKEN"` | El `idtoken` descifrado no es un JWT válido; por ejemplo, no tiene partes separadas por punto y el filtro lo dejó pasar. `message`: `INVALID TOKEN`. El `statusCode` lleva el mensaje, no el código `"11"` |
| 400 | `"01"`, `"02"`, `"03"`, `"04"` o `"06"` | La fila leída del comercio no trae `username`, `department`, `municipality`, `address` o `businessName`. No envía evento de analítica. `message`: el del campo, como `DEPARTMENT IS REQUIRED` |
| 412 | `"12"` | Uno de esos campos de la fila trae un símbolo no permitido. `message`: `SOME VALUES HAS SPECIAL CHARACTER` |
| 500 | — | S3 rechazó la firma de la URL. Envía el evento de analítica de fallo. Responde un error 500 propio de Micronaut, sin el cuerpo del servicio ni el `statusCode` `"06"`. Ver el aviso de abajo |
| 500 | — | `idtoken` no se pudo descifrar, o ya descifrado tiene dos o más partes separadas por punto y la segunda no es JSON. Lo responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del controlador |
| 500 | — | Falló la consulta o la actualización en la tabla de comercios, o cualquier otro error no previsto. Texto plano `Error, please wait a few minutes before you try again.` seguido del mensaje de la excepción |

[UserExistExceptionHandler.java · 27-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UserExistExceptionHandler.java#L27-L35), [RequiredValueExceptionHandler.java · 28-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RequiredValueExceptionHandler.java#L28-L35), [GeneralExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L39), [CommonState.java · 19-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L19-L24), [CommerceProfileExceptionState.java · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommerceProfileExceptionState.java#L24)

El `"INVALID TOKEN"` sale de `TokenService`: si no puede leer el JWT, lanza `TokenInvalidException` con el código y el mensaje de `INVALID_TOKEN`. El constructor los recibe como usuario y estado, y el manejador responde el estado en `statusCode` y en `message`. [TokenService.java · 30-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L30-L34), [TokenService.java · 66-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L66-L72), [TokenInvalidException.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/TokenInvalidException.java#L19-L23), [TokenInvalidExceptionHandler.java · 28-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/TokenInvalidExceptionHandler.java#L28-L33), [CommonState.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L29)

Al leer la fila, el repositorio arma el modelo con el constructor que valida obligatorios y símbolos, y ningún `try` lo envuelve. [CommerceProfileRepositoryDynamodb.java · 104-129](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L104-L129), [CommerceProfileModel.java · 199-209](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L199-L209), [RequiredValueExceptionHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RequiredValueExceptionHandler.java#L30-L35), [InvalidValueExceptionHandler.java · 37-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/InvalidValueExceptionHandler.java#L37-L42)

La excepción de firma (`ImageException`) tiene dos manejadores con las mismas anotaciones y sin `@Primary`, `@Replaces` ni `@Order`: `ImageExceptionHandler` (HTTP 400) y `UploadImageExceptionHandler` (HTTP 500). Con Micronaut 3.6.0, al buscar el manejador encuentra dos candidatos iguales y lanza `NonUniqueBeanException`, así que no gana ninguno. El cliente recibe un error 500 propio de Micronaut, sin el cuerpo del servicio ni el `statusCode` `"06"`. [ImageExceptionHandler.java · 21-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ImageExceptionHandler.java#L21-L24), [ImageExceptionHandler.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/ImageExceptionHandler.java#L36), [UploadImageExceptionHandler.java · 21-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UploadImageExceptionHandler.java#L21-L24), [UploadImageExceptionHandler.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UploadImageExceptionHandler.java#L36), [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/gradle.properties#L11)

La sesión del usuario nunca hace fallar la petición: si el servicio de sesión no responde o su respuesta no se lee, sigue con datos `NOT FOUND` para la analítica (ver [Llamada al servicio de sesión](#llamada-al-servicio-de-sesión)).

### Ejemplos

**Salida · lo que responde** cuando todo sale bien (texto, sin comillas):

```text
https://bucket-de-prueba.s3.amazonaws.com/logo-comercio-prueba.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=600&X-Amz-Signature=0000
```

**Salida · lo que responde** si el usuario no tiene comercio:

```json
{
  "statusCode": "04",
  "message": "USERNAME DOES NOT EXIST"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Preparación de la carga de la imagen del comercio
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant SS as Servicio de sesión
  participant T as Tabla de comercios
  participant B as Bucket de imágenes
  participant Q as Cola de analítica
  C->>S: POST /upload-image con idtoken e imageName
  S->>S: Descifra idtoken y lee cognito:username
  S->>SS: GET sesión del usuario
  SS-->>S: Datos de la sesión (o NOT FOUND si falla)
  S->>T: Busca el comercio por el hash del usuario
  T-->>S: Comercio o nada
  alt No hay comercio
    S->>Q: Evento de fallo
    S-->>C: HTTP 400, statusCode 04
  else Hay comercio
    opt Tiene imageUrl
      S->>B: Borra la imagen anterior
    end
    alt imageName vacío
      S-->>C: HTTP 400, statusCode 08
    else imageName válido
      S->>B: Firma una URL PUT para imageName
      alt Falla la firma
        S->>Q: Evento de fallo
        S-->>C: HTTP 500 de Micronaut, sin statusCode 06
      else Firmada
        S->>T: Actualiza la fila con image_url = imageName
        S->>Q: Evento de éxito
        S-->>C: HTTP 200 con la URL prefirmada
      end
    end
  end
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y el body y los pasa al handler. [CommerceProfileController.java · 218-223](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L218-L223)
2. Descifra el `idtoken` con AES y lee el claim `cognito:username` del JWT. [UploadImageHandler.java · 76-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L76-L78), [TokenService.java · 28-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L28-L44)
3. Pide la sesión del usuario con el token ya descifrado. [UploadImageHandler.java · 81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L81)
4. Si la llamada falla o su respuesta no se lee, usa `NOT FOUND` en `userId`, `ipAddress`, `sessionId`, `userAgent` y `email`. Con esos datos arma el evento de fallo. [UserCacheService.java · 40-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/usercache/UserCacheService.java#L40-L60), [UploadImageHandler.java · 82-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L82-L83)
5. Calcula el SHA-256 del usuario y consulta el índice `username_hash-index` de la tabla; toma la primera fila. [UploadImageHandler.java · 85-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L85-L87), [CommerceProfileRepositoryDynamodb.java · 148-163](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L148-L163) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
6. La tabla devuelve la fila. El servicio descifra con RSA `adminEmail`, `adminPhoneNumber`, `agreementId`, `athConnectionKey` y `bondingEntity` sobre el mismo objeto. [CommerceFindImageService.java · 41-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceFindImageService.java#L41-L47), [RsaDecipherDataCommerceUtil.java · 32-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L32-L65)
7. Si no hay comercio, envía el evento de fallo con el detalle `error` = `USERNAME DOES NOT EXIST`. [CommerceFindImageService.java · 49-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceFindImageService.java#L49-L59)
8. Y responde HTTP 400 con `statusCode` `"04"`. [UserExistExceptionHandler.java · 27-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UserExistExceptionHandler.java#L27-L35)
9. Si la fila tiene `imageUrl`, borra ese objeto del bucket de la propiedad `aws.s3.bucket`. Un error de S3 solo se registra en el log. [UploadImageHandler.java · 91-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L91-L94), [DeleteImageService.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/DeleteImageService.java#L19-L31), [DeleteImageS3Repository.java · 33-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/s3/DeleteImageS3Repository.java#L33-L42) Ficha en el diccionario de datos: [Bucket de imágenes del comercio](../../arquitectura/datos.md#bucket-de-imágenes-del-comercio).
10. Si `imageName` es nulo o vacío, responde HTTP 400 `"08"`. La imagen anterior ya se borró y la fila sigue apuntando a ella. [UploadImageHandler.java · 96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L96), [ImageModel.java · 25-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/ImageModel.java#L25-L28), [ArgumentValidator.java · 44-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L44-L49)
11. Firma una URL `PUT` para la clave `imageName` en el bucket `aws.s3.bucket`, con vencimiento de `commerce.image.expirationMinutes` minutos desde ahora. [UploadImageService.java · 30-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UploadImageService.java#L30-L51), [SignedUrlS3Repository.java · 36-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/s3/SignedUrlS3Repository.java#L36-L53), [SignedUrlS3Repository.java · 70-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/s3/SignedUrlS3Repository.java#L70-L76)
12. Si S3 rechaza la firma (`AmazonServiceException`), envía el evento de fallo con `error` = `ERROR WHEN SIGN THE URL`. [UploadImageService.java · 52-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UploadImageService.java#L52-L61)
13. Lanza `ImageException` con `"06"`, pero el cliente recibe un error 500 propio de Micronaut, porque la excepción tiene dos manejadores iguales (ver el aviso de Respuestas). [UploadImageService.java · 63](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UploadImageService.java#L63)
14. Pone `imageName` en `imageUrl` y actualiza la fila con `updateItem` (ver [Qué guarda en la tabla](#qué-guarda-en-la-tabla)). [UploadImageHandler.java · 101-102](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L101-L102), [CommerceUploadImageService.java · 32-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceUploadImageService.java#L32-L34), [CommerceProfileRepositoryDynamodb.java · 167-173](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L167-L173) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
15. Envía el evento de éxito, sin detalles. [UploadImageHandler.java · 105-108](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L105-L108)
16. Responde la URL prefirmada como texto. [UploadImageHandler.java · 110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L110)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al preparar la carga de la imagen del comercio
  A["Llega la petición"] --> B{"¿Trae idtoken y body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| F{"¿El filtro descifra idtoken y lee su carga?"}
  F -->|No| R500F["HTTP 500 del filtro de sesión"]
  F -->|Sí| TK{"¿Es un JWT válido?"}
  TK -->|No| R400T["HTTP 400, statusCode INVALID TOKEN"]
  TK -->|Sí| S["Pide la sesión; si falla, usa NOT FOUND"]
  S --> C{"¿Hay comercio para el usuario?"}
  C -->|No| R04["Evento de fallo y HTTP 400, statusCode 04"]
  C -->|Sí| V{"¿La fila pasa las validaciones del modelo?"}
  V -->|No| RV["HTTP 400 con 01, 02, 03, 04 o 06, o HTTP 412 con 12"]
  V -->|Sí| D{"¿Tiene imageUrl?"}
  D -->|Sí| DEL["Borra la imagen anterior del bucket"]
  D -->|No| E
  DEL --> E{"¿imageName tiene valor?"}
  E -->|No| R08["HTTP 400, statusCode 08"]
  E -->|Sí| G{"¿S3 firmó la URL?"}
  G -->|No| R06["Evento de fallo y HTTP 500 de Micronaut"]
  G -->|Sí| H{"¿Se actualizó la tabla?"}
  H -->|No| R500["HTTP 500 general"]
  H -->|Sí| OK["Evento de éxito y HTTP 200 con la URL"]
```

### Qué guarda en la tabla

Actualiza la fila del comercio con `updateItem`, con todos los campos del perfil y `image_url` = `imageName`. No actualiza la [caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio). [CommerceProfileRepositoryDynamodb.java · 175-210](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L175-L210)

> **Importante.** Antes de guardar, `CommerceUploadImageService` vuelve a descifrar los cinco datos que ya se descifraron al leer la fila. La librería de cifrado descarta cada valor que no logra descifrar, así que los cinco quedan nulos.

`updateItem` del cliente mejorado de DynamoDB, sin `ignoreNulls`, quita de la fila los atributos nulos. Por eso, al subir una imagen se borran de la fila `admin_email`, `admin_phone_number`, `agreement_id`, `ath_connection_key` y `bonding_entity`. [CommerceFindImageService.java · 43-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceFindImageService.java#L43-L44), [CommerceUploadImageService.java · 32-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceUploadImageService.java#L32-L34), [RsaDecipherDataCommerceUtil.java · 57-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L57-L62)

Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).

### Llamada al servicio de sesión

- **Método y URL:** `GET` a `${api.portal.security}` + `/v1/security-layer/session/user-from-cache`. La propiedad no está en el repositorio: sale de Parameter Store. [UserCacheConsumer.java · 15-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/consumer/UserCacheConsumer.java#L15-L19)
- **Qué lee de la respuesta:** el JSON de la sesión, convertido a `UserCacheModel`. Este endpoint usa `userId`, `sessionId`, `ipAddress` y `userAgent` para los eventos de analítica. [UserCacheService.java · 43-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/usercache/UserCacheService.java#L43-L49), [CommerceAnalyticEventFactory.java · 47-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceAnalyticEventFactory.java#L47-L59)
- **Si falla:** cualquier error, incluida una respuesta que no es JSON, se cambia por `NOT FOUND` en `userId`, `ipAddress`, `sessionId`, `userAgent` y `email`. Una respuesta vacía da un modelo sin datos. [UserCacheService.java · 45-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/usercache/UserCacheService.java#L45-L59)
- **Tiempo de espera:** el de las integraciones, `commerce.integration.timeout.seconds` o, si falta o no es válido, `commerce.integration.timeout.default-seconds` (29 en `application.yml`). [MicronautHttpClientTimeoutListener.java · 26-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/MicronautHttpClientTimeoutListener.java#L26-L32), [IntegrationTimeoutProperties.java · 32-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/IntegrationTimeoutProperties.java#L32-L65)

| Cabecera | Origen |
|---|---|
| `idtoken` | El `idtoken` de la petición ya descifrado con AES (el JWT), no el cifrado que llegó |

### Mensaje a la cola de analítica

Lo envía la librería `dale-portal-lib-analytics-queuer` (`AnalyticMessageService`) a la cola de la propiedad `aws.sqs.analytic-queue`, por defecto `dale-portal-sqs-analytics-kinesis-sender`. El servicio arma el cuerpo, `AnalyticMessageData`. [AnalyticEventLibrary.java · 49-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L49-L90)

Se envía un evento de fallo si no hay comercio o si falla la firma, y uno de éxito al final. Código, nemónico y nombre salen de `application.yml`: `320000`, `UPLOAD_COMMERCE_IMG` y `Upload commerce image`. [application.yml · 63-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L63-L65)

| Campo | Tipo | Qué es |
|---|---|---|
| `version` | Texto | `analytics-logging.version` (`1.0`) |
| `eventCode` | Número | `320000` |
| `eventName` | Texto | `Upload commerce image` |
| `eventMnemonic` | Texto | `UPLOAD_COMMERCE_IMG` |
| `timestamp` | Fecha | Momento del envío |
| `result` | Booleano | `false` en el fallo, `true` en el éxito |
| `details` | Lista | En el fallo, un elemento `error` con el mensaje (`USERNAME DOES NOT EXIST` o `ERROR WHEN SIGN THE URL`). En el éxito, vacía |
| `audit.application` | Texto | `analytics-logging.application-name` (`COMMERCE_MANAGEMENT`) |
| `audit.clientIdType` | Texto | Los dos primeros caracteres de `userId` de la sesión, en mayúsculas |
| `audit.clientId` | Texto | `userId` de la sesión sin sus dos primeros caracteres |
| `audit.channel` | Texto | `analytics-logging.channel` (`PORTAL`) |
| `audit.requestId` | Texto | UUID nuevo |
| `audit.ipAddress` | Texto | `ipAddress` de la sesión |
| `audit.sessionId` | Texto | `sessionId` de la sesión |
| `source.userAgent` | Texto | `userAgent` de la sesión |

**Estructura · lo que envía** (evento de fallo porque S3 rechazó la firma)

```json
{
  "version": "1.0",
  "eventCode": 320000,
  "eventName": "Upload commerce image",
  "eventMnemonic": "UPLOAD_COMMERCE_IMG",
  "timestamp": "2026-01-15T10:00:00.000+0000",
  "result": false,
  "details": [
    { "key": "error", "value": "ERROR WHEN SIGN THE URL" }
  ],
  "audit": {
    "application": "COMMERCE_MANAGEMENT",
    "clientIdType": "CC",
    "clientId": "1000000001",
    "channel": "PORTAL",
    "requestId": "e4eaaaf2-0000-4000-8000-000000000001",
    "ipAddress": "0.0.0.0",
    "sessionId": "sesion-prueba-001"
  },
  "source": {
    "userAgent": "Mozilla/5.0"
  }
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /upload-image` y pasa la cabecera y el body al handler | [CommerceProfileController.java · 204-223](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L204-L223) |
| Handler | Orquesta los pasos: token, sesión, búsqueda, borrado, firma, guardado y analítica | [UploadImageHandler.java · 74-111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/UploadImageHandler.java#L74-L111) |
| Descifrado AES | Descifra el `idtoken` con la librería de cifrado | [AESDecryptionLibrary.java · 31-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L31-L43) |
| Lectura del token | Lee un claim del JWT; si no es un JWT, lanza `TokenInvalidException` | [TokenService.java · 27-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L27-L44) |
| Hash del usuario | SHA-256 del `cognito:username`, con el que se consulta el índice | [SHA256EncryptionLibrary.java · 31-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L31-L43) |
| Sesión del usuario | Pide la sesión al servicio de sesión; nunca falla | [UserCacheService.java · 39-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/usercache/UserCacheService.java#L39-L60) |
| Eventos de analítica | Arma los eventos de éxito y fallo con los datos de la sesión | [CommerceAnalyticEventFactory.java · 47-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceAnalyticEventFactory.java#L47-L67) |
| Búsqueda del comercio | Lee la fila por el hash, descifra cinco datos y responde `"04"` si no existe | [CommerceFindImageService.java · 40-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceFindImageService.java#L40-L59) |
| Borrado de la imagen anterior | Borra el objeto `imageUrl` del bucket `aws.s3.bucket`; ignora los errores | [DeleteImageService.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/DeleteImageService.java#L19-L31) |
| Validación del nombre | Exige `imageName` con valor al crear `ImageModel` | [ImageFactory.java · 18-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/ImageFactory.java#L18-L20) |
| Firma de la URL | Firma una URL `PUT` con el vencimiento de `commerce.image.expirationMinutes` | [UploadImageService.java · 47-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/UploadImageService.java#L47-L65) |
| Guardado del nombre | Vuelve a descifrar el modelo y actualiza la fila | [CommerceUploadImageService.java · 31-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceUploadImageService.java#L31-L34) |
| Repositorio | Consulta el índice `username_hash-index` y actualiza la fila de `dale-portal_businesses` | [CommerceProfileRepositoryDynamodb.java · 146-173](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L146-L173) |
| Repositorio S3 | Borra objetos y firma URLs con el cliente de S3 en `us-east-1` | [SignedUrlS3Repository.java · 34-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/s3/SignedUrlS3Repository.java#L34-L53), [S3Configuration.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/aws/S3Configuration.java#L26-L29) |
| Analítica | Convierte el evento en `AnalyticMessageData` y lo entrega a la librería | [AnalyticEventLibrary.java · 49-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L49-L90) |
| Tabla de comercios | Donde queda `image_url`. Ver [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios) | [CommerceProfileTableDynamodb.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L22-L23) |
| Bucket de imágenes del comercio | Donde se sube la imagen. Propiedad `aws.s3.bucket`. Ver [Bucket de imágenes del comercio](../../arquitectura/datos.md#bucket-de-imágenes-del-comercio) | [application.yml · 40-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L40-L41) |
