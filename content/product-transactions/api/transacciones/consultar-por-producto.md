---
title: Consultar transacciones por producto
summary: Consulta en ATH las transacciones del comercio para un producto en un rango de fechas y devuelve una página, con el teléfono y el correo del pagador cifrados.
---
# Consultar transacciones por producto

Devuelve las transacciones que recibió el comercio del usuario en un rango de fechas, por páginas. El servicio identifica al usuario y al comercio con el token `idtoken`, pide la cuenta del comercio para saber su banco y consulta las transacciones en ATH. Responde con un resumen de la paginación y, por cada transacción, su detalle y los datos del pagador, con el teléfono y el correo cifrados. Siempre responde HTTP 200; el resultado va en `stateCode`. Cada consulta deja un evento en la cola de analítica.

`GET /product/transactions`

## Entrada

No recibe body.

### Cabeceras

Las cuatro cabeceras son obligatorias: si falta alguna, Micronaut responde HTTP 400 sin llegar al controlador. Si llega vacía o en blanco, el servicio responde `4100`. [ProductTransactionsController.java · 82-85](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L82-L85), [ProductTransactionsHandler.java · 48-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/handler/ProductTransactionsHandler.java#L48-L55)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. De él salen el usuario y el comercio. Ver [Filtro de sesión](../index.md#filtro-de-sesión) | `<idtoken cifrado>` |
| `x-request-id` | Texto | Sí | Identificador de la petición. Viaja a ATH como `X-RqUID` y a la analítica como `requestId`. El servicio no revisa su formato | `d290f1ee-6c54-4b01-90e6-d701748f0851` |
| `Application` | Texto | Sí | Aplicación que llama. Debe ser igual a uno de los valores, separados por coma, de la propiedad `validate-header.application` | `<aplicación habilitada>` |
| `Authorization` | Texto | Sí | Token de acceso. El servicio no lo revisa: lo reenvía al servicio de selección de cuenta | `Bearer <token>` |

### Parámetros

Los cinco son parámetros de la consulta (query) y son obligatorios. Si falta alguno, Micronaut responde HTTP 400; si llega vacío o en blanco, el servicio responde `4100`. El servicio no valida el formato de las fechas ni que `page` y `records` sean números: los pasa tal cual a ATH. [ProductTransactionsController.java · 77-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L77-L81), [ProductTransactionsHandler.java · 50-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/handler/ProductTransactionsHandler.java#L50-L54)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `startDate` | Texto | Sí | Fecha inicial del rango. Va a ATH como `StartDt` | `2026-01-01` |
| `endDate` | Texto | Sí | Fecha final del rango. Va a ATH como `EndDate` | `2026-01-31` |
| `page` | Texto | Sí | Página que se pide. Va a ATH como `Page` | `1` |
| `records` | Texto | Sí | Registros por página. Va a ATH como `Limit` | `10` |
| `product` | Texto | Sí | Producto: `Pasarela`, `Link` o `QR`, con esas mayúsculas. Otro valor da `4100` | `QR` |

[RequestMapper.java · 19-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/RequestMapper.java#L19-L30), [ATHLowLevelClient.java · 76-80](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L76-L80)

**Entrada · lo que recibe**

```
GET /product/transactions?startDate=2026-01-01&endDate=2026-01-31&page=1&records=10&product=QR
idtoken: <idtoken cifrado>
x-request-id: d290f1ee-6c54-4b01-90e6-d701748f0851
Application: <aplicación habilitada>
Authorization: Bearer <token>
```

Las fechas del ejemplo son solo valores de prueba: el código no define su formato.

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Todas las respuestas del código son HTTP 200 con un objeto que tiene `stateCode` y, solo en el éxito, `data`. Los casos de HTTP 400 y 500 de Micronaut y del filtro de sesión están en esa página. [GenericData.java · 21-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/data/GenericData.java#L21-L25)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | ATH devolvió transacciones y se pudieron convertir y cifrar. Envía la analítica con `2000` |
| 200 | `4004` | ATH respondió sin transacciones: `PmtInfo.page1` vacío o ausente. Envía la analítica con `4004` |
| 200 | `4100` | `Application` no es un valor habilitado, o una cabecera o un parámetro llegó vacío. No envía analítica |
| 200 | `4100` | Falló la selección de cuenta: respondió 401 u otro código distinto de 200, su cuerpo contiene `4004`, no respondió a tiempo, no trajo cuerpo o su token no se pudo leer. Envía la analítica con `4100` y `Bad request` |
| 200 | `4100` | El banco de la cuenta no es `BBOG`, `BPOP`, `BOCC`, `BAVV` ni `DALE`, el producto no es válido o el filtro no dejó el usuario del token. Envía la analítica con `4100` y `Bad request` |
| 200 | `4100` | ATH no respondió a tiempo, falló la llamada, su respuesta no trae `MsgRsHdr`, trae `MsgRsHdr.status.statusCode` igual a `600`, o le faltan `MsgRsHdr.status` o `PmtInfo`. Envía la analítica con `4100` |
| 200 | `4100` | Una transacción de ATH no trae un bloque que el servicio lee, como `PayerInfo` o `CurAmt`. Envía dos eventos de analítica: `2000` y `4100` |
| 200 | `4109` | No se pudo leer la caché del usuario. No envía analítica |
| 200 | `4109` | La segunda parte del `idtoken` trae `-` o `_`: el filtro de sesión la lee, pero la librería de Redis no. No envía analítica. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |
| 200 | `4110` | No se pudo leer la caché de comercios ni la tabla. Envía la analítica con `4110` |
| 200 | `4117` | No se encontró la llave pública del usuario para cifrar el teléfono o el correo. Ya envió la analítica con `2000` |

[HeaderValidator.java · 30-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L30-L42), [RequiredValueExceptionHandler.java · 29-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/exception/handler/RequiredValueExceptionHandler.java#L29-L36), [ProductTransactionService.java · 95-153](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L95-L153), [ProductTransactionService.java · 205-266](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L205-L266), [ApplicationCodeConstant.java · 15-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/constant/ApplicationCodeConstant.java#L15-L25)

El código tiene el `stateCode` `5006` para un error de token, pero ninguna parte del servicio lanza ese error, así que no ocurre. [ProductTransactionService.java · 118-122](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L118-L122)

Cuando ATH no responde, cuando la selección de cuenta no trae cuerpo o cuando a ATH le falta un bloque, el código llega a `4100` porque un valor nulo provoca un error que atrapa el `catch` general. Ver la fila del `catch` general en [Inconsistencias](../../configuracion/inconsistencias.md). [ProductTransactionService.java · 142-153](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L142-L153)

Cuando el `stateCode` es `2000`, `data` trae:

| Campo | Tipo | Qué es |
|---|---|---|
| `resultSummary` | Objeto | Resumen de la paginación, tal como lo da ATH en `ResultSummary` |
| `resultSummary.totalRecords` | Número | Total de transacciones del rango (`TotalRecords`) |
| `resultSummary.pages` | Número | Total de páginas (`TotalPages`) |
| `resultSummary.currentPage` | Número | Página de esta respuesta (`CurrentPage`) |
| `resultSummary.currentRecords` | Número | Transacciones en esta página (`CurrentRecords`) |
| `transactions` | Lista | Una entrada por transacción de `PmtInfo.page1` |
| `transactions[].commerceName` | Texto | Nombre del comercio (`LegalName`) |
| `transactions[].transactionDetail` | Objeto | Detalle de la transacción |
| `transactions[].transactionDetail.transactionId` | Texto | Identificador de la transacción (`PmtRefId`) |
| `transactions[].transactionDetail.idApproval` | Texto | Número de aprobación (`ForExDealId`) |
| `transactions[].transactionDetail.date` | Texto | Fecha, tal como la da ATH (`OtherIdentDoc.IssDt`) |
| `transactions[].transactionDetail.state` | Texto | `Aprobado`, `Rechazado`, `Devuelto` o `Desconocido`, según el `RefId` de tipo `STATUS` |
| `transactions[].transactionDetail.amount` | Texto | Valor (`CurAmt.Amt`) |
| `transactions[].transactionDetail.currencyType` | Texto | Moneda (`CurAmt.CurCode`) |
| `transactions[].transactionDetail.bankName` | Texto | Banco, según el `RefId` de tipo `BNKID`. No aparece si el código no es de la tabla de bancos |
| `transactions[].transactionDetail.transactionConcept` | Texto | Concepto (`OtherIdentDoc.Desc`) |
| `transactions[].transactionDetail.terminalLabel` | Texto | Terminal (`OtherIdentDoc.Issuer`) |
| `transactions[].transactionDetail.authorizationNumber` | Texto | Número de autorización: el mismo `PmtRefId` de `transactionId` |
| `transactions[].transactionDetail.billNumber` | Texto | Número de factura (`OtherIdentDoc.IssueLoc`) |
| `transactions[].transactionDetail.idTransactionPaymentGateway` | Texto | Identificador en la pasarela (`OrgInfo.IndustId.Org`) |
| `transactions[].transactionDetail.numberTransactionPaymentGateway` | Texto | Número en la pasarela (`OrgInfo.IndustId.IndustNum`) |
| `transactions[].transactionDetail.bankInfo` | Texto | Información del banco de la cuenta de origen (`DepAcctIdFrom.DepAcctIdFrom.DepAcctId.BankInfo`) |
| `transactions[].customerData` | Objeto | Datos del pagador |
| `transactions[].customerData.fullName` | Texto | Nombre y apellido del pagador, separados por un espacio |
| `transactions[].customerData.payerFirstName` | Texto | Nombre del pagador (`PersonName.FirstName`) |
| `transactions[].customerData.payerLastName` | Texto | Apellido del pagador (`PersonName.LastName`) |
| `transactions[].customerData.documentType` | Texto | Tipo de documento del pagador (`GovIssueIdent.GovIssueIdentType`) |
| `transactions[].customerData.documentNumber` | Texto | Número de documento del pagador (`GovIssueIdent.IdentSerialNum`) |
| `transactions[].customerData.phone` | Texto | Teléfono del pagador (`ContactInfo.PhoneNum.Phone`, o `0` si no viene), cifrado con RSA y la llave pública del usuario, en Base64 |
| `transactions[].customerData.email` | Texto | Correo del pagador (`ContactInfo.EmailAddr`, o `n/a` si no viene), cifrado igual que el teléfono |

[Response.java · 19-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/data/response/Response.java#L19-L28), [ResultSummary.java · 20-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/data/response/ResultSummary.java#L20-L25), [Transaction.java · 20-24](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/data/response/Transaction.java#L20-L24), [TransactionDetail.java · 20-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/data/response/TransactionDetail.java#L20-L37), [CustomerData.java · 20-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/data/response/CustomerData.java#L20-L28), [ResponseMapper.java · 50-161](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L50-L161)

`TransactionDetail` declara también `contactPhone` y `contactEmail`, pero el código nunca los llena, así que no aparecen. [TransactionDetail.java · 33-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/data/response/TransactionDetail.java#L33-L34)

Los bancos que reconoce el código son `0001` (`BBOG`), `0002` (`BPOP`), `0023` (`BOCC`), `0052` (`BAVV`) y `0097` (`DALE`). [Bank.java · 13-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/enums/Bank.java#L13-L18), [TransactionState.java · 13-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/enums/TransactionState.java#L13-L21)

### Ejemplos

**Salida · lo que responde** cuando encuentra transacciones. Los valores son de ejemplo:

```json
{
  "stateCode": "2000",
  "data": {
    "resultSummary": {
      "totalRecords": 1,
      "pages": 1,
      "currentPage": 1,
      "currentRecords": 1
    },
    "transactions": [
      {
        "commerceName": "COMERCIO PRUEBA",
        "transactionDetail": {
          "transactionId": "TRX-0001",
          "idApproval": "APR-0001",
          "date": "<fecha de ATH>",
          "state": "Aprobado",
          "amount": "10000",
          "currencyType": "COP",
          "bankName": "BOCC",
          "transactionConcept": "Pago de prueba",
          "terminalLabel": "TERM-01",
          "authorizationNumber": "TRX-0001",
          "billNumber": "FAC-0001",
          "idTransactionPaymentGateway": "PG-0001",
          "numberTransactionPaymentGateway": "0001",
          "bankInfo": "<dato de ATH>"
        },
        "customerData": {
          "fullName": "ANA PRUEBA",
          "documentType": "CC",
          "documentNumber": "1000000001",
          "phone": "<teléfono cifrado>",
          "email": "<correo cifrado>",
          "payerFirstName": "ANA",
          "payerLastName": "PRUEBA"
        }
      }
    ]
  }
}
```

**Salida · lo que responde** cuando ATH no trae transacciones:

```json
{
  "stateCode": "4004"
}
```

**Salida · lo que responde** cuando `Application` no está habilitada, falla la selección de cuenta o falla ATH:

```json
{
  "stateCode": "4100"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de transacciones por producto
  autonumber
  participant C as Cliente
  participant F as Filtro de sesión
  participant S as Product Transactions
  participant R as Redis y tabla de comercios
  participant A as Selección de cuenta
  participant T as ATH
  participant Q as Cola de analítica
  C->>F: GET con los parámetros y las cabeceras
  F->>S: Petición con el usuario del token
  S->>S: Valida Application, las cabeceras y los parámetros
  S->>R: Lee el usuario con idtoken
  R-->>S: Datos del usuario
  S->>R: Lee el comercio del usuario
  R-->>S: Datos del comercio
  S->>A: GET con idtoken y Authorization
  A-->>S: Token con la cuenta del comercio
  S->>S: Valida el banco y el producto, y arma la consulta
  S->>T: GET con fechas, página, registros y cabeceras
  T-->>S: Resumen y transacciones
  S-)Q: Evento de analítica, en otro hilo
  S->>R: Lee la llave pública del usuario para cifrar
  R-->>S: kpub
  S-->>C: HTTP 200 con stateCode y data
```

**Paso a paso del diagrama**

1. El cliente envía el `GET` con los cinco parámetros y las cuatro cabeceras. Si falta alguno, Micronaut responde HTTP 400. [ProductTransactionsController.java · 74-85](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L74-L85)
2. El filtro de sesión de la librería descifra `idtoken` y deja el usuario en la petición; si no puede, responde HTTP 500. Ver [Filtro de sesión](../index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.28.jar`
3. El handler revisa que `Application` sea un valor habilitado y que ninguna cabecera ni parámetro llegue en blanco; si no, responde `4100`. Arma el modelo de entrada. [ProductTransactionsHandler.java · 48-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/handler/ProductTransactionsHandler.java#L48-L66), [HeaderValidator.java · 30-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L30-L42), [ProductTransactionMapper.java · 21-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/mapper/ProductTransactionMapper.java#L21-L36)
4. Pide a la librería de Redis el usuario del token. [ProductTransactionService.java · 96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L96), [UserCacheAdapter.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L30-L38) Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).
5. Recibe el usuario. Si falla, responde `4109` sin enviar analítica. [ProductTransactionService.java · 124-128](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L124-L128)
6. Pide a la librería el comercio del usuario, con el `commerceId` de la caché. [ProductTransactionService.java · 97-98](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L97-L98), [CommerceProfileAdapter.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/CommerceProfileAdapter.java#L34-L42) Ficha en el diccionario de datos: [Caché de comercios](../../arquitectura/datos.md#caché-de-comercios).
7. Recibe el comercio, de Redis o de la tabla. Si falla, envía la analítica con `4110` y responde `4110`. [ProductTransactionService.java · 130-141](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L130-L141)
8. Pide la cuenta del comercio al servicio de selección de cuenta. Ver [Llamada al servicio de selección de cuenta](#llamada-al-servicio-de-selección-de-cuenta). [ProductTransactionService.java · 156-170](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L156-L170)
9. Lee del token de la respuesta el banco de la cuenta. Cualquier error termina en `4100`, con analítica. [AccountSelectionConsumer.java · 85-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L85-L96), [ProductTransactionService.java · 142-153](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L142-L153)
10. Convierte el banco en su código, traduce el producto, toma el usuario del token y arma la consulta. Si el banco o el producto no son válidos, o falta el usuario, responde `4100`. [ProductTransactionService.java · 172-203](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L172-L203), [ArgumentValidator.java · 17-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/validator/ArgumentValidator.java#L17-L23)
11. Pide las transacciones a ATH. Ver [Llamada a ATH](#llamada-a-ath). [ProductTransactionService.java · 105-111](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L105-L111)
12. Recibe la respuesta. Si ATH no respondió o la respuesta no se pudo leer, el cliente devuelve `null` y la consulta termina en `4100`. [ATHLowLevelClient.java · 63-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L63-L71)
13. Envía el evento de analítica según el resultado: `4100`, `4004` o `2000`. Lo envía en otro hilo (`@Async`), así que la respuesta no lo espera. Ver [Mensaje a la cola de analítica](#mensaje-a-la-cola-de-analítica). [ProductTransactionService.java · 210-248](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L210-L248)
14. Por cada transacción, la librería de cifrado lee la llave pública del usuario para cifrar el teléfono y el correo. [ResponseMapper.java · 144-154](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L144-L154) Ficha en el diccionario de datos: [Llave pública del usuario](../../arquitectura/datos.md#llave-pública-del-usuario).
15. Recibe la llave. Si no la encuentra, responde `4117`. [ProductTransactionService.java · 260-264](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L260-L264)
16. Responde HTTP 200 con `stateCode` `2000` y `data`. [ProductTransactionService.java · 250-259](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L250-L259)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar transacciones por producto
  A["Llega la petición"] --> B{"¿Trae los cinco parámetros y las cuatro cabeceras?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿El filtro descifra idtoken?"}
  C -->|No| R500["HTTP 500 del filtro"]
  C -->|Sí| D{"¿Application habilitada y nada en blanco?"}
  D -->|No| E4100["4100, sin analítica"]
  D -->|Sí| E{"¿Se lee el usuario en la caché?"}
  E -->|No| E4109["4109, sin analítica"]
  E -->|Sí| F{"¿Se lee el comercio?"}
  F -->|No| E4110["4110 y analítica 4110"]
  F -->|Sí| G{"¿La selección de cuenta da el banco?"}
  G -->|No| A4100["4100 y analítica 4100"]
  G -->|Sí| H{"¿Banco, producto y usuario del token válidos?"}
  H -->|No| A4100
  H -->|Sí| I{"¿ATH respondió con MsgRsHdr y PmtInfo, y el código no es 600?"}
  I -->|No| A4100
  I -->|Sí| J{"¿Trae transacciones en page1?"}
  J -->|No| E4004["4004 y analítica 4004"]
  J -->|Sí| K["Analítica 2000"]
  K --> L{"¿Se convierten todas las transacciones?"}
  L -->|"Falta un bloque"| D4100["4100 y segunda analítica 4100"]
  L -->|"Falta la llave pública"| E4117["4117"]
  L -->|Sí| R2000["2000 con data"]
```

### Llamada al servicio de selección de cuenta

Pide la cuenta del comercio para el producto QR, siempre, sea cual sea el `product` de la consulta. De la respuesta solo usa el banco de la cuenta. [AccountSelectionConsumer.java · 56-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L56-L57), [ProductTransactionService.java · 111](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L111)

La petición es un `GET` sin body a la URL de la propiedad `qr.account-selection.consumers.api`, con el parámetro `product=QR`. [AccountSelectionConsumer.java · 60-61](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L60-L61), [AccountSelectionConsumer.java · 74-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L74-L75), [AccountSelectionConsumer.java · 112-114](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L112-L114)

| Cabecera | Origen |
|---|---|
| `Application` | Fijo: `MF_PASARELA_PBG`. No es el `Application` que recibe el servicio |
| `idtoken` | Cabecera: `idtoken`, tal como llega |
| `Authorization` | Cabecera: `Authorization`, tal como llega |

[AccountSelectionConsumer.java · 76-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L76-L78), [ProductTransactionService.java · 58-59](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L58-L59), [ProductTransactionService.java · 159-161](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L159-L161)

El servicio también arma un `requestId` fijo, `d4d87c49-bdd4-4efc-ae1f-ed16bdcb4e95`, pero no lo envía. [ProductTransactionService.java · 58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L58), [AccountSelectionConsumer.java · 74-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L74-L78)

Lo que lee de la respuesta:

| Campo | Qué hace con él |
|---|---|
| Código HTTP | Con 401 o con otro distinto de 200, la consulta falla |
| Cuerpo completo | Si contiene el texto `4004` en cualquier parte, la consulta falla |
| `data.token` | Un JWT que lee con `JwtManger` y la propiedad `qr.account-selection.jwt-hash`. De su contenido toma `accountNumber`, `accountType` y `accountBank` |
| `accountBank` | Prefijo del banco de la cuenta, que pasa a mayúsculas y convierte en su código: `BOCC` da `0023`. Va a ATH como `X-CompanyId` |

[AccountSelectionConsumer.java · 85-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L85-L96), [AccountSelectionConsumer.java · 116-139](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L116-L139), [AccountSelectionResponse.java · 20-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/payment/account/AccountSelectionResponse.java#L20-L30), [PaymentAccountResponseDto.java · 18-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/payment/account/PaymentAccountResponseDto.java#L18-L21), [ProductTransactionService.java · 188](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L188), [Bank.java · 36-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/enums/Bank.java#L36-L43)

Si la respuesta no trae cuerpo, el cliente devuelve `null` y la consulta falla con `4100`. Un tiempo de espera agotado, un error de red o un token que no se puede leer también terminan en `4100`. [AccountSelectionConsumer.java · 96-109](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L96-L109)

### Llamada a ATH

La petición es un `GET` sin body a la URL de la propiedad `ath.config.url`, con cuatro parámetros: `StartDt` (de `startDate`), `EndDate` (de `endDate`), `Page` (de `page`) y `Limit` (de `records`). [ParameterStoreImpl.java · 20-21](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/parameterstore/ParameterStoreImpl.java#L20-L21), [ATHLowLevelClient.java · 74-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L74-L89), [IntegrationServiceParamConstant.java · 15-18](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/constant/IntegrationServiceParamConstant.java#L15-L18)

Lo que recibe ATH:

| Cabecera | Origen |
|---|---|
| `X-RqUID` | Cabecera: `x-request-id` |
| `X-Channel` | Fijo: `avalpay` |
| `X-CompanyId` | Generado: el código del banco de la cuenta, de la selección de cuenta |
| `Date` | Generado: fecha y hora actuales, `yyyy-MM-dd'T'HH:mm:ss`, en la hora del servidor y sin zona horaria |
| `X-KeyAcctId` | Fijo: `0` |
| `X-Name` | Fijo: `avalpay` |
| `X-IPAddr` | Caché del usuario: `ipAddress` |
| `X-CustIdentType` | Caché de comercios: `typeDocument`. `NI` va como `NIT`; los demás, en mayúsculas |
| `X-CustIdentNum` | Caché de comercios: `numberDocument` |
| `x-apigw-api-id` | Configuración: `qr.generation.requestHeaders.apigw-api-id` |
| `X-API-Key` | Configuración: `qr.apikeycore` |

[ATHLowLevelClient.java · 91-115](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L91-L115), [IntegrationServiceHeaderConstant.java · 13-34](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/constant/IntegrationServiceHeaderConstant.java#L13-L34), [ProductTransactionService.java · 180-202](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L180-L202), [Utils.java · 22-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/util/Utils.java#L22-L25), [ParameterStoreImpl.java · 29-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/parameterstore/ParameterStoreImpl.java#L29-L33)

El servicio arma además el canal (`ath.config.request-channel`), el usuario del token, la razón social, el valor `0` de `keyAcctId` y el producto traducido. Ninguno de esos datos se envía a ATH. [ProductTransactionService.java · 187](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L187), [ProductTransactionService.java · 193-198](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L193-L198)

El cliente no revisa el código HTTP: lo escribe en el log y lee el cuerpo con Gson. Un error de ATH con un cuerpo sin `MsgRsHdr` termina en `4100`. [ATHLowLevelClient.java · 54-60](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L54-L60)

Lo que lee de la respuesta:

| Campo | Qué hace con él |
|---|---|
| `MsgRsHdr.status.statusCode` | Si `MsgRsHdr` no viene, o este código es `600`, la consulta termina en `4100` |
| `PmtInfo.page1` | Lista de transacciones. Vacía o ausente da `4004` |
| `ResultSummary` | `TotalRecords`, `TotalPages`, `CurrentPage` y `CurrentRecords` van a `resultSummary` |
| Cada elemento de `page1` | Sus campos van a la respuesta, como dice la tabla de [Respuestas](#respuestas) |
| `PayerInfo.OrgInfo.RefInfo` | Lista de pares `RefType` y `RefId`: el de `STATUS` da el estado y el de `BNKID`, el banco |

[ProductTransactionService.java · 210-242](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L210-L242), [PaymentCommerceModel.java · 26-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/model/payments/commerce/PaymentCommerceModel.java#L26-L45), [MsgRsHdrModel.java · 19-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/model/payments/commerce/msgrshrd/MsgRsHdrModel.java#L19-L28), [ResponseMapper.java · 163-173](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L163-L173)

El campo del estado se llama `status`, en minúscula, dentro de `MsgRsHdr`, y su código `statusCode`. Gson usa esos nombres porque las anotaciones `@JsonProperty` de `StatusModel` son de Jackson y Gson no las lee. [MsgRsHdrModel.java · 21-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/model/payments/commerce/msgrshrd/MsgRsHdrModel.java#L21-L22), [StatusModel.java · 24-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/model/payments/commerce/msgrshrd/StatusModel.java#L24-L25)

### Mensaje a la cola de analítica

- **Cola:** propiedad `aws.sqs.analytic-queue`. Si no está definida, la librería de analítica usa `dale-portal-sqs-analytics-kinesis-sender`; `application.yml` no la define. `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar`, [application.yml · 21-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/resources/application.yml#L21-L26)

Cada consulta que llega al servicio de dominio deja un evento en esa cola, salvo cuando falla la caché del usuario. Lo envía la librería de analítica con `AnalyticMessageService`, en otro hilo. Un error al enviarlo solo va al log. [AnalyticsService.java · 40-69](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L40-L69), [AnalyticsEventQueryTransactionsByProductIntegrationAdapter.java · 39-63](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventQueryTransactionsByProductIntegrationAdapter.java#L39-L63)

| Campo | Origen |
|---|---|
| `version` | Fijo: `1.0.0` |
| `eventCode` | Fijo: `120001` |
| `eventMnemonic` | Fijo: `GET_TRX_PRODUCT` |
| `eventName` | Fijo: `Query transactions by product` |
| `timestamp` | Generado: fecha y hora del envío, con el formato `yyyy-MM-dd'T'HH:mm:ss.SSSZZ` de la librería |
| `result` | Siempre `false`: el servicio no le asigna valor |
| `details` | Lista de pares `key` y `value`: `statusCode`, `commerceId`, `user`, `product`, `page`, `records`, `dateRange` y, si el resultado es un error, `error` |
| `audit.application` | Cabecera: `Application` |
| `audit.sessionId` | Caché del usuario: `sessionId` |
| `audit.clientIdType` | Caché del usuario: las letras de `document` |
| `audit.clientId` | Caché del usuario: los números de `document` |
| `audit.channel` | Fijo: `PASARELA` |
| `audit.requestId` | Cabecera: `x-request-id` |
| `audit.ipAddress` | Caché del usuario: `ipAddress` |
| `source.userAgent` | Caché del usuario: `userAgent` |

[AnalyticsConstant.java · 15-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/constant/AnalyticsConstant.java#L15-L31), [AnalyticsService.java · 47-136](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L47-L136), [CommonUtil.java · 23-41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/util/CommonUtil.java#L23-L41), [AnalyticsModel.java · 31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/model/analytics/AnalyticsModel.java#L31)

El detalle `dateRange` es a su vez una lista con `startDate` y `endDate`. El detalle `error` lleva `An error occurred while consuming the service commerce-profile` con `4110` y `Bad request` con `4100` del `catch` general. Con `2000`, `4004` y el `4100` por el código `600`, no hay detalle `error`. [AnalyticsService.java · 77-130](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L77-L130), [ProductTransactionService.java · 132-149](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L132-L149), [ProductTransactionService.java · 218-248](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L218-L248)

`Audit` y `Source` omiten los campos vacíos, y la librería no llena `advisorId`, `transactionId` ni `source.rsa` si llegan nulos. Comprobado en `Audit.class`, `Source.class` y `AnalyticMessageService.class` de `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar`.

**Estructura · lo que envía a la cola.** Con el `stateCode` `2000`. Los valores son de ejemplo:

```json
{
  "version": "1.0.0",
  "eventCode": 120001,
  "eventMnemonic": "GET_TRX_PRODUCT",
  "eventName": "Query transactions by product",
  "timestamp": "<fecha y hora del envío>",
  "result": false,
  "details": [
    {
      "key": "statusCode",
      "value": "2000"
    },
    {
      "key": "commerceId",
      "value": "MER-001"
    },
    {
      "key": "user",
      "value": "usuario.prueba"
    },
    {
      "key": "product",
      "value": "QR"
    },
    {
      "key": "page",
      "value": "1"
    },
    {
      "key": "records",
      "value": "10"
    },
    {
      "key": "dateRange",
      "value": [
        {
          "key": "startDate",
          "value": "2026-01-01"
        },
        {
          "key": "endDate",
          "value": "2026-01-31"
        }
      ]
    }
  ],
  "audit": {
    "application": "<aplicación habilitada>",
    "sessionId": "<sesión>",
    "clientIdType": "CC",
    "clientId": "1000000001",
    "channel": "PASARELA",
    "requestId": "d290f1ee-6c54-4b01-90e6-d701748f0851",
    "ipAddress": "0.0.0.0"
  },
  "source": {
    "userAgent": "Mozilla/5.0"
  }
}
```

`result` va en `false` en todos los eventos, también en los de éxito: el servicio recibe el resultado pero no lo pasa al modelo del evento. Ver la fila de `result` en [Inconsistencias](../../configuracion/inconsistencias.md). [AnalyticsService.java · 52-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L52-L64)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` y deja el usuario en la petición. Está en la librería de cifrado | [ProductTransactionService.java · 268-274](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L268-L274) |
| Controlador | Recibe el `GET` con `@InboundTrace` y pasa los datos al handler | [ProductTransactionsController.java · 74-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/controller/ProductTransactionsController.java#L74-L90) |
| Handler | Valida las cabeceras y los parámetros y llama al servicio | [ProductTransactionsHandler.java · 37-67](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/handler/ProductTransactionsHandler.java#L37-L67) |
| Validadores | Revisan `Application`, los valores en blanco y el banco | [HeaderValidator.java · 30-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/validator/HeaderValidator.java#L30-L42), [ArgumentValidator.java · 17-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/validator/ArgumentValidator.java#L17-L23) |
| Mappers de entrada | Arman el modelo de la consulta y el de la cuenta | [ProductTransactionMapper.java · 21-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/mapper/ProductTransactionMapper.java#L21-L36), [PaymentAccountFactory.java · 26-32](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/mapper/PaymentAccountFactory.java#L26-L32) |
| Servicio de dominio | Ordena las llamadas, decide el `stateCode` y envía la analítica | [ProductTransactionService.java · 80-275](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/ProductTransactionService.java#L80-L275) |
| Caché del usuario | Lee el usuario por la librería de Redis | [UserCacheAdapter.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/UserCacheAdapter.java#L30-L38), [UserCacheImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/UserCacheImpl.java#L27-L31) |
| Caché de comercios | Lee el comercio por la librería de Redis | [CommerceProfileAdapter.java · 34-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/CommerceProfileAdapter.java#L34-L42), [CommerceProfileImpl.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/CommerceProfileImpl.java#L27-L31) |
| Cliente de selección de cuenta | Hace el `GET` y lee el banco del token | [AccountSelectionConsumer.java · 68-139](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/impl/AccountSelectionConsumer.java#L68-L139) |
| Cliente de ATH | Hace el `GET` con sus parámetros y cabeceras y lee la respuesta con Gson | [ATHLowLevelClient.java · 47-115](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/ath/restclient/ATHLowLevelClient.java#L47-L115) |
| Cliente HTTP | Apache HttpClient con pool y tiempo de espera | [HttpClientProductTransactionsConfiguration.java · 73-104](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/configuration/httpclient/HttpClientProductTransactionsConfiguration.java#L73-L104) |
| Mapper de la respuesta | Convierte la respuesta de ATH y cifra el teléfono y el correo | [ResponseMapper.java · 50-178](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/mapper/ResponseMapper.java#L50-L178) |
| Analítica | Arma el evento y lo envía por la librería | [AnalyticsService.java · 40-137](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L40-L137), [AnalyticsEventQueryTransactionsByProductIntegrationAdapter.java · 39-73](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/AnalyticsEventQueryTransactionsByProductIntegrationAdapter.java#L39-L73) |
| Manejador de excepciones | Convierte la `RequiredValueException` de aplicación en `4100` | [RequiredValueExceptionHandler.java · 26-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/exception/handler/RequiredValueExceptionHandler.java#L26-L37) |
| Respuesta | `stateCode` y `data` | [GenericData.java · 21-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/data/GenericData.java#L21-L25), [Response.java · 19-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-product-transactions/blob/c5d10e91a477bec496a7145e14ae2da649ce6be0/src/main/java/com/avaldigitallabs/ms/application/data/response/Response.java#L19-L28) |
