---
title: Consultar caché del usuario
summary: Devuelve la información del usuario guardada en la caché al iniciar la sesión, buscada con su token de identidad.
---
# Consultar caché del usuario

Devuelve, como texto JSON, la información del usuario que [Iniciar sesión](../login/login.md) guardó en la caché de Redis. La busca con el token de identidad cifrado, por medio de la librería interna `dale-portal-lib-redis-utilities`. Si no la encuentra, responde un cuerpo vacío.

`GET /v1/security-layer/session/user-from-cache`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | El token de identidad cifrado con AES, como lo entregó Iniciar sesión |

Es un `@Header` sin `@Nullable`: si falta, Micronaut responde HTTP 400. [UserController.java · 139](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L139)

No recibe body ni parámetros.

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Devuelve la información en JSON, o un cuerpo vacío si no la encuentra |
| 400 | — | Falta `idtoken`. Responde Micronaut |
| 500 | — | `idtoken` no se descifra, o su carga no es JSON. Responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del endpoint |
| 500 | — | La segunda parte del `idtoken` trae `-` o `_`, y la librería de Redis no puede decodificarla. Texto plano. Ver [Inconsistencias](../../configuracion/inconsistencias.md) |
| 500 | — | Otro error de la librería o de Redis. Texto plano |

Si la información no se puede convertir a JSON, también responde un cuerpo vacío. [UserFromCacheHandler.java · 33-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserFromCacheHandler.java#L33-L41), [UserCacheLibrary.java · 36-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L36-L44)

### Ejemplos

**Salida · lo que responde** cuando encuentra la información:

```json
{
  "commerceId": "COM-001",
  "userId": "cc1000000001",
  "firstName": "Ana",
  "lastName": "Prueba",
  "ipAddress": "10.0.0.1",
  "email": "ana.prueba@example.test",
  "document": "CC1000000001",
  "phoneNumber": "+573000000000",
  "creationDate": 1765400000000,
  "updateDate": 1765400000000,
  "kpub": "<llave pública del cliente>",
  "sessionId": "sesion-0001",
  "userAgent": "Mozilla/5.0",
  "gender": "F",
  "dateExpeditionIdentity": "01/08/2010",
  "dateBirth": "01/02/1990",
  "sub": "00000000-0000-0000-0000-000000000001"
}
```

Los campos son los que guarda Iniciar sesión. Ver [Información guardada en la caché](../login/login.md#información-guardada-en-la-caché). [UserCacheLibrary.java · 57-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L57-L78)

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de la información del usuario en la caché
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant L as Librería de Redis
  C->>S: GET /session/user-from-cache con idtoken
  S->>L: getUser con el idtoken cifrado
  L-->>S: Información del usuario, o vacío
  S->>S: Convierte la información a JSON
  S-->>C: HTTP 200 con el JSON, o vacío
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y llama al handler. [UserController.java · 139-140](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L139-L140)
2. El handler pide la información a `UserDataService`, de la librería de Redis, con el token cifrado. [UserFromCacheHandler.java · 33-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserFromCacheHandler.java#L33-L35), [UserCacheLibrary.java · 36-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L36-L40)
3. La librería devuelve la información. Si el token no se pudiera descifrar, la petición no llega aquí: el [filtro de sesión](../index.md#filtro-de-sesión) ya respondió HTTP 500. [UserCacheLibrary.java · 36-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L36-L44)
4. El handler convierte la información a JSON con Jackson. [UserFromCacheHandler.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserFromCacheHandler.java#L36-L38)
5. Responde 200 con el JSON, o vacío si no había información. [UserController.java · 139-143](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L139-L143)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar la caché
  A["Llega la petición"] --> B{"¿Trae idtoken?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿idtoken se descifra?"}
  C -->|No| R500F["HTTP 500 del filtro de sesión"]
  C -->|Sí| T{"¿La librería decodifica su segunda parte?"}
  T -->|No| R500T["HTTP 500, texto plano"]
  T -->|Sí| D{"¿Hay información?"}
  D -->|No| R200V["HTTP 200 vacío"]
  D -->|Sí| E{"¿Se convierte a JSON?"}
  E -->|No| R200V
  E -->|Sí| R200["HTTP 200 con el JSON"]
```

### Lectura de la caché

Ficha en el diccionario de datos: [Caché del usuario](../../arquitectura/datos.md#caché-del-usuario).

La lectura la hace la librería interna `dale-portal-lib-redis-utilities` con el token de identidad cifrado. El repositorio no muestra cómo la librería arma la clave de Redis a partir del token. [UserCacheLibrary.java · 22-44](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L22-L44)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `UserController.getUserFromCache` | Recibe `GET /session/user-from-cache` | [UserController.java · 136-143](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/UserController.java#L136-L143) |
| `UserFromCacheHandler` | Lee la información y la convierte a JSON | [UserFromCacheHandler.java · 33-41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UserFromCacheHandler.java#L33-L41) |
| `UserFromCacheService` | Llama a la caché con el token | [UserFromCacheService.java · 26-27](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UserFromCacheService.java#L26-L27) |
| `UserCacheLibrary` | Adaptador de la librería de Redis | [UserCacheLibrary.java · 22-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/cache/UserCacheLibrary.java#L22-L78) |
