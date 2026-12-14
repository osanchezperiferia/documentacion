---
title: Guardar términos
summary: Guarda la aceptación de términos si aún no existe para el documento recibido.
---
# Guardar términos

Guarda la aceptación de términos una sola vez por usuario cifrado. Si ya existe una fila para el hash, no escribe otra.

`POST /v1/key/terms/save`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `documentNumber` | Sí | Número usado para formar hash |
| `documentType` | Sí | Tipo usado para formar hash |

## Salida

### Respuestas

| HTTP | Resultado | Cuándo ocurre |
|---|---|---|
| 200 | Sin cuerpo | Se encontró o guardó la aceptación |
| 400 | — | Falta una cabecera |

### Ejemplos

No devuelve body.

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Guardado de términos
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant D as Tabla de términos
  C->>S: POST con documento
  S->>S: Calcula SHA-256
  S->>D: Busca por username
  alt No existe
    S->>D: Guarda fila
  end
  S-->>C: HTTP 200
```

**Paso a paso del diagrama**

1. El controlador recibe las cabeceras. [TermsController.java · 20-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TermsController.java#L20-L25)
2. El handler crea hash desde tipo y número. [TermsKeyHandler.java · 25-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L25-L37)
3. El repositorio busca el índice y escribe solo si no existe. [SaveTermsDynamoRepository.java · 32-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L32-L65)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de guardado de términos
  A["Recibe documento"] --> B["Calcula hash"] --> C{"¿Existe?"}
  C -->|Sí| D["No escribe"]
  C -->|No| E["Guarda aceptación"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Cifrado | Ejecuta SHA-256 mediante librería interna | [SHA256EncryptionLibrary.java · 12-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/cipher/SHA256EncryptionLibrary.java#L12-L25) |
| Repositorio | Busca y guarda términos | [SaveTermsDynamoRepository.java · 17-69](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L17-L69) |