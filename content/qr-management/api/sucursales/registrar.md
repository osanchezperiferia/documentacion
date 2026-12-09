---
title: Registrar sucursal
summary: Registra una sucursal en el servicio externo de registro de sucursales y la guarda en la tabla de sucursales.
---
# Registrar sucursal

`POST /v1/qr/branch-office/register`

Envía la sucursal al servicio externo de registro de sucursales. Si ese servicio responde HTTP 201 con un `merchantId`, la guarda en la tabla de sucursales con ese identificador.

## Petición

### Cabeceras

Este endpoint no lee cabeceras. Solo aplica el filtro de [trazabilidad](../index.md#trazabilidad) que tienen todas las rutas.

### Body

No lleva parámetros de ruta ni de consulta. Todos los campos son texto y ninguno tiene validaciones.

| Campo | Qué hace el servicio con él |
|---|---|
| `ipAddress` | Lo envía al servicio externo en la cabecera `Client-IP`. |
| `documentType` | Lo envía en la cabecera `DocumentType`. |
| `identification` | Lo envía en la cabecera `Identification`. |
| `merchantId` | Lo envía en la cabecera `X-KeyAcctId`. No lo guarda: guarda el `merchantId` que devuelve el servicio externo. |
| `accountType` | Lo envía en el body como `Partner.AcctType` y lo guarda. |
| `accountNumber` | Lo envía en el body como `Partner.AcctId` y lo guarda. |
| `nameCommerce` | Lo envía en el body como `NameCommerce` y lo guarda como `branchName`. |
| `bankId` | Lo envía en la cabecera `X-CompanyId` y en el body como `BankId` y `Partner.BankInfo.BankId`. Lo guarda. |
| `address` | **Obligatorio en la práctica.** Quita los espacios de los extremos y lo parte en el primer espacio: la primera palabra va como `PostalAddress.Address` y el resto como `PostalAddress.AddressNumber`. Lo guarda completo. Si llega nulo, vacío o sin espacios, la petición falla con HTTP 500 antes de llamar al servicio externo. |
| `daneCode` | Solo lo guarda. |
| `cityId` | Lo envía en el body como `PostalAddress.DaneCode` y lo guarda. |
| `cityName` | Solo lo guarda. |
| `legalRepresentativeName` | Lo envía en el body como `LegalRepresentative.Name`. No lo guarda. |
| `adminBranchId` | Solo lo guarda. |
| `adminBranchName` | Solo lo guarda. |
| `commerceId` | Solo lo guarda. Es el valor por el que se [listan las sucursales de un comercio](listar-por-comercio.md). |
| `createdBy` | Solo lo guarda. |
| `userAgent` | Lo envía en la cabecera `User-Agent`. |
| `country` | No lo usa. |
| `partnerBankId` | No lo usa. |

> **Por validar.** Qué valores acepta el servicio externo en `documentType`, `accountType`, `bankId` y `cityId`. El código no los restringe.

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

Este endpoint responde **HTTP 200 aunque el registro no salga bien**. El resultado está en el campo `statusCode` del cuerpo.

| HTTP | `statusCode` | Cuándo ocurre | `message` |
|---|---|---|---|
| 200 | `"201"` | El servicio externo respondió 201 con `MerchantID`. Si ese `merchantId` no está vacío, la sucursal se guarda. | `""` |
| 200 | `"206"` | El servicio externo respondió 201, pero sin `MerchantID`. No se guarda nada. | `"Missing branch identifier in response"` |
| 200 | El código del servicio externo | Respondió con un código menor que 400 y distinto de 201. | La descripción de estado que envió, o `"Unknown error from provider"` si no envió ninguna. |
| 200 | El código del servicio externo | Respondió con un código de error (400 o mayor). | El mensaje del error de la llamada. |
| 200 | `"400"` | La respuesta del servicio externo no se pudo leer como JSON. | El mensaje del error de lectura. |
| 200 | `"408"` | Se agotó el tiempo de espera de la llamada. | El mensaje del error, o `"unknown error"`. |
| 200 | `"500"` | La llamada falló por cualquier otro motivo. | El mensaje del error, o `"unknown error"`. |
| 400 | No aplica | La petición llegó sin body. La responde Micronaut antes de llegar al servicio. | No aplica: el cuerpo es el error de Micronaut `Required Body [requestDto] not specified`. |
| 500 | No aplica | `address` llegó nula, vacía o sin espacios, o falló el guardado en la tabla. | No aplica: el cuerpo es solo el texto `Error, please wait a few minutes before you try again.` |

> **Importante.** Si el servicio externo responde 201 con un `merchantId` vacío (`""`), el endpoint devuelve `statusCode` `"201"`, pero la sucursal no se guarda en la tabla.

> **Importante.** Si el servicio externo registra la sucursal pero falla el guardado en la tabla, el endpoint responde HTTP 500 y la sucursal queda registrada solo en el servicio externo. El código no reintenta ni deshace el registro.

### Registro exitoso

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

> **Por validar.** El nombre exacto con el que sale `xRequestId` en el JSON. La clase no fija el nombre, y por cómo está escrito el campo podría salir como `xrequestId`.

### Registro no exitoso

En todos los casos con HTTP 200 que no son `"201"`, el cuerpo trae `statusCode` y `message`, y no trae `branchInfo`:

```json
{
  "statusCode": "206",
  "message": "Missing branch identifier in response"
}
```

## Cómo funciona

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

1. Arma las cabeceras y el body para el servicio externo (detalle abajo).
2. Hace un `POST` a la URL de la propiedad `qr.branch.register.api`.
3. Lee la respuesta. Busca el `merchantId` en `MsgRsHdr.Status.AdditionalStatus.AdditionalInformation.MerchantID` y la descripción de estado en `MsgRsHdr.Status.AdditionalStatus.StatusDesc`.
4. Si la respuesta es 201 y el `merchantId` no está vacío, guarda la sucursal con un `branchId` nuevo (UUID), estado `ACTIVE` y la fecha actual como `createdAt` y `updatedAt`, con el formato `yyyy-MM-dd'T'HH:mm:ss.SSS`.
5. Devuelve al cliente el resultado del paso 3.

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

`MDR`, `FaceSale`, `NotFaceSale` y `Country` tienen siempre esos valores.

## Qué cambia

- **Tabla de sucursales.** Se crea una fila solo si el registro sale bien. El servicio no revisa si la sucursal ya existe: cada registro exitoso crea una fila nueva con un `branchId` nuevo.
- **Servicio externo.** Recibe el registro de la sucursal.
