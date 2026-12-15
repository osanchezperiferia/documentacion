---
title: Crear URL de consulta
summary: Crea una URL firmada GET para descargar en PDF el comprobante de reversión del comercio que trae el token.
---
# Crear URL de consulta

Crea una URL firmada de S3 con la que quien llama puede descargar el comprobante de reversión de su comercio en formato PDF, sin credenciales de AWS. El servicio no descarga el archivo: solo calcula la URL. El comercio sale del atributo `custom:commerce` del token `idtoken`, y el objeto se llama `<custom:commerce>.pdf`.

No guarda trazas ni lee tablas.

`GET /v1/qr/receipts/revtx`

## Entrada

No lleva parámetros de ruta o consulta ni body.

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token JWT cifrado con AES. El servicio lo descifra y toma su atributo `custom:commerce` |

Sin la cabecera, Micronaut responde HTTP 400 antes de llegar al controlador. [ReceiptsRevController.java · 83-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/ReceiptsRevController.java#L83-L89)

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). La URL llega como texto plano, sin comillas, aunque la cabecera `Content-Type` diga `application/json`.

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | S3 firma la URL. El cuerpo es la URL |
| 200 | — | El token no trae `custom:commerce`. La URL apunta al objeto `.pdf`, sin nombre de comercio |
| 400 | — | Falta la cabecera `idtoken`. Responde Micronaut |
| 400 | `10` | `idtoken` no se descifra. `message`: `FAILURE AES DECRYPTION` |
| 412 | `05` | El SDK de S3 lanza un `AmazonServiceException` al firmar. `message`: `CANT SIGN GET RECEIPTS REV URL` |
| 500 | — | El texto descifrado no es un JWT, el SDK de S3 falla por otra causa. Responde el manejador general |

[CipherExceptionHandler.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/CipherExceptionHandler.java#L29-L34), [AESDecryptionLibrary.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L30-L38), [ReceiptsRevExceptionHandler.java · 33-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/ReceiptsRevExceptionHandler.java#L33-L42), [TokenService.java · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/TokenService.java#L26-L39), [TokenService.java · 60-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/TokenService.java#L60-L67), [GeneralExceptionHandler.java · 27-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/GeneralExceptionHandler.java#L27-L30)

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

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: URL GET para descargar el comprobante de reversión
  autonumber
  participant C as Cliente
  participant S as QR Management MSC
  participant B as SDK de S3
  C->>S: GET /v1/qr/receipts/revtx con idtoken
  S->>S: Descifra idtoken con AES
  S->>S: Lee custom:commerce del JWT
  S->>B: Pide la URL GET para <comercio>.pdf
  B-->>S: URL firmada
  S-->>C: HTTP 200 con la URL
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera `idtoken` y llama al handler. [ReceiptsRevController.java · 83-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/ReceiptsRevController.java#L83-L89)
2. El handler descifra el token con la librería de cifrado. Si falla, responde 400 con `10`. [GetReceiptsRevHandler.java · 48](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GetReceiptsRevHandler.java#L48), [AESDecryptionLibrary.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L30-L38)
3. Lee `custom:commerce` del JWT sin verificar su firma. Si el atributo no está, usa un texto vacío. [GetReceiptsRevHandler.java · 49-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GetReceiptsRevHandler.java#L49-L50), [TokenService.java · 26-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/TokenService.java#L26-L39)
4. El servicio pide al SDK la URL `GET` con el bucket de `aws.s3.bucket.receipts.revtx` y los minutos de `qr.receipts.revtx.expirationMinutes`. [GetReceiptsRevService.java · 42-55](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/GetReceiptsRevService.java#L42-L55)
5. El SDK firma la URL en el propio servicio, sin llamar a S3, y la devuelve como texto. [SignedUrlS3Dao.java · 60-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L60-L77)
6. Devuelve la URL. [GetReceiptsRevHandler.java · 51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GetReceiptsRevHandler.java#L51)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al crear la URL GET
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
  I -->|"AmazonServiceException"| I1["HTTP 412, código 05"]
  I -->|"Otro error del SDK"| I2["HTTP 500"]
  I -->|"Firmada"| M["HTTP 200 con la URL"]
```

### Firma de la URL en S3

Ficha en el diccionario de datos: [Bucket de comprobantes de reversión](../../arquitectura/datos.md#bucket-de-comprobantes-de-reversión).

- **Operación:** `generatePresignedUrl` del SDK de AWS para Java 1 con método `GET`. Calcula la firma en el servicio y no hace una llamada a S3. [SignedUrlS3Dao.java · 60-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L60-L77)
- **Bucket:** el valor de `aws.s3.bucket.receipts.revtx`. [GetReceiptsRevService.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/GetReceiptsRevService.java#L24-L25)
- **Clave del objeto:** el valor de `custom:commerce` más `.pdf`. [SignedUrlS3Dao.java · 70-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L70-L73)
- **Vigencia:** los minutos de `qr.receipts.revtx.expirationMinutes`, contados desde el momento de la firma. [GetReceiptsRevService.java · 27-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/GetReceiptsRevService.java#L27-L28), [SignedUrlS3Dao.java · 65-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L65-L68)
- **Región:** fija en el código, `us-east-2`; no sale de la configuración. [S3Configuration.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/s3/S3Configuration.java#L26-L29)
- **Qué devuelve:** la URL convertida a texto. [SignedUrlS3Dao.java · 74-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L74-L76)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `ReceiptsRevController` | Recibe `GET /v1/qr/receipts/revtx` y la cabecera `idtoken`; registra la entrada con `@InboundTrace` | [ReceiptsRevController.java · 83-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/ReceiptsRevController.java#L83-L89) |
| `GetReceiptsRevHandler` | Descifra el token, toma el comercio | [GetReceiptsRevHandler.java · 46-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/GetReceiptsRevHandler.java#L46-L52) |
| `AESDecryptionLibrary` | Descifra con la librería de cifrado y convierte su error en el código `10` | [AESDecryptionLibrary.java · 17-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L17-L38) |
| `TokenService` | Lee un atributo del JWT sin verificar la firma | [TokenService.java · 26-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/TokenService.java#L26-L67) |
| `GetReceiptsRevService` | Lee el bucket y los minutos y convierte el error de S3 en `05` | [GetReceiptsRevService.java · 21-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/GetReceiptsRevService.java#L21-L56) |
| `SignedUrlS3Dao` | Firma la URL y agrega `.pdf` a la clave | [SignedUrlS3Dao.java · 21-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L21-L78) |
| `S3Configuration` | Crea el cliente de S3 en la región `us-east-2` | [S3Configuration.java · 26-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/configuration/aws/s3/S3Configuration.java#L26-L29) |
| `ReceiptsRevExceptionHandler` | Responde 412 con `05` cuando no se firma la URL | [ReceiptsRevExceptionHandler.java · 33-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/ReceiptsRevExceptionHandler.java#L33-L42) |
| `CipherExceptionHandler` | Responde 400 con `10` cuando no se descifra el token | [CipherExceptionHandler.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/CipherExceptionHandler.java#L23-L35) |
| `GeneralExceptionHandler` | Responde 500 ante una excepción sin manejador propio | [GeneralExceptionHandler.java · 19-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/exception/GeneralExceptionHandler.java#L19-L31) |
