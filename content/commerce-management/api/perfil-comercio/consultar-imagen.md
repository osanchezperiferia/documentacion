---
title: Consultar imagen del comercio
summary: Devuelve la URL pública de la imagen del comercio del usuario que hace la petición.
---
# Consultar imagen del comercio

Devuelve la dirección pública de la imagen (logo) del comercio del usuario que hace la petición. Solo lee: no cambia nada.

`GET /v1/commerce-profile/image-url`

## Entrada

No lleva parámetros de ruta ni de consulta, ni body.

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token de sesión del usuario, cifrado con AES. De él se toma `cognito:username` para buscar el comercio. Ver [Autenticación y autorización](../index.md#autenticación-y-autorización) |

[CommerceProfileController.java · 242-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L242-L248), [FindImageHandler.java · 40-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindImageHandler.java#L40-L46)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | El comercio tiene imagen. El cuerpo es el texto de la URL: `image.resource` + el `image_url` guardado |
| 400 | — | Falta la cabecera `idtoken`. Respuesta de Micronaut |
| 400 | `"04"` | No hay un comercio para el `cognito:username` del token. `message`: `USERNAME DOES NOT EXIST` |
| 412 | `"05"` | El comercio no tiene `image_url`, o lo tiene vacío. `message`: `COMMERCE DOES NO HAVE IMAGE` |
| 400 | `"INVALID TOKEN"` | El `idtoken` descifrado no es un JWT válido; por ejemplo, no tiene partes separadas por punto y el filtro lo dejó pasar. `message`: `INVALID TOKEN`. El `statusCode` lleva el mensaje, no el código `"11"` |
| 400 | `"01"`, `"02"`, `"03"`, `"04"` o `"06"` | La fila leída del comercio no trae `username`, `department`, `municipality`, `address` o `businessName`. `message`: el del campo, como `DEPARTMENT IS REQUIRED` |
| 412 | `"12"` | Uno de esos campos de la fila trae un símbolo no permitido. `message`: `SOME VALUES HAS SPECIAL CHARACTER` |
| 500 | — | `idtoken` no se pudo descifrar, o ya descifrado tiene dos o más partes separadas por punto y la segunda no es JSON. Lo responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del controlador |
| 500 | — | Falló la consulta a la tabla de comercios u otro error no previsto. Texto plano `Error, please wait a few minutes before you try again.` seguido del mensaje de la excepción |

[UserExistExceptionHandler.java · 27-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/UserExistExceptionHandler.java#L27-L35), [FindImageExceptionHandler.java · 35-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/FindImageExceptionHandler.java#L35-L43), [GeneralExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L39), [CommonState.java · 19-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L19-L20)

El `"INVALID TOKEN"` sale de `TokenService`: si no puede leer el JWT, lanza `TokenInvalidException` con el código y el mensaje de `INVALID_TOKEN`. El constructor los recibe como usuario y estado, y el manejador responde el estado en `statusCode` y en `message`. [TokenService.java · 30-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L30-L34), [TokenService.java · 66-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L66-L72), [TokenInvalidException.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/TokenInvalidException.java#L19-L23), [TokenInvalidExceptionHandler.java · 28-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/TokenInvalidExceptionHandler.java#L28-L33), [CommonState.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L29)

Al leer la fila, el repositorio arma el modelo con el constructor que valida obligatorios y símbolos, y ningún `try` lo envuelve. [CommerceProfileRepositoryDynamodb.java · 104-129](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L104-L129), [CommerceProfileModel.java · 199-209](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L199-L209), [RequiredValueExceptionHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RequiredValueExceptionHandler.java#L30-L35), [InvalidValueExceptionHandler.java · 37-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/InvalidValueExceptionHandler.java#L37-L42)

### Ejemplos

**Salida · lo que responde** cuando el comercio tiene imagen (texto, sin comillas):

```text
https://dominio-de-prueba.com/assets-resources/portal/img-commerce/logo-comercio-prueba.png
```

**Salida · lo que responde** si el comercio no tiene imagen:

```json
{
  "statusCode": "05",
  "message": "COMMERCE DOES NO HAVE IMAGE"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de la imagen del comercio
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant T as Tabla de comercios
  C->>S: GET /image-url con idtoken
  S->>S: Descifra idtoken y lee cognito:username
  S->>T: Busca el comercio por el hash del usuario
  T-->>S: Comercio o nada
  alt No hay comercio
    S-->>C: HTTP 400, statusCode 04
  else Sin image_url
    S-->>C: HTTP 412, statusCode 05
  else Con image_url
    S-->>C: HTTP 200 con image.resource + image_url
  end
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y la pasa al handler. [CommerceProfileController.java · 243-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L243-L248)
2. Descifra el `idtoken` con AES y lee el claim `cognito:username`. [FindImageHandler.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindImageHandler.java#L41-L43)
3. Calcula el SHA-256 del usuario y consulta el índice `username_hash-index`; toma la primera fila. [FindImageHandler.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindImageHandler.java#L45), [CommerceProfileRepositoryDynamodb.java · 148-163](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L148-L163) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
4. Recibe la fila y descifra con RSA cinco datos que este endpoint no usa. [FindImageService.java · 50-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindImageService.java#L50-L53)
5. Si no hay comercio, responde HTTP 400 `"04"`. [FindImageService.java · 58-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindImageService.java#L58-L60)
6. Si `imageUrl` es nulo o vacío, responde HTTP 412 `"05"`. [FindImageService.java · 61-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindImageService.java#L61-L64)
7. Si no, responde el valor de `image.resource` seguido de `imageUrl`. [FindImageService.java · 31-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindImageService.java#L31-L32), [FindImageService.java · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindImageService.java#L55)

`image.resource` está en `application.yml` como `https://${URL_GOU}/assets-resources/portal/img-commerce/`; `URL_GOU` sale del ambiente. [application.yml · 53-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L53-L54)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar la imagen del comercio
  A["Llega la petición"] --> B{"¿Trae idtoken?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| F{"¿El filtro descifra idtoken y lee su carga?"}
  F -->|No| R500F["HTTP 500 del filtro de sesión"]
  F -->|Sí| TK{"¿Es un JWT válido?"}
  TK -->|No| R400T["HTTP 400, statusCode INVALID TOKEN"]
  TK -->|Sí| Q{"¿Respondió la tabla?"}
  Q -->|No| R500["HTTP 500 general"]
  Q -->|Sí| C{"¿Hay comercio para el usuario?"}
  C -->|No| R04["HTTP 400, statusCode 04"]
  C -->|Sí| V{"¿La fila pasa las validaciones del modelo?"}
  V -->|No| RV["HTTP 400 con 01, 02, 03, 04 o 06, o HTTP 412 con 12"]
  V -->|Sí| D{"¿Tiene image_url con valor?"}
  D -->|No| R05["HTTP 412, statusCode 05"]
  D -->|Sí| OK["HTTP 200 con la URL"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /image-url` y pasa la cabecera al handler | [CommerceProfileController.java · 225-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L225-L248) |
| Handler | Descifra el token, lee el usuario y pide la URL con su hash | [FindImageHandler.java · 40-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/FindImageHandler.java#L40-L46) |
| Lectura del token | Lee el claim `cognito:username` del JWT | [TokenService.java · 27-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L27-L44) |
| Servicio de dominio | Busca la fila, valida que exista y tenga imagen y arma la URL | [FindImageService.java · 49-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/FindImageService.java#L49-L65) |
| Repositorio | Consulta el índice `username_hash-index` de `dale-portal_businesses` | [CommerceProfileRepositoryDynamodb.java · 146-163](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L146-L163) |
| Tabla de comercios | De donde sale `image_url`. Ver [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios) | [CommerceProfileTableDynamodb.java · 151](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L151) |
