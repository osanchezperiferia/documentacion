---
title: Consultar cuenta del QR
summary: Devuelve en claro el tipo, el número y el banco de la cuenta del QR del comercio que llega en la cabecera id.
---
# Consultar cuenta del QR

Devuelve la cuenta del QR de un comercio: el tipo, el número y el banco, en claro. El comercio llega en la cabecera `id`, sin sesión. No revisa el estado de la cuenta: la devuelve esté `Pendiente` o `Asociada`.

`GET /account/commerce`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `id` | Sí | Comercio dueño de la cuenta. Si falta, Micronaut responde HTTP 400 |

No pide `idtoken` ni `Application`. Si llega `idtoken`, igual pasa por el [filtro de sesión](../index.md#filtro-de-sesión). No tiene documentación OpenAPI. [AccountController.java · 193-198](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L193-L198)

**Entrada · lo que recibe**

```text
GET /account/commerce
id: COM-001
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Cuerpo | Cuándo ocurre |
|---|---|---|
| 200 | La cuenta | Hay fila del QR para el comercio |
| 200 | `{"stateCode":"No found Item"}` | No hay fila con la clave `NULL#NULL` para el comercio |
| 400 | Error de Micronaut | Falta la cabecera `id` |
| 500 | Error de Micronaut | La fila con la clave `NULL#NULL` es de otro producto o no tiene producto |
| 500 | JSON del filtro de sesión | Llega una cabecera `idtoken` que no se descifra. Ver [Filtro de sesión](../index.md#filtro-de-sesión) |

El mensaje `No found Item` llega como `stateCode` porque el manejador pone ahí el mensaje de la excepción. En [Consultar cuenta](consultar-cuenta.md) ese mismo caso se convierte en `4004`, pero aquí no pasa por el servicio. [AccountSelectionExceptionHandler.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AccountSelectionExceptionHandler.java#L28-L32), [AccountIntegrationImpl.java · 162-164](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L162-L164)

Cuando sale bien, responde la cuenta sin `stateCode`. [AccountEncryptToken.java · 14-20](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountEncryptToken.java#L14-L20)

| Campo | Tipo | Qué es |
|---|---|---|
| `accountType` | Texto | Tipo de la cuenta |
| `accountNumber` | Texto | Número de la cuenta, descifrado |
| `accountBank` | Texto | Banco de la cuenta, tomado de `accountEntity` |

> **Por validar.** Este endpoint responde el número de cuenta en claro y sin sesión, y el error de cuenta inexistente es `No found Item` en lugar de un código. El código no explica si es lo esperado.

### Ejemplos

**Salida · lo que responde** cuando hay cuenta:

```json
{
  "accountType": "SDA",
  "accountNumber": "3001234567",
  "accountBank": "DALE"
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
  accTitle: Consulta de la cuenta del QR de un comercio
  autonumber
  participant C as Cliente
  participant S as Account Selection
  participant D as Tabla de cuentas
  participant K as AWS KMS
  C->>S: GET /account/commerce con la cabecera id
  S->>D: Consulta la fila del comercio con la clave NULL#NULL
  D-->>S: La fila, si existe
  S->>K: Pide el material para descifrar el número de cuenta
  alt Fila del QR
    S-->>C: HTTP 200 con la cuenta en claro
  else Sin fila
    S-->>C: HTTP 200, stateCode No found Item
  else Fila de otro producto
    S-->>C: HTTP 500
  end
```

**Paso a paso del diagrama**

1. El cliente pide la cuenta con el comercio en `id`. [AccountController.java · 193-198](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L193-L198)
2. El handler consulta directamente el adaptador, sin sitio ni medio de pago y con el producto `QR`. [CommerceHandler.java · 25-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/CommerceHandler.java#L25-L28)
3. DynamoDB devuelve la fila, si existe. [AccountIntegrationImpl.java · 113-126](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L113-L126)
4. El cliente de DynamoDB descifra `accountNumber` con KMS. [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81)
5. Si la fila es del QR, el handler responde el tipo, el número y el banco. [CommerceHandler.java · 30-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/CommerceHandler.java#L30-L34)
6. Si no hay fila, el acceso a DynamoDB lanza `No found Item`, que llega como `stateCode`. [AccountIntegrationImpl.java · 162-164](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L162-L164)
7. Si la fila es de otro producto, el código lee `site`, que es nulo, y falla con HTTP 500. [AccountIntegrationImpl.java · 146-147](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L146-L147)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar la cuenta del QR
  A["Llega la petición"] --> A1{"¿Llega idtoken y no se descifra?"}
  A1 -->|Sí| E500F["HTTP 500 del filtro de sesión"]
  A1 -->|No| B{"¿Trae la cabecera id?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C["Consulta id con la clave NULL#NULL"]
  C --> D{"¿Hay fila?"}
  D -->|No| RNF["stateCode No found Item"]
  D -->|Sí| E{"¿Su product es QR?"}
  E -->|No| E500["HTTP 500"]
  E -->|Sí| R200["HTTP 200 con la cuenta en claro"]
```

### Consulta en la tabla de cuentas

Es la misma consulta de [Consultar cuenta](consultar-cuenta.md#consulta-en-la-tabla-de-cuentas), con `site` y `paymentMethod` nulos y `product` igual a `QR`. [CommerceHandler.java · 27-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/CommerceHandler.java#L27-L28)

**Estructura · lo que envía** a la tabla en la consulta, para el ejemplo de entrada:

```json
{
  "commerceId": "COM-001",
  "siteIdpaymentMethod": "NULL#NULL"
}
```

Ficha en el diccionario de datos: [Tabla de cuentas](../../arquitectura/datos.md#tabla-de-cuentas).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `GET /account/commerce` con la cabecera `id` | [AccountController.java · 193-198](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L193-L198) |
| Handler de comercio | Consulta la cuenta del QR por el adaptador y arma la respuesta | [CommerceHandler.java · 25-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/CommerceHandler.java#L25-L35) |
| Adaptador | Pasa la consulta al acceso a DynamoDB | [AccountIntegrationAdapter.java · 43-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AccountIntegrationAdapter.java#L43-L47) |
| Acceso a DynamoDB | Arma la clave, consulta la fila y decide si la toma | [AccountIntegrationImpl.java · 99-167](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L99-L167) |
| Tabla de cuentas | Donde está la cuenta. Ver [Dónde se guarda](index.md#dónde-se-guarda) | [AccountProductCollectDynamoEntity.java · 22-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/AccountProductCollectDynamoEntity.java#L22-L44) |
| AWS KMS | Da el material para descifrar `accountNumber` | [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81) |
| Manejador de excepciones | Convierte `No found Item` en el `stateCode` de la respuesta | [AccountSelectionExceptionHandler.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AccountSelectionExceptionHandler.java#L28-L32) |
