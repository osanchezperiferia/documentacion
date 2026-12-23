---
title: Aceptar términos del portal
summary: Registra que una persona aceptó los términos del portal, con su versión, su fecha y los datos del equipo.
---
# Aceptar términos del portal

Registra que una persona aceptó los términos y condiciones del portal y el tratamiento de sus datos. El servicio revisa los datos, cifra el número de documento, guarda la aceptación y deja un evento de analítica. Un HTTP 200 no basta para saber que quedó guardada: hay que mirar que `stateCode` sea `"200"`.

`POST /v1/terms`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `Content-Type` | Texto | Sí. Otro valor da HTTP 415 | Formato del body | `application/json` |
| `idtoken` | Texto | No. Si llega y no se puede leer, HTTP 500 | Token de sesión. El endpoint no lo usa; lo revisa el [filtro de sesión](../index.md#filtro-de-sesión) | `<token cifrado>` |

### Body

Las anotaciones de validación no obligan a enviar ningún campo. La columna Obligatorio dice qué pasa si el campo falta, comprobado con llamadas en una copia local.

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `name` | Texto | Sí. Si falta, HTTP 500, pero la aceptación queda guardada sin nombre | Nombre de la persona. Sin símbolos no permitidos | `Ana Prueba` |
| `userIdNumber` | Texto | Sí. Si falta o tiene menos de tres caracteres, HTTP 500 | Número de documento, sin cifrar. El servicio lo cifra antes de guardarlo | `1000000001` |
| `userIdType` | Texto | Sí. Si falta, HTTP 500 | Tipo de documento. Se pasa a mayúsculas. Sin símbolos no permitidos | `CC` |
| `info` | Texto | No | Información que acompaña la aceptación. Sin símbolos no permitidos | `Acepto` |
| `ipAddress` | Texto | No | Dirección IP de la persona | `192.0.2.10` |
| `browser` | Texto | No | Navegador de la persona | `Mozilla/5.0` |
| `operatingSystem` | Texto | No. Si falta, se guarda vacío | Sistema operativo del equipo | `Windows` |
| `fingerPrint` | Texto | No | Huella del equipo o del navegador | `<huella>` |
| `logs` | Texto | No | Registros que acompañan la aceptación. Sin símbolos no permitidos | `Registro de prueba` |
| `version` | Texto | No. Si llega, tiene que ser la vigente | Versión de los términos que la persona aceptó | `1.0` |
| `acceptanceDate` | Número entero | No. Si falta, se guarda `0` | Fecha en que la persona aceptó. Vale `0` o un número desde `1557688987` | `1767243600000` |
| `pathFileVersion` | Texto | No | El código lo recibe, pero lo reemplaza por el de la configuración | `<ruta del archivo>` |
| `url` | Texto | No | El código lo recibe y lo escribe en el log, pero no lo guarda | `<ruta del archivo>` |

[TermsData.java · 24-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/data/TermsData.java#L24-L36), [PortalTermsData.java · 20-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/data/PortalTermsData.java#L20-L33), [PortalTermsMapper.java · 23-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/mapper/PortalTermsMapper.java#L23-L40), [PortalTermsHandler.java · 79-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L79-L92)

Los símbolos no permitidos se buscan en `userIdType`, `info`, `logs` y `name`. Las cuatro palabras se buscan solo en mayúsculas; como `userIdType` se convierte antes, ahí no importa cómo lleguen. [PortalTermsModel.java · 22-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/model/PortalTermsModel.java#L22-L26), [PortalTermsModel.java · 60-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/model/PortalTermsModel.java#L60-L70)

**Estructura · símbolos no permitidos**

```text
| ° ¬ ! " # $ % & / ( ) ? ' \ ¿ ¡ ; , ´ ¨ + * ~ { [ ^ } ] ` - _ < >
salto de línea, tabulación, retorno de carro, retroceso, avance de página
SCRIPT ONLOAD SRC IMG
```

Por el guion y el apóstrofo, un nombre como `Ana-María` o `D'Angelo` se rechaza con HTTP 400.

> **Por validar.** El código no dice en qué unidad guarda el servicio `acceptanceDate`. El mínimo que exige, `1557688987`, es el 12 de mayo de 2019 en segundos, pero la prueba del controlador usa milisegundos. El servicio acepta y guarda los dos sin convertirlos. Falta confirmar cuál es la unidad de la tabla. [PortalTermsHandler.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L41), [ArgumentValidator.java · 25-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/validator/ArgumentValidator.java#L25-L30), [PortalTermsControllerTest.java · 53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/test/java/com/avaldigitallabs/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsControllerTest.java#L53)

El servicio guarda `info` y `logs` como texto, sin interpretarlos. [PortalFactoryItemTerms.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/dto/PortalFactoryItemTerms.java#L29), [PortalFactoryItemTerms.java · 35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/dto/PortalFactoryItemTerms.java#L35)

**Entrada · lo que recibe**

```json
{
  "name": "Ana Prueba",
  "userIdNumber": "1000000001",
  "userIdType": "CC",
  "info": "Acepto",
  "ipAddress": "192.0.2.10",
  "browser": "Mozilla/5.0",
  "operatingSystem": "Windows",
  "fingerPrint": "<huella>",
  "logs": "Registro de prueba",
  "version": "1.0",
  "acceptanceDate": 1767243600000
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre | Cuerpo |
|---|---|---|---|
| 200 | `"200"` | La aceptación quedó guardada y el evento, en la cola | `stateCode` |
| 200 | `"01"` | `version` llegó y no es la vigente, o tiene más de 4 caracteres | `stateCode` y `message` |
| 200 | `"01"` | `acceptanceDate` es menor que `1557688987` y no es `0` | `stateCode` y `message` |
| 200 | `"01"` | Falló el cifrado del documento o el guardado en DynamoDB | `stateCode` y el texto del error |
| 200 | `"01"` | Falló el evento de éxito, pero el de error sí salió. **La aceptación ya quedó guardada** | `stateCode` y el texto del error |
| 400 | — | `userIdType`, `info`, `logs` o `name` trae un símbolo no permitido | `statusCode` `"01"` y `message` |
| 400 | — | Falta el body, no es un JSON válido o `acceptanceDate` no es un número | JSON de Micronaut |
| 415 | — | `Content-Type` no es `application/json` | JSON de Micronaut |
| 500 | — | Falta `userIdNumber` o `userIdType` | Vacío |
| 500 | — | Falta `name`. La aceptación ya quedó guardada | Vacío |
| 500 | — | `userIdNumber` tiene menos de tres caracteres | El texto del error, como `String index out of range: -1` |
| 500 | — | Tampoco se pudo dejar el evento de error en la cola | El texto del error |
| 500 | — | Llegó un `idtoken` que no se puede leer. Lo responde el [filtro de sesión](../index.md#filtro-de-sesión) | `code` `500` y `message` |

[PortalTermsController.java · 58-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L58-L90), [PortalTermsHandler.java · 74-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L74-L123), [PortalTermsMapper.java · 23-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/mapper/PortalTermsMapper.java#L23-L40), [PortalTermsModel.java · 60-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/model/PortalTermsModel.java#L60-L70), [LoggerUtil.java · 19-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/utils/LoggerUtil.java#L19-L22), [DataExceptionHandler.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/handler/DataExceptionHandler.java#L30-L38), [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/GeneralExceptionHandler.java#L24-L27)

### Ejemplos

**Salida · lo que responde** cuando la aceptación quedó guardada:

```json
{
  "stateCode": "200"
}
```

**Salida · lo que responde** cuando la versión no es la vigente:

```json
{
  "stateCode": "01",
  "message": "La version del documento no corresponde a la ultima versión  definida"
}
```

**Salida · lo que responde** cuando la fecha no es válida:

```json
{
  "stateCode": "01",
  "message": "El formato de la fecha es incorrecto"
}
```

**Salida · lo que responde** cuando un dato trae un símbolo no permitido:

```json
{
  "statusCode": "01",
  "message": "CAN NOT SAVE TERMS, ERROR WITH DATA CONTAIN SYMBOLS"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Aceptación de los términos del portal
  autonumber
  participant C as Cliente
  participant S as Legal Matter
  participant D as Tabla de términos del portal
  participant Q as Cola de analítica
  C->>S: POST con los datos de la persona y su equipo
  S->>S: Escribe los datos en el log
  S->>S: Convierte el body y busca símbolos no permitidos
  S->>S: Valida la versión y la fecha
  S->>S: Agrega la versión y las rutas vigentes
  S->>S: Cifra el número de documento
  S->>D: Guarda la aceptación
  S->>Q: Deja el evento de éxito
  S-->>C: HTTP 200 con stateCode 200
  opt Falló un paso desde la validación de la versión
    S->>Q: Deja el evento de error
    S-->>C: HTTP 200 con stateCode 01
  end
```

**Paso a paso del diagrama**

1. El cliente envía la petición. [PortalTermsController.java · 58-62](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L58-L62)
2. El controlador escribe los datos en el log y enmascara el documento. Si falta el documento o es muy corto, falla aquí. [PortalTermsController.java · 63-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L63-L87), [LoggerUtil.java · 19-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/utils/LoggerUtil.java#L19-L22)
3. El mapper pasa el tipo de documento a mayúsculas y pone la fecha actual. El modelo busca los símbolos no permitidos. [PortalTermsMapper.java · 23-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/mapper/PortalTermsMapper.java#L23-L40), [PortalTermsModel.java · 60-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/model/PortalTermsModel.java#L60-L70)
4. Compara `version` con `qr.terms.version`, si llegó, y revisa que la fecha no sea menor que el mínimo. [PortalTermsHandler.java · 79-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L79-L83), [ArgumentValidator.java · 18-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/validator/ArgumentValidator.java#L18-L30)
5. Pone en la aceptación la versión, la ruta de los términos, y la ruta y la versión del tratamiento de datos, todas de la configuración. [PortalTermsHandler.java · 88-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L88-L92)
6. Cifra el número de documento con RSA. [PortalTermsService.java · 71-72](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L71-L72), [RSAEncryptionLibrary.java · 33-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L33-L42)
7. Guarda la fila. Antes prepara una [traza de X-Ray](aceptar-terminos.md#traza-de-x-ray). [PortalTermsDynamoRepository.java · 56-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L56-L83). Ficha en el diccionario de datos: [Tabla de términos del portal](../../arquitectura/datos.md#tabla-de-términos-del-portal).
8. Deja el [evento de éxito](#mensaje-a-la-cola-de-analítica) en la cola. [PortalTermsService.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L74), [PortalTermsService.java · 91-104](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L91-L104)
9. Responde que la aceptación quedó guardada. [PortalTermsHandler.java · 94-95](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L94-L95)
10. Si falló algún paso entre el 4 y el 8, deja el [evento de error](#evento-de-error). [PortalTermsHandler.java · 96-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L96-L117)
11. Responde `"01"` con el texto del error. Si falló la versión o la fecha, el motivo solo va en la respuesta: no queda en el log ni en el evento. Ver [Trazabilidad](../index.md#trazabilidad). [PortalTermsHandler.java · 118-122](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L118-L122)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones de aceptación de los términos del portal
  ini([Llega la petición]) --> tok{¿Trae un idtoken que no se puede leer?}
  tok -- Sí --> e500f[HTTP 500 del filtro de sesión]
  tok -- No --> bod{¿El body es un JSON válido?}
  bod -- No --> e400m[HTTP 400 o 415 de Micronaut]
  bod -- Sí --> doc{¿Trae documento de tres o más caracteres y su tipo?}
  doc -- No --> e500d[HTTP 500]
  doc -- Sí --> sim{¿Hay símbolos no permitidos?}
  sim -- Sí --> e400s[HTTP 400 con statusCode 01]
  sim -- No --> ver{¿Llegó una versión distinta de la vigente?}
  ver -- Sí --> evt[Deja el evento de error]
  ver -- No --> fec{¿La fecha es menor que el mínimo y no es 0?}
  fec -- Sí --> evt
  fec -- No --> cif{¿Se pudo cifrar el documento?}
  cif -- No --> evt
  cif -- Sí --> gua{¿Se pudo guardar en DynamoDB?}
  gua -- No --> evt
  gua -- Sí --> ana{¿Trae nombre y se pudo dejar el evento de éxito?}
  ana -- No, ya quedó guardada --> evt
  ana -- Sí --> ok[HTTP 200 con stateCode 200]
  evt --> eva{¿Trae nombre y se pudo dejar el evento de error?}
  eva -- Sí --> r01[HTTP 200 con stateCode 01]
  eva -- No --> e500e[HTTP 500]
```

Dos consecuencias que conviene conocer:

- **Un error no siempre quiere decir que no se guardó.** El evento de éxito sale después de guardar. Si falla la cola, el cliente recibe `"01"` o HTTP 500 aunque la fila ya exista, y si reintenta crea otra. [PortalTermsService.java · 73-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L73-L74)
- **Sin `name` pasa lo mismo.** La fila se guarda sin nombre, pero ninguno de los dos eventos se puede armar con un nombre nulo, y la respuesta es HTTP 500. [PortalTermsService.java · 95-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L95-L97), [PortalTermsHandler.java · 105-111](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L105-L111)

### Mensaje a la cola de analítica

- **Cola:** propiedad `aws.sqs.analytic-queue`. Si no está definida, la librería de analítica usa `dale-portal-sqs-analytics-kinesis-sender`; `application.yml` no la define. `AnalyticMessageQueue.class` en `dale-portal-lib-analytics-queuer-3.6.0-0.5.jar`
- **Para qué:** registrar cada aceptación y los intentos que fallaron. Lo envía la librería con `AnalyticMessageService`, en la misma petición: un error al enviarlo cambia la respuesta. [AnalyticEventAcceptTermsLibrary.java · 58-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/analytic/AnalyticEventAcceptTermsLibrary.java#L58-L125), [PortalTermsService.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L74)

| Resultado | Eventos | Evidencia |
|---|---|---|
| `"200"` | 1 de éxito | [PortalTermsService.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L74) |
| `"01"` por versión, fecha, cifrado o tabla | 1 de error | [PortalTermsHandler.java · 102-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L102-L117) |
| `"01"` porque falló el evento de éxito | 1 de error | [PortalTermsHandler.java · 102-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L102-L117) |
| HTTP 400 y HTTP 500 | Ninguno | [PortalTermsHandler.java · 76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L76), [DataExceptionHandler.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/handler/DataExceptionHandler.java#L30-L38) |

El cuerpo del evento de éxito:

| Campo | Tipo | Origen |
|---|---|---|
| `version` | Texto | Propiedad `analytics-logging.version` |
| `eventCode` | Número | Propiedad `analytics-logging.event-type.accept-terms-code` |
| `eventMnemonic` | Texto | Propiedad `analytics-logging.event-type.accept-terms-abbreviation` |
| `eventName` | Texto | Propiedad `analytics-logging.event-type.accept-terms` |
| `timestamp` | Texto | Generado: fecha y hora del envío |
| `result` | Booleano | Fijo: `true` |
| `details` | Lista de pares `key` y `value` | `nameTerms` y `operatingSystem` salen del body; `acceptTermsAndConditions` y `acceptDataProcessing` valen siempre `S`. El orden puede cambiar |
| `audit.application` | Texto | Propiedad `analytics-logging.application-name` |
| `audit.sessionId` | Texto | El código no lo llena: la librería pone el texto `null` |
| `audit.clientIdType` | Texto | `userIdType` del body, en mayúsculas |
| `audit.clientId` | Texto | `userIdNumber` del body, ya cifrado con RSA |
| `audit.channel` | Texto | Propiedad `analytics-logging.channel` |
| `audit.requestId` | Texto | Generado: un UUID nuevo |
| `audit.ipAddress` | Texto | `ipAddress` del body. Si falta, el campo no va |
| `source.userAgent` | Texto | `browser` del body. Si falta, el campo no va |

[AnalyticEventAcceptTermsLibrary.java · 58-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/analytic/AnalyticEventAcceptTermsLibrary.java#L58-L91), [PortalTermsService.java · 91-104](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L91-L104), [application.yml · 33-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/resources/application.yml#L33-L40), `Audit.class` en `dale-portal-lib-analytics-queuer-3.6.0-0.5.jar`

**Estructura · lo que envía a la cola** cuando la aceptación quedó guardada:

```json
{
  "version": "1.0",
  "eventCode": 330001,
  "eventMnemonic": "ACCEPT_TERMS_CONDITIONS",
  "eventName": "Accept Terms and Conditions",
  "timestamp": "2026-01-01T00:00:00.000-0500",
  "result": true,
  "details": [
    {
      "key": "operatingSystem",
      "value": "Windows"
    },
    {
      "key": "acceptTermsAndConditions",
      "value": "S"
    },
    {
      "key": "nameTerms",
      "value": "Ana Prueba"
    },
    {
      "key": "acceptDataProcessing",
      "value": "S"
    }
  ],
  "audit": {
    "application": "LEGAL_MATTER",
    "sessionId": "null",
    "clientIdType": "CC",
    "clientId": "<documento cifrado>",
    "channel": "PORTAL",
    "requestId": "d290f1ee-6c54-4b01-90e6-d701748f0851",
    "ipAddress": "192.0.2.10"
  },
  "source": {
    "userAgent": "Mozilla/5.0"
  }
}
```

### Evento de error

Va a la misma cola y tiene los mismos campos, con estas diferencias. [AnalyticEventAcceptTermsLibrary.java · 93-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/analytic/AnalyticEventAcceptTermsLibrary.java#L93-L125), [PortalTermsHandler.java · 102-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L102-L117)

| Campo | Valor en el evento de error |
|---|---|
| `result` | `false` |
| `details` | Agrega `statusCode` con `01` y `error` con `CAN NOT SAVE TERMS`. No lleva el motivo real del error |
| `audit.clientId` | El documento **sin cifrar** si el error ocurrió antes de cifrarlo o al cifrarlo; si ocurrió después, cifrado |
| `audit.ipAddress`, `source.userAgent` | El código no los llena: la librería pone el texto `null` |

**Estructura · lo que envía a la cola** cuando la versión no es la vigente:

```json
{
  "version": "1.0",
  "eventCode": 330001,
  "eventMnemonic": "ACCEPT_TERMS_CONDITIONS",
  "eventName": "Accept Terms and Conditions",
  "timestamp": "2026-01-01T00:00:00.000-0500",
  "result": false,
  "details": [
    {
      "key": "operatingSystem",
      "value": "Windows"
    },
    {
      "key": "acceptTermsAndConditions",
      "value": "S"
    },
    {
      "key": "nameTerms",
      "value": "Ana Prueba"
    },
    {
      "key": "acceptDataProcessing",
      "value": "S"
    },
    {
      "key": "error",
      "value": "CAN NOT SAVE TERMS"
    },
    {
      "key": "statusCode",
      "value": "01"
    }
  ],
  "audit": {
    "application": "LEGAL_MATTER",
    "sessionId": "null",
    "clientIdType": "CC",
    "clientId": "1000000001",
    "channel": "PORTAL",
    "requestId": "d290f1ee-6c54-4b01-90e6-d701748f0851",
    "ipAddress": "null"
  },
  "source": {
    "userAgent": "null"
  }
}
```

Los dos cuerpos se capturaron en una copia local del servicio, con la cola simulada y el conversor JSON de Micronaut.

### Traza de X-Ray

Antes de guardar la fila, el repositorio prepara una traza para AWS X-Ray con datos fijos, que no dependen de la petición. Abre un segmento y un subsegmento, pero solo cierra el subsegmento. [PortalTermsDynamoRepository.java · 59-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L59-L77)

El SDK envía un segmento cuando se cierra, así que la traza no sale. Se comprobó con 150 llamadas al repositorio y un receptor local: no llegó ningún paquete, y un segmento de control sí llegó.

En el log deja una línea `AWS_XRAY_DAEMON_ADDRESS` por cada aceptación. También puede dejar el error `Beginning new segment while another segment exists`. Si algo falla en este bloque, solo se escribe en el log y el guardado sigue. [PortalTermsDynamoRepository.java · 60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L60), [PortalTermsDynamoRepository.java · 75-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L75-L77)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el body, lo escribe en el log y se lo pasa al handler | [PortalTermsController.java · 58-90](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/PortalTermsController.java#L58-L90) |
| Datos de entrada | Los campos del body | [PortalTermsData.java · 16-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/data/PortalTermsData.java#L16-L33), [TermsData.java · 18-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/data/TermsData.java#L18-L37) |
| Handler | Valida, completa los datos con la configuración y decide la respuesta. Es el mismo de las dos rutas del portal | [PortalTermsHandler.java · 73-124](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/PortalTermsHandler.java#L73-L124) |
| Mapper | Convierte el body en el modelo y pone la fecha actual | [PortalTermsMapper.java · 23-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/mapper/PortalTermsMapper.java#L23-L40) |
| Modelo | La aceptación. Al crearse, busca los símbolos no permitidos | [PortalTermsModel.java · 20-71](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/model/PortalTermsModel.java#L20-L71) |
| Validador | Comprueba la versión y la fecha | [ArgumentValidator.java · 14-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/validator/ArgumentValidator.java#L14-L31) |
| Servicio de dominio | Cifra el documento, guarda y deja el evento de éxito | [PortalTermsService.java · 68-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L68-L75), [PortalTermsService.java · 91-104](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L91-L104) |
| Cifrado RSA | Cifra el documento por el puerto `RSAEncryption` | [RSAEncryptionLibrary.java · 18-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L18-L43) |
| Repositorio | Escribe la [tabla de términos del portal](../../arquitectura/datos.md#tabla-de-términos-del-portal) | [PortalTermsDynamoRepository.java · 56-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/PortalTermsDynamoRepository.java#L56-L83), [PortalFactoryItemTerms.java · 23-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/dto/PortalFactoryItemTerms.java#L23-L43) |
| Analítica | Arma los eventos y los pasa a la librería, por el puerto `AnalyticEventAcceptTerms` | [AnalyticEventAcceptTermsLibrary.java · 28-126](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/analytic/AnalyticEventAcceptTermsLibrary.java#L28-L126) |
| Configuración | Da la versión y las rutas vigentes | [ConfigProperties.java · 26-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/configuration/aws/ConfigProperties.java#L26-L36) |
| Manejadores de excepciones | Convierten los símbolos no permitidos en HTTP 400 y los demás errores en HTTP 500 | [DataExceptionHandler.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/handler/DataExceptionHandler.java#L30-L38), [GeneralExceptionHandler.java · 24-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/exception/GeneralExceptionHandler.java#L24-L27) |
