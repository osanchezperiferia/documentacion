---
title: Introducción
summary: El grupo de endpoints de la API de Notificación Vinculación EKS, las reglas de sus respuestas, el acceso y la trazabilidad.
---
# Introducción

La API de Notificación Vinculación EKS es REST y trabaja con JSON. Esta página reúne su grupo de endpoints y las reglas comunes de sus respuestas; lo propio del endpoint está en su página.

## Grupos de endpoints

| Grupo | Contenido | Endpoints | Ver |
|---|---|---|---|
| Vinculación | Notificar que un comercio quedó vinculado | 1 | [Vinculación](vinculacion/index.md) |

Con este grupo queda documentada la única ruta de los controladores. Micronaut publica además `GET /health`, que `micronaut-management` activa por defecto. [build.gradle · 52](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L52)

El servicio también publica su contrato, generado al compilar: el archivo en `/swagger/swagger.yml` y una página para verlo en `/swagger-ui/`. Ese contrato solo declara la respuesta 201. [application.yml · 8-15](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L8-L15), [BondingNotificationController.java · 38-47](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L38-L47)

## Cómo responde la API

- **Éxito:** HTTP 201 sin cuerpo.
- **Error del servicio:** un JSON con `code`, igual al código HTTP, y `error.detail`, con el texto del error. [ErrorResponse.java · 14-21](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/dto/ErrorResponse.java#L14-L21), [ErrorDetailResponse.java · 14-19](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/dto/ErrorDetailResponse.java#L14-L19)
- **HTTP 206 es un error:** quiere decir que no se obtuvo el comercio, aunque sea un código de la familia 200. Quien llama debe revisarlo aparte. [MessagesEnum.java · 15](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/MessagesEnum.java#L15)
- **Error de Micronaut:** si la petición no se puede leer, responde el framework con su propio JSON, que trae `message` y `_embedded.errors`.

Estos errores los producen Micronaut o los manejadores globales de excepciones:

| Caso | HTTP | Cuerpo |
|---|---|---|
| Petición sin body | 400 | JSON de Micronaut con `Required Body [request] not specified` |
| JSON mal formado | 400 | JSON de Micronaut con un mensaje que empieza por `Invalid JSON` |
| Valor que no se puede convertir, como un producto que no existe | 400 | JSON de Micronaut con un mensaje que empieza por `Failed to convert argument [request]` |
| Campo que no cumple una validación | 400 | JSON del servicio. Trae un solo error, aunque haya varios. [ConstraintErrorHandler.java · 42-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/handlers/ConstraintErrorHandler.java#L42-L58) |
| `Content-Type` que no es `application/json` | 415 | JSON de Micronaut con `Content Type [text/plain] not allowed. Allowed types: [application/json]` |
| Error no previsto | 500 | JSON del servicio con `An error ocurred performing the operation`. [DefaultErrorHandler.java · 41-45](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/infraestructure/configuration/exception/handlers/DefaultErrorHandler.java#L41-L45) |

Por ejemplo, una petición sin body.

**Salida · lo que responde**

```json
{
  "message": "Bad Request",
  "_embedded": {
    "errors": [
      {
        "message": "Required Body [request] not specified",
        "path": "/request"
      }
    ]
  },
  "_links": {
    "self": {
      "href": "/v1/bonding",
      "templated": false
    }
  }
}
```

## Autenticación y autorización

El endpoint no autentica (no comprueba quién llama) ni autoriza (no comprueba si puede notificar ese comercio). El proyecto no incluye un módulo de seguridad ni filtros propios. Quien llegue al servicio puede notificar la vinculación de cualquier comercio si conoce el documento de su dueño. [build.gradle · 39-69](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/build.gradle#L39-L69)

El contrato `api-docs.json` sí declara un token de Cognito en la cabecera `Authorization`, con el permiso `bonding-notification/write`. El código del servicio no lo comprueba. [api-docs.json · 52-58](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/api-docs.json#L52-L58), [api-docs.json · 159-163](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/api-docs.json#L159-L163)

CORS está activado sin lista de orígenes, así que Micronaut acepta llamadas de navegador desde cualquier origen. [application.yml · 6-7](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/application.yml#L6-L7)

## Trazabilidad

La cabecera `X-RqUID` identifica la petición y es obligatoria. El servicio la escribe en el log una vez, pero no la agrega a las demás líneas. Tampoco la envía a Commerce Management ni al tema SNS, así que no sirve para seguir el caso en ellos. [NotifyBondingService.java · 36-40](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/domain/service/NotifyBondingService.java#L36-L40), [logback.xml · 8](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/resources/logback.xml#L8)

> **Advertencia.** El servicio escribe en el log el body completo y todas las cabeceras de cada petición. Ahí quedan datos personales, el `connectionKey` y, si llega, la cabecera `Authorization`. [BondingNotificationController.java · 53-54](https://github.com/gou-payments/EPD-LINK_DE_PAGOS-BACK-NOTIFICACION-VINCULACION-EKS/blob/5438b9f0cea08c3aa524dd0909317ffc60e7dac9/src/main/java/com/avaldigitallabs/dale/application/controller/BondingNotificationController.java#L53-L54)
