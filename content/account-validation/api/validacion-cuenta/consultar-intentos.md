---
title: Consultar intentos
summary: Dice cuántas validaciones fallidas lleva el comercio de idtoken en un producto, si está bloqueado y cuánto falta para que venza el último fallo.
---
# Consultar intentos

Dice cuántas validaciones de cuenta fallidas lleva el comercio del usuario en un producto y si quedó bloqueado. Sirve para mostrar al usuario cuántos intentos le quedan o cuánto tiempo falta. El comercio sale del token `idtoken`; el producto llega como parámetro. Cuando la petición llega al código, responde HTTP 200 y el resultado va en `stateCode`.

`GET /account/validate-retries`

## Entrada

No recibe body.

### Cabeceras

`idtoken` es obligatoria: si falta, Micronaut responde HTTP 400 sin llegar al controlador. El servicio no la usa directamente: el comercio sale del atributo que deja el filtro de sesión. La documentación OpenAPI pide también `Application`, pero el código no la lee. [ValidateAccountController.java · 103-127](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L103-L127), [ValidateRetriesService.java · 38-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L38-L48)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. El filtro de sesión toma de él el comercio (`custom:commerce`). Ver [Filtro de sesión](../index.md#filtro-de-sesión) | `<idtoken cifrado>` |

### Parámetros

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `product` | Texto | Sí | Parámetro de la consulta (query). Producto: `QR`, `Link`, `PasarelaWebCheckout`, `PasarelaAPI`, `MicrositioAbierto` o `MicrositioCerrado`, con esas mayúsculas. Otro valor da `4100` | `QR` |

Si falta, Micronaut responde HTTP 400; si llega vacío, también, por la validación `@NotBlank`. [ValidateAccountController.java · 125](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L125), [ValidateRetriesMapper.java · 20-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/mapper/ValidateRetriesMapper.java#L20-L23), [Product.java · 11-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/enums/Product.java#L11-L36)

**Entrada · lo que recibe**

```
GET /account/validate-retries?product=QR
idtoken: <idtoken cifrado>
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Todas las respuestas del código son HTTP 200 con un objeto que tiene `stateCode` y, solo en el éxito, `data`. Los casos de HTTP 400 y 500 de Micronaut y del filtro de sesión están en esa página. [GenericData.java · 23-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/GenericData.java#L23-L30)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | Hay fila de intentos para el comercio y el producto |
| 200 | `4004` | No hay fila: el comercio no tiene validaciones fallidas en ese producto |
| 200 | `4100` | `product` no es uno de los productos válidos |
| 200 | `5005` | La petición no trae el comercio del token, porque no llegó `idtoken` válido o no tiene `custom:commerce`, o falló DynamoDB |

[ValidateRetriesService.java · 36-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L36-L102), [ValidateRetriesHandler.java · 30-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateRetriesHandler.java#L30-L33), [RequiredValueExceptionHandler.java · 26-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L26-L33)

El servicio también responde `4100` si `product` llega nulo o vacío, pero ese caso no ocurre: Micronaut y el mapper lo rechazan antes. [ValidateRetriesService.java · 42-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L42-L47), [ValidateRetriesService.java · 91-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L91-L93)

Cuando el `stateCode` es `2000`, `data` trae:

| Campo | Tipo | Qué es |
|---|---|---|
| `retries` | Número | Validaciones fallidas (`attempts` de la fila) |
| `locked` | Booleano | Si el comercio está bloqueado en el producto (`blocked` de la fila) |
| `timerLock` | Número | Si está bloqueado, segundos que faltan para `expiration`; puede ser negativo si ya pasó. Si no, `0` |

[ResponseValidateRetries.java · 17-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/retries/ResponseValidateRetries.java#L17-L27), [ValidateRetriesService.java · 76-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L76-L81), `RetryService.class` en `dale-pasarela-commons-1.1.0-6.jar`

El campo del bloqueo se declara `isLocked`, pero en el JSON se llama `locked`. Lombok genera para él el método `isLocked()`, y Jackson toma el nombre de ese método sin el `is`. No se probó con una llamada. [ResponseValidateRetries.java · 17-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/retries/ResponseValidateRetries.java#L17-L26)

### Ejemplos

**Salida · lo que responde** cuando el comercio está bloqueado. Los valores son de ejemplo:

```json
{
  "stateCode": "2000",
  "data": {
    "retries": 3,
    "locked": true,
    "timerLock": 540
  }
}
```

**Salida · lo que responde** cuando el comercio no tiene validaciones fallidas en el producto:

```json
{
  "stateCode": "4004"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de los intentos fallidos de un comercio
  autonumber
  participant C as Cliente
  participant F as Filtro de sesión
  participant S as Account Validation
  participant D as Tabla de intentos
  C->>F: GET con idtoken y product
  F->>S: Petición con el comercio del token
  S->>S: Valida product
  S->>S: Toma el comercio de la petición
  S->>D: Lee la fila del comercio y AccountValidate más el producto
  D-->>S: Intentos, bloqueo y vencimiento
  S-->>C: HTTP 200 con stateCode y data
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` con `idtoken` y `product`. Si falta alguno, Micronaut responde HTTP 400. [ValidateAccountController.java · 116-128](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L116-L128)
2. El filtro de sesión descifra `idtoken` y deja `custom:commerce` en la petición; si no puede, responde HTTP 500. Ver [Filtro de sesión](../index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
3. El handler revisa que `product` sea un producto válido; si no, responde `4100`. [ValidateRetriesHandler.java · 30-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateRetriesHandler.java#L30-L33), [ValidateRetriesMapper.java · 20-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/mapper/ValidateRetriesMapper.java#L20-L23)
4. El servicio toma el comercio con `SessionBean.getCommerceId()`. Si no está, responde `5005`. [ValidateRetriesService.java · 95-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L95-L102), [ValidateRetriesService.java · 58-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L58-L64)
5. Pide a la librería la fila del comercio y del proceso `AccountValidate<product>`. [ValidateRetriesService.java · 67-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L67-L71) Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).
6. Recibe la fila. Si no existe, responde `4004`; si DynamoDB falla, `5005`. [ValidateRetriesService.java · 72-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L72-L88)
7. Responde HTTP 200 con `2000` y los intentos, el bloqueo y el tiempo restante. [ValidateRetriesService.java · 74-83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L74-L83)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar los intentos de un comercio
  A["Llega la petición"] --> B{"¿Trae idtoken y product no vacíos?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿El filtro descifra idtoken?"}
  C -->|No| R500["HTTP 500 del filtro"]
  C -->|Sí| D{"¿product es un producto válido?"}
  D -->|No| E4100["4100"]
  D -->|Sí| E{"¿La petición trae el comercio del token?"}
  E -->|No| E5005["5005"]
  E -->|Sí| F{"¿DynamoDB responde?"}
  F -->|No| E5005
  F -->|Sí| G{"¿Existe la fila?"}
  G -->|No| E4004["4004"]
  G -->|Sí| H{"¿Está bloqueada?"}
  H -->|Sí| R2000B["2000 con locked true y timerLock"]
  H -->|No| R2000["2000 con locked false y timerLock 0"]
```

### Lectura de la tabla de intentos

La hace `RetryService.getRetryAttempts` de la librería `dale-pasarela-commons`, con `load` de `DynamoDBMapper` sobre `dale-process_retries`. La clave es el comercio del token y el proceso `AccountValidate` seguido del producto. El endpoint no escribe en la tabla. Comprobado en `RetryService.class` de `dale-pasarela-commons-1.1.0-6.jar`. [ValidateRetriesService.java · 67-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L67-L71), [UtilConstant.java · 30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/constant/UtilConstant.java#L30)

| Atributo | Qué hace con él |
|---|---|
| `attempts` | Va a `retries` |
| `blocked` | Va a `locked` |
| `expiration` | Si `blocked` es `true`, la librería le resta la hora actual en segundos y el resultado va a `timerLock` |

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` y deja el comercio en la petición. Está en la librería de cifrado | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar` |
| Controlador | Recibe el `GET` en un hilo de entrada y salida, con `@InboundTrace`, y espera el resultado del handler | [ValidateAccountController.java · 116-128](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L116-L128) |
| Handler | Valida el producto y llama al servicio | [ValidateRetriesHandler.java · 18-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateRetriesHandler.java#L18-L34) |
| Mapper | Revisa que el producto sea válido | [ValidateRetriesMapper.java · 15-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/mapper/ValidateRetriesMapper.java#L15-L24), [ArgumentValidator.java · 45-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/validator/ArgumentValidator.java#L45-L49) |
| Servicio de intentos | Toma el comercio del token, lee la fila y arma la respuesta | [ValidateRetriesService.java · 27-103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateRetriesService.java#L27-L103) |
| Manejador de excepciones | Convierte la `RequiredValueException` en `4100` | [RequiredValueExceptionHandler.java · 20-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L20-L33) |
| Respuesta | `stateCode` y `data` con `retries`, `locked` y `timerLock` | [GenericData.java · 23-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/GenericData.java#L23-L30), [ResponseValidateRetries.java · 17-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/retries/ResponseValidateRetries.java#L17-L27) |
