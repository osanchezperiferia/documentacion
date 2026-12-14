---
title: Descifrar con AES
summary: Descifra con la llave AES del servicio el texto que llega y lo devuelve en claro.
---
# Descifrar con AES

Descifra con la llave AES del servicio el texto que llega en `data` y lo devuelve en claro. Es el mismo descifrado que el servicio aplica a los tokens que entrega, por ejemplo los de [Iniciar sesión](../login/login.md). La ruta no pide cabeceras ni token: el controlador solo recibe el body.

`POST /v1/security-layer/aes-decrypt`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `data` | Texto | Sí | Texto cifrado con la llave AES del servicio, por ejemplo un token |

`TokenData` no tiene validaciones y el body no lleva `@Valid`. [TokenData.java · 7-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/TokenData.java#L7-L12), [AESController.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/AESController.java#L20-L23)

**Entrada · lo que recibe**

```json
{
  "data": "<token cifrado con AES>"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Devuelve el texto descifrado |
| 400 | — | Falta el body. Responde Micronaut |
| 400 | `"01"` | `data` no se descifra con AES |
| 500 | — | Otro error sin manejador. Texto plano |

[AESDecryptionLibrary.java · 35-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L35-L41)

### Ejemplos

**Salida · lo que responde** cuando descifra, el texto en claro:

```text
<token en claro>
```

**Salida · lo que responde** cuando no se descifra:

```json
{
  "statusCode": "01",
  "message": "<mensaje de la librería de cifrado>"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Descifrado de un texto con AES
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant E as Librería de cifrado
  C->>S: POST /aes-decrypt con data
  S->>E: Descifra data con AES
  E-->>S: Texto en claro
  S-->>C: HTTP 200 con el texto
```

**Paso a paso del diagrama**

1. El controlador recibe el body y llama al handler. [AESController.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/AESController.java#L20-L23)
2. El handler pide a la librería `dale-portal-lib-encryption-utilities` descifrar `data` con AES. [DecryptTokenHandler.java · 18-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/DecryptTokenHandler.java#L18-L20)
3. La librería devuelve el texto en claro; si falla, responde 400 `"01"`. [AESDecryptionLibrary.java · 35-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L35-L41)
4. Responde 200 con el texto. [AESController.java · 22-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/AESController.java#L22-L23)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al descifrar con AES
  A["Llega la petición"] --> B{"¿Trae body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿data se descifra?"}
  C -->|No| R01["HTTP 400, 01"]
  C -->|Sí| R200["HTTP 200 con el texto"]
```

### Descifrado con la librería

El descifrado lo hace `AESDecryptionService`, de la librería interna `dale-portal-lib-encryption-utilities`. La transformación declarada en `application.yml` es `AES/ECB/PKCS5PADDING`. [AESDecryptionLibrary.java · 35-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L35-L41), [application.yml · 51-53](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L51-L53)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `AESController` | Recibe `POST /aes-decrypt` | [AESController.java · 10-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/AESController.java#L10-L24) |
| `TokenData` | Body con `data` | [TokenData.java · 7-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/TokenData.java#L7-L12) |
| `DecryptTokenHandler` | Llama al descifrado AES | [DecryptTokenHandler.java · 18-20](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/DecryptTokenHandler.java#L18-L20) |
| `AESDecryptionLibrary` | Adaptador de la librería; traduce su error a 400 `"01"` | [AESDecryptionLibrary.java · 35-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cipher/AESDecryptionLibrary.java#L35-L41) |
