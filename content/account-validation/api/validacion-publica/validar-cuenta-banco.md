---
title: Validar cuenta con datos del cliente
summary: Valida en CSC o en DALE una cuenta con los datos del cliente que llegan en el body, sin idtoken, y responde un token firmado con la cuenta.
---
# Validar cuenta con datos del cliente

Confirma que una cuenta bancaria existe y pertenece a un cliente, sin que haya un usuario en sesión. Quien llama envía la cuenta, el documento del cliente y sus datos de conexión en el body. El servicio revisa que ese cliente no esté bloqueado para el producto y pregunta a CSC o a DALE, según el banco. Si la cuenta existe, responde un token firmado con la cuenta; si no, suma un intento fallido. Cuando el body está completo y el servicio calcula el id del cliente, responde HTTP 200 y el resultado va en `stateCode`.

`POST /account/validate-bank`

## Entrada

### Body

El body es obligatorio y todos sus campos también. Si falta el body, un campo, o un campo llega vacío o solo con espacios, Micronaut responde HTTP 400 sin llegar al handler. [AccountValidateController.java · 23-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L23-L27), [AccountBodyRequest.java · 15-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/dto/AccountBodyRequest.java#L15-L31)

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `accountNumber` | Texto | Sí | Número de la cuenta. Para `dale`, es el número de teléfono del cliente | `8170331001` |
| `accountBank` | Texto | Sí | Banco. `dale`, sin distinguir mayúsculas, va a DALE; `BBOG`, `BOCC`, `BAVV` y `BPOP` van a CSC | `BAVV` |
| `accountType` | Texto | Sí | Tipo de cuenta, que se compara con el de CSC | `SDA` |
| `product` | Texto | Sí | Producto para el que se valida. Va en la clave de la [tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos) | `QR` |
| `requestID` | Texto | Sí | Identificador de la petición. Para CSC tiene que ser un UUID: si no, la validación responde `5005` | `d290f1ee-6c54-4b01-90e6-d701748f0851` |
| `application` | Texto | Sí | Aplicación que llama. El servicio no la usa | `MF_PASARELA_PBG` |
| `documentNumber` | Texto | Sí | Número de documento del cliente | `1000000001` |
| `email` | Texto | Sí | Correo del cliente. El servicio no lo usa | `cliente@correo.com` |
| `phoneNumber` | Texto | Sí | Teléfono del cliente. El servicio no lo usa | `3001234567` |
| `documentType` | Texto | Sí | Tipo de documento del cliente | `CC` |
| `ipAddress` | Texto | Sí | Dirección IP del cliente | `192.0.2.10` |
| `userAgent` | Texto | Sí | Navegador o cliente del usuario. Solo lo usa DALE | `Mozilla/5.0` |
| `sessionID` | Texto | Sí | Sesión del cliente. Solo lo usa CSC | `a1b2c3d4` |

[AccountBodyRequest.java · 18-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/dto/AccountBodyRequest.java#L18-L30), [PublicAccountService.java · 53-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L53-L81), [Utils.java · 32-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/Utils.java#L32-L38)

El body también acepta `commerceId`, pero el handler lo reemplaza siempre. El servicio quita los espacios a los lados de nueve campos; a `requestID`, `ipAddress`, `userAgent` y `sessionID` los deja como llegan. [AccountBodyRequest.java · 31-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/dto/AccountBodyRequest.java#L31-L43), [AccountValidateHandler.java · 22-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/AccountValidateHandler.java#L22-L26)

El servicio no revisa que el banco, el tipo de cuenta ni el producto sean valores conocidos. Un banco desconocido va a CSC con `X-CompanyId` igual a `Not found prefix`. Si CSC responde sin error, ninguna cuenta puede coincidir: responde `4004` y suma un intento. Si CSC responde con error, responde `5005` sin sumar intento. [CscLowLevelClient.java · 72-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/restclient/CscLowLevelClient.java#L72-L78), [BankEntity.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/enums/BankEntity.java#L28-L35), [CscAccountValidationSupport.java · 31-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/CscAccountValidationSupport.java#L31-L55)

**Entrada · lo que recibe**

```json
{
  "accountNumber": "8170331001",
  "accountBank": "BAVV",
  "accountType": "SDA",
  "product": "QR",
  "requestID": "d290f1ee-6c54-4b01-90e6-d701748f0851",
  "application": "MF_PASARELA_PBG",
  "documentNumber": "1000000001",
  "email": "cliente@correo.com",
  "phoneNumber": "3001234567",
  "documentType": "CC",
  "ipAddress": "192.0.2.10",
  "userAgent": "Mozilla/5.0",
  "sessionID": "a1b2c3d4"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Las respuestas del código son HTTP 200 con un objeto que tiene `stateCode` y, solo en el éxito, `data`. Los casos de HTTP 400 y 500 de Micronaut están en esa página. [GenericData.java · 23-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/GenericData.java#L23-L30)

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | La cuenta existe: en CSC, una cuenta del cliente tiene el mismo número y tipo; en DALE, el usuario existe y su teléfono es el número pedido. Responde el token |
| 200 | `4004` | CSC no trae ninguna cuenta con el mismo número y tipo, o el banco es desconocido y CSC responde sin error. Suma un intento |
| 200 | `4004` | DALE responde un error HTTP, `succeeded` en `false` o un teléfono distinto del número. Suma un intento |
| 200 | `4101` | Se agotó el tiempo de lectura de DALE. Suma un intento |
| 200 | `5005`, o `4100`, `4103` o `4104` | DALE falla con otra excepción. El código depende del texto del error, igual que en [Validar cuenta](../validacion-cuenta/validar-cuenta.md#llamada-a-dale). Suma un intento |
| 200 | `4120` | El cliente está bloqueado para el producto. No llama a CSC ni a DALE |
| 200 | `5005` | Falló algo con CSC: el token de acceso, un `requestID` que no es UUID, un error HTTP, un tiempo agotado o una respuesta vacía o ilegible. No suma intento |
| 200 | `5005` | Falló DynamoDB o la firma del token |
| 500 | Sin `stateCode` | Falló el cálculo del SHA-256 del id del cliente, por ejemplo por un `cipher.sha.salt` mal escrito. La `CipherException` sale del handler sin manejador y Micronaut responde su JSON de error |

[PublicAccountService.java · 32-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L32-L51), [AccountValidateHandler.java · 24-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/AccountValidateHandler.java#L24-L26), [SHA256EncryptionLibrary.java · 18-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/SHA256EncryptionLibrary.java#L18-L25), [CipherException.java · 5](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/exception/CipherException.java#L5), [UnifiedCscValidationService.java · 30-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L30-L92), [UnifiedDaleValidationService.java · 32-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L32-L93), [ValidationRulesService.java · 39-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L39-L57)

Cuando el `stateCode` es `2000`, `data` trae `token`: el mismo JWT de [Validar cuenta](../validacion-cuenta/validar-cuenta.md#respuestas), con el número, el banco y el tipo de la cuenta. [ResponseAccountValidate.java · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseAccountValidate.java#L20-L22), [ResponseTokenService.java · 30-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ResponseTokenService.java#L30-L39)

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

**Salida · lo que responde** cuando el cliente está bloqueado:

```json
{
  "stateCode": "4120"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Validación de una cuenta con los datos del cliente
  autonumber
  participant C as Cliente
  participant S as Account Validation
  participant D as Tabla de intentos
  participant T as Token de CSC
  participant B as CSC o DALE
  C->>S: POST con la cuenta y los datos del cliente
  S->>S: Valida el body y calcula el id del cliente
  S->>D: Lee los intentos del cliente y el producto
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

1. El cliente envía el `POST` con el body completo. Si falta un campo o llega vacío, Micronaut responde HTTP 400. [AccountValidateController.java · 23-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L23-L27)
2. El handler quita espacios y calcula el id del cliente: un SHA-256 en hexadecimal del tipo de documento, en minúsculas, seguido del número. La librería de cifrado le agrega una sal. Si el cálculo falla, la excepción no tiene manejador y Micronaut responde HTTP 500. [AccountValidateHandler.java · 22-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/AccountValidateHandler.java#L22-L26), [SHA256EncryptionLibrary.java · 16-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/SHA256EncryptionLibrary.java#L16-L26)
3. Lee la fila de intentos de ese id y del proceso `AccountValidate<product>`. [PublicAccountService.java · 37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L37), [ValidationRulesService.java · 23-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L23-L29) Ficha en el diccionario de datos: [Tabla de intentos](../../arquitectura/datos.md#tabla-de-intentos).
4. Si la fila está bloqueada, responde `4120`. [PublicAccountService.java · 37-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L37-L39), [PublicAccountService.java · 87-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L87-L89)
5. Si el banco no es `dale`, arma la llamada a CSC con los datos del body y la librería pide el token de acceso, igual que en [Validar cuenta](../validacion-cuenta/validar-cuenta.md#llamada-al-servicio-de-token-de-csc). [PublicAccountService.java · 53-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L53-L65)
6. Recibe el token, de la tabla de datos volátiles o del servicio. [TokenUtil.java · 29-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L29-L45) Ficha en el diccionario de datos: [Tabla de datos volátiles](../../arquitectura/datos.md#tabla-de-datos-volátiles).
7. Consulta la cuenta en CSC o en DALE. Ver [Llamada a CSC](#llamada-a-csc) y [Llamada a DALE](#llamada-a-dale). [PublicAccountService.java · 41-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L41-L43)
8. Recibe la respuesta. Un error de CSC termina en `5005`; uno de DALE, en el código que dice [Respuestas](#respuestas). [PublicAccountService.java · 45-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L45-L50)
9. Compara la cuenta pedida con la respuesta, con las mismas reglas de [Validar cuenta](../validacion-cuenta/validar-cuenta.md#llamada-a-csc). [UnifiedCscValidationService.java · 48-77](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L48-L77), [UnifiedDaleValidationService.java · 68-71](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L68-L71)
10. Si no la encontró, suma un intento al id del cliente y responde `4004`. [UnifiedCscValidationService.java · 40-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L40-L42), [UnifiedDaleValidationService.java · 40-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L40-L42)
11. Si la encontró, firma el token y responde HTTP 200 con `2000`. [UnifiedCscValidationService.java · 79-92](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L79-L92), [UnifiedDaleValidationService.java · 80-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L80-L93)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al validar una cuenta con los datos del cliente
  A["Llega la petición"] --> B{"¿Body completo y sin campos vacíos?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se calcula el id del cliente?"}
  C -->|No| R500["HTTP 500 de Micronaut"]
  C -->|Sí| D{"¿DynamoDB responde?"}
  D -->|No| E5005["5005"]
  D -->|Sí| H{"¿El cliente está bloqueado en el producto?"}
  H -->|Sí| E4120["4120"]
  H -->|No| I{"¿El banco es dale?"}
  I -->|No| J{"¿Se arma la llamada y CSC responde bien?"}
  J -->|No| F5005["5005, sin intento"]
  J -->|Sí| K{"¿Alguna cuenta tiene el mismo número y tipo?"}
  K -->|No| RI{"¿DynamoDB guarda el intento?"}
  RI -->|Sí| N4004["4004 y suma un intento"]
  RI -->|No| E5005
  K -->|Sí| T{"¿Se firma el token?"}
  I -->|Sí| L{"¿DALE responde sin excepción?"}
  L -->|No| RJ{"¿DynamoDB guarda el intento?"}
  RJ -->|Sí| M["Código según el mensaje y suma un intento"]
  RJ -->|No| E5005
  L -->|Sí| O{"¿succeeded y teléfono igual al número?"}
  O -->|No| RI
  O -->|Sí| T
  T -->|Sí| R2000["2000 con token"]
  T -->|No| G5005["5005"]
```

### Llamada a CSC

Es la misma llamada de [Validar cuenta](../validacion-cuenta/validar-cuenta.md#llamada-a-csc): `GET` a `csc.config.url` seguido de `csc.config.query-param`, con el token de [Llamada al servicio de token de CSC](../validacion-cuenta/validar-cuenta.md#llamada-al-servicio-de-token-de-csc). Lo que cambia es el origen de cinco cabeceras, que salen del body:

| Cabecera | Origen |
|---|---|
| `X-RqUID` | Generado: los primeros ocho dígitos del número que sale de `requestID` |
| `X-IdentSerialNum` | Body: `documentNumber` |
| `X-GovIssueIdentType` | Body: `documentType`, en mayúsculas |
| `X-IPAddr` | Body: `ipAddress` |
| `X-Sesskey` | Body: `sessionID` |
| `X-CompanyId` | Body: el código de `accountBank`, o `Not found prefix` si el banco es desconocido |

[PublicAccountService.java · 53-65](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L53-L65), [ConsumesModelFactory.java · 25-49](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L25-L49), [BankEntity.java · 28-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/util/enums/BankEntity.java#L28-L35)

Las demás cabeceras, lo que lee de la respuesta y los errores son los de [Validar cuenta](../validacion-cuenta/validar-cuenta.md#llamada-a-csc). Con un banco desconocido, si CSC responde sin error, el tipo de cuenta de CSC queda vacío y ninguna cuenta coincide. [CscAccountValidationSupport.java · 31-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/CscAccountValidationSupport.java#L31-L55)

### Llamada a DALE

Es la misma llamada de [Validar cuenta](../validacion-cuenta/validar-cuenta.md#llamada-a-dale): `POST` a `dale.url-userinfo` con el número de la cuenta en `Envlp.value`. Lo que cambia es el origen de tres cabeceras, que salen del body:

| Cabecera | Origen |
|---|---|
| `SessionId` | Body: `requestID` |
| `IpAddress` | Body: `ipAddress` |
| `User-Agent` | Body: `userAgent` |

[PublicAccountService.java · 67-81](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L67-L81), [ConsumesModelFactory.java · 51-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L51-L64)

El token de `Authorization` de DALE lo pide `Util.daleFinalVersionTokenResponse`, que no está en ninguna versión disponible de `dale-pasarela-commons`. Ver [Inconsistencias](../../configuracion/inconsistencias.md). [TokenUtil.java · 47-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/accountvalidation/csc/util/TokenUtil.java#L47-L57)

### Registro del intento fallido

Es el mismo registro de [Validar cuenta](../validacion-cuenta/validar-cuenta.md#registro-del-intento-fallido), con el id calculado del cliente como `commerceId`. Así, los intentos se cuentan por cliente y producto, no por comercio. [UnifiedCscValidationService.java · 40-42](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L40-L42), [UnifiedDaleValidationService.java · 73-78](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L73-L78), [ValidationRulesService.java · 31-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L31-L37)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST`, valida el body con `@Valid` y registra el body completo con `@InboundTrace`. No usa `@ExecuteOn` | [AccountValidateController.java · 16-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/entry/points/controller/AccountValidateController.java#L16-L28) |
| Body | Clase del dominio con las validaciones `@NotBlank` y la limpieza de espacios | [AccountBodyRequest.java · 15-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/model/dto/AccountBodyRequest.java#L15-L44) |
| Handler | Limpia el body, calcula el id del cliente y llama al servicio | [AccountValidateHandler.java · 20-29](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/handler/AccountValidateHandler.java#L20-L29) |
| SHA-256 | Adaptador de la librería de cifrado que calcula el id del cliente | [SHA256EncryptionLibrary.java · 12-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/cipher/SHA256EncryptionLibrary.java#L12-L26) |
| Servicio público | Revisa el bloqueo, decide el camino y convierte los errores en `5005` | [PublicAccountService.java · 32-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/account/PublicAccountService.java#L32-L89) |
| Reglas de intentos | Leen el bloqueo, suman intentos y eligen el código de un error de DALE | [ValidationRulesService.java · 23-57](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ValidationRulesService.java#L23-L57) |
| Factory de llamadas | Arma la URL y las cabeceras de CSC y de DALE | [ConsumesModelFactory.java · 25-64](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/factory/ConsumesModelFactory.java#L25-L64) |
| Validación con CSC y con DALE | Las mismas de [Validar cuenta](../validacion-cuenta/validar-cuenta.md#elementos) | [UnifiedCscValidationService.java · 29-106](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedCscValidationService.java#L29-L106), [UnifiedDaleValidationService.java · 31-93](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/UnifiedDaleValidationService.java#L31-L93) |
| Servicio del token de respuesta | Firma el JWT con la cuenta | [ResponseTokenService.java · 30-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/domain/service/ResponseTokenService.java#L30-L39) |
| Respuesta | `stateCode` y `data.token` | [GenericData.java · 23-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/GenericData.java#L23-L30), [ResponseAccountValidate.java · 20-22](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-account-validation/blob/fd5c31dfb9530a7e8b4c9779070327e2259d9e78/src/main/java/com/avaldigitallabs/ms/application/data/response/ResponseAccountValidate.java#L20-L22) |
