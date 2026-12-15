---
title: Crear URL de carga
summary: Crea una URL firmada PUT para cargar el comprobante de reversión del comercio del token.
---
# Crear URL de carga

Crea una URL firmada para cargar un comprobante de reversión en S3. Usa el comercio del token descifrado como nombre del PDF.

`PUT /v1/qr/receipts/revtx`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token cifrado con AES. El servicio toma `custom:commerce` después de descifrarlo |

No lleva parámetros ni body.

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | S3 firma la URL PUT |
| 400 | `10` u `11` | No se descifra el token o no se puede leer el JWT |
| 412 | `04` | S3 no puede firmar la URL de carga |

### Ejemplos

**Salida · lo que responde**

```json
"<URL firmada PUT>"
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: URL de carga de comprobante de reversión
  autonumber
  participant C as Cliente
  participant S as QR Management MSC
  participant B as S3
  C->>S: PUT con idtoken
  S->>S: Descifra token y lee comercio
  S->>B: Firma URL PUT para comercio.pdf
  B-->>S: URL temporal
  S-->>C: HTTP 200 con URL
```

**Paso a paso del diagrama**

1. El controlador recibe `idtoken`. [ReceiptsRevController.java · 61-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/ReceiptsRevController.java#L61-L67)
2. El handler descifra el token y obtiene el comercio. [PutReceiptsRevHandler.java · 46-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/PutReceiptsRevHandler.java#L46-L51)
3. El servicio firma la operación PUT en el bucket de comprobantes. [PutReceiptsRevService.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/PutReceiptsRevService.java#L42-L53)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al crear URL de carga de comprobante
  A["Llega idtoken"] --> B{"¿Se lee el comercio?"}
  B -->|No| C["HTTP 400"]
  B -->|Sí| D["Firma URL PUT en S3"]
  D --> E{"¿S3 firma?"}
  E -->|No| F["HTTP 412, código 04"]
  E -->|Sí| G["HTTP 200 con URL"]
```

### Llamada a S3

- **Método y URL:** el SDK firma `PUT` con `aws.s3.bucket.receipts.revtx`, `<custom:commerce>.pdf` y `qr.receipts.revtx.expirationMinutes`. [PutReceiptsRevService.java · 24-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/PutReceiptsRevService.java#L24-L28), [SignedUrlS3Dao.java · 41-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L41-L76)
- **Qué lee de la respuesta:** la URL firmada convertida a texto. [SignedUrlS3Dao.java · 74-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L74-L76)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe la ruta PUT | [ReceiptsRevController.java · 61-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/ReceiptsRevController.java#L61-L67) |
| Handler | Descifra el token y obtiene el comercio | [PutReceiptsRevHandler.java · 46-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/PutReceiptsRevHandler.java#L46-L51) |
| Servicio | Solicita la URL PUT | [PutReceiptsRevService.java · 42-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/PutReceiptsRevService.java#L42-L53) |
