---
title: Cambio de contraseña por cola
summary: Cómo cambia el servicio la contraseña de un usuario en SDS al leer la cola de cambio de contraseña.
---
# Cambio de contraseña por cola

Hace lo mismo que el endpoint [Cambiar contraseña](../api/contrasena/cambiar.md), pero a partir de un mensaje de la cola de cambio de contraseña. Pide a SDS que reemplace la contraseña actual del usuario por la nueva. No responde a nadie y no guarda nada. [ChangePassSDSListener.java · 38-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L38-L42)

## Entrada

La cola es la de la propiedad `aws.sqs.change-pass-sds-queue`. Ni `application.yml` ni el código le dan un valor: sale de Parameter Store. [ChangePassSDSListener.java · 38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L38), [application.yml · 41-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L41-L46)

El listener recibe cada mensaje como un `UserPasswordSDSData`, la misma clase del body de Cambiar contraseña. [ChangePassSDSListener.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L40), [UserPasswordSDSData.java · 24-33](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/data/UserPasswordSDSData.java#L24-L33)

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `typeDocument` | Texto | Sí | Tipo de documento del usuario. Va a SDS en mayúsculas en la cabecera `X-GovIssueIdentType`. Si llega nulo, el proceso falla. [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73) |
| `numberDocument` | Texto | Sí | Número de documento. Va a SDS en la cabecera `X-IdentSerialNum` y entra en el cifrado. Si llega nulo, el proceso falla. [RequestHeadersFactory.java · 74](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L74) |
| `pass` | Texto | Sí | Contraseña actual, cifrada con RSA. Si llega nula o vacía, se envía sin `Secret`. [UserChangePassSDSHandler.java · 29-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L29-L32) |
| `newPass` | Texto | Sí | Contraseña nueva, cifrada con RSA. Si llega nula o vacía, se envía sin `Secret`. [UserChangePassSDSHandler.java · 34-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L34-L37) |
| `userAgent` | Texto | Sí | Navegador o cliente del usuario. Entra en el cifrado y va a SDS como `Device.Serial`. [BodySDSRequestFactory.java · 84-87](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L84-L87) |
| `ipAddress` | Texto | Sí | Dirección IP del usuario. Va a SDS en la cabecera `X-IPAddr`. Si llega nula, el proceso falla. [RequestHeadersFactory.java · 75](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L75) |
| `sessionId` | Texto | Sí | Identificador de la sesión. Va a SDS en la cabecera `X-SessKey`. Si llega nulo, el proceso falla. [RequestHeadersFactory.java · 31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L31) |

El servicio no valida el contenido de ningún campo. Que falle el proceso quiere decir que no se llama a SDS y el error sale del listener (ver [Qué pasa si falla un mensaje](index.md#qué-pasa-si-falla-un-mensaje)).

**Entrada · lo que recibe**

```json
{
  "typeDocument": "CC",
  "numberDocument": "1000000001",
  "pass": "<contraseña actual cifrada con RSA, en Base64>",
  "newPass": "<contraseña nueva cifrada con RSA, en Base64>",
  "userAgent": "Mozilla/5.0",
  "ipAddress": "0.0.0.0",
  "sessionId": "e4eaaaf2-0000-4000-8000-000000000001"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de un mensaje de la cola de cambio de contraseña
  accDescr: Del listener a SDS, pasando por el cifrado de las dos contraseñas y el token
  autonumber
  participant Q as Cola de cambio de contraseña
  participant L as Listener
  participant H as Handler
  participant T as Librería del token
  participant S as Servicio de dominio
  participant SDS as SDS
  Q->>L: Mensaje con las dos contraseñas
  L->>H: UserPasswordSDSData
  H->>H: Cifra la contraseña actual y la nueva
  H->>T: Pide el token
  T-->>H: Token
  H->>S: Cabeceras y body
  S->>SDS: POST cambio de contraseña
  SDS-->>S: Respuesta
  S-->>L: SdsProcessResult, que se descarta
```

**Paso a paso del diagrama**

1. Un mensaje de la cola de cambio de contraseña inicia el proceso. [ChangePassSDSListener.java · 38-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L38-L40)
2. El listener pasa el mensaje al mismo handler que usa el endpoint. [ChangePassSDSListener.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L41)
3. El handler toma la fecha de compensación y cifra las dos contraseñas. Si un descifrado o un cifrado falla, el proceso termina con el error `"01"`. [UserChangePassSDSHandler.java · 26-37](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L26-L37), [ATHAESEncryptionLibrary.java · 32-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/cipher/ATHAESEncryptionLibrary.java#L32-L45)
4. Al armar las cabeceras, pide el token a la librería. [RequestHeadersFactory.java · 55-56](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L56)
5. La librería devuelve el token. Si falla, el proceso termina con el error `"01"`. Ficha en el diccionario de datos: [Tabla de datos volátiles](../arquitectura/datos.md#tabla-de-datos-volátiles). [TokenManagerUtil.java · 30-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/utils/TokenManagerUtil.java#L30-L38)
6. El handler arma las cabeceras y el body, y llama al servicio de dominio. Si `typeDocument` llega nulo, el proceso falla aquí. [UserChangePassSDSHandler.java · 39-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L39-L42), [RequestHeadersFactory.java · 73](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L73)
7. El servicio de dominio hace el `POST` de cambio de contraseña. Si otra cabecera es nula, el proceso falla aquí. [UserChangePassSDSService.java · 28-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserChangePassSDSService.java#L28-L29), [UserPasswordSDSConsumerHttp.java · 40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserPasswordSDSConsumerHttp.java#L40)
8. SDS responde. Si no hay una respuesta que se pueda leer, el proceso termina con el error `"05"`. [SdsHttpClientExecutor.java · 37-61](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L37-L61), [UserPasswordSDSConsumerHttp.java · 48-50](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserPasswordSDSConsumerHttp.java#L48-L50)
9. El servicio de dominio evalúa la respuesta, igual que para el endpoint, y el listener descarta el resultado. [UserChangePassSDSService.java · 30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserChangePassSDSService.java#L30), [ChangePassSDSListener.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L41)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al procesar un mensaje de cambio de contraseña
  A["Llega el mensaje"] --> B{"¿Las contraseñas que llegaron se descifraron y se cifraron para SDS?"}
  B -->|No| E1["Termina con error, sin llamar a SDS"]
  B -->|Sí| C{"¿Se obtuvo el token?"}
  C -->|No| E2["Termina con error 01"]
  C -->|Sí| D{"¿typeDocument, numberDocument, ipAddress y sessionId tienen valor?"}
  D -->|No| E3["Termina con error, sin llamar a SDS"]
  D -->|Sí| F["Llama a SDS"]
  F --> G{"¿Hay una respuesta que se pueda leer?"}
  G -->|No| E4["Termina con error 05"]
  G -->|Sí| R1["Resultado UPDATE, éxito o fallo, se descarta"]
```

### Llamada a SDS, cambio de contraseña

- **Método y URL:** `POST` al valor de `domain.consumers.host` seguido del de `domain.resource.uri.password-user`, pegados como texto, sin parámetros. [UserSDSParameterStore.java · 29-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/parameter/UserSDSParameterStore.java#L29-L34), [UserPasswordSDSConsumerHttp.java · 36-39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserPasswordSDSConsumerHttp.java#L36-L39)
- **Tiempo de espera:** el mismo de todas las llamadas a SDS (ver [Autenticar usuario](../api/autenticacion/autenticar.md#llamada-a-sds-autenticación)). [IntegrationTimeoutProperties.java · 20-46](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/configuration/provider/sds/IntegrationTimeoutProperties.java#L20-L46)
- **Qué lee de la respuesta:** `MsgRsHdr`, y de él `Status.StatusCode` y `Status.StatusDesc`. [SdsResponseEvaluator.java · 24-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/SdsResponseEvaluator.java#L24-L38)

Lo que recibe SDS:

| Cabecera | Origen |
|---|---|
| `X-IBM-Client-Id` | Configuración: `sds.ath.client-id` |
| `Authorization` | Generado: `<tipo> <token>` de la librería del token |
| `X-RqUID` | Generado: UUID nuevo |
| `X-Channel` | Fijo: `GOU` |
| `X-CompanyId` | Fijo: `0097` |
| `X-NextDt` | Generado: fecha de compensación, `yyyy-MM-dd'T'HH:mm:ss.SSS'Z'` con la hora local del servidor |
| `X-Language` | Fijo: `es_CO` |
| `X-Version` | Configuración: `sds.version` |
| `X-Name` | Fijo: `GOU` |
| `Content-Type` | Fijo: `application/json` |
| `X-GovIssueIdentType` | Mensaje: `typeDocument`, en mayúsculas |
| `X-IdentSerialNum` | Mensaje: `numberDocument` |
| `X-IPAddr` | Mensaje: `ipAddress` |
| `X-SessKey` | Mensaje: `sessionId` |

[RequestHeadersFactory.java · 27-34](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L27-L34), [RequestHeadersFactory.java · 55-76](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/RequestHeadersFactory.java#L55-L76), [CommonConstant.java · 51-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/model/constants/CommonConstant.java#L51-L68)

**Estructura · lo que envía al servicio externo**

```json
{
  "Device": {
    "Serial": "Mozilla/5.0"
  },
  "SecretList": [
    {
      "SecretId": "password",
      "Secret": "<contraseña actual cifrada para SDS>"
    },
    {
      "SecretId": "password",
      "Secret": "<contraseña nueva cifrada para SDS>"
    }
  ]
}
```

`SecretList` es una lista: primero la contraseña actual y después la nueva, las dos con `SecretId` `password`. Los campos sin valor no se envían. [BodySDSRequestFactory.java · 72-89](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/factory/BodySDSRequestFactory.java#L72-L89), [ChangePassSDSRequest.java · 22-29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/request/sds/ChangePassSDSRequest.java#L22-L29)

Deja en el log el mensaje recibido, con las dos contraseñas cifradas con RSA, por `@InboundTrace`. También deja las cabeceras con el token, el body que envía y la respuesta de SDS. [ChangePassSDSListener.java · 39](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L39), [UserPasswordSDSConsumerHttp.java · 43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserPasswordSDSConsumerHttp.java#L43), [SdsHttpClientExecutor.java · 41](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/SdsHttpClientExecutor.java#L41)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Listener | Lee la cola de `aws.sqs.change-pass-sds-queue`, con la concurrencia de `aws.sqs.concurrency`, y pasa el mensaje al handler | [ChangePassSDSListener.java · 27-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L27-L42) |
| Handler | El mismo del endpoint: cifra las dos contraseñas, arma cabeceras y body y llama al servicio de dominio | [UserChangePassSDSHandler.java · 25-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/application/handler/UserChangePassSDSHandler.java#L25-L43) |
| Servicio de dominio | Llama a SDS y evalúa la respuesta | [UserChangePassSDSService.java · 27-31](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/domain/service/UserChangePassSDSService.java#L27-L31) |
| Cliente externo | Hace la llamada de cambio de contraseña | [UserPasswordSDSConsumerHttp.java · 32-51](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/consumer/sds/UserPasswordSDSConsumerHttp.java#L32-L51) |
| Activación | El listener solo existe si `micronaut.jms.sqs.enabled` está definida | [ChangePassSDSListener.java · 29](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/java/com/avaldigitallabs/commerceportal/ms/sds/management/infraestructure/adapter/queue/ChangePassSDSListener.java#L29), [application.yml · 10-12](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-sds-management/blob/cb84c3b109f35547346a70a84a078d1be21e03d5/src/main/resources/application.yml#L10-L12) |
