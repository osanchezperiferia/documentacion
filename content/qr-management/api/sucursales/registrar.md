---
title: Registrar sucursal
summary: Registra una sucursal en el servicio externo de registro de sucursales y la guarda en la tabla de sucursales.
---
# Registrar sucursal

`POST /v1/qr/branch-office/register`

Registra una sucursal en el servicio externo de registro de sucursales. Si ese servicio le asigna un `merchantId`, la guarda en la tabla de sucursales con ese identificador.

## Petición

### Cabeceras

No lleva cabeceras propias.

### Parámetros

No lleva parámetros de ruta ni de consulta.

### Body

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `ipAddress` | Texto | No | Dirección IP del cliente. |
| `documentType` | Texto | No | Tipo de documento de identificación. |
| `identification` | Texto | No | Número de identificación. |
| `merchantId` | Texto | No | Identificador que se envía al servicio externo. No es el `merchantId` con el que se guarda la sucursal: ese lo asigna el servicio externo. |
| `accountType` | Texto | No | Tipo de la cuenta bancaria de la sucursal. |
| `accountNumber` | Texto | No | Número de la cuenta bancaria de la sucursal. |
| `nameCommerce` | Texto | No | Nombre de la sucursal. |
| `bankId` | Texto | No | Banco de la cuenta de la sucursal. |
| `address` | Texto | Sí | Dirección de la sucursal. Debe tener al menos un espacio. |
| `daneCode` | Texto | No | Código DANE de la sucursal. |
| `cityId` | Texto | No | Ciudad de la sucursal. |
| `cityName` | Texto | No | Nombre de la ciudad. |
| `legalRepresentativeName` | Texto | No | Nombre del representante legal. |
| `adminBranchId` | Texto | No | Identificador del administrador de la sucursal. |
| `adminBranchName` | Texto | No | Nombre del administrador de la sucursal. |
| `commerceId` | Texto | No | Comercio al que pertenece la sucursal. Con este valor se [listan las sucursales de un comercio](listar-por-comercio.md). |
| `createdBy` | Texto | No | Usuario que crea la sucursal. |
| `userAgent` | Texto | No | User-Agent del cliente. |
| `country` | Texto | No | No se usa. |
| `partnerBankId` | Texto | No | No se usa. |

> **Nota.** El servicio no valida ningún campo: los envía y los guarda tal como llegan. Solo `address` hace fallar la petición: si llega nula, vacía o sin espacios, responde HTTP 500 antes de llamar al servicio externo.

```json
{
  "ipAddress": "203.0.113.10",
  "documentType": "TIPO-DOC-EJEMPLO",
  "identification": "000000001",
  "merchantId": "MERCHANT-EJEMPLO-01",
  "accountType": "TIPO-CUENTA-EJEMPLO",
  "accountNumber": "0000000000",
  "nameCommerce": "Sucursal Ejemplo Norte",
  "bankId": "0000",
  "address": "Calle 00 # 00-00",
  "daneCode": "00000",
  "cityId": "00000",
  "cityName": "Ciudad Ejemplo",
  "legalRepresentativeName": "Persona Ejemplo",
  "adminBranchId": "ADMIN-EJEMPLO-01",
  "adminBranchName": "Administrador Ejemplo",
  "commerceId": "COMERCIO-EJEMPLO-01",
  "createdBy": "usuario.ejemplo",
  "userAgent": "AgenteEjemplo/1.0"
}
```

## Respuestas

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

