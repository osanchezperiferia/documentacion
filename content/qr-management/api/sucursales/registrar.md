---
title: Registrar sucursal
summary: Registra una sucursal en el servicio de registro de sucursales y la guarda en la tabla de sucursales.
---
# Registrar sucursal

Registra una sucursal en el servicio de registro de sucursales y, si este le asigna un `merchantId`, la guarda en la tabla de sucursales. Es la única forma de crear una sucursal.

`POST /v1/qr/branch-office/register`

## Entrada

No lleva cabeceras propias ni parámetros de ruta o de consulta.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `address` | Texto | Sí | Dirección de la sucursal, con la vía y el número separados por un espacio, como `Calle 123 # 45-67`. Los espacios del principio y del final no cuentan. Sin espacio, nula o vacía, la petición falla con HTTP 500. Se guarda tal como llega |
| `nameCommerce` | Texto | No | Nombre de la sucursal. Se envía como `NameCommerce` y se guarda como `branchName` |
| `commerceId` | Texto | No | Comercio al que pertenece la sucursal. Con él se [listan las sucursales del comercio](listar-por-comercio.md); sin él, puede que la sucursal no salga en el listado (ver su aviso) |
| `merchantId` | Texto | Sí | Identificador que se envía al servicio de registro, en la cabecera `X-KeyAcctId`. No es el `merchantId` con el que queda guardada la sucursal: ese lo asigna el servicio de registro |
| `documentType` | Texto | Sí | Tipo de documento de identificación, como `CC`. Va en la cabecera `DocumentType` |
| `identification` | Texto | Sí | Número de ese documento. Va en la cabecera `Identification` |
| `bankId` | Texto | Sí | Código del banco de la cuenta de la sucursal, de cuatro dígitos en las pruebas (`0023`). También va en la cabecera `X-CompanyId` |
| `accountType` | Texto | No | Tipo de la cuenta bancaria de la sucursal |
| `accountNumber` | Texto | No | Número de la cuenta bancaria de la sucursal |
| `cityId` | Texto | No | Código DANE de la ciudad, como `11001`. Es el que recibe el servicio de registro como `DaneCode`. Ordena el [listado](listar-por-comercio.md); sin él, puede que la sucursal no salga en el listado (ver su aviso) |
| `cityName` | Texto | No | Nombre de la ciudad. Solo se guarda |
| `daneCode` | Texto | No | Código DANE de la sucursal. Solo se guarda; no se envía al servicio de registro |
| `legalRepresentativeName` | Texto | No | Nombre del representante legal. Solo se envía al servicio de registro |
| `adminBranchId` | Texto | No | Identificador del administrador de la sucursal. Solo se guarda |
| `adminBranchName` | Texto | No | Nombre del administrador de la sucursal. Solo se guarda |
| `createdBy` | Texto | No | Usuario que crea la sucursal. Solo se guarda |
| `ipAddress` | Texto | Sí | Dirección IP de quien hace el registro. Va en la cabecera `Client-IP` |
| `userAgent` | Texto | Sí | Navegador o cliente de quien hace el registro. Va en la cabecera `User-Agent` |
| `country`, `partnerBankId` | Texto | No | Se aceptan pero no se usan |

