---
title: Validar cuenta
summary: Valida en CSC o en DALE que una cuenta exista para el usuario de idtoken y responde un token firmado con la cuenta; cuenta los intentos fallidos por comercio y producto.
---
# Validar cuenta

Confirma que una cuenta bancaria existe y pertenece al usuario que hace la petición. El servicio identifica al usuario con el token `idtoken` y revisa que su comercio no esté bloqueado para el producto. Después pregunta a CSC o a DALE, según el banco. Si la cuenta existe, responde un token firmado con el número, el banco y el tipo de la cuenta. Si no, suma un intento fallido. Cuando la petición llega al código, responde HTTP 200 y el resultado va en `stateCode`.

`POST /account/validate`

## Entrada

### Cabeceras

`idtoken` es obligatoria: si falta, Micronaut responde HTTP 400 sin llegar al controlador. Las otras dos son opcionales. La documentación OpenAPI pide también `Application`, pero el código no la lee. [ValidateAccountController.java · 81-85](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L81-L85), [ValidateAccountController.java · 71-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L71-L75)

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. Con él la librería busca al usuario en Redis. Ver [Filtro de sesión](../index.md#filtro-de-sesión) | `<idtoken cifrado>` |
| `x-request-id` | Texto | No | Identificador de la petición. Si falta o está en blanco, el servicio genera un UUID. Para CSC tiene que ser un UUID: si no, la validación responde `5005` | `d290f1ee-6c54-4b01-90e6-d701748f0851` |
| `x-load-type` | Texto | No | Tipo de carga. Si llega, solo vale `CM`, sin distinguir mayúsculas; otro valor da `4100`. Con `CM` exacto, el servicio firma el token sin validar la cuenta | `CM` |

[ValidateAccountHandler.java · 39-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateAccountHandler.java#L39-L51), [Utils.java · 32-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/Utils.java#L32-L38), [UtilConstant.java · 35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/constant/UtilConstant.java#L35)

### Body

El body es obligatorio y trae la cuenta dentro de `data`. Si falta el body, Micronaut responde HTTP 400; si falta `data`, el servicio responde `4100`. El `stateCode` del body se ignora. [ValidateAccountController.java · 85](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L85), [ValidateAccountMapper.java · 21-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/mapper/ValidateAccountMapper.java#L21-L28)

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `data` | Objeto | Sí | La cuenta que se valida | Los cuatro campos de abajo |
| `data.accountNumber` | Texto | Sí | Número de la cuenta. Para `dale`, es el número de teléfono del usuario | `8170331001` |
| `data.accountBank` | Texto | Sí | Banco: `BAVV`, `BBOG`, `BOCC`, `BPOP` o `dale`, con esas mayúsculas | `BAVV` |
| `data.accountType` | Texto | Sí | Tipo de cuenta: `SDA` o `DDA`, con esas mayúsculas | `SDA` |
| `data.product` | Texto | Sí | Producto para el que se valida: `QR`, `Link`, `PasarelaWebCheckout`, `PasarelaAPI`, `MicrositioAbierto` o `MicrositioCerrado` | `QR` |

[RequestAccountValidate.java · 22-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/request/RequestAccountValidate.java#L22-L47), [AccountRequest.java · 36-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/customerproduct/AccountRequest.java#L36-L58), [BankType.java · 11-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/enums/BankType.java#L11-L31), [AccountType.java · 11-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/enums/AccountType.java#L11-L28), [Product.java · 11-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/enums/Product.java#L11-L36)

Si un campo falta o llega vacío, o su valor no está en la lista, el servicio responde `4100`. Las listas se comparan con el valor tal como llega, sin quitar espacios; después el servicio guarda los cuatro valores sin espacios a los lados. [AccountRequest.java · 40-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/customerproduct/AccountRequest.java#L40-L57), [ArgumentValidator.java · 21-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/validator/ArgumentValidator.java#L21-L49)

**Entrada · lo que recibe**

```json
{
  "data": {
    "accountNumber": "8170331001",
    "accountBank": "BAVV",
    "accountType": "SDA",
    "product": "QR"
  }
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Todas las respuestas del código son HTTP 200 con un objeto que tiene `stateCode` y, solo en el éxito, `data`. Los casos de HTTP 400 y 500 de Micronaut y del filtro de sesión están en esa página. [GenericData.java · 23-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/GenericData.java#L23-L30)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | La cuenta existe: en CSC, una cuenta del cliente tiene el mismo número y tipo; en DALE, el usuario existe y su teléfono es el número pedido. Responde el token |
| 200 | `2000` | `x-load-type` es `CM`, exacto. Responde el token sin leer Redis, sin revisar intentos y sin llamar a CSC ni a DALE |
| 200 | `4004` | CSC no trae ninguna cuenta con el mismo número y tipo. Suma un intento |
| 200 | `4004` | DALE responde un error HTTP, `succeeded` en `false` o un teléfono distinto del número. Suma un intento |
| 200 | `4100` | Falta `data` o uno de sus campos, o el banco, el tipo o el producto no son válidos. No suma intento |
| 200 | `4100` | `x-load-type` llega con un valor distinto de `CM`. No suma intento |
| 200 | `4101` | Se agotó el tiempo de lectura de DALE. Suma un intento |
| 200 | `5005`, o `4100`, `4103` o `4104` | DALE falla con otra excepción, como un error del token, de conexión o de lectura del JSON. El código depende del texto del error. Suma un intento |
| 200 | `4106` | No se pudo leer el usuario en Redis: `idtoken` no se descifra, la llave no existe o no hay conexión |
| 200 | `4106` | La segunda parte del `idtoken` trae `-` o `_`: el filtro de sesión la lee, pero la librería de Redis no. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |
| 200 | `4120` | El comercio está bloqueado para el producto. No llama a CSC ni a DALE |
| 200 | `4121` | `x-load-type` es `CM` y falló la firma del token |
| 200 | `5005` | Falló algo con CSC: el token de acceso, un `x-request-id` que no es UUID, un error HTTP, un tiempo agotado o una respuesta vacía o ilegible. No suma intento |
| 200 | `5005` | El documento del usuario en Redis no se puede partir en tipo y número, falló DynamoDB o falló la firma del token |

[ValidateAccountHandler.java · 38-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateAccountHandler.java#L38-L51), [ValidateAccountService.java · 45-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L45-L79), [UnifiedCscValidationService.java · 30-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L30-L92), [UnifiedDaleValidationService.java · 32-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L32-L93), [ValidationRulesService.java · 39-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L39-L57), [RequiredValueExceptionHandler.java · 26-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L26-L33)

Un `x-load-type` con `cm` en minúsculas pasa el control del handler, pero el servicio solo reconoce `CM` exacto: sigue la validación normal. Ver [Inconsistencias](../../configuracion/inconsistencias.md). [ValidateAccountHandler.java · 41](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateAccountHandler.java#L41), [ValidateAccountService.java · 114-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L114-L116)

Cuando el `stateCode` es `2000`, `data` trae:

| Campo | Tipo | Qué es |
|---|---|---|
| `token` | Texto | JWT firmado con HS512 y la clave `jwt-hash`, decodificada de Base64. Su contenido tiene `body` con `accountNumber`, `accountBank` y `accountType`, la fecha de emisión (`iat`) y un id aleatorio (`jti`). No tiene vencimiento |

[ResponseAccountValidate.java · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseAccountValidate.java#L20-L22), [ResponseTokenService.java · 30-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ResponseTokenService.java#L30-L39), [Account.java · 20-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/customerproduct/Account.java#L20-L25), `JwtManger.class` en `dale-pasarela-commons-1.1.0-6.jar`

Contenido del token, con valores de ejemplo:

```json
{
  "body": {
    "accountNumber": "8170331001",
    "accountBank": "BAVV",
    "accountType": "SDA"
  },
  "iat": 1767225600,
  "jti": "5b0f7c1e-2f4d-4a52-9b7e-3c1d2e4f5a6b"
}
```

### Ejemplos

**Salida · lo que responde** cuando la cuenta existe:

```json
{
  "stateCode": "2000",
  "data": {
    "token": "<JWT firmado>"
  }
}
```

**Salida · lo que responde** cuando la cuenta no existe:

```json
{
  "stateCode": "4004"
}
```

**Salida · lo que responde** cuando el comercio está bloqueado:

```json
{
  "stateCode": "4120"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Validación de una cuenta con idtoken
  autonumber
  participant C as Cliente
  participant F as Filtro de sesión
  participant S as Account Validation
  participant R as Redis
  participant D as Tabla de intentos
  participant T as Token de CSC
  participant B as CSC o DALE
  C->>F: POST con idtoken y el body
  F->>S: Petición con el usuario del token
  S->>S: Valida el body y x-load-type
  S->>R: Lee el usuario con idtoken
  R-->>S: Datos del usuario
  S->>D: Lee los intentos del comercio y el producto
  D-->>S: Intentos y bloqueo
  S->>T: Pide el token de acceso (solo CSC)
  T-->>S: Token
  S->>B: Consulta la cuenta
  B-->>S: Cuentas del cliente o usuario del número
  S->>S: Compara la cuenta
  S->>D: Suma un intento si no la encontró
  S-->>C: HTTP 200 con stateCode y token
```

**Paso a paso del diagrama**

1. El cliente envía el `POST` con `idtoken` y el body. Si falta `idtoken` o el body, Micronaut responde HTTP 400. [ValidateAccountController.java · 76-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L76-L88)
2. El filtro de sesión de la librería descifra `idtoken` y deja el usuario en la petición; si no puede, responde HTTP 500. Ver [Filtro de sesión](../index.md#filtro-de-sesión). `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
3. El handler valida el body y `x-load-type`; si algo falla, responde `4100`. Si `x-request-id` falta, genera uno. Con `x-load-type` `CM`, el servicio firma el token y responde sin seguir. [ValidateAccountHandler.java · 33-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateAccountHandler.java#L33-L52), [ValidateAccountService.java · 46-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L46-L48), [ValidateAccountService.java · 69-79](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L69-L79)
4. Pide a la librería de Redis el usuario de `idtoken`. [ValidateAccountService.java · 50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L50), [UserContextService.java · 29-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UserContextService.java#L29-L35) Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).
5. Recibe el usuario. Si falla, responde `4106`. [ValidateAccountService.java · 60-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L60-L62)
6. Lee la fila de intentos del comercio del usuario y del proceso `AccountValidate<product>`. [ValidateAccountService.java · 52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L52), [ValidationRulesService.java · 23-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L23-L29) Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).
7. Si la fila está bloqueada, responde `4120`. [ValidateAccountService.java · 52-54](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L52-L54)
8. Si el banco no es `dale`, arma la llamada a CSC y la librería pide el token de acceso. Ver [Llamada al servicio de token de CSC](#llamada-al-servicio-de-token-de-csc). [ValidateAccountService.java · 81-95](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L81-L95), [ConsumesModelFactory.java · 38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L38)
9. Recibe el token, de la tabla de datos volátiles o del servicio. [TokenUtil.java · 29-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L29-L45) Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
10. Consulta la cuenta: en CSC, las cuentas del cliente; en DALE, el usuario del número. Ver [Llamada a CSC](#llamada-a-csc) y [Llamada a DALE](#llamada-a-dale). [UnifiedCscValidationService.java · 36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L36), [UnifiedDaleValidationService.java · 38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L38)
11. Recibe la respuesta. Un error de CSC termina en `5005`; uno de DALE, en el código que dice [Respuestas](#respuestas). [ValidateAccountService.java · 63-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L63-L65), [UnifiedDaleValidationService.java · 46-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L46-L50)
12. Compara la cuenta pedida con la respuesta. [UnifiedCscValidationService.java · 48-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L48-L77), [UnifiedDaleValidationService.java · 68-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L68-L71)
13. Si no la encontró, suma un intento y responde `4004`. Ver [Registro del intento fallido](#registro-del-intento-fallido). [UnifiedCscValidationService.java · 40-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L40-L42), [UnifiedDaleValidationService.java · 40-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L40-L42)
14. Si la encontró, firma el token y responde HTTP 200 con `2000`. [UnifiedCscValidationService.java · 79-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L79-L92), [UnifiedDaleValidationService.java · 80-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L80-L93)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al validar una cuenta con idtoken
  A["Llega la petición"] --> B{"¿Trae idtoken y body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿El filtro descifra idtoken?"}
  C -->|No| R500["HTTP 500 del filtro"]
  C -->|Sí| D{"¿data completo y con valores válidos?"}
  D -->|No| E4100["4100"]
  D -->|Sí| E{"¿x-load-type llega?"}
  E -->|"Sí, distinto de CM"| E4100
  E -->|"Sí, CM exacto"| F{"¿Se firma el token?"}
  F -->|Sí| R2000["2000 con token"]
  F -->|No| E4121["4121"]
  E -->|"No, o cm en otras mayúsculas"| G{"¿Se lee el usuario en Redis?"}
  G -->|No| E4106["4106"]
  G -->|Sí| HD{"¿DynamoDB responde al leer los intentos?"}
  HD -->|No| D5005["5005"]
  HD -->|Sí| H{"¿El comercio está bloqueado en el producto?"}
  H -->|Sí| E4120["4120"]
  H -->|No| I{"¿El banco es dale?"}
  I -->|No| J{"¿Se arma la llamada y CSC responde bien?"}
  J -->|No| E5005["5005, sin intento"]
  J -->|Sí| K{"¿Alguna cuenta tiene el mismo número y tipo?"}
  K -->|No| RI{"¿DynamoDB guarda el intento?"}
  RI -->|Sí| N4004["4004 y suma un intento"]
  RI -->|No| D5005
  K -->|Sí| T{"¿Se firma el token?"}
  I -->|Sí| L{"¿DALE responde sin excepción?"}
  L -->|No| RJ{"¿DynamoDB guarda el intento?"}
  RJ -->|Sí| M["Código según el mensaje y suma un intento"]
  RJ -->|No| D5005
  L -->|Sí| O{"¿succeeded y teléfono igual al número?"}
  O -->|No| RI
  O -->|Sí| T
  T -->|Sí| R2000
  T -->|No| F5005["5005"]
```

### Llamada al servicio de token de CSC

La pide la librería `dale-pasarela-commons` con `Util.cscTokenResponse(<ruta>)`, donde `<ruta>` es la propiedad `csc.config.path-parameter-store`. Todo lo que sigue está en la librería: el servicio solo recibe el `accessToken`. [TokenUtil.java · 26-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L26-L45)

1. Busca en la [tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles) la llave `CSCTK_` con los últimos diez caracteres del parámetro `/<ruta>/lib/csc/client-id`. Si encuentra un token, lo usa y no llama al servicio.
2. Si no, arma un cliente con certificado: el almacén JKS del bucket de `/<ruta>/lib/s3/bucket` y el archivo de `/<ruta>/lib/csc/s3/key`, con la clave de `/<ruta>/lib/csc/certificate-password`.
3. Hace un `POST` a la URL del parámetro `/<ruta>/lib/csc/auth-url`, con un formulario.
4. Guarda la respuesta en la tabla de datos volátiles, con vencimiento en ahora más `expiresIn` segundos.

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/x-www-form-urlencoded` |
| `Accept` | Fijo: `application/json` |

| Campo del formulario | Origen |
|---|---|
| `client_id` | Parámetro `/<ruta>/lib/csc/client-id` |
| `client_secret` | Parámetro `/<ruta>/lib/csc/client-secret` |
| `scope` | Parámetro `/<ruta>/lib/csc/scope` |
| `grant_type` | Parámetro `/<ruta>/lib/csc/grant-type` |

De la respuesta lee `access_token`, que va en la cabecera `Authorization` de CSC, y `expires_in`, que fija el vencimiento en la caché. La librería lee esos parámetros directo de Parameter Store, en la región `us-east-2`. Comprobado en `Util.class`, `CscTokenService.class`, `Token.class` y `AwsConfiguration.class` de `dale-pasarela-commons-1.1.0-6.jar`.

Cualquier error de la librería termina en `TokenException` y la validación responde `5005`. [TokenUtil.java · 40-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L40-L43), [ValidateAccountService.java · 63-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L63-L65)

### Llamada a CSC

La petición es un `GET` sin body a la URL de `csc.config.url` seguida de `csc.config.query-param`, pegadas sin separador. Usa el cliente HTTP de CSC, con su certificado y su tiempo de espera. Ver [Clientes HTTP](../../configuracion/propiedades.md#clientes-http). [ConsumesModelFactory.java · 45-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L45-L48), [CscLowLevelClient.java · 43-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/restclient/CscLowLevelClient.java#L43-L48), [CscLowLevelClient.java · 106-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/restclient/CscLowLevelClient.java#L106-L116)

Lo que recibe CSC:

| Cabecera | Origen |
|---|---|
| `X-RqUID` | Generado: los primeros ocho dígitos del número sin signo que forman los últimos 64 bits del UUID de `x-request-id` |
| `X-Channel` | Configuración: `csc.channel` |
| `X-IdentSerialNum` | Caché del usuario: los números de `document` |
| `X-GovIssueIdentType` | Caché del usuario: las letras de `document`, en mayúsculas |
| `X-IPAddr` | Caché del usuario: `ipAddress` |
| `X-NextDt` | Generado: fecha y hora actuales, `yyyy-MM-dd'T'HH:mm:ss`, en la hora del servidor |
| `X-Sesskey` | Caché del usuario: `sessionId` |
| `Authorization` | Generado: `Bearer ` y el token de [Llamada al servicio de token de CSC](#llamada-al-servicio-de-token-de-csc) |
| `X-IBM-Client-Id` | Configuración: `x-ibm-client-id` |
| `apim-debug` | Configuración: `csc.debug` |
| `X-CompanyId` | Body: el código del banco. `BBOG` da `0001`, `BOCC` da `0023`, `BAVV` da `00010524` y `BPOP` da `00010029` |
| `X-Name` | Fijo: `ATH`. Solo con `BBOG` y `BOCC` |
| `X-LegalName` | Fijo: `ATH`. Solo con `BBOG` y `BOCC` |
| `X-Version` | Fijo: vacío. Solo con `BBOG` |

[ConsumesModelFactory.java · 25-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L25-L49), [BankHeaderEnricher.java · 11-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/BankHeaderEnricher.java#L11-L22), [HeadersConstant.java · 14-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/constant/HeadersConstant.java#L14-L31), [Utils.java · 22-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/Utils.java#L22-L38), [BankEntity.java · 11-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/enums/BankEntity.java#L11-L35), [ValidateAccountService.java · 83-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L83-L92)

El cliente lee el cuerpo como texto y lo convierte en `GenericResponseApi`. No revisa el código HTTP de éxito. Un cuerpo vacío, un error HTTP, un tiempo agotado, un JSON ilegible o una URL mal formada lanzan `IntegrationServiceException`, y la validación responde `5005`. [CscLowLevelClient.java · 57-103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/restclient/CscLowLevelClient.java#L57-L103)

Lo que lee de la respuesta:

| Campo | Qué hace con él |
|---|---|
| `PartyAcctRelRec` | Lista de cuentas del cliente. Si no viene, se toma como vacía |
| `PartyAcctRelRec[].PartyAcctRelInfo.CardAcctId.AcctId` | Número de la cuenta, si viene |
| `PartyAcctRelRec[].PartyAcctRelInfo.DepAcctId.AcctId` | Número de la cuenta, si no vino el anterior |
| `PartyAcctRelRec[].PartyAcctRelInfo.DepAcctId.AcctType` | Tipo de la cuenta para `BBOG`, `BOCC` y `BPOP` |
| `PartyAcctRelRec[].PartyAcctRelInfo.CardAcctId.AcctType` | Tipo de la cuenta para `BAVV` |

[GenericResponseApi.java · 25-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/csc/GenericResponseApi.java#L25-L38), [AccountInfo.java · 24-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/csc/AccountInfo.java#L24-L31), [DetailAccount.java · 23-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/csc/DetailAccount.java#L23-L30), [CscAccountValidationSupport.java · 14-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/CscAccountValidationSupport.java#L14-L55)

Una cuenta coincide si su número es igual al pedido y su tipo también, sin distinguir mayúsculas. Antes de comparar, quita los espacios de los dos números y completa con ceros a la izquierda los de menos de 15 dígitos. Basta con que coincida una. [UnifiedCscValidationService.java · 53-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L53-L58), [UnifiedCscValidationService.java · 69-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L69-L106)

La respuesta también puede traer `MsgRsHdr`, `CurAmt`, `ErrorMessage` y `AcctBal`, pero el servicio no los usa. [GenericResponseApi.java · 27-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/csc/GenericResponseApi.java#L27-L37), [AccountInfo.java · 29-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/csc/AccountInfo.java#L29-L30)

Ejemplo de lo que lee de la respuesta de CSC, con valores de prueba:

```json
{
  "PartyAcctRelRec": [
    {
      "PartyAcctRelInfo": {
        "CardAcctId": {
          "AcctId": "000008170331001",
          "AcctType": "SDA"
        }
      }
    }
  ]
}
```

### Llamada a DALE

La petición es un `POST` a la URL de `dale.url-userinfo`, sin cambios. Usa el cliente HTTP de DALE, con su certificado y su tiempo de espera. Ver [Clientes HTTP](../../configuracion/propiedades.md#clientes-http). [ValidateAccountService.java · 97-112](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L97-L112), [DepositDaleConsumer.java · 40-47](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L40-L47), [DepositDaleConsumer.java · 108-121](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L108-L121)

Lo que recibe DALE:

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/json` |
| `TransactionId` | Generado: un UUID nuevo |
| `ChannelId` | Fijo: `GOU` |
| `SessionId` | Cabecera: `x-request-id`, o el UUID que generó el handler |
| `Timestamp` | Generado: fecha y hora actuales, `yyyy-MM-dd'T'HH:mm:ss.SSS`, en la hora del servidor |
| `IpAddress` | Caché del usuario: `ipAddress` |
| `Application` | Fijo: `Postman-UserService` |
| `ApiVersion` | Fijo: `1` |
| `User-Agent` | Caché del usuario: `userAgent` |
| `Authorization` | Generado: `Bearer ` y el token de `TokenUtil.getTokenCertificate` |

[ConsumesModelFactory.java · 51-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L51-L64), [UtilConstant.java · 38-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/constant/UtilConstant.java#L38-L43), [DepositDaleConsumer.java · 118](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L118)

El token de `Authorization` de DALE lo pide `Util.daleFinalVersionTokenResponse(<ruta>, {})`, que no está en ninguna versión disponible de `dale-pasarela-commons`. Ver [Inconsistencias](../../configuracion/inconsistencias.md). [TokenUtil.java · 47-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L47-L57)

El número de la cuenta va en `value`.

**Estructura · lo que envía al servicio externo**

```json
{
  "BkToCstmrStmt": {
    "SplmtryData": {
      "Envlp": {
        "key": "PHONE",
        "value": "3001234567"
      }
    }
  }
}
```

[UnifiedDaleValidationService.java · 53-66](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L53-L66), [RequestUserInfo.java · 20-48](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/depositdale/RequestUserInfo.java#L20-L48)

`Envlp` declara también `documentNumber`, `phoneNumber` y `productNumber`, que el servicio no llena y no se envían. [RequestUserInfo.java · 39-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/depositdale/RequestUserInfo.java#L39-L45)

Lo que lee de la respuesta:

| Campo | Qué hace con él |
|---|---|
| `BkToCstmrStmt.SplmtryData.Envlp.succeeded` | Tiene que ser `true` para que la cuenta exista |
| `BkToCstmrStmt.SplmtryData.Envlp.phoneNumber` | Tiene que ser igual al número de la cuenta pedida |

[UnifiedDaleValidationService.java · 68-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L68-L71), [Envlp.java · 14-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/depositdale/Envlp.java#L14-L28)

Un error HTTP de DALE no lanza excepción: el cliente lo cambia por una respuesta con `succeeded` en `false`, y la validación responde `4004`. Un tiempo de lectura agotado, un JSON ilegible, una URL mal formada o un error del token lanzan `IntegrationServiceException`. [DepositDaleConsumer.java · 68-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L68-L101)

Con una excepción, el servicio elige el código según lo que contenga el mensaje: `Read Timeout` da `4101`, `Internal Server Error` da `4103`, `Bad Request` da `4100` y `Unauthorized` da `4104`. Otro mensaje da `5005`. En todos los casos suma un intento.

Como los errores HTTP de DALE no llegan como excepción, `4100`, `4103` y `4104` solo salen si ese texto aparece dentro del mensaje de otro error. Un tiempo de lectura agotado lleva `Read Timeout` en el mensaje y da `4101`. [DepositDaleConsumer.java · 81-101](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L81-L101), [UnifiedDaleValidationService.java · 46-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L46-L50), [ValidationRulesService.java · 39-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L39-L57), [ErrorConstant.java · 22-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/constant/ErrorConstant.java#L22-L28)

`Envlp` declara además once campos más, como `email` y `accountNumber`, que el servicio no lee. [Envlp.java · 16-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/depositdale/Envlp.java#L16-L27)

Ejemplo de lo que lee de la respuesta de DALE, con valores de prueba:

```json
{
  "BkToCstmrStmt": {
    "SplmtryData": {
      "Envlp": {
        "succeeded": true,
        "phoneNumber": "3001234567"
      }
    }
  }
}
```

### Registro del intento fallido

Cuando la cuenta no existe, o cuando falla DALE, el servicio llama a `RetryService.saveRetryAttempts` de la librería. Le pasa el comercio de la caché del usuario, el proceso `AccountValidate<product>`, el límite `dale.attempt.retries` y los segundos `dale.attempt.time-lock`. Cómo cuenta y cuándo bloquea está en [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos). [ValidationRulesService.java · 31-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L31-L37), [UnifiedCscValidationService.java · 40-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L40-L42), [UnifiedDaleValidationService.java · 73-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L73-L78)

Un error de CSC no suma intento: sube como excepción y la validación responde `5005`. [ValidateAccountService.java · 63-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L63-L65)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Filtro de sesión | Descifra `idtoken` y deja el usuario y el comercio en la petición. Está en la librería de cifrado | `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar` |
| Controlador | Recibe el `POST` en un hilo de entrada y salida, con `@EventLog` e `@InboundTrace`, y pasa los datos al handler | [ValidateAccountController.java · 76-88](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/ValidateAccountController.java#L76-L88) |
| Handler | Valida el body y `x-load-type`, resuelve `x-request-id` y llama al servicio | [ValidateAccountHandler.java · 33-52](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/ValidateAccountHandler.java#L33-L52) |
| Mapper y modelo de entrada | Revisan que `data` exista y que sus valores sean válidos | [ValidateAccountMapper.java · 21-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/mapper/ValidateAccountMapper.java#L21-L28), [AccountRequest.java · 36-58](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/customerproduct/AccountRequest.java#L36-L58), [ArgumentValidator.java · 21-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/validator/ArgumentValidator.java#L21-L49) |
| Servicio de validación | Decide el camino y convierte los errores en `stateCode` | [ValidateAccountService.java · 38-124](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidateAccountService.java#L38-L124) |
| Contexto del usuario | Lee el usuario en Redis y parte su documento | [UserContextService.java · 29-40](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UserContextService.java#L29-L40), [UserCacheAdapter.java · 32-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/redis/portal/usercache/UserCacheAdapter.java#L32-L35), [UserCacheImpl.java · 31-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/portal/redis/usercache/impl/UserCacheImpl.java#L31-L39) |
| Reglas de intentos | Leen el bloqueo, suman intentos y eligen el código de un error de DALE | [ValidationRulesService.java · 23-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L23-L57) |
| Factory de llamadas | Arma la URL y las cabeceras de CSC y de DALE | [ConsumesModelFactory.java · 25-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L25-L64), [BankHeaderEnricher.java · 11-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/BankHeaderEnricher.java#L11-L22) |
| Tokens de acceso | Piden los tokens de CSC y de DALE a la librería | [TokenUtil.java · 29-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L29-L57) |
| Validación con CSC | Llama a CSC, busca la cuenta y suma el intento | [UnifiedCscValidationService.java · 29-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L29-L106), [CscAccountValidationSupport.java · 14-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/CscAccountValidationSupport.java#L14-L55) |
| Cliente de CSC | Hace el `GET` y lee la respuesta | [CscLowLevelClient.java · 50-116](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/restclient/CscLowLevelClient.java#L50-L116) |
| Validación con DALE | Llama a DALE, compara el teléfono y suma el intento | [UnifiedDaleValidationService.java · 31-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L31-L93) |
| Cliente de DALE | Hace el `POST` con el token y lee la respuesta | [DepositDaleConsumer.java · 49-121](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/consumer/DepositDaleConsumer.java#L49-L121) |
| Servicio del token de respuesta | Firma el JWT con la cuenta | [ResponseTokenService.java · 30-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ResponseTokenService.java#L30-L39) |
| Manejador de excepciones | Convierte la `RequiredValueException` en `4100` | [RequiredValueExceptionHandler.java · 20-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L20-L33) |
| Respuesta | `stateCode` y `data.token` | [GenericData.java · 23-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/GenericData.java#L23-L30), [ResponseAccountValidate.java · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseAccountValidate.java#L20-L22) |
