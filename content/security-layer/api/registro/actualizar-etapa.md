---
title: Actualizar etapa del registro
summary: Guarda en la tabla de acceso la etapa del registro en que va el usuario dueño del token de identidad.
---
# Actualizar etapa del registro

Guarda la etapa del registro en que va un usuario. Identifica al usuario con su token de identidad, comprueba en Cognito que exista y escribe la etapa en el campo `regStage` de su fila en la tabla de acceso. El servicio no interpreta el valor: guarda el texto que llega. No devuelve cuerpo.

`PUT /v1/security-layer/signup/stage`

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `idtoken` | Texto | Sí | El token de identidad cifrado con AES, como lo entregó [Iniciar sesión](../login/login.md) |

Es un `@Header` sin `@Nullable`: si falta, Micronaut responde HTTP 400. [SignupController.java · 148-149](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L148-L149)

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `stage` | Texto | Sí | La etapa del registro que se guarda |
| `username` | Texto | No | Se ignora: el handler lo reemplaza por el usuario del token |

`StageData` no tiene validaciones; el modelo de la etapa exige `stage` con 400 `"03"`. [StageData.java · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/StageData.java#L22-L24), [StageModel.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/StageModel.java#L24-L25)

**Entrada · lo que recibe**

```json
{
  "stage": "2"
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api).

### Respuestas

| HTTP | `statusCode` | Cuándo ocurre |
|---|---|---|
| 200 | — | La etapa se guardó. Sin cuerpo |
| 400 | — | Falta `idtoken` o el body. Responde Micronaut |
| 400 | `"06"` | El token se descifró, pero no se puede leer como JWT. `message`: `INVALID TOKEN` |
| 400 | `"03"` | Falta `stage`. `message`: `The stage must be entered` |
| 412 | `"10"` | Cognito no tiene un usuario con el `cognito:username` del token. `message`: `USER NOT FOUND` |
| 500 | — | `idtoken` no se descifra, o su carga no es JSON. Responde el [filtro de sesión](../index.md#filtro-de-sesión), antes del endpoint |
| 500 | — | El usuario no tiene fila en la tabla de acceso, u otro error de DynamoDB o Cognito. Texto plano |

Si no hay fila, el servicio intenta guardar una fila sin `id` y DynamoDB la rechaza. [LoginStoreDaoDynamodb.java · 62-78](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/dynamodb/LoginStoreDaoDynamodb.java#L62-L78), [UpdateStageService.java · 46-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UpdateStageService.java#L46-L54)

### Ejemplos

**Salida · lo que responde** cuando la etapa se guarda: HTTP 200 sin cuerpo.

**Salida · lo que responde** cuando el usuario no existe:

```json
{
  "statusCode": "10",
  "message": "USER NOT FOUND"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Actualización de la etapa del registro
  autonumber
  participant C as Cliente
  participant S as Security Layer
  participant G as Cognito
  participant L as Tabla de acceso
  C->>S: PUT /signup/stage con idtoken y body
  S->>S: Descifra idtoken con AES y lee cognito:username
  S->>G: listUsers filtrando por username
  G-->>S: Lista de usuarios
  S->>L: Busca la fila del usuario por username-index
  S->>L: Guarda la fila con la etapa en regStage
  S-->>C: HTTP 200 sin cuerpo
```

**Paso a paso del diagrama**

1. El controlador recibe la cabecera y el body, y llama al handler. [SignupController.java · 148-151](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L148-L151)
2. El handler descifra el token con AES y lee el atributo `cognito:username`, sin verificar la firma del token. Si no se pudiera descifrar, la petición no llega aquí: el [filtro de sesión](../index.md#filtro-de-sesión) ya respondió HTTP 500. [UpdateStageHandler.java · 67-70](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateStageHandler.java#L67-L70), [TokenService.java · 28-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/TokenService.java#L28-L42)
3. Busca en Cognito un usuario con ese nombre. [UpdateStageHandler.java · 77-79](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateStageHandler.java#L77-L79), [UserValidateExistsDaoCognito.java · 44-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L44-L52)
4. Si la lista llega vacía, responde 412 `"10"`. [UpdateStageHandler.java · 81-82](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateStageHandler.java#L81-L82)
5. Pone el usuario del token en los datos, arma el modelo y busca la fila del usuario, con su nombre en SHA-256. [UpdateStageHandler.java · 73-74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateStageHandler.java#L73-L74), [UpdateStageService.java · 46-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UpdateStageService.java#L46-L50)
6. Guarda la fila con la etapa en `regStage`. [UpdateStageService.java · 52-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UpdateStageService.java#L52-L54)
7. Responde 200 sin cuerpo. [SignupController.java · 148-152](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L148-L152)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al actualizar la etapa
  A["Llega la petición"] --> B{"¿Trae idtoken y body?"}
  B -->|No| R400["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿idtoken se descifra?"}
  C -->|No| R500F["HTTP 500 del filtro de sesión"]
  C -->|Sí| D{"¿Se lee como JWT?"}
  D -->|No| R06["HTTP 400, 06"]
  D -->|Sí| E{"¿Cognito tiene el usuario?"}
  E -->|No| R10["HTTP 412, 10"]
  E -->|Sí| F{"¿Llega stage?"}
  F -->|No| R03["HTTP 400, 03"]
  F -->|Sí| G{"¿Tiene fila en la tabla de acceso?"}
  G -->|No| R500["HTTP 500, texto plano"]
  G -->|Sí| R200["HTTP 200"]
```

### Llamada a Cognito

Usa el SDK de AWS. Llama a `listUsers` con el `userPoolId` de `aws.cognito.user-pool-id` y el filtro `username = "<usuario>"`. Solo revisa si la lista trae algún usuario. [UserValidateExistsDaoCognito.java · 44-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/dao/cognito/UserValidateExistsDaoCognito.java#L44-L52)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `SignupController.updateStage` | Recibe `PUT /signup/stage` | [SignupController.java · 139-152](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/entry/points/controller/SignupController.java#L139-L152) |
| `StageData` | Body de la petición | [StageData.java · 22-24](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/StageData.java#L22-L24) |
| `UpdateStageHandler` | Lee el usuario del token, lo valida y guarda la etapa | [UpdateStageHandler.java · 67-83](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/UpdateStageHandler.java#L67-L83) |
| `StageModel` | Exige `stage` | [StageModel.java · 24-25](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/StageModel.java#L24-L25) |
| `UpdateStageService` | Escribe `regStage` en la fila del usuario | [UpdateStageService.java · 46-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/UpdateStageService.java#L46-L54) |
| Tabla `dale-portal_logins` | Tabla de acceso, campo `regStage`. Ver [Datos](../../arquitectura/datos.md) | [LoginStoreDynamodbTable.java · 24-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/table/LoginStoreDynamodbTable.java#L24-L33) |
