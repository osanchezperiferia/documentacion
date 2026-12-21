---
title: Guardar cuenta
summary: Guarda en estado Pendiente la cuenta que el comercio de la sesión eligió para un producto.
---
# Guardar cuenta

Guarda la cuenta que el comercio de la sesión eligió para un producto, un sitio y un medio de pago, con estado `Pendiente`. La cuenta llega dentro de un token firmado o, si es de DALE, solo con su número. Si ya había una cuenta con la misma clave, la reemplaza.

`POST /account`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `idtoken` | Sí | Token de la sesión, cifrado con AES. El [filtro de sesión](../index.md#filtro-de-sesión) toma de él el comercio. Sin él, la respuesta es `4105` |
| `Application` | Sí | Aplicación que llama. Tiene que ser uno de los valores, separados por comas, de `header.application`. Si no, la respuesta es `4100` |
| `Content-Type` | Sí | `application/json` |
| `x-request-id` | No | Solo se escribe en el log |

La documentación OpenAPI pide además `RequestId`, que el código no lee. [AccountController.java · 66-76](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L66-L76), [HeaderValidator.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L29-L35)

### Body

Los datos van dentro de `data`. [GenericDataRequest.java · 20-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/data/GenericDataRequest.java#L20-L23), [RequestAccountProduct.java · 25-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/data/request/RequestAccountProduct.java#L25-L61)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `data` | Objeto | Sí | Los datos de la cuenta. Si falta, la petición falla con HTTP 500 |
| `data.token` | Texto | Sí | Token JWT con la cuenta, firmado con `dale.hash`, o el texto `DALE`, sin importar mayúsculas, para una cuenta DALE. Si falta, falla con HTTP 500; si llega vacío, `4100`. Ver [Lectura del token de la cuenta](#lectura-del-token-de-la-cuenta) |
| `data.accountNumber` | Texto | Solo si `token` es `DALE` | Número de la cuenta DALE. Con otro token no se usa |
| `data.product` | Texto | Según las reglas de abajo | Producto: `QR`, `Link`, `PasarelaWebCheckout`, `PasarelaAPI`, `MicrositioAbierto` o `MicrositioCerrado` |
| `data.site` | Texto | Según las reglas de abajo | Sitio del comercio. Va en la clave de la fila |
| `data.paymentMethod` | Texto | Según las reglas de abajo | Medio de pago. Va en la clave de la fila |
| `data.state` | Texto | No | No se usa: la cuenta siempre se guarda como `Pendiente` |

Reglas de `product`, `site` y `paymentMethod`. "Vacío" quiere decir sin texto o solo con espacios. Si una combinación no las cumple, la respuesta es `4100`. [AccountProduct.java · 55-86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L55-L86), [ArgumentValidator.java · 26-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L26-L70)

| `product` | `site` | `paymentMethod` | Resultado |
|---|---|---|---|
| `QR` | Nulo o vacío | Nulo o vacío | Válido. La clave es `NULL#NULL`, salvo que lleguen solo con espacios |
| `QR` | Con texto | Cualquiera | `4100` |
| `QR` | Cualquiera | Con texto | `4100` |
| Otro, con texto | Nulo o vacío | Cualquiera | `4100` |
| Otro, con texto | Con texto | Vacío | `4100` |
| Otro, con texto | Con texto | Con texto | Válido si `product` es de la lista; si no, `4100` |
| Otro, con texto | Con texto | Nulo | Válido, sin revisar que `product` sea de la lista |
| Nulo | Con texto | Cualquiera | `4100` |
| Nulo | Nulo o vacío | Cualquiera | Válido. La fila queda sin `product` |

Con `product` igual a `""`, la respuesta es `4100` solo si `site` no es nulo ni `""` y `paymentMethod` no es nulo. En los demás casos es válido. [AccountProduct.java · 59-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L59-L68)

La clave pone `NULL` solo si `site` o `paymentMethod` llegan nulos o `""`. Las reglas quitan los espacios, pero la clave no: un `site` con solo espacios va así en la clave. [AccountIntegrationImpl.java · 210-220](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L210-L220)

Después, la cuenta tiene que traer número, banco y tipo; si falta uno, la respuesta es `4100`. Con `DALE`, el banco y el tipo los pone el servicio. [AccountProduct.java · 89-91](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L89-L91)

**Entrada · lo que recibe** con un token de cuenta:

```json
{
  "data": {
    "site": "1",
    "paymentMethod": "TC",
    "product": "PasarelaAPI",
    "token": "eyJhbGciOiJIUzUxMiJ9.eyJib2R5Ijp7fX0.firma"
  }
}
```

**Entrada · lo que recibe** con una cuenta DALE para el QR:

```json
{
  "data": {
    "product": "QR",
    "token": "DALE",
    "accountNumber": "3001234567"
  }
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | La cuenta se guardó en estado `Pendiente`. Si ya había una fila con la misma clave, la reemplazó |
| 200 | `4100` | `Application` no está en la lista, `token` llegó vacío, no se cumplen las reglas de `product`, `site` y `paymentMethod`, o falta el número, el banco o el tipo de la cuenta |
| 200 | `4122` | El token de la cuenta no se pudo leer: firma inválida, vencido, mal formado o con una cuenta que no se puede convertir |
| 200 | `4105` | La sesión no trae comercio, o falló el guardado en DynamoDB o en KMS |
| 400 | — | La petición llegó sin body o con un JSON inválido |
| 500 | — | Falta `data` o `data.token`, o el token es válido pero no trae la cuenta en `body` |
| 500 | — | `idtoken` no se pudo descifrar. Ver [Filtro de sesión](../index.md#filtro-de-sesión) |

La documentación OpenAPI describe `4105` como "la cuenta ya existe", pero el código no lo revisa: guarda con `PUT` y reemplaza la fila. `4105` es cualquier error del guardado. [AccountController.java · 62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L62), [AccountService.java · 48-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L48-L55)

### Ejemplos

**Salida · lo que responde** cuando se guarda:

```json
{
  "stateCode": "2000"
}
```

**Salida · lo que responde** cuando falla el guardado:

```json
{
  "stateCode": "4105"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Guardado de la cuenta seleccionada
  autonumber
  participant C as Cliente
  participant F as Filtro de sesión
  participant S as Account Selection
  participant K as AWS KMS
  participant D as Tabla de cuentas
  C->>F: POST /account con idtoken, Application y body
  F->>S: Petición con el comercio del token
  alt Application fuera de la lista o datos inválidos
    S-->>C: HTTP 200, stateCode 4100
  else Token de la cuenta ilegible
    S-->>C: HTTP 200, stateCode 4122
  else Datos válidos
    S->>K: Pide el material para cifrar el número de cuenta
    S->>D: Guarda la fila con estado Pendiente
    alt Se guardó
      S-->>C: HTTP 200, stateCode 2000
    else Sin comercio en la sesión o falló el guardado
      S-->>C: HTTP 200, stateCode 4105
    end
  end
```

**Paso a paso del diagrama**

1. El cliente envía la cuenta. [AccountController.java · 77-86](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L77-L86)
2. El filtro de sesión descifra `idtoken` y deja el comercio en la petición. El controlador pasa las cabeceras a un mapa con nombres en minúsculas y llama al handler. [AccountController.java · 88-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L88-L96), [AccountController.java · 185-191](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L185-L191)
3. El handler revisa `Application`, y el modelo revisa las reglas del body y los datos de la cuenta. Si algo falla, responde `4100`. [AccountHandler.java · 52-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L52-L59), [AccountProduct.java · 52-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L52-L106)
4. Si el token de la cuenta no se puede leer, responde `4122`. [AccountMapper.java · 58-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/mapper/AccountMapper.java#L58-L68)
5. El servicio toma el comercio de la sesión y arma la fila. Al guardarla, el cliente de DynamoDB pide a KMS el material para cifrar `accountNumber`. [AccountService.java · 46-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L46-L56), [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81)
6. Guarda la fila con `save` y `SaveBehavior.PUT`: si ya existía, la reemplaza. [AccountIntegrationImpl.java · 47-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L47-L58) Ficha en el diccionario de datos: [Tabla de cuentas](../../arquitectura/datos.md#tabla-de-cuentas).
7. Responde `2000`. [AccountHandler.java · 57-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L57-L58)
8. Si la sesión no trae comercio o el guardado falla, el servicio convierte el error en `4105`. [AccountService.java · 53-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L53-L55)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al guardar una cuenta
  A["Llega la petición"] --> A1{"¿idtoken se descifra?"}
  A1 -->|No| E500F["HTTP 500 del filtro de sesión"]
  A1 -->|"Sí, o no viene"| B{"¿Trae un body JSON?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Application está en header.application?"}
  C -->|No| R4100A["stateCode 4100"]
  C -->|Sí| D{"¿Llegan data y token?"}
  D -->|No| E500A["HTTP 500"]
  D -->|Sí| E{"¿token es DALE?"}
  E -->|Sí| F["Cuenta con banco DALE, tipo SDA y el accountNumber del body"]
  E -->|No| G{"¿token tiene texto?"}
  G -->|No| R4100B["stateCode 4100"]
  G -->|Sí| H{"¿Se lee el token con dale.hash?"}
  H -->|No| R4122["stateCode 4122"]
  H -->|"Sí, sin cuenta en body"| E500B["HTTP 500"]
  H -->|"Sí, con la cuenta"| F2["Cuenta del token"]
  F --> I{"¿Cumple las reglas de product, site y paymentMethod?"}
  F2 --> I
  I -->|No| R4100C["stateCode 4100"]
  I -->|Sí| J{"¿Trae número, banco y tipo?"}
  J -->|No| R4100D["stateCode 4100"]
  J -->|Sí| K{"¿La sesión trae comercio?"}
  K -->|No| R4105A["stateCode 4105"]
  K -->|Sí| L["Guarda la fila Pendiente, con accountNumber cifrado"]
  L --> M{"¿Se guardó?"}
  M -->|No| R4105B["stateCode 4105"]
  M -->|Sí| R2000["stateCode 2000"]
```

### Lectura del token de la cuenta

Si `token` no es `DALE`, el mapper lo lee con `JwtManger` de `dale-pasarela-commons`. La clave es `dale.hash` en Base64, y el algoritmo, HMAC-SHA. `JwtManger` comprueba la firma y, si el token trae vencimiento, que no esté vencido. Devuelve el claim `body`. [AccountMapper.java · 58-68](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/mapper/AccountMapper.java#L58-L68)

Del claim `body` toma tres campos e ignora los demás. Es el mismo formato del token que responde [Consultar cuenta](consultar-cuenta.md#token-de-la-cuenta). [Account.java · 17-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/Account.java#L17-L27)

| Campo del claim `body` | Tipo | Qué es | Dónde se guarda |
|---|---|---|---|
| `accountType` | Texto | Tipo de la cuenta | `accountType` |
| `accountNumber` | Texto | Número de la cuenta | `accountNumber`, cifrado |
| `accountBank` | Texto | Banco de la cuenta | `accountEntity` |

**Entrada · lo que recibe** dentro del token, ya decodificado:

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

Si la firma no es válida, el token está vencido o mal formado, o el `body` no se puede convertir, responde `4122`. Comprobado en `JwtManger.class` de `dale-pasarela-commons-1.2.0.jar`. [AccountMapper.java · 64-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/mapper/AccountMapper.java#L64-L67)

### Guardado en la tabla de cuentas

Guarda una fila con `DynamoDBMapper.save` y `SaveBehavior.PUT`, sin condición: si ya hay una fila con la misma clave, la reemplaza entera. [AccountIntegrationImpl.java · 47-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L47-L58), [AccountIntegrationImpl.java · 169-181](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L169-L181)

**Estructura · lo que envía** a la tabla para la cuenta del primer ejemplo de entrada:

```json
{
  "commerceId": "COM-001",
  "siteIdpaymentMethod": "1#TC",
  "product": "PasarelaAPI",
  "accountType": "CAHO",
  "accountNumber": "<cifrado con KMS>",
  "accountEntity": "0001",
  "stateBond": "Pendiente"
}
```

`commerceId` es el comercio de la sesión. Un campo sin valor, como `product` en algunas combinaciones, no se guarda.

Ficha en el diccionario de datos: [Tabla de cuentas](../../arquitectura/datos.md#tabla-de-cuentas).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /account`, escribe el evento `@EventLog` y pasa las cabeceras y el body al handler | [AccountController.java · 77-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/controller/AccountController.java#L77-L96) |
| Handler | Revisa `Application`, arma el modelo con el mapper y llama al servicio | [AccountHandler.java · 52-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/handler/AccountHandler.java#L52-L59) |
| Validación de cabecera | Compara `Application` con la lista de `header.application` | [HeaderValidator.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L29-L35) |
| Mapper | Arma la cuenta DALE o lee la cuenta del token, y crea el modelo con estado `Pendiente` | [AccountMapper.java · 39-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/mapper/AccountMapper.java#L39-L75) |
| Modelo `AccountProduct` | Aplica las reglas de `product`, `site` y `paymentMethod` y exige número, banco y tipo | [AccountProduct.java · 52-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/model/AccountProduct.java#L52-L106), [ArgumentValidator.java · 20-70](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L20-L70) |
| Servicio de dominio | Toma el comercio de la sesión y guarda la cuenta; convierte cualquier error en `4105` | [AccountService.java · 46-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/service/AccountService.java#L46-L56) |
| Adaptador | Pasa el modelo a `AccountProductDTO` con el comercio | [AccountIntegrationAdapter.java · 31-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AccountIntegrationAdapter.java#L31-L35), [AccountMapper.java · 45-56](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/mapper/AccountMapper.java#L45-L56) |
| Acceso a DynamoDB | Arma la clave y guarda la fila | [AccountIntegrationImpl.java · 47-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/AccountIntegrationImpl.java#L47-L58) |
| Tabla de cuentas | Donde queda la cuenta. Ver [Dónde se guarda](index.md#dónde-se-guarda) | [AccountProductCollectDynamoEntity.java · 22-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamodb/model/AccountProductCollectDynamoEntity.java#L22-L44) |
| AWS KMS | Da el material para cifrar `accountNumber` | [AwsConfiguration.java · 64-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/AwsConfiguration.java#L64-L81) |
| Manejadores de excepciones | Convierten los errores en `4100`, `4122` y `4105` | [RequiredValueExceptionHandler.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L28-L35), [JwtExceptionHandler.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/application/exception/handler/JwtExceptionHandler.java#L29-L35), [AccountSelectionExceptionHandler.java · 28-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-selection/blob/06f964e12ae96e33b20bf18ec1d330417ac73a0c/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/AccountSelectionExceptionHandler.java#L28-L32) |
