---
title: Crear URL de carga
summary: Crea una URL firmada PUT para cargar en PDF la tarjeta de exhibición del comercio que trae el token.
---
# Crear URL de carga

Crea una URL firmada de S3 con la que quien llama puede cargar la tarjeta de exhibición de su comercio en formato PDF, sin credenciales de AWS. El servicio no sube el archivo: solo calcula la URL. El comercio sale del atributo `custom:commerce` del token `idtoken`, y el objeto se llama `<custom:commerce>.pdf`.

Después de firmar la URL guarda una traza con estado `18` en la tabla de trazas, la misma que lee [Consultar estado](../generacion-qr/consultar-estado.md).

`PUT /v1/qr/tentcard`

## Entrada

No lleva parámetros de ruta o consulta ni body.

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token JWT cifrado con AES. El servicio lo descifra y toma su atributo `custom:commerce` |

Sin la cabecera, Micronaut responde HTTP 400 antes de llegar al controlador. [QrTentCardController.java · 61-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/QrTentCardController.java#L61-L67)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). La URL llega como texto plano, sin comillas, aunque la cabecera `Content-Type` diga `application/json`.

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | El token trae `custom:commerce`, S3 firma la URL y se guarda la traza `18`. El cuerpo es la URL |
| 400 | — | Falta la cabecera `idtoken`. Responde Micronaut |
| 400 | `10` | `idtoken` no se descifra. `message`: `FAILURE AES DECRYPTION` |
| 412 | `03` | El token no trae `custom:commerce`. La URL ya se firmó, pero no se devuelve. `message`: `The idCommerce must be entered` |
| 412 | `04` | El SDK de S3 lanza un `AmazonServiceException` al firmar. `message`: `CANT SIGN PUT IMG URL` |
| 500 | — | El texto descifrado no es un JWT, el SDK de S3 falla por otra causa o falla al guardar la traza. Responde el manejador general |

[CipherExceptionHandler.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/CipherExceptionHandler.java#L29-L34), [AESDecryptionLibrary.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L30-L38), [RequiredValueExceptionHandler.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/RequiredValueExceptionHandler.java#L29-L34), [QrTentCardExceptionHandler.java · 34-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/QrTentCardExceptionHandler.java#L34-L43), [TokenService.java · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/TokenService.java#L26-L39), [TokenService.java · 60-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/TokenService.java#L60-L67), [GeneralExceptionHandler.java · 27-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/GeneralExceptionHandler.java#L27-L30)

Un `idtoken` que se descifra pero no es un JWT no da el 400 de token inválido: `decodeToken` devuelve nulo y el `assert` siguiente no corre en ejecución normal, así que falla con un error nulo y termina en 500. Ver [Inconsistencias](../../configuracion/inconsistencias.md).

### Ejemplos

**Salida · lo que responde** cuando firma la URL. Es texto plano y se muestra recortado:

```text
https://<host del bucket>/<custom:commerce>.pdf?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=<segundos>&X-Amz-Signature=<firma>
```

**Salida · lo que responde** cuando no se descifra el token:

```json
{
  "statusCode": "10",
  "message": "FAILURE AES DECRYPTION"
}
```

**Salida · lo que responde** cuando el token no trae `custom:commerce`:

```json
{
  "statusCode": "03",
  "message": "The idCommerce must be entered"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: URL PUT para cargar la tarjeta de exhibición
  autonumber
  participant C as Cliente
  participant S as QR Management MSC
  participant B as SDK de S3
  participant D as Tabla de trazas
  C->>S: PUT /v1/qr/tentcard con idtoken
  S->>S: Descifra idtoken con AES
  S->>S: Lee custom:commerce del JWT
  S->>B: Pide la URL PUT para <comercio>.pdf
  B-->>S: URL firmada
  S->>S: Arma la traza con estado 18
  S->>D: Guarda la traza 18
  S-->>C: HTTP 200 con la URL
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera `idtoken` y llama al handler. [QrTentCardController.java · 61-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/QrTentCardController.java#L61-L67)
2. El handler descifra el token con la librería de cifrado. Si falla, responde 400 con `10`. [QrPutTentCardHandler.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L73), [AESDecryptionLibrary.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L30-L38)
3. Lee `custom:commerce` del JWT sin verificar su firma. Si el atributo no está, usa un texto vacío. [QrPutTentCardHandler.java · 74-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L74-L75), [TokenService.java · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/TokenService.java#L26-L39)
4. El servicio pide al SDK la URL `PUT` con el bucket de `aws.s3.bucket` y los minutos de `qr.tent.card.expirationMinutes`. [QrPutTentCardService.java · 43-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrPutTentCardService.java#L43-L55)
5. El SDK firma la URL en el propio servicio, sin llamar a S3, y la devuelve como texto. [SignedUrlS3Dao.java · 60-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L60-L77)
6. Arma la traza con el comercio y el estado `18`. Si el comercio está vacío, responde 412 con `03`. [QrPutTentCardHandler.java · 80-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L80-L85), [QrTraceGenerationModel.java · 31-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/QrTraceGenerationModel.java#L31-L41)
7. Guarda la traza en la tabla con un `id` nuevo, sin descripción ni banco. [QrPutTentCardHandler.java · 86-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L86-L87), [QrTraceGenerationService.java · 31-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L31-L45)
8. Devuelve la URL. [QrPutTentCardHandler.java · 89-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L89-L91)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al crear la URL PUT
  A["Llega la petición"] --> B{"¿Trae idtoken?"}
  B -->|No| B1["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Se descifra?"}
  C -->|No| C1["HTTP 400, código 10"]
  C -->|Sí| D{"¿Es un JWT?"}
  D -->|No| D1["HTTP 500"]
  D -->|Sí| E{"¿Trae custom:commerce?"}
  E -->|Sí| F["Comercio del token"]
  E -->|No| G["Comercio vacío"]
  F --> H["Firma la URL"]
  G --> H
  H --> I{"¿Cómo terminó la firma?"}
  I -->|"AmazonServiceException"| I1["HTTP 412, código 04"]
  I -->|"Otro error del SDK"| I2["HTTP 500"]
  I -->|"Firmada"| J{"¿El comercio tiene texto?"}
  J -->|No| J1["HTTP 412, código 03"]
  J -->|Sí| K["Guarda la traza 18"]
  K --> L{"¿Se guardó?"}
  L -->|No| L1["HTTP 500"]
  L -->|Sí| M["HTTP 200 con la URL"]
```

### Firma de la URL en S3

Ficha en el diccionario de datos: [Bucket de tarjetas de exhibición](../../arquitectura/datos.md#bucket-de-tarjetas-de-exhibición).

- **Operación:** `generatePresignedUrl` del SDK de AWS para Java 1 con método `PUT`. Calcula la firma en el servicio y no hace una llamada a S3. [SignedUrlS3Dao.java · 60-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L60-L77)
- **Bucket:** el valor de `aws.s3.bucket`. [QrPutTentCardService.java · 25-26](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrPutTentCardService.java#L25-L26)
- **Clave del objeto:** el valor de `custom:commerce` más `.pdf`. [SignedUrlS3Dao.java · 70-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L70-L73)
- **Vigencia:** los minutos de `qr.tent.card.expirationMinutes`, contados desde el momento de la firma. [QrPutTentCardService.java · 28-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrPutTentCardService.java#L28-L29), [SignedUrlS3Dao.java · 65-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L65-L68)
- **Región:** fija en el código, `us-east-2`; no sale de la configuración. [S3Configuration.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/s3/S3Configuration.java#L26-L29)
- **Qué devuelve:** la URL convertida a texto. [SignedUrlS3Dao.java · 74-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L74-L76)

### Escritura en la tabla de trazas

Ficha en el diccionario de datos: [Tabla de trazas](../../arquitectura/datos.md#tabla-de-trazas).

- **Tabla:** `dale-portal_generations_qr`, con `putItem` del cliente DynamoDB Enhanced. [QrTraceGenerationRepositoryDynamodb.java · 35-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/repository/dynamodb/QrTraceGenerationRepositoryDynamodb.java#L35-L42)
- **Validación previa:** el comercio no puede ser vacío (`03`) y el estado debe ser numérico (`02`). [QrTraceGenerationModel.java · 31-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/QrTraceGenerationModel.java#L31-L41), [ArgumentValidator.java · 18-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/validation/ArgumentValidator.java#L18-L30)

| Atributo | Valor |
|---|---|
| `id` | UUID nuevo en cada escritura |
| `idCommerce` | Valor de `custom:commerce` |
| `status` | Fijo: `18` |
| `updateDate` | Milisegundos del momento de la escritura |
| `description` | No se escribe |
| `bankId` | No se escribe |

[QrTraceGenerationService.java · 31-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L31-L45)

**Estructura · lo que envía**

```json
{
  "id": "3f2b1c9e-0000-4000-8000-000000000001",
  "idCommerce": "MER-001",
  "status": "18",
  "updateDate": 1792780200000
}
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `QrTentCardController` | Recibe `PUT /v1/qr/tentcard` y la cabecera `idtoken`; registra la entrada con `@InboundTrace` | [QrTentCardController.java · 61-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/QrTentCardController.java#L61-L67) |
| `QrPutTentCardHandler` | Descifra el token, toma el comercio y guarda la traza | [QrPutTentCardHandler.java · 70-92](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L70-L92) |
| `AESDecryptionLibrary` | Descifra con la librería de cifrado y convierte su error en el código `10` | [AESDecryptionLibrary.java · 17-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L17-L38) |
| `TokenService` | Lee un atributo del JWT sin verificar la firma | [TokenService.java · 26-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/TokenService.java#L26-L67) |
| `QrPutTentCardService` | Lee el bucket y los minutos y convierte el error de S3 en `04` | [QrPutTentCardService.java · 22-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrPutTentCardService.java#L22-L56) |
| `SignedUrlS3Dao` | Firma la URL y agrega `.pdf` a la clave | [SignedUrlS3Dao.java · 21-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L21-L78) |
| `S3Configuration` | Crea el cliente de S3 en la región `us-east-2` | [S3Configuration.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/s3/S3Configuration.java#L26-L29) |
| `QrTraceGenerationModel` | Valida el comercio y el estado de la traza | [QrTraceGenerationModel.java · 21-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/model/QrTraceGenerationModel.java#L21-L42) |
| `QrTraceGenerationService` | Arma la fila con un `id` nuevo y la guarda | [QrTraceGenerationService.java · 18-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L18-L46) |
| `QrTraceGenerationRepositoryDynamodb` | Escribe la fila con `putItem` | [QrTraceGenerationRepositoryDynamodb.java · 18-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/repository/dynamodb/QrTraceGenerationRepositoryDynamodb.java#L18-L43) |
| `QrTentCardExceptionHandler` | Responde 412 con `04` cuando no se firma la URL | [QrTentCardExceptionHandler.java · 34-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/QrTentCardExceptionHandler.java#L34-L43) |
| `CipherExceptionHandler` | Responde 400 con `10` cuando no se descifra el token | [CipherExceptionHandler.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/CipherExceptionHandler.java#L23-L35) |
| `RequiredValueExceptionHandler` | Responde 412 con `03` cuando el comercio está vacío | [RequiredValueExceptionHandler.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/RequiredValueExceptionHandler.java#L23-L35) |
| `GeneralExceptionHandler` | Responde 500 ante una excepción sin manejador propio | [GeneralExceptionHandler.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/GeneralExceptionHandler.java#L19-L31) |
