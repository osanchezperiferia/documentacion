---
title: Asociar cuenta
summary: Pasa a estado Asociada la cuenta guardada del comercio de la sesión y actualiza su número.
---
# Asociar cuenta

Pasa a estado `Asociada` una cuenta que el comercio de la sesión ya guardó con [Guardar cuenta](guardar-cuenta.md). La cuenta tiene que existir para el mismo sitio, medio de pago y producto. Además del estado, cambia el número de cuenta por el que llega.

`PUT /account`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `idtoken` | Sí | Token de la sesión, cifrado con AES. El [filtro de sesión](../index.md#filtro-de-sesión) toma de él el comercio. Sin él, la respuesta es `4105` |
| `Application` | Sí | Aplicación que llama. Tiene que ser uno de los valores, separados por comas, de `header.application`. Si no, la respuesta es `4100` |
| `Content-Type` | Sí | `application/json` |
| `x-request-id` | No | Solo se escribe en el log |

[AccountController.java · 111-120](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L111-L120), [AccountHandler.java · 61-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L61-L67)

### Body

Es el mismo body de [Guardar cuenta](guardar-cuenta.md#body), con las mismas reglas de `product`, `site` y `paymentMethod`, más el campo `state`. [AccountProduct.java · 93-99](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L93-L99)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `data` | Objeto | Sí | Los datos de la cuenta. Si falta, la petición falla con HTTP 500 |
| `data.token` | Texto | Sí | Token JWT con la cuenta, o `DALE`. Ver [Lectura del token de la cuenta](guardar-cuenta.md#lectura-del-token-de-la-cuenta). De la cuenta solo se guarda el número |
| `data.accountNumber` | Texto | Solo si `token` es `DALE` | Número de la cuenta DALE |
| `data.product` | Texto | Según las reglas | El producto de la cuenta guardada |
| `data.site` | Texto | Según las reglas | El sitio de la cuenta guardada |
| `data.paymentMethod` | Texto | Según las reglas | El medio de pago de la cuenta guardada |
| `data.state` | Texto | Sí | Nuevo estado. Solo acepta `Asociada`, exacto; otro valor o ninguno responde `4100` |

**Entrada · lo que recibe**

```json
{
  "data": {
    "site": "1",
    "paymentMethod": "TC",
    "product": "PasarelaAPI",
    "token": "eyJhbGciOiJIUzUxMiJ9.eyJib2R5Ijp7fX0.firma",
    "state": "Asociada"
  }
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | La cuenta quedó `Asociada`, con el número que llegó |
| 200 | `4100` | `Application` no está en la lista, `token` llegó vacío, no se cumplen las reglas de `product`, `site` y `paymentMethod`, falta el número, el banco o el tipo de la cuenta, o `state` no es `Asociada` |
| 200 | `4122` | El token de la cuenta no se pudo leer |
| 200 | `4105` | La sesión no trae comercio; no hay cuenta guardada para ese comercio, sitio, medio de pago y producto; o falló la consulta o el guardado |
| 400 | — | La petición llegó sin body o con un JSON inválido |
| 500 | — | Falta `data` o `data.token`, o el token es válido pero no trae la cuenta en `body` |
| 500 | — | `idtoken` no se pudo descifrar. Ver [Filtro de sesión](../index.md#filtro-de-sesión) |

La documentación OpenAPI declara `5000` como error genérico, pero el código nunca lo responde: cualquier error del servicio es `4105`. [AccountController.java · 108](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L108), [AccountService.java · 60-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L60-L67)

El servicio no revisa el estado anterior: una cuenta que ya estaba `Asociada` se vuelve a asociar y responde `2000`.

### Ejemplos

**Salida · lo que responde** cuando se asocia:

```json
{
  "stateCode": "2000"
}
```

**Salida · lo que responde** cuando no hay cuenta guardada:

```json
{
  "stateCode": "4105"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Asociación de la cuenta seleccionada
  autonumber
  participant C as Cliente
  participant F as Filtro de sesión
  participant S as Account Selection
  participant D as Tabla de cuentas
  participant K as AWS KMS
  C->>F: PUT /account con idtoken, Application y body
  F->>S: Petición con el comercio del token
  alt Application fuera de la lista, datos inválidos o state distinto de Asociada
    S-->>C: HTTP 200, stateCode 4100
  else Token de la cuenta ilegible
    S-->>C: HTTP 200, stateCode 4122
  else Datos válidos
    S->>D: Consulta la fila del comercio, sitio y medio de pago
    D-->>S: La fila, si existe
    alt Hay fila del mismo producto, o el body no trae site ni product
      S->>K: Pide el material para descifrar y volver a cifrar el número
      S->>D: Guarda la fila con estado Asociada, si sigue existiendo
      S-->>C: HTTP 200, stateCode 2000
    else Sin comercio, sin fila, de otro producto o falla
      S-->>C: HTTP 200, stateCode 4105
    end
  end
```

**Paso a paso del diagrama**

1. El cliente envía la cuenta y el estado nuevo. [AccountController.java · 121-126](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L121-L126)
2. El filtro de sesión deja el comercio en la petición, y el controlador llama al handler. [AccountController.java · 128-136](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L128-L136)
3. El handler revisa `Application`; el modelo revisa las reglas, los datos de la cuenta y que `state` sea `Asociada`. Si algo falla, responde `4100`. [AccountHandler.java · 61-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L61-L67), [AccountProduct.java · 93-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L93-L96)
4. Si el token de la cuenta no se puede leer, responde `4122`. [AccountMapper.java · 58-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/mapper/AccountMapper.java#L58-L68)
5. El servicio toma el comercio de la sesión y consulta la fila con la clave completa. [AccountService.java · 60-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L60-L63), [AccountIntegrationImpl.java · 79-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L79-L84)
6. DynamoDB devuelve la fila; el cliente descifra `accountNumber` con KMS. [AccountIntegrationImpl.java · 125-126](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L125-L126) Ficha en el diccionario de datos: [Tabla de cuentas](../../arquitectura/datos.md#tabla-de-cuentas).
7. Para guardar, el cliente pide a KMS el material para cifrar el número nuevo. [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81)
8. Guarda la fila con la condición de que exista con el mismo comercio y la misma clave de ordenamiento. [AccountIntegrationImpl.java · 66-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L66-L77), [AccountIntegrationImpl.java · 90-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L90-L93)
9. Responde `2000`. [AccountHandler.java · 65-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L65-L66)
10. Si la sesión no trae comercio, no hay fila, la fila es de otro producto (salvo que el body no traiga `site` ni `product`) o algo falla, el acceso a DynamoDB lanza un error que el servicio convierte en `4105`. [AccountIntegrationImpl.java · 86-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L86-L96), [AccountService.java · 64-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L64-L66)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al asociar una cuenta
  A["Llega la petición"] --> A1{"¿idtoken se descifra?"}
  A1 -->|No| E500F["HTTP 500 del filtro de sesión"]
  A1 -->|"Sí, o no viene"| B{"¿Trae un body JSON?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Application está en header.application?"}
  C -->|No| R4100A["stateCode 4100"]
  C -->|Sí| D{"¿Llegan data y token?"}
  D -->|No| E500A["HTTP 500"]
  D -->|Sí| E{"¿Se obtiene la cuenta del token o de DALE?"}
  E -->|"Token vacío"| R4100B["stateCode 4100"]
  E -->|"Token ilegible"| R4122["stateCode 4122"]
  E -->|"Token sin cuenta en body"| E500B["HTTP 500"]
  E -->|Sí| I{"¿Cumple las reglas y trae número, banco y tipo?"}
  I -->|No| R4100C["stateCode 4100"]
  I -->|Sí| S{"¿state es Asociada?"}
  S -->|No| R4100D["stateCode 4100"]
  S -->|Sí| K{"¿La sesión trae comercio?"}
  K -->|No| R4105A["stateCode 4105"]
  K -->|Sí| Q{"¿Hay fila con la clave?"}
  Q -->|No| R4105B["stateCode 4105"]
  Q -->|Sí| P{"¿Su product es el del body?"}
  P -->|Sí| L["Guarda la fila Asociada, con condición de que exista"]
  P -->|No| P1{"¿site y product sin valor, o los dos vacíos?"}
  P1 -->|Sí| L2["Guarda la fila Asociada sin product"]
  P1 -->|No| R4105D["stateCode 4105"]
  L --> M{"¿Se guardó?"}
  L2 --> M
  M -->|No| R4105C["stateCode 4105"]
  M -->|Sí| R2000["stateCode 2000"]
```

### Consulta y guardado en la tabla de cuentas

Primero consulta la fila con la misma consulta de [Consultar cuenta](consultar-cuenta.md#consulta-en-la-tabla-de-cuentas), con el `site`, el `paymentMethod` y el `product` del body. Si no hay fila, no guarda. Si la fila es de otro producto, tampoco guarda, salvo un caso: el body llega sin `site` ni `product`, o con los dos vacíos. Entonces toma la fila de cualquier producto. [AccountIntegrationImpl.java · 79-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L79-L88)

Después guarda con `save`, `SaveBehavior.PUT` y una condición: que exista la fila con ese `commerceId` y ese `siteIdpaymentMethod`. La fila nueva toma cada dato de aquí: [AccountIntegrationImpl.java · 183-208](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L183-L208)

| Atributo | Valor que guarda |
|---|---|
| `commerceId` | El comercio de la sesión |
| `siteIdpaymentMethod` | `<site o NULL>#<paymentMethod o NULL>` del body |
| `product` | El de la fila que ya existía. Queda sin valor si el body no trae `site` ni `product`, o los trae vacíos |
| `accountType` | El de la fila que ya existía. El tipo del token no se usa |
| `accountEntity` | El de la fila que ya existía. El banco del token no se usa |
| `accountNumber` | El del token, o el del body si `token` es `DALE`, cifrado |
| `stateBond` | `Asociada` |

En ese caso, la consulta arma la cuenta sin `product`, y el guardado escribe la fila sin él: la fila pierde su producto. [AccountIntegrationImpl.java · 146-157](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L146-L157), [AccountIntegrationImpl.java · 193](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L193)

> **Por validar.** Asociar sin `site` ni `product` toma la cuenta de cualquier producto y le borra el producto. El código no explica si es lo esperado.

**Estructura · lo que envía** a la tabla para el ejemplo de entrada:

```json
{
  "commerceId": "COM-001",
  "siteIdpaymentMethod": "1#TC",
  "product": "PasarelaAPI",
  "accountType": "CAHO",
  "accountNumber": "<cifrado con KMS>",
  "accountEntity": "0001",
  "stateBond": "Asociada"
}
```

Ficha en el diccionario de datos: [Tabla de cuentas](../../arquitectura/datos.md#tabla-de-cuentas).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `PUT /account` y pasa las cabeceras y el body al handler | [AccountController.java · 121-136](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L121-L136) |
| Handler | Revisa `Application`, arma el modelo en modo actualización y llama al servicio | [AccountHandler.java · 61-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L61-L67) |
| Validación de cabecera | Compara `Application` con la lista de `header.application` | [HeaderValidator.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L29-L35) |
| Mapper | Arma la cuenta DALE o lee la cuenta del token | [AccountMapper.java · 39-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/mapper/AccountMapper.java#L39-L75) |
| Modelo `AccountProduct` | Aplica las reglas del body y exige `state` igual a `Asociada` | [AccountProduct.java · 52-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L52-L106) |
| Servicio de dominio | Toma el comercio de la sesión y pide la actualización; convierte cualquier error en `4105` | [AccountService.java · 58-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L58-L67) |
| Adaptador | Pasa el modelo a `AccountProductDTO` con el comercio | [AccountIntegrationAdapter.java · 37-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AccountIntegrationAdapter.java#L37-L41) |
| Acceso a DynamoDB | Consulta la fila y la guarda con condición | [AccountIntegrationImpl.java · 60-97](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L60-L97), [AccountIntegrationImpl.java · 183-208](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L183-L208) |
| Tabla de cuentas | Donde está la cuenta. Ver [Dónde se guarda](index.md#dónde-se-guarda) | [AccountProductCollectDynamoEntity.java · 22-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/AccountProductCollectDynamoEntity.java#L22-L44) |
| AWS KMS | Da el material para descifrar y cifrar `accountNumber` | [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81) |
| Manejadores de excepciones | Convierten los errores en `4100`, `4122` y `4105` | [RequiredValueExceptionHandler.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L28-L35), [JwtExceptionHandler.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/exception/handler/JwtExceptionHandler.java#L29-L35), [AccountSelectionExceptionHandler.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AccountSelectionExceptionHandler.java#L28-L32) |
