---
title: Deshabilitar usuario
summary: Cómo deshabilita el servicio la cuenta de un usuario en Cognito al leer la cola de bloqueo de cuentas.
order: 3
---
# Deshabilitar usuario

Deshabilita en Cognito la cuenta de un usuario cuando llega un mensaje a la cola de bloqueo de cuentas. Un usuario deshabilitado no puede iniciar sesión. Usa el mismo handler que el endpoint [Deshabilitar usuario](../api/deshabilitar/deshabilitar.md). [DisableUserListener.java · 34-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L34-L38)

## Entrada

La cola es la de la propiedad `aws.sqs.lock-account-queue`, con la concurrencia de `aws.sqs.concurrency`. Las dos están comentadas en `application.yml`: salen de Parameter Store. [DisableUserListener.java · 34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L34), [application.yml · 46-47](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/resources/application.yml#L46-L47)

El listener recibe cada mensaje como un `UsernameData`. [DisableUserListener.java · 36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L36), [UsernameData.java · 16-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UsernameData.java#L16-L21)

| Campo | Tipo | Qué es |
|---|---|---|
| `username` | Texto | Nombre de usuario en Cognito, cifrado con RSA. Descifrado, no puede estar vacío |

**Entrada · lo que recibe**

```json
{
  "username": "<cc1000000001 cifrado con RSA>"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Deshabilitación de un usuario desde la cola
  autonumber
  participant Q as Cola de bloqueo
  participant S as Security Layer
  participant G as Cognito
  Q->>S: Mensaje con UsernameData
  S->>S: Descifra username con RSA y arma el modelo
  S->>G: adminDisableUser con el usuario
  G-->>S: Respuesta vacía, o error
```

**Paso a paso del diagrama**

1. El listener recibe el mensaje y llama al handler. [DisableUserListener.java · 34-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L34-L38)
2. El handler descifra `username` con RSA y arma el modelo, que lo exige. [DisableUserHandler.java · 52-54](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/DisableUserHandler.java#L52-L54), [UsernameModel.java · 21-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/model/UsernameModel.java#L21-L22)
3. Pide a Cognito deshabilitar al usuario. Ver [Llamada a Cognito](#llamada-a-cognito). [DisableUserService.java · 33-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/DisableUserService.java#L33-L36)
4. Cognito responde. Si el usuario no existe, el servicio lanza `DisableUserException` con el estado `"10"`. [DisableUserService.java · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/DisableUserService.java#L37-L38)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al deshabilitar un usuario desde la cola
  A["Llega el mensaje"] --> B{"¿username se descifra?"}
  B -->|No| X["Se detiene con el error"]
  B -->|Sí| C{"¿Está vacío?"}
  C -->|Sí| X
  C -->|No| D{"¿Cognito deshabilita al usuario?"}
  D -->|"No existe u otro error"| X
  D -->|Sí| Z["Termina: cuenta deshabilitada"]
```

El listener no captura errores: cualquier error del handler sale del método `receive`. [DisableUserListener.java · 36-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L36-L38)

### Llamada a Cognito

Usa el SDK de AWS. Llama a `adminDisableUser` con el `userPoolId` de `aws.cognito.user-pool-id` y el usuario descifrado. No lee nada de la respuesta. [DisableUserCognitoRepository.java · 46-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/DisableUserCognitoRepository.java#L46-L52)

## Dónde se guarda el estado

No hay tabla de progreso. El estado de la cuenta lo guarda Cognito; el servicio no lo copia en la tabla de acceso.

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| `DisableUserListener` | Lee la cola de bloqueo de cuentas | [DisableUserListener.java · 27-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/queue/DisableUserListener.java#L27-L43) |
| `UsernameData` | Mensaje de la cola | [UsernameData.java · 16-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/data/UsernameData.java#L16-L21) |
| `DisableUserHandler` | Descifra el usuario y llama al servicio | [DisableUserHandler.java · 52-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/application/handler/DisableUserHandler.java#L52-L56) |
| `DisableUserService` | Llama al repositorio y traduce el usuario no encontrado | [DisableUserService.java · 33-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/domain/service/DisableUserService.java#L33-L39) |
| `DisableUserCognitoRepository` | Llama a `adminDisableUser` | [DisableUserCognitoRepository.java · 46-52](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-security-layer/blob/5059b968a1abbd79f957bd60e2303dedd814ea2f/src/main/java/com/avaldigitallabs/commerceportal/ms/security/layer/infraestructure/adapter/repository/cognito/DisableUserCognitoRepository.java#L46-L52) |
