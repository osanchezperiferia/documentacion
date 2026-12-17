---
title: Consultar datos del QR
summary: Devuelve el dato guardado para generar el QR del comercio del usuario que hace la petición.
---
# Consultar datos del QR

Devuelve el dato con el que se genera la imagen QR del comercio del usuario que hace la petición: el valor guardado en `qr_data`. Solo lee: no cambia nada.

`POST /v1/commerce-profile/qr-image`

Es un `POST` sin body. La misma ruta con `GET` es otro endpoint: [Consultar imagen QR](consultar-imagen-qr.md).

## Entrada

No lleva parámetros de ruta ni de consulta, ni body.

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token de sesión del usuario, cifrado con AES. De él se toma `cognito:username` para buscar el comercio. Ver [Autenticación y autorización](../index.md#autenticación-y-autorización) |

[CommerceProfileController.java · 261-266](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L261-L266), [QrCommerceDataHandler.java · 53-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QrCommerceDataHandler.java#L53-L59)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Hay un comercio para el usuario. Responde `data` con el `qr_data` guardado, o `null` si no tiene |
| 400 | — | Falta la cabecera `idtoken`. Respuesta de Micronaut |
| 400 | `"INVALID TOKEN"` | El `idtoken` descifrado no es un JWT válido; por ejemplo, no tiene partes separadas por punto y el filtro lo dejó pasar. `message`: `INVALID TOKEN`. El `statusCode` lleva el mensaje, no el código `"11"` |
| 400 | `"01"`, `"02"`, `"03"`, `"04"` o `"06"` | La fila leída del comercio no trae `username`, `department`, `municipality`, `address` o `businessName`. `message`: el del campo, como `DEPARTMENT IS REQUIRED` |
| 412 | `"12"` | Uno de esos campos de la fila trae un símbolo no permitido. `message`: `SOME VALUES HAS SPECIAL CHARACTER` |
| 500 | — | `idtoken` no se pudo descifrar, o ya descifrado tiene dos o más partes separadas por punto y la segunda no es JSON. Lo responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del controlador |
| 500 | — | No hay un comercio para el `cognito:username` del token. Texto plano `Error, please wait a few minutes before you try again.` seguido del mensaje de la `NullPointerException` |
| 500 | — | Falló la consulta a la tabla de comercios u otro error no previsto. Mismo texto plano, seguido del mensaje de la excepción |

[GeneralExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L39)

El `"INVALID TOKEN"` sale de `TokenService`: si no puede leer el JWT, lanza `TokenInvalidException` con el código y el mensaje de `INVALID_TOKEN`. El constructor los recibe como usuario y estado, y el manejador responde el estado en `statusCode` y en `message`. [TokenService.java · 30-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L30-L34), [TokenService.java · 66-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L66-L72), [TokenInvalidException.java · 19-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/TokenInvalidException.java#L19-L23), [TokenInvalidExceptionHandler.java · 28-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/TokenInvalidExceptionHandler.java#L28-L33), [CommonState.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L29)

Al leer la fila, el repositorio arma el modelo con el constructor que valida obligatorios y símbolos, y ningún `try` lo envuelve. [CommerceProfileRepositoryDynamodb.java · 104-129](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L104-L129), [CommerceProfileModel.java · 199-209](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L199-L209), [RequiredValueExceptionHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RequiredValueExceptionHandler.java#L30-L35), [InvalidValueExceptionHandler.java · 37-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/InvalidValueExceptionHandler.java#L37-L42)

Este endpoint no valida que el comercio exista. Sin comercio, la búsqueda devuelve nulo y leer `qrData` de ese nulo lanza una `NullPointerException`, que responde el manejador general. [QrCommerceDataService.java · 40-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QrCommerceDataService.java#L40-L46), [RsaDecipherDataCommerceUtil.java · 32-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L32-L33)

### Ejemplos

**Salida · lo que responde** cuando el comercio tiene dato de QR:

```json
{
  "data": "00020101021226300014CO.PRUEBA.QR0108PRUEBA01"
}
```

**Salida · lo que responde** cuando el comercio no tiene `qr_data`:

```json
{
  "data": null
}
```

`data` sale siempre, aunque sea nulo, por `@JsonInclude(ALWAYS)`. Es una excepción a la regla de omitir los campos sin valor. [QrCommerceData.java · 18-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/QrCommerceData.java#L18-L26)

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta del dato del QR del comercio
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant T as Tabla de comercios
  C->>S: POST /qr-image con idtoken
  S->>S: Descifra idtoken y lee cognito:username
  S->>T: Busca el comercio por el hash del usuario
  T-->>S: Comercio o nada
  alt No hay comercio
    S-->>C: HTTP 500 general
  else Hay comercio
    S-->>C: HTTP 200 con data = qr_data
  end
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y la pasa al handler. [CommerceProfileController.java · 250-266](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L250-L266)
2. Descifra el `idtoken` con AES y lee el claim `cognito:username`. [QrCommerceDataHandler.java · 54-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QrCommerceDataHandler.java#L54-L56)
3. Calcula el SHA-256 del usuario y consulta el índice `username_hash-index`; toma la primera fila. [QrCommerceDataHandler.java · 58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QrCommerceDataHandler.java#L58), [CommerceProfileRepositoryDynamodb.java · 148-163](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L148-L163) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
4. Recibe la fila y descifra con RSA cinco datos que este endpoint no usa. [QrCommerceDataService.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QrCommerceDataService.java#L41-L43)
5. Sin comercio, falla con `NullPointerException` y responde HTTP 500. [QrCommerceDataService.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QrCommerceDataService.java#L45)
6. Con comercio, responde `data` con el valor de `qrData` tal como está en la fila. [QrCommerceDataService.java · 45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QrCommerceDataService.java#L45)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar el dato del QR
  A["Llega la petición"] --> B{"¿Trae idtoken?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| F{"¿El filtro descifra idtoken y lee su carga?"}
  F -->|No| R500F["HTTP 500 del filtro de sesión"]
  F -->|Sí| TK{"¿Es un JWT válido?"}
  TK -->|No| R400T["HTTP 400, statusCode INVALID TOKEN"]
  TK -->|Sí| Q{"¿Respondió la tabla?"}
  Q -->|No| R500["HTTP 500 general"]
  Q -->|Sí| C{"¿Hay comercio para el usuario?"}
  C -->|No| R500N["HTTP 500 general, NullPointerException"]
  C -->|Sí| V{"¿La fila pasa las validaciones del modelo?"}
  V -->|No| RV["HTTP 400 con 01, 02, 03, 04 o 06, o HTTP 412 con 12"]
  V -->|Sí| OK["HTTP 200 con data = qr_data, o null"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /qr-image` y pasa la cabecera al handler | [CommerceProfileController.java · 250-266](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L250-L266) |
| Handler | Descifra el token, lee el usuario y pide el dato con su hash | [QrCommerceDataHandler.java · 53-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/QrCommerceDataHandler.java#L53-L59) |
| Lectura del token | Lee el claim `cognito:username` del JWT | [TokenService.java · 27-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/TokenService.java#L27-L44) |
| Servicio de dominio | Busca la fila y devuelve su `qrData`, sin validar que exista | [QrCommerceDataService.java · 39-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/QrCommerceDataService.java#L39-L46) |
| Respuesta | `QrCommerceData`, con un solo campo, `data`, que sale aunque sea nulo | [QrCommerceData.java · 18-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/QrCommerceData.java#L18-L26) |
| Repositorio | Consulta el índice `username_hash-index` de `dale-portal_businesses` | [CommerceProfileRepositoryDynamodb.java · 146-163](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L146-L163) |
| Tabla de comercios | De donde sale `qr_data`. Ver [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios) | [CommerceProfileTableDynamodb.java · 211](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L211) |
