---
title: Guardar confirmación
summary: Guarda que el comercio del usuario aceptó una o varias versiones de los textos legales, con una huella firmada de quién y desde dónde aceptó.
---
# Guardar confirmación

Guarda que un comercio aceptó una o varias versiones de los textos legales, como los términos y condiciones y el tratamiento de datos. El comercio y el usuario salen del token `idtoken`, no del body. Solo se puede aceptar la versión vigente de cada texto. Con cada aceptación se guarda una huella firmada de quién aceptó y desde qué navegador, y al terminar se deja un evento de analítica.

`POST /confirmation`

## Entrada

No recibe parámetros de ruta ni de consulta.

### Cabeceras

| Nombre | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `Application` | Texto | Sí | Aplicación que llama. Debe ser igual a uno de los valores, separados por coma, de la propiedad `validate-header.application` | `<aplicación habilitada>` |
| `idtoken` | Texto | Sí | Token del usuario, cifrado con AES. De él salen el usuario y el comercio. Ver [Filtro de sesión](../index.md#filtro-de-sesión) | `<idtoken cifrado>` |
| `Browser-Name` | Texto | Sí | Navegador desde el que se acepta. Va en la huella | `Google Chrome` |
| `Browser-Version` | Texto | Sí | Versión del navegador. Va en la huella | `64.2.1` |
| `Operation-System` | Texto | Sí | Sistema operativo desde el que se acepta. Va en la huella | `Windows` |
| `x-request-id` | Texto | No | Identificador de la petición. Solo viaja al evento de analítica | `d290f1ee-6c54-4b01-90e6-d701748f0851` |
| `Ip-Address` | Texto | No | Dirección IP de quien llama. Solo se escribe en el log: la IP de la huella sale de la caché del usuario | `0.0.0.0` |

[FingerPrintModel.java · 42-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/model/termsconfirmation/FingerPrintModel.java#L42-L55), [TermsConfirmationService.java · 82-84](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L82-L84), [TermsConfirmationService.java · 104-109](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L104-L109), [TermsConditionsDataTreatmentController.java · 87](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentController.java#L87)

Sin `Application`, `Browser-Name`, `Browser-Version` u `Operation-System`, o con alguna vacía, responde `4100`. Sin `idtoken` responde `5005`. La documentación OpenAPI pide la cabecera `RequestId`, pero el código no la lee: ver [Inconsistencias](../../configuracion/inconsistencias.md).

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `data` | Objeto | Sí | Contiene la lista. Si falta o llega nulo, la petición falla con HTTP 500 |
| `data.versions` | Lista | Sí | Versiones que acepta el comercio. Debe traer al menos una |
| `data.versions[].id` | Texto | Sí | Identificador del texto legal, como `daleTC`. Es el `id` de [Consultar versión vigente](../versiones/consultar-version.md) |
| `data.versions[].version` | Número decimal | Sí | Número de la versión que se acepta. Debe ser igual al `versionNumber` vigente |
| `stateCode` | Texto | No | La clase lo acepta porque es la misma de la respuesta, pero el servicio no lo usa |

[GenericData.java · 21-25](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/data/GenericData.java#L21-L25), [RequestTcConfirmation.java · 24-27](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/data/request/RequestTcConfirmation.java#L24-L27), [VersionConfirmation.java · 22-28](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/data/request/VersionConfirmation.java#L22-L28), [ConfirmationRequest.java · 28-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/model/termsconfirmation/ConfirmationRequest.java#L28-L33), [ArgumentValidator.java · 21-43](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/validator/ArgumentValidator.java#L21-L43)

**Entrada · lo que recibe**

```json
{
  "data": {
    "versions": [
      {
        "id": "daleTC",
        "version": 1.2
      },
      {
        "id": "daleTD",
        "version": 1.2
      }
    ]
  }
}
```

El identificador `daleTD` es ficticio: el código solo trae `daleTC` como ejemplo.

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre |
|---|---|---|
| 200 | `2000` | Se guardaron todas las versiones de la lista |
| 200 | `4100` | `versions` falta o está vacía, o a una versión le falta `id` o `version` |
| 200 | `4100` | Falta `Browser-Name`, `Browser-Version` u `Operation-System`, o `Application` falta o no está permitida |
| 200 | `4107` | Una versión de la lista no es igual a la vigente, sea menor o mayor |
| 200 | `4107` | No existe un texto con uno de los `id` de la lista |
| 200 | `4109` | El `idtoken` se descifra, pero no tiene la forma de un token: no trae una segunda parte separada por punto |
| 200 | `5005` | Falta el `idtoken` |
| 200 | `5005` | Falló DynamoDB al leer la versión vigente o al guardar |
| 200 | `5005` | La fila de la versión vigente no tiene número de versión |
| 200 | `5005` | El documento del usuario en la caché no combina letras y números, como `CC1000000001` |
| 200 | `5005` | El perfil del usuario en la caché no tiene `commerceId`: falla al guardar, porque es la clave de la fila |
| 200 | `5005` | `jwt-hash` no es Base64 válido o tiene menos de 64 bytes al decodificarla: no se puede firmar la huella |
| 200 | `5005` | La segunda parte del `idtoken` trae `-` o `_`: el filtro de sesión la lee, pero la librería de Redis no. Ver [Inconsistencias](../../configuracion/inconsistencias.md#respuestas-y-eventos) |
| 400 | — | La petición llegó sin body, con un JSON mal formado o con un tipo de dato que no corresponde |
| 500 | — | `data` falta o llega nulo, o la lista trae un elemento nulo |
| 500 | — | El usuario no está en la caché, no tiene documento o no es un JSON válido, o no hay conexión con Redis |
| 500 | — | Llegó un `idtoken` que el [filtro de sesión](../index.md#filtro-de-sesión) no puede leer |

> **Importante.** Un error no siempre quiere decir que no se guardó nada. El servicio valida y guarda las versiones una por una: si falla la segunda, la primera ya quedó guardada y no se deshace. [TermsConfirmationService.java · 98-103](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L98-L103)

Reintentar es seguro: guardar otra vez la misma versión reemplaza la fila, con otra fecha y otra huella.

### Ejemplos

**Salida · lo que responde** cuando se guardó todo:

```json
{
  "stateCode": "2000"
}
```

**Salida · lo que responde** cuando una versión no es la vigente:

```json
{
  "stateCode": "4107"
}
```

**Salida · lo que responde** cuando el usuario no está en la caché:

```json
{
  "message": "Internal Server Error",
  "_links": {
    "self": {
      "href": "/confirmation",
      "templated": false
    }
  },
  "_embedded": {
    "errors": [
      {
        "message": "Internal Server Error: null"
      }
    ]
  }
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Guardar la confirmación de los textos legales
  autonumber
  participant C as Cliente
  participant S as Terms Conditions Data Treatment
  participant R as Caché del usuario
  participant V as Tabla de versiones
  participant T as Tabla de confirmaciones
  participant A as Cola de analítica
  C->>S: POST /confirmation con las versiones
  alt Falta un dato obligatorio
    S-)A: Evento de error 4100, si llegó Application
    S-->>C: HTTP 200, stateCode 4100
  else Datos completos
    S->>R: Busca el perfil con el usuario y el comercio del idtoken
    R-->>S: Comercio, documento, IP, sesión y navegador
    loop Por cada versión de la lista
      S->>V: Busca la versión vigente por id
      V-->>S: Número de la versión vigente
      S->>S: Compara los números y firma la huella
      S->>T: Guarda la confirmación
    end
    alt Se guardaron todas
      S-)A: Evento de éxito
      S-->>C: HTTP 200, stateCode 2000
    else Falló algún paso
      S-)A: Evento de error, solo con 4107 y 4109
      S-->>C: HTTP 200 con 4107, 4109 o 5005, o HTTP 500
    end
  end
```

**Paso a paso del diagrama**

1. El cliente envía las versiones. El controlador escribe el body en el log y lo pasa al handler con las cabeceras. [TermsConditionsDataTreatmentController.java · 82-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentController.java#L82-L89)
2. El handler valida primero la lista y después las cabeceras. Si falta algo, el manejador del error pide el evento de analítica. [TermsConfirmationHandler.java · 42-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/handler/TermsConfirmationHandler.java#L42-L44), [RequiredValueExceptionHandler.java · 40-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L40-L44)
3. Responde `4100`, sin leer la caché ni las tablas. [RequiredValueExceptionHandler.java · 47-50](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L47-L50)
4. Con los datos completos, toma la fecha actual y pide el perfil del usuario con el `idtoken`. La librería de Redis descifra el token y arma la llave. [TermsConfirmationService.java · 73-83](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L73-L83), [UserCacheImpl.java · 31-37](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/redis/impl/UserCacheImpl.java#L31-L37)
5. De ese perfil toma el comercio, el documento, la IP, el navegador y la sesión, y completa con ellos la huella. Parte el documento en tipo y número. [TermsConfirmationService.java · 84-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L84-L96)
6. Por cada versión de la lista, consulta la versión vigente por su `id`. [TermsConfirmationService.java · 98-100](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L98-L100), [TermsConfirmationService.java · 156](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L156)
7. La tabla devuelve el número vigente. Si no hay fila, el error termina en `4107`. [TermsConfirmationService.java · 167-169](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L167-L169)
8. Compara los dos números. Si no son iguales, el error termina en `4107`. Si lo son, firma la huella. [TermsConfirmationService.java · 157-166](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L157-L166), [TermsConfirmationService.java · 148-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L148-L151)
9. Guarda la fila con el comercio, el texto, la versión, la fecha y la huella. [TermsConfirmationService.java · 101-102](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L101-L102), [TermsConditionsPersistenceImpl.java · 81-90](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L81-L90)
10. Si guardó todas, pide un solo evento de éxito con toda la lista. Va en otro hilo, así que la respuesta no lo espera. [TermsConfirmationService.java · 104-109](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L104-L109), [AnalyticsService.java · 51-75](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L51-L75)
11. Responde `2000`. [TermsConfirmationService.java · 112-113](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L112-L113)
12. Si algo falló, deja un evento solo en los casos `4107` y `4109`. Ver [Mensaje a la cola de analítica](#mensaje-a-la-cola-de-analítica). [TermsConfirmationService.java · 115-133](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L115-L133)
13. Responde el `stateCode` según el mensaje del error. Si el error no trae mensaje, la respuesta es HTTP 500. Ver [Errores sin mensaje](#errores-sin-mensaje). [TermsConfirmationService.java · 114-145](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L114-L145)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al guardar una confirmación
  A["Llega la petición"] --> F{"¿El filtro de sesión puede leer idtoken, o no llegó?"}
  F -->|No| E500F["HTTP 500 del filtro de sesión"]
  F -->|Sí| B{"¿El body es un JSON válido?"}
  B -->|No| E400["HTTP 400 de Micronaut"]
  B -->|Sí| N{"¿Trae data, sin elementos nulos?"}
  N -->|No| E500N["HTTP 500"]
  N -->|Sí| L{"¿La lista tiene versiones con id y version, y las cabeceras son válidas?"}
  L -->|No| E4100["stateCode 4100"]
  L -->|Sí| T{"¿Qué pasa con idtoken?"}
  T -->|"No llegó, o la librería de Redis no puede decodificarlo"| E5005T["stateCode 5005"]
  T -->|"No tiene forma de token"| E4109["stateCode 4109"]
  T -->|"Se lee bien"| U{"¿La caché devuelve el usuario con su documento?"}
  U -->|No| E500U["HTTP 500"]
  U -->|Sí| D{"¿El documento tiene letras y números?"}
  D -->|No| E5005D["stateCode 5005"]
  D -->|Sí| V["Lee la versión vigente del siguiente texto"]
  V --> W{"¿Cómo terminó la lectura?"}
  W -->|"Falló, o la fila no tiene versión"| E5005V["stateCode 5005"]
  W -->|"No existe el texto"| E4107N["stateCode 4107"]
  W -->|"Existe"| X{"¿La versión enviada es igual a la vigente?"}
  X -->|No| E4107V["stateCode 4107"]
  X -->|Sí| G["Firma la huella y guarda la fila"]
  G --> H{"¿Se firmó y se guardó?"}
  H -->|"No: jwt-hash no sirve, falta commerceId o falló DynamoDB"| E5005G["stateCode 5005"]
  H -->|Sí| M{"¿Quedan versiones en la lista?"}
  M -->|Sí| V
  M -->|No| OK["stateCode 2000"]
```

Todo error que ocurre después de la primera vuelta deja guardadas las versiones anteriores de la lista.

### Errores sin mensaje

El servicio decide el `stateCode` buscando un texto dentro del mensaje del error. Si el error no trae mensaje, esa búsqueda falla con otro error que nadie atrapa, y Micronaut responde HTTP 500. [TermsConfirmationService.java · 114-115](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L114-L115)

Ocurre en cuatro casos: el usuario no está en la caché, su perfil no es un JSON válido, su perfil no tiene documento, o Redis no responde. Con un JSON inválido, la librería devuelve el perfil nulo, igual que si no existiera. En ninguno queda un evento de analítica. El de Redis se debe a que la excepción `DataException` de la librería guarda su texto en otro campo. Comprobado en `UserCacheJedis.class` y `DataException.class` de `dale-portal-lib-redis-utilities-3.6.0-0.12.jar`.

### Huella de la confirmación

La huella es un token JWT firmado con HS512 que se guarda junto a la confirmación. Deja constancia de quién aceptó, cuándo y desde dónde. La clave es la propiedad `jwt-hash`, que debe estar en Base64 y tener al menos 64 bytes al decodificarla. El token no vence. [TermsConfirmationService.java · 148-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L148-L151), `JwtManger.class` en `dale-pasarela-commons`

Dentro del token, los datos van en `body`:

| Campo | Origen |
|---|---|
| `ipAddress` | Caché del usuario: `ipAddress` |
| `operationSystem` | Cabecera: `Operation-System` |
| `browserName` | Cabecera: `Browser-Name` |
| `browserVersion` | Cabecera: `Browser-Version` |
| `userName` | Siempre nulo: ningún código le da valor |
| `documentNumber` | Caché del usuario: los números de `document` |
| `documentType` | Caché del usuario: las letras de `document`, en mayúsculas |
| `date` | Generado: fecha de la petición, en milisegundos desde 1970, como texto |
| `sessionId` | Caché del usuario: `sessionId` |
| `userAgent` | Caché del usuario: `userAgent` |

[FingerPrintModel.java · 31-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/model/termsconfirmation/FingerPrintModel.java#L31-L55), [TermsConfirmationService.java · 78-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L78-L96)

Junto a `body`, la librería agrega `iat`, la fecha de la firma, y `jti`, un UUID nuevo. Todas las versiones de una misma petición comparten la fecha, pero cada una lleva su propio token.

**Estructura · lo que lleva la huella por dentro**

```json
{
  "body": {
    "ipAddress": "0.0.0.0",
    "operationSystem": "Windows",
    "browserName": "Google Chrome",
    "browserVersion": "64.2.1",
    "userName": null,
    "documentNumber": "1000000001",
    "documentType": "CC",
    "date": "1767243600000",
    "sessionId": "<sesión>",
    "userAgent": "Mozilla/5.0"
  },
  "iat": 1767243600,
  "jti": "e4eaaaf2-0000-4000-8000-000000000001"
}
```

### Dónde se guarda

Cada versión aceptada es una fila de la tabla de confirmaciones, con la clave `commerceId` y `termsId`. Si ya existía, se reemplaza. Ficha en el diccionario de datos: [Tabla de confirmaciones](../../arquitectura/datos.md#tabla-de-confirmaciones).

Para guardar, lee antes la [tabla de versiones](../../arquitectura/datos.md#tabla-de-versiones) y la [caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

### Mensaje a la cola de analítica

- **Cola:** propiedad `aws.sqs.analytic-queue`. Si no está definida, la librería de analítica usa `dale-portal-sqs-analytics-kinesis-sender`; `application.yml` no la define. `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.0.0-0.3.jar`
- **Para qué:** registrar cada aceptación y los intentos rechazados. Lo envía la librería con `AnalyticMessageService`, en otro hilo: un error al enviarlo no cambia la respuesta. [AnalyticsService.java · 51-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L51-L131), [AnalyticsEventAcceptTermsAdapter.java · 39-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAcceptTermsAdapter.java#L39-L89)

Cuántos eventos deja cada resultado:

| Resultado | Eventos | Qué lleva `statusCode` | Evidencia |
|---|---|---|---|
| `2000` | 1, con datos del usuario | `2000` | [TermsConfirmationService.java · 104-109](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L104-L109) |
| `4100` | 1, sin datos del usuario. Ninguno si falta `Application` | `4100` | [RequiredValueExceptionHandler.java · 40-44](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L40-L44) |
| `4107` porque la versión no es la vigente | 2: uno con datos del usuario y otro sin ellos | `4107` en el primero; en el segundo, el texto `The version entered is less than the current version` | [TermsConfirmationService.java · 158-164](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L158-L164), [TermsConfirmationService.java · 128-132](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L128-L132) |
| `4107` porque el texto no existe | 1, sin datos del usuario | El mismo texto, en lugar de un código | [TermsConfirmationService.java · 128-132](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L128-L132) |
| `4109` | 1, sin datos del usuario | `4109` | [TermsConfirmationService.java · 116-120](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L116-L120) |
| `5005` y HTTP 500 | Ninguno | — | [TermsConfirmationService.java · 138-144](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L138-L144) |

El cuerpo del evento:

| Campo | Origen |
|---|---|
| `version` | Fijo: `1.0.0` |
| `eventCode` | Fijo: `100001` |
| `eventMnemonic` | Fijo: `ACEPT_TERM` |
| `eventName` | Fijo: `Accept terms conditions and/or data treatment` |
| `timestamp` | Generado: fecha y hora del envío |
| `result` | `true` si se guardó todo; `false` en los errores |
| `details` | Lista de pares `key` y `value`. Ver los dos ejemplos |
| `audit.application` | Cabecera: `Application`, en mayúsculas |
| `audit.sessionId` | Caché del usuario: `sessionId` |
| `audit.clientIdType` | Caché del usuario: las letras de `document`, en mayúsculas |
| `audit.clientId` | Caché del usuario: los números de `document` |
| `audit.channel` | Fijo: `PASARELA` |
| `audit.requestId` | Cabecera: `x-request-id` |
| `audit.ipAddress` | Caché del usuario: `ipAddress` |
| `source.userAgent` | Caché del usuario: `userAgent` |

[AnalyticsConstant.java · 13-26](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/constant/AnalyticsConstant.java#L13-L26), [AnalyticsService.java · 61-74](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L61-L74), [AnalyticsEventAcceptTermsAdapter.java · 43-62](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAcceptTermsAdapter.java#L43-L62)

En `details`, los eventos de éxito llevan `statusCode`, `commerceId`, `agree`, `dateConfirmation` y la lista de versiones. Los de error llevan `statusCode`, `commerceId` y `error`, con el mensaje de la excepción. [AnalyticsService.java · 133-169](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L133-L169)

**Estructura · lo que envía a la cola** cuando se guardó todo. Los valores son de ejemplo:

```json
{
  "version": "1.0.0",
  "eventCode": 100001,
  "eventMnemonic": "ACEPT_TERM",
  "eventName": "Accept terms conditions and/or data treatment",
  "timestamp": "2026-01-01T00:00:00.000-0500",
  "result": true,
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
      "key": "agree",
      "value": true
    },
    {
      "key": "dateConfirmation",
      "value": 1767243600000
    },
    {
      "key": "TermsConditionsDataTreatmentList",
      "value": [
        {
          "key": "TermsConditionsDataTreatmentItem",
          "value": [
            {
              "key": "termsId",
              "value": "daleTC"
            },
            {
              "key": "version",
              "value": 1.2
            }
          ]
        }
      ]
    }
  ],
  "audit": {
    "application": "<APLICACIÓN HABILITADA>",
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

### Evento de error sin datos del usuario

Es la variante que dejan `4100`, `4109` y el segundo evento de `4107`. El código envía vacíos la sesión, el documento, la IP y el navegador, y la librería omite esos campos. `commerceId` sí llega, vacío. [AnalyticsService.java · 115-127](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L115-L127)

**Estructura · lo que envía a la cola** con `4100` por falta de `Browser-Name`:

```json
{
  "version": "1.0.0",
  "eventCode": 100001,
  "eventMnemonic": "ACEPT_TERM",
  "eventName": "Accept terms conditions and/or data treatment",
  "timestamp": "2026-01-01T00:00:00.000-0500",
  "result": false,
  "details": [
    {
      "key": "statusCode",
      "value": "4100"
    },
    {
      "key": "commerceId",
      "value": ""
    },
    {
      "key": "error",
      "value": "Browser-Name Header debe ser ingresado"
    }
  ],
  "audit": {
    "application": "<APLICACIÓN HABILITADA>",
    "channel": "PASARELA",
    "requestId": "d290f1ee-6c54-4b01-90e6-d701748f0851"
  },
  "source": {}
}
```

Los dos cuerpos se capturaron en una copia local del servicio, con la cola simulada y el conversor JSON de Micronaut.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST /confirmation` y escribe en el log el body y la cabecera `Ip-Address` | [TermsConditionsDataTreatmentController.java · 32-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/controller/TermsConditionsDataTreatmentController.java#L32-L89) |
| Handler | Valida la entrada con los dos mappers y llama al servicio | [TermsConfirmationHandler.java · 39-45](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/handler/TermsConfirmationHandler.java#L39-L45) |
| Validación de la lista | `TermsConfirmationMapper` crea `ConfirmationRequest`, que exige al menos una versión, con `id` y `version` | [TermsConfirmationMapper.java · 20-23](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/mapper/TermsConfirmationMapper.java#L20-L23), [ConfirmationRequest.java · 28-33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/model/termsconfirmation/ConfirmationRequest.java#L28-L33) |
| Validación de las cabeceras | `FingerPrintMapper` crea `FingerPrintModel`, que exige las cuatro cabeceras y empieza la huella | [FingerPrintMapper.java · 27-30](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/application/mapper/FingerPrintMapper.java#L27-L30), [FingerPrintModel.java · 42-55](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/model/termsconfirmation/FingerPrintModel.java#L42-L55) |
| Servicio de dominio | Lee el usuario, valida cada versión, firma la huella, guarda y decide el `stateCode` | [TermsConfirmationService.java · 65-146](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L65-L146) |
| Servicio de analítica | Arma los eventos de éxito y de error, en otro hilo | [AnalyticsService.java · 51-131](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/AnalyticsService.java#L51-L131) |
| Lectura del usuario | `UserCacheAdapter` y `UserCacheImpl` piden el perfil a la librería de Redis. Un token inválido se convierte en `invalid token` | [UserCacheAdapter.java · 27-31](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/usercache/UserCacheAdapter.java#L27-L31), [UserCacheImpl.java · 30-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/redis/impl/UserCacheImpl.java#L30-L38) |
| Lectura de la versión vigente | `TermsVersionAdapter` consulta la tabla de versiones | [TermsVersionAdapter.java · 31-35](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/TermsVersionAdapter.java#L31-L35) |
| Guardado | `TermsConfirmationAdapter` y `TermsConditionsPersistenceImpl` escriben la fila | [TermsConfirmationAdapter.java · 31-36](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/TermsConfirmationAdapter.java#L31-L36), [TermsConditionsPersistenceImpl.java · 77-96](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/persistence/TermsConditionsPersistenceImpl.java#L77-L96) |
| Firma de la huella | `JwtManger`, de la librería interna de utilidades | [TermsConfirmationService.java · 148-151](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/service/TermsConfirmationService.java#L148-L151) |
| Manejador de dato obligatorio | Convierte `RequiredValueException` en `4100` y pide el evento | [RequiredValueExceptionHandler.java · 36-51](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/domain/exception/handler/RequiredValueExceptionHandler.java#L36-L51) |
| Caché del usuario | De donde salen el comercio y los datos del usuario. Ver [Datos](../../arquitectura/datos.md#caché-del-usuario) | [UserCacheImpl.java · 33](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/portal/redis/impl/UserCacheImpl.java#L33) |
| Tabla de versiones | De donde sale la versión vigente. Ver [Datos](../../arquitectura/datos.md#tabla-de-versiones) | [VersionTermDynamoEntity.java · 24-38](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/VersionTermDynamoEntity.java#L24-L38) |
| Tabla de confirmaciones | Donde queda la aceptación. Ver [Datos](../../arquitectura/datos.md#tabla-de-confirmaciones) | [ConfirmationTermsDynamoEntity.java · 25-39](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/provider/dynamo/model/ConfirmationTermsDynamoEntity.java#L25-L39) |
| Cola de analítica | Donde queda el evento. Ver [Integraciones](../../arquitectura/integraciones.md#colas) | [AnalyticsEventAcceptTermsAdapter.java · 39-89](https://github.com/gou-payments/EPD-DALE-PASARELA-DE-PAGOS-MS-terms-conditions-data-treatment/blob/3f703eda250e5822d254c1cfa8b530741f16f4ea/src/main/java/com/avaldigitallabs/ms/infrastructure/adapter/analytics/AnalyticsEventAcceptTermsAdapter.java#L39-L89) |
