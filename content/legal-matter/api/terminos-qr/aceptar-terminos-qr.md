---
title: Aceptar términos del QR
summary: Registra que una persona con sesión aceptó los términos del QR, con los datos de su token.
---
# Aceptar términos del QR

Registra que una persona con sesión en el portal aceptó los términos del QR. El servicio saca del token el nombre y el documento, cifra el documento y guarda la aceptación. Un HTTP 200 no basta para saber que quedó guardada: hay que mirar que `stateCode` sea `"200"`.

`POST /v1/qr/terms`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `idtoken` | Texto | Sí. Si falta, HTTP 400 | Token de sesión: un JWT cifrado con AES. De él salen los datos de la persona | `<token cifrado>` |
| `ipAddress` | Texto | Sí. Si falta, HTTP 400 | Dirección IP de la persona. Si llega vacía, se acepta y se guarda vacía. Micronaut también la acepta como `ip-address` | `192.0.2.10` |
| `Content-Type` | Texto | Sí. Otro valor da HTTP 415 | Formato del body | `application/json` |

[QrTermsController.java · 55-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/QrTermsController.java#L55-L61)

Del token usa cuatro datos. Si falta uno, responde `stateCode` `"01"` sin `message`.

| Dato del token | Para qué | Evidencia |
|---|---|---|
| `nickname` | Número de documento | [QrTermsHandler.java · 84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L84) |
| `custom:first_name` | Primera parte del nombre | [QrTermsHandler.java · 85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L85) |
| `custom:last_name` | Segunda parte del nombre | [QrTermsHandler.java · 86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L86) |
| `custom:type_document` | Tipo de documento. Se pasa a mayúsculas | [QrTermsHandler.java · 87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L87), [QrTermsMapper.java · 26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/mapper/QrTermsMapper.java#L26) |

### Body

El body es obligatorio, pero puede ir vacío (`{}`): ningún campo hace falta.

| Campo | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `info` | Texto | No | Información que acompaña la aceptación | `Acepto` |
| `browser` | Texto | No | Navegador de la persona | `Mozilla/5.0` |
| `operatingSystem` | Texto | No. Si falta, se guarda vacío | Sistema operativo del equipo | `Windows` |
| `fingerPrint` | Texto | No | Huella del equipo o del navegador | `<huella>` |
| `logs` | Texto | No | Registros que acompañan la aceptación | `Registro de prueba` |
| `version` | Texto | No. Si falta, se usa `qr.terms.version` | Versión aceptada. No se compara con la vigente | `1.0` |
| `acceptanceDate` | Número entero | No. Si falta, se guarda `0` | Fecha en que la persona aceptó. Vale `0` o un número desde `1557688987` | `1767243600000` |
| `url` | Texto | No. Si falta, se usa `terms.pathFileVersion` | Ruta del archivo aceptado. Se guarda como `pathFileVersion`, sin validarla | `<ruta del archivo>` |
| `name` | Texto | No | El código lo recibe, pero lo reemplaza por el nombre y el apellido del token | — |
| `userIdNumber` | Texto | No | El código lo recibe, pero lo reemplaza por `nickname` del token | — |
| `userIdType` | Texto | No | El código lo recibe, pero lo reemplaza por `custom:type_document` del token | — |
| `ipAddress` | Texto | No | El código lo recibe, pero lo reemplaza por la cabecera | — |
| `pathFileVersion` | Texto | No | El código lo recibe, pero lo reemplaza por `url` o por la configuración | — |

[TermsData.java · 24-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/data/TermsData.java#L24-L36), [QrTermsData.java · 20-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/data/QrTermsData.java#L20-L33), [QrTermsHandler.java · 84-105](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L84-L105)

El servicio guarda `info` y `logs` como texto, sin interpretarlos. [QrFactoryItemTerms.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/dto/QrFactoryItemTerms.java#L29), [QrFactoryItemTerms.java · 35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/dto/QrFactoryItemTerms.java#L35)

La unidad de `acceptanceDate` está Por validar. Ver el aviso en [Aceptar términos del portal](../terminos-portal/aceptar-terminos.md#body).

**Entrada · lo que recibe**

```json
{
  "info": "Acepto",
  "browser": "Mozilla/5.0",
  "operatingSystem": "Windows",
  "fingerPrint": "<huella>",
  "logs": "Registro de prueba",
  "version": "1.0",
  "acceptanceDate": 1767243600000,
  "url": "<ruta del archivo>"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `stateCode` | Cuándo ocurre | Cuerpo |
|---|---|---|---|
| 200 | `"200"` | La aceptación quedó guardada | `stateCode` |
| 200 | `"01"` | `idtoken` llegó vacío, no es un JWT o le falta uno de los cuatro datos | `stateCode` |
| 200 | `"01"` | `acceptanceDate` es menor que `1557688987` y no es `0` | `stateCode` y `message` |
| 200 | `"01"` | Falló el cifrado del documento o el guardado en DynamoDB | `stateCode` y el texto del error |
| 400 | — | Falta `idtoken`, `ipAddress` o el body, o el body no es un JSON válido | JSON de Micronaut |
| 415 | — | `Content-Type` no es `application/json` | JSON de Micronaut |
| 500 | — | `idtoken` no se puede descifrar, o su segunda parte no es Base64 válido o no contiene un JSON. Lo responde el [filtro de sesión](../index.md#filtro-de-sesión) | `code` `500` y `message` |

[QrTermsController.java · 55-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/QrTermsController.java#L55-L81), [QrTermsHandler.java · 80-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L80-L117), [ArgumentValidator.java · 25-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/validator/ArgumentValidator.java#L25-L30)

### Ejemplos

**Salida · lo que responde** cuando la aceptación quedó guardada:

```json
{
  "stateCode": "200"
}
```

**Salida · lo que responde** cuando el token no trae los datos de la persona:

```json
{
  "stateCode": "01"
}
```

**Salida · lo que responde** cuando la fecha no es válida:

```json
{
  "stateCode": "01",
  "message": "El formato de la fecha es incorrecto"
}
```

**Salida · lo que responde** cuando `idtoken` no se puede descifrar:

```json
{
  "code": 500,
  "message": "Internal Server Error"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Aceptación de los términos del QR
  autonumber
  participant C as Cliente
  participant S as Legal Matter
  participant D as Tabla de términos del QR
  C->>S: POST con idtoken, ipAddress y los datos del equipo
  S->>S: El filtro de sesión revisa el token
  S->>S: Descifra el token y toma los datos de la persona
  S->>S: Completa la versión y la ruta, y valida la fecha
  S->>S: Cifra el número de documento
  S->>D: Guarda la aceptación
  S-->>C: HTTP 200 con stateCode 200
  opt Falló un paso desde que descifra el token
    S-->>C: HTTP 200 con stateCode 01
  end
```

**Paso a paso del diagrama**

1. El cliente envía la petición. [QrTermsController.java · 55-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/QrTermsController.java#L55-L61)
2. El [filtro de sesión](../index.md#filtro-de-sesión) rechaza con HTTP 500 un token que no se puede leer. `SessionFilter.class` en `dale-portal-lib-encryption-utilities-3.6.0-0.25.jar`
3. El handler descifra otra vez el token, lo lee sin verificar la firma y toma el nombre y el documento. Pone la IP de la cabecera. [QrTermsHandler.java · 81-88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L81-L88), [QrTermsHandler.java · 123-130](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L123-L130)
4. Usa la versión y la `url` del body o, si no llegan, las de la configuración. Revisa que la fecha no sea menor que el mínimo. [QrTermsHandler.java · 90-105](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L90-L105)
5. Convierte los datos en un modelo y cifra el documento con RSA. [QrTermsHandler.java · 107](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L107), [PortalTermsService.java · 85-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L85-L86)
6. Guarda la fila. [QrTermsDynamoRepository.java · 41-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/QrTermsDynamoRepository.java#L41-L47). Ficha en el diccionario de datos: [Tabla de términos del QR](../../arquitectura/datos.md#tabla-de-términos-del-qr).
7. Responde que la aceptación quedó guardada. [QrTermsHandler.java · 109-110](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L109-L110)
8. Si falló algún paso entre el 3 y el 6, responde `"01"`. Los fallos de cifrado o de tabla quedan en el log; los del token y la fecha, no. Ver [Trazabilidad](../index.md#trazabilidad). [QrTermsHandler.java · 111-117](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L111-L117)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al aceptar los términos del QR
  ini([Llega la petición]) --> fil{¿Trae un idtoken que el filtro no puede leer?}
  fil -- Sí --> e500[HTTP 500 del filtro de sesión]
  fil -- No --> req{¿Trae las dos cabeceras y un body JSON válido?}
  req -- No --> e400[HTTP 400 o 415 de Micronaut]
  req -- Sí --> tok{¿El token trae los cuatro datos de la persona?}
  tok -- No --> r01[HTTP 200 con stateCode 01]
  tok -- Sí --> ver{¿Llegó versión?}
  ver -- Sí --> usaV[Usa la del body]
  ver -- No --> cfgV[Usa la de la configuración]
  usaV --> url{¿Llegó url?}
  cfgV --> url
  url -- Sí --> usaU[Usa la del body]
  url -- No --> cfgU[Usa la de la configuración]
  usaU --> fec{¿La fecha es menor que el mínimo y no es 0?}
  cfgU --> fec
  fec -- Sí --> r01
  fec -- No --> cif{¿Se pudo cifrar el documento?}
  cif -- No --> r01
  cif -- Sí --> gua{¿Se pudo guardar en DynamoDB?}
  gua -- No --> r01
  gua -- Sí --> ok[HTTP 200 con stateCode 200]
```

Este endpoint no deja evento de analítica: la línea que lo haría está comentada. [PortalTermsService.java · 88](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L88)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe las cabeceras y el body, escribe los datos del equipo en el log y los pasa al handler | [QrTermsController.java · 55-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/entry/points/controller/QrTermsController.java#L55-L81) |
| Datos de entrada | Los campos del body | [QrTermsData.java · 16-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/data/QrTermsData.java#L16-L33), [TermsData.java · 18-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/data/TermsData.java#L18-L37) |
| Handler | Lee el token, completa los datos y decide la respuesta | [QrTermsHandler.java · 74-130](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/handler/QrTermsHandler.java#L74-L130) |
| Descifrado AES | Descifra `idtoken` por el puerto `AESDecryption` | [AESDecryptionLibrary.java · 22-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L22-L34) |
| Validador | Comprueba la fecha | [ArgumentValidator.java · 25-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/validator/ArgumentValidator.java#L25-L30) |
| Mapper | Convierte los datos en el modelo y pone la fecha actual | [QrTermsMapper.java · 20-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/application/mapper/QrTermsMapper.java#L20-L39) |
| Modelo | La aceptación, sin datos de tratamiento de datos | [QrTermsModel.java · 19-49](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/model/QrTermsModel.java#L19-L49) |
| Servicio de dominio | Cifra el documento y guarda | [PortalTermsService.java · 82-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/domain/service/PortalTermsService.java#L82-L89) |
| Cifrado RSA | Cifra el documento por el puerto `RSAEncryption` | [RSAEncryptionLibrary.java · 18-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/cipher/RSAEncryptionLibrary.java#L18-L43) |
| Repositorio | Escribe la [tabla de términos del QR](../../arquitectura/datos.md#tabla-de-términos-del-qr) | [QrTermsDynamoRepository.java · 41-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/repository/dynamodb/QrTermsDynamoRepository.java#L41-L47), [QrFactoryItemTerms.java · 23-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/adapter/dto/QrFactoryItemTerms.java#L23-L41) |
| Configuración | Da la versión y la ruta que se usan si no llegan | [ConfigProperties.java · 26-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-legal-matter/blob/97322041c057d405bd585f1df660bdf88cc67b3e/src/main/java/com/avaldigitallabs/commerceportal/ms/legalmatter/infraestructure/configuration/aws/ConfigProperties.java#L26-L30) |
