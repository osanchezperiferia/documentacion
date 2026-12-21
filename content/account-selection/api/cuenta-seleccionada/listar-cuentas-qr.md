---
title: Listar cuentas del QR
summary: Devuelve, como lista de tokens firmados, la cuenta del QR del comercio que llega en la cabecera id.
---
# Listar cuentas del QR

Devuelve la cuenta del QR de un comercio como una lista de tokens firmados, con el tipo, el número y el banco de la cuenta. El comercio llega en la cabecera `id`, sin sesión. La lista tiene como mucho un token, porque cada comercio tiene una sola fila del QR.

`GET /account/commerce/accounts`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `id` | Sí | Comercio dueño de la cuenta. Si falta, Micronaut responde HTTP 400 |

No pide `idtoken` ni `Application`. Si llega `idtoken`, igual pasa por el [filtro de sesión](../index.md#filtro-de-sesión). [AccountController.java · 212-218](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L212-L218)

**Entrada · lo que recibe**

```text
GET /account/commerce/accounts
id: COM-001
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Cuerpo | Cuándo ocurre |
|---|---|---|
| 200 | La lista de tokens | Hay fila del QR para el comercio |
| 200 | `{"stateCode":"No found Item"}` | No hay fila con la clave `NULL#NULL` para el comercio |
| 400 | Error de Micronaut | Falta la cabecera `id` |
| 500 | Error de Micronaut | La fila con la clave `NULL#NULL` es de otro producto o no tiene producto |
| 500 | Error de Micronaut | No se pudo firmar el token |
| 500 | JSON del filtro de sesión | Llega una cabecera `idtoken` que no se descifra. Ver [Filtro de sesión](../index.md#filtro-de-sesión) |

La documentación OpenAPI declara `2000`, `4004` y `5005`, pero el endpoint no responde ninguno de esos códigos. [AccountController.java · 200-210](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L200-L210)

Cuando sale bien, responde la lista sin `stateCode`. [AccountListDto.java · 8-12](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/dto/AccountListDto.java#L8-L12)

| Campo | Tipo | Qué es |
|---|---|---|
| `tokens` | Lista de textos | Tokens JWT con la cuenta. Tienen el formato de [Token de la cuenta](consultar-cuenta.md#token-de-la-cuenta) |

### Ejemplos

**Salida · lo que responde** cuando hay cuenta:

```json
{
  "tokens": [
    "eyJhbGciOiJIUzUxMiJ9.eyJib2R5Ijp7fX0.firma"
  ]
}
```

**Salida · lo que responde** cuando no hay cuenta:

```json
{
  "stateCode": "No found Item"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Lista de cuentas del QR de un comercio
  autonumber
  participant C as Cliente
  participant S as Account Selection
  participant D as Tabla de cuentas
  participant K as AWS KMS
  C->>S: GET /account/commerce/accounts con la cabecera id
  S->>D: Consulta la fila del comercio con la clave NULL#NULL
  D-->>S: La fila, si existe
  S->>K: Pide el material para descifrar el número de cuenta
  alt Fila del QR
    S->>S: Firma un token con la cuenta
    S-->>C: HTTP 200 con la lista de tokens
  else Sin fila
    S-->>C: HTTP 200, stateCode No found Item
  else Fila de otro producto
    S-->>C: HTTP 500
  end
```

**Paso a paso del diagrama**

1. El cliente pide las cuentas con el comercio en `id`. [AccountController.java · 213-218](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L213-L218)
2. El handler consulta directamente el adaptador, sin sitio ni medio de pago y con el producto `QR`. [CommerceHandler.java · 37-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/CommerceHandler.java#L37-L40)
3. DynamoDB devuelve la fila, si existe. [AccountIntegrationImpl.java · 113-126](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L113-L126)
4. El cliente de DynamoDB descifra `accountNumber` con KMS. [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81)
5. Si la fila es del QR, el handler firma un token por cuenta con `dale.hash`. [CommerceHandler.java · 42-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/CommerceHandler.java#L42-L57)
6. Responde la lista de tokens. [CommerceHandler.java · 59-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/CommerceHandler.java#L59-L61)
7. Si no hay fila, el acceso a DynamoDB lanza `No found Item`, que llega como `stateCode`. [AccountIntegrationImpl.java · 162-164](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L162-L164)
8. Si la fila es de otro producto, el código lee `site`, que es nulo, y falla con HTTP 500. [AccountIntegrationImpl.java · 146-147](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L146-L147)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al listar las cuentas del QR
  A["Llega la petición"] --> A1{"¿Llega idtoken y no se descifra?"}
  A1 -->|Sí| E500F["HTTP 500 del filtro de sesión"]
  A1 -->|No| B{"¿Trae la cabecera id?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C["Consulta id con la clave NULL#NULL"]
  C --> D{"¿Hay fila?"}
  D -->|No| RNF["stateCode No found Item"]
  D -->|Sí| E{"¿Su product es QR?"}
  E -->|No| E500A["HTTP 500"]
  E -->|Sí| F["Firma un token con la cuenta"]
  F --> G{"¿Se firmó?"}
  G -->|No| E500B["HTTP 500"]
  G -->|Sí| R200["HTTP 200 con la lista de tokens"]
```

### Consulta en la tabla de cuentas

Es la misma consulta de [Consultar cuenta del QR](consultar-cuenta-qr.md#consulta-en-la-tabla-de-cuentas): el comercio de `id` con la clave `NULL#NULL` y el producto `QR`. [CommerceHandler.java · 39-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/CommerceHandler.java#L39-L40)

Ficha en el diccionario de datos: [Tabla de cuentas](../../arquitectura/datos.md#tabla-de-cuentas).

### Firma de los tokens

El handler firma con `JwtManger.generateToken` de `dale-pasarela-commons` y la clave `dale.hash`, igual que [Consultar cuenta](consultar-cuenta.md#token-de-la-cuenta). Si la firma falla, lanza `TokenException`, que ningún manejador convierte: la respuesta es HTTP 500. [CommerceHandler.java · 42-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/CommerceHandler.java#L42-L57)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /account/commerce/accounts` con la cabecera `id` | [AccountController.java · 200-218](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L200-L218) |
| Handler de comercio | Consulta la cuenta del QR por el adaptador y firma los tokens | [CommerceHandler.java · 37-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/CommerceHandler.java#L37-L62) |
| Adaptador | Pasa la consulta al acceso a DynamoDB | [AccountIntegrationAdapter.java · 43-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AccountIntegrationAdapter.java#L43-L47) |
| Acceso a DynamoDB | Arma la clave, consulta la fila y decide si la toma | [AccountIntegrationImpl.java · 99-167](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L99-L167) |
| Tabla de cuentas | Donde está la cuenta. Ver [Dónde se guarda](index.md#dónde-se-guarda) | [AccountProductCollectDynamoEntity.java · 22-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/AccountProductCollectDynamoEntity.java#L22-L44) |
| AWS KMS | Da el material para descifrar `accountNumber` | [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81) |
| Manejador de excepciones | Convierte `No found Item` en el `stateCode` de la respuesta | [AccountSelectionExceptionHandler.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AccountSelectionExceptionHandler.java#L28-L32) |
