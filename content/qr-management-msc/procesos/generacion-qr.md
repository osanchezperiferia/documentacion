---
title: Generación de QR
summary: Cómo el servicio procesa un mensaje SQS, genera el QR, guarda sus avances y publica el resultado.
---
# Generación de QR

Este proceso genera un QR cuando llega un mensaje a la cola configurada. Guarda cada avance en DynamoDB, publica estados en AppSync y, si tiene el QR, deja una actualización en otra cola.

## Entrada

La cola es `aws.sqs.qr-generation-queue`, cuyo valor en `application.yml` es `dale-portal-sqs-generations-qr`. [application.yml · 34-36](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L34-L36)

| Campo | Tipo | Qué es |
|---|---|---|
| `documentType` | Texto | Tipo de documento del comercio o persona |
| `documentNumber` | Texto | Número de documento |
| `idCommerce` | Texto | Comercio para el que se genera el QR. También identifica las trazas |
| `ipAddress` | Texto | Va a la cabecera del servicio de generación |
| `idMachine` | Texto | Identificador enviado en la publicación de estado y en la cola de salida |
| `sub` | Texto | Identificador enviado en la publicación de estado y en la cola de salida |
| `idToken` | Texto | Token enviado al servicio de productos cuando también llega `accessToken` |
| `accessToken` | Texto | Token enviado al servicio de productos cuando también llega `idToken` |
| `bankId` | Texto | Banco para la cabecera de generación y para la traza de error |
| `userAgent` | Texto | Cliente para la cabecera de generación |
| `merchantId` | Texto | Identificador usado en la cabecera de generación y enviado a la cola de salida |

