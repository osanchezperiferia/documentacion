---
title: Consultar cuenta
summary: Devuelve, dentro de un token firmado, la cuenta del comercio de la sesión para un sitio, un medio de pago y un producto.
---
# Consultar cuenta

Devuelve la cuenta que el comercio de la sesión guardó para un sitio, un medio de pago y un producto, con su estado. Los datos de la cuenta no van en claro: van dentro de un token firmado. Si no hay cuenta para esa combinación, responde `4004`.

`GET /account?site=&paymentMethod=&product=`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `idtoken` | Sí | Token de la sesión, cifrado con AES. El [filtro de sesión](../index.md#filtro-de-sesión) toma de él el comercio. Sin él, la petición falla con HTTP 500 |
| `Application` | Sí | Aplicación que llama. Tiene que ser uno de los valores, separados por comas, de `header.application`. Si no, la respuesta es `4100` |
| `x-request-id` | No | Solo se escribe en el log |

La documentación OpenAPI pide además `RequestId`, que el código no lee. [AccountController.java · 150-160](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L150-L160), [AccountHandler.java · 71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L71)

### Parámetros

Los tres van en la consulta de la URL y ninguno es obligatorio por sí solo. [AccountController.java · 164-172](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L164-L172)

| Parámetro | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `site` | Texto | No | Sitio de la cuenta. Nulo o vacío se busca como `NULL` |
| `paymentMethod` | Texto | No | Medio de pago de la cuenta. Nulo o vacío se busca como `NULL` |
| `product` | Texto | Según las reglas de abajo | Producto de la cuenta. Para el QR, `QR` |

Reglas de los parámetros. "Nulo" quiere decir que el parámetro no viene. [AccountHandler.java · 76-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L76-L90)

| `site` | `paymentMethod` | `product` | Resultado |
|---|---|---|---|
| Nulo | Nulo | `QR` | Válido: busca la cuenta del QR |
| Nulo | Nulo | Otro valor | `4100` |
| Nulo | Nulo | Nulo | HTTP 500 |
| Vacío | Vacío | Distinto de `QR` | `4100` |
| Viene | Viene | Viene | Válido en cualquier otra combinación, sin revisar que `product` sea de la lista |
| Cualquiera | Cualquiera | Cualquiera | En las demás combinaciones, con alguno nulo: válido si `product` es nulo, vacío o de la lista; si no, `4100` |

**Entrada · lo que recibe**

```text
GET /account?site=1&paymentMethod=TC&product=PasarelaAPI
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | Encontró la cuenta. Responde `data` con el token de la cuenta y su estado |
| 200 | `4100` | `Application` no está en la lista, o los parámetros no cumplen las reglas |
| 200 | `4004` | No hay fila para el comercio, el sitio y el medio de pago, o la fila es de otro producto |
| 500 | — | Faltan los tres parámetros, o la sesión no trae comercio |
| 500 | — | Hay fila de otro producto, `site` no viene y `product` sí; o hay fila, `site` llega vacío y `product` no viene. Ver [Consulta en la tabla de cuentas](#consulta-en-la-tabla-de-cuentas) |
| 500 | — | No se pudo firmar el token de la respuesta |
| 500 | — | `idtoken` no se pudo descifrar. Ver [Filtro de sesión](../index.md#filtro-de-sesión) |

La documentación OpenAPI declara `5005` como error genérico, pero el código nunca lo responde. [AccountController.java · 147](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L147), [CodeStatusConstant.java · 13-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/constant/CodeStatusConstant.java#L13-L18)

`data` tiene estos campos. Los que quedan nulos no aparecen. [ResponseAccountSelected.java · 21-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseAccountSelected.java#L21-L55), [AccountService.java · 84-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L84-L90)

| Campo | Tipo | Qué es |
|---|---|---|
| `stateCode` | Texto | `2000` |
| `data.siteId` | Texto | El `site` de la petición, tal como llegó |
| `data.paymentMethod` | Texto | El `paymentMethod` de la petición, tal como llegó |
| `data.product` | Texto | El `product` de la petición, tal como llegó |
| `data.token` | Texto | Token JWT con el tipo, el número y el banco de la cuenta. Ver [Token de la cuenta](#token-de-la-cuenta) |
| `data.state` | Texto | Estado de la cuenta: `Pendiente` o `Asociada` |

### Ejemplos

**Salida · lo que responde** cuando encuentra la cuenta:

```json
{
  "stateCode": "2000",
  "data": {
    "siteId": "1",
    "paymentMethod": "TC",
    "product": "PasarelaAPI",
    "token": "eyJhbGciOiJIUzUxMiJ9.eyJib2R5Ijp7fX0.firma",
    "state": "Asociada"
  }
}
```

**Salida · lo que responde** cuando no hay cuenta:

```json
{
  "stateCode": "4004"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de la cuenta seleccionada
  autonumber
  participant C as Cliente
  participant F as Filtro de sesión
  participant S as Account Selection
  participant D as Tabla de cuentas
  participant K as AWS KMS
  C->>F: GET /account con idtoken, Application y parámetros
  F->>S: Petición con el comercio del token
  alt Application fuera de la lista o parámetros inválidos
    S-->>C: HTTP 200, stateCode 4100
  else Parámetros válidos
    S->>D: Consulta la fila del comercio, sitio y medio de pago
    D-->>S: La fila, si existe
    S->>K: Pide el material para descifrar el número de cuenta
    alt Fila del mismo producto
      S->>S: Firma el token con la cuenta
      S-->>C: HTTP 200, stateCode 2000 y data
    else Sin fila o de otro producto
      S-->>C: HTTP 200, stateCode 4004
    end
  end
```

**Paso a paso del diagrama**

1. El cliente pide la cuenta con los parámetros. [AccountController.java · 164-172](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L164-L172)
2. El filtro de sesión deja el comercio en la petición, y el controlador llama al handler. [AccountController.java · 174-183](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L174-L183)
3. El handler revisa `Application` y las reglas de los parámetros. Si algo falla, responde `4100`. [AccountHandler.java · 69-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L69-L90)
4. El servicio toma el comercio de la sesión y consulta la fila con la clave completa. [AccountService.java · 73-76](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L73-L76), [AccountIntegrationImpl.java · 99-126](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L99-L126)
5. DynamoDB devuelve la fila, si existe. Ficha en el diccionario de datos: [Tabla de cuentas](../../arquitectura/datos.md#tabla-de-cuentas).
6. El cliente de DynamoDB descifra `accountNumber` con KMS. [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81)
7. Si la fila es del producto pedido, el servicio firma un token con el tipo, el número y el banco. [AccountService.java · 77-82](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L77-L82), [AccountService.java · 97-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L97-L104)
8. Responde `2000` con `data`. [AccountHandler.java · 92-97](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L92-L97)
9. Si no hay fila o es de otro producto, el acceso a DynamoDB lanza `No found Item` y el servicio lo convierte en `4004`. [AccountIntegrationImpl.java · 158-164](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L158-L164), [AccountService.java · 92-94](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L92-L94)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar una cuenta
  A["Llega la petición"] --> A1{"¿idtoken se descifra?"}
  A1 -->|No| E500F["HTTP 500 del filtro de sesión"]
  A1 -->|"Sí, o no viene"| B{"¿Application está en header.application?"}
  B -->|No| R4100A["stateCode 4100"]
  B -->|Sí| C{"¿site y paymentMethod son nulos?"}
  C -->|Sí| C1{"¿product?"}
  C1 -->|Nulo| E500A["HTTP 500"]
  C1 -->|"Distinto de QR"| R4100B["stateCode 4100"]
  C1 -->|QR| K
  C -->|No| D{"¿Vienen los tres?"}
  D -->|Sí| D1{"¿site y paymentMethod vacíos y product distinto de QR?"}
  D1 -->|Sí| R4100C["stateCode 4100"]
  D1 -->|No| K
  D -->|No| D2{"¿product tiene texto y no es de la lista?"}
  D2 -->|Sí| R4100D["stateCode 4100"]
  D2 -->|No| K
  K{"¿La sesión trae comercio?"}
  K -->|No| E500B["HTTP 500"]
  K -->|Sí| Q{"¿Hay fila con la clave?"}
  Q -->|No| R4004A["stateCode 4004"]
  Q -->|Sí| P{"¿Su product es el pedido?"}
  P -->|Sí| T["Firma el token con la cuenta"]
  P -->|No| P1{"¿site y product nulos, o los dos vacíos?"}
  P1 -->|Sí| T
  P1 -->|"No: site nulo con product, o site vacío sin product"| E500C["HTTP 500"]
  P1 -->|No| R4004B["stateCode 4004"]
  T --> T1{"¿Se firmó?"}
  T1 -->|No| E500D["HTTP 500"]
  T1 -->|Sí| R2000["stateCode 2000 con data"]
```

### Consulta en la tabla de cuentas

Consulta con `DynamoDBMapper.query`, con `commerceId` y la condición `EQ` sobre `siteIdpaymentMethod`. Este valor se arma como `<site o NULL>#<paymentMethod o NULL>`. [AccountIntegrationImpl.java · 104-126](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L104-L126)

**Estructura · lo que envía** a la tabla en la consulta, para el ejemplo de entrada:

```json
{
  "commerceId": "COM-001",
  "siteIdpaymentMethod": "1#TC"
}
```

Con la fila que devuelve decide así: [AccountIntegrationImpl.java · 128-164](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L128-L164)

| Caso | Qué hace |
|---|---|
| El `product` de la fila es igual al `product` pedido | Toma la cuenta |
| Es de otro producto, o no tiene, y `site` y `product` no vienen | Toma la cuenta igual |
| Es de otro producto, o no tiene, y `site` y `product` llegaron vacíos | Toma la cuenta igual |
| Es de otro producto, o no tiene, `site` no viene y `product` sí | Falla con HTTP 500, porque el código lee `site` sin revisar que exista |
| Hay fila, `site` llega vacío y `product` no viene | Falla con HTTP 500, porque el código lee `product` sin revisar que exista |
| Cualquier otro caso, o no hay fila | Lanza `No found Item`, que el servicio convierte en `4004` |

> **Por validar.** El segundo y el tercer caso devuelven la cuenta de otro producto, y el cuarto y el quinto fallan con HTTP 500. El código no explica si es lo esperado o si deberían responder `4004`.

Ficha en el diccionario de datos: [Tabla de cuentas](../../arquitectura/datos.md#tabla-de-cuentas).

### Token de la cuenta

El servicio firma el token con `JwtManger.generateToken` de `dale-pasarela-commons`. La clave es `dale.hash` en Base64, y el algoritmo, HS512. Comprobado en `JwtManger.class` de `dale-pasarela-commons-1.2.0.jar`. [AccountService.java · 97-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L97-L104)

El token lleva la cuenta en el claim `body`, la fecha de emisión en `iat` y un identificador aleatorio en `jti`. No lleva vencimiento. Es el mismo formato que leen [Guardar cuenta](guardar-cuenta.md#lectura-del-token-de-la-cuenta) y [Asociar cuenta](asociar-cuenta.md). [AccountEncryptToken.java · 14-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountEncryptToken.java#L14-L20)

| Campo del claim `body` | Tipo | De dónde sale |
|---|---|---|
| `accountType` | Texto | `accountType` de la fila |
| `accountNumber` | Texto | `accountNumber` de la fila, ya descifrado |
| `accountBank` | Texto | `accountEntity` de la fila |

**Estructura · lo que envía** dentro del token, ya decodificado:

```json
{
  "body": {
    "accountType": "CAHO",
    "accountNumber": "1234567890",
    "accountBank": "0001"
  },
  "iat": 1766300000,
  "jti": "00000000-0000-4000-8000-000000000001"
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /account` y pasa las cabeceras y los parámetros al handler | [AccountController.java · 164-183](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L164-L183) |
| Handler | Revisa `Application` y las reglas de los parámetros, y arma la respuesta | [AccountHandler.java · 69-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L69-L98) |
| Validación de cabecera | Compara `Application` con la lista de `header.application` | [HeaderValidator.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L29-L35) |
| Servicio de dominio | Toma el comercio de la sesión, consulta la cuenta y firma el token; convierte la falta de cuenta en `4004` | [AccountService.java · 69-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L69-L104) |
| Adaptador | Pasa la consulta al acceso a DynamoDB | [AccountIntegrationAdapter.java · 43-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AccountIntegrationAdapter.java#L43-L47) |
| Acceso a DynamoDB | Arma la clave, consulta la fila y decide si la toma | [AccountIntegrationImpl.java · 99-167](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L99-L167) |
| Tabla de cuentas | Donde está la cuenta. Ver [Dónde se guarda](index.md#dónde-se-guarda) | [AccountProductCollectDynamoEntity.java · 22-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/AccountProductCollectDynamoEntity.java#L22-L44) |
| AWS KMS | Da el material para descifrar `accountNumber` | [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81) |
| Manejadores de excepciones | Convierten los errores en `4100` y `4004` | [RequiredValueExceptionHandler.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L28-L35), [AccountSelectionExceptionHandler.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AccountSelectionExceptionHandler.java#L28-L32) |