El servicio no valida el contenido de ningún campo: los envía y los guarda tal como llegan. Los obligatorios lo son porque, si faltan, la petición falla antes de llamar al servicio de registro: `address`, con HTTP 500, y los seis que van en cabeceras, con `statusCode` `"500"` (ver [Salida](#salida)). [RegisterBranchHeadersFactory.java · 31-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchHeadersFactory.java#L31-L39), [RegisterBranchConsumerHttp.java · 58-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L58-L72)

**Entrada · lo que recibe**

```json
{
  "address": "Calle 123 # 45-67",
  "nameCommerce": "Sucursal Prueba Norte",
  "commerceId": "MER-001",
  "merchantId": "MER-001",
  "documentType": "CC",
  "identification": "1000000001",
  "bankId": "0023",
  "accountType": "CAHO",
  "accountNumber": "123456789",
  "cityId": "11001",
  "cityName": "Bogota",
  "daneCode": "11001",
  "legalRepresentativeName": "Ana Prueba",
  "adminBranchId": "ADM-001",
  "adminBranchName": "Admin Principal",
  "createdBy": "usuario.prueba",
  "ipAddress": "0.0.0.0",
  "userAgent": "Mozilla/5.0"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | `"201"` | El servicio de registro respondió 201 con un `MerchantID`. Sin `message`. La sucursal se guarda |
| 200 | `"201"` | El servicio de registro respondió 201 con un `MerchantID` vacío. Responde `branchInfo` sin `merchantId`. La sucursal no se guarda |
| 200 | `"206"` | El servicio de registro respondió 201 sin `MerchantID`. `message`: `Missing branch identifier in response`. No se guarda |
| 200 | El del servicio de registro | Respondió con otro código menor que 400. `message`: su descripción de estado, o `Unknown error from provider`. No se guarda |
| 200 | El del servicio de registro | Respondió con un código de error (400 o mayor). `message`: el del error de la llamada. No se guarda |
| 200 | `"400"` | Su respuesta no se pudo leer como JSON. No se guarda |
| 200 | `"408"` | Se agotó el tiempo de lectura de la llamada. No se guarda |
| 200 | `"500"` | Faltaba `merchantId`, `documentType`, `identification`, `bankId`, `ipAddress` o `userAgent`. `message`: `value`. No se llama al servicio de registro ni se guarda |
| 200 | `"500"` | La llamada falló por otro motivo, como agotarse el tiempo de conexión o llegar una respuesta sin cuerpo. `message`: el del error, o `unknown error`. No se guarda |
| 400 | — | La petición llegó sin body |
| 500 | — | `address` llegó nula, vacía o sin espacio. No se llama al servicio de registro |
| 500 | — | Falló el guardado en la tabla. La sucursal queda solo en el servicio de registro, y la respuesta no trae su `merchantId`. Reintentar la registra otra vez |

Cómo leer el resultado: la sucursal quedó guardada solo si la respuesta trae `branchInfo.merchantId`; `statusCode` `"201"` sin ese campo no la guardó. Los `statusCode` `"400"` y `"500"` pueden venir del servicio de registro o de un fallo de QR Management; solo el `message` los distingue.

### Ejemplos

**Salida · lo que responde** cuando se guarda:

```json
{
  "statusCode": "201",
  "branchInfo": {
    "enrollmentId": "1234",
    "merchantId": "MERCH-001",
    "xrequestId": "e4eaaaf2-0000-4000-8000-000000000001"
  }
}
```

`branchInfo` trae el `EnrollmentId`, el `MerchantID` y el `X-Request-ID` que devolvió el servicio de registro. Su campo `status` nunca se llena.

El campo sale como `xrequestId`. `BranchInfoDto` no lleva `@JsonProperty` y Lombok genera el getter `getXRequestId()`. Con Micronaut 3.6, el módulo de introspección conserva el nombre que Jackson saca de ese getter cuando no coincide con el de la introspección (`xRequestId`), y Jackson pasa a minúsculas las mayúsculas iniciales de `XRequestId`. `application.yml` no cambia la configuración de Jackson. [BranchInfoDto.java · 9-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/model/dto/BranchInfoDto.java#L9-L20), [gradle.properties · 11](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/gradle.properties#L11)

**Salida · lo que responde** en los demás casos con HTTP 200, sin `branchInfo` (salvo el de `MerchantID` vacío):

```json
{
  "statusCode": "206",
  "message": "Missing branch identifier in response"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Registro de una sucursal
  autonumber
  participant C as Cliente
  participant S as QR Management
  participant P as Servicio de registro de sucursales
  participant D as Tabla de sucursales
  C->>S: POST /register con los datos de la sucursal
  alt address nula o sin espacio
    S-->>C: HTTP 500
  else Falta uno de los seis campos que van en cabeceras
    S-->>C: HTTP 200, statusCode 500, sin llamar
  else Datos completos
    S->>P: POST con las cabeceras y el body armados
    P-->>S: Código HTTP y cuerpo de la respuesta
    alt 201 con MerchantID no vacío
      S->>D: Guarda la sucursal con un branchId nuevo
      alt Se guardó
        S-->>C: HTTP 200, statusCode 201 con branchInfo
      else Falló el guardado
        S-->>C: HTTP 500, queda solo en el servicio de registro
      end
    else Cualquier otro resultado
      S-->>C: HTTP 200, statusCode con el resultado
    end
  end
```

**Paso a paso del diagrama**

1. El cliente envía los datos; el controlador los pasa al handler. [BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36)
2. Para armar el body, QR Management parte `address` en dos por el primer espacio. Si llega nula o sin espacio, falla y responde HTTP 500 sin llamar a nadie. [RegisterBranchBodyFactory.java · 13-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchBodyFactory.java#L13-L24)
3. Si falta uno de los seis campos que van en cabeceras, el cliente HTTP rechaza la cabecera vacía y responde `statusCode` `"500"` con `message` `value`, sin llamar. [RegisterBranchHeadersFactory.java · 31-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchHeadersFactory.java#L31-L39), [RegisterBranchConsumerHttp.java · 58-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L58-L72)
4. El handler pasa las cabeceras y el body (tablas de abajo) al servicio de dominio, que se los da al cliente HTTP; este hace un `POST` a la URL de la propiedad `qr.branch.register.api`. [RegisterBranchService.java · 17-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RegisterBranchService.java#L17-L21), [RegisterBranchConsumerHttp.java · 66-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L66-L73)
5. Primero lee el cuerpo como JSON y después mira el código HTTP. Del JSON toma el `MerchantID` de `MsgRsHdr.Status.AdditionalStatus.AdditionalInformation` y la descripción de estado de `MsgRsHdr.Status.AdditionalStatus.StatusDesc`. [RegisterBranchConsumerHttp.java · 75-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L75-L123)
6. Si es 201 con `MerchantID` no vacío, guarda la fila con estado `ACTIVE` y `createdAt` y `updatedAt` en formato `yyyy-MM-dd'T'HH:mm:ss.SSS`. [RegisterBranchHandler.java · 40-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L40-L52) Ficha en el diccionario de datos: [Tabla de sucursales](../../arquitectura/datos.md#tabla-de-sucursales).
7. Responde `statusCode` `"201"` con `branchInfo`. [RegisterBranchConsumerHttp.java · 113-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L113-L117)
8. Si el guardado falla, responde HTTP 500 y no deshace el registro en el servicio externo. La respuesta no trae el `merchantId` asignado, y el servicio no revisa duplicados: reintentar registra la sucursal otra vez en el servicio de registro. [RegisterBranchHandler.java · 38-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L38-L44)
9. En cualquier otro caso responde el resultado de la llamada, sin guardar. [RegisterBranchHandler.java · 40-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L40-L44)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al registrar una sucursal
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿address tiene un espacio?"}
  C -->|No| E500A["HTTP 500"]
  C -->|Sí| C2{"¿Llegaron los seis campos que van en cabeceras?"}
  C2 -->|No| R500H["statusCode 500, message value, sin llamar"]
  C2 -->|Sí| D["Llama al servicio de registro"]
  D --> F{"¿Cómo terminó la llamada?"}
  F -->|"Tiempo de lectura agotado"| R408["statusCode 408"]
  F -->|"Otro fallo, como tiempo de conexión agotado o respuesta sin cuerpo"| R500["statusCode 500"]
  F -->|"Código 400 o mayor"| RERR["statusCode del servicio de registro"]
  F -->|"Respuesta"| G{"¿El cuerpo es JSON?"}
  G -->|No| R400["statusCode 400"]
  G -->|Sí| H{"¿Respondió 201?"}
  H -->|No| ROTRO["statusCode del servicio de registro"]
  H -->|Sí| I{"¿Trae MerchantID?"}
  I -->|No| R206["statusCode 206"]
  I -->|Sí| J{"¿MerchantID vacío?"}
  J -->|Sí| R201V["statusCode 201, sin guardar"]
  J -->|No| K["Guarda en la tabla"]
  K --> L{"¿Se guardó?"}
  L -->|No| E500B["HTTP 500, queda solo en el servicio de registro"]
  L -->|Sí| R201["statusCode 201, guardada"]
```

### Llamada al servicio de registro de sucursales

- **Método y URL:** `POST` a la URL de la propiedad `qr.branch.register.api`, sin ruta ni parámetros agregados. [QrRielesParamStore.java · 38-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L38-L39), [RegisterBranchConsumerHttp.java · 66-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L66-L73)
- **Qué lee de la respuesta:** con HTTP 201, `MsgRsHdr.Status.AdditionalStatus.AdditionalInformation`, del que toma `MerchantID` y el resto de los datos de la sucursal. Con otro código, `MsgRsHdr.Status.AdditionalStatus.StatusDesc` como mensaje. [RegisterBranchConsumerHttp.java · 75-100](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L75-L100), [RegisterBranchConsumerHttp.java · 101-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L101-L123)

Lo que recibe el servicio de registro:

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/json` |
| `X-camera-reference` | Configuración: `qr.generation.camara-legal` |
| `DocumentType` | Body: `documentType` |
| `Identification` | Body: `identification` |
| `X-KeyAcctId` | Body: `merchantId` |
| `Date` | Generado: fecha actual, `yyyy-MM-dd'T'HH:mm:ss.SSS` |
| `Client-IP` | Body: `ipAddress` |
| `X-Channel` | Fijo: `AVALPAY` |
| `X-Request-ID` | Generado: UUID nuevo |
| `X-CompanyId` | Body: `bankId` |
| `User-Agent` | Body: `userAgent` |
| `ORIGIN` | Fijo: `www.avalpaycenter.com` |
| `X-API-Key` | Configuración: `qr.apikeycore` |
| `X-Apigw-Api-Id` | Configuración: `qr.generation.requestHeaders.apigw-api-id` |

**Estructura · lo que envía al servicio externo**

```json
{
  "NameCommerce": "Sucursal Prueba Norte",
  "BankId": "0023",
  "MDR": "0",
  "FaceSale": true,
  "NotFaceSale": true,
  "PostalAddress": {
    "Address": "Calle",
    "AddressNumber": "123 # 45-67",
    "DaneCode": "11001",
    "Country": "CO"
  },
  "Partner": {
    "AcctId": "123456789",
    "AcctType": "CAHO",
    "BankInfo": {
      "BankId": "0023"
    }
  },
  "LegalRepresentative": {
    "Name": "Ana Prueba"
  }
}
```

`Address` es la primera palabra de `address` y `AddressNumber`, el resto. `DaneCode` lleva `cityId`, no `daneCode`. `MDR`, `FaceSale`, `NotFaceSale` y `Country` son fijos. Los campos sin valor no se envían, por la misma regla de las [respuestas](../index.md#cómo-responde-la-api).

Deja en el log el body que recibe, las cabeceras y el body que envía al servicio de registro, con la `X-API-Key`, y su respuesta. [RegisterBranchConsumerHttp.java · 44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L44), [RegisterBranchConsumerHttp.java · 81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L81)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /register` y pasa el body al handler | [BranchController.java · 32-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/entry/points/controller/BranchController.java#L32-L36) |
| Handler | Arma la llamada, la delega y guarda la sucursal solo si la respuesta es 201 con `MerchantID` no vacío | [RegisterBranchHandler.java · 31-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/handler/RegisterBranchHandler.java#L31-L53) |
| Armado de cabeceras | Construye las 14 cabeceras de la tabla de arriba | [RegisterBranchHeadersFactory.java · 23-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchHeadersFactory.java#L23-L45) |
| Armado del body | Parte `address` en dos y arma el body; si `address` no tiene espacio, falla aquí | [RegisterBranchBodyFactory.java · 11-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/RegisterBranchBodyFactory.java#L11-L42) |
| Servicio de dominio | Recibe las cabeceras y el body y los pasa al cliente HTTP por su puerto, `RegisterBranchConsumer` | [RegisterBranchService.java · 17-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/domain/service/RegisterBranchService.java#L17-L21) |
| Cliente externo | Implementa el puerto: hace la llamada y convierte cada resultado, incluidos los fallos, en un `statusCode` | [RegisterBranchConsumerHttp.java · 39-64](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/consumer/branch/RegisterBranchConsumerHttp.java#L39-L64) |
| Armado de la fila | Toma del body los datos que se guardan, más el `merchantId` asignado, un `branchId` nuevo y el estado `ACTIVE`. No guarda `ipAddress`, `documentType`, `identification`, el `merchantId` del body, `legalRepresentativeName` ni `userAgent` | [BranchProfileBodyFactory.java · 15-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/application/factory/BranchProfileBodyFactory.java#L15-L39) |
| Tiempo de espera | Fija cuánto espera el cliente HTTP para conectar y para leer: los segundos de `qr.integration.timeout.seconds` o, si no está configurada o no es un entero positivo, 29 | [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/http/IntegrationTimeoutProperties.java#L20-L46), [MicronautHttpClientTimeoutListener.java · 24-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/configuration/http/MicronautHttpClientTimeoutListener.java#L24-L30), [application.yml · 35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/resources/application.yml#L35) |
| Repositorio | Crea una fila por cada registro exitoso; no revisa si la sucursal ya existe | [BranchProfileDynamoRepository.java · 43-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/repository/BranchProfileDynamoRepository.java#L43-L49) |
| Tabla de sucursales | Donde queda la sucursal. Ver [Dónde se guardan](index.md#dónde-se-guarda) | [BranchProfileTable.java · 14-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/table/BranchProfileTable.java#L14-L43) |
| Servicio de registro de sucursales | Servicio externo que registra la sucursal y le asigna el `merchantId`. Su URL sale de `qr.branch.register.api` | [QrRielesParamStore.java · 38-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management/blob/902170f8902299df589530ce85455594bd45a41f/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/management/infraestructure/adapter/parameter/QrRielesParamStore.java#L38-L39) |