[QrGenerationMessage.java · 20-32](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/data/QrGenerationMessage.java#L20-L32)

El proceso no descifra campos del mensaje.

**Entrada · lo que recibe**

```json
{
  "documentType": "CC",
  "documentNumber": "1000000001",
  "idCommerce": "COM-001",
  "ipAddress": "0.0.0.0",
  "idMachine": "SES-001",
  "sub": "<sub del usuario>",
  "idToken": "<token de identidad>",
  "accessToken": "<token de acceso>",
  "bankId": "0097",
  "userAgent": "Cliente de prueba",
  "merchantId": "MERCH-001"
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Recorrido de un mensaje de generación QR
  autonumber
  participant Q as Cola de generación
  participant S as QR Management MSC
  participant D as DynamoDB
  participant R as Redis
  participant A as AppSync
  participant G as Servicio de generación QR
  participant P as Servicio de productos
  participant O as Cola de actualización
  Q->>S: Mensaje de generación
  S->>D: Escribe estado 08
  S->>R: Lee perfil del comercio
  S->>A: Publica estado 08
  S->>D: Escribe estado 09
  S->>A: Publica estado 09
  S->>G: POST de generación
  alt Error o respuesta sin QR
    S->>D: Escribe estado 11
    S->>A: Publica estado 11
  else QR generado
    S->>D: Escribe estado 10
    S->>A: Publica estado 10
    opt Llegan accessToken e idToken
      S->>P: PUT producto QR activo
    end
    S->>O: Envía QR y datos del comercio
    S->>D: Escribe estado 12 o 13
    S->>A: Publica estado 12 o 13
  end
```

**Paso a paso del diagrama**

1. El listener recibe el mensaje y ejecuta el handler. [QrGenerationListener.java · 45-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L45-L80)
2. El handler guarda la traza inicial `08`. [QrGenerationHandler.java · 137-147](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L137-L147)
3. Lee el perfil del comercio desde Redis. [QrGenerationHandler.java · 149-150](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L149-L150)
4. Publica `08`, después guarda y publica `09` antes de llamar al generador. [QrGenerationHandler.java · 152-168](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L152-L168), [QrGenerationHandler.java · 239-249](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L239-L249)
5. El cliente genera el QR. [QrGenerationHandler.java · 228-268](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L228-L268)
6. Si no hay QR, guarda y publica `11`. En carga `MASSIVE` también registra un evento de error. [QrGenerationHandler.java · 170-190](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L170-L190)
7. Si hay QR, guarda y publica `10`. [QrGenerationHandler.java · 192-200](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L192-L200)
8. Si llegan los dos tokens, actualiza el producto QR. [QrGenerationHandler.java · 202-214](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L202-L214)
9. Envía el QR a la cola de actualización. Si falla, guarda y publica `13`; si funciona, usa `12`. [QrGenerationHandler.java · 216-225](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L216-L225), [QrGenerationHandler.java · 314-346](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L314-L346)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones del proceso de generación QR
  A["Llega el mensaje"] --> B["Guarda y publica 08"]
  B --> C["Lee perfil y publica 09"]
  C --> D["Llama al generador QR"]
  D --> E{"¿Llegó QR?"}
  E -->|No| F["Guarda y publica 11"]
  E -->|Sí| G["Guarda y publica 10"]
  G --> H{"¿Llegan ambos tokens?"}
  H -->|Sí| I["Actualiza producto"]
  H -->|No| J["Envía actualización"]
  I --> J
  J --> K{"¿Se envió?"}
  K -->|Sí| L["Guarda y publica 12"]
  K -->|No| M["Guarda y publica 13"]
```

Si falla la llamada a AppSync, el error sale del método. El código no cubre cada publicación con un bloque independiente. [SubQrRegisterStatusConsumerHttp.java · 70-81](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L70-L81)

### Llamada al servicio de generación QR

- **Método y URL:** `POST` al valor de `qr.generation.api`. [GenerateQrParams.java · 9-21](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/GenerateQrParams.java#L9-L21), [AthQrGenerationConsumer.java · 91-97](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L91-L97)
- **Qué lee de la respuesta:** `QRCodeImage` si responde 201. En otro caso lee `StatusDesc`. [AthQrGenerationConsumer.java · 100-125](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/AthQrGenerationConsumer.java#L100-L125)

Las cabeceras y body son los mismos de [Generar QR](../api/generacion-qr/generar.md#llamada-al-servicio-de-generación-qr), salvo que toman los datos del mensaje.

### Llamada al servicio de productos

Solo ocurre si `accessToken` e `idToken` tienen texto.

- **Método y URL:** `PUT` al valor de `qr.product-registration.consumers.api`, sin ruta agregada. [ProductManagementRegisterProductConsumerHttp.java · 41-43](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L41-L43), [ProductManagementRegisterProductConsumerHttp.java · 96-115](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L96-L115)
- **Qué lee de la respuesta:** solo el código HTTP. Si no es 201 puede leer el cuerpo como texto, pero el handler no usa ese resultado. [ProductManagementRegisterProductConsumerHttp.java · 61-85](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/qr/ProductManagementRegisterProductConsumerHttp.java#L61-L85)

| Cabecera | Origen |
|---|---|
| `Authorization` | Mensaje: `Bearer ` más `accessToken` |
| `Application` | `qr.product-registration.consumers.application` |
| `idtoken` | Mensaje: `idToken` |
| `Content-Type` | Fijo: `application/json` |

**Estructura · lo que envía al servicio externo**

```json
{
  "data": {
    "product": "QR",
    "state": "Activo"
  }
}
```

[ProductManagementRequestHeadersFactory.java · 23-35](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/ProductManagementRequestHeadersFactory.java#L23-L35), [ProductManagementRequestBodyFactory.java · 16-22](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/ProductManagementRequestBodyFactory.java#L16-L22)

### Publicación en AppSync

Publica los estados `08`, `09`, `10`, `11`, `12` y `13` con la mutación `setQrActivationStatus`.

- **Método y URL:** `POST` al valor de `aws.appsync.subscription.host` más `aws.appsync.uri-graphql`. `application.yml` fija este último en `/graphql`. [QrSubMutationParamStore.java · 19-28](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/parameter/QrSubMutationParamStore.java#L19-L28), [application.yml · 37-38](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/resources/application.yml#L37-L38)
- **Qué lee de la respuesta:** nada. El adaptador cierra la respuesta sin leer su cuerpo. [SubQrRegisterStatusConsumerHttp.java · 63-68](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L63-L68)

| Cabecera | Origen |
|---|---|
| `x-api-key` | `aws.appsync.subscription.api-key` |

**Estructura · lo que envía al servicio externo**

```json
{
  "operationName": "setQrActivationStatus",
  "query": "mutation setQrActivationStatus($id: ID!, $sub: String!, $input: InputQrActivation!) {...}",
  "variables": {
    "id": "SES-001",
    "sub": "<sub del usuario>",
    "input": {
      "qrStatusActivation": "10",
      "errorDetailActQR": ""
    }
  }
}
```

[SubQrRegisterStatusConsumerHttp.java · 85-123](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/consumer/appsync/SubQrRegisterStatusConsumerHttp.java#L85-L123)

### Mensaje a la cola de actualización de comercio

Envía el QR al terminar la generación. La propiedad es `aws.sqs.qr-commerce-update-queue`; el repositorio no fija su valor.

| Campo | Tipo | Origen |
|---|---|---|
| `idCommerce` | Texto | Mensaje: `idCommerce` |
| `qrData` | Texto | Respuesta de generación: `QRCodeImage` |
| `idMachine` | Texto | Mensaje: `idMachine` |
| `sub` | Texto | Mensaje: `sub` |
| `merchantId` | Texto | Mensaje: `merchantId` |

**Estructura · lo que envía a la cola**

```json
{
  "idCommerce": "COM-001",
  "qrData": "<contenido del QR>",
  "idMachine": "SES-001",
  "sub": "<sub del usuario>",
  "merchantId": "MERCH-001"
}
```

[QrCommerceUpdateFactory.java · 27-30](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/factory/QrCommerceUpdateFactory.java#L27-L30), [QrCommerceUpdatePort.java · 20-23](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/port/queue/QrCommerceUpdatePort.java#L20-L23)

## Códigos de estado

| `status` | Qué significa | Evidencia |
|---|---|---|
| `08` | Inició la generación | [QrGenerationHandler.java · 139-147](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L139-L147) |
| `09` | Va a enviar la solicitud de generación | [QrGenerationHandler.java · 239-247](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L239-L247) |
| `10` | Recibió el QR | [QrGenerationHandler.java · 192-200](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L192-L200) |
| `11` | Falló la generación | [QrGenerationHandler.java · 170-190](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L170-L190) |
| `12` | Envió la actualización de comercio | [QrGenerationHandler.java · 322-335](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L322-L335) |
| `13` | Falló la actualización de comercio | [QrGenerationHandler.java · 336-345](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L336-L345) |

## Dónde se guarda el estado

Cada avance inserta una fila nueva en `dale-portal_generations_qr`. La fila lleva un UUID como `id`, el comercio, el estado, la fecha, la descripción y el banco. [QrTraceGenerationService.java · 31-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/QrTraceGenerationService.java#L31-L45)

| Elemento | Qué es | Evidencia |
|---|---|---|
| Tabla | `dale-portal_generations_qr` | [QrTraceGenerationDynamodbTable.java · 27-40](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L27-L40) |
| Clave primaria | `id` | [QrTraceGenerationDynamodbTable.java · 42-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L42-L45) |
| Índice | `generate-index`, por `idCommerce` y `updateDate` | [QrTraceGenerationDynamodbTable.java · 47-65](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/table/QrTraceGenerationDynamodbTable.java#L47-L65) |

El endpoint que consulta el último estado es [Consultar estado](../api/generacion-qr/consultar-estado.md).

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Listener | Recibe el mensaje SQS | [QrGenerationListener.java · 37-80](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/queue/QrGenerationListener.java#L37-L80) |
| Handler | Coordina estados, llamadas y mensaje de salida | [QrGenerationHandler.java · 51-367](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/application/handler/QrGenerationHandler.java#L51-L367) |
| Caché | Lee el perfil del comercio | [CommerceProfileCacheService.java · 36-45](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/domain/service/CommerceProfileCacheService.java#L36-L45) |
| Tabla | Guarda las trazas de estado | [QrTraceGenerationRepositoryDynamodb.java · 35-42](https://github.com/gou-payments/EPD-PORTAL-COMERCIO-QR-BACK-qr-management-msc/blob/15bfdbc53ebeac99732ba3df800b73ad76ebcd63/src/main/java/com/avaldigitallabs/commerceportal/ms/qr/msc/infraestructure/adapter/repository/dynamodb/QrTraceGenerationRepositoryDynamodb.java#L35-L42) |
