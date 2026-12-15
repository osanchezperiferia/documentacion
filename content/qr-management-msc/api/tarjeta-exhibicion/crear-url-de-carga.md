---
title: Crear URL de carga
summary: Crea una URL firmada PUT para cargar la tarjeta de exhibición del comercio del token.
---
# Crear URL de carga

Crea una URL firmada para cargar la tarjeta de exhibición en S3. El nombre del objeto se forma con el comercio que trae el token descifrado y la extensión `.pdf`.

`PUT /v1/qr/tentcard`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | Token cifrado con AES. El servicio lo descifra y toma `custom:commerce` como identificador del objeto |

No lleva parámetros ni body.

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | S3 firma la URL PUT |
| 400 | `10` u `11` | No se descifra el token o no se puede leer el JWT |
| 412 | `04` | S3 no puede firmar la URL de carga |
| 500 | — | Ocurre una excepción no controlada |

### Ejemplos

**Salida · lo que responde**

```json
"<URL firmada PUT>"
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: URL de carga de tarjeta de exhibición
  autonumber
  participant C as Cliente
  participant S as QR Management MSC
  participant A as Servicio de cifrado
  participant T as Token JWT
  participant B as S3
  participant D as Tabla de trazas
  C->>S: PUT con idtoken
  S->>A: Descifra idtoken
  A-->>S: Token
  S->>T: Lee custom:commerce
  S->>B: Firma URL PUT para comercio.pdf
  B-->>S: URL temporal
  S->>D: Guarda estado 18
  S-->>C: HTTP 200 con URL
```

**Paso a paso del diagrama**

1. El controlador recibe `idtoken` y delega al handler. [QrTentCardController.java · 61-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/QrTentCardController.java#L61-L67)
2. El handler descifra el token. [QrPutTentCardHandler.java · 70-75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L70-L75)
3. El servicio lee `custom:commerce` del JWT. [QrPutTentCardHandler.java · 73-77](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L73-L77)
4. S3 firma una URL PUT con el bucket y los minutos configurados. [QrPutTentCardService.java · 43-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrPutTentCardService.java#L43-L54), [SignedUrlS3Dao.java · 41-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L41-L45)
5. El handler guarda una traza con estado `18` y devuelve la URL. [QrPutTentCardHandler.java · 79-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L79-L91)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al crear URL de carga de tarjeta
  A["Llega idtoken"] --> B{"¿Se descifra y se lee?"}
  B -->|No| C["HTTP 400"]
  B -->|Sí| D["Firma URL PUT en S3"]
  D --> E{"¿S3 firma?"}
  E -->|No| F["HTTP 412, código 04"]
  E -->|Sí| G["Guarda estado 18"]
  G --> H["HTTP 200 con URL"]
```

### Llamada a S3

- **Método y URL:** no hace HTTP explícito. El SDK de S3 firma una operación `PUT` con `aws.s3.bucket`, la clave `<custom:commerce>.pdf` y `qr.tent.card.expirationMinutes`. [QrPutTentCardService.java · 25-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrPutTentCardService.java#L25-L29), [SignedUrlS3Dao.java · 60-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L60-L76)
- **Qué lee de la respuesta:** la URL firmada convertida a texto. [SignedUrlS3Dao.java · 74-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L74-L76)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `PUT` y la cabecera | [QrTentCardController.java · 61-67](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/entry/points/controller/QrTentCardController.java#L61-L67) |
| Handler | Descifra el token, obtiene el comercio y guarda la traza | [QrPutTentCardHandler.java · 70-91](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrPutTentCardHandler.java#L70-L91) |
| Servicio | Solicita la URL firmada PUT | [QrPutTentCardService.java · 43-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrPutTentCardService.java#L43-L54) |
| Adaptador S3 | Firma la URL y agrega `.pdf` a la clave | [SignedUrlS3Dao.java · 41-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/dao/s3/SignedUrlS3Dao.java#L41-L76) |