| HTTP | `statusCode` | Cuándo ocurre | Qué pasa con la sucursal |
|---|---|---|---|
| 200 | `"201"` | El servicio externo respondió 201 con un `MerchantID` no vacío. `message` llega vacío. | Se guarda. |
| 200 | `"201"` | El servicio externo respondió 201 con un `MerchantID` vacío (`""`). | No se guarda. |
| 200 | `"206"` | El servicio externo respondió 201 sin `MerchantID`. `message`: `Missing branch identifier in response`. | No se guarda. |
| 200 | El del servicio externo | El servicio externo respondió con un código menor que 400 y distinto de 201. `message`: su descripción de estado, o `Unknown error from provider` si no envió ninguna. | No se guarda. |
| 200 | El del servicio externo | El servicio externo respondió con un código de error (400 o mayor). `message`: el mensaje del error de la llamada. | No se guarda. |
| 200 | `"400"` | La respuesta del servicio externo no se pudo leer como JSON. `message`: el mensaje del error de lectura. | No se guarda. |
| 200 | `"408"` | Se agotó el tiempo de espera de la llamada. `message`: el mensaje del error, o `unknown error`. | No se guarda. |
| 200 | `"500"` | La llamada falló por cualquier otro motivo. `message`: el mensaje del error, o `unknown error`. | No se guarda. |
| 400 | No aplica | La petición llegó sin body. | No se guarda. |
| 500 | No aplica | `address` llegó nula, vacía o sin espacios. | No se guarda ni se envía al servicio externo. |
| 500 | No aplica | El servicio externo registró la sucursal y después falló el guardado en la tabla. | Queda solo en el servicio externo. |

### Ejemplo de éxito

```json
{
  "statusCode": "201",
  "message": "",
  "branchInfo": {
    "enrollmentId": "ENROLL-EJEMPLO-01",
    "merchantId": "MERCHANT-EJEMPLO-01",
    "xRequestId": "00000000-0000-0000-0000-000000000000"
  }
}
```

`branchInfo` lleva los valores `EnrollmentId`, `MerchantID` y `X-Request-ID` que devolvió el servicio externo. También tiene un campo `status` que este endpoint nunca llena.

### Ejemplo de sucursal no encontrada

No aplica: este endpoint no busca una sucursal guardada.

### Ejemplo de respuesta no exitosa

En todos los casos con HTTP 200 que no son `"201"`, el cuerpo trae `statusCode` y `message`, sin `branchInfo`:

```json
{
  "statusCode": "206",
  "message": "Missing branch identifier in response"
}
```

## Qué cambia

- **Servicio externo de registro.** Recibe el registro de la sucursal.
- **Tabla de sucursales.** Crea una fila solo si el servicio externo responde 201 con un `merchantId` no vacío. No revisa si la sucursal ya existe: cada registro exitoso crea una fila nueva, con un `branchId` nuevo.
- **Campos que guarda.** `nameCommerce` (como `branchName`), `commerceId`, `cityId`, `cityName`, `daneCode`, `address` completa, `bankId`, `accountType`, `accountNumber`, `adminBranchId`, `adminBranchName` y `createdBy`, más el `merchantId` que devolvió el servicio externo. No guarda `ipAddress`, `documentType`, `identification`, el `merchantId` del body, `legalRepresentativeName` ni `userAgent`.
- **Colas.** No publica mensajes.

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Registro de una sucursal
  participant C as Cliente
  participant S as QR Management
  participant P as Servicio externo de registro
  participant D as Tabla de sucursales
  C->>S: POST /register con los datos
  S->>P: POST con cabeceras y body
  P-->>S: Respuesta
  alt 201 con MerchantID no vacío
    S->>D: Guarda la sucursal
    S-->>C: statusCode 201
  else Cualquier otro caso
    S-->>C: statusCode con el resultado
  end
```

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar una sucursal
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿address tiene un espacio?"}
  C -->|No| E500A["HTTP 500"]
  C -->|Sí| D["Llama al servicio externo"]
  D --> F{"¿Cómo terminó la llamada?"}
  F -->|"Tiempo agotado"| R408["HTTP 200, statusCode 408"]
  F -->|"Otro fallo"| R500["HTTP 200, statusCode 500"]
  F -->|"Error (400 o más)"| RERR["HTTP 200, statusCode del servicio externo"]
  F -->|"Respuesta"| G{"¿El cuerpo es JSON?"}
  G -->|No| R400["HTTP 200, statusCode 400"]
  G -->|Sí| H{"¿Respondió 201?"}
  H -->|No| ROTRO["HTTP 200, statusCode del servicio externo"]
  H -->|Sí| I{"¿Trae MerchantID?"}
  I -->|No| R206["HTTP 200, statusCode 206"]
  I -->|Sí| J{"¿MerchantID vacío?"}
  J -->|Sí| R201V["HTTP 200, statusCode 201, sin guardar"]
  J -->|No| K["Guarda en la tabla"]
  K --> L{"¿Se guardó?"}
  L -->|No| E500B["HTTP 500, queda solo en el servicio externo"]
  L -->|Sí| R201["HTTP 200, statusCode 201"]
```

