---
title: Devolución del QR
summary: Cómo procesa el servicio una devolución al leer la cola de devoluciones, sus códigos de estado y dónde los guarda.
---
# Devolución del QR

Una devolución es el reverso de un pago con QR que hace el comercio. El servicio la procesa cuando recibe un mensaje de la cola de devoluciones. Toma los datos del comercio y del usuario de la caché y la cuenta de pago, y envía la devolución a un servicio externo. [GiveBackQrListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L38-L42), [GiveBackQrHandler.java · 153-249](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L153-L249)

## Entrada

La cola es la de la propiedad `aws.sqs.qr-devolution-queue`, que `application.yml` fija en `dale-portal-sqs-cancellations-qr`. [application.yml · 28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L28)

El listener recibe cada mensaje de la cola como un `QRGiveBackData` y pasa por alto los campos que no conoce. [GiveBackQrListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L38-L42), [QRGiveBackData.java · 19-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/data/QRGiveBackData.java#L19-L54)

| Campo | Tipo | Qué es |
|---|---|---|
| `documentType` | Texto | Tipo de documento del usuario. Obligatorio. Con `documentNumber` e `idCommerce` forma la clave de la caché del usuario: `<documentType><documentNumber>-<idCommerce>` |
| `documentNumber` | Texto | Número de documento del usuario, cifrado con RSA. Ya descifrado, debe ser numérico y tener hasta 10 dígitos |
| `idCommerce` | Texto | Comercio que hace la devolución. Obligatorio. Es la clave de la caché del comercio y el `idCommerce` de cada fila de la tabla |
| `purchaseDescription` | Texto | Va al servicio de devoluciones como `PayeeDetail` y en la cabecera `X-LegalName` |
| `idtoken` | Texto | Token de identidad del usuario. Obligatorio. Va al servicio de selección de cuenta |
| `accessToken` | Texto | Token de acceso. Va al servicio de selección de cuenta |
| `idMachine` | Texto | `id` con el que se publica el estado en la suscripción |
| `sub` | Texto | `sub` con el que se publica el estado en la suscripción |
| `value` | Número decimal | Se guarda como `value` en cada fila de la tabla |
| `motive` | Texto | Motivo de la devolución. Se guarda como `motive` en cada fila de la tabla |
| `phoneClient` | Texto | Teléfono del cliente, cifrado con RSA. Va al servicio de devoluciones como número: si falta o no es numérico, la devolución termina en `04` |
| `emailClient` | Texto | Correo del cliente, cifrado con RSA. Va al servicio de devoluciones |
| `amount` | Número entero | Monto que se envía al servicio de devoluciones, en `CurAmt.Amt` |
| `curCode` | Texto | Moneda del monto, en `CurAmt.CurCode` |
| `msgPayeeInst` | Texto | Va al servicio de devoluciones como `MsgPayeeInst` |
| `msgPayeeProg` | Texto | Va al servicio de devoluciones como `MsgPayeeProg` |
| `terminalId` | Texto | Va al servicio de devoluciones en `FiduciaryInfo` |
| `clientTransactionId` | Texto | Va al servicio de devoluciones en `FiduciaryInfo`. No se guarda en la tabla |
| `codOperation` | Texto | Va al servicio de devoluciones en `FiduciaryInfo` |
| `payerDocumentType` | Texto | Va al servicio de devoluciones en la cabecera `X-GovIssueIdentType` |
| `payerDocumentId` | Texto | Va al servicio de devoluciones en la cabecera `X-IdentSerialNum` |
| `payerFirstName` | Texto | Va al servicio de devoluciones en la cabecera `X-FirstName` |
| `payerLastName` | Texto | Va al servicio de devoluciones en la cabecera `X-LastName` |
| `bankId` | Texto | No se usa: el banco sale de la cuenta que devuelve el servicio de selección de cuenta |

[QrGiveBackModel.java · 84-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/QrGiveBackModel.java#L84-L117), [QRGiveBackRequestBodyFactory.java · 37-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRGiveBackRequestBodyFactory.java#L37-L90), [QRGiveBackRequestHeadersFactory.java · 57-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRGiveBackRequestHeadersFactory.java#L57-L98), [GiveBackQrHandler.java · 155-188](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L155-L188)

`documentNumber`, `phoneClient` y `emailClient` llegan cifrados. El servicio los descifra con RSA mediante la librería interna de cifrado. Si uno no se puede descifrar, queda nulo y el error solo va al log. [DecryptGiveBackQrService.java · 22-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/DecryptGiveBackQrService.java#L22-L26), [RsaEncryption.java · 31-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/cipher/RsaEncryption.java#L31-L41)

**Entrada · lo que recibe**

```json
{
  "documentType": "CC",
  "documentNumber": "<número de documento cifrado con RSA>",
  "idCommerce": "commerce1",
  "purchaseDescription": "Purchase description",
  "idtoken": "<token de identidad>",
  "accessToken": "<token de acceso>",
  "idMachine": "<id de sesión>",
  "sub": "<sub del usuario>",
  "value": 50000.0,
  "motive": "001",
  "phoneClient": "<teléfono cifrado con RSA>",
  "emailClient": "<correo cifrado con RSA>",
  "amount": 50000,
  "curCode": "COP",
  "msgPayeeInst": "Payee instruction",
  "msgPayeeProg": "Payee program",
  "terminalId": "Terminal1",
  "clientTransactionId": "Transaction1",
  "codOperation": "OpCode",
  "payerDocumentType": "NIT",
  "payerDocumentId": "987654321",
  "payerFirstName": "John",
  "payerLastName": "Doe"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de un mensaje de la cola de devoluciones
  autonumber
  participant Q as Cola de devoluciones
  participant S as QR Management
  participant D as Tabla de devoluciones
  participant N as Suscripción de estado
  participant R as Caché (Redis)
  participant A as Servicio de selección de cuenta
  participant X as Servicio de devoluciones
  Q->>S: Mensaje con los datos de la devolución
  S->>S: Descifra documentNumber, phoneClient y emailClient
  S->>D: Escribe 01
  S->>N: Publica 01
  S->>R: Lee la caché del usuario y la del comercio
  S->>A: Pide la cuenta de pago
  S->>D: Escribe 02
  S->>N: Publica 02
  S->>X: Envía la devolución
  S->>D: Escribe 03, o 04 con el error
  S->>N: Publica 03 o 04
  S->>D: Si hubo error, escribe otro 04 sin descripción
```

**Paso a paso del diagrama**

1. Un mensaje de la cola de devoluciones inicia el proceso. [GiveBackQrListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L38-L42)
2. Descifra `documentNumber`, `phoneClient` y `emailClient`. [GiveBackQrHandler.java · 154](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L154), [DecryptGiveBackQrService.java · 22-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/DecryptGiveBackQrService.java#L22-L26)
3. Escribe `01`. [GiveBackQrHandler.java · 155-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L155-L164) Ficha en el diccionario de datos: [Tabla de devoluciones](../arquitectura/datos.md#tabla-de-devoluciones).
4. Publica el `01` en la suscripción de estado. [GiveBackQrHandler.java · 166-176](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L166-L176)
5. Valida los datos y lee la caché del usuario y la del comercio. Si algo falla desde el paso 4 hasta el 6, el proceso se corta sin escribir otra fila, y la devolución queda en `01`. [GiveBackQrHandler.java · 178-185](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L178-L185), [QrGiveBackModel.java · 84-94](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/QrGiveBackModel.java#L84-L94) Ficha en el diccionario de datos: [Caché del usuario](../arquitectura/datos.md#caché-del-usuario) y [Caché de comercios](../arquitectura/datos.md#caché-de-comercios).
6. Pide la cuenta de pago al servicio de selección de cuenta, con `idtoken` y `accessToken`. [GiveBackQrHandler.java · 187-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L187-L192), [SelectAccountRequestFactory.java · 22-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/SelectAccountRequestFactory.java#L22-L25)
7. Arma el body y las cabeceras, y escribe `02`. Si falla armarlos, no escribe `02`: salta al paso 12. [GiveBackQrHandler.java · 193-209](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L193-L209)
8. Publica el `02`. [GiveBackQrHandler.java · 210-213](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L210-L213)
9. Llama al servicio externo de devoluciones. [GiveBackQrHandler.java · 215-217](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L215-L217)
10. Si la acepta, escribe `03`. Si devuelve un error, escribe `04` con la descripción del error. [GiveBackQrHandler.java · 218-226](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L218-L226), [GiveBackQrHandler.java · 234-238](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L234-L238)
11. Publica el `03` o el `04`. [GiveBackQrHandler.java · 227-230](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L227-L230), [GiveBackQrHandler.java · 239-242](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L239-L242)
12. Después del `04` con descripción, lanza una excepción que el mismo método atrapa, y esta escribe **otro** `04`, más reciente y sin descripción. Este segundo `04` no se publica. Cualquier otro fallo desde el paso 7, como armar el body o las cabeceras, también termina aquí, en un `04` sin descripción. [GiveBackQrHandler.java · 231](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L231), [GiveBackQrHandler.java · 243-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L243-L248)

### Flujo

```mermaid
flowchart TD
  accTitle: Pasos de una devolución y el código que deja cada uno
  A["Llega un mensaje a la cola de devoluciones"] --> P["Descifra los datos del mensaje"]
  P --> S01["01 · Empezó la devolución"]
  S01 --> B["Lee la caché del usuario y del comercio, y busca la cuenta de pago"]
  B --> B2{"¿Lo logró?"}
  B2 -->|No| PARA["Se detiene sin fila nueva: queda en 01"]
  B2 -->|Sí| S02["02 · Envía la devolución al servicio externo"]
  S02 --> C{"¿El servicio externo la aceptó?"}
  C -->|No| S04["04 · Error, con su descripción"]
  S04 --> S04B["04 · Error, otra vez y sin descripción"]
  C -->|Sí| S03["03 · Devolución hecha"]
```

Cualquier otro fallo después de obtener la cuenta, como armar el body o las cabeceras antes del `02`, también termina en un `04` sin descripción. [GiveBackQrHandler.java · 193-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L193-L248)

### Llamada al servicio de selección de cuenta

Pide la cuenta de pago del comercio después del `01`.

- **Método y URL:** `GET` a la URL de la propiedad `qr.account-selection.consumers.api`, con el parámetro de consulta `product=QR` que agrega el código. [AccountSelectionConsumerHttp.java · 57-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/AccountSelectionConsumerHttp.java#L57-L58), [AccountSelectionConsumerHttp.java · 67-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/AccountSelectionConsumerHttp.java#L67-L82), [AccountSelectionConsumerHttp.java · 123-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/AccountSelectionConsumerHttp.java#L123-L125)

| Cabecera | Origen |
|---|---|
| `Application` | Configuración: `qr.account-selection.consumers.application` |
| `idtoken` | Mensaje: `idtoken` |
| `Authorization` | Mensaje: `Bearer ` seguido de `accessToken` |

[SelectAccountRequestFactory.java · 19-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/SelectAccountRequestFactory.java#L19-L25), [AccountSelectionConsumerHttp.java · 73-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/AccountSelectionConsumerHttp.java#L73-L75)

No lleva cuerpo.

**Qué lee de la respuesta:** con 401 o con un código distinto de 200, falla; también si el cuerpo contiene `4004`. Si no, toma `data.token`, un JWT que decodifica con la clave de `qr.account-selection.jwt-hash`, y saca `accountNumber`, `accountType` y `accountBank`. Un fallo aquí detiene la devolución en `01`. [AccountSelectionConsumerHttp.java · 84-121](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/AccountSelectionConsumerHttp.java#L84-L121), [AccountSelectionConsumerHttp.java · 127-135](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/AccountSelectionConsumerHttp.java#L127-L135), [AccountSelectionResponse.java · 20-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/response/AccountSelectionResponse.java#L20-L33), [PaymentAccountResponseDto.java · 18-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/payment/account/PaymentAccountResponseDto.java#L18-L21)

### Llamada al servicio de devoluciones

Envía la devolución después del `02`. La clase lleva ATH en su nombre (`AthGiveBackQrConsumerHttp`) y usa el cliente con certificado de la librería interna de ATH.

- **Método y URL:** `PUT` a la URL de la propiedad `qr.give-back.consumers.api`, sin ruta ni parámetros agregados. El cliente HTTP con certificado lo da la librería de ATH con la propiedad `qr.dale-runway`. [AthGiveBackQrConsumerHttp.java · 44-48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthGiveBackQrConsumerHttp.java#L44-L48), [AthGiveBackQrConsumerHttp.java · 63-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthGiveBackQrConsumerHttp.java#L63-L77), [AthGiveBackQrConsumerHttp.java · 106-120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthGiveBackQrConsumerHttp.java#L106-L120), [AthTokenManager.java · 44-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/token/AthTokenManager.java#L44-L50)

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/json` |
| `X-RqUID` | Generado: la hora actual en milisegundos desde 1970 |
| `X-Channel` | Fijo: `GOU` |
| `X-CompanyId` | Cuenta de pago: `accountBank` traducido a código (`BBOG` `0001`, `BPOP` `0002`, `BOCC` `0023`, `BAVV` `0052`, `DALE` `0097`). Otro valor hace fallar la devolución |
| `X-GovIssueIdentType` | Mensaje: `payerDocumentType` |
| `X-IdentSerialNum` | Mensaje: `payerDocumentId` |
| `X-IPAddr` | Caché del usuario: `ipAddress` |
| `X-SessKey` | Fijo: `0` |
| `X-Language` | Fijo: `es_CO` |
| `X-Version` | Fijo: `1.0.0` |
| `X-FirstName` | Mensaje: `payerFirstName` |
| `X-LastName` | Mensaje: `payerLastName` |
| `X-KeyAcctId` | Fijo: `0` |
| `X-CustLoginId` | Caché del usuario: `userId` desde la tercera letra |
| `X-CustIdentType` | Caché de comercios: tipo de documento, en mayúsculas |
| `X-CustIdentNum` | Caché de comercios: número de documento |
| `X-Name` | Fijo: `GOU` |
| `X-IBM-Client-Id` | Configuración: `qr.registration.client-id` |
| `X-LegalName` | Mensaje: `purchaseDescription` |
| `X-API-Key` | Configuración: `qr.apikeycore` |
| `X-NextDt` | Generado: fecha actual, `yyyy-MM-dd'T'HH:mm:ss.SSSSSS` |
| `Authorization` | Generado: el tipo y el token que da la librería de ATH con la propiedad `qr.dale-runway` |

[QRGiveBackRequestHeadersFactory.java · 36-98](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRGiveBackRequestHeadersFactory.java#L36-L98), [BankType.java · 11-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/enums/BankType.java#L11-L32), [CommonConstant.java · 118-139](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L118-L139), [CommonConstant.java · 234-237](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L234-L237), [AthTokenManager.java · 28-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/lib/token/AthTokenManager.java#L28-L36)

La librería guarda el token en DynamoDB y lo reutiliza mientras no vence. Ficha en el diccionario de datos: [Tabla de datos volátiles](../arquitectura/datos.md#tabla-de-datos-volátiles).

| Campo | Origen |
|---|---|
| `FormInformationDetail` | `PayeeType` fijo `1`; `MsgPayeeInst`, `MsgPayeeProg` y `PayeeDetail` (`purchaseDescription`) del mensaje |
| `ActualizeStatus.UpdateStatus` | Fijo: `true` |
| `DepAcctIdFrom.DepAcctId` | Cuenta de pago: `AcctId`, `AcctType` y `BankInfo.BankId` (el código del banco), con `BankInfo.BranchId` fijo `1`. Sin número o sin tipo de cuenta, la devolución falla |
| `CurAmt` | Mensaje: `Amt` es `amount` y `CurCode`, `curCode` |
| `FiduciaryInfo` | Mensaje: `TerminalId`, `ClientTransactionId` y `CodOperation` |
| `PersonInfo.ContactInfo` | Mensaje: `PhoneNum.Phone`, `phoneClient` como número, con `PhoneType` vacío; `EmailAddr`, `emailClient` |
| `Memo` | Fijo: `DEVOLUCION QR COMERCIOS` |

[QRGiveBackRequestBodyFactory.java · 37-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/QRGiveBackRequestBodyFactory.java#L37-L90), [GiveBackRequestBody.java · 17-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/request/giveback/GiveBackRequestBody.java#L17-L25), [CommonConstant.java · 225](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L225)

**Estructura · lo que envía.** Lo convierte a JSON con Gson, que omite los campos nulos. Los valores son de ejemplo:

```json
{
  "FormInformationDetail": {
    "PayeeType": 1,
    "MsgPayeeInst": "Payee instruction",
    "MsgPayeeProg": "Payee program",
    "PayeeDetail": "Purchase description"
  },
  "ActualizeStatus": {
    "UpdateStatus": true
  },
  "DepAcctIdFrom": {
    "DepAcctId": {
      "AcctId": "123456789",
      "AcctType": "CAHO",
      "BankInfo": {
        "BankId": "0023",
        "BranchId": "1"
      }
    }
  },
  "CurAmt": {
    "Amt": 50000,
    "CurCode": "COP"
  },
  "FiduciaryInfo": {
    "TerminalId": "Terminal1",
    "ClientTransactionId": "Transaction1",
    "CodOperation": "OpCode"
  },
  "PersonInfo": {
    "ContactInfo": {
      "EmailAddr": "cliente@ejemplo.com",
      "PhoneNum": {
        "PhoneType": "",
        "Phone": 3000000000
      }
    }
  },
  "Memo": "DEVOLUCION QR COMERCIOS"
}
```

**Qué lee de la respuesta:** el código HTTP. Con 202, la devolución quedó hecha y escribe `03`. Con otro código, lee `MsgRsHdr.Status.StatusCode` y usa ese JSON como mensaje de error del `04`. Si la llamada falla por red o el JSON no se lee, el mensaje es `RESPONSE_EXTERNAL_SERVICE_QR_RETURN_ERROR`. [AthGiveBackQrConsumerHttp.java · 69-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthGiveBackQrConsumerHttp.java#L69-L90), [RetrieveTxDto.java · 7-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/retrievetx/RetrieveTxDto.java#L7-L12), [CommonConstant.java · 55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L55), [GiveBackQrHandler.java · 215-242](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L215-L242)

### Publicación en AppSync

Después del `01`, el `02` y el primer `03` o `04`, publica el estado con la mutación `setTransactionReversingStatus`.

- **Método y URL:** `POST` a la URL de la propiedad `aws.appsync.subscription.host` más la de `aws.appsync.uri-graphql`, que `application.yml` fija en `/graphql`. [QrSubMutationParamStore.java · 21-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrSubMutationParamStore.java#L21-L28), [application.yml · 30-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L30-L31), [SubQrGiveBackStatusConsumerHttp.java · 55-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGiveBackStatusConsumerHttp.java#L55-L62)

| Cabecera | Origen |
|---|---|
| `x-api-key` | Configuración: `aws.appsync.subscription.api-key` |

El código no pone otra cabecera: el cuerpo va como texto, sin `Content-Type` propio.

| Campo | Origen |
|---|---|
| `operationName` | Fijo: `setTransactionReversingStatus` |
| `query` | La mutación, armada con el nombre y el tipo de entrada `InputTransactionReversingStatus` |
| `variables.id` | Mensaje: `idMachine` |
| `variables.sub` | Mensaje: `sub` |
| `variables.input.transactionReversingStatus` | El código de estado del paso |
| `variables.input.errorDetailRevQR` | Vacío, salvo en el `04`, que lleva el mensaje de error |

[GiveBackQrHandler.java · 166-176](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L166-L176), [GiveBackQrHandler.java · 262-270](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L262-L270), [SubQrGiveBackStatusConsumerHttp.java · 76-112](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGiveBackStatusConsumerHttp.java#L76-L112), [CommonConstant.java · 196-199](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L196-L199)

**Estructura · lo que envía.** Lo convierte a JSON con Gson, que omite los campos nulos:

```json
{
  "operationName": "setTransactionReversingStatus",
  "query": "mutation setTransactionReversingStatus($id: ID!, $sub: String!, $input: InputTransactionReversingStatus!) {setTransactionReversingStatus    (id: $id, sub: $sub, input: $input) {        id sub        states {            auth {                isValidUser status transactionReversingStatus errorDetailRevQR            }        }    }}",
  "variables": {
    "id": "<id de sesión>",
    "sub": "<sub del usuario>",
    "input": {
      "transactionReversingStatus": "02",
      "errorDetailRevQR": ""
    }
  }
}
```

**Qué lee de la respuesta:** nada; cierra la respuesta sin leerla. Si falla publicar el `01`, la devolución se detiene en `01`; si falla después, lo atrapa el bloque que escribe el `04` sin descripción. [SubQrGiveBackStatusConsumerHttp.java · 63-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGiveBackStatusConsumerHttp.java#L63-L74), [GiveBackQrHandler.java · 243-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L243-L248)

## Códigos de estado

| `status` | Qué significa | Evidencia |
|---|---|---|
| `01` | Empezó la devolución | [GiveBackQrHandler.java · 155-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L155-L164) |
| `02` | Va a enviar la devolución al servicio externo | [GiveBackQrHandler.java · 206-209](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L206-L209) |
| `03` | El servicio externo aceptó la devolución | [GiveBackQrHandler.java · 234-238](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L234-L238) |
| `04` | La devolución falló | [GiveBackQrHandler.java · 220-226](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L220-L226), [GiveBackQrHandler.java · 243-248](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L243-L248) |

Los códigos están definidos en [CommonConstant.java · 186-189](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/constants/CommonConstant.java#L186-L189).

## Dónde se guarda el estado

Cada paso escribe una fila nueva en una tabla de DynamoDB, sin cambiar las anteriores. Así, un comercio tiene varias filas por cada devolución. [QrTraceGiveBackService.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceGiveBackService.java#L32-L45) Ficha en el diccionario de datos: [Tabla de devoluciones](../arquitectura/datos.md#tabla-de-devoluciones).

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla de devoluciones | Tabla de DynamoDB con una fila por paso. Su nombre está fijo en el código, en la constante `TABLE_NAME` | [QrTraceGiveBackDynamodbTable.java · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L24) |
| Clave | `id`, un UUID nuevo por cada fila | [QrTraceGiveBackDynamodbTable.java · 46-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L46-L49), [QrTraceGiveBackService.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceGiveBackService.java#L36) |
| Índice `transaction-index` | Clave: `idCommerce`, con `transaction_index` como clave de orden: el código de estado y la fecha unidos por `#`, por ejemplo `03#1733800000000`. Lo usa la consulta del estado | [QrTraceGiveBackDynamodbTable.java · 51-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L51-L55), [QrTraceGiveBackDynamodbTable.java · 87-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L87-L91), [QrTraceGiveBackService.java · 47-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceGiveBackService.java#L47-L52) |
| Atributos | `status`; `updateDate`, el momento de la escritura en milisegundos desde 1970; `value` y `motive`, que llegan en el mensaje; `clientTransactionId`, y `description`, que solo se llena en el primer `04` | [QrTraceGiveBackDynamodbTable.java · 36-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L36-L44), [GiveBackQrHandler.java · 155-164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L155-L164) |

El servicio escribe `clientTransactionId` siempre nulo o vacío: lo crea nulo y lo pone vacío antes del `03`. [GiveBackQrHandler.java · 161](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L161), [GiveBackQrHandler.java · 234](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L234)

`transaction-index` proyecta todos los atributos: la consulta recibe todo lo que lee. Confirmado en AWS con `describe-table` el 2026-12-24, en el ambiente de desarrollo.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Listener | Escucha la cola de la propiedad `aws.sqs.qr-devolution-queue` y pasa cada mensaje al handler | [GiveBackQrListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/queue/GiveBackQrListener.java#L38-L42) |
| Handler | Ejecuta la devolución paso a paso y escribe el código de cada paso | [GiveBackQrHandler.java · 153-249](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L153-L249) |
| Cachés y cuenta de pago | Lee la caché del usuario y la del comercio, y busca la cuenta de pago | [GiveBackQrHandler.java · 178-192](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L178-L192) |
| Servicio externo de devoluciones | Recibe la devolución después del `02` | [GiveBackQrHandler.java · 206-217](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L206-L217) |
| Cliente del servicio de selección de cuenta | Pide la cuenta de pago. Ver [Llamada al servicio de selección de cuenta](#llamada-al-servicio-de-selección-de-cuenta) | [AccountSelectionConsumerHttp.java · 67-135](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/portal/AccountSelectionConsumerHttp.java#L67-L135) |
| Cliente del servicio de devoluciones | Envía la devolución con el certificado de la librería de ATH. Ver [Llamada al servicio de devoluciones](#llamada-al-servicio-de-devoluciones) | [AthGiveBackQrConsumerHttp.java · 69-120](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/qr/AthGiveBackQrConsumerHttp.java#L69-L120) |
| Cliente de AppSync | Publica el estado de cada paso. Ver [Publicación en AppSync](#publicación-en-appsync) | [SubQrGiveBackStatusConsumerHttp.java · 45-112](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/appsync/SubQrGiveBackStatusConsumerHttp.java#L45-L112) |
| Servicio de trazas | Escribe cada fila nueva en la tabla de devoluciones | [QrTraceGiveBackService.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/QrTraceGiveBackService.java#L32-L45) |
| Tabla de devoluciones | Tabla de DynamoDB con una fila por paso. Ver [Dónde se guarda el estado](#dónde-se-guarda-el-estado) | [QrTraceGiveBackDynamodbTable.java · 24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/QrTraceGiveBackDynamodbTable.java#L24) |
| Suscripción de estado | Publica el estado después de cada código | [GiveBackQrHandler.java · 262-270](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/GiveBackQrHandler.java#L262-L270) |

El estado de la última devolución se consulta con [Consultar estado de devolución](../api/devoluciones/consultar-estado.md).
