---
title: Suspender llave
summary: Consulta una llave para ejecutar la operación de suspensión configurada.
---
# Suspender llave

Suspende una llave mediante una llamada GET. El código usa la misma propiedad de URL que la consulta de identidad.

`PUT /v1/key/suspensionKey`

## Entrada

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `key`, `keyType` | Texto | No | Llave y tipo |
| `ipAddress`, `userAgent` | Texto | No | Cabeceras externas |

**Entrada · lo que recibe**

```json
{"key":"correo@ejemplo.com","keyType":"1","ipAddress":"0.0.0.0","userAgent":"Mozilla/5.0"}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | Resultado | Cuándo ocurre |
|---|---|---|
| 200 | `GeneralKeyResponse` | Termina llamada externa |
| 200 | `X-RqUID: ERROR` | Falla cliente |

### Ejemplos

**Salida · lo que responde**

```json
{"X-RqUID":"123"}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Suspensión de llave
  autonumber
  participant C as Cliente
  participant S as Key Management
  participant L as Servicio de llaves
  C->>S: PUT /suspensionKey
  S->>L: GET con cabeceras de llave
  L-->>S: GeneralKeyResponse
  S-->>C: Respuesta
```

**Paso a paso del diagrama**

1. El controlador entrega el body al handler. [KeyController.java · 70-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/entry/points/controller/KeyController.java#L70-L73)
2. El handler crea cabeceras de llave. [SuspensionKeyHandler.java · 17-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/application/handler/SuspensionKeyHandler.java#L17-L21)
3. El consumidor ejecuta GET con `key.identInquiry.configUrl`. [SuspensionKeyConsumerHttp.java · 17-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuspensionKeyConsumerHttp.java#L17-L30)

### Flujo

```mermaid
flowchart TD
  accTitle: Flujo de suspensión
  A["Recibe llave"] --> B["Arma cabeceras"] --> C["GET externo"] --> D["Devuelve respuesta"]
```

### Llamada al servicio de llaves

- **Método y URL:** `GET` a `key.identInquiry.configUrl`.
- **Cabeceras:** las cabeceras de llave.
- **Body:** no lleva.
- **Qué lee de la respuesta:** `GeneralKeyResponse`.

> **Por validar.** El código no explica si la URL de consulta de identidad es la URL correcta para suspensión.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Consumidor | Implementa la suspensión | [SuspensionKeyConsumerHttp.java · 15-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-key-management/blob/9d6dbba8e0ce72dc946ce180bb4722851e5aeef0/src/main/java/com/avaldigitallabs/commerceportal/ms/key/management/infraestructure/adapter/consumer/SuspensionKeyConsumerHttp.java#L15-L30) |