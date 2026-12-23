---
title: Notificar vinculación
summary: Recibe la vinculación de un comercio, lo busca por el documento de su dueño y publica los datos en el tema SNS de vinculaciones.
---
# Notificar vinculación

Recibe el aviso de que un comercio quedó vinculado, busca el comercio por el documento de su dueño y publica un mensaje con los datos de la vinculación. No guarda nada: su único resultado es ese mensaje.

`POST /v1/bonding`

La descripción del endpoint en el código promete más de lo que hace: dice que actualiza el comercio y que lo creará. Ver [Inconsistencias](../../configuracion/inconsistencias.md).

## Entrada

### Cabeceras

| Cabecera | Tipo | Obligatorio | Qué es | Ejemplo |
|---|---|---|---|---|
| `Content-Type` | Texto | Sí | Tipo del body. Sin ella, Micronaut responde HTTP 400; con un tipo que no sea `application/json`, HTTP 415. Ver [Cómo responde la API](../index.md#cómo-responde-la-api) | `application/json` |
| `X-RqUID` | Texto | Sí | Identificador de la petición. Si falta, está vacía o solo tiene espacios, responde HTTP 400. [BondingNotification.java · 19](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/bonding/BondingNotification.java#L19), [BondingNotification.java · 35-37](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/bonding/BondingNotification.java#L35-L37) | `REQ-001` |

No lleva parámetros de ruta ni de consulta.

### Body

| Campo | Tipo | Obligatorio | Qué es |
|---|---|---|---|
| `connectionKey` | Texto | No | Llave de conexión de la vinculación. El servicio no la interpreta: la copia al mensaje |
| `commerceOwner` | Objeto | Sí | Dueño del comercio |
| `commerceOwner.documentType` | Texto | Sí | Tipo de documento. Solo acepta `CC` |
| `commerceOwner.documentNumber` | Texto | Sí | Número de documento, de máximo 10 caracteres. Con él se busca el comercio |
| `commerceOwner.name` | Texto | No | Nombre, de máximo 40 caracteres. Se valida, pero no se usa |
| `commerceOwner.lastName` | Texto | No | Apellido, de máximo 40 caracteres. Se valida, pero no se usa |
| `commerceOwner.mobilePhone` | Texto | No | Celular, de máximo 10 caracteres. Se valida, pero no se usa |
| `commerceOwner.email` | Texto | No | Correo, de máximo 100 caracteres. Se valida su largo, no su formato, y no se usa |
| `bonding` | Objeto | Sí | Datos de la vinculación |
| `bonding.productBonding` | Lista de textos | Sí | Productos vinculados: `LINK` o `PASARELA`. Al menos uno |
| `bonding.bondingEntity` | Entero | Sí | Entidad de la vinculación, de 1 a 5. El código solo comprueba el rango: no dice qué entidad es cada número |
| `bonding.agreementId` | Texto | Sí | Identificador del convenio. No puede estar vacío |
| `bonding.paymentTypes` | Lista de textos | Sí | Medios de pago: `PSE`, `CREDIT_CARD` o `AVAL`. Al menos uno |
| `contactInformation` | Objeto | No | Contacto, con los mismos campos de `commerceOwner`. Se acepta, pero no se valida ni se usa |
| `commerce` | Objeto | No | Datos del comercio: `name`, `documentType`, `documentNumber`, `nitVerificationCode` (entero) y `economicActivity`. Se acepta, pero no se valida ni se usa |

[BondingNotificationRequest.java · 23-39](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/BondingNotificationRequest.java#L23-L39), [PersonRequest.java · 29-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/PersonRequest.java#L29-L49), [BondingRequest.java · 33-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/BondingRequest.java#L33-L49), [CommerceRequest.java · 25-33](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/CommerceRequest.java#L25-L33), [ProductTypeEnum.java · 15-17](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/enums/ProductTypeEnum.java#L15-L17), [PaymentTypeEnum.java · 15-18](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/enums/PaymentTypeEnum.java#L15-L18)

Los campos que no están en la tabla se ignoran. [BondingNotificationRequest.java · 23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/BondingNotificationRequest.java#L23)

**Entrada · lo que recibe**

```
POST /v1/bonding
Content-Type: application/json
X-RqUID: REQ-001

{
  "connectionKey": "LLAVE-DE-PRUEBA",
  "commerceOwner": {
    "documentType": "CC",
    "documentNumber": "1000000001",
    "name": "Ana",
    "lastName": "Prueba",
    "mobilePhone": "3000000000",
    "email": "ana@ejemplo.com"
  },
  "bonding": {
    "productBonding": ["LINK"],
    "bondingEntity": 1,
    "agreementId": "CONV-001",
    "paymentTypes": ["PSE", "CREDIT_CARD"]
  }
}
```

## Salida

Sigue las reglas de [Cómo responde la API](../index.md#cómo-responde-la-api). Cuando todo sale bien responde HTTP 201 **sin cuerpo**. Ese 201 dice que se encontró el comercio y se intentó publicar el mensaje, no que se publicó.

### Respuestas

| HTTP | `code` | Cuándo ocurre |
|---|---|---|
| 201 | — | Encontró el comercio y publicó el mensaje. También si la publicación falló: el error solo queda en el log |
| 206 | `206` | Commerce Management respondió 401, 403, 404 o 412, o no devolvió el `id` del comercio. `detail`: `The commerce with provided data was not found` |
| 206 | `206` | La llamada a Commerce Management falló por otro motivo, como un 500 o un tiempo agotado, también en los reintentos. Lleva el mismo `detail` |
| 400 | `400` | Un campo no cumple su validación. `detail`: el nombre del campo y el motivo |
| 400 | `400` | Falta `X-RqUID`, está vacía o solo tiene espacios. `detail`: `The header X-RqUID it is mandatory` |
| 400 | — | El body falta, llega sin `Content-Type` o no es un JSON válido. También si trae un valor que no se puede convertir, como un producto o un medio de pago que no existe, o letras en `bondingEntity`. Responde Micronaut |

[BondingNotificationController.java · 51-62](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L51-L62), [MessagesEnum.java · 13-15](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/MessagesEnum.java#L13-L15), [QueryCommerceAdapter.java · 102-116](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L102-L116), [SnsProducerAdapter.java · 57-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L57-L59)

Las validaciones producen estos textos en `detail`, después del nombre del campo:

| Validación | Texto | Ejemplo de campo |
|---|---|---|
| Falta un dato obligatorio o la lista está vacía | `information it is mandatory` | `bonding.productBonding` |
| Texto más largo que el máximo | `max length is <máximo>` | `commerceOwner.documentNumber` |
| Número mayor que el máximo | `value must be maximum 5` | `bonding.bondingEntity` |
| Número menor que el mínimo | `value must be minimum 1` | `bonding.bondingEntity` |
| Tipo de documento distinto de `CC` | `doest not have a valid value` | `commerceOwner.documentType` |

[messages.properties · 1-7](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/i18n/messages.properties#L1-L7), [ConstraintErrorHandler.java · 49-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/handlers/ConstraintErrorHandler.java#L49-L54), [ConstraintErrorHandler.java · 60-85](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/handlers/ConstraintErrorHandler.java#L60-L85)

> **Importante.** HTTP 206 no distingue entre un comercio que no existe y una falla de Commerce Management. Para saber cuál fue, hay que mirar el log. [QueryCommerceFallBack.java · 28-35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceFallBack.java#L28-L35)

Los códigos y los textos se comprobaron llamando al endpoint en local, con Commerce Management y el tema SNS simulados. El tiempo agotado se comprueba en las pruebas del repositorio. [QueryCommerceTimeoutTest.java · 25-69](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/test/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceTimeoutTest.java#L25-L69)

### Ejemplos

**Salida · lo que responde** cuando no se obtiene el comercio: HTTP 206.

```json
{
  "code": 206,
  "error": {
    "detail": "The commerce with provided data was not found"
  }
}
```

**Salida · lo que responde** cuando un campo no cumple su validación: HTTP 400.

```json
{
  "code": 400,
  "error": {
    "detail": "bonding.bondingEntity value must be maximum 5"
  }
}
```

**Salida · lo que responde** cuando falta `X-RqUID`: HTTP 400.

```json
{
  "code": 400,
  "error": {
    "detail": "The header X-RqUID it is mandatory"
  }
}
```

## Cómo funciona

### Secuencia

```mermaid
sequenceDiagram
  accTitle: Notificación de la vinculación de un comercio
  autonumber
  participant C as Cliente
  participant S as Notificación Vinculación EKS
  participant M as Commerce Management
  participant T as Tema de vinculaciones
  C->>S: POST con la vinculación y X-RqUID
  S->>S: Lee y valida el body
  alt Body inválido
    S-->>C: HTTP 400
  else Body válido
    S->>S: Escribe la petición en el log y revisa X-RqUID
    alt Falta X-RqUID
      S-->>C: HTTP 400
    else Trae X-RqUID
      S->>M: POST con el documento del dueño
      M-->>S: Datos del comercio, o un error
      alt No se obtuvo el comercio
        S-->>C: HTTP 206
      else Comercio encontrado
        S->>S: Arma el mensaje de la vinculación
        S->>T: Publica el mensaje
        T-->>S: Aceptado, o falla
        S-->>C: HTTP 201 sin cuerpo
      end
    end
  end
```

**Paso a paso del diagrama**

1. El cliente envía la vinculación y la cabecera `X-RqUID`. [BondingNotificationController.java · 37-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L37-L49)
2. Micronaut convierte el JSON y valida los campos antes de ejecutar el controlador. [BondingNotificationController.java · 49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L49), [BondingRequest.java · 33-49](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/BondingRequest.java#L33-L49)
3. Si algo no cumple, responde HTTP 400 con un solo error. [ConstraintErrorHandler.java · 42-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/handlers/ConstraintErrorHandler.java#L42-L58)
4. El controlador escribe en el log el body y las cabeceras, y pasa la petición al modelo del dominio. Después el servicio revisa `X-RqUID`. [BondingNotificationController.java · 53-61](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L53-L61), [NotifyBondingService.java · 36](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L36)
5. Si `X-RqUID` falta o está vacía, responde HTTP 400. [NotifyBondingService.java · 36-38](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L36-L38), [MessagesEnum.java · 14](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/MessagesEnum.java#L14)
6. Busca el comercio con el tipo y el número de documento del dueño. [NotifyBondingService.java · 42-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L42-L44), [QueryCommerceAdapter.java · 64](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L64)
7. Recibe el comercio. Si la llamada falla, puede repetirla: ver [Reintentos y respaldo](#reintentos-y-respaldo). [QueryCommerceAdapter.java · 66-68](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L66-L68)
8. Sin comercio, responde HTTP 206 y no publica nada. [NotifyBondingService.java · 49-51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L49-L51), [DefaultErrorHandler.java · 47-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/handlers/DefaultErrorHandler.java#L47-L54)
9. Agrega a la notificación el id, el correo del administrador y el nombre del comercio, y arma el mensaje. [NotifyBondingService.java · 52-55](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L52-L55), [SnsProducerAdapter.java · 62-78](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L62-L78)
10. Publica el mensaje en el tema de `aws.sns.topic-arn`. [SnsProducerAdapter.java · 48-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L48-L54)
11. Si se publicó, escribe en el log el id del mensaje. Si falló, escribe el error y sigue. [SnsProducerAdapter.java · 55-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L55-L59)
12. Responde HTTP 201 sin cuerpo en los dos casos. [BondingNotificationController.java · 51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L51), [BondingNotificationController.java · 61-62](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L61-L62)

### Flujo

```mermaid
flowchart TD
  accTitle: Decisiones al notificar la vinculación de un comercio
  A["Llega la petición"] --> B{"¿Micronaut puede leer el body?"}
  B -->|No| R400M["HTTP 400 de Micronaut"]
  B -->|Sí| C{"¿Los campos cumplen las validaciones?"}
  C -->|No| R400V["HTTP 400, campo y motivo"]
  C -->|Sí| D{"¿Trae X-RqUID?"}
  D -->|No| R400H["HTTP 400, falta X-RqUID"]
  D -->|Sí| E["Llama a Commerce Management"]
  E --> F{"¿Qué respondió?"}
  F -->|"401, 403, 404 o 412"| R206["HTTP 206"]
  F -->|"Éxito, sin id"| R206
  F -->|"Otro error o tiempo agotado"| G{"¿Quedan reintentos?"}
  G -->|"Sí, espera y repite"| E
  G -->|No| R206
  F -->|"Éxito, con id"| H["Arma y publica el mensaje"]
  H --> I{"¿Se publicó?"}
  I -->|No| LOG["Escribe el error en el log"]
  LOG --> R201["HTTP 201 sin cuerpo"]
  I -->|Sí| R201
```

### Reintentos y respaldo

Si la llamada a Commerce Management falla, el servicio la repite hasta 3 veces (`services.retry`), es decir, 4 llamadas en total. Cuatro códigos HTTP quedan fuera de esta regla. [QueryCommerceAdapter.java · 55](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L55), [application.yml · 35-36](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L35-L36)

- **No se reintenta** con 401, 403, 404 o 412: el servicio los toma como "no hay comercio". Tampoco si la respuesta llega bien pero sin `id`. [QueryCommerceAdapter.java · 102-116](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L102-L116), [QueryCommerceAdapter.java · 118-129](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L118-L129)
- **Se reintenta** con cualquier otro error: otro código HTTP de error, una respuesta sin cuerpo, una conexión fallida o un tiempo agotado. [QueryCommerceAdapter.java · 85-109](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L85-L109)
- **La espera crece**: con la base de 2 s de `services.retry-delay`, en local se midieron esperas de unos 4, 6 y 8 s. [application.yml · 36](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L36)
- **Cuando se agotan los intentos** actúa la clase de respaldo, que responde "sin comercio". El cliente recibe HTTP 206. [QueryCommerceAdapter.java · 39](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L39), [QueryCommerceFallBack.java · 24-35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceFallBack.java#L24-L35)

> **Advertencia.** La respuesta puede tardar mucho. Con un error inmediato en las 4 llamadas, tardó 18 s en local. Si cada llamada agota los 29 s de espera por defecto, el total calculado pasa de 2 minutos. [application.yml · 35-43](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L35-L43)

### Llamada a Commerce Management

- **Método y URL:** `POST` al valor de `services.commerce-management.host` + el valor de `services.commerce-management.find-endpoint`, que en `application.yml` es `/v1/commerce-profile/find`. [CommerceHttpClient.java · 19-23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/CommerceHttpClient.java#L19-L23), [application.yml · 34](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L34)
- **Para qué:** obtener el id, el correo del administrador y el nombre del comercio.

| Cabecera | Origen |
|---|---|
| `Content-Type` | Fijo: `application/json`, el valor por defecto de Micronaut |
| `Accept` | Fijo: `application/json`, el valor por defecto de Micronaut |

El código no agrega cabeceras: no envía `X-RqUID` ni un token. [CommerceHttpClient.java · 22-23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/CommerceHttpClient.java#L22-L23)

| Campo | Tipo | Origen |
|---|---|---|
| `documentType` | Texto | Body: `commerceOwner.documentType`, en minúsculas |
| `documentNumber` | Texto | Body: `commerceOwner.documentNumber` |

[QueryCommerceAdapter.java · 76-83](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L76-L83), [QueryCommerceRequest.java · 20-25](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/data/QueryCommerceRequest.java#L20-L25)

**Estructura · lo que envía al servicio externo**

```json
{
  "documentType": "cc",
  "documentNumber": "1000000001"
}
```

De la respuesta lee tres campos y descarta los demás. Solo `id` es necesario. [CommerceResponse.java · 18-26](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/data/CommerceResponse.java#L18-L26), [QueryCommerceAdapter.java · 118-129](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L118-L129)

| Campo | Tipo | Para qué lo usa |
|---|---|---|
| `id` | Texto | Va en el mensaje como `commerceId`. Si falta o está vacío, no hay comercio |
| `adminEmail` | Texto | Va en el mensaje como `adminEmail` |
| `businessName` | Texto | Va en el mensaje como `businessName` |

### Mensaje al tema de vinculaciones

- **Tema:** el de la propiedad `aws.sns.topic-arn`. En `application.yml`, el ARN termina en `dale-pagos-dev-notification-bounding`. [SnsProducerAdapter.java · 51](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L51), [application.yml · 28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L28)
- **Para qué:** avisar que el comercio quedó vinculado, con sus productos y medios de pago.
- **Cómo se envía:** solo el texto del mensaje, sin asunto ni atributos. [SnsProducerAdapter.java · 48-52](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L48-L52)

| Campo | Tipo | Origen |
|---|---|---|
| `commerceId` | Texto | Commerce Management: `id` |
| `adminEmail` | Texto | Commerce Management: `adminEmail` |
| `businessName` | Texto | Commerce Management: `businessName` |
| `bondingEntity` | Texto | Body: `bonding.bondingEntity`. Llega como número y sale como texto |
| `agreementId` | Texto | Body: `bonding.agreementId` |
| `connectionKey` | Texto | Body: `connectionKey` |
| `products` | Lista de objetos | Un elemento por cada valor de `bonding.productBonding` |
| `products[].product` | Texto | Body: `LINK` sale como `Link` y `PASARELA` como `Pasarela` |
| `products[].model` | Texto | Fijo: `Gateway` |
| `products[].state` | Texto | Fijo: `Activo` |
| `products[].paymentMethods` | Lista de textos | Body: `bonding.paymentTypes`. `PSE` sale igual, `CREDIT_CARD` como `TC` y `AVAL` como `Pagos AVAL` |

[SnsProducerAdapter.java · 62-90](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L62-L90), [ProductTypeEnum.java · 15-17](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/enums/ProductTypeEnum.java#L15-L17), [PaymentTypeEnum.java · 15-18](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/enums/PaymentTypeEnum.java#L15-L18), [ModelTypeEnum.java · 14](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/enums/ModelTypeEnum.java#L14), [StatusTypeEnum.java · 14](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/enums/StatusTypeEnum.java#L14)

Todos los productos llevan los mismos medios de pago. Los campos nulos no aparecen en el mensaje. [SnsProducerAdapter.java · 75](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L75), [SnsProducerAdapter.java · 87](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L87), [BondingNotificationMessage.java · 19](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/data/BondingNotificationMessage.java#L19)

**Estructura · lo que envía al tema**

```json
{
  "commerceId": "COM-001",
  "adminEmail": "admin@ejemplo.com",
  "businessName": "Comercio de Prueba",
  "bondingEntity": "1",
  "agreementId": "CONV-001",
  "connectionKey": "LLAVE-DE-PRUEBA",
  "products": [
    {
      "product": "Link",
      "model": "Gateway",
      "state": "Activo",
      "paymentMethods": ["PSE", "TC"]
    }
  ]
}
```

> **Advertencia.** Cualquier error al armar o publicar el mensaje solo va al log, y el mensaje se pierde. Pasa, por ejemplo, sin credenciales de AWS o con un valor nulo dentro de `productBonding`, que las validaciones dejan pasar. [SnsProducerAdapter.java · 46-59](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L46-L59)

## Elementos

| Elemento | Qué es | Evidencia |
|---|---|---|
| Controlador | Recibe el `POST`, escribe la petición en el log y llama al puerto de entrada | [BondingNotificationController.java · 30-64](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L30-L64) |
| Datos de la petición | Clases con los campos del body y sus validaciones | [BondingNotificationRequest.java · 20-40](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/BondingNotificationRequest.java#L20-L40), [PersonRequest.java · 22-50](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/PersonRequest.java#L22-L50), [BondingRequest.java · 26-50](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/BondingRequest.java#L26-L50), [CommerceRequest.java · 18-34](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/CommerceRequest.java#L18-L34) |
| Mapper | Convierte la petición en `BondingNotification` y le agrega `X-RqUID` | [BondingRequestMapper.java · 16-41](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/data/BondingRequestMapper.java#L16-L41) |
| Modelos | La notificación, la vinculación, la persona y el comercio en el dominio | [BondingNotification.java · 15-38](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/bonding/BondingNotification.java#L15-L38), [Bonding.java · 17-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/bonding/Bonding.java#L17-L28), [Person.java · 15-22](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/bonding/Person.java#L15-L22), [Commerce.java · 14-23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/bonding/Commerce.java#L14-L23) |
| Enums | Los valores aceptados de documento, producto y medio de pago, y los textos fijos de modelo y estado | [DocumentTypeEnum.java · 11-14](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/enums/DocumentTypeEnum.java#L11-L14), [ProductTypeEnum.java · 14-24](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/enums/ProductTypeEnum.java#L14-L24), [PaymentTypeEnum.java · 14-25](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/enums/PaymentTypeEnum.java#L14-L25), [ModelTypeEnum.java · 13-22](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/enums/ModelTypeEnum.java#L13-L22), [StatusTypeEnum.java · 13-23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/model/enums/StatusTypeEnum.java#L13-L23) |
| Puerto de entrada | `NotifyBondingPort`, la interfaz que usa el controlador | [NotifyBondingPort.java · 14-17](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/port/api/NotifyBondingPort.java#L14-L17) |
| Servicio de dominio | Exige `X-RqUID`, busca el comercio y ordena publicar | [NotifyBondingService.java · 22-63](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L22-L63) |
| Puertos de salida | `QueryCommercePort` y `ProducerNotifyPort` | [QueryCommercePort.java · 16-19](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/port/spi/QueryCommercePort.java#L16-L19), [ProducerNotifyPort.java · 13-16](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/port/spi/ProducerNotifyPort.java#L13-L16) |
| Adaptador de Commerce Management | Llama al servicio, decide qué errores se reintentan y lee la respuesta | [QueryCommerceAdapter.java · 38-130](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L38-L130), [CommerceHttpClient.java · 19-24](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/CommerceHttpClient.java#L19-L24) |
| Error de la llamada | `HttpServicesException`: la lanza el adaptador cuando el error sí se reintenta | [HttpServicesException.java · 13-23](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/HttpServicesException.java#L13-L23), [QueryCommerceAdapter.java · 107-108](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceAdapter.java#L107-L108) |
| Tiempo de espera | Aplica el límite de conexión y de lectura a los clientes HTTP | [MicronautHttpClientTimeoutListener.java · 23-37](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/MicronautHttpClientTimeoutListener.java#L23-L37), [IntegrationTimeoutProperties.java · 10-29](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/httpclient/IntegrationTimeoutProperties.java#L10-L29) |
| Respaldo | Responde "sin comercio" cuando se agotan los reintentos | [QueryCommerceFallBack.java · 24-36](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/web/commerce/QueryCommerceFallBack.java#L24-L36) |
| Adaptador de SNS | Arma el mensaje y lo publica; si falla, solo escribe el error en el log | [SnsProducerAdapter.java · 34-91](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/SnsProducerAdapter.java#L34-L91) |
| Clases del mensaje | La estructura del JSON que se publica | [BondingNotificationMessage.java · 17-35](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/data/BondingNotificationMessage.java#L17-L35), [ProductMessage.java · 17-29](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/adapter/sns/data/ProductMessage.java#L17-L29) |
| Errores del servicio | `BondingException`, con el código y el texto de cada error | [BondingException.java · 13-30](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/BondingException.java#L13-L30), [MessagesEnum.java · 13-28](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/MessagesEnum.java#L13-L28), [MessageBuilder.java · 39-44](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/MessageBuilder.java#L39-L44), [messages.properties · 1-10](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/i18n/messages.properties#L1-L10) |
| Manejadores de excepciones | Convierten los errores en respuestas HTTP | [ConstraintErrorHandler.java · 28-86](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/handlers/ConstraintErrorHandler.java#L28-L86), [DefaultErrorHandler.java · 24-55](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/handlers/DefaultErrorHandler.java#L24-L55) |