### Pasos

1. Arma las cabeceras y el body para el servicio externo (detalle abajo).
2. Hace un `POST` a la URL de la propiedad `qr.branch.register.api`.
3. Lee la respuesta: toma el `merchantId` de `MsgRsHdr.Status.AdditionalStatus.AdditionalInformation.MerchantID` y la descripción de estado de `MsgRsHdr.Status.AdditionalStatus.StatusDesc`.
4. Si la respuesta es 201 y el `merchantId` no está vacío, guarda la sucursal con un `branchId` nuevo (UUID), estado `ACTIVE` y la fecha actual en `createdAt` y `updatedAt`, con el formato `yyyy-MM-dd'T'HH:mm:ss.SSS`.
5. Devuelve al cliente el resultado del paso 3. Si falla el guardado, no reintenta ni deshace el registro en el servicio externo.

### Lo que se envía al servicio externo

| Cabecera | Valor |
|---|---|
| `Content-Type` | `application/json` |
| `X-camera-reference` | La propiedad `qr.generation.camara-legal`. |
| `DocumentType` | `documentType` del body. |
| `Identification` | `identification` del body. |
| `X-KeyAcctId` | `merchantId` del body. |
| `Date` | La fecha actual, con el formato `yyyy-MM-dd'T'HH:mm:ss.SSS`. |
| `Client-IP` | `ipAddress` del body. |
| `X-Channel` | `AVALPAY` |
| `X-Request-ID` | Un UUID nuevo. |
| `X-CompanyId` | `bankId` del body. |
| `User-Agent` | `userAgent` del body. |
| `ORIGIN` | `www.avalpaycenter.com` |
| `X-API-Key` | La propiedad `qr.apikeycore`. |
| `X-Apigw-Api-Id` | La propiedad `qr.generation.requestHeaders.apigw-api-id`. |

| Campo enviado | Sale de |
|---|---|
| `NameCommerce` | `nameCommerce` del body. |
| `BankId` | `bankId` del body. |
| `MDR` | Siempre `"0"`. |
| `FaceSale` | Siempre `true`. |
| `NotFaceSale` | Siempre `true`. |
| `PostalAddress.Address` | La primera palabra de `address`, sin los espacios de los extremos. |
| `PostalAddress.AddressNumber` | El resto de `address`, desde el primer espacio. |
| `PostalAddress.DaneCode` | `cityId` del body (no `daneCode`). |
| `PostalAddress.Country` | Siempre `"CO"`. |
| `Partner.AcctId` | `accountNumber` del body. |
| `Partner.AcctType` | `accountType` del body. |
| `Partner.BankInfo.BankId` | `bankId` del body. |
| `LegalRepresentative.Name` | `legalRepresentativeName` del body. |

```json
{
  "NameCommerce": "Sucursal Ejemplo Norte",
  "BankId": "0000",
  "MDR": "0",
  "FaceSale": true,
  "NotFaceSale": true,
  "PostalAddress": {
    "Address": "Calle",
    "AddressNumber": "00 # 00-00",
    "DaneCode": "00000",
    "Country": "CO"
  },
  "Partner": {
    "AcctId": "0000000000",
    "AcctType": "TIPO-CUENTA-EJEMPLO",
    "BankInfo": {
      "BankId": "0000"
    }
  },
  "LegalRepresentative": {
    "Name": "Persona Ejemplo"
  }
}
```

## Por validar

> **Por validar.** Qué valores acepta el servicio externo en `documentType`, `accountType`, `bankId` y `cityId`. El código no los restringe, así que un valor no aceptado solo se descubre en la respuesta del servicio externo.

> **Por validar.** El ejemplo muestra `xRequestId`; según cómo está escrita la clase, podría llegar como `xrequestId`. Importa a quien lea ese campo de la respuesta.

## Código

- Controlador: [BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36)
- Handler: [RegisterBranchHandler.java · 31-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L31-L53)
- Cliente externo: [RegisterBranchConsumerHttp.java · 39-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L39-L123)
- Repositorio: [BranchProfileDynamoRepository.java · 43-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L43-L49)
