---
title: Crear perfil del comercio
summary: Valida los datos del comercio, lo guarda en la tabla de comercios (nuevo o sobre el que ya tiene el mismo usuario), envía el perfil del cliente a su cola y deja el evento de analítica.
---
# Crear perfil del comercio

Guarda el perfil de un comercio con su dirección, ubicación, documento y datos del negocio. Si el usuario ya tiene un comercio, lo reemplaza conservando su `id`, su correo y su teléfono. Después envía los datos personales del cliente a la cola de perfil de cliente y responde el `id` del comercio.

`POST /v1/commerce-profile`

## Entrada

No lleva parámetros de ruta ni de consulta.

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token de sesión del usuario. Solo se reenvía al servicio de sesión para armar el evento de analítica. Ver [Autenticación y autorización](../index.md#autenticación-y-autorización) |

[CommerceProfileController.java · 130-137](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L130-L137), [CommonConstant.java · 96](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/constants/CommonConstant.java#L96)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `username` | Texto | Sí | Usuario dueño del comercio, cifrado con RSA. Se descifra, se pasa a minúsculas y se calcula su SHA-256 para buscar si ya tiene comercio. Se guarda tal como llega (cifrado) |
| `address` | Texto | Sí | Dirección del comercio. Debe cumplir la expresión regular de `regularExpression.address` y no llevar los símbolos prohibidos ni `_` |
| `department` | Texto | Sí | Departamento. Sin los símbolos prohibidos ni `#` o `-` |
| `municipality` | Texto | Sí | Municipio. Sin los símbolos prohibidos ni `#` o `-` |
| `municipalityCode` | Texto | No | Código DANE del municipio. Se guarda como `codDaneMunicipality` |
| `businessName` | Texto | Sí | Nombre del comercio. Sin los símbolos prohibidos ni `#`, `-` o `_`. Se guarda como `name` |
| `typeDocument` | Texto | Sí | Tipo de documento: `CC`, `CE`, `PA`, `RC` o `NI`, sin importar mayúsculas |
| `numberDocument` | Texto | Sí | Número de documento, de máximo 40 caracteres |
| `loadType` | Texto | Sí | Tipo de carga: `SINGLE` o `MASSIVE`, sin importar mayúsculas |
| `legalName` | Texto | No | Razón social, de máximo 50 caracteres |
| `verificationCode` | Texto | No | Dígito de verificación: un solo carácter numérico |
| `bussinessAdvisor` | Texto | No | Asesor comercial, de máximo 40 caracteres |
| `bank` | Texto | No | Código del banco: numérico, de máximo 4 caracteres |
| `dateExpeditionIdentity` | Texto | No | Fecha de expedición del documento, `dd/MM/yyyy`. Debe ser una fecha real y no futura. Solo va a la cola de perfil de cliente |
| `gender` | Texto | No | Género. No se valida. Solo va a la cola de perfil de cliente |
| `dateBirth` | Texto | No | Fecha de nacimiento. No se valida. Solo va a la cola de perfil de cliente |

[CommerceProfileData.java · 22-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/data/CommerceProfileData.java#L22-L41), [CommerceProfileFactory.java · 32-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileFactory.java#L32-L59), [CustomerProfileFactory.java · 19-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CustomerProfileFactory.java#L19-L26)

Los símbolos prohibidos son, entre otros, `$`, `%`, `&`, `/`, `(`, `)`, `=`, `?`, `,`, `;`, `:`, `+`, `*`, `<` y `>`, más comillas, llaves, corchetes y barras. [ArgumentValidator.java · 126-143](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L126-L143)

Las validaciones corren en este orden y la petición responde con la primera que falla: `address` contra la expresión regular, descifrado de `username`, campos del comercio y, al final, `dateExpeditionIdentity`. Los campos del comercio se validan uno por uno: `username` (`"01"`), `department` (`"02"` y luego `"12"`), `municipality` (`"03"`, `"12"`), `address` (`"04"`, `"12"`) y `businessName` (`"06"`, `"12"`). Siguen `typeDocument` (`"14"`), `numberDocument` (`"15"`), `loadType` (`"16"`), `legalName` (`"18"`), `verificationCode` (`"19"`), `bussinessAdvisor` (`"20"`) y `bank` (`"21"`). `validateRequired` solo rechaza nulos y textos vacíos: un texto con solo espacios pasa. [CommerceProfileHandler.java · 102-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L102-L106), [CommerceProfileModel.java · 107-142](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L107-L142), [CustomerProfileModel.java · 31-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CustomerProfileModel.java#L31-L47), [ArgumentValidator.java · 44-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L44-L49)

La expresión regular no está en el repositorio: sale de Parameter Store. [AddressValidationService.java · 22-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AddressValidationService.java#L22-L33)

**Entrada · lo que recibe**

```json
{
  "username": "Q2lmcmFkb1JTQURlUHJ1ZWJh",
  "address": "Calle 123 45 67",
  "department": "Cundinamarca",
  "municipality": "Bogota",
  "municipalityCode": "11001",
  "businessName": "Tienda Prueba",
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "loadType": "SINGLE",
  "legalName": "Tienda Prueba SAS",
  "verificationCode": "7",
  "bussinessAdvisor": "Asesor Prueba",
  "bank": "0023",
  "dateExpeditionIdentity": "15/03/2010",
  "gender": "F",
  "dateBirth": "20/05/1990"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Se guardó el comercio y se envió el perfil del cliente. El cuerpo es el `id` del comercio, como texto |
| 400 | — | Falta la cabecera `idtoken` o la petición llegó sin body. Respuesta de Micronaut |
| 500 | — | `idtoken` no se pudo descifrar, o ya descifrado tiene dos o más partes separadas por punto y la segunda no es JSON. Lo responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del controlador |
| 500 | — | `address` llegó nula. Texto del manejador general |
| 412 | `"12"` | `address` no cumple la expresión regular. `message`: `ERROR ADDRESS VALIDATION` |
| 400 | `"10"` | `username` no se pudo descifrar con RSA. `message`: `FAILURE RSA DECRYPTION` |
| 400 | `"01"` | `username` nulo o vacío. `message`: `USERNAME IS REQUIRED` |
| 400 | `"02"` | `department` nulo o vacío. `message`: `DEPARTMENT IS REQUIRED` |
| 400 | `"03"` | `municipality` nulo o vacío. `message`: `MUNICIPALITY IS REQUIRED` |
| 400 | `"04"` | `address` vacía, si la expresión regular la deja pasar. `message`: `ADDRESS IS REQUIRED` |
| 400 | `"06"` | `businessName` nulo o vacío. `message`: `BUSINESS NAME IS REQUIRED` |
| 412 | `"12"` | `department`, `municipality`, `address` o `businessName` trae un símbolo no permitido. `message`: `SOME VALUES HAS SPECIAL CHARACTER` |
| 412 | `"14"` | `typeDocument` falta o no es uno de los cinco tipos. `message`: `DOCUMENT TYPE IS NOT VALID` |
| 412 | `"15"` | `numberDocument` falta o pasa de 40 caracteres. `message`: `DOCUMENT NUMBER IS NOT VALID` |
| 412 | `"16"` | `loadType` falta o no es `SINGLE` ni `MASSIVE`. `message`: `LOAD TYPE IS NOT VALID` |
| 412 | `"18"` | `legalName` pasa de 50 caracteres. `message`: `LEGAL NAME IS NOT VALID` |
| 412 | `"19"` | `verificationCode` tiene más de un carácter o no es numérico. `message`: `VERIFICATION CODE IS NOT VALID` |
| 412 | `"20"` | `bussinessAdvisor` pasa de 40 caracteres. `message`: `BUSSINESS ADVISOR IS NOT VALID` |
| 412 | `"21"` | `bank` pasa de 4 caracteres o no es numérico. `message`: `BANK IS NOT VALID` |
| 400 | `"02"` | `dateExpeditionIdentity` no tiene 10 caracteres o no es una fecha `dd/MM/yyyy` real. `message`: `DATE EXPEDITION IDENTITY IS INVALID` |
| 400 | `"02"` | `dateExpeditionIdentity` es una fecha futura. `message`: `DATE EXPEDITION IS GREATER THAN THE CURRENT ONE` |
| 500 | — | `dateExpeditionIdentity` tiene 10 caracteres y empieza con una fecha real, pero el resto no lo es, como `15/03/201a`. Texto del manejador general. Ver la nota de abajo |
| 500 | — | Falló la búsqueda, el cifrado o el guardado en la tabla. Texto `Error, please wait a few minutes before you try again.null`. No se guarda nada. Ver la salvedad de abajo |
| 500 | — | Falló el envío a la cola de perfil de cliente. Texto del manejador general. El comercio ya quedó guardado |
| 500 | — | El servicio de sesión respondió vacío o sin `userId`, o falló el envío del evento de analítica. Texto del manejador general. El comercio quedó guardado y el mensaje del cliente, enviado |

[AddressValidationExceptionHandler.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/AddressValidationExceptionHandler.java#L29-L34), [CipherExceptionHandler.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/CipherExceptionHandler.java#L29-L34), [RequiredValueExceptionHandler.java · 30-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/RequiredValueExceptionHandler.java#L30-L35), [InvalidValueExceptionHandler.java · 37-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/InvalidValueExceptionHandler.java#L37-L42), [DateFormatExceptionHandler.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/DateFormatExceptionHandler.java#L29-L34), [GeneralExceptionHandler.java · 29-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/exception/GeneralExceptionHandler.java#L29-L39), [CommerceProfileExceptionState.java · 16-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommerceProfileExceptionState.java#L16-L36), [CommonState.java · 28-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommonState.java#L28-L35), [CustomerProfileState.java · 15-16](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CustomerProfileState.java#L15-L16)

El texto de los errores de guardado termina en `null` porque `CommerceException` no lleva mensaje y el manejador general lo concatena. [CommerceException.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/exception/CommerceException.java#L20-L23)

Salvedad: si la sesión vino vacía (`userId` nulo) y falla el guardado, el `Map.of` del evento de fallo lanza `NullPointerException` antes del `CommerceException`. El evento de fallo no se envía y el 500 lleva el mensaje de esa `NullPointerException`. [CommerceProfileHandler.java · 128-131](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L128-L131), [CommerceProfileHandler.java · 161-173](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L161-L173)

`SimpleDateFormat.parse` no exige leer todo el texto: con `15/03/201a` lee `15/03/201` y no falla. Después, `LocalDate.parse` sí exige el texto completo y lanza `DateTimeParseException`, que no tiene manejador propio y termina en el HTTP 500 general. [ArgumentValidator.java · 57-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L57-L83)

Cómo leer el resultado: un HTTP 500 no garantiza que el comercio no se haya guardado. Solo los errores de búsqueda, cifrado o guardado ocurren antes de escribir en la tabla.

### Ejemplos

**Salida · lo que responde** cuando guarda:

```text
5f0c2a9e8b7d4c1fa3e2b1c0d9e8f7a6
```

**Salida · lo que responde** con un dato inválido:

```json
{
  "statusCode": "16",
  "message": "LOAD TYPE IS NOT VALID"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Creación del perfil de un comercio
  autonumber
  participant C as Cliente
  participant S as Commerce Management
  participant U as Servicio de sesión
  participant T as Tabla de comercios
  participant Q as Cola de perfil de cliente
  participant A as Cola de analítica
  C->>S: POST /v1/commerce-profile con idtoken y body
  S->>S: Valida address, descifra username y valida los campos
  S->>U: GET user-from-cache con idtoken
  U-->>S: Datos de la sesión (o NOT FOUND si falla)
  S->>T: Busca por username_hash
  T-->>S: Comercio existente o nada
  S->>T: Guarda el comercio completo (putItem)
  alt Falló la búsqueda o el guardado
    S->>A: Evento de fallo
    S-->>C: HTTP 500
  else Guardado
    S->>Q: Perfil del cliente con el id del comercio
    S->>A: Evento de éxito
    S-->>C: HTTP 200 con el id
  end
```

**Paso a paso del diagrama**

1. El controlador recibe el body y la cabecera y los pasa al handler; deja el body en el log. [CommerceProfileController.java · 130-137](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L130-L137)
2. Valida `address` con la expresión regular, arma el modelo del comercio (descifra `username` y valida los campos) y arma el del cliente (valida la fecha de expedición). [CommerceProfileHandler.java · 102-106](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L102-L106), [CommerceProfileFactory.java · 32-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileFactory.java#L32-L59)
3. Pide los datos de la sesión al servicio de sesión (ver [Llamada al servicio de sesión](#llamada-al-servicio-de-sesión)). [CommerceProfileHandler.java · 108](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L108)
4. Si la llamada falla o su JSON no se lee, no corta: usa `NOT FOUND` en los datos del usuario. Si responde vacío, usa un modelo sin datos. [UserCacheService.java · 40-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/usercache/UserCacheService.java#L40-L60)
5. Busca en el índice `username_hash-index` un comercio con el mismo hash de usuario y toma el primero. Descifra su correo, teléfono, convenio, clave ATH y entidad. [CommerceProfileSaveService.java · 48-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileSaveService.java#L48-L51), [CommerceProfileRepositoryDynamodb.java · 146-163](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L146-L163) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).

> **Por validar.** Que el índice `username_hash-index` proyecte todos los atributos que se leen de la fila: el código no declara la proyección y, si falta alguno, llega vacío.

6. Recibe el comercio existente o nada. Si `username` llegó con solo espacios, no se calcula el hash y la búsqueda va sin valor. [CommerceProfileFactory.java · 32-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileFactory.java#L32-L39)
7. Si no existe, crea un `id` nuevo (UUID sin guiones). Si existe, conserva su `id`, su correo y su teléfono. Cifra con RSA los datos sensibles y escribe la fila completa con `postal_code` `0000`. [CommerceProfileSaveService.java · 52-58](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileSaveService.java#L52-L58), [CommerceProfileRepositoryDynamodb.java · 47-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L47-L80), [RsaCipherDataCommerceUtil.java · 36-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L36-L72) Ficha en el diccionario de datos: [Tabla de comercios](../../arquitectura/datos.md#tabla-de-comercios).
8. Si cualquier paso de la búsqueda o el guardado falla, envía el evento de fallo. [CommerceProfileHandler.java · 124-133](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L124-L133)
9. Responde HTTP 500 con el texto del manejador general. [CommerceProfileHandler.java · 130-131](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L130-L131)
10. Si guardó, pone el `id` en el perfil del cliente y lo envía a la cola. [CommerceProfileHandler.java · 111-115](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L111-L115)
11. Envía el evento de éxito. [CommerceProfileHandler.java · 119](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L119), [CommerceProfileHandler.java · 135-152](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L135-L152)
12. Responde el `id` del comercio. [CommerceProfileHandler.java · 121](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L121)

> **Por validar.** Qué pasa al buscar con `username` de solo espacios (hash nulo): si la consulta al índice falla, responde 500; si no, guarda el comercio sin `username_hash`.

Como `putItem` reemplaza la fila entera, al recrear un comercio existente se pierden los datos que este endpoint no recibe ni conserva: imagen, QR, convenio, clave ATH, entidad, tipo de persona y dirección de envío. [CommerceProfileRepositoryDynamodb.java · 175-210](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L175-L210)

Este endpoint no toca la caché del perfil del comercio. Si el comercio ya existía y estaba en caché, la [consulta por id](consultar-por-id.md) sigue devolviendo los datos anteriores hasta que la clave venza. Ficha en el diccionario de datos: [Caché del perfil del comercio](../../arquitectura/datos.md#caché-del-perfil-del-comercio).

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al crear el perfil de un comercio
  A["Llega la petición"] --> B{"¿Trae body e idtoken?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| F{"¿El filtro descifra idtoken y lee su carga?"}
  F -->|No| R500F["HTTP 500 del filtro de sesión"]
  F -->|Sí| C{"¿address es nula?"}
  C -->|Sí| R500A["HTTP 500"]
  C -->|No| D{"¿Cumple la expresión regular?"}
  D -->|No| R412A["HTTP 412, statusCode 12"]
  D -->|Sí| E{"¿username se descifra?"}
  E -->|No| R400C["HTTP 400, statusCode 10"]
  E -->|Sí| G{"¿Campos del comercio válidos?"}
  G -->|"Falta un obligatorio"| R400R["HTTP 400, statusCode 01, 02, 03, 04 o 06"]
  G -->|"Valor inválido"| R412V["HTTP 412, statusCode 12, 14, 15, 16, 18, 19, 20 o 21"]
  G -->|Sí| H{"¿Fecha de expedición válida y no futura?"}
  H -->|No| R400D["HTTP 400, statusCode 02"]
  H -->|"Válida solo al inicio, como 15/03/201a"| R500DT["HTTP 500 general"]
  H -->|Sí| I["Pide la sesión, sin cortar si falla"]
  I --> J{"¿Ya hay comercio con ese usuario?"}
  J -->|No| K1["id nuevo"]
  J -->|Sí| K2["Conserva id, correo y teléfono"]
  K1 --> L{"¿Se guardó en la tabla?"}
  K2 --> L
  L -->|No| R500S["Evento de fallo y HTTP 500"]
  L -->|Sí| M{"¿Se envió a la cola de perfil de cliente?"}
  M -->|No| R500Q["HTTP 500, comercio guardado"]
  M -->|Sí| N{"¿La sesión trajo userId y se envió la analítica?"}
  N -->|No| R500N["HTTP 500, comercio guardado y mensaje enviado"]
  N -->|Sí| R200["HTTP 200 con el id"]
```

### Llamada al servicio de sesión

- **Método y URL:** `GET` a `${api.portal.security}` + `/v1/security-layer/session/user-from-cache`. La propiedad no está en el repositorio: sale de Parameter Store. [UserCacheConsumer.java · 15-19](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/consumer/UserCacheConsumer.java#L15-L19)
- **Qué lee de la respuesta:** el JSON de la sesión, convertido a `UserCacheModel`. Solo usa `userId`, `sessionId`, `ipAddress` y `userAgent`, para el evento de analítica. [ClassMapperGson.java · 22-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/mapper/ClassMapperGson.java#L22-L28), [CommerceAnalyticEventFactory.java · 69-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceAnalyticEventFactory.java#L69-L81)
- **Si falla:** cualquier error (HTTP, tiempo agotado o JSON inválido) deja `NOT FOUND` en esos campos y el flujo sigue. Una respuesta vacía deja el modelo sin datos, y el evento de éxito falla después (HTTP 500). [UserCacheService.java · 40-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/usercache/UserCacheService.java#L40-L60)
- **Tiempo de espera:** el de conexión y lectura sale de `commerce.integration.timeout.seconds` o, si no está, de `commerce.integration.timeout.default-seconds` (29). [MicronautHttpClientTimeoutListener.java · 25-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/MicronautHttpClientTimeoutListener.java#L25-L32), [IntegrationTimeoutProperties.java · 32-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/configuration/IntegrationTimeoutProperties.java#L32-L41)

| Cabecera | Origen |
|---|---|
| `idtoken` | Cabecera `idtoken` de la petición, tal como llega |

### Mensaje a la cola de perfil de cliente

- **Cola:** propiedad `aws.sqs.customer-profile-queue`. No está en `application.yml`; por defecto en el código, `dale-portal-sqs-security-layer-customer-profile`. [CustomerProfileRepository.java · 20-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/repository/CustomerProfileRepository.java#L20-L30)
- **Cuándo:** después de guardar el comercio, siempre que haya `id`. [CommerceProfileHandler.java · 111-115](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L111-L115), [CustomerProfileService.java · 31-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CustomerProfileService.java#L31-L33)

| Campo | Tipo | Qué es |
|---|---|---|
| `gender` | Texto | `gender` del body |
| `dateExpeditionIdentity` | Texto | `dateExpeditionIdentity` del body, ya validada |
| `dateBirth` | Texto | `dateBirth` del body |
| `commerceId` | Texto | `id` con el que quedó guardado el comercio |
| `username` | Texto | `username` del body, cifrado con RSA como llegó |

[CustomerProfileModel.java · 23-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CustomerProfileModel.java#L23-L47)

**Estructura · lo que envía**

```json
{
  "gender": "F",
  "dateExpeditionIdentity": "15/03/2010",
  "dateBirth": "20/05/1990",
  "commerceId": "5f0c2a9e8b7d4c1fa3e2b1c0d9e8f7a6",
  "username": "Q2lmcmFkb1JTQURlUHJ1ZWJh"
}
```

### Mensaje a la cola de analítica

- **Cola:** la envía la librería `dale-portal-lib-analytics-queuer` (`AnalyticMessageService`), en la propiedad `aws.sqs.analytic-queue`, por defecto `dale-portal-sqs-analytics-kinesis-sender`. La librería no captura errores: si el envío falla, la petición responde HTTP 500.
- **Evento:** código `310000`, nombre `Save commerce`, nemónico `SAVE_COMMERCE`; `result` `true` en el éxito y `false` en el fallo. Aplicación `COMMERCE_MANAGEMENT`, canal `PORTAL`, versión `1.0`. [application.yml · 55-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L55-L62), [CommerceAnalyticEventFactory.java · 69-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceAnalyticEventFactory.java#L69-L81)
- **Detalles:** `username` (el `userId` de la sesión), `business name`, `department`, `municipality` y `address`. El evento de fallo agrega `error` con `CAN NOT SAVE COMMERCE`. [CommerceProfileHandler.java · 135-174](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L135-L174)
- **Auditoría:** `clientIdType` son los dos primeros caracteres del `userId` en mayúsculas y `clientId`, el resto. Lleva además `ipAddress`, `sessionId`, un `requestId` nuevo y `userAgent`. [AnalyticEventLibrary.java · 51-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L51-L89)

| Campo | Tipo | Qué es |
|---|---|---|
| `version` | Texto | `analytics-logging.version` (`1.0`) |
| `eventCode` | Número | `310000` |
| `eventName` | Texto | `Save commerce` |
| `eventMnemonic` | Texto | `SAVE_COMMERCE` |
| `timestamp` | Fecha | Momento del envío |
| `result` | Booleano | `false` en el fallo, `true` en el éxito |
| `details` | Lista | Pares `key` y `value`: `username` (el `userId` de la sesión), `business name`, `department`, `municipality` y `address`. En el fallo, además `error` con `CAN NOT SAVE COMMERCE` |
| `audit.application` | Texto | `analytics-logging.application-name` (`COMMERCE_MANAGEMENT`) |
| `audit.clientIdType` | Texto | Los dos primeros caracteres de `userId` de la sesión, en mayúsculas |
| `audit.clientId` | Texto | `userId` de la sesión sin sus dos primeros caracteres |
| `audit.channel` | Texto | `analytics-logging.channel` (`PORTAL`) |
| `audit.requestId` | Texto | UUID nuevo |
| `audit.ipAddress` | Texto | `ipAddress` de la sesión |
| `audit.sessionId` | Texto | `sessionId` de la sesión |
| `source.userAgent` | Texto | `userAgent` de la sesión |

[AnalyticEventLibrary.java · 51-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L51-L89), [application.yml · 55-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/resources/application.yml#L55-L62), [CommerceProfileHandler.java · 135-174](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L135-L174)

Los detalles se arman con `Map.of`, que no acepta valores nulos. Si la sesión no trajo `userId`, el armado falla y la petición responde HTTP 500 aunque el comercio ya quedó guardado. [CommerceProfileHandler.java · 142-150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L142-L150)

**Estructura · lo que envía**

```json
{
  "version": "1.0",
  "eventCode": 310000,
  "eventName": "Save commerce",
  "eventMnemonic": "SAVE_COMMERCE",
  "timestamp": "2026-01-15T10:00:00.000+0000",
  "result": true,
  "details": [
    { "key": "username", "value": "CC1000000001" },
    { "key": "business name", "value": "Tienda Prueba" },
    { "key": "department", "value": "Cundinamarca" },
    { "key": "municipality", "value": "Bogota" },
    { "key": "address", "value": "Calle 123 45 67" }
  ],
  "audit": {
    "application": "COMMERCE_MANAGEMENT",
    "clientIdType": "CC",
    "clientId": "1000000001",
    "channel": "PORTAL",
    "requestId": "e4eaaaf2-0000-4000-8000-000000000001",
    "ipAddress": "0.0.0.0",
    "sessionId": "sesion-prueba-001"
  },
  "source": {
    "userAgent": "Mozilla/5.0"
  }
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST`, deja el body en el log y devuelve el `id` | [CommerceProfileController.java · 116-137](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/entry/points/controller/CommerceProfileController.java#L116-L137) |
| Handler | Orquesta validación, sesión, guardado, cola y analítica | [CommerceProfileHandler.java · 102-174](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/handler/CommerceProfileHandler.java#L102-L174) |
| Validación de dirección | Compara `address` con la expresión regular de `regularExpression.address` | [AddressValidationService.java · 22-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/AddressValidationService.java#L22-L33) |
| Armado del comercio | Descifra `username`, calcula su SHA-256 y arma el modelo con `postalCode` `0000` | [CommerceProfileFactory.java · 32-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceProfileFactory.java#L32-L59) |
| Modelo del comercio | Su constructor hace las validaciones de los campos | [CommerceProfileModel.java · 76-142](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CommerceProfileModel.java#L76-L142) |
| Reglas de validación | Obligatorios, símbolos, tipos de documento y de carga, largos y numéricos | [ArgumentValidator.java · 44-179](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/validation/ArgumentValidator.java#L44-L179) |
| Modelo del cliente | Valida la fecha de expedición al construirse | [CustomerProfileModel.java · 31-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/model/CustomerProfileModel.java#L31-L47) |
| Servicio de sesión | Pide la sesión y nunca corta el flujo | [UserCacheService.java · 40-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/usercache/UserCacheService.java#L40-L60) |
| Servicio de guardado | Busca por hash, conserva `id`, correo y teléfono, cifra y guarda | [CommerceProfileSaveService.java · 48-59](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/CommerceProfileSaveService.java#L48-L59) |
| Cifrado y descifrado | RSA de correo, teléfono, convenio, clave ATH y entidad. Un campo que no se descifra queda vacío, sin error | [RsaCipherDataCommerceUtil.java · 36-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaCipherDataCommerceUtil.java#L36-L72), [RsaDecipherDataCommerceUtil.java · 32-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/service/util/RsaDecipherDataCommerceUtil.java#L32-L65) |
| Descifrado de usuario | Convierte la falla de RSA en el `statusCode` `"10"` | [RSADecryptionLibrary.java · 34-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/RSADecryptionLibrary.java#L34-L44), [SHA256EncryptionLibrary.java · 33-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L33-L43) |
| Repositorio | Consulta el índice y escribe la fila completa con `putItem` | [CommerceProfileRepositoryDynamodb.java · 47-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L47-L80), [CommerceProfileRepositoryDynamodb.java · 146-163](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/repository/dynamodb/CommerceProfileRepositoryDynamodb.java#L146-L163) |
| Tabla de comercios | `dale-portal_businesses`, con el índice `username_hash-index` | [CommerceProfileTableDynamodb.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L22-L23), [CommerceProfileTableDynamodb.java · 80-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/table/CommerceProfileTableDynamodb.java#L80-L81) |
| Productor de perfil de cliente | Deja el perfil del cliente en su cola | [CustomerProfileRepository.java · 20-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/domain/port/repository/CustomerProfileRepository.java#L20-L30) |
| Analítica | Arma los eventos y los entrega a la librería | [CommerceAnalyticEventFactory.java · 69-107](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/application/factory/CommerceAnalyticEventFactory.java#L69-L107), [AnalyticEventLibrary.java · 51-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-commerce-management/blob/f89a822327039fa0ea825117391315d865d68ed3/src/main/java/com/avaldigitallabs/commerceportal/ms/commerce/management/infraestructure/adapter/analytic/AnalyticEventLibrary.java#L51-L89) |
