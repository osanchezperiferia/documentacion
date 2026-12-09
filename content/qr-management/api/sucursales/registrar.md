---
title: Registrar sucursal
summary: Registra una sucursal en el proveedor externo y la guarda en la tabla de sucursales.
---
# Registrar sucursal

`POST /v1/qr/branch-office/register`

Registra una sucursal nueva de un comercio. El servicio la envía primero al proveedor externo de registro de sucursales; si el proveedor la acepta y le asigna un `merchantId`, la guarda en la tabla de sucursales con ese identificador.

## Petición

### Cabeceras

Ninguna es obligatoria. El servicio usa estas para identificar la petición en los logs:

| Cabecera | Descripción |
|---|---|
| `x-amzn-requestid` | Identificador de la petición. |
| `X-Request-ID` | Se usa si no llega `x-amzn-requestid`. Si no llega ninguna de las dos, el servicio genera un identificador. |

### Body

No lleva parámetros de ruta ni de consulta. Todos los datos van en el body, y todos son texto.

| Campo | Descripción |
|---|---|
| `ipAddress` | IP del cliente. Se envía al proveedor en la cabecera `Client-IP`. |
| `documentType` | Tipo de documento del comercio. Se envía al proveedor en la cabecera `DocumentType`. |
| `identification` | Número de documento del comercio. Se envía al proveedor en la cabecera `Identification`. |
| `merchantId` | Identificador del comercio ante el proveedor. Se envía en la cabecera `X-KeyAcctId`. No se guarda: la sucursal se guarda con el `merchantId` que devuelve el proveedor. |
| `accountType` | Tipo de la cuenta bancaria de la sucursal. Se envía al proveedor y se guarda. |
| `accountNumber` | Número de la cuenta bancaria. Se envía al proveedor y se guarda. |
| `nameCommerce` | Nombre de la sucursal. Se envía al proveedor y se guarda como `branchName`. |
| `bankId` | Banco de la cuenta. Se envía al proveedor (en la cabecera `X-CompanyId` y en el body) y se guarda. |
| `address` | Dirección. **Es obligatoria y debe tener al menos un espacio**: el servicio la parte en el primer espacio para enviarla al proveedor. Se guarda completa. |
| `daneCode` | Código DANE de la ciudad. Solo se guarda. |
| `cityId` | Ciudad. Se envía al proveedor como `DaneCode` y se guarda. |
| `cityName` | Nombre de la ciudad. Solo se guarda. |
| `legalRepresentativeName` | Nombre del representante legal. Se envía al proveedor. |
| `adminBranchId` | Identificador del administrador de la sucursal. Solo se guarda. |
| `adminBranchName` | Nombre del administrador de la sucursal. Solo se guarda. |
| `commerceId` | Comercio dueño de la sucursal. Se guarda y sirve para [listar sus sucursales](listar-por-comercio.md). |
| `createdBy` | Usuario que crea la sucursal. Solo se guarda. |
| `userAgent` | Navegador o aplicación del cliente. Se envía al proveedor en la cabecera `User-Agent`. |

El body también admite `country` y `partnerBankId`, pero el servicio no los usa: el país que se envía al proveedor es siempre `CO`.

> **Por validar.** Los valores permitidos de `documentType`, `accountType`, `bankId` y `cityId`. Los define el proveedor externo.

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

Este endpoint responde **HTTP 200 aunque el registro falle**. El resultado real está en el campo `statusCode` del cuerpo.

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | `"201"` | La sucursal quedó registrada en el proveedor y guardada en la tabla. |
| 200 | `"206"` | El proveedor aceptó el registro, pero no devolvió `merchantId`. No se guarda nada. |
| 200 | `"400"` | La respuesta del proveedor no es un JSON válido. |
| 200 | `"408"` | El proveedor no respondió a tiempo. |
| 200 | `"500"` | Falló la llamada al proveedor por otro motivo. |
| 200 | Código del proveedor | El proveedor respondió con otro código, por ejemplo un error 4xx o 5xx. |
| 500 | No aplica | `address` llegó vacía o sin espacios, o falló el guardado en la tabla. |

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

> **Por validar.** El nombre exacto con el que aparece `xRequestId` en el JSON. Por la forma en que se genera, podría llegar como `xrequestId`.

### Registro rechazado

Cuando el proveedor rechaza el registro, `message` trae la descripción que dio el proveedor, o `"Unknown error from provider"` si no dio ninguna. Si falta el `merchantId`, el mensaje es `"Missing branch identifier in response"`.

```json
{
  "statusCode": "206",
  "message": "Missing branch identifier in response"
}
```

### Error inesperado

El cuerpo es texto plano, no JSON:

```text
Error, please wait a few minutes before you try again.
```

> **Importante.** Si el proveedor registra la sucursal pero falla el guardado en la tabla, el cliente recibe HTTP 500 y la sucursal queda creada solo en el proveedor. El servicio no reintenta ni deshace el registro.

## Cómo funciona

```mermaid
sequenceDiagram
  accTitle: Registro de una sucursal
  participant C as Cliente
  participant S as QR Management
  participant P as Proveedor de sucursales
  participant D as Tabla de sucursales
  C->>S: POST /register con los datos
  S->>P: Registra la sucursal
  P-->>S: Resultado y merchantId
  alt Registro aceptado con merchantId
    S->>D: Guarda la sucursal
    S-->>C: statusCode 201
  else Registro rechazado
    S-->>C: statusCode con el error
  end
```

1. El servicio arma la petición al proveedor con los datos del body y su propia configuración. Además, agrega la fecha, el canal `AVALPAY` y un identificador de petición nuevo.
2. Envía la sucursal al proveedor con una comisión (`MDR`) de `"0"`, venta presencial y no presencial activas y país `CO`. La dirección del proveedor se lee del parámetro `qr.branch.register.api` en AWS Parameter Store.
3. Solo un registro aceptado (`201`) que trae `merchantId` se considera exitoso. En cualquier otro caso, el servicio devuelve el error sin guardar nada.
4. Si el registro es exitoso, guarda la sucursal con un `branchId` nuevo, estado `ACTIVE` y las fechas de creación y actualización.

## Qué cambia

- **Tabla de sucursales.** Se crea una fila, solo si el registro sale bien. Cada registro genera un `branchId` nuevo, así que registrar dos veces la misma sucursal crea dos filas.
- **Proveedor externo.** Se registra la sucursal.
