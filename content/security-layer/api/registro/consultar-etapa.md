---
title: Consultar etapa del registro
summary: Devuelve la etapa del registro guardada para el usuario dueño del token de identidad.
---
# Consultar etapa del registro

Devuelve la etapa del registro en que va un usuario, la que guardó [Actualizar etapa del registro](actualizar-etapa.md). Identifica al usuario con su token de identidad, comprueba en Cognito que exista y lee el campo `regStage` de su fila en la tabla de acceso.

`GET /v1/security-layer/signup/stage`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | El token de identidad cifrado con AES, como lo entregó [Iniciar sesión](../login/login.md) |

Es un `@Header` sin `@Nullable`: si falta, Micronaut responde HTTP 400. [SignupController.java · 164](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L164)

No recibe body ni parámetros.

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | Devuelve la etapa. Si el usuario no tiene fila o no tiene etapa, `stage` va en `null` |
| 400 | — | Falta `idtoken`. Responde Micronaut |
| 400 | `"06"` | El token se descifró, pero no se puede leer como JWT. `message`: `INVALID TOKEN` |
| 412 | `"10"` | Cognito no tiene un usuario con el `cognito:username` del token. `message`: `USER NOT FOUND` |
| 500 | — | `idtoken` no se descifra, o su carga no es JSON. Responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del endpoint |
| 500 | — | Otro error de DynamoDB o Cognito. Texto plano |

`StageDto` incluye siempre `stage`, aunque sea `null`. [StageDto.java · 19-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dto/StageDto.java#L19-L21)

### Ejemplos

**Salida · lo que responde** cuando hay etapa guardada:

```json
{
  "stage": "2"
}
```

**Salida · lo que responde** cuando no hay etapa:

```json
{
  "stage": null
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Consulta de la etapa del registro
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant L as Tabla de acceso
  C->>S: GET /signup/stage con idtoken
  S->>S: Descifra idtoken con AES y lee cognito:username
  S->>G: listUsers filtrando por username
  G-->>S: Lista de usuarios
  S->>L: Busca la fila del usuario por username-index
  L-->>S: Fila del usuario, o vacía
  S-->>C: HTTP 200 con la etapa
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y llama al handler. [SignupController.java · 164-165](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L164-L165)
2. El handler descifra el token con AES y lee `cognito:username`, sin verificar la firma del token. Si no se pudiera descifrar, la petición no llega aquí: el [filtro de sesión](../index.md#filtro-de-sesión) ya respondió HTTP 500. [StageHandler.java · 69-73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/StageHandler.java#L69-L73), [TokenService.java · 28-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/TokenService.java#L28-L42)
3. Busca en Cognito un usuario con ese nombre. [StageHandler.java · 82-84](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/StageHandler.java#L82-L84), [UserValidateExistsDaoCognito.java · 44-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L44-L52)
4. Si la lista llega vacía, responde 412 `"10"`. [StageHandler.java · 85-86](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/StageHandler.java#L85-L86)
5. Busca la fila del usuario en la tabla de acceso, con su nombre en SHA-256. [StageHandler.java · 77-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/StageHandler.java#L77-L78)
6. La tabla devuelve la fila; si no hay, el DAO devuelve una fila vacía. [LoginStoreDaoDynamodb.java · 62-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/LoginStoreDaoDynamodb.java#L62-L78)
7. Responde 200 con el valor de `regStage`. [StageHandler.java · 79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/StageHandler.java#L79)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al consultar la etapa
  A["Llega la petición"] --> B{"¿Trae idtoken?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿idtoken se descifra?"}
  C -->|No| R500F["HTTP 500 del filtro de sesión"]
  C -->|Sí| D{"¿Se lee como JWT?"}
  D -->|No| R06["HTTP 400, 06"]
  D -->|Sí| E{"¿Cognito tiene el usuario?"}
  E -->|No| R10["HTTP 412, 10"]
  E -->|Sí| F{"¿Tiene fila con etapa?"}
  F -->|Sí| R200["HTTP 200 con la etapa"]
  F -->|No| R200N["HTTP 200 con stage en null"]
```

### Llamada a Cognito

Usa el SDK de AWS. Llama a `listUsers` con el `userPoolId` de `aws.cognito.user-pool-id` y el filtro `username = "<usuario>"`. Solo revisa si la lista trae algún usuario. [UserValidateExistsDaoCognito.java · 44-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L44-L52)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `SignupController.getStage` | Recibe `GET /signup/stage` | [SignupController.java · 154-166](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L154-L166) |
| `StageHandler` | Lee el usuario del token, lo valida y lee la etapa | [StageHandler.java · 69-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/StageHandler.java#L69-L87) |
| `StageDto` | Respuesta con `stage` | [StageDto.java · 16-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dto/StageDto.java#L16-L21) |
| Tabla `dale-portal_logins` | Tabla de acceso, campo `regStage`. Ver [Datos](../../arquitectura/datos.md) | [LoginStoreDynamodbTable.java · 24-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/LoginStoreDynamodbTable.java#L24-L33) |
