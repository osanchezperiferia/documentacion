---
title: Consultar términos
summary: Consulta si existe una aceptación de términos para el documento recibido.
---
# Consultar términos

Consulta la aceptación de términos usando el hash SHA-256 del tipo y número de documento.

`GET /v1/key/terms`

## Entrada

### Cabeceras

| Cabecera | Obligatoria | Qué es |
|---|---|---|
| `documentNumber` | Sí | Número para formar hash |
| `documentType` | Sí | Tipo para formar hash |

## Salida

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 200 | 200 | Encuentra términos |
| 200 | 404 | No encuentra términos |

### Ejemplos

**Salida · lo que responde**

```json
{"code":200,"message":"The user already has the key terms saved."}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de términos
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant D as Tabla de términos
  C->>S: GET con documento
  S->>S: Calcula SHA-256
  S->>D: Query por username
  D-->>S: Fila o vacío
  S-->>C: Código 200 o 404 en body
```

**Paso a paso del diagrama**

1. El controlador entrega las cabeceras. [TermsController.java · 27-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/TermsController.java#L27-L32)
2. El handler calcula hash y busca la fila. [TermsKeyHandler.java · 41-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L41-L60)
3. El repositorio consulta `username-index`. [SaveTermsDynamoRepository.java · 50-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/repository/SaveTermsDynamoRepository.java#L50-L65)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de consulta de términos
  A["Recibe documento"] --> B["Calcula hash"] --> C{"¿Existe fila?"}
  C -->|Sí| D["Body con code 200"]
  C -->|No| E["Body con code 404"]
```

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Handler | Busca aceptación y arma respuesta | [TermsKeyHandler.java · 20-60](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/TermsKeyHandler.java#L20-L60) |